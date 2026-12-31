import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import vue from "@vitejs/plugin-vue";
import { build } from "esbuild";
import { build as vite } from "vite";
import { SOFTWARE_GL_ARGS, withBrowserLock } from "../dist/testing/index.js";
import { pages } from "./usage-cases.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const usage = join(root, ".usage");
const examples = join(usage, "examples");
const read = (path) => readFileSync(path, "utf8");
const pkg = JSON.parse(read(join(root, "package.json")));
const installed = join(usage, "node_modules", pkg.name);
const port = Number(process.env.USAGE_PORT ?? 8078);
assert(Number.isInteger(port) && port >= 8078 && port <= 8099, "USAGE_PORT must be between 8078 and 8099");
const origin = `http://127.0.0.1:${port}`;
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, encoding: "utf8" });

rmSync(usage, { recursive: true, force: true });
mkdirSync(installed, { recursive: true });
const [pack] = JSON.parse(run("npm", [
  "pack", "--offline", "--ignore-scripts", "--json", "--cache", join(usage, "cache"), "--pack-destination", usage,
]));
assert(!pack.files.some(({ path }) => path.startsWith("examples/")), "The package includes examples/");
run("tar", ["-xzf", join(usage, pack.filename), "-C", installed, "--strip-components=1"]);
cpSync(join(root, "examples"), examples, { recursive: true });

const guides = ["frameworks-and-csp", "getting-started"].map((name) => {
  const path = `docs/guides/${name}.md`;
  const twin = `docs/guides/ja/${name}.md`;
  const blocks = (file) => [...read(join(root, file)).matchAll(/^```[^\n]*\n([\s\S]*?)^```$/gm)].map((match) => match[1]);
  const english = blocks(path);
  assert.deepEqual(blocks(twin), english, `${twin} differs from ${path}`);
  return english;
});
const snippets = new Set(guides.flat());
const files = readdirSync(examples, { recursive: true, withFileTypes: true }).filter((file) => file.isFile());
for (const file of files) {
  const path = join(file.parentPath, file.name);
  assert(snippets.has(read(path)), `${path} differs from the guides`);
}

const routes = [
  [`https://cdn.jsdelivr.net/npm/${pkg.name}/`, installed],
  [`https://unpkg.com/${pkg.name}/`, installed],
  [`${pkg.homepage.replace(/\/$/, "")}/dist/`, join(installed, "dist")],
  [`${pkg.homepage.replace(/\/$/, "")}/`, join(root, "demo")],
  [`${origin}/node_modules/${pkg.name}/`, installed],
  [`${origin}/`, examples],
];
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

async function serve(route) {
  const url = new URL(route.request().url());
  const match = routes.find(([prefix]) => url.href.startsWith(prefix));
  if (!match) return route.abort();
  const [prefix, folder] = match;
  const path = resolve(folder, decodeURIComponent(url.href.slice(prefix.length).split("?")[0]));
  if (!path.startsWith(folder + sep) || !types[extname(path)]) return route.abort();
  await route.fulfill({ path, contentType: types[extname(path)], headers: { "Access-Control-Allow-Origin": "*" } });
}

async function bundle(name) {
  const folder = join(examples, name);
  const outfile = join(folder, "bundle.js");
  if (name === "webpack") {
    run(process.execPath, [join(root, "node_modules/webpack/bin/webpack.js"), "--entry", "./main.js",
      "--output-path", folder, "--output-filename", "bundle.js", "--mode", "production"], folder);
  } else if (name === "vue" || name === "svelte") {
    const plugin = name === "vue" ? vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("kazoku-") } } }) : svelte();
    await vite({
      root: folder,
      configFile: false,
      logLevel: "error",
      plugins: [plugin],
      define: { "process.env.NODE_ENV": '"production"' },
      build: { outDir: folder, emptyOutDir: false, lib: { entry: "main.js", formats: ["es"], fileName: () => "bundle.js" } },
    });
  } else {
    const entry = name === "react" ? "main.tsx" : "main.ts";
    run(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "--noEmit", "--strict", "--skipLibCheck",
      "--target", "ES2022", "--module", "esnext", "--moduleResolution", "bundler", "--jsx", "react-jsx",
      "--experimentalDecorators", entry], folder);
    await build({
      entryPoints: [join(folder, entry)],
      bundle: true,
      format: "esm",
      jsx: "automatic",
      target: "es2022",
      tsconfigRaw: { compilerOptions: { experimentalDecorators: true } },
      define: { "process.env.NODE_ENV": '"production"' },
      outfile,
    });
  }
  cpSync(join(examples, "index.html"), join(folder, "index.html"));
  return `${name}/index.html`;
}

async function buildPage(name) {
  if (name === "vite" || name === "language" || name === "getting-started") {
    const input = name === "vite" ? "vite/index.html" : `${name}.html`;
    await vite({
      root: examples,
      base: "./",
      configFile: false,
      logLevel: "error",
      build: { outDir: "built", emptyOutDir: false, rollupOptions: { input: join(examples, input) } },
    });
    return `built/${input}`;
  }
  if (name.endsWith(".html")) return name;
  return bundle(name);
}

async function checkPage(browser, path, check) {
  const page = await browser.newPage({ reducedMotion: "reduce", locale: "en-CA" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.setDefaultTimeout(5000);
  try {
    await page.route("**/*", serve);
    await page.goto(`${origin}/${path}`);
    await check(page);
  } finally {
    await page.close();
    assert.deepEqual(errors, [], errors.join("\n"));
  }
}

async function press(page, { tag, event, button, result }) {
  const control = page.locator(`${tag}:defined`);
  await control.waitFor({ state: "visible" });
  await control.evaluate((element, type) => {
    element.addEventListener("click", () => {
      element.addEventListener(type, () => {
        element.dataset.changed = "true";
      }, { once: true });
    }, { capture: true, once: true });
  }, event);
  await control.getByRole("button", { name: button }).click();
  await page.locator(`${tag}[data-changed="true"]`).waitFor();
  await page.waitForFunction(result);
}

async function step(name, check) {
  try {
    const result = await check();
    if (result === undefined) console.log(`ok   ${name}`);
    return result;
  } catch (error) {
    console.error(`FAIL ${name}: ${error.message}`);
    process.exitCode = 1;
  }
}

for (const name of ["node/index.mjs", "node/address.mjs"]) {
  await step(name, () => {
    const expected = read(join(examples, name)).split("\n").filter((line) => line.startsWith("// ")).map((line) => line.slice(3));
    assert.equal(run(process.execPath, [name], examples).trimEnd(), expected.join("\n"));
  });
}

const built = new Map();
for (const name of Object.keys(pages)) {
  const path = await step(name, () => buildPage(name));
  if (path) built.set(name, path);
}

await withBrowserLock(async () => {
  const browser = await chromium.launch({ args: [...SOFTWARE_GL_ARGS] });
  try {
    for (const [name, path] of built) {
      const check = pages[name];
      await step(name, () => checkPage(browser, path, typeof check === "function" ? check : (page) => press(page, check)));
    }
  } finally {
    await browser.close();
  }
});

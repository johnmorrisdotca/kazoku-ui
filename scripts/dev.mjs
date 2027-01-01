// A tiny static server for the demo: ./demo at the root, ./dist at /dist. Port 8075 is this package's own (8075 to 8099); PORT overrides it,
// and the tests' server (8076) and the picture script (8077) take the next ones. `pnpm dev` builds first.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import process from "node:process";
import { build } from "esbuild";
import { demoPage } from "./demo-page.mjs";
import { demoModels } from "./demo-models.mjs";
import { plexCss, plexFiles } from "./fonts.mjs";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const port = Number(process.env.PORT ?? 8075);
const TYPES = { ".html": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".glb": "model/gltf-binary" };

const MODELS = join(root, "node_modules", ".cache", `kazoku-demo-models-${port}`);
await demoModels(MODELS);
const reactPage = (await build({ entryPoints: [join(root, "demo", "react.jsx")], bundle: true, format: "esm", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, write: false })).outputFiles[0].contents;
const FONT_FILES = new Map(plexFiles().map(({ file, path }) => [file, path]));

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  const rel = normalize(path === "/" ? "/index.html" : path).replace(/^([/\\])+/, "");
  if (rel === "fonts/plex.css") { response.writeHead(200, { "content-type": TYPES[".css"], "cache-control": "no-store" }).end(plexCss()); return; }
  if (rel === "react.js") { response.writeHead(200, { "content-type": TYPES[".js"], "cache-control": "no-store" }).end(reactPage); return; }
  if (rel.startsWith("fonts/") && FONT_FILES.has(rel.slice(6))) {
    response.writeHead(200, { "content-type": "font/woff2", "cache-control": "no-store" }).end(await readFile(FONT_FILES.get(rel.slice(6))));
    return;
  }
  const vendor = rel.startsWith("vendor/three/");
  const model = rel.startsWith("vendor/models/");
  const ludishtein = rel.startsWith("vendor/ludishtein/");
  const docs = rel.startsWith("docs/") || rel === "api.html" || rel === "kazoku-parts.js" || rel === "llms.txt" || rel === "llms-full.txt";
  const base = rel.startsWith("dist/") ? root : join(root, docs ? "site" : "demo");
  const file = model ? join(MODELS, rel.slice("vendor/models/".length)) : vendor ? join(root, "node_modules", "three", "build", rel.slice("vendor/three/".length)) : ludishtein ? join(root, "node_modules", "@johnmorrisdotca", "ludishtein", "dist", rel.slice("vendor/ludishtein/".length)) : join(base, rel);
  if (!file.startsWith(root)) { response.writeHead(403).end("no"); return; }
  try {
    const body = rel === "index.html" ? demoPage(await readFile(file, "utf8")) : await readFile(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain" }).end("not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`Kazoku UI demo on http://127.0.0.1:${port}/`));

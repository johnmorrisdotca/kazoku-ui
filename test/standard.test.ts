import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "vitest";

interface Result {
  id: string;
  missing: { item: string; say: string }[];
  exempt: { item: string; reason: string }[];
}
const standard = (await import(new URL("../templates/check-standard.mjs", import.meta.url).href)) as { standardOf(root: string): Result; ITEMS: Record<string, string>; USAGE: Record<string, unknown>; DATA_DOOR_SHA256: string };

const HOME = "https://johnmorrisdotca.github.io/sample-pkg/";
const README = `# Sample

[Demo](${HOME}) · [Docs](${HOME}docs/)

\`\`\`html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/sample-pkg/+esm"></script>
<iframe src="${HOME}embed.html" title="Sample"></iframe>
\`\`\`

\`\`\`ts
import { sample } from "@johnmorrisdotca/sample-pkg";
\`\`\`

Vite, webpack, React, Vue, Svelte, Angular and TypeScript: see the guides.

<!-- family:start (made by kazoku-family-readme) -->
- [Other](https://example.com/)
<!-- family:end -->
`;
const FRAMED = "<!doctype html><title>Sample: a page</title><kazoku-page-header what=\"a page\"></kazoku-page-header><kazoku-page-credits credits=\"Own data.\"></kazoku-page-credits><!--family:footer-->";
const FRONT = "<!doctype html><title>Sample</title><!-- family:header --><!--family:tabs--><!--tab:play-->A board.<!--/family:tabs--><!--family:footer-->";
const FILES: Record<string, string> = {
  "package.json": JSON.stringify({ name: "@johnmorrisdotca/sample-pkg", homepage: HOME, packageManager: "pnpm@10.34.10", scripts: { "test:usage": "node scripts/check-usage.ts" }, devDependencies: { "@johnmorrisdotca/kazoku-ui": "^2.0.0" } }),
  "pnpm-workspace.yaml": "minimumReleaseAge: 10080\nminimumReleaseAgeExclude: ['@johnmorrisdotca/*']\nstrictDepBuilds: true\n",
  "README.md": README,
  "demo/index.html": `${FRONT}<kazoku-embed-panel></kazoku-embed-panel>`,
  "demo/builder.html": `${FRAMED}<kazoku-embed-panel kinds="html"></kazoku-embed-panel>`,
  "demo/embed.html": "<!doctype html><title>Embed</title><kazoku-page-credits embed credits=\"Own data.\"></kazoku-page-credits>",
  "demo/element-check.html": "<!doctype html>",
  "demo/family.css": "/* css */",
  "scripts/family-template.mjs": 'export const FAMILY = [{ id: "sample-pkg" }]; const header = "<kazoku-language-picker></kazoku-language-picker><kazoku-theme-switch></kazoku-theme-switch>";',
  "scripts/family-readme.mjs": "// writer",
  "scripts/docs-site.mjs": "// generator",
  "docs/site.json": "{}",
  "docs/guides/getting-started.md": "# Getting started",
  "docs/guides/ja/getting-started.md": "# はじめに",
  "examples/a.html": "<!doctype html>",
  ".github/workflows/pages.yml": "- uses: actions/deploy-pages@v5",
  ".github/workflows/ci.yml": "    container:\n      image: mcr.microsoft.com/playwright:v1.64.1-noble\n    steps:\n      - run: pnpm test:usage",
  "pnpm-lock.yaml": "importers:\n  .:\n    devDependencies:\n      '@playwright/test':\n        specifier: ^1.63.0\n        version: 1.64.1\n",
};

function make(change: (files: Record<string, string | null>) => void = () => undefined): string {
  const root = mkdtempSync(join(tmpdir(), "standard-"));
  const files: Record<string, string | null> = { ...FILES };
  change(files);
  for (const [path, text] of Object.entries(files)) {
    if (text === null) continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const missing = (change: (files: Record<string, string | null>) => void): string[] => {
  const root = make(change);
  try {
    return standard.standardOf(root).missing.map((one) => one.item);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test("the row of language buttons is refused in a page's header only", () => {
  const row = "<kazoku-language-picker inline></kazoku-language-picker>";
  const page = (extra: string) => (files: Record<string, string | null>) => (files["demo/index.html"] = `${FRONT}<kazoku-embed-panel></kazoku-embed-panel>${extra}`);
  assert.deepEqual(missing(page(`<header><kazoku-language-picker languages="en ja" data-inline="no"></kazoku-language-picker></header><main>${row}</main>`)), []);
  assert.deepEqual(missing(page(`<header><!-- ${row} --></header>`)), []);
  assert.deepEqual(missing(page(`<header class="top">${row}</header>`)), ["language-picker"]);
});

test("a package with every item has nothing missing", () => {
  assert.deepEqual(missing(() => undefined), []);
});

test("the family footer: a tag, a placeholder or a script that writes it passes; a plain footer or an unused copy of the template does not", () => {
  const plain = (extra: Record<string, string>) => (files: Record<string, string | null>) => {
    files["demo/index.html"] = `${FRONT.replace("<!--family:footer-->", "<footer>MIT</footer>")}<kazoku-embed-panel></kazoku-embed-panel>`;
    Object.assign(files, extra);
  };
  for (const [path, text] of [["scripts/site.mjs", "page(familyFooter({ id }))"], ["demo/page.ts", "footer.innerHTML = familyFooter({ id });"], ["scripts/build.ts", "pageFooterHtml({})"]]) assert.deepEqual(missing(plain({ [path ?? ""]: text ?? "" })), [], path);
  assert.deepEqual(missing(plain({ "scripts/family-template.mjs": `${FILES["scripts/family-template.mjs"]}\nexport function familyFooter({ id }) {}` })), ["family-footer"]);
});

test("the README's family list is not empty", () => {
  assert.deepEqual(missing((files) => (files["README.md"] = README.replace("- [Other](https://example.com/)\n", ""))), ["readme-family"]);
});

test("each item, taken away, is named, and only it", () => {
  const breaks: Record<string, (files: Record<string, string | null>) => void> = {
    demo: (files) => (files["demo/index.html"] = null),
    "family-version": (files) => (files["package.json"] = (files["package.json"] ?? "").replace("^2.0.0", "^1.23.0")),
    "family-header": (files) => (files["demo/index.html"] = (files["demo/index.html"] ?? "").replace("<!-- family:header -->", "<header>Sample</header>")),
    "family-tabs": (files) => (files["demo/index.html"] = `${FRAMED}<!-- family:header --><kazoku-embed-panel></kazoku-embed-panel>`),
    "family-buttons": (files) => (files["demo/demo.css"] = ".tools button { background: #fff; }"),
    "family-footer": (files) => (files["demo/index.html"] = `${FRONT.replace("<!--family:footer-->", "<footer>MIT</footer>")}<kazoku-embed-panel></kazoku-embed-panel>`),
    "readme-family": (files) => (files["README.md"] = README.replace(/<!-- family:start[\s\S]*family:end -->/, "")),
    "language-picker": (files) => (files["demo/index.html"] = `${FRONT}<header><kazoku-language-picker inline></kazoku-language-picker></header><kazoku-embed-panel></kazoku-embed-panel>`),
    pages: (files) => (files[".github/workflows/pages.yml"] = null),
    homepage: (files) => (files["package.json"] = JSON.stringify({ name: "@johnmorrisdotca/sample-pkg", packageManager: "pnpm@10.34.10", scripts: { "test:usage": "x" }, devDependencies: { "@johnmorrisdotca/kazoku-ui": "^2.0.0" } })),
    embed: (files) => (files["demo/embed.html"] = null),
    "embed-panel": (files) => { files["demo/index.html"] = FRONT; files["demo/builder.html"] = FRAMED; },
    "page-frame": (files) => (files["demo/builder.html"] = `<!doctype html><kazoku-embed-panel kinds="html"></kazoku-embed-panel>`),
    "family-files": (files) => (files["scripts/family-template.mjs"] = 'export const FAMILY = [{ id: "other" }];'),
    "docs-site": (files) => (files["scripts/docs-site.mjs"] = null),
    "ja-guides": (files) => (files["docs/guides/ja/getting-started.md"] = null),
    "usage-tested": (files) => (files["examples/a.html"] = null),
    "usage-in-ci": (files) => (files[".github/workflows/ci.yml"] = "- run: pnpm check"),
    "data-door": (files) => (files["src/data-door.ts"] = readFileSync(new URL("../templates/data-door.ts", import.meta.url), "utf8") + "\n// changed"),
    "software-gl": (files) => (files["playwright.config.mjs"] = 'const gl = { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };'),
    "pnpm-version": (files) => (files["package.json"] = (files["package.json"] ?? "").replace("pnpm@10.34.10", "pnpm@10.11.0")),
    "release-cooldown": (files) => (files["pnpm-workspace.yaml"] = "strictDepBuilds: true\n"),
    "playwright-image": (files) => (files[".github/workflows/ci.yml"] = (files[".github/workflows/ci.yml"] ?? "").replace("v1.64.1", "v1.63.0")),
    "script-tag": (files) => (files["README.md"] = README.replace(/jsdelivr/g, "cdn")),
    esm: (files) => (files["README.md"] = README.replace(/import \{ sample \} from "@johnmorrisdotca\/sample-pkg";/, "")),
    bundlers: (files) => (files["README.md"] = README.replace("Vite, webpack, ", "")),
    react: (files) => (files["README.md"] = README.replace("React, ", "")),
    vue: (files) => (files["README.md"] = README.replace("Vue, ", "")),
    svelte: (files) => (files["README.md"] = README.replace("Svelte, ", "")),
    angular: (files) => (files["README.md"] = README.replace("Angular and ", "")),
    iframe: (files) => (files["README.md"] = README.replace(/<iframe[^\n]*/, "")),
    typescript: (files) => (files["README.md"] = README.replace("TypeScript", "types")),
  };
  assert.deepEqual(Object.keys(breaks).sort(), Object.keys(standard.ITEMS).sort(), "a test for every item of the list");
  for (const [item, change] of Object.entries(breaks)) assert.deepEqual(missing(change), [item], item);
});

test("pnpm: the family's version or a later one passes, an older, a missing or an unreadable one is named; the cooldown must be seven days and builds strict", () => {
  const manager = (value: string | null) => (files: Record<string, string | null>) => {
    const pkg = JSON.parse(files["package.json"] ?? "{}") as Record<string, unknown>;
    if (value === null) delete pkg.packageManager;
    else pkg.packageManager = value;
    files["package.json"] = JSON.stringify(pkg);
  };
  for (const ok of ["pnpm@10.34.10", "pnpm@10.35.0", "pnpm@11.0.0", "pnpm@10.34.10+sha512.abc"]) assert.deepEqual(missing(manager(ok)), [], ok);
  for (const bad of ["pnpm@10.34.9", "pnpm@9.15.0", "pnpm@10.11.0", "yarn@4.0.0", "pnpm"]) assert.deepEqual(missing(manager(bad)), ["pnpm-version"], bad);
  assert.deepEqual(missing(manager(null)), ["pnpm-version"]);
  const workspace = (text: string | null) => (files: Record<string, string | null>) => (files["pnpm-workspace.yaml"] = text);
  assert.deepEqual(missing(workspace("# held\nminimumReleaseAge: 20000 # more\nstrictDepBuilds: true\nonlyBuiltDependencies: []\n")), []);
  assert.deepEqual(missing(workspace("minimumReleaseAge: 1440\nstrictDepBuilds: true\n")), ["release-cooldown"]);
  assert.deepEqual(missing(workspace("minimumReleaseAge: 10080\nstrictDepBuilds: false\n")), ["release-cooldown"]);
  assert.deepEqual(missing(workspace("# minimumReleaseAge: 10080\nstrictDepBuilds: true\n")), ["release-cooldown"]);
  assert.deepEqual(missing(workspace(null)), ["release-cooldown"]);
  assert.match(standard.standardOf(make(workspace(null))).missing[0]?.say ?? "", /minimumReleaseAge: 10080/);
});

test("software drawing: the kit's list or a list with the rasterization switch passes, a copy of the four old arguments is named with its file", () => {
  const four = '"--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"';
  assert.deepEqual(missing((files) => (files["playwright.config.mjs"] = `import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing"; const gl = [...SOFTWARE_GL_ARGS]; // ${four}`)), []);
  assert.deepEqual(missing((files) => (files["test/e2e/support.mjs"] = `const args = [${four}, "--disable-gpu-rasterization"];`)), []);
  assert.deepEqual(missing((files) => (files["e2e/freeze.demo.ts"] = `const args = [${four}];`)), ["software-gl"]);
  assert.match(standard.standardOf(make((files) => (files["test/e2e/support.mjs"] = `const args = [${four}];`))).missing[0]?.say ?? "", /test[\\/]e2e[\\/]support\.mjs/);
  assert.deepEqual(missing((files) => (files["scripts/shots.ts"] = `const args = [${four}];`)), [], "a script that is not a test is not read");
});

test("from kazoku-ui 1.2 the family's files and the docs site are the part's: no copy passes, a copy left behind or an older kazoku-ui is named", () => {
  const onPart = (files: Record<string, string | null>) => {
    files["package.json"] = JSON.stringify({ name: "@johnmorrisdotca/sample-pkg", packageManager: "pnpm@10.34.10", homepage: HOME, scripts: { "test:usage": "node scripts/check-usage.ts", "docs:site": "kazoku-docs-site build" }, devDependencies: { "@johnmorrisdotca/kazoku-ui": "^1.2.0" } });
    for (const file of ["scripts/family-template.mjs", "scripts/family-readme.mjs", "demo/family.css", "scripts/docs-site.mjs"]) files[file] = null;
  };
  assert.deepEqual(missing(onPart), ["family-version"], "the family's files are the part's, but every site needs version 2");
  assert.deepEqual(missing((files) => { onPart(files); files["package.json"] = (files["package.json"] ?? "").replace("^1.2.0", "^2.0.0"); }), []);
  assert.deepEqual(missing((files) => { onPart(files); files["demo/family.css"] = "/* a copy */"; }), ["family-version", "family-files"]);
  assert.deepEqual(missing((files) => { onPart(files); files["package.json"] = (files["package.json"] ?? "").replace("^1.2.0", "^1.1.0"); }), ["family-version", "family-files", "docs-site"]);
  assert.deepEqual(missing((files) => { onPart(files); files["package.json"] = (files["package.json"] ?? "").replace("kazoku-docs-site build", "node build"); }), ["family-version", "docs-site"]);
});

test("the data door: a copy of the template passes, no copy is not asked for, a changed copy is named, and the recorded hash is the template's", () => {
  const template = readFileSync(new URL("../templates/data-door.ts", import.meta.url), "utf8");
  assert.equal(standard.DATA_DOOR_SHA256, createHash("sha256").update(template.replace(/\r\n/g, "\n")).digest("hex"), "templates/check-standard.mjs records the hash of templates/data-door.ts: update DATA_DOOR_SHA256 when the template changes");
  assert.deepEqual(missing((files) => (files["src/data-door.ts"] = template)), []);
  assert.deepEqual(missing((files) => (files["src/data-door.ts"] = template.replace(/\n/g, "\r\n"))), [], "line ends do not matter");
  assert.deepEqual(missing((files) => (files["src/data-door.ts"] = "export const mine = 1;")), ["data-door"]);
  const root = make((files) => (files["src/data-door.ts"] = "export {};"));
  try {
    assert.match(standard.standardOf(root).missing[0]?.say ?? "", /differs from kazoku-ui's templates\/data-door\.ts/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the Playwright image: each workflow's tag matches every @playwright/test the lockfile pins, read the ways a workflow and a lockfile write them", () => {
  const say = (change: (files: Record<string, string | null>) => void): string[] => {
    const root = make(change);
    try {
      return standard.standardOf(root).missing.filter((one) => one.item === "playwright-image").flatMap((one) => one.say.split("; "));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };
  const ci = (text: string) => (files: Record<string, string | null>) => (files[".github/workflows/ci.yml"] = text);
  assert.deepEqual(say(() => undefined), []);
  assert.deepEqual(say(ci("- run: pnpm test:usage")), [], "no image, nothing to match");
  // the container: shorthand, and a tag other than -noble, which the message keeps
  assert.deepEqual(say(ci("    container: mcr.microsoft.com/playwright:v1.64.1-jammy\n    steps:\n      - run: pnpm test:usage")), []);
  const jammy = say(ci("    container: mcr.microsoft.com/playwright:v1.63.0-jammy"));
  assert.equal(jammy.length, 1);
  assert.match(jammy[0] ?? "", /set ci\.yml's image to mcr\.microsoft\.com\/playwright:v1\.64\.1-jammy, the @playwright\/test of \. in pnpm-lock\.yaml \(now v1\.63\.0-jammy\)/);
  // a comment, on its own line or after one, is not a tag
  assert.deepEqual(say(ci("    # was mcr.microsoft.com/playwright:v1.50.0-noble\n    container:\n      image: mcr.microsoft.com/playwright:v1.64.1-noble # not mcr.microsoft.com/playwright:v1.40.0-noble")), []);
  // a correct tag beside a wrong one: only the wrong one is named
  const mixed = say((files) => (files[".github/workflows/docs.yml"] = "    container:\n      image: mcr.microsoft.com/playwright:v1.63.0-noble"));
  assert.equal(mixed.length, 1);
  assert.match(mixed[0] ?? "", /docs\.yml/);
  // a tag that is not a whole version is not checked
  assert.deepEqual(say(ci("    container:\n      image: mcr.microsoft.com/playwright:${{ env.PW }}\n    other: mcr.microsoft.com/playwright:latest mcr.microsoft.com/playwright:v1.64")), []);
  // a catalog: the importer and the catalog both pin it, and both are read
  const catalog = "catalogs:\n  default:\n    '@playwright/test':\n      specifier: ^1.64.0\n      version: 1.64.1\nimporters:\n  .:\n    devDependencies:\n      '@playwright/test':\n        specifier: 'catalog:'\n        version: 1.64.1\n";
  assert.deepEqual(say((files) => (files["pnpm-lock.yaml"] = catalog)), []);
  // two importers on two versions: the one that differs is named
  const two = say((files) => (files["pnpm-lock.yaml"] = `${files["pnpm-lock.yaml"]}  site:\n    devDependencies:\n      '@playwright/test':\n        specifier: ^1.60.0\n        version: 1.60.0\n`));
  assert.equal(two.length, 1);
  assert.match(two[0] ?? "", /v1\.60\.0-noble, the @playwright\/test of site/);
  // the older one-line form is read; a link: is said plainly
  assert.deepEqual(say((files) => (files["pnpm-lock.yaml"] = "devDependencies:\n  '@playwright/test': 1.64.1\n")), []);
  const linked = say((files) => (files["pnpm-lock.yaml"] = "importers:\n  .:\n    devDependencies:\n      '@playwright/test':\n        specifier: link:../playwright\n        version: link:../playwright\n"));
  assert.match(linked[0] ?? "", /gives @playwright\/test for \. as "link:\.\.\/playwright", not a version this check can read/);
  // an image with no Playwright in the lockfile
  assert.match(say((files) => (files["pnpm-lock.yaml"] = null))[0] ?? "", /pnpm-lock\.yaml names no @playwright\/test/);
});

test("an item that cannot apply is exempt when package.json says why, and not when it does not", () => {
  const exempt = (reason: string) => (files: Record<string, string | null>) => {
    files["README.md"] = README.replace("Angular and ", "");
    files["package.json"] = JSON.stringify({ name: "@johnmorrisdotca/sample-pkg", packageManager: "pnpm@10.34.10", homepage: HOME, scripts: { "test:usage": "x" }, devDependencies: { "@johnmorrisdotca/kazoku-ui": "^2.0.0" }, family: { notApplicable: { angular: reason } } });
  };
  assert.deepEqual(missing(exempt("a data package with no element to put in a template")), []);
  assert.deepEqual(missing(exempt("no")), ["angular"]);
  const unknown = (files: Record<string, string | null>) => (files["package.json"] = JSON.stringify({ name: "@johnmorrisdotca/sample-pkg", packageManager: "pnpm@10.34.10", homepage: HOME, scripts: { "test:usage": "x" }, devDependencies: { "@johnmorrisdotca/kazoku-ui": "^2.0.0" }, family: { notApplicable: { nothing: "not an item on the list at all" } } }));
  assert.deepEqual(missing(unknown), ["nothing"]);
});

test("the page frame: a page that lacks the title, the header or the credit line is named, with what it lacks; placeholders and exempt pages count", () => {
  const say = (change: (files: Record<string, string | null>) => void): string => {
    const root = make(change);
    try {
      return standard.standardOf(root).missing.map((one) => one.say).join("|");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };
  assert.match(say((files) => (files["demo/builder.html"] = "<kazoku-embed-panel></kazoku-embed-panel>")), /builder\.html \(a <title>, <kazoku-page-header>, <kazoku-page-credits>\)/);
  assert.match(say((files) => (files["demo/embed.html"] = "<!doctype html><title>Embed</title>")), /embed\.html \(<kazoku-page-credits>\)/);
  // An embed page needs no header; a test page needs nothing; the build's placeholders are the tags.
  assert.deepEqual(missing((files) => (files["demo/builder.html"] = "<!--frame:head--><!--frame:header--><!--frame:credits--><kazoku-embed-panel></kazoku-embed-panel>")), []);
  assert.deepEqual(missing((files) => (files["demo/builder.html"] = "<!--family:head--><!--frame:header--><!--frame:credits--><kazoku-embed-panel></kazoku-embed-panel>")), []);
  assert.deepEqual(missing((files) => (files["demo/embed-3d.html"] = "<!doctype html><title>3D</title><!--frame:credits-->")), []);
  assert.deepEqual(missing((files) => (files["demo/embed-panel.html"] = "<!doctype html>")), ["page-frame"], "embed-panel.html is a page like any other");
});

test("the check is plain JavaScript with no dependency and names no private host or key", () => {
  const text = readFileSync(new URL("../templates/check-standard.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(text, /^import .* from "(?!node:)/m);
  assert.doesNotMatch(text, /\/Users\/|\/home\/|\b(?:10|192\.168)\.\d+\.\d+\.\d+\b|ghp_|sbp_|sk-/);
});

test("a home-made button is refused, and one that belongs to the game is named in package.json", () => {
  const css = `/* .old button { background: red; } */
.tools button:hover, .fam-seg button { background: #fff; }
.plain button { background: none; border: 0; }
.buttons { background: #fff; }
@media (width > 600px) { .hand .tile button[aria-pressed="true"] { padding: 0; border: 1px solid red; } }`;
  const found = (own?: Record<string, string>) => {
    const root = make((files) => {
      files["demo/demo.css"] = css;
      files["package.json"] = JSON.stringify({ ...(JSON.parse(files["package.json"] ?? "") as object), family: { ownButtons: own } });
    });
    const say = standard.standardOf(root).missing.filter((one) => one.item === "family-buttons").map((one) => one.say).join();
    rmSync(root, { recursive: true, force: true });
    return say;
  };
  const tile = '.hand .tile button[aria-pressed="true"]';
  assert.match(found(), /\.tools button:hover \(demo\/demo\.css\); \.hand \.tile button/);
  assert.doesNotMatch(found(), /old|fam-seg|plain|\.buttons/);
  assert.doesNotMatch(found({ [tile]: "a tile" }), /hand/);
  assert.equal(found({ [tile]: "a tile", ".tools button:hover": "a key of the calculator" }), "");
  assert.match(found({ [tile]: "a tile", ".tools button:hover": "a key", ".gone button": "a card" }), /take these out.*\.gone button/);
});

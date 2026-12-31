import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "vitest";

interface FrontMatter { data: Record<string, string> | null; body: string; problems: { line: number; text: string }[] }
const docs = (await import(new URL("../src/docs-site/index.mjs", import.meta.url).href)) as {
  DOCS_SITE_VERSION: string;
  GUIDE_SECTIONS: string[];
  buildDocsSite(options: { root: string; out: string; search: boolean; log: (message: string) => void }): Promise<unknown>;
  parseFrontMatter(text: string): FrontMatter;
  renderMarkdown(markdown: string): string;
  packageOf(root: string): { id: string; name: string; inFamily: boolean; job: string | null; headline: string };
  docsProblems(root: string): string[];
  slugOf(text: string): string;
  measureBundles(root: string): Promise<{ measured: string; entries: Record<string, { minified: number; gzip: number; chunks?: { count: number; minified: number; gzip: number; largestGzip: number } }> }>;
  DOCS_WORDS: { en: Record<string, string>; ja: Record<string, string> };
};

test("the generator reads front matter as YAML does, and renders a run of tabbed blocks as one set of tabs", () => {
  const read = docs.parseFrontMatter('---\ntitle: "Maps: a guide"\nsection: how-to\n---\n\nBody\n');
  assert.deepEqual(read.problems, []);
  assert.equal(read.data?.title, "Maps: a guide");
  assert.equal(docs.parseFrontMatter("---\ntitle: Maps: a guide\n---\n").problems.length, 1);
  const html = docs.renderMarkdown('```ts tab="One"\nlet a = 1;\n```\n\n```ts tab="Two"\nlet b = 2;\n```\n');
  assert.equal((html.match(/class="docs-tabs"/g) ?? []).length, 1);
  assert.equal((html.match(/docs-tab-name/g) ?? []).length, 2);
  assert.equal(docs.slugOf("A Heading, here!"), "a-heading-here");
  assert.equal(docs.slugOf("Where it runs / 動く所"), "where-it-runs--動く所");
});

test("a package in the family is read from its package.json and docs/site.json, and a guide with bad front matter is named", () => {
  const root = mkdtempSync(join(tmpdir(), "docs-site-"));
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  try {
    put("package.json", JSON.stringify({ name: "@johnmorrisdotca/hata", version: "1.0.0", description: "Flags", homepage: "https://johnmorrisdotca.github.io/hata/", exports: {} }));
    put("docs/site.json", JSON.stringify({ job: "Flags for JavaScript" }));
    put("docs/guides/start.md", "---\ntitle: Start: here\nsection: tutorial\ndescription: Begin here.\n---\n\n## Hello\n");
    const site = docs.packageOf(root);
    assert.equal(site.id, "hata");
    assert.equal(site.inFamily, true);
    assert.equal(site.job, "Flags for JavaScript");
    assert.match(site.headline, / — Flags for JavaScript$/);
    assert.ok(docs.docsProblems(root).some((line) => /start\.md:2 front matter title has a colon/.test(line)), "the bad front matter is named with its file and line");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});


test("the docs build writes guides, links and machine-readable files, and refuses to replace them if a link breaks", async () => {
  const root = mkdtempSync(join(tmpdir(), "docs-site-"));
  const out = join(root, "site");
  const put = (path: string, text: string) => {
    const destination = join(root, path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, text);
  };
  const messages: string[] = [];
  const build = () => docs.buildDocsSite({ root, out, search: false, log: (message) => { messages.push(message); } });
  const guide = (title: string, section: string, body: string) => `---\ntitle: ${title}\nsection: ${section}\ndescription: Read the guide.\n---\n\n${body}\n`;
  try {
    put("package.json", JSON.stringify({ name: "@johnmorrisdotca/example", version: "1.2.3", description: "A sample package", exports: {} }));
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package" }));
    put("CHANGELOG.md", "# Changelog\n\n## [1.2.3] - 2026-11-14\n\n- A change.\n");
    mkdirSync(join(root, "dist"));
    for (const section of docs.GUIDE_SECTIONS) {
      const body = section === "tutorial" ? "## Start\n\nRead the [explanation](explanation.md#next)." : "## Next\n\nMore about the package.";
      put(`docs/guides/${section}.md`, guide(section, section, body));
    }

    await build();
    const previous = readFileSync(join(out, "docs/guides/tutorial.html"), "utf8");
    assert.match(previous, /href="explanation\.html#next"/);
    assert.match(previous, /<button type="button" class="lang-opener" lang="en" popovertarget="docs-lang" aria-label="EN, Language">/);
    assert.match(previous, /<a href="[^"]*ja\/guides\/tutorial\.html" data-lang="ja" lang="ja" hreflang="ja"><span>日本語<\/span><span class="english" lang="en">Japanese<\/span><\/a>/);
    assert.match(previous, /data-lang="en"[^>]* aria-current="true"><span>English<\/span><\/a>/);
    assert.doesNotMatch(previous, />Close<\/button>/);
    assert.match(readFileSync(join(out, "docs/ja/guides/tutorial.html"), "utf8"), /<html lang="ja"/);
    assert.match(readFileSync(join(out, "docs/changelog.html"), "utf8"), /A change\./);
    const api = readFileSync(join(out, "api.html"), "utf8");
    assert.match(api, /<header>[\s\S]*<main id="content"[\s\S]*<\/main>\s*<footer/, "the one-page reference has the header and the footer of the docs");
    assert.match(api, /<a href="docs\/ja\/index\.html" data-lang="ja"/);
    assert.match(readFileSync(join(out, "llms.txt"), "utf8"), /docs\/guides\/tutorial\.md/);
    const map = readFileSync(join(out, "sitemap.xml"), "utf8");
    assert.match(map, /<loc>https:\/\/johnmorrisdotca\.github\.io\/example\/docs\/ja\/<\/loc>/);
    assert.match(map, /hreflang="x-default" href="https:\/\/johnmorrisdotca\.github\.io\/example\/docs\/guides\/tutorial\.html"/);
    assert.doesNotMatch(map, /search\.html|api\.html|index\.html/);
    assert.match(previous, /<link rel="alternate" hreflang="x-default" /);
    assert.match(readFileSync(join(out, "docs/guides/tutorial.html"), "utf8"), /<link rel="canonical" href="https:\/\/johnmorrisdotca\.github\.io\/example\/docs\/guides\/tutorial\.html" \/>/);
    assert.ok(messages.some((message) => /6 guides have no Japanese yet/.test(message)));

    const home = () => readFileSync(join(out, "docs/index.html"), "utf8");
    assert.match(home(), /<h2 id="install">/);
    assert.match(home(), /<h3 id="learn">Learn<\/h3>/);
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package", home: "explanation" }));
    await build();
    assert.match(home(), /<h2 id="next"[\s\S]*More about the package\.[\s\S]*<h2 id="start-here">/);
    assert.doesNotMatch(home(), /<h2 id="install">|docs-lead/);
    const menu = /<nav class="docs-side"[\s\S]*?<\/nav>/.exec(home())?.[0] ?? "";
    assert.doesNotMatch(menu, /guides\/explanation\.html/, "the guide on the home page is in the menu once, as Overview");
    assert.match(readFileSync(join(out, "docs/ja/index.html"), "utf8"), /<div lang="en">[\s\S]*More about the package\./);
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package", home: "absent" }));
    assert.ok(docs.docsProblems(root).some((problem) => problem.includes("docs/guides/absent.md is not there")));
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package" }));

    const tutorial = (language = "") => readFileSync(join(out, `docs/${language}guides/tutorial.html`), "utf8");
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package", script: "graphs.js" }));
    await build();
    assert.doesNotMatch(tutorial(), /graphs\.js/, "no page asks for a script that was not built");
    assert.ok(messages.some((message) => /names the script graphs\.js, and it is not in the built site/.test(message)));
    put("site/graphs.js", "");
    await build();
    assert.match(tutorial(), /<script type="module" src="\.\.\/\.\.\/graphs\.js"><\/script>/);
    assert.match(tutorial("ja/"), /<script type="module" src="\.\.\/\.\.\/\.\.\/graphs\.js"><\/script>/);
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package" }));

    put("docs/guides/tutorial-2.md", guide("Second tutorial", "tutorial", "More."));
    await build();
    assert.match(home(), /<details open><summary>Getting started<\/summary>/, "the first steps are visible without a click");
    assert.match(home(), /<details><summary>Explanation<\/summary>/);
    rmSync(join(root, "docs/guides/tutorial-2.md"));
    await build();

    put("docs/guides/tutorial.md", guide("Tutorial", "tutorial", "[Broken](explanation.md#absent)."));
    await assert.rejects(build(), /explanation\.md#absent.*names no heading/);
    assert.equal(readFileSync(join(out, "docs/guides/tutorial.html"), "utf8"), previous);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the size of an entry is the entry file alone, and what it loads on demand is counted apart", async () => {
  const root = mkdtempSync(join(tmpdir(), "docs-size-"));
  try {
    mkdirSync(join(root, "src"), { recursive: true });
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "@example/lazy", version: "1.0.0", exports: { ".": "./dist/index.js", "./plain": "./dist/plain.js" } }));
    const table = Array.from({ length: 400 }, (_, i) => `"row ${i} ${(i * 2654435761) % 99991}"`).join(",");
    writeFileSync(join(root, "src", "index.ts"), 'export const load = () => import("./big.ts");\nexport const small = 1;\n');
    writeFileSync(join(root, "src", "big.ts"), `export const rows = [${table}];\n`);
    writeFileSync(join(root, "src", "plain.ts"), 'export const answer = 42;\n');
    const { entries, measured } = await docs.measureBundles(root);
    assert.match(measured, /splitting/);
    const lazy = entries["."]!;
    assert.ok(lazy.minified < 400, `the entry alone is small (${lazy.minified} bytes)`);
    assert.equal(lazy.chunks?.count, 1);
    assert.ok(lazy.chunks!.minified > 4000 && lazy.chunks!.gzip > 500, "the file loaded on demand is counted apart");
    assert.equal(lazy.chunks!.largestGzip, lazy.chunks!.gzip);
    assert.equal(entries["./plain"]!.chunks, undefined, "an entry that loads nothing on demand has no chunks");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a file that an entry shares with a part loaded later counts with the entry when it is imported at once", async () => {
  const root = mkdtempSync(join(tmpdir(), "docs-size-"));
  try {
    mkdirSync(join(root, "src"), { recursive: true });
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "@example/shared", version: "1.0.0", exports: { ".": "./dist/index.js" } }));
    const rows = Array.from({ length: 400 }, (_, i) => `"row ${i} ${(i * 2654435761) % 99991}"`).join(",");
    writeFileSync(join(root, "src", "shared.ts"), `export const rows = [${rows}];\n`);
    writeFileSync(join(root, "src", "later.ts"), 'import { rows } from "./shared.ts";\nexport const last = rows[399];\n');
    writeFileSync(join(root, "src", "index.ts"), 'import { rows } from "./shared.ts";\nexport const first = () => rows[0];\nexport const load = () => import("./later.ts");\n');
    const entry = (await docs.measureBundles(root)).entries["."]!;
    assert.ok(entry.minified > 4000, `the shared rows load with the entry (${entry.minified} bytes)`);
    assert.equal(entry.chunks?.count, 1);
    assert.ok(entry.chunks!.minified < 400, `only the small part waits (${entry.chunks!.minified} bytes)`);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("both languages have the words for an entry that loads files on demand", () => {
  for (const language of ["en", "ja"] as const) for (const key of ["size", "sizeChunks", "sizeLazy"]) assert.ok(docs.DOCS_WORDS[language][key], `${language} ${key}`);
  for (const key of ["{size}", "{count}", "{total}", "{largest}"]) for (const language of ["en", "ja"] as const) assert.ok(docs.DOCS_WORDS[language].sizeChunks!.includes(key), `${language} ${key}`);
});

test("an entry that loads parts later is measured by its own file, whichever part comes first", async () => {
  const root = mkdtempSync(join(tmpdir(), "docs-size-"));
  try {
    mkdirSync(join(root, "src"), { recursive: true });
    writeFileSync(join(root, "package.json"), JSON.stringify({ name: "@example/parts", version: "1.0.0", exports: { "./picker": "./dist/picker.js" } }));
    const rows = (count: number) => Array.from({ length: count }, (_, i) => `"row ${i} ${(i * 2654435761) % 99991}"`).join(",");
    // Past eight parts, the bundler can list a part before the entry that loads it.
    const parts = Array.from({ length: 10 }, (_, i) => i);
    writeFileSync(join(root, "src", "picker.ts"), `export const load = () => Promise.all([${parts.map((i) => `import("./part${i}.ts")`).join(", ")}]);\n`);
    for (const i of parts) writeFileSync(join(root, "src", `part${i}.ts`), `export const rows = [${rows(i === 7 ? 400 : 50)}];\n`);
    const { entries } = await docs.measureBundles(root);
    const picker = entries["./picker"];
    assert.ok(picker !== undefined && picker.minified < 800, `the entry's own file is measured (${picker?.minified} bytes)`);
    assert.equal(picker.chunks?.count, parts.length);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the Markdown copies give api: and entry: links their addresses, and a site cannot be built over the guides", async () => {
  const root = mkdtempSync(join(tmpdir(), "docs-links-"));
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const build = (out: string, messages: string[] = []) => docs.buildDocsSite({ root, out, search: false, log: (message) => { messages.push(message); } });
  try {
    put("package.json", JSON.stringify({ name: "@johnmorrisdotca/example", version: "1.0.0", description: "A sample package", type: "module", exports: { "./deep-sky": "./dist/deep-sky.js" } }));
    put("docs/site.json", JSON.stringify({ job: "A sample package" }));
    put("src/deep-sky.ts", '/**\n * One.\n *\n * @example\n * ```ts no-run no-check\n * import { one } from "@johnmorrisdotca/example/deep-sky";\n * ```\n */\nexport const one = 1;\n');
    mkdirSync(join(root, "dist"));
    for (const section of docs.GUIDE_SECTIONS) put(`docs/guides/${section}.md`, `---\ntitle: ${section}\nsection: ${section}\ndescription: Read it.\n---\n\n## Next\n\nSee [one](api:deep-sky.one) and [all](entry:deep-sky).\n`);
    await build(join(root, "site"));
    const markdown = readFileSync(join(root, "site/docs/guides/tutorial.md"), "utf8");
    assert.match(markdown, /\[one\]\(https:\/\/johnmorrisdotca\.github\.io\/example\/docs\/api\/deep-sky\/one\.md\)/);
    assert.match(markdown, /\[all\]\(https:\/\/johnmorrisdotca\.github\.io\/example\/docs\/api\/deep-sky\/index\.md\)/);
    await assert.rejects(build(root), /holds the package's own guides/);
    assert.ok(readFileSync(join(root, "docs/guides/tutorial.md"), "utf8"), "the guides are still there");
    // The same folder by another name: a link to it and, where the disk takes either, other letters.
    symlinkSync(root, join(root, "by-link"));
    await assert.rejects(build(join(root, "by-link")), /holds the package's own guides/);
    if (existsSync(root.toUpperCase())) await assert.rejects(build(root.toUpperCase()), /holds the package's own guides/);
    assert.ok(readFileSync(join(root, "docs/guides/tutorial.md"), "utf8"), "the guides are still there");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);

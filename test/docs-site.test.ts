import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
    assert.match(readFileSync(join(out, "docs/ja/guides/tutorial.html"), "utf8"), /<html lang="ja"/);
    assert.match(readFileSync(join(out, "docs/changelog.html"), "utf8"), /A change\./);
    assert.match(readFileSync(join(out, "llms.txt"), "utf8"), /docs\/guides\/tutorial\.md/);
    assert.ok(messages.some((message) => /5 guides have no Japanese yet/.test(message)));

    put("docs/guides/tutorial.md", guide("Tutorial", "tutorial", "[Broken](explanation.md#absent)."));
    await assert.rejects(build(), /explanation\.md#absent.*names no heading/);
    assert.equal(readFileSync(join(out, "docs/guides/tutorial.html"), "utf8"), previous);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

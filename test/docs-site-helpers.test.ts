import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "vitest";

const docs = (await import(new URL("../src/docs-site/index.mjs", import.meta.url).href)) as {
  escapeHtml(text: string): string;
  fencesOf(markdown: string): { info: string; lang: string; flags: string[]; code: string; line: number }[];
  highlight(code: string, lang: string): string;
  importLineOf(item: { name: string; kind: string; importPath: string }): string;
  navigationEntries(entries: { key: string; slug: string }[], currentPath: string): { key: string; slug: string }[];
  renderMarkdown(markdown: string, options?: Record<string, unknown>): string;
  shortLabel(title: string, key?: string): string;
  sizeBadge(site: { docsUrl: string }, gzip: number): string;
  packageOf(root: string): unknown;
  referenceOf(site: unknown): { entries: { key: string; doc: string; names: { name: string }[] }[]; items: { name: string; kind: string; page: string; entry: string }[]; unread: unknown[] };
};

test("a sidebar name keeps a short clause, and a long sentence falls back to the export's path", () => {
  assert.equal(docs.shortLabel("Speed buttons: a row of speed choices for a view"), "Speed buttons");
  assert.equal(docs.shortLabel("Menu (the settings menu)"), "Menu");
  assert.equal(docs.shortLabel("Short title"), "Short title");
  assert.equal(docs.shortLabel("Short, then a very long clause that goes on and on and on for far too many words", "./deep-sky/ngc-shape"), "Short");
  assert.equal(docs.shortLabel("A sentence that is far too long to fit on one line of a sidebar entry at all", "./deep-sky/ngc-shape"), "Deep Sky NGC Shape");
  assert.equal(docs.shortLabel("Supercalifragilistic-expialidocious-word", "."), "Supercalifragilistic-expialidocious-word");
  assert.equal(docs.shortLabel("", "./a/b"), "A B");
});

test("a long list of siblings hides all but the page being read", () => {
  const many = Array.from({ length: 60 }, (_, i) => ({ key: `group/item-${i}`, slug: `group-item-${i}` }));
  const alone = [{ key: "other/one", slug: "other-one" }];
  const shown = docs.navigationEntries([...many, ...alone], "api/group-item-3/");
  assert.deepEqual(shown.map((entry) => entry.slug), ["group-item-3", "other-one"]);
  assert.equal(docs.navigationEntries(many.slice(0, 5), "api/x/").length, 5);
});

test("the README size badge names the size and links to the main entry's page", () => {
  const badge = docs.sizeBadge({ docsUrl: "https://example.test/docs/" }, 2048);
  assert.ok(badge.startsWith('<a href="https://example.test/docs/api/main/index.html">'));
  assert.ok(badge.includes("minified and gzipped"));
});

test("an import line is a type import for a type, and names a default export value", () => {
  assert.equal(docs.importLineOf({ name: "wordsFor", kind: "function", importPath: "@a/b/words" }), 'import { wordsFor } from "@a/b/words";');
  assert.equal(docs.importLineOf({ name: "Words", kind: "type", importPath: "@a/b" }), 'import type { Words } from "@a/b";');
  assert.equal(docs.importLineOf({ name: "default", kind: "value", importPath: "@a/b/define" }), 'import value from "@a/b/define";');
});

test("fenced blocks are read with their language, flags, code and line, and indented fences lose their indent", () => {
  const found = docs.fencesOf("text\n```ts run\nlet a = 1;\n```\n\n  ~~~js\n  let b = 2;\n  ~~~\n```unclosed\nnever closed");
  assert.deepEqual(found, [
    { info: "ts run", lang: "ts", flags: ["run"], code: "let a = 1;", line: 2 },
    { info: "js", lang: "js", flags: [], code: "let b = 2;", line: 6 },
  ]);
});

test("the highlighter marks comments, strings, numbers and keywords, escapes the rest, and leaves other languages as text", () => {
  const html = docs.highlight('const a = "x"; // note\nlet n = 1_000 < 2;', "ts");
  assert.ok(html.includes('<span class="tk-k">const</span>'));
  assert.ok(html.includes('<span class="tk-s">&quot;x&quot;</span>'));
  assert.ok(html.includes('<span class="tk-c">// note</span>'));
  assert.ok(html.includes('<span class="tk-n">1_000</span>'));
  assert.ok(html.includes("&lt;"));
  assert.equal(docs.highlight("<b>&</b>", "sh"), "&lt;b&gt;&amp;&lt;/b&gt;");
  assert.equal(docs.escapeHtml('a<b>&"c'), "a&lt;b&gt;&amp;&quot;c");
});

test("Markdown shows raw HTML as text, links what resolves and only text for what does not, and boxes a table", () => {
  const html = docs.renderMarkdown(
    [
      "<b>raw</b>",
      "",
      "[ok](./a.md \"Title\") and [gone](./b.md) and [out](https://example.test)",
      "",
      "![a picture](pic.png \"Pic\") and ![nothing](none.png)",
      "",
      "`wordsFor()` and `plain`",
      "",
      "| A | B |",
      "|:--|--:|",
      "| 1 | 2 |",
      "| one<br>一 | 3 |",
    ].join("\n"),
    {
      resolve: (href: string) => (href.includes("b.md") ? null : href),
      image: (href: string) => (href === "none.png" ? null : href),
      code: (name: string) => (name === "wordsFor" ? "api/words/" : null),
    },
  );
  assert.ok(html.includes("&lt;b&gt;raw&lt;/b&gt;"));
  assert.ok(html.includes("one<br>一</td>"));
  assert.ok(html.includes('<a href="./a.md" title="Title">ok</a>'));
  assert.ok(!html.includes("b.md"));
  assert.ok(html.includes('rel="noopener"'));
  assert.ok(html.includes('<img src="pic.png" alt="a picture" title="Pic" loading="lazy" decoding="async">'));
  assert.ok(html.includes("nothing") && !html.includes("none.png"));
  assert.ok(html.includes('<a href="api/words/"><code>wordsFor()</code></a>'));
  assert.ok(html.includes("<code>plain</code>"));
  assert.ok(html.includes('<div class="fam-table-box"><table>'));
  assert.ok(html.includes('<th style="text-align:left">A</th>') && html.includes('<td style="text-align:right">2</td>'));
});

test("the reference describes each export from its declaration and doc comment, one page for each", async () => {
  const root = mkdtempSync(join(tmpdir(), "docs-reference-"));
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  try {
    put("package.json", JSON.stringify({ name: "@johnmorrisdotca/sample", version: "1.0.0", description: "A sample", exports: { ".": "./dist/index.js", "./words": { import: { types: "./dist/words.d.ts", default: "./dist/words.js" }, require: { types: "./dist/words.d.cts", default: "./dist/words.cjs" } } } }));
    put("docs/site.json", JSON.stringify({ title: "Sample", job: "A sample package" }));
    put("CHANGELOG.md", "# Changelog\n\n## [1.0.0] - 2026-11-14\n\n- First.\n");
    put(
      "src/words.ts",
      [
        "/** The words of the part.",
        " *",
        " * @packageDocumentation",
        " */",
        "",
        "/** What a reader sees. */",
        "export interface Words {",
        "  /** The name. */",
        "  name: string;",
        "}",
        "",
        "/** The language of a text, `en` or `ja`. */",
        "export type Language = \"en\" | \"ja\";",
        "",
        "/** The English words. */",
        "export const EN: Words = { name: \"Sample\" };",
        "",
        "/**",
        " * Says the words for a language.",
        " * @param language - `en` or `ja`.",
        " * @param extra - words laid over the language's.",
        " * @returns the words.",
        " * @example",
        " * ```ts",
        " * wordsFor(\"en\");",
        " * ```",
        " */",
        "export function wordsFor(language: Language, extra?: Partial<Words>): Words {",
        "  return { ...EN, ...extra, name: language === \"en\" ? EN.name : \"サンプル\" };",
        "}",
        "",
        "/** A part's element. */",
        "export class Part {",
        "  /** The language. */",
        "  language: Language = \"en\";",
        "  /** Says it. */",
        "  say(): string {",
        "    return wordsFor(this.language).name;",
        "  }",
        "}",
        "",
      ].join("\n"),
    );
    put("src/index.ts", 'export { wordsFor, EN, Part } from "./words.ts";\nexport type { Words, Language } from "./words.ts";\n');
    const { entries, items, unread } = docs.referenceOf(docs.packageOf(root));
    assert.deepEqual(unread, []);
    assert.deepEqual(items.map((item) => `${item.name}:${item.kind}`).sort(), ["EN:const", "Language:type", "Part:class", "Words:type", "wordsFor:function"].sort());
    assert.ok(items.every((item) => item.page.startsWith("api/words/") && item.page.endsWith(".html")), "each export is filed under the entry that is not the package's own");
    assert.match(entries.find((entry) => entry.key === "./words")?.doc ?? "", /The words of the part\./);
    assert.equal(entries.find((entry) => entry.key === ".")?.names.length, 5);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);

test("an HTML comment stays off the page, and other HTML is shown as it is written", () => {
  assert.equal(docs.renderMarkdown("<!-- table:sizes -->\n<!-- /table:sizes -->\n\nOne <!-- note --> two.").trim(), "<p>One  two.</p>");
  assert.ok(docs.renderMarkdown("<!-- a --> <b>bold</b>").includes("&lt;b&gt;"));
});

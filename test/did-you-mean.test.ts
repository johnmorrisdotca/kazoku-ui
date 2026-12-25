import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "vitest";

import { indexItems } from "../src/collection-picker/items.ts";
import { suggestFor } from "../src/collection-picker/suggest.ts";
import { didYouMean } from "../src/shared/did-you-mean.ts";

const docs = (await import(new URL("../src/docs-site/index.mjs", import.meta.url).href)) as {
  suggestionWords(texts: string[], lang?: string): string[];
  buildDocsSite(options: { root: string; out: string; search: boolean; log: () => void }): Promise<unknown>;
};

/** The words of this package's own guides: their titles and headings. */
const guideWords = (lang: "en" | "ja"): string[] => {
  const folder = new URL(lang === "ja" ? "../docs/guides/ja/" : "../docs/guides/", import.meta.url);
  const texts = readdirSync(folder).filter((file) => file.endsWith(".md")).flatMap((file) => [...readFileSync(new URL(file, folder), "utf8").matchAll(/^(?:title:|#{2,3}) (.*)$/gm)].map((found) => found[1] as string));
  return docs.suggestionWords(texts, lang);
};

test("twenty misspellings of words in the guides each find their word", () => {
  const words = guideWords("en");
  const cases = [
    ["serach", "search"], ["langauge", "language"], ["themse", "theme"], ["swich", "switch"], ["accesibility", "accessibility"],
    ["clok", "clock"], ["favorites", "favourites"], ["fliter", "filter"], ["recnet", "recent"], ["rendrer", "render"],
    ["keybaord", "keyboards"], ["troubleshoting", "troubleshooting"], ["upgradeing", "upgrading"], ["addres", "address"], ["colection", "collection"],
    ["pickr", "picker"], ["zomm", "zoom"], ["foter", "footer"], ["buton", "button"], ["slidder", "slider"],
  ];
  for (const [typed, meant] of cases) assert.equal(didYouMean(typed as string, words), meant, typed);
  assert.equal(didYouMean("langauge picker", words), "language picker");
});

test("Japanese misspellings find their word", () => {
  const words = guideWords("ja");
  for (const [typed, meant] of [["テーマー", "テーマ"], ["ドキメント", "ドキュメント"], ["インストル", "インストール"], ["スクリフト", "スクリプト"], ["ふりかな", "ふりがな"]]) assert.equal(didYouMean(typed as string, words), meant, typed);
});

test("nothing is suggested for nonsense, codes, numbers, short kanji words, or a word that is known", () => {
  const words = [...guideWords("en"), ...guideWords("ja"), "東京都", "京都"];
  for (const query of ["qwzkvj", "asdfgh", "xyzzy", "foo", "ab", "12345", "v1.2", "HR2491", "JIS", "漢字", "京部", "あああああ", "theme", "", "   ", "theme qwzkvj"]) assert.equal(didYouMean(query, words), undefined, JSON.stringify(query));
});

test("the picker offers only a word that finds an item, from the items' names and keywords", () => {
  const index = indexItems([
    { kind: "body", id: "mars", name: "Mars", keywords: ["planet"] },
    { kind: "place", id: "st", name: "Sapporo Tower" },
    { kind: "place", id: "nt", name: "Nagoya Castle" },
  ]);
  assert.equal(suggestFor(index, "plnet"), "planet");
  assert.equal(suggestFor(index, "saporro towr"), "Sapporo Tower");
  assert.equal(suggestFor(index, "Saporo Castel"), undefined, "no item has both words");
  assert.equal(suggestFor(index, "qwzkvj"), undefined);
});

test("the docs build writes one file of the site's words, and none when the site turns it off", async () => {
  const root = mkdtempSync(join(tmpdir(), "did-you-mean-"));
  const out = join(root, "site");
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  try {
    put("package.json", JSON.stringify({ name: "@johnmorrisdotca/example", version: "1.0.0", description: "A sample package", exports: {} }));
    put("docs/site.json", JSON.stringify({ job: "A sample package", didYouMean: ["Levenshtein"] }));
    for (const section of ["tutorial", "how-to", "explanation", "troubleshooting", "upgrading"]) put(`docs/guides/${section}.md`, `---\ntitle: Guide\nsection: ${section}\ndescription: Read this.\n---\n\n## Measuring distance\n`);
    mkdirSync(join(root, "dist"));
    await docs.buildDocsSite({ root, out, search: false, log: () => undefined });
    const made = (await import(pathToFileURL(join(out, "docs/did-you-mean.js")).href)) as { didYouMean: typeof didYouMean; words: { en: string[]; ja: string[] } };
    assert.equal(made.didYouMean("distnace", made.words.en), "distance");
    assert.equal(made.didYouMean("levenstein", made.words.en), "Levenshtein");
    assert.match(readFileSync(join(out, "docs/search.html"), "utf8"), /did-you-mean\.js/);

    put("docs/site.json", JSON.stringify({ job: "A sample package", didYouMean: false }));
    await docs.buildDocsSite({ root, out, search: false, log: () => undefined });
    assert.equal(existsSync(join(out, "docs/did-you-mean.js")), false);
    assert.doesNotMatch(readFileSync(join(out, "docs/search.html"), "utf8"), /did-you-mean/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// The words the search can suggest, and the one file the search page loads when it finds nothing. Part of docs-site (see index.mjs).
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { FAMILY } from "../family-template/index.mjs";
import { LANGS } from "./constants.mjs";

// Words that join a sentence, which no search is for.
const JOINING = new Set("all also and any are but can did does each for from had has have here how its just more most nor not off one only other out over per some such than that the their them then there they this too two very via was what when where which who why with yet you your".split(" "));

const plain = (html) => html.replace(/<[^>]*>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

/**
 * The words of some titles, headings and names: each word of three letters or more without a digit, once. A word with one
 * capital at its start is written small; a name such as `createViewController` or `QR` keeps its letters.
 */
export function suggestionWords(texts, lang = "en") {
  const segments = new Intl.Segmenter(lang, { granularity: "word" });
  const words = new Map();
  for (const text of texts) {
    for (const { segment, isWordLike } of segments.segment(text.replace(/[._]/g, " "))) {
      if (!isWordLike || [...segment].length < 3 || /\p{N}/u.test(segment) || JOINING.has(segment.toLowerCase()) || /^\p{Script=Hiragana}{3}$/u.test(segment)) continue;
      const word = /^\p{Lu}[\p{Ll}'’-]*$/u.test(segment) ? segment.toLowerCase() : segment;
      if (!words.has(word.toLowerCase())) words.set(word.toLowerCase(), word);
    }
  }
  return [...words.values()].sort();
}

/**
 * Write `docs/did-you-mean.js`: the words of the site's pages in each language, and the function that finds the closest one.
 * `extra` adds a site's own words, as they are written.
 */
export async function writeDidYouMean(model, pages, docs, extra = []) {
  const { build } = await import("esbuild");
  const names = [model.site.name, model.site.pkg.name.replace(/^@[^/]+\//, ""), ...(model.site.inFamily ? FAMILY.map((one) => one.name) : []), ...model.reference.items.map((item) => item.name)];
  const words = Object.fromEntries(LANGS.map((lang) => {
    const texts = pages.filter((page) => page.lang === lang && page.indexed !== false).flatMap((page) => [page.title, ...[...page.html.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((found) => plain(found[2]))]);
    return [lang, [...extra, ...suggestionWords([...names, ...texts], lang)]];
  }));
  const helper = ["../shared/did-you-mean.js", "../shared/did-you-mean.ts"].map((path) => fileURLToPath(new URL(path, import.meta.url))).find((path) => existsSync(path));
  const outfile = join(docs, "did-you-mean.js");
  await build({ stdin: { contents: `export { didYouMean } from ${JSON.stringify(helper)};\nexport const words = ${JSON.stringify(words)};\n`, resolveDir: dirname(helper) }, outfile, bundle: true, format: "esm", minify: true, charset: "utf8", logLevel: "silent" });
  return { outfile, words };
}

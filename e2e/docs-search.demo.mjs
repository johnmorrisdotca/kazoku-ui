import { expect, test } from "@playwright/test";
import { searchScript } from "../src/docs-site/assets.mjs";
import { DOCS_WORDS } from "../src/docs-site/words.mjs";

// The docs' search page script, with a stand-in search index and stand-in words files. As a real index does, it finds a page for some misspellings.
const page_ = (lang, on) => `<!doctype html><html lang="${lang}" data-docs-root="./"><head><meta charset="utf-8" /><title>Search</title></head><body><main>
<form id="docs-search-form" role="search" hidden><label for="docs-q">Search</label><input id="docs-q" type="search" /></form>
<p id="docs-noscript"></p><p id="docs-status" role="status" aria-live="polite"></p><ol id="docs-results"></ol></main>
<script>${searchScript(DOCS_WORDS[lang], on)}</script></body></html>`;
const INDEX = `export const options = async () => {};
export const search = async (query) => ({ results: query === "language" || query === "Lang" || query === "languge" ? [{ data: async () => ({ url: "#", meta: { title: "Language" }, excerpt: "language" }) }] : [] });`;
const WORDS = `export const words = { en: ["language"], ja: ["language"] };
export const knownIn = (latin) => (word) => latin.split(" ").includes(word);
export const didYouMean = (query, words, inText) => (!inText(query) && (query === "langauge" || query === "languge") ? "language" : undefined);`;

async function open(page, lang, on = true) {
  const asked = [];
  await page.route("**/search-test/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    asked.push(path);
    const body = path.endsWith("pagefind.js") ? INDEX : path.includes("did-you-mean-text-") ? 'export const latin = "language"; export const japanese = "";' : path.endsWith("did-you-mean.js") ? WORDS : page_(lang, on);
    return route.fulfill({ contentType: path.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8", body });
  });
  await page.goto("/search-test/search.html");
  return asked;
}

for (const [lang, phrase] of [["en", "Did you mean language?"], ["ja", "もしかして：language"]]) {
  test(`a typed word that is on no page gets the closest one, by keyboard (${lang})`, async ({ page }) => {
    const asked = await open(page, lang);
    await page.locator("#docs-q").fill("language");
    await expect(page.locator("#docs-results li")).toHaveCount(1);
    // The result shows the word, and the beginning of one, so no words are asked for.
    await page.locator("#docs-q").fill("Lang");
    await expect(page.locator("#docs-status")).toContainText("Lang");
    await page.waitForTimeout(300); // an import that had started would be on the list by now
    expect(asked.filter((path) => path.includes("did-you-mean"))).toEqual([]);
    await page.locator("#docs-q").fill("languge");
    await expect(page.locator("#docs-status")).toContainText(phrase);
    await expect(page.locator("#docs-results li"), "the results stay as they are").toHaveCount(1);
    expect(asked.filter((path) => path.includes("did-you-mean-text-")), "the words of this language only").toEqual([`/search-test/did-you-mean-text-${lang}.js`]);
    await page.locator("#docs-q").fill("langauge");
    await expect(page.locator("#docs-status")).toContainText(phrase);
    const link = page.getByRole("status").getByRole("link", { name: "language" });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#docs-q")).toHaveValue("language");
    await expect(page.locator("#docs-q")).toBeFocused();
    await expect(page.locator("#docs-results li")).toHaveCount(1);
  });
}

test("a site that turns it off asks for no words", async ({ page }) => {
  const asked = await open(page, "en", false);
  await page.locator("#docs-q").fill("langauge");
  await expect(page.locator("#docs-status")).toHaveText("Nothing matches “langauge”.");
  expect(asked.some((path) => path.endsWith("did-you-mean.js"))).toBe(false);
});

import { expect, test } from "@playwright/test";
import { searchScript } from "../src/docs-site/assets.mjs";
import { DOCS_WORDS } from "../src/docs-site/words.mjs";

// The docs' search page script, with a stand-in search index that finds only "language", and a stand-in words file.
const page_ = (lang, on) => `<!doctype html><html lang="${lang}" data-docs-root="./"><head><meta charset="utf-8" /><title>Search</title></head><body><main>
<form id="docs-search-form" role="search" hidden><label for="docs-q">Search</label><input id="docs-q" type="search" /></form>
<p id="docs-noscript"></p><p id="docs-status" role="status" aria-live="polite"></p><ol id="docs-results"></ol></main>
<script>${searchScript(DOCS_WORDS[lang], on)}</script></body></html>`;
const INDEX = `export const options = async () => {};
export const search = async (query) => ({ results: query === "language" ? [{ data: async () => ({ url: "#", meta: { title: "Language" }, excerpt: "language" }) }] : [] });`;
const WORDS = `export const words = { en: ["language"], ja: ["language"] };
export const didYouMean = (query) => (query === "langauge" ? "language" : undefined);`;

async function open(page, lang, on = true) {
  const asked = [];
  await page.route("**/search-test/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    asked.push(path);
    const body = path.endsWith("pagefind.js") ? INDEX : path.endsWith("did-you-mean.js") ? WORDS : page_(lang, on);
    return route.fulfill({ contentType: path.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8", body });
  });
  await page.goto("/search-test/search.html");
  return asked;
}

for (const [lang, phrase] of [["en", "Did you mean language?"], ["ja", "もしかして：language"]]) {
  test(`a search that finds nothing offers the closest word, by keyboard (${lang})`, async ({ page }) => {
    const asked = await open(page, lang);
    await page.locator("#docs-q").fill("language");
    await expect(page.locator("#docs-results li")).toHaveCount(1);
    expect(asked.some((path) => path.endsWith("did-you-mean.js")), "not loaded while searches find something").toBe(false);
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

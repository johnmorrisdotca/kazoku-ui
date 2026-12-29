import { expect, test } from "@playwright/test";
import { FAMILY_SCRIPT, familyTabPages, withFamilyTabs } from "../src/family-template/index.mjs";

// A site whose tabs have paths, served under a folder as GitHub Pages does.
const ROOT = "http://paths.test/tsunagi/";
const front = withFamilyTabs(
  `<!doctype html><html lang="en"><head><meta charset="utf-8" />
    <title>Tsunagi</title></head><body style="font-size:20px"><!--family:tabs-->
<!--tab:play--><p>board <img src="dot.svg" alt="dot"></p>
<!--tab:how--><p><a href="#last">To the last rule</a></p><div style="height:3000px"></div><h3 id="last">Last rule</h3>
<!--/family:tabs--><script>${FAMILY_SCRIPT}</script></body></html>`,
  { id: "tsunagi", paths: true },
);
const pages = new Map([["", front], ...familyTabPages(front).map(({ path, html }) => [path, html])]);

test.beforeEach(async ({ page }) => {
  await page.route("http://paths.test/**", (route) => {
    const path = new URL(route.request().url()).pathname.replace("/tsunagi/", "");
    if (path === "dot.svg") return route.fulfill({ contentType: "image/svg+xml", body: `<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><circle r="4" cx="4" cy="4"/></svg>` });
    const html = pages.get(path);
    return html === undefined ? route.fulfill({ status: 404, body: "" }) : route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
  });
});

const chosen = (page) => page.locator("[role=tab][aria-selected=true]");

test("each tab's path opens on that tab, and its files resolve from there", async ({ page }) => {
  await page.goto(`${ROOT}how/`);
  await expect(chosen(page)).toHaveText("How to play");
  await expect(page.locator("#how")).toBeVisible();
  await expect(page.locator("#play")).toBeHidden();
  await expect(page).toHaveTitle("How to play · Tsunagi");
  expect(await page.locator("img[alt=dot]").evaluate((image) => image.naturalWidth)).toBe(9);
});

test("a tab changes the path without loading the page again, keeps the query, and Back returns", async ({ page }) => {
  await page.goto(`${ROOT}?lang=en`);
  await page.evaluate(() => (globalThis.same = true));
  await page.getByRole("tab", { name: "How to play" }).click();
  await expect(page).toHaveURL(`${ROOT}how/?lang=en`);
  await page.getByRole("tab", { name: "Use it" }).click();
  await expect(page).toHaveURL(`${ROOT}use/?lang=en`);
  // The base stays the front page's: a file asked for now is still the site's own.
  expect(await page.evaluate(() => new URL("dot.svg", document.baseURI).href)).toBe(`${ROOT}dot.svg`);
  await page.goBack();
  await expect(chosen(page)).toHaveText("How to play");
  await page.goBack();
  await expect(chosen(page)).toHaveText("Play");
  await expect(page).toHaveURL(`${ROOT}?lang=en`);
  await page.goForward();
  await expect(chosen(page)).toHaveText("How to play");
  expect(await page.evaluate(() => globalThis.same)).toBe(true);
});

test("a link to a place on the page stays on it, under the page's base", async ({ page }) => {
  await page.goto(`${ROOT}how/`);
  await page.getByRole("link", { name: "To the last rule" }).click();
  await expect(page).toHaveURL(`${ROOT}how/#last`);
  await expect(page.getByRole("heading", { name: "Last rule" })).toBeInViewport();
  await expect(chosen(page)).toHaveText("How to play");
});

test("a window with an address of its own keeps the tab beneath it open", async ({ page }) => {
  await page.goto(`${ROOT}how/`);
  await page.evaluate((root) => {
    history.pushState({ under: location.pathname }, "", `${root}piece/king/`);
    history.pushState({ under: `${new URL(root).pathname}how/` }, "", `${root}piece/queen/`);
  }, ROOT);
  await page.goBack();
  await expect(page).toHaveURL(`${ROOT}piece/king/`);
  await expect(chosen(page)).toHaveText("How to play");
  await page.getByRole("tab", { name: "Use it" }).click();
  await expect(chosen(page)).toHaveText("Use it");
  expect(await page.evaluate(() => history.state)).toBe(null);
});

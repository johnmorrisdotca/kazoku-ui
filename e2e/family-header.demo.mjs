import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";
import { FAMILY_PITCH, FAMILY_PITCH_JA, FAMILY_SCRIPT, familyFooter, familyHead, familyHeader } from "../src/family-template/index.mjs";

// The family's header (src/family-template and src/family-style/family.css) on a page made the way a package's site makes one:
// the page links as pills, the language button, and one Menu that holds the table cloth, the theme, Help, GitHub and npm.

const CSS = readFileSync(new URL("../src/family-style/family.css", import.meta.url), "utf8");
const WORDS = { en: { slogan: "A slogan for the test.", pitch: "A test page.", name: "Named for a test.", nameLink: "The name", foot: "Made for a test.", docs: "Docs", api: "API" }, ja: { slogan: "テストの一言です。", pitch: "テストのページです。", name: "テストの名前です。", nameLink: "名前", foot: "テスト用です。", docs: "ドキュメント", api: "API" } };
const LINKS = [{ href: "docs/index.html", say: "docs" }, { href: "api.html", say: "api" }];

const html = `<!doctype html><html lang="en"><head>${familyHead({ id: "hata", title: "Header test", description: "The family header." })}<link rel="stylesheet" href="family.css" /></head>
<body><main>${familyHeader({ id: "hata", links: LINKS, current: "api.html" })}<div class="fam-felt">The table.</div>${familyFooter({ id: "hata", credits: "Made for a test.", cards: "cards/" })}</main>
<script>${FAMILY_SCRIPT}</script><script type="module" src="family-header-page.js"></script></body></html>`;

const script = `import "./dist/menu/define.js";
import "./dist/language-picker/define.js";
import "./dist/theme-switch/define.js";
globalThis.familyLanguage({ id: "hata", words: ${JSON.stringify(WORDS)} });
document.documentElement.dataset.ready = "true";`;

async function open(page, query = "", { hold = null, wait = "load" } = {}) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const at = (name) => (url) => url.pathname.endsWith(`/${name}`);
  await page.route(at("family-header-test.html"), (route) => route.fulfill({ contentType: "text/html", body: html }));
  await page.route(at("family.css"), (route) => route.fulfill({ contentType: "text/css", body: CSS }));
  await page.route(at("family-header-page.js"), async (route) => {
    if (hold !== null) await hold;
    await route.fulfill({ contentType: "text/javascript", body: script });
  });
  await page.goto(`/family-header-test.html${query}`, { waitUntil: wait });
  if (wait === "load") await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  return errors;
}

const menu = (page) => page.locator("kazoku-menu.fam-menu");
const opener = (page) => menu(page).locator("button.opener");

test("the header has the language button, and the Menu holds the cloth, the theme, Help, GitHub and npm", async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator("nav > a")).toHaveCount(2);
  await expect(page.locator("nav > a[aria-current=page]")).toHaveText("API");
  const globe = page.locator("nav > kazoku-language-picker button.opener");
  await expect(globe).toHaveText("EN");
  await expect(menu(page).locator("kazoku-language-picker")).toHaveCount(0);
  const [globeBox, menuBox] = [await globe.boundingBox(), await opener(page).boundingBox()];
  expect(globeBox?.height).toBe(menuBox?.height);
  await expect(opener(page)).toHaveText("Menu");
  await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
  const box = await opener(page).boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(await least(page));
  await opener(page).click();
  await expect(opener(page)).toHaveAttribute("aria-expanded", "true");
  await expect(menu(page).locator(".fam-menu-label")).toHaveText(["Table colour", "Theme"]);
  await expect(menu(page).locator("button[data-cloth]")).toHaveCount(5);
  await expect(menu(page).locator("kazoku-theme-switch")).toBeVisible();
  await expect(menu(page).locator("[data-help-switch]")).toHaveText("Help");
  await expect(menu(page).locator("a", { hasText: "GitHub" })).toBeVisible();
  await expect(menu(page).locator("a", { hasText: "npm" })).toBeVisible();
  // The panel is inside the window, on a phone (a sheet) and on a desk.
  const width = page.viewportSize()?.width ?? 0;
  const panel = await menu(page).locator("#panel").boundingBox();
  expect(panel?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeLessThanOrEqual(width + 0.5);
  await page.keyboard.press("Escape");
  await expect(menu(page).locator("#panel")).toBeHidden();
  await expect(opener(page)).toBeFocused();
  expect(errors).toEqual([]);
});

test("the Menu's choices work and are kept", async ({ page }) => {
  await open(page);
  await opener(page).click();
  await menu(page).locator("button[data-cloth=blue]").click();
  await expect(page).toHaveURL(/cloth=blue/);
  await menu(page).locator("[data-help-switch]").click();
  await expect(page.locator("html")).toHaveAttribute("data-help", "on");
  await page.keyboard.press("Escape");
  await page.locator("nav > kazoku-language-picker button.opener").click();
  await page.locator("nav > kazoku-language-picker button", { hasText: "日本語" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(opener(page)).toHaveText("メニュー");
  await expect(menu(page).locator(".fam-menu-label")).toHaveText(["テーブルの色", "テーマ"]);
});

test("a page with no table has no table colour, and one chosen elsewhere changes nothing", async ({ page }) => {
  await open(page, "?cloth=blue");
  await page.locator(".fam-felt").evaluate((element) => element.remove());
  await opener(page).click();
  await expect(menu(page).locator(".fam-menu-cloth")).toBeHidden();
  await expect(menu(page).locator("kazoku-theme-switch")).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--felt"))).toBe("#2f5d4a");
});

test("the Menu closes when the focus leaves it, and says メニュー in Japanese", async ({ page }) => {
  await open(page, "?lang=ja");
  await expect(opener(page)).toHaveText("メニュー");
  await opener(page).click();
  await expect(menu(page).locator("#panel")).toBeVisible();
  await page.locator("footer a").first().focus();
  await expect(menu(page).locator("#panel")).toBeHidden();
});

test("the Menu keeps its place and shows no links while its script is slow", async ({ page }) => {
  let release = () => undefined;
  await open(page, "", { hold: new Promise((done) => (release = done)), wait: "commit" });
  await page.waitForSelector("kazoku-menu.fam-menu button[data-cloth=green]", { state: "attached" });
  expect(await menu(page).evaluate((element) => element.matches(":defined"))).toBe(false);
  await expect(menu(page).locator("button[data-cloth=green]")).toBeHidden();
  const before = await menu(page).boundingBox();
  release();
  await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  const after = await menu(page).boundingBox();
  expect(Math.abs((after?.height ?? 0) - (before?.height ?? 0))).toBeLessThanOrEqual(1);
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the Menu's links are still on the page", async ({ page }) => {
    await open(page, "", { wait: "domcontentloaded" });
    await expect(menu(page).locator("button[data-cloth=green]")).toBeVisible();
  });
});

for (const width of [1280, 800, 390]) {
  test(`the page header and the view controls keep their least height while their script is slow, so nothing below them moves (${width}px wide)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const frame = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Frame test</title><link rel="stylesheet" href="family.css" /></head>
<body><main><kazoku-page-header name="Frame test" what="a page"></kazoku-page-header><kazoku-view-controls></kazoku-view-controls><kazoku-view-controls layout="horizontal"></kazoku-view-controls><p id="below">Below.</p></main>
<script type="module" src="frame-page.js"></script></body></html>`;
    let release = () => undefined;
    const held = new Promise((done) => (release = done));
    const at = (name) => (url) => url.pathname.endsWith(`/${name}`);
    await page.route(at("frame-test.html"), (route) => route.fulfill({ contentType: "text/html", body: frame }));
    await page.route(at("family.css"), (route) => route.fulfill({ contentType: "text/css", body: CSS }));
    await page.route(at("frame-page.js"), async (route) => {
      await held;
      await route.fulfill({ contentType: "text/javascript", body: 'import "./dist/page-frame/define.js"; import "./dist/view-controls/define.js"; document.documentElement.dataset.ready = "true";' });
    });
    await page.goto("/frame-test.html", { waitUntil: "commit" });
    await page.waitForSelector("#below", { state: "attached" });
    expect(await page.locator("kazoku-page-header").evaluate((el) => el.matches(":defined"))).toBe(false);
    const read = () =>
      page.evaluate(() => {
        const high = (el) => el.getBoundingClientRect().height;
        return { header: high(document.querySelector("kazoku-page-header")), bar: high(document.querySelector("kazoku-view-controls:not([layout])")), horizontal: high(document.querySelector('kazoku-view-controls[layout="horizontal"]')), below: document.getElementById("below").getBoundingClientRect().top };
      });
    const before = await read();
    release();
    await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
    await page.waitForTimeout(300);
    const after = await read();
    expect(Math.abs(after.header - before.header), "the header kept its height").toBeLessThanOrEqual(1);
    expect(Math.abs(after.bar - before.bar), "the bar kept its height").toBeLessThanOrEqual(1);
    expect(Math.abs(after.horizontal - before.horizontal), "the horizontal bar kept its height").toBeLessThanOrEqual(1);
    expect(Math.abs(after.below - before.below), "what is below did not move").toBeLessThanOrEqual(1);
  });
}

test("the Help script leaves a picture's changes alone and still follows a help row", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    document.querySelector("main").insertAdjacentHTML("beforeend", '<div id="row" data-help-en="Pick one."><button type="button">One</button></div><svg id="picture" width="40" height="40"></svg>');
  });
  await expect(page.locator("#row .fam-help")).toHaveText("Pick one.");
  await page.evaluate(async () => {
    const wait = () => new Promise((done) => setTimeout(done, 0));
    window.__frames = 0;
    const request = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      window.__frames += 1;
      return request(callback);
    };
    const picture = document.querySelector("#picture");
    for (let i = 0; i < 30; i += 1) {
      picture.replaceChildren(document.createElementNS("http://www.w3.org/2000/svg", "circle"));
      await wait();
    }
  });
  expect(await page.evaluate(() => window.__frames), "a picture that rebuilds its nodes asks for no frame").toBe(0);
  await page.evaluate(() => {
    document.querySelector("#row").innerHTML = '<button type="button">Two</button>';
  });
  await expect(page.locator("#row .fam-help")).toHaveText("Pick one.");
  await expect(page.locator("#row button")).toHaveAttribute("title", "Pick one.");
});

test("the header's reserved room holds the longest family pitch on a narrow phone, and a short one leaves no bigger gap", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  const longest = (pitches) => Object.values(pitches).sort((a, b) => b.length - a.length)[0];
  const high = () => page.locator("header .intro").evaluate((el) => el.getBoundingClientRect().height);
  const room = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize) * 17);
  for (const text of [longest(FAMILY_PITCH), longest(FAMILY_PITCH_JA), "A short line."]) {
    await page.locator("header [data-say=pitch]").evaluate((el, words) => { el.textContent = words; }, text);
    expect(await high(), text).toBe(room);
  }
});

test("the header keeps less room at the widths where its words take fewer lines", async ({ page }) => {
  await open(page);
  await page.locator("header [data-say=pitch]").evaluate((el) => { el.textContent = "A short line."; });
  for (const [width, rems] of [[359, 17], [360, 15], [479, 15], [480, 17], [600, 13], [699, 13]]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.locator("header .intro").evaluate((el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(document.documentElement).fontSize)), `${width}px`).toBe(rems);
  }
});

test("on a phone the language and the Menu stand beside the name, the links are in the Menu, and the page stays where it is", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const high = [];
  for (const lang of ["en", "ja"]) {
    await open(page, `?lang=${lang}`);
    const at = await page.evaluate(() => Object.fromEntries(["h1", "header > nav"].map((q) => { const box = document.querySelector(q).getBoundingClientRect(); return [q, [box.top, box.bottom]]; })));
    expect(at["header > nav"][0], `${lang}: level with the name`).toBeLessThan(at.h1[1]);
    await expect(page.locator("header > nav > a")).toHaveCount(2);
    for (const link of await page.locator("header > nav > a").all()) await expect(link).toBeHidden();
    high.push(await page.locator("header").evaluate((el) => el.getBoundingClientRect().height));
    await opener(page).click();
    await expect(menu(page).locator('[data-say="docs"]')).toBeVisible();
    await expect(menu(page).locator('[data-say="docs"]')).toHaveAttribute("href", lang === "ja" ? "docs/ja/index.html" : "docs/index.html");
    await expect(menu(page).locator('[data-say="api"]')).toBeVisible();
  }
  expect(high[1]).toBe(high[0]);
});

for (const width of [320, 390, 820, 1000, 1280]) {
  test(`the footer goes across the whole page without making it wider, and cuts no name (${width}px wide)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const lang of ["en", "ja"]) {
      await open(page, `?lang=${lang}`);
      const found = await page.evaluate(() => {
        const cut = [...document.querySelectorAll(".fam-foot :is(li a, b, .fam-one)")].filter((el) => el.offsetWidth > 0 && el.scrollWidth > el.offsetWidth + 1).map((el) => el.textContent);
        return { wider: document.documentElement.scrollWidth - window.innerWidth, cut };
      });
      expect(found.wider, lang).toBeLessThanOrEqual(0);
      expect(found.cut, lang).toEqual([]);
    }
  });
}

test("on a wide page a long pitch leaves the links at its right, at the top", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const tops = () => page.evaluate(() => ["header", "header nav"].map((q) => Math.round(document.querySelector(q).getBoundingClientRect().top)));
  const [top, short] = await tops();
  expect(short, "level with the middle of the name").toBe(top + 8);
  await page.locator("header [data-say=pitch]").evaluate((el) => { el.textContent = "A long line about the package. ".repeat(12); });
  expect(await tops()).toEqual([top, short]);
});

test("a line of the header is as tall in Japanese as in English", async ({ page }) => {
  await open(page);
  const heights = await page.evaluate(() => [...document.querySelectorAll("header .intro p")].map((line) => {
    const measure = (text) => { line.textContent = text; return line.getBoundingClientRect().height; };
    return [measure("A test page."), measure("テストのページです。")];
  }));
  expect(heights, "the slogan, the pitch and the line on the name").toHaveLength(3);
  for (const [english, japanese] of heights) expect(japanese).toBe(english);
  expect(heights.map(([english]) => english)).toEqual((page.viewportSize()?.width ?? 0) < 480 ? [28, 22, 20] : [36, 24, 20]);
});

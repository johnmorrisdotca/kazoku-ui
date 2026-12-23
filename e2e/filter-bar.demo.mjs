import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

// <kazoku-filter-bar> on demo/filters.html: chips and menus on a desk (keys, outside click, the right edge), the Filters button and the sheet on a phone, the address, both languages, light and dark.
const DESK = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };
const bar = (page) => page.locator('[data-testid="bar"]');
const chip = (page, id) => bar(page).locator(`.chip[data-group="${id}"]`);
const chipButton = (page, id) => chip(page, id).locator(".chip-button");
const menu = (page, id) => chip(page, id).locator(".menu");
const item = (page, id, value) => chip(page, id).locator(`.item[data-value="${value}"]`);
const choice = (page, id, value) => bar(page).locator(`.choices[data-group="${id}"] .choice[data-value="${value}"]`);
const opener = (page) => bar(page).locator(".opener");
const sheet = (page) => bar(page).locator(".sheet");
const count = (page) => page.locator('[data-testid="count"]');
const ready = async (page, size, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewportSize(size);
  await page.goto(`/filters.html${query}`);
  await expect(bar(page).locator(".bar")).toBeAttached();
  return errors;
};
const decoded = (page) => decodeURIComponent(new URL(page.url()).search);
// A modal dialog lets Tab leave for the browser itself, but never for the page behind it: the focus is on the bar or on nothing.
const pageUntouched = (page) => page.evaluate(() => document.activeElement === document.body || document.activeElement?.dataset.testid === "bar");

test("on a desk each filter is a chip that says its choice, and the Filters button is hidden", async ({ page }) => {
  const errors = await ready(page, DESK);
  await expect(bar(page).locator(".chip-button")).toHaveText(["Month: any", "Sky: any", "Kind: any"]);
  await expect(opener(page)).toBeHidden();
  await chipButton(page, "month").click();
  await expect(menu(page, "month")).toBeVisible();
  await item(page, "month", "jan").click();
  await expect(chipButton(page, "month")).toHaveText("Month: Jan");
  await expect(menu(page, "month")).toBeVisible();
  await item(page, "month", "feb").click();
  await expect(chipButton(page, "month")).toHaveText("Month: 2 chosen");
  await expect(item(page, "month", "jan")).toHaveAttribute("aria-checked", "true");
  await expect(count(page)).toHaveText("5 constellations");
  expect(errors).toEqual([]);
});

test("a chip is 44 px for a finger and 36 px for a mouse, and the page never scrolls sideways", async ({ page }) => {
  await ready(page, DESK);
  const heights = await bar(page).locator(".chip-button").evaluateAll((all) => all.map((b) => b.getBoundingClientRect().height));
  for (const height of heights) expect(height).toBeGreaterThanOrEqual(await least(page));
  await chipButton(page, "month").click();
  const items = await menu(page, "month").locator(".item").evaluateAll((all) => all.map((b) => b.getBoundingClientRect().height));
  for (const height of items) expect(height).toBeGreaterThanOrEqual(await least(page));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("the keys: Down opens, the arrows, Home and End move, Space and Enter tick and leave it open, Escape returns to the chip", async ({ page }) => {
  await ready(page, DESK);
  await chipButton(page, "month").focus();
  await page.keyboard.press("ArrowDown");
  await expect(menu(page, "month")).toBeVisible();
  await expect(chipButton(page, "month")).toHaveAttribute("aria-expanded", "true");
  await expect(item(page, "month", "jan")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "month", "feb")).toBeFocused();
  await page.keyboard.press("End");
  await expect(item(page, "month", "dec")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "month", "jan")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(item(page, "month", "dec")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(item(page, "month", "jan")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(item(page, "month", "jan")).toHaveAttribute("aria-checked", "true");
  await expect(menu(page, "month")).toBeVisible();
  await expect(item(page, "month", "jan")).toBeFocused();
  await expect(chipButton(page, "month")).toHaveText("Month: Jan");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(item(page, "month", "feb")).toHaveAttribute("aria-checked", "true");
  await expect(menu(page, "month")).toBeVisible();
  await page.keyboard.press("Space");
  await expect(item(page, "month", "feb")).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("Escape");
  await expect(menu(page, "month")).toBeHidden();
  await expect(chipButton(page, "month")).toBeFocused();
  await expect(chipButton(page, "month")).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowUp");
  await expect(item(page, "month", "dec")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(chipButton(page, "month")).toBeFocused();
});

test("a click outside closes the menu, and so does Tab; opening another closes the first", async ({ page }) => {
  await ready(page, DESK);
  await chipButton(page, "month").click();
  await expect(menu(page, "month")).toBeVisible();
  await page.locator("h1").click();
  await expect(menu(page, "month")).toBeHidden();
  await chipButton(page, "month").focus();
  await page.keyboard.press("ArrowDown");
  await expect(menu(page, "month")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(menu(page, "month")).toBeHidden();
  await chipButton(page, "month").click();
  await chipButton(page, "sky").click();
  await expect(menu(page, "month")).toBeHidden();
  await expect(menu(page, "sky")).toBeVisible();
  await chipButton(page, "sky").click();
  await expect(menu(page, "sky")).toBeHidden();
});

test("a menu that would run off the right edge opens to the left of its chip", async ({ page }) => {
  await ready(page, DESK);
  await chipButton(page, "month").click();
  await expect(menu(page, "month")).not.toHaveClass(/right/);
  await chipButton(page, "month").click();
  await bar(page).evaluate((el) => { el.style.cssText = "position: absolute; right: 8px; top: 220px; width: 140px"; });
  await chipButton(page, "month").click();
  await expect(menu(page, "month")).toHaveClass(/right/);
  const box = await menu(page, "month").evaluate((el) => el.getBoundingClientRect().right);
  expect(box).toBeLessThanOrEqual(DESK.width);
  expect(box).toBeGreaterThan(0);
});

test("a group that is not multiple takes one choice, and ticking it again leaves none", async ({ page }) => {
  await ready(page, DESK);
  await chipButton(page, "kind").click();
  await item(page, "kind", "animal").click();
  await item(page, "kind", "person").click();
  await expect(item(page, "kind", "animal")).toHaveAttribute("aria-checked", "false");
  await expect(item(page, "kind", "person")).toHaveAttribute("aria-checked", "true");
  await expect(chipButton(page, "kind")).toHaveText("Kind: Person");
  await item(page, "kind", "person").click();
  await expect(chipButton(page, "kind")).toHaveText("Kind: any");
});

test("the page hears kazoku-filterchange with the whole value, once at the start and after each choice", async ({ page }) => {
  await page.addInitScript(() => {
    window.heard = [];
    document.addEventListener("kazoku-filterchange", (event) => window.heard.push(event.detail.value), true);
  });
  await ready(page, DESK, "?month=mar&keep=1");
  await expect.poll(() => page.evaluate(() => window.heard.length)).toBe(1);
  expect(await page.evaluate(() => window.heard[0])).toEqual({ month: ["mar"], sky: [], kind: [] });
  await chipButton(page, "sky").click();
  await item(page, "sky", "north").click();
  expect(await page.evaluate(() => window.heard.at(-1))).toEqual({ month: ["mar"], sky: ["north"], kind: [] });
  expect(await bar(page).evaluate((el) => el.value)).toEqual({ month: ["mar"], sky: ["north"], kind: [] });
  await bar(page).evaluate((el) => { el.value = { kind: ["person"] }; });
  await expect(chipButton(page, "kind")).toHaveText("Kind: Person");
  await expect(chipButton(page, "month")).toHaveText("Month: any");
  expect(await page.evaluate(() => window.heard.at(-1))).toEqual({ month: [], sky: [], kind: ["person"] });
});

test("the address keeps the choices, one key for each group, and a reload restores them", async ({ page }) => {
  await ready(page, DESK, "?keep=1");
  await chipButton(page, "month").click();
  await item(page, "month", "jan").click();
  await item(page, "month", "feb").click();
  await chipButton(page, "kind").click();
  await item(page, "kind", "animal").click();
  await expect.poll(() => decoded(page)).toContain("month=jan,feb");
  expect(decoded(page)).toContain("kind=animal");
  expect(decoded(page)).toContain("keep=1");
  expect(decoded(page)).not.toContain("sky=");
  await expect(count(page)).toHaveText("3 constellations");
  await page.reload();
  await expect(chipButton(page, "month")).toHaveText("Month: 2 chosen");
  await expect(chipButton(page, "kind")).toHaveText("Kind: Animal");
  await expect(chipButton(page, "sky")).toHaveText("Sky: any");
  await expect(count(page)).toHaveText("3 constellations");
  await chipButton(page, "month").click();
  await expect(item(page, "month", "feb")).toHaveAttribute("aria-checked", "true");
  await item(page, "month", "jan").click();
  await item(page, "month", "feb").click();
  await expect.poll(() => decoded(page)).not.toContain("month=");
  expect(decoded(page)).toContain("keep=1");
});

test("a value in the address that no option has is ignored", async ({ page }) => {
  await ready(page, DESK, "?month=nope,mar&sky=moon");
  await expect(chipButton(page, "month")).toHaveText("Month: Mar");
  await expect(chipButton(page, "sky")).toHaveText("Sky: any");
});

test("Japanese labels, in the chips, the menus and the sheet", async ({ page }) => {
  await ready(page, DESK);
  await page.evaluate(() => document.documentElement.setAttribute("lang", "ja"));
  await expect(bar(page).locator(".chip-button")).toHaveText(["月: 指定なし", "空: 指定なし", "種類: 指定なし"]);
  await chipButton(page, "month").click();
  await item(page, "month", "jan").click();
  await expect(chipButton(page, "month")).toHaveText("月: 1月");
  await item(page, "month", "feb").click();
  await expect(chipButton(page, "month")).toHaveText("月: 2件選択中");
  await expect(menu(page, "month")).toHaveAttribute("aria-label", "月");
  await expect(item(page, "month", "mar")).toHaveText("3月");
  await page.setViewportSize(PHONE);
  await expect(opener(page)).toHaveText("絞り込み1");
  await expect(opener(page)).toHaveAttribute("aria-label", "絞り込み, 1項目を指定中");
  await opener(page).click();
  await expect(sheet(page).locator(".sheet-title")).toHaveText("絞り込み");
  await expect(sheet(page).locator(".show")).toHaveText("5件を表示");
  await expect(sheet(page).locator(".clear")).toHaveText("すべて解除");
  await expect(sheet(page).locator(".close")).toHaveText("閉じる");
  await page.evaluate(() => document.documentElement.setAttribute("lang", "en"));
  await expect(sheet(page).locator(".clear")).toHaveText("Clear all");
});

test("light and dark: the colours come from the family variables, and the text stays readable", async ({ page }) => {
  await ready(page, DESK);
  const paint = () => chipButton(page, "month").evaluate((el) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = (css) => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); return `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(", ")})`; }; const s = getComputedStyle(el); return { background: rgb(s.backgroundColor), color: rgb(s.color) }; });
  await page.emulateMedia({ colorScheme: "light" });
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await expect.poll(async () => (await paint()).background).toBe("rgb(255, 255, 255)");
  expect((await paint()).color).toBe("rgb(27, 27, 31)");
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect.poll(async () => (await paint()).background).toBe("rgb(39, 40, 45)");
  expect((await paint()).color).toBe("rgb(241, 242, 246)");
  await chipButton(page, "month").click();
  await item(page, "month", "jan").click();
  await page.mouse.move(0, 0);
  const checked = await item(page, "month", "jan").evaluate((el) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = (css) => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); return `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(", ")})`; }; const s = getComputedStyle(el); return { background: rgb(s.backgroundColor), color: rgb(s.color) }; });
  expect(checked.background).toBe("rgb(49, 50, 55)");
  expect(checked.color).toBe("rgb(241, 242, 246)");
  await item(page, "month", "jan").click();
  await bar(page).evaluate((el) => el.style.setProperty("--kazoku-surface", "rgb(10, 20, 30)"));
  await expect.poll(async () => (await paint()).background).toBe("rgb(20, 30, 41)");
});

test("on a phone one Filters button replaces the chips, with a badge for the filters that are on", async ({ page }) => {
  const errors = await ready(page, PHONE);
  await expect(bar(page).locator(".chips")).toBeHidden();
  await expect(opener(page)).toBeVisible();
  await expect(opener(page)).toHaveText("Filters");
  await expect(opener(page).locator(".badge")).toHaveCount(0);
  const box = await opener(page).boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(await least(page));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

test("the sheet is a dialog with every filter as toggle buttons, Show N, Clear all and Close, and focus goes in and comes back", async ({ page }) => {
  await ready(page, PHONE);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await opener(page).click();
  await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible();
  await expect(sheet(page)).toHaveJSProperty("open", true);
  await expect(sheet(page).locator(".show")).toHaveText("Show 20");
  await expect(sheet(page).locator(".clear")).toBeDisabled();
  for (const target of await sheet(page).locator(".choice").all()) {
    const height = (await target.boundingBox()).height;
    expect(height).toBeGreaterThanOrEqual(await least(page));
  }
  await choice(page, "month", "jan").click();
  await choice(page, "month", "feb").click();
  await choice(page, "kind", "animal").click();
  await expect(choice(page, "month", "jan")).toHaveAttribute("aria-pressed", "true");
  await expect(sheet(page).locator(".show")).toHaveText("Show 3");
  await expect(count(page)).toHaveText("3 constellations");
  await choice(page, "kind", "person").click();
  await expect(choice(page, "kind", "animal")).toHaveAttribute("aria-pressed", "false");
  await expect(sheet(page).locator(".show")).toHaveText("Show 2");
  await sheet(page).locator(".show").click();
  await expect(sheet(page)).toHaveJSProperty("open", false);
  await expect(opener(page)).toBeFocused();
  await expect(opener(page).locator(".badge")).toHaveText("2");
  await expect(opener(page)).toHaveAttribute("aria-label", "Filters, 2 active");
  await opener(page).click();
  await sheet(page).locator(".clear").click();
  await expect(opener(page).locator(".badge")).toHaveCount(0);
  await expect(sheet(page).locator(".show")).toHaveText("Show 20");
  await expect(sheet(page).locator(".clear")).toBeDisabled();
  await expect(choice(page, "month", "jan")).toHaveAttribute("aria-pressed", "false");
  await expect(sheet(page).locator(".show")).toBeFocused();
  await sheet(page).locator(".close").click();
  await expect(sheet(page)).toHaveJSProperty("open", false);
  await expect(opener(page)).toBeFocused();
  await opener(page).click();
  await page.keyboard.press("Escape");
  await expect(sheet(page)).toHaveJSProperty("open", false);
  await expect(opener(page)).toBeFocused();
});

test("the sheet keeps the focus inside, closes on its backdrop, and its choices reach the address", async ({ page }) => {
  await ready(page, PHONE);
  await opener(page).click();
  await expect(sheet(page)).toHaveJSProperty("open", true);
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press("Tab");
    expect(await pageUntouched(page)).toBe(true);
  }
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press("Shift+Tab");
    expect(await pageUntouched(page)).toBe(true);
  }
  await choice(page, "sky", "south").click();
  await expect.poll(() => decoded(page)).toContain("sky=south");
  await page.mouse.click(195, 20);
  await expect(sheet(page)).toHaveJSProperty("open", false);
  await expect(opener(page)).toBeFocused();
  await page.reload();
  await expect(opener(page).locator(".badge")).toHaveText("1");
  await opener(page).click();
  await expect(choice(page, "sky", "south")).toHaveAttribute("aria-pressed", "true");
});

test("the chips and the sheet show the same choices when the width changes", async ({ page }) => {
  await ready(page, DESK, "?month=jan,feb&kind=person");
  await expect(chipButton(page, "month")).toHaveText("Month: 2 chosen");
  await page.setViewportSize(PHONE);
  await expect(opener(page).locator(".badge")).toHaveText("2");
  await opener(page).click();
  await expect(choice(page, "month", "feb")).toHaveAttribute("aria-pressed", "true");
  await choice(page, "month", "feb").click();
  await sheet(page).locator(".close").click();
  await page.setViewportSize(DESK);
  await expect(chipButton(page, "month")).toHaveText("Month: Jan");
});

test("with reduced motion the sheet does not animate in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page, PHONE);
  await opener(page).click();
  expect(await sheet(page).evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("a page's own strings are text, never markup", async ({ page }) => {
  await ready(page, DESK);
  await bar(page).evaluate((el) => {
    el.groups = [{ id: "x", label: "<img src=x onerror=window.pwned=1>", options: [{ value: "a", label: "<b>A</b>" }] }];
  });
  await expect(chipButton(page, "x")).toHaveText("<img src=x onerror=window.pwned=1>: any");
  expect(await page.evaluate(() => window.pwned)).toBeUndefined();
  expect(await bar(page).locator("img, b").count()).toBe(0);
});

test("a group's chipLabel is the name on the chip only: the sheet's row and the menu keep the full name, in both languages", async ({ page }) => {
  await ready(page, DESK);
  const groups = [{ id: "month", label: "Best month", labelJa: "見ごろの月", chipLabel: "Month", chipLabelJa: "月", options: [{ value: "jan", label: "Jan", labelJa: "1月" }] }, { id: "kind", label: "Kind", options: [{ value: "a", label: "A" }] }];
  await bar(page).evaluate((el, set) => { el.groups = set; }, groups);
  await expect(bar(page).locator(".chip-button")).toHaveText(["Month: any", "Kind: any"]);
  await expect(menu(page, "month")).toHaveAttribute("aria-label", "Best month");
  await expect(bar(page).locator('.row-name')).toHaveText(["Best month", "Kind"]);
  await page.evaluate(() => document.documentElement.setAttribute("lang", "ja"));
  await expect(bar(page).locator(".chip-button")).toHaveText(["月: 指定なし", "Kind: 指定なし"]);
  await expect(menu(page, "month")).toHaveAttribute("aria-label", "見ごろの月");
  await expect(bar(page).locator(".row-name")).toHaveText(["見ごろの月", "Kind"]);
});

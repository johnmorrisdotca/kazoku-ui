import { expect, test } from "@playwright/test";

// The full window on demo/full.html, in a real browser at a phone's width and a desk's: the button, the layout, Escape, the page behind it and the view drawing again at its new size.
const button = (page) => page.locator("kazoku-full-screen button");
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`/full.html${query}`);
  await expect(page.locator("#choices button")).toHaveCount(18);
  return errors;
};
const look = (page) => page.evaluate(() => {
  const at = (selector) => { const r = document.querySelector(selector).getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
  const canvas = document.querySelector("#picture");
  return { stage: at(".kazoku-stage"), view: at("#view"), side: at("#choices"), full: document.documentElement.hasAttribute("data-full"), width: window.innerWidth, height: window.innerHeight, shape: canvas.width / canvas.height, inert: document.querySelectorAll("[inert]").length };
});
const onDesk = (page) => page.viewportSize().width > 900;

test("the button gives the view and its choices the whole window, and puts them back", async ({ page }) => {
  const errors = await ready(page);
  if (!onDesk(page)) {
    await expect(button(page)).toBeHidden();
    return;
  }
  const before = await look(page);
  await expect(button(page)).toHaveText("Full screen");
  await button(page).click();
  await expect(button(page)).toHaveText("Exit full screen");
  await expect.poll(async () => { const { stage, width, height } = await look(page); return [Math.round(stage.width - width), Math.round(stage.height - height)]; }).toEqual([0, 0]);
  const full = await look(page);
  expect(full.view.height).toBeGreaterThan(full.height - 30);
  expect(full.side.left).toBeGreaterThanOrEqual(full.view.right);
  expect(full.side.height, "the choices have the height too, though the page limits them").toBeGreaterThan(full.height - 30);
  await expect.poll(async () => { const now = await look(page); return Math.abs(now.shape - now.view.width / now.view.height); }, "the view is drawn again at its new shape").toBeLessThan(0.02);
  // The last choice can be scrolled to and is not under the button.
  const last = page.locator("#choices button").last();
  await last.click();
  await expect(last).toHaveAttribute("aria-pressed", "true");
  await button(page).click();
  await expect.poll(async () => { const now = await look(page); return [now.full, now.inert, Math.round(now.view.width - before.view.width), Math.round(now.view.height - before.view.height)]; }).toEqual([false, 0, 0, 0]);
  expect(errors).toEqual([]);
});

test("Escape goes back, and the keyboard stays out of the page behind", async ({ page }) => {
  test.skip(!onDesk(page), "no button on a phone");
  await ready(page);
  // Without the browser's own full screen, Escape comes to the page in every browser.
  await page.locator("kazoku-full-screen").evaluate((element) => {
    element.setAttribute("browser", "off");
    window.changes = [];
    element.addEventListener("kazoku-fullchange", (event) => window.changes.push([event.detail.full, event.detail.reason, event.detail.target.className]));
  });
  await button(page).click();
  expect(await page.evaluate(() => [...document.querySelectorAll("header a, header button, .intro a")].every((element) => element.closest("[inert]") !== null))).toBe(true);
  expect(await page.evaluate(() => document.querySelector("kazoku-full-screen").closest("[inert]"))).toBeNull();
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await look(page)).full).toBe(false);
  expect(await page.evaluate(() => window.changes)).toEqual([[true, "user", "kazoku-stage"], [false, "key", "kazoku-stage"]]);
});

test("a window made as narrow as a phone's goes back to the page", async ({ page }) => {
  test.skip(!onDesk(page), "no button on a phone");
  await ready(page);
  await page.locator("kazoku-full-screen").evaluate((element) => { element.full = true; });
  expect((await look(page)).full).toBe(true);
  await page.setViewportSize({ width: 600, height: 800 });
  await expect.poll(async () => (await look(page)).full).toBe(false);
});

test("the label follows the page's language", async ({ page }) => {
  test.skip(!onDesk(page), "no button on a phone");
  await ready(page, "?lang=ja");
  await expect(button(page)).toHaveText("全画面表示");
  await button(page).click();
  await expect(button(page)).toHaveText("全画面表示を終了");
});

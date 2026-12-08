import { expect, test } from "@playwright/test";

// The detail view on demo/detail.html, in a real browser at a phone's width and a desk's: the subject fully in sight and the largest thing, the tabs and their keys, ← → between items, Esc, the address and Back.
const phone = (page) => page.viewportSize().width <= 800;
const open = async (page, query = "?open=tri") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`/detail.html${query}`);
  if (query.includes("open=")) await expect(page.getByTestId("shape")).toBeVisible();
  else await expect(page.getByTestId("item-ring")).toBeVisible();
  return errors;
};
const shell = (page) => page.getByTestId("detail").locator(".shell");

test("the subject is entirely in the first screen and is the largest thing in the view", async ({ page }) => {
  const errors = await open(page);
  const { width, height } = page.viewportSize();
  const box = await page.getByTestId("shape").boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
  expect(box.y + box.height).toBeLessThanOrEqual(height);
  const larger = await page.evaluate(() => {
    const host = document.getElementById("detail");
    const area = (element) => { const r = element.getBoundingClientRect(); return r.width * r.height; };
    const subject = area(document.getElementById("shape"));
    const leaves = [...host.querySelectorAll("*"), ...host.shadowRoot.querySelectorAll("*")].filter((element) => element.children.length === 0 && element.id !== "shape" && !element.closest("#shape") && !element.matches("slot") && area(element) > 0);
    return { subject, biggest: Math.max(...leaves.map(area)) };
  });
  expect(larger.subject).toBeGreaterThan(larger.biggest);
  // A phone has the subject the page's full width; a desk, as high as the screen allows less the player.
  if (phone(page)) expect(box.width).toBeGreaterThan(width - 40);
  else expect(box.height).toBeGreaterThan(height * 0.7);
  // The player is right under it, and the name, the tabs and the first section are in sight too.
  const player = await page.getByTestId("player").boundingBox();
  if (phone(page)) expect(player.y).toBeGreaterThanOrEqual(box.y + box.height - 1);
  await expect(page.getByTestId("name")).toBeInViewport();
  await expect(page.getByRole("tab", { name: "About" })).toBeInViewport();
  expect(errors).toEqual([]);
});

test("the tabs are a tab list: one panel shows, the arrows, Home and End move between tabs", async ({ page }) => {
  await open(page);
  const tabs = page.getByRole("tablist").getByRole("tab");
  await expect(tabs).toHaveText(["About", "Draw", "Similar", "Use"]);
  await expect(page.getByRole("tab", { name: "About" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByTestId("tab-about")).toBeVisible();
  await expect(page.getByTestId("tab-draw")).toBeHidden();
  await page.getByRole("tab", { name: "About" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Draw" })).toBeFocused();
  await expect(page.getByTestId("tab-draw")).toBeVisible();
  await expect(page.getByTestId("tab-about")).toBeHidden();
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Use" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "About" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Use" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Similar" }).click();
  await expect(page.getByTestId("tab-similar")).toBeVisible();
});

test("← and → step to the neighbouring item, the address follows, Back steps back, and Esc closes", async ({ page }) => {
  await open(page);
  await expect(page.getByTestId("name")).toHaveText("Triangle");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("name")).toHaveText("Square");
  await expect(page).toHaveURL(/open=box/);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByTestId("name")).toHaveText("Disc");
  await expect(page.getByTestId("detail").getByRole("button", { name: "Previous" })).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByTestId("name")).toHaveText("Disc");
  await page.goBack();
  await expect(page.getByTestId("name")).toHaveText("Triangle");
  await expect(page).toHaveURL(/open=tri/);
  await page.getByTestId("detail").getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("name")).toHaveText("Square");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("shape")).toBeHidden();
  await expect(page).not.toHaveURL(/open=/);
  await page.goBack();
  await expect(page.getByTestId("name")).toHaveText("Square");
});

test("the page behind is out of reach while the view is open, and the close button gives it back with the focus where it was", async ({ page }) => {
  await open(page, "");
  const item = page.getByTestId("item-ring");
  await item.focus();
  await item.press("Enter");
  await expect(page.getByTestId("shape")).toBeVisible();
  expect(await page.evaluate(() => document.getElementById("items").closest("[inert]") !== null || document.getElementById("items").hasAttribute("inert"))).toBe(true);
  await page.getByTestId("detail").getByRole("button", { name: "Close" }).click();
  await expect(page.getByTestId("shape")).toBeHidden();
  expect(await page.evaluate(() => document.querySelector("[inert]") === null)).toBe(true);
  await expect(item).toBeFocused();
});

test("the labels are Japanese when the page is", async ({ page }) => {
  await open(page, "?open=tri&lang=ja");
  await expect(page.getByTestId("detail").getByRole("button", { name: "閉じる" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "概要" })).toBeVisible();
  await expect(page.getByTestId("name")).toHaveText("三角");
});

test("on a phone, scrolling takes the subject up into a small sticky header and does not lose it", async ({ page }) => {
  test.skip(!phone(page), "a phone's one column");
  await open(page);
  const full = (await page.getByTestId("shape").boundingBox()).height;
  await shell(page).evaluate((element) => void (element.scrollTop = 700));
  await expect.poll(async () => (await page.getByTestId("shape").boundingBox()).height).toBeLessThan(120);
  const small = await page.getByTestId("shape").boundingBox();
  expect(small.y).toBeGreaterThanOrEqual(0);
  expect(small.y + small.height).toBeLessThanOrEqual(page.viewportSize().height);
  await expect(page.getByRole("tab", { name: "About" })).toBeInViewport();
  await shell(page).evaluate((element) => void (element.scrollTop = 0));
  await expect.poll(async () => (await page.getByTestId("shape").boundingBox()).height).toBeGreaterThan(full - 2);
});

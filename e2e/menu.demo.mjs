import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

test("Settings opens the page's theme switch, and Escape closes it", async ({ page }) => {
  await page.goto("/menu.html");
  const menu = page.locator("[data-testid=settings]");
  const opener = menu.locator("button.opener");
  await expect(opener).toBeVisible();
  const box = await opener.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(await least(page));
  await opener.click();
  await expect(menu.locator("kazoku-theme-switch")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu.locator("#panel")).toBeHidden();
  await expect(opener).toBeFocused();
});

test("the button says 設定 when the page is Japanese", async ({ page }) => {
  await page.goto("/menu.html?lang=ja");
  await expect(page.locator("[data-testid=settings] button.opener")).toContainText("設定");
});

test("Menu says its word then a chevron, stays inside the window, and closes when the focus leaves it", async ({ page }) => {
  await page.goto("/menu.html");
  const menu = page.locator("[data-testid=menu]");
  const opener = menu.locator("button.opener");
  await expect(opener).toHaveText("Menu");
  await expect(opener.locator("svg.chevron")).toBeVisible();
  await opener.click();
  await expect(opener).toHaveAttribute("aria-expanded", "true");
  const width = page.viewportSize()?.width ?? 0;
  const panel = await menu.locator("#panel").boundingBox();
  expect(panel?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect((panel?.x ?? 0) + (panel?.width ?? 0)).toBeLessThanOrEqual(width + 0.5);
  await page.locator("[data-testid=resources] button.opener").focus();
  await expect(menu.locator("#panel")).toBeHidden();
});

test("Menu says メニュー when the page is Japanese, and an aria-current reaches its button", async ({ page }) => {
  await page.goto("/menu.html?lang=ja");
  const opener = page.locator("[data-testid=menu] button.opener");
  await expect(opener).toContainText("メニュー");
  await page.locator("[data-testid=resources]").evaluate((menu) => menu.setAttribute("aria-current", "page"));
  await expect(page.locator("[data-testid=resources] button.opener")).toHaveAttribute("aria-current", "page");
});

test("the Menu's links are rows of a list: no underline, no Close button, and Up and Down move between them", async ({ page }) => {
  await page.goto("/menu.html");
  const menu = page.locator("[data-testid=page-menu], [data-testid=menu]").first();
  await menu.locator("button.opener").click();
  const link = menu.locator("a", { hasText: "GitHub" });
  await expect(link).toHaveCSS("text-decoration-line", "none");
  await expect(menu.getByRole("button", { name: "Close" })).toHaveCount(0);
  const rows = menu.locator("a[href]");
  await rows.last().focus();
  await page.keyboard.press("ArrowDown");
  await expect(rows.first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(rows.last()).toBeFocused();
});

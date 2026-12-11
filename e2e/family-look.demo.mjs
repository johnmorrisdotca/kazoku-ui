import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// demo/family-look.html: family.css, the page tabs, the Resources list, and the Menu with a row of the page's own.

test("family.css styles the page, and the header holds tabs, Resources and the Menu", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/family-look.html");
  await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  const sheets = await page.evaluate(() => [...document.styleSheets].map((sheet) => sheet.href ?? "").filter((href) => href.endsWith("/dist/family.css")).length);
  expect(sheets).toBe(1);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain("system-ui");
  const tabs = page.locator("[data-testid=header-nav] > a");
  await expect(tabs).toHaveCount(4);
  await expect(page.locator("[data-testid=header-nav] > a[aria-current=page]")).toHaveText("Demo");
  const resources = page.locator("[data-testid=resources]");
  await resources.locator("button.opener").click();
  await expect(resources.locator("a", { hasText: "Contribute" })).toBeVisible();
  await page.keyboard.press("Escape");
  const menu = page.locator("[data-testid=settings]");
  await menu.locator("button.opener").click();
  await expect(menu.locator(".fam-menu-label")).toHaveText(["Language", "Cloth", "Theme"]);
  await menu.locator("[data-testid=own-row] button", { hasText: "Wood" }).click();
  await expect(menu.locator("[data-testid=own-row] button", { hasText: "Wood" })).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

test("the light palette's text has enough contrast", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "axe's colour check is run in Chromium");
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/family-look.html");
  await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  const { violations } = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
});

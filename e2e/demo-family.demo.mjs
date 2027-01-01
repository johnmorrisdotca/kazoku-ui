import { expect, test } from "@playwright/test";

test("the home page names its buttons in both languages", async ({ page }) => {
  await page.goto("/?lang=en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Kazoku UI");
  await expect(page.locator("footer.fam-foot")).toBeVisible();
  const tab = (name) => page.getByRole("tab", { name, exact: true });
  const menu = page.locator("kazoku-menu.fam-menu");
  const models = page.getByTestId("which");
  for (const [lang, tryIt, examples, use, shuttle, saturn, help, colours, copy] of [
    ["en", "Try it", "Examples", "Use it", "Shuttle", "Saturn", "Help", ["Green", "Blue", "Red", "Black", "Wood"], "Copy"],
    ["ja", "試す", "使用例", "導入方法", "シャトル", "土星", "説明", ["緑", "青", "赤", "黒", "木目"], "コピー"],
  ]) {
    if (lang === "ja") {
      await page.locator("kazoku-language-picker .opener").click();
      await page.locator('kazoku-language-picker button[data-v="ja"]').click();
    }
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(tab(tryIt)).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("button", { name: /\S/ })).toHaveCount(await page.getByRole("button").count());
    for (const name of [shuttle, saturn]) {
      await expect(models.getByRole("button", { name, exact: true, includeHidden: true })).toHaveCount(1);
    }
    await menu.locator(".opener").click();
    await expect(menu.getByRole("button", { name: help, exact: true })).toBeVisible();
    for (const name of colours) await expect(menu.getByRole("radio", { name, exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await tab(examples).click();
    await expect(page.locator("#examples a[href='layouts.html']")).toBeVisible();
    await tab(use).click();
    await expect(page.getByRole("button", { name: copy, exact: true })).toBeVisible();
    await expect(page.locator("#use a[href^='docs/']")).toHaveAttribute("href", lang === "ja" ? "docs/ja/index.html" : "docs/index.html");
    await tab(tryIt).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

import process from "node:process";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Add a row per main demo and wait for its rendered content before checking it.
const demos = [{ name: "home", path: "/", ready: "main h1" }];

for (const demo of demos) {
  test.describe(demo.name, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(demo.path);
      await expect(page.locator(demo.ready)).toBeVisible();
      await page.evaluate(async () => { await document.fonts.ready; });
    });

    test("matches the demo screenshot", async ({ page, browserName }) => {
      test.skip(browserName !== "chromium" || process.platform !== "linux", "baselines use Chromium in the Linux CI image");
      await expect(page).toHaveScreenshot(`${demo.name}.png`, { animations: "disabled", caret: "hide", scale: "css" });
    });

    test("has no accessibility violations", async ({ page }) => {
      const { passes, violations } = await new AxeBuilder({ page }).analyze();
      expect(passes.length).toBeGreaterThan(0);
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  });
}

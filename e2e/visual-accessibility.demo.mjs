import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The Linux CI image provides the Chromium version and fonts used by the baselines.
test.use({ colorScheme: "light", reducedMotion: "reduce" });

const demos = [
  { name: "view-controls", path: "/?lang=en&theme=light", ready: "kazoku-view-controls .bar" },
  { name: "layouts", path: "/layouts.html?lang=en&theme=light", ready: ".layouts kazoku-view-controls .bar" },
  { name: "search", path: "/search-box.html?lang=en&theme=light", ready: "kazoku-search-box input" },
  { name: "choice", path: "/choice.html?lang=en&theme=light", ready: "kazoku-choice-buttons [role=radio]" },
  { name: "filters", path: "/filters.html?lang=en&theme=light", ready: "kazoku-filter-bar .bar" },
  { name: "favourites", path: "/favourites.html?lang=en&theme=light", ready: "kazoku-favourites section" },
];

for (const demo of demos) {
  test.describe(demo.name, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(demo.path);
      await expect(page.locator(demo.ready).first()).toBeVisible();
      await page.evaluate(async () => { await document.fonts.ready; });
    });

    test("matches the demo screenshot", async ({ page, browserName }) => {
      test.skip(browserName !== "chromium" || process.platform !== "linux", "baselines use Chromium in the Linux CI image");
      await expect(page).toHaveScreenshot(`${demo.name}.png`, { animations: "disabled", caret: "hide", scale: "css" });
    });

    test("has no accessibility violations", async ({ page }) => {
      const { passes, violations } = await new AxeBuilder({ page }).analyze();
      expect(passes.length).toBeGreaterThan(5);
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  });
}

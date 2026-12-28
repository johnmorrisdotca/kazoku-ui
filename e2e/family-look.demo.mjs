import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DOCS_CSS } from "../src/docs-site/index.mjs";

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
  await expect(menu.locator(".fam-menu-label")).toHaveText(["Cloth", "Theme"]);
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

test("a picture that is sticky inside the page's frame stays on screen", async ({ page }) => {
  await page.goto("/family-look.html");
  await page.evaluate(() => {
    document.body.innerHTML = '<main><div class="fam-site"><div id="stage" style="position: sticky; top: 10px; height: 100px"></div><div style="height: 4000px"></div></div></main>';
    window.scrollTo(0, 2000);
  });
  await expect.poll(() => page.locator("#stage").evaluate((node) => Math.round(node.getBoundingClientRect().top))).toBe(10);
});

test("a row of choices looks the same in a fieldset, and an embed panel takes the page's colours", async ({ page }) => {
  await page.goto("/family-look.html");
  await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  const seen = await page.evaluate(() => {
    const add = (name, className) => {
      const made = document.createElement(name);
      if (className) made.className = className;
      document.querySelector("main").append(made);
      return getComputedStyle(made);
    };
    const row = (style) => [style.borderTopWidth, style.paddingTop, style.marginLeft, style.minInlineSize];
    const panel = add("kazoku-embed-panel");
    return { group: row(add("fieldset", "fam-seg")), plain: row(add("div", "fam-seg")), ink: panel.getPropertyValue("--kazoku-ink"), page: getComputedStyle(document.documentElement).getPropertyValue("--ink") };
  });
  expect(seen.group.slice(0, 3)).toEqual(seen.plain.slice(0, 3));
  expect(seen.group[0]).toBe("0px");
  expect(seen.ink.trim()).toBe(seen.page.trim());
});

test("a short link in the header is wide enough to touch, with its text in the middle; the docs' side menu starts at the left", async ({ page }) => {
  await page.goto("/family-look.html");
  await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  await page.addStyleTag({ content: DOCS_CSS });
  const [header, side] = await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", '<nav class="docs-side" style="width: 300px"><ul><li></li></ul></nav>');
    return ["[data-testid=header-nav]", "nav.docs-side li"].map((home) => {
      const link = document.querySelector(home).appendChild(document.createElement("a"));
      link.href = "#";
      link.textContent = "A";
      const box = link.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(link);
      const text = range.getBoundingClientRect();
      return { width: box.width, least: matchMedia("(pointer: coarse)").matches ? 44 : 36, left: text.left - box.left, right: box.right - text.right };
    });
  });
  expect(header.width).toBeGreaterThanOrEqual(header.least);
  expect(Math.abs(header.left - header.right)).toBeLessThan(1);
  expect(side.width).toBeGreaterThan(290);
  expect(side.left).toBeLessThan(12);
});

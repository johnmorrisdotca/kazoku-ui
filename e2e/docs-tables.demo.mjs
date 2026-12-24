import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DOCS_CSS, docsScript } from "../src/docs-site/index.mjs";
import { sortTables, tableOrder } from "../src/docs-site/sort-tables.mjs";

// The tables of a docs page, put on a page with the family's stylesheet: a heading sorts its column.

const TABLE = `<main class="docs-content" lang="en" tabindex="-1"><div class="fam-table-box"><table>
<thead><tr><th>Package</th><th data-number="true">Time</th><th><a href="#size">Size</a></th></tr></thead>
<tbody><tr><td>menu</td><td>20 µs</td><td>5 kB</td></tr><tr><td>clock</td><td>0.9 ms</td><td>–</td></tr><tr><td>Ruby</td><td>300 ns</td><td>12 kB</td></tr></tbody>
</table></div></main>`;

const open = async (page) => {
  await page.goto("/family-look.html");
  await page.evaluate(({ table }) => { document.body.innerHTML = table; }, { table: TABLE });
  await page.addStyleTag({ content: DOCS_CSS });
  await page.addScriptTag({ content: `${tableOrder}\n(${sortTables})("Sort by this column")` });
};
const column = (page, at) => page.locator(`tbody td:nth-child(${at})`);

test("a heading sorts its column up, then down, then puts the rows back", async ({ page }) => {
  await open(page);
  const time = page.getByRole("button", { name: "Time" });
  const heading = page.locator("th", { hasText: "Time" });
  await time.click();
  await expect(column(page, 2)).toHaveText(["300 ns", "20 µs", "0.9 ms"]);
  await expect(heading).toHaveAttribute("aria-sort", "ascending");
  await time.click();
  await expect(column(page, 2)).toHaveText(["0.9 ms", "20 µs", "300 ns"]);
  await expect(heading).toHaveAttribute("aria-sort", "descending");
  await time.click();
  await expect(column(page, 1)).toHaveText(["menu", "clock", "Ruby"]);
  await expect(page.locator("th[aria-sort]")).toHaveCount(0);
});

test("the keyboard sorts too, one column at a time, and a heading with a link keeps it", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Package" }).focus();
  await page.keyboard.press("Enter");
  await expect(column(page, 1)).toHaveText(["clock", "menu", "Ruby"]);
  await page.locator("th", { hasText: "Size" }).getByRole("button", { name: "Sort by this column" }).focus();
  await page.keyboard.press("Space");
  await expect(column(page, 3)).toHaveText(["5 kB", "12 kB", "–"]);
  await expect(page.locator("th[aria-sort]")).toHaveCount(1);
  await expect(page.locator("th a")).toHaveAttribute("href", "#size");
  const found = await new AxeBuilder({ page }).include("table").analyze();
  expect(found.violations.map(({ id }) => id)).toEqual([]);
});

test("a click in the text and then a key draw no outline around the whole text", async ({ page }) => {
  await open(page);
  await page.locator("main.docs-content").focus();
  await page.keyboard.press("Shift");
  expect(await page.locator("main.docs-content").evaluate((main) => [document.activeElement === main, getComputedStyle(main).outlineStyle])).toEqual([true, "none"]);
});

test("the keyboard reaches a code box only while it scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/family-look.html");
  await page.evaluate(() => { document.body.innerHTML = `<main class="docs-content" lang="en" tabindex="-1"><pre><code>short</code></pre><pre><code>${"npm install a-long-name ".repeat(3)}</code></pre></main>`; });
  await page.addStyleTag({ content: DOCS_CSS });
  await page.addScriptTag({ content: docsScript("demo", {}) });
  const [short, long] = [page.locator("pre").first(), page.locator("pre").last()];
  await expect(long).toHaveAttribute("tabindex", "0");
  await expect(short).not.toHaveAttribute("tabindex");
  const found = await new AxeBuilder({ page }).include("main").analyze();
  expect(found.violations.map(({ id }) => id)).toEqual([]);
  await page.setViewportSize({ width: 1900, height: 844 });
  await expect(long).not.toHaveAttribute("tabindex");
});

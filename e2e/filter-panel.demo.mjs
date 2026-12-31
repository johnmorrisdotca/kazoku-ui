import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

// <kazoku-filter-bar layout="panel"> on demo/filter-panel.html: the line, the panel, the chips, ranges, the counts, the address, both languages and both themes, at the project's width.
const bar = (page) => page.locator('[data-testid="panel-bar"]');
const opener = (page) => bar(page).locator(".f-open");
const panel = (page) => bar(page).locator(".f-panel");
const row = (page, id) => bar(page).locator(`.f-row[data-group="${id}"]`);
const option = (page, id, value) => row(page, id).locator(`.f-option[data-value="${value}"]`);
const box = (page, id, end) => row(page, id).locator(`input[data-end="${end}"]`);
const chips = (page) => bar(page).locator(".f-chip");
const count = (page) => bar(page).locator(".f-count");
const clear = (page) => bar(page).locator(".f-clear");
const search = (page) => page.locator('[data-testid="panel-search"]');
const decoded = (page) => decodeURIComponent(new URL(page.url()).search);
const overflows = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`/filter-panel.html${query}`);
  await expect(bar(page).locator(".f-line")).toBeAttached();
  await expect(count(page)).not.toBeEmpty();
  return errors;
};

test("one line with the search field, the Filters button and the count; Filters opens the panel", async ({ page }) => {
  const errors = await ready(page);
  await expect(search(page)).toBeVisible();
  await expect(count(page)).toHaveText("42 of 48");
  await expect(clear(page)).toBeHidden();
  await expect(panel(page)).toBeHidden();
  await expect(opener(page)).toHaveText("Filters");
  await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
  await opener(page).click();
  await expect(panel(page)).toBeVisible();
  await expect(opener(page)).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "type").locator(".f-name")).toHaveText("Type");
  await expect(bar(page).locator(".panel-sort")).toBeVisible();
  await opener(page).click();
  await expect(panel(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test("a choice gives a chip, a badge and Clear; removing and clearing take them away", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  await option(page, "type", "tower").click();
  await option(page, "region", "kanto").click();
  await expect(option(page, "type", "tower")).toHaveAttribute("aria-pressed", "true");
  await expect(chips(page)).toHaveText(["Region: Kanto×", "Type: Tower×"]);
  await expect(opener(page).locator(".badge")).toHaveText("2");
  await expect(opener(page)).toHaveAttribute("aria-label", "Filters 2 active");
  await expect(clear(page)).toBeVisible();
  await chips(page).first().click();
  await expect(chips(page)).toHaveText(["Type: Tower×"]);
  await expect(chips(page).first()).toBeFocused();
  await expect(option(page, "region", "kanto")).toHaveAttribute("aria-pressed", "false");
  await clear(page).click();
  await expect(chips(page)).toHaveCount(0);
  await expect(clear(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
  await expect(count(page)).toHaveText("42 of 48");
});

test("the page's own chip is removed and cleared through the change event", async ({ page }) => {
  await ready(page);
  await search(page).fill("kanto");
  await expect(chips(page)).toHaveText(["Search: kanto×"]);
  await expect(clear(page)).toBeVisible();
  await chips(page).first().click();
  await expect(search(page)).toHaveValue("");
  await expect(chips(page)).toHaveCount(0);
  await search(page).fill("kanto");
  await clear(page).click();
  await expect(search(page)).toHaveValue("");
  await expect(count(page)).toHaveText("42 of 48");
});

test("a group the page opened with a choice has no chip for it, and goes back to it", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  await expect(option(page, "status", "standing")).toHaveAttribute("aria-pressed", "true");
  await option(page, "status", "standing").click();
  await expect(option(page, "status", "standing")).toHaveAttribute("aria-pressed", "true");
  await option(page, "status", "all").click();
  await expect(chips(page)).toHaveText(["Show: All×"]);
  await expect(count(page)).toHaveText("48 of 48");
  await expect.poll(() => decoded(page)).toContain("status=all");
  await chips(page).first().click();
  await expect(option(page, "status", "standing")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => decoded(page)).not.toContain("status=");
});

test("moved in the page, the bar keeps its choices, their chips and Clear", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  await option(page, "type", "tower").click();
  const before = await chips(page).allTextContents();
  expect(before).toHaveLength(1);
  await bar(page).evaluate((node) => document.body.append(node));
  await expect(chips(page)).toHaveText(before);
  await expect(option(page, "type", "tower")).toHaveAttribute("aria-pressed", "true");
  expect(decoded(page)).toContain("type=tower");
  await clear(page).click();
  await expect(chips(page)).toHaveCount(0);
  await expect(count(page)).toHaveText("42 of 48");
});

test("each option shows its count, and one with none cannot be pressed", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  await expect(option(page, "type", "tower").locator(".f-n")).toHaveText(/^\d+$/);
  await search(page).fill("hokkaido tower");
  await expect(option(page, "region", "kyushu")).toBeDisabled();
  await expect(option(page, "region", "kyushu").locator(".f-n")).toHaveText("0");
  await expect(option(page, "region", "hokkaido")).toBeEnabled();
});

test("a long group shows its first options, any chosen one, and a More button", async ({ page }) => {
  await ready(page, "?region=kyushu");
  await opener(page).click();
  const shown = row(page, "region").locator(".f-option:visible");
  await expect(shown).toHaveCount(6);
  const more = row(page, "region").locator(".f-more");
  await expect(more).toHaveText("More (2)");
  await more.click();
  await expect(shown).toHaveCount(8);
  await expect(more).toHaveText("Fewer");
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await more.click();
  await expect(shown).toHaveCount(6);
  await expect(row(page, "type").locator(".f-more")).toHaveCount(0);
});

test("a long group lists its options by count and has a box that finds one by name", async ({ page }) => {
  const errors = await ready(page);
  await opener(page).click();
  const city = row(page, "city");
  const counts = (await city.locator(".f-option:visible .f-n").allTextContents()).map(Number);
  expect(counts).toHaveLength(5);
  expect(counts).toEqual([...counts].sort((a, b) => b - a));
  const find = city.locator(".f-find");
  await expect(find).toHaveAccessibleName("City: Find");
  await expect(row(page, "region").locator(".f-find")).toHaveCount(0);
  await find.fill("naga");
  await expect(city.locator(".f-option:visible")).toHaveCount(1);
  await expect(option(page, "city", "nagasaki")).toBeVisible();
  await expect(city.locator(".f-more")).toBeHidden();
  await option(page, "city", "nagasaki").click();
  await expect(chips(page)).toHaveText([/^City: Nagasaki/]);
  await find.fill("zzz");
  await expect(city.locator(".f-none")).toHaveText("Nothing matches.");
  await expect(city.locator(".f-option:visible")).toHaveCount(0);
  await find.press("Escape");
  await expect(find).toHaveValue("");
  await expect(panel(page)).toBeVisible();
  await expect(option(page, "city", "nagasaki")).toBeVisible();
  await find.fill("大阪");
  await expect(option(page, "city", "osaka")).toBeVisible();
  await clear(page).click();
  await expect(find).toHaveValue("");
  expect(errors).toEqual([]);
});

test("a choice that changes the order of the options keeps the focus on the option", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  const order = () => row(page, "city").locator(".f-option").evaluateAll((all) => all.map((one) => one.dataset.value));
  const before = await order();
  await option(page, "type", "bridge").focus();
  await page.keyboard.press("Space");
  expect(await order()).not.toEqual(before);
  await expect(option(page, "type", "bridge")).toBeFocused();
  const first = row(page, "city").locator(".f-option").first();
  const value = await first.getAttribute("data-value");
  await first.focus();
  await page.keyboard.press("Space");
  await expect(option(page, "city", value)).toBeFocused();
  await expect(option(page, "city", value)).toHaveAttribute("aria-pressed", "true");
});

test("folded groups are buttons in the last row, open one at a time and say what is chosen", async ({ page }) => {
  const errors = await ready(page, "?roof=tile");
  await opener(page).click();
  const fold = (id) => bar(page).locator(`.f-fold[data-fold="${id}"]`);
  await expect(row(page, "material")).toBeHidden();
  await expect(fold("material")).toHaveText("Material");
  await expect(fold("roof")).toHaveText("Roof: Tile");
  await fold("material").focus();
  await page.keyboard.press("Enter");
  await expect(fold("material")).toHaveAttribute("aria-expanded", "true");
  await expect(fold("material")).toBeFocused();
  await expect(row(page, "material")).toBeVisible();
  await option(page, "material", "wood").click();
  await option(page, "material", "stone").click();
  await expect(fold("material")).toHaveText("Material: Wood, Stone");
  await fold("roof").click();
  await expect(row(page, "roof")).toBeVisible();
  await expect(row(page, "material")).toBeHidden();
  await fold("roof").click();
  await expect(row(page, "roof")).toBeHidden();
  await clear(page).click();
  await expect(fold("material")).toHaveText("Material");
  expect(errors).toEqual([]);
});

test("the range boxes give from-to, from- and -to, and a preset fills them", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  await expect(box(page, "height", "from")).toHaveAttribute("min", "0");
  await expect(box(page, "height", "to")).toHaveAttribute("placeholder", "400");
  await box(page, "height", "from").pressSequentially("100");
  await expect(box(page, "height", "from")).toBeFocused();
  await expect(chips(page)).toHaveText(["Height: ≥ 100 m×"]);
  await expect.poll(() => decoded(page)).toContain("height=100-");
  await box(page, "height", "to").fill("199");
  await expect(chips(page)).toHaveText(["Height: 100–199 m×"]);
  await expect(option(page, "height", "100-199")).toHaveAttribute("aria-pressed", "true");
  await box(page, "height", "from").fill("");
  await expect.poll(() => decoded(page)).toContain("height=-199");
  await option(page, "year", "1980-1999").click();
  await expect(box(page, "year", "from")).toHaveValue("1980");
  await expect(box(page, "year", "to")).toHaveValue("1999");
  await page.reload();
  await expect(chips(page)).toHaveText(["Height: ≤ 199 m×", "Built: 1980–1999×"]);
  await opener(page).click();
  await expect(box(page, "height", "to")).toHaveValue("199");
  await clear(page).click();
  await expect(box(page, "height", "to")).toHaveValue("");
});

test("a press right after typing in a range box counts: Clear, a chip, an option and Filters", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  const to = box(page, "year", "to");
  await to.fill("1985");
  await expect(chips(page)).toHaveCount(1);
  await clear(page).click();
  await expect(to).toHaveValue("");
  await expect(chips(page)).toHaveCount(0);
  await expect.poll(() => decoded(page)).not.toContain("year=");
  await to.fill("1985");
  await chips(page).first().click();
  await expect(to).toHaveValue("");
  await expect(chips(page)).toHaveCount(0);
  await to.pressSequentially("198");
  await option(page, "type", "tower").locator(".f-n").click();
  await expect(option(page, "type", "tower")).toHaveAttribute("aria-pressed", "true");
  await to.fill("1985");
  await clear(page).click();
  await expect(to).toHaveValue("");
  await expect(row(page, "year").getByRole("alert")).toHaveCount(0);
  await to.fill("1985");
  await opener(page).click();
  await expect(panel(page)).toBeHidden();
});

test("a range that starts above its end is reported once typed, not swapped, and not used", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  const error = row(page, "height").locator(".f-error");
  await box(page, "height", "from").fill("300");
  await box(page, "height", "to").pressSequentially("35");
  await expect(error).toBeHidden();
  await box(page, "height", "to").pressSequentially("0");
  await expect(chips(page)).toHaveText(["Height: 300–350 m×"]);
  await box(page, "height", "to").fill("100");
  await expect(error).toBeHidden();
  await box(page, "height", "to").press("Enter");
  await expect(error).toHaveText("“From” cannot be more than “To”.");
  await expect(box(page, "height", "from")).toHaveValue("300");
  await expect(box(page, "height", "to")).toHaveValue("100");
  await expect(box(page, "height", "to")).toHaveAttribute("aria-invalid", "true");
  await expect(chips(page)).toHaveCount(0);
  await expect(count(page)).toHaveText("42 of 48");
  await box(page, "height", "to").fill("350");
  await expect(error).toBeHidden();
  await expect.poll(() => decoded(page)).toContain("height=300-350");
});

test("a year half typed is not used, and the bar says why once the box is left", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  const from = box(page, "year", "from");
  await from.pressSequentially("199");
  await expect(chips(page)).toHaveCount(0);
  await expect(row(page, "year").getByRole("alert")).toHaveCount(0);
  await from.blur();
  await expect(row(page, "year").getByRole("alert")).toHaveText("Enter all 4 digits.");
  await expect(from).toHaveValue("199");
  await from.press("End");
  await from.pressSequentially("0");
  await expect(row(page, "year").getByRole("alert")).toHaveCount(0);
  await expect(chips(page)).toHaveText([/^Built: ≥ 1990/]);
});

test("an impossible range in the address shows its numbers and why", async ({ page }) => {
  await ready(page, "?year=2000-1900");
  await expect(count(page)).toHaveText("42 of 48");
  await expect(chips(page)).toHaveCount(0);
  await opener(page).click();
  await expect(box(page, "year", "from")).toHaveValue("2000");
  await expect(box(page, "year", "to")).toHaveValue("1900");
  await expect(row(page, "year").getByRole("alert")).toBeVisible();
});

test("by keyboard: Enter opens, Space chooses and keeps the focus, Escape closes and returns", async ({ page }) => {
  await ready(page);
  await opener(page).focus();
  await page.keyboard.press("Enter");
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(option(page, "status", "standing")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(option(page, "status", "planned")).toBeFocused();
  await expect(option(page, "status", "planned")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
});

test("in Japanese the line, the rows, the chips and the message are Japanese", async ({ page }) => {
  await ready(page);
  await opener(page).click();
  await page.evaluate(() => { document.documentElement.lang = "ja"; });
  await expect(opener(page)).toHaveText("絞り込み");
  await expect(count(page)).toHaveText("48件中42件");
  await expect(panel(page)).toBeVisible();
  await expect(row(page, "height").locator(".f-name")).toHaveText("高さ");
  await box(page, "year", "from").fill("1980");
  await expect(chips(page)).toHaveText(["完成: 1980年〜×"]);
  await expect(chips(page).first()).toHaveAttribute("aria-label", "「完成: 1980年〜」を解除");
  await expect(clear(page)).toHaveText("すべて解除");
  await box(page, "year", "to").fill("1970");
  await box(page, "year", "to").press("Enter");
  await expect(row(page, "year").getByRole("alert")).toHaveText("「下限」が「上限」より大きくなっています。");
});

test("controls are big enough to press and nothing overflows, also at 360 px", async ({ page }) => {
  await ready(page, "?region=kanto&height=100-199");
  await opener(page).click();
  const min = await least(page);
  for (const target of await bar(page).locator(".f button:visible, .f input:visible").all()) {
    expect((await target.boundingBox()).height).toBeGreaterThanOrEqual(min);
  }
  expect((await search(page).boundingBox()).height).toBeGreaterThanOrEqual(min);
  expect(await overflows(page)).toBe(false);
  await page.setViewportSize({ width: 360, height: 740 });
  expect(await overflows(page)).toBe(false);
  await page.evaluate(() => { document.documentElement.lang = "ja"; });
  expect(await overflows(page)).toBe(false);
});

test("light and dark both pass the accessibility check with the panel open", async ({ page }) => {
  for (const theme of ["light", "dark"]) {
    await ready(page, `?theme=${theme}&type=tower&height=300-`);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await opener(page).click();
    await box(page, "year", "from").fill("2000");
    await box(page, "year", "to").fill("1990");
    await box(page, "year", "to").press("Enter");
    await expect(row(page, "year").getByRole("alert")).toBeVisible();
    await row(page, "city").locator(".f-find").fill("zzz");
    await bar(page).locator('.f-fold[data-fold="roof"]').click();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => ({ theme, id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  }
});

test("a long list of options stays quick, and is drawn only once its group is open", async ({ page }) => {
  await ready(page);
  const { closed, open, order } = await bar(page).evaluate((node) => {
    const options = Array.from({ length: 2000 }, (_, at) => ({ value: `v${at}`, label: `Option ${at}` }));
    node.groups = [{ id: "many", label: "Many", multiple: true, find: true, sort: "count", folded: true, options }];
    const counts = (seed) => ({ many: Object.fromEntries(options.map(({ value }, at) => [value, (at * seed) % 997])) });
    const time = (work) => {
      const start = performance.now();
      work();
      return performance.now() - start;
    };
    node.setAttribute("open", "");
    const shut = time(() => { node.counts = counts(7); });
    node.shadowRoot.querySelector(".f-fold").click();
    const shown = time(() => { node.counts = counts(11); });
    return { closed: shut, open: shown, order: [...node.shadowRoot.querySelectorAll(".f-option:not([hidden]) .f-n")].map((one) => Number(one.textContent)) };
  });
  expect(order).toHaveLength(10);
  expect(order).toEqual([...order].sort((a, b) => b - a));
  expect(closed).toBeLessThan(100);
  expect(open).toBeLessThan(1000);
});

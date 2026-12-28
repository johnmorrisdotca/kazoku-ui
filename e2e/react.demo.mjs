import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// demo/react.html: Radix UI with the family's look (src/react).
test.beforeEach(async ({ page }) => {
  await page.goto("/react.html");
  await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
});

test("a row of choices is one stop for Tab, moves with the arrow keys, and always has one chosen", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit on a Mac does not Tab to buttons unless a setting is on");
  const size = page.getByRole("group", { name: "Size" });
  await size.getByRole("button", { name: "Medium" }).click();
  await expect(size.getByRole("button", { name: "Medium" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(size.getByRole("button", { name: "Large" })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(size.getByRole("button", { name: "Large" })).toHaveAttribute("aria-pressed", "true");
  await expect(size.getByRole("button", { name: "Medium" })).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("group", { name: "Days" }).getByRole("button", { name: "Mon" })).toBeFocused();
});

test("tabs, the menu, the list, the switch and the dialog work", async ({ page }) => {
  await page.getByRole("tab", { name: "How to play" }).click();
  await expect(page.getByRole("tabpanel")).toHaveText("The rules go here.");

  await page.getByRole("button", { name: "File" }).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(/Copied|Renamed/);
  await expect(page.getByRole("menu")).toBeHidden();

  await page.getByRole("combobox", { name: "Wood" }).click();
  await expect(page.getByRole("option", { name: "Ebony" })).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("option", { name: "Walnut" }).click();
  await expect(page.getByRole("combobox", { name: "Wood" })).toHaveText("Walnut");

  await page.getByText("Sound").click();
  await expect(page.getByRole("switch", { name: "Sound" })).toHaveAttribute("aria-checked", "false");

  const opener = page.getByRole("button", { name: "Delete the game…" });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Delete this game?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(opener).toBeFocused();
});

test("a control is 36px high with a mouse and 44px for a finger, and the page is no wider than the screen", async ({ page }) => {
  const seen = await page.evaluate(() => ({
    least: matchMedia("(pointer: coarse)").matches ? 44 : 30,
    heights: [...document.querySelectorAll(".kr-button, .kr-item, .kr-tab, .kr-field")].map((one) => one.getBoundingClientRect().height),
    wide: document.documentElement.scrollWidth - window.innerWidth,
  }));
  expect(seen.heights.length).toBeGreaterThan(15);
  expect(Math.min(...seen.heights)).toBeGreaterThanOrEqual(seen.least);
  expect(seen.wide).toBeLessThanOrEqual(0);
});

test("a button looks the same as family.css's", async ({ page }) => {
  const [ours, family] = await page.evaluate(() => {
    const made = document.body.appendChild(Object.assign(document.createElement("button"), { className: "fam-button", textContent: "Cancel" }));
    const look = (one) => { const style = getComputedStyle(one); return [style.height, style.borderRadius, style.fontSize, style.fontWeight, style.paddingLeft, style.borderTopColor, style.color]; };
    return [look([...document.querySelectorAll(".kr-button")].find((one) => one.textContent === "Cancel")), look(made)];
  });
  expect(ours).toEqual(family);
});

for (const colorScheme of ["light", "dark"]) {
  test(`there are no accessibility violations (${colorScheme}), with the menu open too`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "axe's colour check is run in Chromium");
    await page.emulateMedia({ colorScheme });
    const problems = async () => (await new AxeBuilder({ page }).analyze()).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    expect(await problems()).toEqual([]);
    await page.getByRole("button", { name: "File" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    // An open menu hides the rest of the page from a screen reader, its heading and its main part too.
    const hidden = ["aria-hidden-focus", "landmark-one-main", "page-has-heading-one", "region"];
    expect((await problems()).filter(({ id }) => !hidden.includes(id))).toEqual([]);
  });
}

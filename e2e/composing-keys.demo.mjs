// While Japanese is being typed, Enter, Escape and the arrows belong to the input method: no part acts on them.
import { expect, test } from "@playwright/test";

// The two ways a browser marks such a key: `isComposing`, or only the key code 229.
const MARKS = [{ isComposing: true }, { keyCode: 229 }];

const composing = async (target, key) => {
  for (const mark of MARKS) await target.evaluate((element, init) => element.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, composed: true, cancelable: true, ...init })), { key, ...mark });
};

test("the collection picker adds nothing, moves nothing and keeps the text", async ({ page }) => {
  await page.goto("/collection.html");
  const picker = page.locator("kazoku-collection-picker").first();
  const input = picker.locator("input");
  await input.fill("mars");
  await expect(picker.locator("#suggestions button")).toHaveCount(1);
  await composing(input, "ArrowDown");
  await expect(input).not.toHaveAttribute("aria-activedescendant", /./);
  await composing(input, "Enter");
  await expect(page.locator("#out")).not.toHaveText("mars");
  await composing(input, "Escape");
  await expect(input).toHaveValue("mars");
  await input.press("Enter");
  await expect(page.locator("#out")).toHaveText("mars");
});

test("the time scrubber's date field neither reads nor restores the date", async ({ page }) => {
  await page.goto("/scrubber.html");
  const field = page.locator('[data-testid="scrub"]').locator("input");
  await field.fill("2026-02-30");
  await composing(field, "Enter");
  await expect(field).toHaveAttribute("aria-invalid", "false");
  await composing(field, "Escape");
  await expect(field).toHaveValue("2026-02-30");
});

test("the options window stays open", async ({ page }) => {
  await page.goto("/options.html");
  const window = page.locator("#win");
  await expect(window).toHaveAttribute("open", "");
  const title = window.locator('[data-act="title"]');
  await composing(title, "Escape");
  await composing(title, "Escape");
  await expect(window).toHaveAttribute("open", "");
});

test("the detail view and the menu stay open", async ({ page }) => {
  await page.goto("/detail.html");
  await page.getByTestId("item-ring").click();
  await expect(page.getByTestId("shape")).toBeVisible();
  await composing(page.getByTestId("name"), "Escape");
  await expect(page.getByTestId("shape")).toBeVisible();
  await page.goto("/menu.html");
  const menu = page.locator("[data-testid=settings]");
  await menu.locator("button.opener").click();
  await composing(menu.locator("kazoku-theme-switch"), "Escape");
  await expect(menu.locator("#panel")).toBeVisible();
});

test("the bars keep their date picker and their search open", async ({ page }) => {
  await page.goto("/interface-parts.html#bar");
  await page.waitForFunction(() => customElements.get("kazoku-control-bar") !== undefined);
  const bar = page.getByTestId("bar");
  await bar.locator(".clock").click();
  const picker = bar.locator('input[type="datetime-local"]');
  await composing(picker, "Escape");
  await expect(picker).toBeVisible();
});

test("the top bar's search stays open on a phone", async ({ page }) => {
  await page.goto("/interface.html");
  const top = page.getByTestId("top-bar");
  const opener = top.locator("kazoku-icon-button.opener button");
  test.skip(!(await opener.isVisible()), "a wide page always shows the search");
  await opener.click();
  const field = top.locator('input[type="search"]');
  await composing(field, "Escape");
  await expect(field).toBeVisible();
});

test("the search box picks nothing, moves nothing and keeps the text", async ({ page }) => {
  await page.goto("/search-box.html");
  const box = page.locator("kazoku-search-box");
  const input = box.locator("input");
  await composing(page.locator("body"), "/");
  await expect(input).not.toBeFocused();
  await page.locator("body").press("/");
  await expect(input).toBeFocused();
  await input.fill("mars");
  await expect(box.locator("[role=row][data-i]").first()).toBeVisible();
  const picked = await page.locator("#picked").textContent();
  await composing(input, "ArrowDown");
  await expect(input).not.toHaveAttribute("aria-activedescendant", /./);
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", /./);
  await composing(input, "Enter");
  await composing(input, "Escape");
  await expect(input).toHaveValue("mars");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#picked")).toHaveText(picked);
  await input.press("Enter");
  await expect(page.locator("#picked")).not.toHaveText(picked);
});

test("recent searches remember nothing, move nothing and stay open", async ({ page }) => {
  await page.goto("/recent-searches.html");
  const recent = page.locator("kazoku-recent-searches");
  const input = page.locator("#query");
  await recent.evaluate((history) => history.remember("maple"));
  await input.focus();
  await expect(recent.locator(".pick")).toHaveText(["maple"]);
  await composing(input, "ArrowDown");
  await expect(recent.locator("[data-active]")).toHaveCount(0);
  await input.fill("cedar");
  await composing(input, "Enter");
  await input.fill("");
  await expect(recent.locator(".pick")).toHaveText(["maple"]);
  await composing(input, "Escape");
  await composing(recent.locator(".pick"), "Escape");
  await expect(recent.locator("section")).toBeVisible();
  await input.fill("cedar");
  await input.press("Enter");
  await input.fill("");
  await expect(recent.locator(".pick")).toHaveText(["cedar", "maple"]);
});

test("the view controls leave the view as it is", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("kazoku-view-controls .bar")).toBeVisible();
  const state = () => page.evaluate(() => ({ ...document.querySelector("kazoku-view-controls").state }));
  const before = await state();
  const scene = page.locator("#scene");
  await scene.focus();
  await composing(scene, "ArrowRight");
  await composing(scene, "+");
  expect(await state()).toMatchObject({ yaw: before.yaw, zoom: before.zoom });
  await page.keyboard.press("ArrowRight");
  expect((await state()).yaw).not.toBe(before.yaw);
});

test("pan and zoom leave the view as it is", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const { createPanZoomController } = await import("/dist/pan-zoom/index.js");
    const map = Object.assign(document.createElement("div"), { id: "map", tabIndex: 0 });
    map.style.cssText = "width: 300px; height: 200px";
    document.body.append(map);
    const controller = createPanZoomController({ onChange: (view) => (map.dataset.view = JSON.stringify(view)) });
    controller.bind(map);
  });
  const map = page.locator("#map");
  for (const key of ["ArrowRight", "+", "Home"]) await composing(map, key);
  await expect(map).not.toHaveAttribute("data-view", /./);
  await map.press("ArrowRight");
  await expect(map).toHaveAttribute("data-view", /./);
});

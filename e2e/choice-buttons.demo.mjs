import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

// <kazoku-choice-buttons> on its own page: a radio group of buttons in place of a drop-down, its keys, size, wrapping, address, words, colours and a swapped <select>.
const tid = (page, id) => page.locator(`[data-testid="${id}"]`);
const radios = (page, id) => tid(page, id).locator('[role="radio"]');
const checked = (page, id) => radios(page, id).evaluateAll((all) => all.filter((b) => b.getAttribute("aria-checked") === "true").map((b) => b.dataset.v));
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`/choice.html${query}`);
  await expect(radios(page, "view").first()).toBeVisible();
  return errors;
};

test("the view choice is a radio group of two pictured buttons, 2D on, one tab stop, no menu", async ({ page }) => {
  const errors = await ready(page);
  const group = tid(page, "view").locator('[role="radiogroup"]');
  await expect(group).toHaveAttribute("aria-label", "View");
  await expect(radios(page, "view")).toHaveText(["2D", "3D"]);
  expect(await checked(page, "view")).toEqual(["2d"]);
  expect(await radios(page, "view").evaluateAll((all) => all.map((b) => b.tabIndex))).toEqual([0, -1]);
  expect(await tid(page, "view").evaluate((host) => host.shadowRoot.querySelectorAll("select, option").length)).toBe(0);
  expect(await radios(page, "view").evaluateAll((all) => all.map((b) => b.querySelectorAll("svg[aria-hidden='true']").length))).toEqual([1, 1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

test("every button is a finger tall and wide, and the group spans the width of its box", async ({ page }) => {
  await ready(page);
  for (const id of ["view", "units", "when-buttons"]) {
    const boxes = await radios(page, id).evaluateAll((all) => all.map((b) => { const r = b.getBoundingClientRect(); return [r.width, r.height]; }));
    for (const [width, height] of boxes) {
      expect(width).toBeGreaterThanOrEqual(await least(page));
      expect(height).toBeGreaterThanOrEqual(await least(page));
    }
  }
  const spans = await tid(page, "view").evaluate((host) => {
    const group = host.shadowRoot.querySelector(".group").getBoundingClientRect();
    const buttons = [...host.shadowRoot.querySelectorAll("button")].map((b) => b.getBoundingClientRect());
    return { host: host.getBoundingClientRect().width, group: group.width, first: buttons[0].left - group.left, last: group.right - buttons.at(-1).right };
  });
  expect(spans.group).toBeGreaterThan(spans.host - 1);
  expect(spans.first).toBeLessThan(1);
  expect(spans.last).toBeLessThan(1);
});

test("arrow keys, Home and End move the choice and the focus, going round at the ends", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => { window.heard = []; document.getElementById("units").addEventListener("kazoku-choicechange", (e) => window.heard.push(e.detail)); });
  await radios(page, "units").first().focus();
  const focused = () => page.evaluate(() => document.getElementById("units").shadowRoot.activeElement?.dataset.v);
  await page.keyboard.press("ArrowRight");
  expect(await checked(page, "units")).toEqual(["mi"]);
  expect(await focused()).toBe("mi");
  await page.keyboard.press("ArrowDown");
  expect(await checked(page, "units")).toEqual(["au"]);
  await page.keyboard.press("End");
  expect(await checked(page, "units")).toEqual(["pc"]);
  await page.keyboard.press("ArrowRight");
  expect(await checked(page, "units")).toEqual(["km"]);
  await page.keyboard.press("ArrowLeft");
  expect(await checked(page, "units")).toEqual(["pc"]);
  await page.keyboard.press("ArrowUp");
  expect(await checked(page, "units")).toEqual(["ly"]);
  await page.keyboard.press("Home");
  expect(await checked(page, "units")).toEqual(["km"]);
  expect(await focused()).toBe("km");
  expect(await radios(page, "units").evaluateAll((all) => all.map((b) => b.tabIndex))).toEqual([0, -1, -1, -1, -1]);
  expect((await page.evaluate(() => window.heard)).map((d) => d.value)).toEqual(["mi", "au", "pc", "km", "pc", "ly", "km"]);
  expect((await page.evaluate(() => window.heard)).every((d) => d.reason === "user")).toBe(true);
  // One tab stop: Tab leaves the group, Shift+Tab comes back to the chosen one.
  await page.keyboard.press("Tab");
  expect(await focused()).toBeUndefined();
  await page.keyboard.press("Shift+Tab");
  expect(await focused()).toBe("km");
});

test("a press turns that button on, writes the value attribute and the address, tells the page; the start leaves the address", async ({ page }) => {
  await ready(page, "?keep=1");
  await page.evaluate(() => { window.heard = []; const el = document.getElementById("view"); el.addEventListener("kazoku-choicechange", (e) => window.heard.push({ ...e.detail, composed: e.composed, bubbles: e.bubbles })); });
  await radios(page, "view").nth(1).click();
  expect(await checked(page, "view")).toEqual(["3d"]);
  await expect(tid(page, "view")).toHaveAttribute("value", "3d");
  expect(await tid(page, "view").evaluate((el) => el.value)).toBe("3d");
  await expect(page).toHaveURL(/view=3d/);
  await expect(page).toHaveURL(/keep=1/);
  expect(await page.evaluate(() => window.heard)).toEqual([{ value: "3d", reason: "user", composed: true, bubbles: true }]);
  await expect(tid(page, "view-out")).toContainText("3d");
  await radios(page, "view").nth(0).click();
  await expect(page).not.toHaveURL(/view=/);
  expect(await radios(page, "view").evaluateAll((all) => all.map((b) => b.getAttribute("aria-checked")))).toEqual(["true", "false"]);
});

test("the address keeps the choice: opening on it and reloading both come back to it", async ({ page }) => {
  await ready(page, "?view=3d&units=ly&when=past");
  expect(await checked(page, "view")).toEqual(["3d"]);
  expect(await checked(page, "units")).toEqual(["ly"]);
  expect(await checked(page, "when-buttons")).toEqual(["past"]);
  await radios(page, "units").nth(2).click();
  await expect(page).toHaveURL(/units=au/);
  await page.reload();
  await expect(radios(page, "view").first()).toBeVisible();
  expect(await checked(page, "view")).toEqual(["3d"]);
  expect(await checked(page, "units")).toEqual(["au"]);
  await ready(page, "?view=nope");
  expect(await checked(page, "view")).toEqual(["2d"]);
});

test("five options wrap onto more rows at a phone's width and the page never scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  const tops = await radios(page, "units").evaluateAll((all) => [...new Set(all.map((b) => Math.round(b.getBoundingClientRect().top)))]);
  expect(tops.length).toBeGreaterThan(1);
  const inside = await radios(page, "units").evaluateAll((all) => all.every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }));
  expect(inside).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("the name and the labels are English or Japanese, following the page", async ({ page }) => {
  await ready(page);
  await expect(tid(page, "units").locator('[role="radiogroup"]')).toHaveAttribute("aria-label", "Units");
  await expect(radios(page, "units").first()).toHaveText("Kilometres");
  await page.locator("kazoku-language-picker .opener").click();
  await page.locator('kazoku-language-picker button[data-v="ja"]').click();
  await expect(tid(page, "units").locator('[role="radiogroup"]')).toHaveAttribute("aria-label", "単位");
  await expect(radios(page, "units")).toHaveText(["キロメートル", "マイル", "天文単位", "光年", "パーセク"]);
  await expect(tid(page, "view").locator('[role="radiogroup"]')).toHaveAttribute("aria-label", "表示");
  await expect(radios(page, "units").first()).toHaveAttribute("lang", "ja");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("light and dark: the one that is on is filled in the page's colours, by the device and by the page's data-theme", async ({ page }) => {
  const on = (id) => tid(page, id).locator('[aria-checked="true"]').evaluate((b) => { const s = getComputedStyle(b); return [s.backgroundColor, s.color]; });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await ready(page);
  const light = await on("view");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => on("view")).not.toEqual(light);
  const dark = await on("view");
  await page.emulateMedia({ colorScheme: "light" });
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect.poll(() => on("view")).toEqual(dark);
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await expect.poll(() => on("view")).toEqual(light);
});

test("the picture is beside its label in a row and over it in tiles; the markup is imported with its scripts and handlers left out", async ({ page }) => {
  await ready(page);
  const tiles = await radios(page, "view").first().evaluate((b) => { const p = b.querySelector(".pic").getBoundingClientRect(); const t = b.querySelector(".txt").getBoundingClientRect(); return { above: p.bottom <= t.top + 1, sameColumn: Math.abs(p.left + p.width / 2 - (t.left + t.width / 2)) < 4 }; });
  expect(tiles).toEqual({ above: true, sameColumn: true });
  await tid(page, "view").evaluate((el) => {
    window.bad = 0;
    el.setAttribute("layout", "row");
    el.icons = {
      "2d": '<svg viewBox="0 0 24 24" onload="window.bad = 1"><script>window.bad = 2</script><foreignObject><div>x</div></foreignObject><a href="javascript:window.bad = 3"><circle cx="12" cy="12" r="8" onclick="window.bad = 4"/></a></svg>',
      "3d": "not an svg <b>x</b>",
    };
  });
  const row = await radios(page, "view").first().evaluate((b) => { const p = b.querySelector(".pic").getBoundingClientRect(); const t = b.querySelector(".txt").getBoundingClientRect(); return p.right <= t.left + 1 && Math.abs(p.top + p.height / 2 - (t.top + t.height / 2)) < 6; });
  expect(row).toBe(true);
  const left = await radios(page, "view").first().evaluate((b) => ({ scripts: b.querySelectorAll("script, foreignObject").length, handlers: [...b.querySelectorAll("*")].filter((n) => [...n.attributes].some((a) => /^on/i.test(a.name))).length, href: b.querySelector("a")?.getAttribute("href") ?? null, circle: b.querySelectorAll("circle").length, ns: b.querySelector("svg").namespaceURI }));
  expect(left).toEqual({ scripts: 0, handlers: 0, href: null, circle: 1, ns: "http://www.w3.org/2000/svg" });
  expect(await radios(page, "view").nth(1).locator("svg").count()).toBe(0);
  await radios(page, "view").first().click();
  expect(await page.evaluate(() => window.bad)).toBe(0);
});

test("options can be set from script, and a choice that is no longer an option falls to the first", async ({ page }) => {
  await ready(page);
  const el = tid(page, "view");
  await el.evaluate((node) => { window.heard = []; node.addEventListener("kazoku-choicechange", (e) => window.heard.push(e.detail)); node.value = "3d"; });
  expect(await checked(page, "view")).toEqual(["3d"]);
  await el.evaluate((node) => { node.options = [{ value: "a", label: "Alpha", labelJa: "アルファ" }, { value: "b", label: "Beta" }]; });
  await expect(radios(page, "view")).toHaveText(["Alpha", "Beta"]);
  expect(await checked(page, "view")).toEqual(["a"]);
  expect(await page.evaluate(() => window.heard)).toEqual([{ value: "3d", reason: "set" }, { value: "a", reason: "set" }]);
  await el.evaluate((node) => { node.value = "nope"; });
  expect(await checked(page, "view")).toEqual(["a"]);
  await el.evaluate((node) => node.setAttribute("value", "b"));
  expect(await checked(page, "view")).toEqual(["b"]);
  await el.evaluate((node) => { node.options = null; });
  await expect(radios(page, "view")).toHaveText(["2D", "3D"]);
});

test("choiceFromSelect hides the select, keeps it the same as the buttons both ways and leaves the placeholder out", async ({ page }) => {
  await ready(page);
  const select = tid(page, "when");
  await expect(select).toBeHidden();
  await expect(radios(page, "when-buttons")).toHaveText(["Past", "Now", "Future"]);
  expect(await checked(page, "when-buttons")).toEqual(["now"]);
  await expect(tid(page, "when-buttons").locator('[role="radiogroup"]')).toHaveAttribute("aria-label", "Era");
  await page.evaluate(() => { window.said = []; const s = document.getElementById("when"); for (const type of ["input", "change"]) s.addEventListener(type, () => window.said.push([type, s.value])); });
  await radios(page, "when-buttons").nth(2).click();
  expect(await select.evaluate((s) => s.value)).toBe("soon");
  expect(await page.evaluate(() => window.said)).toEqual([["input", "soon"], ["change", "soon"]]);
  await select.evaluate((s) => { s.value = "past"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  expect(await checked(page, "when-buttons")).toEqual(["past"]);
  await expect(tid(page, "when-out")).toContainText("past");
  expect(await page.evaluate(() => window.said.length)).toBe(3);
});

test("a look in the page's own style: no browser-default control, and reduced motion leaves no transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page);
  const result = await page.evaluate(() => [...document.querySelectorAll("kazoku-choice-buttons")].flatMap((el) => [...el.shadowRoot.querySelectorAll("button")]).map((b) => [getComputedStyle(b).appearance, getComputedStyle(b).transitionDuration]));
  expect(result.length).toBe(10);
  for (const [appearance, transition] of result) {
    expect(appearance).toBe("none");
    expect(transition).toBe("0s");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await radios(page, "view").first().evaluate((b) => getComputedStyle(b).transitionDuration)).not.toBe("0s");
});

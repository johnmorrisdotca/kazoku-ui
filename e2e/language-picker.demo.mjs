import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

// <kazoku-language-picker> on the demo page, in a real browser at a phone's width and a desk's, in Chromium and WebKit.
const PICKER = "kazoku-language-picker";
const button = (page, code) => page.locator(`${PICKER} button[data-v="${code}"]`);
const choose = async (page, code, picker = page.locator(PICKER)) => {
  await picker.locator(".opener").click();
  await picker.locator(`button[data-v="${code}"]`).click();
};
const htmlLang = (page) => page.evaluate(() => document.documentElement.lang);
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`/${query}`);
  await expect(page.locator(`${PICKER} button`).first()).toBeVisible();
  return errors;
};
/** Records every kazoku-languagechange from here on. */
const listen = (page) => page.evaluate(() => {
  window.__langs = [];
  document.addEventListener("kazoku-languagechange", (event) => window.__langs.push({ lang: event.detail.lang, previous: event.detail.previous, reason: event.detail.reason }));
});
const heard = (page) => page.evaluate(() => window.__langs);
const intro = (page) => page.locator('[data-say="intro"]').textContent();

test("the globe, the default, opens a list of native names, with the English name under each one that differs", async ({ page }) => {
  await page.goto("/family-look.html");
  const picker = page.locator(`${PICKER}:not([inline])`);
  const opener = picker.getByRole("button", { name: "EN, Language" });
  await expect(opener).toBeVisible();
  await expect(opener).toHaveText("EN");
  await expect(opener.locator('svg[aria-hidden="true"]')).toBeVisible();
  await picker.evaluate((element) => { element.setAttribute("languages", "en ja zh-TW"); });

  const list = picker.getByRole("dialog");
  await expect(list).toBeHidden();
  await opener.focus();
  await expect(opener).toHaveAttribute("aria-expanded", "false");
  await opener.press("Enter");
  await expect(opener).toHaveAttribute("aria-expanded", "true");
  await expect(list.locator('button[data-v="en"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(list.locator('button[data-v="ja"]')).toBeFocused();
  await page.keyboard.press("End");
  await expect(list.locator('button[data-v="zh-tw"]')).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(list.locator('button[data-v="en"]')).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Home");
  await expect(list.locator('button[data-v="en"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(opener).toHaveAttribute("aria-expanded", "false");
  await expect(opener).toBeFocused();
  await opener.press("Space");
  await expect(list).toHaveAttribute("aria-label", "Language");
  await expect(list.locator('button[data-v="en"] span')).toHaveText(["English"]);
  await expect(list.locator('button[data-v="ja"] span[lang="ja"]')).toHaveText("日本語");
  await expect(list.locator('button[data-v="ja"] span[lang="en"]')).toHaveText("Japanese");
  await expect(list.locator('button[data-v="zh-tw"] span[lang="zh-tw"]')).toHaveText("繁體中文");
  await expect(list.locator('button[data-v="zh-tw"] span[lang="en"]')).toHaveText("Chinese (Taiwan)");
  // Each language's own name starts at the same place.
  const starts = await list.locator(".group button > span:first-child").evaluateAll((spans) => spans.map((span) => Math.round(span.getBoundingClientRect().left)));
  expect(new Set(starts).size).toBe(1);
  const box = await list.boundingBox();
  expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);

  await listen(page);
  await list.locator('button[data-v="ja"]').click();
  await expect(list).toBeHidden();
  const japanese = picker.getByRole("button", { name: "JA, Language" });
  await expect(japanese).toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page).toHaveURL(/lang=ja/);
  // The row further down the page is a second picker: it follows the page's lang and says so.
  expect(await heard(page)).toEqual([{ lang: "ja", previous: "en", reason: "user" }, { lang: "ja", previous: "en", reason: "external" }]);

  await japanese.press("Enter");
  await expect(list).toHaveAttribute("aria-label", "Language / 言語");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(japanese).toBeFocused();

  await japanese.press("Enter");
  await list.locator('button[data-v="zh-tw"]').click();
  await expect(picker.getByRole("button", { name: "ZH-TW, Language" })).toHaveText("ZH-TW");
  await picker.evaluate((element) => { element.setAttribute("languages", "en ja zh-hant"); });
  await expect(picker.getByRole("button", { name: "ZH-HANT, Language" })).toHaveText("ZH-HANT");
});

test("the list opens where the Menu's panel does, under its own button, as wide as its words and inside the window", async ({ page }) => {
  await page.goto("/family-look.html");
  const header = page.locator("header").first();
  const opener = header.locator(`${PICKER} .opener`);
  const list = header.locator(PICKER).getByRole("dialog");
  const menu = header.locator('kazoku-menu[which="menu"]');
  const place = async (button, panel) => {
    await button.click();
    await expect(panel).toBeVisible();
    const [from, to] = [await button.boundingBox(), await panel.boundingBox()];
    await expect(panel.getByRole("button", { name: "Close" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    expect(to.x).toBeGreaterThanOrEqual(7.5);
    expect(to.x + to.width).toBeLessThanOrEqual(page.viewportSize().width);
    // The right edges line up, unless the list would leave the window on the left.
    if (to.x > 8.5) expect(Math.abs(to.x + to.width - from.x - from.width)).toBeLessThanOrEqual(1);
    return { gap: Math.round(to.y - from.y - from.height), width: Math.round(to.width) };
  };
  const menuAt = await place(menu.locator(".opener"), menu.locator("#panel"));
  const listAt = await place(opener, list);
  expect(listAt.gap).toBe(menuAt.gap);
  expect(listAt.width).toBeLessThanOrEqual(260);
  await page.evaluate(() => window.scrollTo(0, 60));
  expect(await place(opener, list)).toEqual(listAt);
});

test("the list is under its button from the first frame, not beside it and then moved", async ({ page }) => {
  await page.goto("/family-look.html");
  const [first, later] = await page.locator(`header ${PICKER}`).first().evaluate(async (picker) => {
    const left = () => Math.round(picker.shadowRoot.querySelector("#languages").getBoundingClientRect().left);
    picker.shadowRoot.querySelector(".opener").click();
    const at = left();
    await new Promise((done) => setTimeout(done, 200));
    return [at, left()];
  });
  expect(Math.abs(first - later)).toBeLessThanOrEqual(1);
});

test("the list is named in English and with a custom label", async ({ page }) => {
  await page.goto("/family-look.html");
  const picker = page.locator(`${PICKER}:not([inline])`);
  const opener = picker.getByRole("button", { name: "EN, Language" });
  await expect(opener).toBeVisible();
  await picker.evaluate((element) => { element.words = { group: "Pick one" }; });
  await opener.click();
  const list = picker.getByRole("dialog");
  await expect(list).toHaveAttribute("aria-label", "Language / Pick one");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
});

test("by default there is one button, a finger wide, and no row of languages", async ({ page }) => {
  await ready(page);
  const opener = page.locator(`${PICKER} .opener`);
  await expect(opener).toHaveText("EN");
  const box = await opener.boundingBox();
  expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(await least(page));
  await expect(page.locator(`${PICKER} .group button:visible`)).toHaveCount(0);
});

test("inline: a button for each language, each in its own name and a finger wide, with English chosen for an English reader", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/family-look.html");
  await expect(page.locator(`${PICKER}[inline] button`).first()).toBeVisible();
  const report = await page.evaluate(() => {
    const root = document.querySelector("kazoku-language-picker[inline]").shadowRoot;
    const buttons = [...root.querySelectorAll("button")];
    return {
      values: buttons.map((b) => b.dataset.v),
      names: buttons.map((b) => b.textContent),
      langs: buttons.map((b) => b.lang),
      pressed: buttons.map((b) => b.getAttribute("aria-pressed")),
      small: buttons.filter((b) => { const r = b.getBoundingClientRect(); return r.height < (matchMedia("(pointer: coarse)").matches ? 43.5 : 29.5) || r.width < (matchMedia("(pointer: coarse)").matches ? 43.5 : 29.5); }).length,
      plain: buttons.filter((b) => getComputedStyle(b).appearance !== "none").length,
      group: root.querySelector(".group").getAttribute("aria-label"),
      wide: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
  expect(report.values).toEqual(["en", "ja"]);
  expect(report.names).toEqual(["English", "日本語"]);
  expect(report.langs).toEqual(["en", "ja"]);
  expect(report.pressed).toEqual(["true", "false"]);
  expect(report.small).toBe(0);
  expect(report.plain).toBe(0);
  expect(report.group).toBe("Language");
  expect(report.wide).toBe(false);
  expect(await htmlLang(page)).toBe("en");
  expect(errors).toEqual([]);
});

test("choosing 日本語 sets lang on the page, says so in an event, and the page answers in Japanese", async ({ page }) => {
  await ready(page);
  await listen(page);
  const english = await intro(page);
  await choose(page, "ja");
  expect(await htmlLang(page)).toBe("ja");
  await expect(button(page, "ja")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "en")).toHaveAttribute("aria-pressed", "false");
  expect(await intro(page)).not.toBe(english);
  expect(await page.evaluate(() => document.querySelector("kazoku-language-picker").shadowRoot.querySelector(".group").getAttribute("aria-label"))).toBe("言語");
  await choose(page, "en");
  expect(await htmlLang(page)).toBe("en");
  expect(await intro(page)).toBe(english);
  expect(await heard(page)).toEqual([
    { lang: "ja", previous: "en", reason: "user" },
    { lang: "en", previous: "ja", reason: "user" },
  ]);
});

test("a reader whose browser asks for Japanese starts in Japanese", async ({ browser }) => {
  const context = await browser.newContext({ locale: "ja-JP" });
  const page = await context.newPage();
  await ready(page);
  expect(await htmlLang(page)).toBe("ja");
  await expect(button(page, "ja")).toHaveAttribute("aria-pressed", "true");
  await context.close();
});

test("the choice is in the address, and a page opened on it comes up in it", async ({ page }) => {
  await ready(page);
  await choose(page, "ja");
  await expect.poll(() => page.url()).toContain("lang=ja");
  await page.reload();
  await expect(page.locator(`${PICKER} button`).first()).toBeVisible();
  expect(await htmlLang(page)).toBe("ja");
  await choose(page, "en");
  await expect.poll(() => page.url()).toContain("lang=en");
});

test("the address wins over what was remembered, and other parameters are kept", async ({ page }) => {
  await ready(page);
  await choose(page, "ja");
  await page.goto("/?lang=en&yaw=20");
  await expect(page.locator(`${PICKER} button`).first()).toBeVisible();
  expect(await htmlLang(page)).toBe("en");
  await choose(page, "ja");
  await expect.poll(() => page.url()).toContain("lang=ja");
  expect(page.url()).toContain("yaw=20");
});

test("a page with no address remembers the choice in the browser's store", async ({ page }) => {
  await ready(page);
  await choose(page, "ja");
  await page.goto("/");
  await expect(page.locator(`${PICKER} button`).first()).toBeVisible();
  expect(await htmlLang(page)).toBe("ja");
  expect(await page.evaluate(() => window.localStorage.getItem("kazoku-ui.page.lang"))).toBe("ja");
});

test("a browser that keeps nothing still switches", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  const errors = await ready(page);
  await choose(page, "ja");
  expect(await htmlLang(page)).toBe("ja");
  expect(errors).toEqual([]);
});

test("something else writing lang on the page moves the picker with it", async ({ page }) => {
  await ready(page);
  await listen(page);
  await page.evaluate(() => document.documentElement.setAttribute("lang", "ja-JP"));
  await expect(button(page, "ja")).toHaveAttribute("aria-pressed", "true");
  expect(await heard(page)).toEqual([{ lang: "ja", previous: "en", reason: "external" }]);
});

test("the value property and the attribute set it, and a code that is not offered is ignored", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => { document.querySelector("kazoku-language-picker").value = "ja"; });
  expect(await htmlLang(page)).toBe("ja");
  await page.evaluate(() => { document.querySelector("kazoku-language-picker").value = "fr"; });
  expect(await htmlLang(page)).toBe("ja");
  await page.evaluate(() => document.querySelector("kazoku-language-picker").setAttribute("value", "en"));
  expect(await htmlLang(page)).toBe("en");
});

test("the languages are the page's list, each in its own name, and the picker follows when the list changes", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => document.querySelector("kazoku-language-picker").setAttribute("languages", "ja fr de"));
  const names = await page.evaluate(() => [...document.querySelector("kazoku-language-picker").shadowRoot.querySelectorAll(".group button")].map((b) => b.firstElementChild.textContent));
  expect(names).toEqual(["日本語", "Français", "Deutsch"]);
  // English is no longer offered, so the picker moves to the first of the list.
  expect(await htmlLang(page)).toBe("ja");
  await page.evaluate(() => { document.querySelector("kazoku-language-picker").names = { fr: "Français (Canada)" }; });
  await expect(button(page, "fr").locator("span").first()).toHaveText("Français (Canada)");
});

test("the demo's other parts answer: the view controls and the theme switch speak the chosen language", async ({ page }) => {
  await ready(page);
  await choose(page, "ja");
  await expect(page.locator('kazoku-view-controls [data-b="front"]')).toHaveText("正面");
  await expect(page.locator('kazoku-theme-switch button[data-v="dark"]')).toHaveText("ダーク");
});

test("it works inside another element's shadow root, for a target in that root", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => {
    const host = document.createElement("div");
    host.id = "inner";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<p id="para">hello</p><kazoku-language-picker target="#para" languages="en fr"></kazoku-language-picker>';
    document.body.append(host);
  });
  await choose(page, "fr", page.locator("#inner kazoku-language-picker"));
  expect(await page.evaluate(() => document.getElementById("inner").shadowRoot.getElementById("para").getAttribute("lang"))).toBe("fr");
  expect(await htmlLang(page)).toBe("en");
});

test("a second copy of the package does not break the page: the tag already taken is left alone", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const before = customElements.get("kazoku-language-picker");
    const again = await import(`./dist/language-picker/define.js?again=${Date.now()}`);
    return { same: customElements.get("kazoku-language-picker") === before, defined: again.defineLanguagePicker() };
  });
  expect(result).toEqual({ same: true, defined: false });
});

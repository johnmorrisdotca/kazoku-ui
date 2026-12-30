import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { COUNT_SCRIPT, readCounts } from "../dist/testing/index.js";
import { least } from "./least.mjs";

// <kazoku-embed-panel> on its own page: the picker, the size, every tab, the picture that fits its box, Copy with its label, the two links, the credit line, the address, the words, light and dark.
const P = '[data-testid="panel"]';
const D = '[data-testid="data"]';
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => void window.__copied.push(text) } });
  });
  await page.goto(`/embed-panel.html${query}`);
  await expect(page.locator(`${P} [part="copy"]`)).toBeVisible();
  return errors;
};
const code = (page, root = P) => page.locator(`${root} [part="code"]`).innerText();
const tab = (page, kind, root = P) => page.locator(`${root} button[data-kind="${kind}"]`);
const size = (page, n) => page.locator(`${P} button[data-size="${n}"]`);
const item = (page, id) => page.locator(`${P} button[data-id="${id}"]`);
const rect = (locator) => locator.evaluate((el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; });

test("the tabs are the family's seven and one the page added, the sizes four, and none of it is a menu", async ({ page }) => {
  const errors = await ready(page);
  await expect(page.locator(`${P} [role="tab"]`)).toHaveText(["HTML", "ES module", "React", "Vue", "Angular", "Svelte", "iframe", "Image address"]);
  await expect(page.locator(`${P} [part="size-button"]`)).toHaveText(["160", "240", "320", "480"]);
  expect(await page.locator(`${P} select, ${P} option`).count()).toBe(0);
  await expect(page.locator(`${P} [role="tab"][aria-selected="true"]`)).toHaveText("HTML");
  await expect(page.locator(`${P} [part="size-button"][aria-pressed="true"]`)).toHaveText("320");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

test("every control is a finger wide, and the search box is not the browser's own", async ({ page }) => {
  await ready(page);
  const boxes = await page.locator(`${P} button, ${P} a.btn, ${P} input`).evaluateAll((all) => all.filter((el) => el.getBoundingClientRect().width > 0).map((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { tag: el.tagName, h: r.height, w: r.width, radius: s.borderTopLeftRadius, appearance: s.appearance, text: el.textContent.trim() }; }));
  expect(boxes.length).toBeGreaterThan(20);
  for (const box of boxes) {
    expect(box.h, `${box.tag} ${box.text}`).toBeGreaterThanOrEqual(await least(page, true));
    expect(box.w, `${box.tag} ${box.text}`).toBeGreaterThanOrEqual(await least(page, true));
    expect(box.appearance).toBe("none");
    expect(parseFloat(box.radius)).toBeGreaterThanOrEqual(6);
  }
});

test("each tab shows its way of putting the badge in a page", async ({ page }) => {
  await ready(page);
  const want = { html: "<script type=\"module\"", module: "document.createElement(\"demo-badge\")", react: "useEffect", vue: "<template>", angular: "CUSTOM_ELEMENTS_SCHEMA", svelte: "onMount", iframe: "<iframe", image: "<img src=" };
  for (const [kind, text] of Object.entries(want)) {
    await tab(page, kind).click();
    await expect(page.locator(`${P} [part="code"]`)).toContainText(text);
    await expect(tab(page, kind)).toHaveAttribute("aria-selected", "true");
  }
  await expect(page.locator(`${P} [part="note"]`)).toContainText("image address");
  await tab(page, "html").click();
  await expect(page.locator(`${P} [part="note"]`)).toBeHidden();
});

test("an SVG preview keeps its own size and colour, and the Copy icon stays an icon", async ({ page }) => {
  await ready(page);
  const sizes = await page.evaluate(async () => {
    const panel = document.querySelector('[data-testid="panel"]');
    panel.size = 160;
    panel.preview = () => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 10 10");
      svg.setAttribute("width", "160");
      svg.setAttribute("height", "120");
      svg.setAttribute("fill", "#ff0000");
      svg.setAttribute("data-own", "");
      return svg;
    };
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const own = getComputedStyle(panel.shadowRoot.querySelector("[data-own]"));
    const icon = getComputedStyle(panel.shadowRoot.querySelector('[part="copy"] svg'));
    return { own: [own.width, own.height, own.fill], icon: [icon.width, icon.height] };
  });
  expect(sizes).toEqual({ own: ["160px", "120px", "rgb(255, 0, 0)"], icon: ["18px", "18px"] });
});

test("drawing the panel again never scrolls the page to it", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => {
    const spacer = document.createElement("div");
    spacer.style.height = "4000px";
    document.body.prepend(spacer);
    window.scrollTo(0, 0);
    document.documentElement.lang = "ja";
  });
  await expect(page.locator(`${P} [part="copy"]`)).toHaveText(/コピー/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.evaluate(() => {
    document.documentElement.lang = "en";
    document.querySelector('[data-testid="panel"]').value = "chalk";
  });
  await expect(page.locator(`${P} [part="copy"]`)).toHaveText(/Copy/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("the arrow keys, Home and End move between the tabs", async ({ page }) => {
  await ready(page);
  await tab(page, "html").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab(page, "module")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(tab(page, "image")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(tab(page, "html")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(tab(page, "image")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(tab(page, "html")).toHaveAttribute("aria-selected", "true");
});

test("a size changes the code and the picture, and 320 is left out of the code", async ({ page }) => {
  await ready(page);
  expect(await code(page)).not.toContain("size=");
  await size(page, 160).click();
  expect(await code(page)).toContain('size="160"');
  await expect(page.locator(`${P} demo-badge`)).toHaveAttribute("size", "160");
  await size(page, 480).click();
  expect(await code(page)).toContain('size="480"');
  await tab(page, "iframe").click();
  expect(await code(page)).toContain('width="480"');
  await expect(page.locator(`${P} [part="preview"] iframe`)).toHaveAttribute("width", "480");
});

test("the picture fits its box at every size, on this screen and in a narrow box", async ({ page }) => {
  await ready(page);
  for (const narrow of [false, true]) {
    if (narrow) await page.evaluate(() => { document.querySelector('[data-testid="panel"]').style.maxWidth = "230px"; });
    for (const n of [160, 240, 320, 480]) {
      await size(page, n).click();
      for (const kind of ["html", "iframe", "image"]) {
        await tab(page, kind).click();
        await page.waitForTimeout(120);
        const box = await rect(page.locator(`${P} [part="preview"]`));
        const frame = await rect(page.locator(`${P} .frame`));
        const inner = await rect(page.locator(`${P} .fit > *`).first());
        expect(frame.left, `${n} ${kind} ${narrow}`).toBeGreaterThanOrEqual(box.left - 0.5);
        expect(frame.right, `${n} ${kind} ${narrow}`).toBeLessThanOrEqual(box.right + 0.5);
        expect(inner.left, `${n} ${kind} ${narrow}`).toBeGreaterThanOrEqual(box.left - 0.5);
        expect(inner.right, `${n} ${kind} ${narrow}`).toBeLessThanOrEqual(box.right + 0.5);
        expect(inner.bottom, `${n} ${kind} ${narrow}`).toBeLessThanOrEqual(box.bottom + 0.5);
        expect(inner.top, `${n} ${kind} ${narrow}`).toBeGreaterThanOrEqual(box.top - 0.5);
      }
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test("Copy says Copy, copies the code of the tab shown and says so", async ({ page }) => {
  // the page's own clock, so the status's two and a half seconds are the page's and not the machine's (under load a wall-clock wait ran out first)
  await page.clock.install();
  await ready(page);
  await expect(page.locator(`${P} [part="copy"]`)).toHaveText("Copy code");
  await tab(page, "react").click();
  await page.locator(`${P} [part="copy"]`).click();
  await expect(page.locator(`${P} .status`)).toHaveText("Copied");
  expect(await page.evaluate(() => window.__copied)).toEqual([await code(page)]);
  expect((await code(page)).includes("useEffect")).toBe(true);
  await page.clock.runFor(2500);
  await expect(page.locator(`${P} .status`)).toHaveText("");
});

test("when the browser will not copy, the code is selected and the panel says to copy by hand", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw new Error("no"); } } }));
  await page.locator(`${P} [part="copy"]`).click();
  await expect(page.locator(`${P} .status`)).toHaveText("Select the code and copy it by hand.");
});

test("Open the embed page and Read the docs are links, and the first follows the choices", async ({ page }) => {
  await ready(page);
  const open = page.locator(`${P} [part="open"]`);
  const docs = page.locator(`${P} [part="docs"]`);
  await expect(open).toHaveText("Open the embed page");
  await expect(docs).toHaveText("Read the docs");
  await expect(docs).toHaveAttribute("href", /embed-panel\.md$/);
  await item(page, "ocean").click();
  await expect(open).toHaveAttribute("href", /color=ocean/);
  await page.locator("#ring-on").click();
  await expect(open).toHaveAttribute("href", /ring=1/);
});

test("the credit line is shown, and the two panels share nothing", async ({ page }) => {
  await ready(page);
  await expect(page.locator(`${P} [part="credits"]`)).toContainText("Credit: Badges drawn for this demo");
  await expect(page.locator(`${D} [part="credits"]`)).toBeHidden();
});

test("the picker: chips by group, a search box, and a click changes the code, the picture and the value", async ({ page }) => {
  await ready(page);
  await expect(page.locator(`${P} .chips button`)).toHaveText(["All", "Warm", "Cool", "Neutral"]);
  await expect(page.locator(`${P} [part="item"]`)).toHaveCount(14);
  await page.locator(`${P} .chips button[data-group="Cool"]`).click();
  await expect(page.locator(`${P} [part="item"]`)).toHaveCount(5);
  await page.locator(`${P} .chips button[data-group=""]`).click();
  await page.locator(`${P} [part="search"]`).fill("sl");
  await expect(page.locator(`${P} [part="item"]`)).toHaveText(["Slate"]);
  await page.locator(`${P} [part="search"]`).fill("zzz");
  await expect(page.locator(`${P} .none`)).toHaveText("No matches");
  await page.locator(`${P} [part="search"]`).fill("");
  await page.evaluate(() => { window.heard = []; document.querySelector('[data-testid="panel"]').addEventListener("kazoku-embedchange", (e) => window.heard.push(e.detail.reason + ":" + e.detail.value)); });
  await item(page, "iris").click();
  expect(await code(page)).toContain('color="iris"');
  await expect(page.locator(`${P} demo-badge`)).toHaveAttribute("color", "iris");
  await expect(item(page, "iris")).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator(P).evaluate((el) => el.value)).toBe("iris");
  await expect(page.locator(P)).toHaveAttribute("value", "iris");
  expect(await page.evaluate(() => window.heard)).toEqual(["pick:iris"]);
});

test("the page's own choice and button sit in the panel, and a change of the page's choice updates the code", async ({ page }) => {
  await ready(page);
  await expect(page.locator('[data-testid="own"]')).toBeVisible();
  await expect(page.locator('[data-testid="download"]')).toBeVisible();
  await page.locator("#ring-on").click();
  expect(await code(page)).toContain("ring");
  await expect(page.locator(`${P} demo-badge`)).toHaveAttribute("ring", "");
  await page.locator("#ring-off").click();
  expect(await code(page)).not.toContain("ring");
});

test("a package that draws nothing gets the tabs and Copy, with no picture and no size", async ({ page }) => {
  await ready(page);
  await expect(page.locator(`${D} [role="tab"]`)).toHaveText(["HTML", "ES module"]);
  await expect(page.locator(`${D} [part="preview"]`)).toBeHidden();
  await expect(page.locator(`${D} [part="size-button"]`).first()).toBeHidden();
  await expect(page.locator(`${D} [part="copy"]`)).toHaveText("Copy code");
  await expect(page.locator(`${D} [part="open"]`)).toBeHidden();
  await tab(page, "module", D).click();
  expect(await code(page, D)).toContain('import "@example/demo-data";');
});

test("the tab and the size are kept in the address, the start is not, and a page opened on one starts there", async ({ page }) => {
  await ready(page);
  await expect(page).not.toHaveURL(/embed=|size=/);
  await tab(page, "vue").click();
  await size(page, 240).click();
  await expect(page).toHaveURL(/embed=vue/);
  await expect(page).toHaveURL(/size=240/);
  await size(page, 320).click();
  await expect(page).not.toHaveURL(/size=/);
  await ready(page, "?embed=svelte&size=480&keep=1");
  await expect(tab(page, "svelte")).toHaveAttribute("aria-selected", "true");
  await expect(size(page, 480)).toHaveAttribute("aria-pressed", "true");
  expect(await code(page)).toContain("onMount");
  await tab(page, "html").click();
  await expect(page).toHaveURL(/keep=1/);
});

test("the words follow the language: Japanese labels, English back again", async ({ page }) => {
  await ready(page, "?lang=ja");
  await expect(page.locator(`${P} [part="copy"]`)).toHaveText("コードをコピー");
  await expect(page.locator(`${P} [part="open"]`)).toHaveText("埋め込みページを開く");
  await expect(page.locator(`${P} [part="docs"]`)).toHaveText("ドキュメントを読む");
  await expect(tab(page, "module")).toHaveText("ESモジュール");
  await expect(tab(page, "image")).toHaveText("画像のアドレス");
  await expect(page.locator(`${P} [part="title"]`)).toHaveText("自分のページに入れる");
  await expect(page.locator(`${P} [part="credits"]`)).toContainText("クレジット：");
  await page.locator('[data-testid="language"] .opener').click();
  await page.locator('[data-testid="language"] button', { hasText: "English" }).click();
  await expect(page.locator(`${P} [part="copy"]`)).toHaveText("Copy code");
});

for (const [lang, name] of [["en", "Preview"], ["ja", "プレビュー"]]) {
  test(`${lang}: the picture's box is a named group and axe finds no prohibited name`, async ({ page }) => {
    await ready(page, `?lang=${lang}`);
    const box = page.locator(`${P} [part="preview"]`);
    await expect(box).toHaveAttribute("role", "group");
    await expect(box).toHaveAttribute("aria-label", name);
    const { violations } = await new AxeBuilder({ page }).include(P).withRules(["aria-prohibited-attr"]).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  });
}

for (const scheme of ["light", "dark"]) {
  test(`${scheme}: the code, the picture's box and the Copy button have their own colours and can be read`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await ready(page);
    const look = await page.locator(P).evaluate((host) => {
      const q = (sel) => host.shadowRoot.querySelector(sel);
      const s = (el) => getComputedStyle(el);
      const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = (css) => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); return `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(", ")})`; };
      const luminance = (css) => {
        const [r, g, b] = rgb(css).match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
      const copy = q('[part="copy"]');
      const pressed = q('[part="size-button"][aria-pressed="true"]');
      const code = q('[part="code"]');
      return { codeBg: s(code).backgroundColor, copyRatio: ratio(s(copy).color, s(copy).backgroundColor), pressedRatio: ratio(s(pressed).color, s(pressed).backgroundColor), codeRatio: ratio(s(code).color, s(code).backgroundColor), scheme: host.getAttribute("data-scheme") };
    });
    expect(look.scheme).toBe(scheme);
    expect(look.copyRatio).toBeGreaterThanOrEqual(4.5);
    expect(look.pressedRatio).toBeGreaterThanOrEqual(4.5);
    expect(look.codeRatio).toBeGreaterThanOrEqual(7);
    expect(luminanceOf(look.codeBg) > 0.5).toBe(scheme === "light");
  });
}
const luminanceOf = (css) => { const [r, g, b] = css.match(/[\d.]+/g).slice(0, 3).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };

test("properties set before the tag is defined still reach the panel", async ({ page }) => {
  await page.goto("/embed-panel.html");
  await expect(page.locator(`${P} [part="copy"]`)).toBeVisible();
  const text = await page.evaluate(async () => {
    const holder = document.createElement("div");
    document.body.append(holder);
    holder.innerHTML = "<kazoku-embed-panel-later></kazoku-embed-panel-later>";
    const early = holder.firstElementChild;
    early.generate = ({ kind }) => `kind is ${kind}`;
    early.openHref = "later-embed.html";
    early.docsHref = "later-docs/";
    const { EmbedPanelElement } = await import("./dist/embed-panel/element.js");
    class Later extends EmbedPanelElement {}
    customElements.define("kazoku-embed-panel-later", Later);
    await new Promise((resolve) => setTimeout(resolve, 100));
    const part = (name) => early.shadowRoot.querySelector(`[part="${name}"]`);
    return { code: part("code").textContent, open: part("open").getAttribute("href"), docs: part("docs").getAttribute("href") };
  });
  expect(text).toEqual({ code: "kind is html", open: "later-embed.html", docs: "later-docs/" });
});

test("the panel asks for no frame at rest and never more than one at a time, whatever is pressed", async ({ page }) => {
  await page.addInitScript(COUNT_SCRIPT);
  await ready(page);
  await page.waitForTimeout(600);
  const before = await readCounts(page);
  await page.waitForTimeout(1500);
  const rest = await readCounts(page);
  expect(rest.rafRequests - before.rafRequests).toBe(0);
  for (const n of [160, 480, 240, 320]) {
    await size(page, n).click();
    await tab(page, n === 480 ? "iframe" : "html").click();
    await item(page, n === 160 ? "ocean" : "ember").click();
  }
  await page.waitForTimeout(600);
  const after = await readCounts(page);
  expect(after.rafRequests - after.rafCallbacks).toBeLessThanOrEqual(1);
  const settled = await readCounts(page);
  await page.waitForTimeout(1200);
  expect((await readCounts(page)).rafRequests - settled.rafRequests).toBe(0);
});

test("the credit line can link its licence and its source, each on its own, and refuses any address that is not a web page", async ({ page }) => {
  await ready(page);
  const panel = page.locator(P);
  await panel.evaluate((element) => {
    element.credits = [
      "Flag: ",
      { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" },
      ", ",
      { text: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Flag.svg" },
      " ",
      { text: "a", href: "javascript:alert(1)" },
      { text: "b", href: "JavaScript:alert(1)" },
      { text: "c", href: "  javascript:alert(1)" },
      { text: "d", href: "data:text/html,<b>x</b>" },
      { text: "e", href: "vbscript:msgbox(1)" },
    ];
  });
  const credits = page.locator(`${P} [part="credits"]`);
  await expect(credits).toHaveText("Credit: Flag: CC BY 2.5, Wikimedia Commons abcde");
  const links = page.locator(`${P} [part="credit-link"]`);
  // javascript:, data: and vbscript:, in any case and after spaces, are text, never links
  await expect(links).toHaveText(["CC BY 2.5", "Wikimedia Commons"]);
  await expect(links.nth(0)).toHaveAttribute("href", "https://creativecommons.org/licenses/by/2.5/");
  await expect(links.nth(1)).toHaveAttribute("href", "https://commons.wikimedia.org/wiki/File:Flag.svg");
  // each opens in a tab of its own, so a credit in someone else's frame never takes the frame away
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  // an update that says the same keeps the same links, so a focused one keeps its focus
  const first = await links.nth(0).elementHandle();
  await links.nth(0).focus();
  await panel.evaluate((element) => element.update());
  expect(await first.evaluate((node) => node.isConnected && node.getRootNode().activeElement === node)).toBe(true);
  // a function that gives something that is not a list gives no credit, and does not throw
  await panel.evaluate((element) => {
    element.credits = () => undefined;
  });
  await expect(credits).toBeHidden();
  // the pieces may come from a function of the choices, and a relative address is the page's own site
  await panel.evaluate((element) => {
    element.credits = ({ kind }) => ["Shown as ", { text: kind, href: "NOTICE.html" }];
  });
  await expect(credits).toHaveText("Credit: Shown as html");
  await expect(links).toHaveAttribute("href", "NOTICE.html");
  // nothing at all hides the line
  await panel.evaluate((element) => {
    element.credits = [];
  });
  await expect(credits).toBeHidden();
  // and the credit is never in the code copied
  expect(await code(page)).not.toContain("Wikimedia Commons");
});

test("French puts a non-breaking space before the colon of the credit line", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => { document.documentElement.lang = "fr"; });
  await expect.poll(() => page.locator(`${P} [part="credits"]`).evaluate((el) => el.textContent.slice(0, 9))).toBe("Crédit\u00a0: ");
});

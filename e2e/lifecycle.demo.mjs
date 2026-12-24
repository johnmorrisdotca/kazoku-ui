// Elements that are given properties before they are in the page, moved about it, or redrawn under the keyboard. Each test builds its own elements on a demo page.
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/menu.html");
});

test("a theme switch, a language picker and a wide toggle still follow their target after they are moved", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    for (const part of ["theme-switch", "language-picker", "wide-layout"]) await import(`/dist/${part}/define.js`);
    const target = document.body.appendChild(document.createElement("div"));
    target.id = "moved-target";
    const made = [
      ["kazoku-theme-switch", "data-theme", "dark"],
      ["kazoku-language-picker", "lang", "ja"],
      ["kazoku-wide-toggle", "data-wide", "on"],
    ].map(([tag, attribute, value]) => {
      const element = document.createElement(tag);
      element.setAttribute("target", "#moved-target");
      document.body.append(element);
      return { element, attribute, value };
    });
    for (const { element } of made) {
      element.remove();
      document.body.append(element);
    }
    for (const { attribute, value } of made) target.setAttribute(attribute, value);
    await new Promise((resolve) => setTimeout(resolve));
    const [theme, language, wide] = made.map((one) => one.element);
    return [theme.value, language.value, wide.wide];
  });
  expect(seen).toEqual(["dark", "ja", true]);
});

test("a choice made before a switch is in the page is the one it starts with", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    for (const part of ["theme-switch", "wide-layout"]) await import(`/dist/${part}/define.js`);
    const theme = document.createElement("kazoku-theme-switch");
    theme.setAttribute("value", "light");
    theme.setAttribute("target", "#nothing-yet");
    theme.value = "dark";
    const wide = document.createElement("kazoku-wide-toggle");
    wide.setAttribute("value", "off");
    wide.wide = true;
    document.body.append(theme, wide);
    return [theme.value, wide.wide];
  });
  expect(seen).toEqual(["dark", true]);
});

test("an embed panel keeps what it was given before it was in the page, and the tab chosen when it is moved", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    await import("/dist/embed-panel/define.js");
    const panel = document.createElement("kazoku-embed-panel");
    panel.kinds = ["react", "vue", "iframe"];
    panel.sizes = [200, 400];
    panel.kind = "vue";
    panel.size = 400;
    document.body.append(panel);
    const first = [panel.kinds.join(" "), panel.sizes.join(" "), panel.kind, panel.size];
    panel.kind = "iframe";
    panel.remove();
    document.body.append(panel);
    const moved = panel.kind;
    const wished = document.createElement("kazoku-embed-panel");
    wished.setAttribute("value", "b");
    document.body.append(wished);
    wished.items = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
    return [...first, moved, wished.value];
  });
  expect(seen).toEqual(["react vue iframe", "200 400", "vue", 400, "iframe", "b"]);
});

test("new speeds are reported when they change the speed, and are kept when given before the buttons are in the page", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    await import("/dist/speed-buttons/define.js");
    const early = document.createElement("kazoku-speed-buttons");
    early.steps = [1, 10, 100];
    document.body.append(early);
    const kept = early.steps.join(" ");
    const events = [];
    early.addEventListener("kazoku-speedchange", (event) => events.push(event.detail.value));
    await Promise.resolve();
    events.length = 0;
    early.steps = [5, 50];
    return [kept, early.value, events.join(" "), early.getAttribute("value")];
  });
  expect(seen).toEqual(["1 10 100", 5, "5", "5"]);
});

test("a refused save leaves the running one marked as running", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    await import("/dist/save-image/define.js");
    const picture = document.body.appendChild(document.createElement("div"));
    picture.innerHTML = '<svg id="to-save" xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20"/></svg>';
    const element = document.createElement("kazoku-save-image");
    element.setAttribute("for", "to-save");
    element.setAttribute("manual", "");
    document.body.append(element);
    const outcomes = await Promise.allSettled([element.save("svg"), element.save("svg"), element.save("svg")]);
    return outcomes.map((one) => one.status);
  });
  expect(seen).toEqual(["fulfilled", "rejected", "rejected"]);
});

test("the control bar shows the look its attribute names", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    await import("/dist/interface/define.js");
    const bar = document.createElement("kazoku-control-bar");
    bar.setAttribute("look", "painted");
    document.body.append(bar);
    const first = bar.look;
    bar.setAttribute("look", "realistic");
    return [first, bar.look];
  });
  expect(seen).toEqual(["painted", "realistic"]);
});

test("redrawing an object card's numbers keeps the keyboard where it was", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    await import("/dist/interface/define.js");
    const card = document.createElement("kazoku-object-card");
    document.body.append(card);
    const stat = { id: "r", label: { en: "Radius", ja: "半径" }, value: 1, source: { label: "NASA", href: "#source" } };
    card.data = { kind: { en: "Planet", ja: "惑星" }, name: { en: "Mars", ja: "火星" }, stats: [stat], primary: { label: { en: "Open", ja: "開く" }, href: "#open" } };
    const root = card.shadowRoot;
    const held = [];
    for (const selector of [".stat a", "kazoku-icon-button", "kazoku-button"]) {
      const host = root.querySelector(selector);
      (host.button ?? host.control ?? host).focus();
      stat.value += 1;
      card.refreshValues();
      held.push(root.activeElement === root.querySelector(selector));
    }
    return held;
  });
  expect(seen).toEqual([true, true, true]);
});

test("a renderer disposed while three.js is loading makes no context", async ({ page }) => {
  const made = await page.evaluate(async () => {
    const { createSharedRenderer } = await import("/dist/renderer/index.js");
    let contexts = 0;
    let loaded;
    const renderer = createSharedRenderer({
      load: () => new Promise((resolve) => (loaded = () => resolve({ WebGLRenderer: class { constructor() { contexts += 1; } dispose() { return undefined; } forceContextLoss() { return undefined; } } }))),
    });
    const host = document.body.appendChild(document.createElement("div"));
    const view = renderer.view(host, { key: "one", build: () => ({ scene: {}, camera: {} }) });
    const going = view.focus();
    renderer.dispose();
    loaded();
    await going;
    return contexts;
  });
  expect(made).toBe(0);
});

test("closing an older print view leaves the newer one in force", async ({ page }) => {
  const still = await page.evaluate(async () => {
    const { openPrintView } = await import("/dist/print/index.js");
    const sheet = () => Object.assign(document.createElement("div"), { innerHTML: "<p>one</p>" });
    const first = openPrintView(sheet());
    openPrintView(sheet());
    first.close();
    return document.documentElement.hasAttribute("data-kazoku-print");
  });
  expect(still).toBe(true);
});

test("an information box keeps the flag when another item is also called Flag", async ({ page }) => {
  const cells = await page.evaluate(async () => {
    const { buildSheet } = await import("/dist/print/index.js");
    const sheet = buildSheet({ title: "T", info: { flagSrc: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", more: [{ label: "Flag", value: "new" }] } });
    return [sheet.querySelectorAll(".kazoku-info img").length, sheet.querySelector(".kazoku-info").textContent];
  });
  expect(cells).toEqual([1, "FlagFlagnew"]);
});

test("a choice made before the first insertion does not override the page at a later one", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    for (const part of ["theme-switch", "wide-layout"]) await import(`/dist/${part}/define.js`);
    const target = document.body.appendChild(document.createElement("div"));
    target.id = "later-target";
    const theme = document.createElement("kazoku-theme-switch");
    const wide = document.createElement("kazoku-wide-toggle");
    for (const element of [theme, wide]) element.setAttribute("target", "#later-target");
    theme.value = "dark";
    wide.wide = true;
    document.body.append(theme, wide);
    theme.remove();
    wide.remove();
    target.setAttribute("data-theme", "light");
    target.setAttribute("data-wide", "off");
    document.body.append(theme, wide);
    return [theme.value, wide.wide, target.getAttribute("data-theme")];
  });
  expect(seen).toEqual(["light", false, "light"]);
});

test("an embed panel keeps a size, and a tab its attribute names, set before it is in the page", async ({ page }) => {
  const seen = await page.evaluate(async () => {
    await import("/dist/embed-panel/define.js");
    const sized = document.createElement("kazoku-embed-panel");
    sized.size = 480;
    const tabbed = document.createElement("kazoku-embed-panel");
    tabbed.setAttribute("kinds", "html image");
    tabbed.kind = "image";
    document.body.append(sized, tabbed);
    return [sized.size, tabbed.kind, tabbed.kinds.join(" ")];
  });
  expect(seen).toEqual([480, "image", "html image"]);
});

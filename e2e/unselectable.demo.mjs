import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

// A drag or a long press over a control must select nothing, and a text field must still select. Every registered element is met on a demo page and every shadow root is walked.
const DEFINES = readdirSync("dist", { recursive: true }).filter((file) => /(^|\/)define\.js$/.test(file));
const PAGES = readdirSync("demo").filter((file) => file.endsWith(".html") && !file.startsWith("csp"));
const CONTROLS = 'button, summary, select, label, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], input[type="range"], input[type="checkbox"], input[type="radio"], a.b, a.btn';
const CAPTIONS = 'output, .lbl, .ticks, .zmarks, .gh, .row-name, .sheet-title, #language-title, [role="row"].row, [data-title], [data-heading], [data-sources-heading], .chosen p, #recent-title, .bar span.name';
const FIELDS = 'textarea, [contenteditable], input:not([type]), input[type="text"], input[type="search"]';

const walk = ([controls, captions, fields]) => {
  const effective = (node) => {
    for (let at = node; at; at = at.assignedSlot ?? at.parentElement ?? at.getRootNode().host) {
      const style = getComputedStyle(at);
      const value = style.userSelect || style.webkitUserSelect;
      if (value !== "auto") return value;
    }
    return "auto";
  };
  const tags = [];
  const wrong = [];
  const visit = (root, host) => {
    if (host) {
      const say = (node) => `${host} ${node.localName}${node.classList[0] ? `.${node.classList[0]}` : ""}`;
      for (const node of root.querySelectorAll(`${controls}, ${captions}`)) if (effective(node) !== "none") wrong.push(`selectable: ${say(node)}`);
      for (const node of root.querySelectorAll(fields)) if (effective(node) === "none") wrong.push(`field not selectable: ${say(node)}`);
    }
    for (const node of root.querySelectorAll("*")) {
      if (node.localName.startsWith("kazoku-")) tags.push(node.localName);
      if (node.shadowRoot) visit(node.shadowRoot, node.localName);
    }
  };
  visit(document, "");
  return { tags, wrong };
};

test("no control in any element's shadow root can be selected, and every text field still can", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    const define = customElements.define.bind(customElements);
    window.defined = [];
    customElements.define = (name, ...rest) => {
      window.defined.push(name);
      define(name, ...rest);
    };
  });
  await page.goto("/index.html");
  const registered = await page.evaluate(async (files) => {
    for (const file of files) {
      const module = await import(`/dist/${file}`);
      for (const register of Object.values(module)) if (typeof register === "function" && /^(define|register)/.test(register.name)) register();
    }
    // No demo page has one of these.
    document.body.append(document.createElement("kazoku-ruby"));
    return window.defined;
  }, DEFINES);
  const seen = new Set((await page.evaluate(walk, [CONTROLS, CAPTIONS, FIELDS])).tags);
  const wrong = new Set();
  for (const name of PAGES) {
    await page.goto(`/${name}`);
    await page.waitForLoadState("networkidle");
    for (const field of await page.locator("kazoku-search-box input, kazoku-collection-picker input").all()) if (await field.isVisible()) await field.fill("a");
    const found = await page.evaluate(walk, [CONTROLS, CAPTIONS, FIELDS]);
    for (const tag of found.tags) seen.add(tag);
    for (const line of found.wrong) wrong.add(line);
  }
  expect(registered.filter((tag) => !seen.has(tag)), "registered elements no demo page mounts").toEqual([]);
  expect([...wrong].sort()).toEqual([]);
});

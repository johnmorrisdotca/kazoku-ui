import { expect, test } from "@playwright/test";
import { FAMILY_EMBED_BUILDER_WORDS, FAMILY_SCRIPT, familyEmbedBuilder } from "../src/family-template/index.mjs";

// The family embed builder (src/family-template) on a builder page made the way a package's site makes one: the builder emitted as a browser module
// (`familyEmbedBuilder.toString()`), the family script inline, kazoku-ui's embed panel defined by the page. With <kazoku-embed-panel id="bld-embed"> in the
// page the code section is the panel; a page with the old code section (#bld-formats, #bld-code, #bld-copy) keeps it, so a package moves when it is ready.

const BUILDER_MODULE = `export const FAMILY_EMBED_BUILDER_WORDS = ${JSON.stringify(FAMILY_EMBED_BUILDER_WORDS)};\nexport ${familyEmbedBuilder.toString()};\n`;
const FORMATS = ["element", "iframe", "module", "react", "vue", "svelte", "angular", "html", "url"];

/** The page's script: the panel defined before the builder mounts, or (`late`) after it. */
const script = (late = false) => `
${late ? "" : 'import "./dist/embed-panel/define.js";\n'}import { familyEmbedBuilder, FAMILY_EMBED_BUILDER_WORDS } from "./family-embed-builder.js";
const words = { en: { ...FAMILY_EMBED_BUILDER_WORDS.en, makerDial: "A dial", makerDialSays: "One dial.", makerBadge: "A badge", makerBadgeSays: "One badge." }, ja: { ...FAMILY_EMBED_BUILDER_WORDS.ja, makerDial: "ダイヤル", makerDialSays: "ダイヤルがひとつ。", makerBadge: "バッジ", makerBadgeSays: "バッジがひとつ。" } };
let mounted;
const page = globalThis.familyLanguage({ id: "kazoku-ui", words, onChange: () => mounted?.draw() });
const options = [{ id: "size", kind: "choice", group: "look", names: { dial: "size" }, say: { en: { label: "Size", help: "How big the dial is." }, ja: { label: "大きさ", help: "ダイヤルの大きさです。" } }, default: "medium", choices: ["small", "medium", "large"] },
  { id: "label", kind: "text", group: "look", names: { dial: "label" }, say: { en: { label: "Label", help: "Words on the dial." }, ja: { label: "ラベル", help: "ダイヤルの文字です。" } } },
  { id: "tint", kind: "choice", control: "select", group: "look", names: { dial: "tint" }, say: { en: { label: "Tint", help: "The dial's colour." }, ja: { label: "色", help: "ダイヤルの色です。" } }, choices: ["red", "blue"] }];
const builder = familyEmbedBuilder({ id: "kazoku-ui", packageName: "@scope/dial", major: "1", site: "https://example.com/dial/", title: "Dial", options, groups: { look: { en: "Look", ja: "見た目" } },
  makers: { dial: { names: "dial", element: "dial", tag: "x-dial", embed: "embed.html", description: "makerDialSays", formats: ${JSON.stringify(FORMATS)}, width: 320, height: 320 },
    badge: { names: "dial", element: "dial", tag: "x-badge", embed: "badge.html", description: "makerBadgeSays", formats: ["element", "iframe", "html"], width: 200, height: 200 } },
  docsHref: "docs/", credits: ({ maker }) => "Dial drawn by the test." + (maker === "badge" ? " Badge by the test." : "") });
mounted = builder.mount({ words, language: () => page, initial: { dial: {} }, renderPreview: ({ stage, attrs }) => {
  const dial = document.createElement("div");
  dial.dataset.testid = "dial";
  dial.textContent = JSON.stringify(attrs);
  stage.append(dial);
  return { destroy() { dial.remove(); } };
} });
window.__mounted = mounted;
${late ? 'await import("./dist/embed-panel/define.js");\n' : ""}`;

const PREVIEW_AND_CONTROLS = `
  <section aria-labelledby="bld-preview-title">
    <h2 id="bld-preview-title" data-say="previewTitle"></h2>
    <div id="bld-stage" data-testid="bld-stage"></div>
    <p id="bld-note" aria-live="polite"></p>
  </section>
  <div id="bld-makers" role="group" data-say-label="makerLabel"><button type="button" data-maker="dial" data-say="makerDial"></button><button type="button" data-maker="badge" data-say="makerBadge"></button></div>
  <p id="bld-maker-says"></p>
  <div id="bld-groups" data-testid="bld-groups"></div>`;

/** The code section with the family's embed panel: "Copy a link" and "Start again" sit in its actions slot. */
const WITH_PANEL = `
  <section aria-labelledby="bld-code-title">
    <h2 id="bld-code-title" data-say="codeTitle"></h2>
    <p data-say="codeText"></p>
    <kazoku-embed-panel id="bld-embed" data-testid="bld-embed">
      <button slot="actions" id="bld-link" type="button" data-say="copyLink" data-testid="bld-link"></button>
      <button slot="actions" id="bld-reset" type="button" data-say="startAgain" data-testid="bld-reset"></button>
    </kazoku-embed-panel>
    <p id="bld-copied" data-testid="bld-copied" aria-live="polite"></p>
  </section>`;

/** The old code section, as every package's builder.html has it today. */
const OLD_SECTION = `
  <div><button id="bld-link" type="button" data-say="copyLink"></button><button id="bld-reset" type="button" data-say="startAgain"></button></div>
  <p id="bld-copied" aria-live="polite"></p>
  <section aria-labelledby="bld-code-title">
    <h2 id="bld-code-title" data-say="codeTitle"></h2>
    <div role="tablist" id="bld-formats" data-testid="bld-formats"></div>
    <div id="bld-panel" role="tabpanel"><pre><code id="bld-code" data-testid="bld-code"></code></pre><button id="bld-copy" type="button" data-say="copy" data-testid="bld-copy"></button><p id="bld-code-copied" aria-live="polite"></p></div>
  </section>`;

const html = (codeSection) => `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Builder test</title></head><body><main>${PREVIEW_AND_CONTROLS}${codeSection}</main>
<script>${FAMILY_SCRIPT}</script><script type="module" src="family-embed-builder-page.js"></script></body></html>`;

/** Serve a builder page beside the demo (so ./dist/ is the library) and open it, with a clipboard that records what is copied. */
async function open(page, codeSection, hash = "", { late = false } = {}) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const at = (name) => (url) => url.pathname.endsWith(`/${name}`);
  await page.route(at("family-builder-test.html"), (route) => route.fulfill({ contentType: "text/html", body: html(codeSection) }));
  await page.route(at("family-embed-builder.js"), (route) => route.fulfill({ contentType: "text/javascript", body: BUILDER_MODULE }));
  await page.route(at("family-embed-builder-page.js"), (route) => route.fulfill({ contentType: "text/javascript", body: script(late) }));
  await page.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { if (window.__refuse) throw new Error("refused"); window.__copied.push(text); } } });
  });
  await page.goto(`/family-builder-test.html${hash}`);
  await expect(page.locator("html")).toHaveAttribute("data-ready", "true");
  return errors;
}

const panel = (page) => page.getByTestId("bld-embed");
const tab = (page, name) => panel(page).getByRole("tab", { name, exact: true });
const code = (page) => panel(page).locator("[part=code]");

test("with the embed panel in the page, the builder's code section is the panel: its nine tabs, the code of the choices, the note, the links and the credit", async ({ page }) => {
  const errors = await open(page, WITH_PANEL);
  await expect(panel(page).getByRole("tab")).toHaveText(["Custom element", "iframe", "ES module", "React 19", "Vue", "Svelte", "Angular", "Plain HTML", "iframe URL"]);
  await expect(tab(page, "Custom element")).toHaveAttribute("aria-selected", "true");
  await expect(code(page)).toContainText("<x-dial");
  await expect(code(page)).not.toContainText("size=");
  await expect(panel(page).locator("[part=note]")).toHaveText("Only choices that differ from the defaults are included in the code.");
  await expect(panel(page).locator("[part=credits]")).toContainText("Dial drawn by the test.");
  await expect(panel(page).locator("[part=docs]")).toHaveAttribute("href", "docs/");
  await expect(panel(page).locator("[part=open]")).toHaveAttribute("href", "embed.html");
  // the builder's own buttons sit beside Copy, and the old code section's parts are not needed
  await expect(page.getByTestId("bld-link")).toHaveText("Copy a link to this setup");
  await expect(page.getByTestId("bld-reset")).toHaveText("Start again");
  await expect(page.locator("#bld-code, #bld-formats, #bld-copy")).toHaveCount(0);
  // no picture and no size of the panel's own: the builder's preview and its choices are the package's
  await expect(panel(page).locator("[part=preview]")).toBeHidden();
  await expect(panel(page).locator("[part=size]")).toBeHidden();
  expect(errors).toEqual([]);
});

test("a choice reaches the code and the embed page link; a tab is kept in the address and comes back; Copy copies the code shown", async ({ page }) => {
  await open(page, WITH_PANEL);
  await page.getByTestId("bld-groups").getByRole("button", { name: "large", exact: true }).click();
  await expect(code(page)).toContainText('size="large"');
  await expect(panel(page).locator("[part=open]")).toHaveAttribute("href", "embed.html?size=large");
  await expect(page.getByTestId("dial")).toContainText('["size","large"]');
  await tab(page, "React 19").click();
  await expect(code(page)).toContainText('return <x-dial size="large" />;');
  await expect.poll(() => new URL(`http://x/?${new URL(page.url()).hash.slice(1)}`).searchParams.get("show")).toBe("react");
  await panel(page).locator("[part=copy]").click();
  await expect.poll(() => page.evaluate(() => window.__copied)).toEqual([await code(page).textContent()]);
  const kept = new URL(page.url()).hash;
  await page.goto("about:blank");
  await open(page, WITH_PANEL, kept);
  await expect(tab(page, "React 19")).toHaveAttribute("aria-selected", "true");
  await expect(code(page)).toContainText('size="large"');
  // Start again: the choices go back to the defaults, and the code follows
  await page.getByTestId("bld-reset").click();
  await expect(code(page)).not.toContainText("size=");
});

test("a list with nothing chosen says Not set, and choosing that again takes the choice out of the code", async ({ page }) => {
  await open(page, WITH_PANEL);
  const tint = page.getByTestId("bld-groups").getByRole("combobox", { name: "Tint" });
  await expect(tint.locator("option:checked")).toHaveText("Not set");
  await tint.selectOption("blue");
  await expect(code(page)).toContainText('tint="blue"');
  await tint.selectOption({ label: "Not set" });
  await expect(code(page)).not.toContainText("tint=");
});

test("in Japanese the panel's tabs and note are the builder's Japanese words, and they follow a change of language", async ({ page }) => {
  await open(page, WITH_PANEL, "?lang=ja");
  await expect(panel(page).getByRole("tab").first()).toHaveText("カスタム要素");
  await expect(panel(page).locator("[part=note]")).toHaveText("初期値と異なる選択だけがコードに含まれます。");
  await expect(page.getByTestId("bld-link")).toHaveText("この設定へのリンクをコピー");
  await expect(page.getByText("ダイヤルの大きさです。")).toHaveText("ダイヤルの大きさです。 初期値：中");
  await page.evaluate(() => document.dispatchEvent(new window.CustomEvent("kazoku-languagechange", { detail: { lang: "en" } })));
  await expect(panel(page).getByRole("tab").first()).toHaveText("Custom element");
  await expect(panel(page).locator("[part=note]")).toHaveText("Only choices that differ from the defaults are included in the code.");
});

test("a page that defines the panel only after the builder has mounted gets the same panel: tabs, code, links and the note", async ({ page }) => {
  const errors = await open(page, WITH_PANEL, "", { late: true });
  await expect(panel(page).getByRole("tab")).toHaveCount(FORMATS.length);
  await expect(tab(page, "Custom element")).toHaveAttribute("aria-selected", "true");
  await expect(code(page)).toContainText("<x-dial");
  await expect(panel(page).locator("[part=docs]")).toHaveAttribute("href", "docs/");
  await expect(panel(page).locator("[part=open]")).toHaveAttribute("href", "embed.html");
  await expect(panel(page).locator("[part=note]")).toHaveText("Only choices that differ from the defaults are included in the code.");
  await page.getByTestId("bld-groups").getByRole("button", { name: "large", exact: true }).click();
  await expect(code(page)).toContainText('size="large"');
  expect(errors).toEqual([]);
});

test("Copy right after typing copies the code with what was typed, not the code from before the last key", async ({ page }) => {
  await open(page, WITH_PANEL);
  await page.getByTestId("bld-groups").getByRole("textbox").fill("North");
  await panel(page).locator("[part=copy]").click();
  await expect.poll(() => page.evaluate(() => window.__copied.length)).toBe(1);
  expect((await page.evaluate(() => window.__copied))[0]).toContain('label="North"');
});

test("a choice that keeps the formats and the language does not set the panel's tab names or language again, so the panel draws once", async ({ page }) => {
  await open(page, WITH_PANEL);
  await panel(page).evaluate((el) => {
    window.__sets = { labels: 0, lang: 0 };
    const own = Object.getPrototypeOf(el);
    const labels = Object.getOwnPropertyDescriptor(own, "labels");
    Object.defineProperty(el, "labels", { configurable: true, get: () => labels.get.call(el), set: (value) => { window.__sets.labels += 1; labels.set.call(el, value); } });
    const setAttribute = el.setAttribute.bind(el);
    el.setAttribute = (name, value) => { if (name === "lang") window.__sets.lang += 1; setAttribute(name, value); };
  });
  await page.getByTestId("bld-groups").getByRole("button", { name: "large", exact: true }).click();
  await expect(code(page)).toContainText('size="large"');
  expect(await page.evaluate(() => window.__sets), "neither is set again for a choice").toEqual({ labels: 0, lang: 0 });
  // a change of language sets them once
  await page.evaluate(() => document.dispatchEvent(new window.CustomEvent("kazoku-languagechange", { detail: { lang: "ja" } })));
  await expect(panel(page).getByRole("tab").first()).toHaveText("カスタム要素");
  expect(await page.evaluate(() => window.__sets)).toEqual({ labels: 1, lang: 1 });
});

test("a maker with other formats changes the tabs and keeps a tab that exists; credits given as a function follow the maker", async ({ page }) => {
  await open(page, WITH_PANEL);
  await tab(page, "React 19").click();
  await expect(panel(page).locator("[part=credits]")).not.toContainText("Badge");
  await page.locator('#bld-makers [data-maker="badge"]').click();
  await expect(panel(page).getByRole("tab")).toHaveText(["Custom element", "iframe", "Plain HTML"]);
  await expect(tab(page, "Custom element")).toHaveAttribute("aria-selected", "true");
  await expect(code(page)).toContainText("<x-badge");
  await expect(panel(page).locator("[part=credits]")).toContainText("Badge by the test.");
  await expect(panel(page).locator("[part=open]")).toHaveAttribute("href", "badge.html");
});

test("when the browser will not copy, the panel says to copy by hand", async ({ page }) => {
  await open(page, WITH_PANEL);
  await page.evaluate(() => (window.__refuse = true));
  await panel(page).locator("[part=copy]").click();
  await expect(panel(page).locator(".status")).toHaveText("Select the code and copy it by hand.");
  expect(await page.evaluate(() => window.__copied)).toEqual([]);
});

test("after destroy() the builder no longer follows the panel: a tab press leaves the address alone", async ({ page }) => {
  await open(page, WITH_PANEL);
  await tab(page, "Vue").click();
  await expect.poll(() => new URL(page.url()).hash).toContain("show=vue");
  const kept = new URL(page.url()).hash;
  await page.evaluate(() => window.__mounted.destroy());
  await tab(page, "Svelte").click();
  await expect(tab(page, "Svelte")).toHaveAttribute("aria-selected", "true");
  expect(new URL(page.url()).hash, "no listener of the builder is left").toBe(kept);
});

test("a builder page with the old code section keeps it: the tabs, the code and Copy work as before", async ({ page }) => {
  const errors = await open(page, OLD_SECTION);
  await expect(page.getByTestId("bld-formats").getByRole("tab")).toHaveCount(FORMATS.length);
  await expect(page.getByTestId("bld-code")).toContainText("<x-dial");
  await page.getByTestId("bld-copy").click();
  await expect.poll(() => page.evaluate(() => window.__copied)).toEqual([await page.getByTestId("bld-code").textContent()]);
  expect(errors).toEqual([]);
});

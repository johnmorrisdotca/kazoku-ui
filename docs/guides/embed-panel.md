---
title: The embed panel
section: how-to
order: 16
description: "The family's shared Put it in your page panel: a compact picker, a size, a tab for each type of code, a live preview that fits its box, Copy, the embed page, the docs and the credit line."
---

`<kazoku-embed-panel>` is the family's shared "Put it in your page" panel. A package supplies the list of things users can embed, the code for each tab and the preview for that code. The panel provides the rest, so it looks and works the same in every package. It does not draw the package's own pictures.

![The panel in the demo: a picker of fourteen badges in three groups with a search box, the size buttons, the ring choice, eight tabs from HTML to Image address, the picture of the badge beside its code, Copy, Open the embed page, Read the docs, Download the SVG and the credit line](../images/embed-panel-light.webp)

From top to bottom, the panel has:

- **A compact picker** for the thing to embed: group chips, a search box (shown with twelve or more items) and a wrapping list of buttons that scrolls inside its own box. You can use your own picker instead, in the `picker` slot.
- **A size**, chosen with buttons: 160, 240, 320 or 480 pixels by default.
- **Your own options**, in the `options` slot, such as a package's "Turning", "Look" or "Ring".
- **A tab for each type of code**: HTML (a script tag from a CDN), ES module, React, Vue, Angular, Svelte and iframe, plus any tabs you add (an image address, an SVG).
- **A preview beside the code**, built from the same choices and scaled to fit its box at every size and screen.
- **Buttons:** Copy (a text button that shows "Copied" beside it), Open the embed page, Read the docs, and your own buttons (Download, Save PNG) in the `actions` slot.
- **The credit line** that the picture requires.

## Use it

```html
<kazoku-embed-panel id="panel" kinds="html module react vue angular svelte iframe" open-href="embed.html" docs-href="docs/"></kazoku-embed-panel>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
  import { embedSnippet } from "@johnmorrisdotca/kazoku-ui/embed-panel";

  const panel = document.getElementById("panel");
  const spec = (size, preview) => ({
    package: "@scope/dial",
    cdn: "https://cdn.jsdelivr.net/npm/@scope/dial@1.0.0",
    tag: "scope-dial",
    element: "element",
    entries: [],
    attrs: [["value", "7"], ...(size === 320 ? [] : [["size", String(size)]])],
    name: "dial",
    iframe: { src: `${preview ? "" : "https://example.com/dial/"}embed.html?value=7`, title: "Dial", width: size, height: size },
  });
  panel.generate = ({ kind, size, preview }) => embedSnippet(kind, spec(size, preview));
  panel.preview = ({ kind }) => {
    if (kind === "iframe") return undefined;
    const box = document.createElement("div");
    box.textContent = "7";
    box.style.cssText = "width: 100%; height: 100%; display: grid; place-items: center; font-size: 4rem";
    return box;
  };
  panel.credits = "Dial drawn by the package's author (MIT).";
</script>
```

The credit line can contain links. Set `credits` to a list of pieces, each a string or `{ text, href }`, or to a function of the choices that returns such a list. This lets you link a licence and its source, as CC BY requires:

```js no-check
panel.credits = [
  "Flag: ",
  { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" },
  ", ",
  { text: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Barthelemy_(local).svg" },
];
```

Only http, https and relative links are kept; others (such as `javascript:` and `data:`) are shown as plain text. Links open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), so following a credit inside another site's frame does not replace the frame. The links have the part name `credit-link`. The credit is never included in the code that users copy.

`generate` is required and returns the code for the current tab. `preview` returns the picture (a DOM node) or nothing. If it returns nothing on the iframe tab, the panel renders the iframe from the code, so a package only has to write its live preview. Call `panel.update()` whenever your own options change (a look, a colour, a toggle). The panel reads everything again and rebuilds the preview only if what it shows has changed.

## The code for each tab

`embedSnippet(kind, spec)` generates all seven tabs from one description of the element, so a package does not need seven generators:

| `kind` | Output |
|---|---|
| `html` | A `<script type="module">` that loads the element and each entry from jsDelivr (`+esm`), followed by the tag. |
| `module` | `import` lines, then code that creates the element with `document.createElement` and sets its attributes. |
| `react` | A component that imports the element in an effect (not at the top level, so server rendering is safe) and returns the tag. |
| `vue` | A single-file component that imports it in `onMounted`. |
| `angular` | A standalone component with `CUSTOM_ELEMENTS_SCHEMA` that imports it only in the browser. |
| `svelte` | A component that imports it in `onMount`. |
| `iframe` | The embed page as a lazy, borderless `<iframe>` at the chosen size. |

`EMBED_KINDS` lists them in tab order. The description is a `SnippetSpec`:

| Property | Meaning |
|---|---|
| `package`, `cdn` | The package name and its CDN URL, including the version |
| `tag` | The element's tag name |
| `element` | The subpath that defines the tag, or an empty string for the main entry |
| `entries` | Further subpaths, for data or looks |
| `attrs` | Attribute name and value pairs; a value of `""` gives a bare attribute |
| `name` | Used to form `Dial`, `DialComponent` and `#dial` |
| `iframe` | The embed page's address, title and size |

`attrText(attrs)` writes the attributes as they appear in a tag. For a tab other than these seven (an image address, an SVG), add its id to `kinds`, give its label in `labels` and return its code from `generate`.

Omit an option from the code when it has the element's default value (the example above omits `size` at 320). The code stays short, and users get any later change to the default.

The code used for the **preview** (`preview: true`) may differ from the code that users copy. Use a relative iframe address there (`embed.html?…`), so that the preview works wherever the demo is hosted, and the full address in the copied code.

## The compact picker

```html
<kazoku-embed-panel id="things" no-preview no-size kinds="html"></kazoku-embed-panel>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
  const panel = document.getElementById("things");
  panel.items = [
    { id: "mars", label: "Mars", group: "Planets" },
    { id: "deimos", label: "Deimos", group: "Moons", words: "moon of Mars" },
    { id: "sun", label: "Sun" },
  ];
  panel.generate = () => `<scope-dial thing="${panel.value}"></scope-dial>`;
  panel.addEventListener("kazoku-embedchange", ({ detail }) => console.log(detail.reason, detail.value));
</script>
```

`items` is a list of `PickItem`: an `id`, a `label`, an optional `group` (shown as chips above the list; an item without one appears only under All) and optional `words` that the search also matches. Each item is a button, pressed when it is the `value`. The chips and search filter the list without selecting anything. Pressing an item changes `value`, the code and the preview, and notifies the page (`reason: "pick"`). Search ignores case and accents and matches only items that contain every word typed. The search box appears with twelve or more items (`SEARCH_FROM`); `search` and `no-search` override this. `renderItem` adds a small picture to a button. `filterItems` and `groupsOf` provide the same logic without the element. A package with a richer picker (such as tiles with live thumbnails) can put it in the `picker` slot.

## A package's own options and buttons

```html
<kazoku-embed-panel id="own" no-preview>
  <div slot="options"><button type="button" id="turn">Turning</button></div>
  <button slot="actions" type="button" id="save">Download the SVG</button>
</kazoku-embed-panel>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
  const panel = document.getElementById("own");
  let turning = false;
  panel.generate = () => `<scope-dial${turning ? " turn" : ""}></scope-dial>`;
  document.getElementById("turn").addEventListener("click", () => {
    turning = !turning;
    panel.update();
  });
</script>
```

The slots are for the package's own controls:

| Slot | Position | For |
|---|---|---|
| `options` | Between the size and the tabs | Options such as Look, Turning or Ring. They keep their own state, so call `update()` after they change |
| `actions` | Beside Copy | Save SVG, Save PNG, Download |
| `lede` | Under the heading | A line of introduction |
| `picker` | Replaces the built-in picker | Your own picker |

To show a line above the current tab's code ("The embed page is for a site that cannot run script."), set `note` to a string or a function of the choices. `credits` accepts the same.

## A package with no visuals

A package with nothing to show visually (a table of data, a calculator with no element) adds `no-preview` and `no-size`, lists the tabs that apply (`kinds="html module"`) and says so in its README. It still gets the picker, Copy, the docs link and the credit. Every package's demo has the panel, even if there is nothing to draw.

## Attributes and properties

| Attribute | Meaning |
|---|---|
| `kinds` | The tabs. Default: `html module react vue angular svelte iframe`. You can add your own ids (`image`). The `kinds` property takes a list or a string. |
| `kind` | The initially selected tab (default: the first). |
| `sizes`, `size` | The size buttons (whole numbers from 16 to 4096; default `160 240 320 480`) and the initial size (320). `no-size` hides the option. A size without a button selects the nearest one. |
| `value` | The selected item's `id`. It is updated as the user picks, so the attribute is always current. |
| `open-href`, `docs-href` | The targets of Open the embed page and Read the docs. An empty value hides the button. Set `panel.openHref` when your choices change, so that the link matches them. |
| `aspect` | The preview's height divided by its width. Default 1. |
| `no-preview` | Hides the preview. |
| `heading` | Shows the shared heading, "Put it in your page" (自分のページに入れる). |
| `search`, `no-search` | Forces the picker's search box on or off. `pick-label` names the picker. |
| `address`, `kind-key`, `size-key` | Stores the tab and size in the page address (`?embed=react&size=240`; default values are omitted) and reads them back. Other parameters are preserved. |
| `lang`, `theme` | `en` or `ja`; `light` or `dark`. Default: the nearest `lang` and the page's colours. |

The properties are `generate`, `preview`, `credits`, `note` (described above), `items`, `renderItem`, `labels` (names for your own tabs), `words` (overrides for the built-in text), `kind`, `size`, `value`, `kinds`, `sizes`, `openHref`, `docsHref` and `code` (the current tab's code), and the method `update()`. Properties set before the tag is defined still reach the element.

Colours come from the family's custom properties (`--kazoku-ink`, `--kazoku-surface`, `--kazoku-line`, `--kazoku-accent`). `--kazoku-preview-bg` is the background behind the preview (default: the surface colour; a planet might use a dark sky), and `--kazoku-preview-width` is the width of the preview column (260px). The shadow parts are `panel`, `title`, `picker`, `chip`, `search`, `items`, `item`, `size`, `size-button`, `tabs`, `tab`, `preview`, `note`, `code`, `copy`, `open`, `docs` and `credits`.

## Events

`kazoku-embedchange` (bubbles and crosses shadow roots) reports the user's choice in `detail.kind`, `detail.size`, `detail.value`, `detail.code` and `detail.reason`. The reason is `init` (once, on connecting), `kind`, `size`, `pick` or `set` (a property or attribute). `update()` sends no event, because the page called it. `kazoku-embedcopy` is sent after Copy, with the kind, size and code. If the browser blocks clipboard access, the code is selected and the panel asks the user to copy it manually.

## The preview always fits

The preview is laid out at the chosen size and then scaled down to the width of its box, so it is never cut off: in a narrow box or on a phone, a 480 pixel picture is shown whole but smaller. A picture that is wider than its size (a planet with its moons, a ring) is measured and fitted whole. The layout depends on the panel's width, not the window's: under 640 px the preview is above the code.

## Without the element

```ts
import { embedSnippet, filterItems, groupsOf, parseKinds, parseSizes, nearestSize, EMBED_KINDS } from "@johnmorrisdotca/kazoku-ui/embed-panel";

console.log(EMBED_KINDS.length);
console.log(parseKinds("html, React image"));
console.log(parseSizes("480 160 160"));
console.log(nearestSize(500, [160, 240, 320, 480]));
console.log(groupsOf([{ id: "a", label: "A", group: "One" }, { id: "b", label: "B", group: "Two" }]));
console.log(filterItems([{ id: "mars", label: "Mars" }, { id: "sun", label: "Sun" }], "ma").length);
console.log(embedSnippet("iframe", { package: "p", cdn: "c", tag: "x-y", element: "", entries: [], attrs: [], name: "y", iframe: { src: "e.html", title: "T", width: 160, height: 160 } }).includes('width="160"'));
// 7
// [ 'html', 'react', 'image' ]
// [ 160, 480 ]
// 480
// [ 'One', 'Two' ]
// 1
// true
```

The module can be imported on a server, because importing it does not touch the page. The labels (`WORDS`, `wordsFor`, `languageOf`, `kindLabel`) are in English, Japanese and French, with every key in all three; see the table in [Labels](../labels.md). The defaults are in `DEFAULT_KINDS`, `DEFAULT_SIZES`, `DEFAULT_SIZE`, `KIND_ADDRESS_KEY` (`embed`) and `SIZE_ADDRESS_KEY` (`size`).

## Accessibility

The tabs form a tab list: Left and Right move between them (wrapping around), Home and End go to the first and last, and only the selected tab is in the tab order. The size and picker options are buttons with a pressed state, never a menu. Each is at least 44 px tall on touch screens and 36 px with a mouse (30 px for a size in its tray). The code box can be focused and scrolled with the keyboard. Screen readers announce "Copied" and "No matches" politely (`aria-live="polite"`). Colours follow the family's, in light and dark, and the pressed and Copy buttons have a contrast ratio of at least 4.5:1 in both.

## Adopting it in a package

1. `npm install --save-dev @johnmorrisdotca/kazoku-ui` (a dependency only if the package's own element imports it).
2. Replace the demo's "Put it in your page" section with `<kazoku-embed-panel>`, keeping every option the old one had (`options`, `actions`, `picker`, `note`, `credits`), and provide `generate` and `preview`.
3. Before you start, list what the old panel had, and afterwards check that everything is still there. [The survey](../embed-panel-survey.md) records which package did each part best.
4. Run kazoku-ui's `check-standard.mjs`: the `embed-panel` item is on the family's must-have list.

## The panel on a builder page

Most packages have a builder page (`builder.html`, "The code") from the family's shared files: `familyEmbedBuilder` in `scripts/family-template.mjs`. Each package has an unchanged copy of kazoku-ui's `templates/family-template.mjs` (FAMILY_TEMPLATE_VERSION 2026-11-12).

If the builder page contains the panel, the builder fills it with:

- a tab for each type of code the builder offers, with the builder's own names (Custom element, iframe, ES module, React 19, Vue, Svelte, Angular, Plain HTML, iframe URL);
- code for only the options that differ from the defaults, with a note saying so;
- Copy, and Open the embed page with the chosen options;
- the `docsHref` and `credits` from the builder config.

The panel shows no preview or size of its own, because the builder's preview and options (including a size) belong to the package. The selected tab is kept in the address as before (`show=`). A builder page without the panel keeps its own code section, so a package can switch when it is ready.

In `builder.html`, the code section becomes the panel, with the builder's two buttons in its `actions` slot:

```html no-check
<section class="more family-bld-code" aria-labelledby="bld-code-title">
  <h2 id="bld-code-title" data-say="codeTitle"></h2>
  <p data-say="codeText"></p>
  <kazoku-embed-panel id="bld-embed" data-testid="bld-embed">
    <button class="fam-button" slot="actions" id="bld-link" type="button" data-say="copyLink" data-testid="bld-link"></button>
    <button class="fam-button" slot="actions" id="bld-reset" type="button" data-say="startAgain" data-testid="bld-reset"></button>
  </kazoku-embed-panel>
  <p class="fam-fine" id="bld-copied" data-testid="bld-copied" aria-live="polite"></p>
</section>
```

The page's script must define the panel (`import "@johnmorrisdotca/kazoku-ui/embed-panel/define"`, or the site's copy of kazoku-ui's `dist/embed-panel/define.js`) before it mounts the builder.

## At a glance

`<kazoku-embed-panel>` is the "Put it in your page" panel shared by every package in the family: a compact picker, a size, a tab for each type of code, a preview scaled to fit its box, Copy, Open the embed page, Read the docs and the credit line. Your package provides `generate` (the code for a tab) and `preview` (the picture). `embedSnippet` writes all seven tabs from one description of the element.

```html
<kazoku-embed-panel id="panel" kinds="html module react vue angular svelte iframe" docs-href="docs/"></kazoku-embed-panel>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
  import { embedSnippet } from "@johnmorrisdotca/kazoku-ui/embed-panel";
  document.getElementById("panel").generate = ({ kind, size }) =>
    embedSnippet(kind, { package: "@scope/dial", cdn: "https://cdn.jsdelivr.net/npm/@scope/dial@1.0.0", tag: "scope-dial", element: "element", entries: [], attrs: [["size", String(size)]], name: "dial", iframe: { src: "https://example.com/embed.html", title: "Dial", width: size, height: size } });
</script>
```

The sections above cover the slots for your own options and buttons, the picker, the events and packages with no visuals. [The survey](../embed-panel-survey.md) records which package's panel did each part best.

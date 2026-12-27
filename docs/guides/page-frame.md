---
title: Page header and credits
section: how-to
order: 23
description: The header and credit lines that every demo page shows without opening a menu (what the page is, a link home, the printable sheets and the credits), and helpers that generate the page's title and description from the same text.
---

Visitors do not always arrive at a demo's home page: a search, a shared link or a README can bring them to any page. So every page of every family demo has five things, on desktop and on phones, without opening a menu:

1. a line saying what it is: the package's name and what the page shows;
2. a link home;
3. a link to the printable sheets, if the package has them;
4. its credits: the data credits for this page, or a link to them;
5. a real `<title>` and description, so that search results and shared links read properly.

This module provides all five. `<kazoku-page-header>` provides the first three, `<kazoku-page-credits>` the fourth, and `pageHeadHtml`, `applyPageMeta` and `watchPageMeta` the fifth.

## Use it

Put the header inside the page's top bar as an extra row (it has no background or bar of its own), and put the credit line at the end of the page, above the family footer.

```html
<header class="top">
  <h1>Hoshi Stars</h1>
  <kazoku-language-picker address></kazoku-language-picker>
  <kazoku-page-header name="Hoshi Stars" what="The 88 constellations" what-ja="88の星座"
    description="A picture of each of the 88 constellations, with its neighbours."
    description-ja="88の星座それぞれの絵を、となりの星座といっしょに見られます。" sheets="kids.html" meta></kazoku-page-header>
</header>

<kazoku-page-credits credits="Stars: Yale Bright Star Catalogue, public domain. Constellation lines: our own drawing."
  credits-ja="星：イェール輝星星表（パブリックドメイン）。星座線：自作の図です。" href="NOTICE.html"></kazoku-page-credits>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";
  import "@johnmorrisdotca/kazoku-ui/page-frame/define";
</script>
```

Both elements read the page's `lang` (the language picker sets it on `<html>`) and update their text when it changes. Attributes ending in `-ja`, such as `what-ja`, hold the Japanese text. Other languages use the English.

## The header line

| Attribute | Meaning |
|---|---|
| `name` | The package's name, such as "Hoshi Stars". |
| `what` | What this page shows, in a few plain words for someone who has never heard of the package. It also ends the page's title. |
| `description` | The page's description, in one or two sentences. Used by `meta`. |
| `home` | The demo's home page. Default `index.html`. On the home page, the Home link is marked as current (`aria-current="page"`). |
| `sheets` | The printable sheets page. Without it there is no Sheets link. |
| `meta` | Also sets the document's `<title>` and description from this text, in the reader's language, whenever it changes. |

The line reads "Hoshi Stars: The 88 constellations" (with a full-width colon in Japanese). The links form a row, 36 px tall with a mouse and 44 px on touch screens. On a phone the text takes the full width and the links go below it. `element.texts = { en: { name, what, description }, ja: { … } }` sets the same text as one object, and `element.words = { sheets: "Sheets to print" }` changes the labels of the Home and sheets links.

## The credit line

`credits` is this page's own credit line and `href` links to the NOTICE or credits page. With both, the line is followed by the link "Data and credits". A line without a link is preceded by "Data and credits:". It is always visible, never collapsed, at 15 px in the page's text colour (never pale grey).

`embed` is for pages shown inside another site: it shows only the credit, at 13 px, with an underlined inline link. The link opens in a new tab (`target="_blank"`, `rel="noopener"`), because the credits site may not allow being framed. An embed page has the credit line but no header.

| Attribute | Meaning |
|---|---|
| `credits`, `credits-ja` | This page's credit line. |
| `credit-parts`, `credit-parts-ja` | The line as a JSON list of pieces, so that a licence and its source can each be a link (see below). |
| `href` | A link to the full credits. |
| `embed` | Uses the small embed form. |

The credit line can contain links, because CC BY requires a link to the licence. Pass it as pieces, each a string or `{ text, href }`. In a script, set the element's `credits` property (a list, or `{ en, ja }`). In a build, pass the pieces to `pageCreditsHtml`, which writes them into `credit-parts` and into the text shown without JavaScript, including the links. Only http, https and relative addresses become links; others are shown as text. Each link has the part name `credit-link` and opens in a new tab (`rel="noopener noreferrer"`).

```js
import { pageCreditsHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";

pageCreditsHtml({ en: ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }, ", ", { text: "Wikimedia Commons", href: "https://commons.wikimedia.org/" }] }, { embed: true });
```

## Title and description

The title, description and header line are generated from the same text, so they always match. A build writes them into the HTML, so they are present before any script runs:

```js
import { pageHeadHtml, pageHeaderHtml, pageCreditsHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";

const TEXTS = {
  en: { name: "Hoshi Stars", what: "The 88 constellations", description: "A picture of each of the 88 constellations." },
  ja: { name: "星 Hoshi Stars", what: "88の星座", description: "88の星座を、それぞれ絵で見られます。" },
};
const head = pageHeadHtml(TEXTS); // <title>Hoshi Stars: The 88 constellations</title><meta name="description" …>
const header = pageHeaderHtml(TEXTS, { sheets: "kids.html", meta: true });
const credits = pageCreditsHtml({ en: "Stars: Yale Bright Star Catalogue." }, { href: "NOTICE.html" });
```

`pageHeaderHtml` and `pageCreditsHtml` write the tags with their attributes and the text inside, which is shown until the script loads, or if scripts are disabled. `pageTitle(text, language)` returns just the title. In the browser, `applyPageMeta(document, TEXTS, "ja")` sets the title and description once. `watchPageMeta(document, TEXTS)` keeps them in sync with `<html lang>` and returns a function that stops it. `pickText(TEXTS, "ja")` returns the text for a language, falling back to English, and `escapeHtml` escapes text for HTML.

## Check a built page

`pageProblems(html, { embed })` checks one page's HTML and returns a list of problems: no `<title>` in the HTML, no description of at least a sentence, no header, a header without `what`, no credit line, a credit line with neither `credits` nor `href`, or an embed page whose credit line is not in the `embed` form. A package's test runs it on every page its build writes (`site/*.html`), except test pages:

```js no-check
import { readFileSync, readdirSync } from "node:fs";
import { pageProblems } from "@johnmorrisdotca/kazoku-ui/page-frame";

for (const name of readdirSync("site").filter((file) => file.endsWith(".html"))) {
  const problems = pageProblems(readFileSync(`site/${name}`, "utf8"), { embed: /^embed(-3d|-page)?\.html$|-embed\.html$/.test(name) });
  if (problems.length > 0) throw new Error(`${name}: ${problems.join("; ")}`);
}
```

`templates/check-standard.mjs` checks the same rule in the source. Its `page-frame` item requires every `demo/*.html` page, except embed and test pages, to use the header and credit line and to have a title. You can use the tags, or the placeholders `<!--frame:header-->`, `<!--frame:credits-->` and `<!--frame:head-->`, which a build replaces (the first two with `pageHeaderHtml` and `pageCreditsHtml`). [The package standard](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md) explains how a package adopts it.

## Registering the tags

Importing `page-frame/define` registers `<kazoku-page-header>`, `<kazoku-page-credits>` and `<kazoku-page-footer>`, skipping any that are already registered. `definePageFrame(registry)` does the same in a registry you pass. `PageHeaderElement` and `PageCreditsElement` (from `page-frame/element`) are the classes, which you can extend or register under your own tag. `TAG` is `kazoku-page-header` and `CREDITS_TAG` is `kazoku-page-credits`. `samePage(href, base)` decides whether a link points to the current page.

Under a strict Content Security Policy, the styles are applied as a constructable stylesheet, so `style-src 'self'` is enough. A browser without constructable stylesheets uses a `<style>` element with the element's `nonce`. The appearance follows the family's variables (`--kazoku-ink`, `--kazoku-surface`, `--kazoku-line`, `--kazoku-accent`) and `--kazoku-muted` for the colour of the embed form.

## Double taps

A page with these elements sets `touch-action: manipulation` on the document. Otherwise, on an iPhone, a quick second tap zooms the page, so a double tap on a demo button does not press it twice. With this setting, every button and control on the page, the package's own and the kazoku-ui ones, registers every tap. Pinch zoom, scrolling and panning are unchanged. The style is set from script through the DOM, so a `style-src 'self'` policy does not block it. It is removed when the last of these elements leaves the page, and a page that sets its own `touch-action` on the document is not changed. The tests check the document's computed `touch-action`, because a browser under test cannot double-tap zoom.

## Limitations

It does not draw the page's heading (the page has its own `<h1>`) or decide where the sheets and credits pages are, and it never hides the credit line behind a fold. [The demo](https://johnmorrisdotca.github.io/kazoku-ui/page-frame.html) shows the three forms of the credit line.

## At a glance

Visitors can land on any page of a demo, from a search, a shared link or a README. `<kazoku-page-header>` is a line in the page's top bar saying what the page is (the package's name, then what the page shows), with a Home link and a link to the printable sheets. `<kazoku-page-credits>` shows the page's data credits, or a "Data and credits" link, above the footer, with a small form for pages embedded in other sites. `pageHeadHtml` writes the `<title>` and description from the same text, and `pageProblems` checks a built page for all of this. It comes in English and Japanese, light and dark, fits a 390 px wide screen and needs nothing opened. See the sections above and the demo's `page-frame.html`.

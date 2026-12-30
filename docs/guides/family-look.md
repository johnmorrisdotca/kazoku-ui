---
title: The family's look
section: how-to
order: 24
description: The stylesheet, header, footer, README block and documentation site that every family package gets from kazoku-ui instead of keeping its own copy.
---

Every package in the family has a demo site with the same look: a header with page tabs, a Resources list, a language button and one Menu (theme and the package's own settings), a footer listing the family, and one stylesheet. Since 1.2.0 these files exist **only in this package**. A package depends on kazoku-ui and calls these parts with its own text, without copying any shared files. To change the look, change it here and release.

| Part | Contents | How a package uses it |
|---|---|---|
| `@johnmorrisdotca/kazoku-ui/family.css` | The stylesheet | `kazoku-family-css site` copies it next to the pages; each page links `family.css` |
| `@johnmorrisdotca/kazoku-ui/family-style` | The path of that file, and the bundled header parts | `familyCssPath`, `copyFamilyCss`, `buildFamilyParts`, `FAMILY_PARTS`, `FAMILY_CSS_URL`; the commands `kazoku-family-css` and `kazoku-parts` |
| `@johnmorrisdotca/kazoku-ui/family-template` | The header, footer, `<head>` lines and list of family packages | `familyHead`, `familyHeader`, `withFamilyTabs`, `familyUnreviewed`, `familyFooter`, `FAMILY_SCRIPT` |
| `@johnmorrisdotca/kazoku-ui/family-readme` | The README's "The family" block | `familyReadmeBlock`, `withFamilyBlock`, `familyBlockOf`; the command `kazoku-family-readme` |
| `@johnmorrisdotca/kazoku-ui/docs-site` | The documentation site generator | The command `kazoku-docs-site build`, `check` or `size`, or `buildDocsSite` and `runDocsSite` in code |

## The stylesheet

`family.css` defines the colours (light and dark, following the device or `data-theme` on `<html>`) and styles for the page, header, buttons, segmented choices, fields, panels and tabs, cards, the felt, code, tables and focus. Packages do not edit it. Put package-specific styles (a cube, a card table, a map) in the package's own stylesheet, loaded after it.

The site build copies the file into the folder with the pages. End the package's `site` script with this command, and keep `<link rel="stylesheet" href="family.css" />` in the pages:

```sh
kazoku-family-css site
```

A bundler can also import it from the package: `import "@johnmorrisdotca/kazoku-ui/family.css"`. The file still contains styles for the older language buttons (`.lang`), for headers that predate the Menu.

### The buttons

The buttons have 8 px corners and are 36 px tall with a mouse and 44 px on touch screens. A row of choices has a background, and the selected one is raised. Each page has one green main button (`.fam-button` with `data-primary="true"`); the others are neutral.

Button colours are calculated from the page's `--surface`, `--ink` and `--rule`, so a package with its own palette needs no other settings. You can change four properties on `:root`, after `family.css`:

| Property | Controls | Default |
|---|---|---|
| `--primary` | The main button and the outline of the selected option | `#2f5d4a`, dark `#39755c` |
| `--primary-ink` | Text on the main button | `#fff` |
| `--control-height` | Height of a button or field | `36px`, `44px` for touch |
| `--control-radius` | Corner radius | `8px` |

`family.css` passes these to the parts as `--kazoku-primary`, `--kazoku-primary-ink`, `--kazoku-control-height` and `--kazoku-control-radius`. A page without `family.css` can set those directly.

## The header

`familyHeader` returns the `<header>`: the name with its kana, the pitch, a line about the name, the page tabs and the Menu. A package passes only its own links and text.

- **Page tabs.** `links` is a list of `{ href, say }`, where `say` is a key in the page's text table. `current` is the file being built, and its tab gets `aria-current="page"`. A tab with `also` is also current on those files.
- **Resources list.** Links with `group: "resources"` go into a single `<kazoku-menu which="resources">` beside the tabs. If one of them is the current page, the Resources button is also marked as current.
- **Language.** `<kazoku-language-picker>`, a globe and the current language code, sits beside the page links.
- **Menu.** One `<kazoku-menu which="menu">` has the table colours, the theme switch, the Help switch and the GitHub and npm links.
- **Package settings.** `settings` is a list of `{ say, html }`. Each is a labelled row in the Menu, between the table colours and the theme switch. The page wires up the control itself and includes the label in its text table.

```js
import { familyHeader } from "@johnmorrisdotca/kazoku-ui/family-template";

const header = familyHeader({
  id: "hata",
  current: "api.html",
  links: [
    { href: "./", say: "demo" },
    { href: "api.html", say: "api" },
    { href: "docs.html", say: "docs", group: "resources" },
  ],
  settings: [{ say: "density", html: '<button type="button" data-density>Dense</button>' }],
});
console.log(header.includes('aria-current="page"'), header.includes('data-say="density"'));
// true true
```

The page imports the `define` modules of the Menu, language picker, theme switch and page frame. `kazoku-parts site` bundles them into one small `kazoku-parts.js`, which every page of the site, including the documentation pages, loads. [The demo](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html) shows the stylesheet and a header with tabs, a Resources list and its own settings row.

## The tabs

A site's front page is in tabs, and every site of a kind has the same ones:

| Kind | Tabs |
|---|---|
| Games | Play, How to play, More games, Use it |
| Drawings | Browse, Quiz (optional), More drawings, Use it |
| Look-ups | Look up, Browse, How it works, More look-ups, Use it |
| Text tools | Try it, How it works, Compare (optional), More text tools, Use it |
| Developer tools | Try it, Examples, More developer tools, Use it |
| Fonts | Type, All letters, More fonts, Download |
| Space Program X | The site's own views, Space Program X, Use it |

The page's source has the content of each tab after a line with its id. `withFamilyTabs` writes the tabs, and stops if a required tab is empty. It adds the "more" tab, and the install line and links of the "use" tab.

```html no-check
<!--family:tabs-->
<!--tab:play-->
<div id="board"></div>
<!--tab:how-->
<p>Join every pair of dots.</p>
<!--tab:use-->
<pre><code>npm install @johnmorrisdotca/tsunagi</code></pre>
<!--/family:tabs-->
```

`own` adds a site's own tabs before "more": `own: [{ id: "map", en: "Map", ja: "地図" }]`. `docs: null` is for a site without guides. A tab opens from its address (`#how`) or the address of anything in it, and the page gets a `family-tab` event with `detail.tab`. `familyTabs` takes the content of the tabs as an object instead of a page, and `familyMore` and `familyUse` write one tab each. `FAMILY_TABS`, `FAMILY_TABS_OPTIONAL` and `FAMILY_TAB_NAMES` are the lists behind them.

### Tabs with paths

`paths: true` gives each tab a page of its own, `how/` instead of `#how`, with its own title, so that a search engine lists it and a shared link names it. `familyTabPages` makes those pages from the finished front page:

```js
import { familyTabPages, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";

const source = "<html><head><title>Tsunagi</title></head><body><!--family:tabs--><!--tab:play-->Board<!--tab:how-->Rules<!--/family:tabs--></body></html>";
// site/index.html
const front = withFamilyTabs(source, { id: "tsunagi", paths: true });
// site/how/index.html and the others
const pages = familyTabPages(front);
console.log(pages.map(({ path }) => `${path}index.html`).join(" "));
// how/index.html more/index.html use/index.html
```

Write them before the site map. Each page has a `<base>`, so links and files keep the addresses they have on the front page. Changing tabs changes the path without loading the page again, and Back returns. A page of your own below a tab's folder keeps that tab open. When a window over a tab has an address of its own, put the tab's address in `history.state.under`, and that tab stays open beneath it. The page's own scripts read `location.pathname` instead of `location.hash`.

## Footer, head and text

`familyFooter` has the package's name and note, its credits, and every package under seven kinds with the current one marked. Pass `credits` and `creditsJa`, `creditsHref`, or all three; without any it throws. `FAMILY_GROUPS` is the list of kinds, and each package is in one. `familyGroupsFor(id)` returns them with the package's own first, which is the order of the README block. `familyHead` returns the shared `<head>` lines, and `familyUnreviewed` a note that a native speaker has not yet checked the Japanese. `FAMILY_SCRIPT` is a classic script that fills every `data-say` element from the page's text table, stores the language and runs the Help switch and table colours. `FAMILY_WORDS` has the template's own text in both languages; a page's table overrides it.

The list of packages is `FAMILY`, with `FAMILY_PITCH` and `FAMILY_PITCH_JA` (a line about each package), `FAMILY_NOT_ON_NPM`, `FAMILY_APPS` (members that are applications, started with `npx` instead of installed), `FAMILY_NOT_SITES` and `FAMILY_CLOTHS`. `familyMissing(names)` returns published packages that are missing from the list; kazoku-ui uses it to check the npm registry. `FAMILY_SLOGAN` and `FAMILY_SLOGAN_JA` have the short sentence under each name. The footer counts the packages from this list; a README block gives no number, which would go out of date, and links to the page that lists them all. `familyRepo` and `familySite` return a package's repository and demo addresses. `FAMILY_EMBED_BUILDER_WORDS` and `familyEmbedBuilder` make up the family's embed builder. `FAMILY_TEMPLATE_VERSION` is the date the template last changed.

Add new packages to the list **here**. Every site shows them after its next kazoku-ui update.

## The README block

`kazoku-family-readme` rewrites the block between `<!-- family:start -->` and `<!-- family:end -->` under a README's "The family" heading from the same list; `--check` fails if the block is out of date. `familyReadmeBlock(id)` returns the block, `withFamilyBlock(readme, id)` inserts it into README text (or returns `null` if the markers are missing), `familyBlockOf(readme)` returns a README's current block, and `FAMILY_BLOCK_START` and `FAMILY_BLOCK_END` are the markers. The block is one table, a row for each package: its picture, its name and kana, a few words in English and Japanese, its version on npm and last month's downloads. The version and the downloads are pictures that kazoku-ui's site redraws once a day, so they stay up to date in a README that is already published. npm shows only the first 65,536 characters of a README, so the words are short, and the longest READMEs (`ludishtein` and `rest-in-pieces`) have only the names and the words.

## The documentation site

`kazoku-docs-site build` writes the package's documentation site to `site/docs/`: the guides from `docs/guides/` and `docs/guides/ja/`, a reference page for every export from its doc comments, the changelog, a search page (Pagefind, built with the site and running in the browser) and `llms.txt`. It runs every example, type-checks the TypeScript ones and stops if it finds a problem. `check` runs the checks and examples without writing anything, and `size --write` measures each entry point into `docs/bundle-size.json`.

When a typed word is on no page, the search offers the closest word of the site's own titles and names: `Did you mean levenshtein?`. The pages it found stay below, as they are. A word counts as being on a page if it, another plain form of it (a plural, or an `-ed` or `-ing` ending) or a word beginning with it is in the text, so nothing is said while a word is being typed; Japanese counts if it stands anywhere in the text. `build` writes the words to suggest to `docs/did-you-mean.js` and every word of the pages to `docs/did-you-mean-text-en.js` and `-ja.js`. A page loads `did-you-mean.js` and the file of its language only when a typed word is in none of the titles and excerpts shown, and only after the results are on the page. In `site.json`, `"didYouMean": false` turns it off and `"didYouMean": ["word"]` adds words.

Every table on the site can be sorted: click a column heading once for ascending order, again for descending, and a third time for the order it was written in. Numbers sort by value, with their units counted in, and empty cells stay at the bottom.

A package provides `docs/site.json` (what it does in plain English, the pitch and name lines, and a title for each entry point) and its guides. No other settings are needed: the name, Japanese name and pitch come from the family list, and the entry points from `package.json`. If the site has a script of its own, for live graphs for example, `"script": "graphs.js"` loads `site/graphs.js` on every page as a module.

The package needs `marked`, `typescript`, `esbuild` and `pagefind` as devDependencies (kazoku-ui lists them as optional peers). In code, `runDocsSite(argv, root)` runs one command and `buildDocsSite({ root, out, search })` builds the site. Also exported are `suggestionWords`, `packageOf`, `referenceOf`, `guidesOf`, `modelOf`, `docsProblems`, `runExamples`, `measureBundles`, `sizeBadge`, `importLineOf`, `fencesOf`, `parseFrontMatter` (which parses front matter as strictly as YAML), `renderMarkdown` and `highlight` (which turn consecutive fenced blocks with `tab="Name"` into one set of tabs), `slugOf`, `escapeHtml`, `navigationEntries`, `shortLabel` and the constants `DOCS_SITE_VERSION`, `DOCS_WORDS`, `DOCS_CSS` and `GUIDE_SECTIONS`.

The generator looks for `family.css` in `site/`, then `demo/`, then kazoku-ui. A family member's pages load `site/kazoku-parts.js` if the build created it.

## Site maps and canonical addresses

`build` also writes `site/sitemap.xml` and adds a canonical link to every page it lists that has none, so run it after the demo is built. It lists the demo pages, the docs in both languages, the API pages and `api.html`, with addresses from the package's `homepage`. It leaves out embed pages, test pages, code samples in a folder under `examples/`, the search page, pages with `noindex` and pages that only forward. A page that is also at a second address is listed once, at the shorter one, and both name it. A canonical link that a page already has is not replaced; if it differs from the page's own address, the build stops and says so. `check` checks the map when `site/` has one. A site built another way can call `writeSitemap({ out, siteUrl })` and `sitemapProblems({ out, siteUrl })`.

## Switching to the shared files

1. Delete `demo/family.css`, `scripts/docs-site.mjs`, `scripts/family-template.mjs` and `scripts/family-readme.mjs`.
2. Depend on `"@johnmorrisdotca/kazoku-ui": "^2.0.0"`.
3. Import `@johnmorrisdotca/kazoku-ui/family-template` instead of `./family-template.mjs`.
4. Run `kazoku-docs-site` instead of `node scripts/docs-site.mjs`.
5. End the `site` script with `kazoku-family-css site`.

The `family-files` and `docs-site` items of the [must-have list](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md) accept this setup. Since 2026-12-28 the list also needs version 2 (`family-version`), `familyHeader` (`family-header`) and the tabs (`family-tabs`).

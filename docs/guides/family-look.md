---
title: The family's look
section: how-to
order: 24
description: The stylesheet, header, footer, README block and documentation site that every family package uses from kazoku-ui, without a copy of its own.
---

Every package of the family has a demo site with the same look. The header has page tabs, a Resources list, the language button and one Menu (theme and the package's own settings). The footer lists the family, and there is one stylesheet. Since 1.2.0 that look is **only in this package**. A package depends on kazoku-ui, calls these parts with its own texts, and has no copies of the shared files. To change the look, change it here and release.

| Part | What it is | How a package uses it |
|---|---|---|
| `@johnmorrisdotca/kazoku-ui/family.css` | the stylesheet | `kazoku-family-css site` copies it beside the pages; each page links `family.css` |
| `@johnmorrisdotca/kazoku-ui/family-style` | the path of that file, and the header's parts bundled | `familyCssPath`, `copyFamilyCss`, `buildFamilyParts`, `FAMILY_PARTS`, `FAMILY_CSS_URL`; the commands `kazoku-family-css` and `kazoku-parts` |
| `@johnmorrisdotca/kazoku-ui/family-template` | the header, footer, `<head>` lines, the list of the family | `familyHead`, `familyHeader`, `familyUnreviewed`, `familyFooter`, `FAMILY_SCRIPT` |
| `@johnmorrisdotca/kazoku-ui/family-readme` | the README's "The family" block | `familyReadmeBlock`, `withFamilyBlock`, `familyBlockOf`; the command `kazoku-family-readme` |
| `@johnmorrisdotca/kazoku-ui/docs-site` | the documentation site generator | the command `kazoku-docs-site build`, `check` or `size`, or `buildDocsSite` and `runDocsSite` from code |

## The stylesheet

`family.css` has the colours (light and dark, from the device or from `data-theme` on `<html>`) and the styles of the page, the header, the buttons, segmented choices, fields, panels and tabs, cards, the felt, code, tables and focus. A package does not edit it. Styles for one package (a cube, a card table, a map) go in the package's own stylesheet, loaded after it.

The site build copies the file to the folder of the pages: end the package's `site` script with this command, and keep `<link rel="stylesheet" href="family.css" />` in the pages:

```sh
kazoku-family-css site
```

A bundler can also take it from the package: `import "@johnmorrisdotca/kazoku-ui/family.css"`. The file still has styles for the older language buttons (`.lang`), for headers from before the Menu.

### The buttons

The buttons have 8 px corners and are 36 px tall with a mouse and 44 px for touch. A row of choices has a background, and the chosen one is raised. A page has one green main button (`.fam-button` with `data-primary="true"`); the others have a neutral colour.

The colours of the buttons are calculated from the page's own `--surface`, `--ink` and `--rule`, so a package with its own palette needs no other settings. Four settings can be changed on `:root`, after `family.css`:

| Setting | What it is | Default |
|---|---|---|
| `--primary` | the main button, and the outline of the chosen option | `#2f5d4a`, dark `#39755c` |
| `--primary-ink` | the text on the main button | `#fff` |
| `--control-height` | the height of a button or a field | `36px`, `44px` for touch |
| `--control-radius` | the corners | `8px` |

`family.css` passes them on to the parts as `--kazoku-primary`, `--kazoku-primary-ink`, `--kazoku-control-height` and `--kazoku-control-radius`. A page without `family.css` can set those itself.

## The header

`familyHeader` returns the `<header>`: the name with its kana, the pitch, a line about the name, the page tabs and the Menu. A package passes only its own links and texts.

- **Page tabs.** `links` is a list of `{ href, say }`, where `say` is a key in the page's table of texts. `current` is the file being built, and the tab for it gets `aria-current="page"`. A tab with `also` stays current on those other files too.
- **A Resources list.** A link with `group: "resources"` goes into one `<kazoku-menu which="resources">` beside the tabs. If one of its links is the current page, the Resources button is marked as current too.
- **The language.** `<kazoku-language-picker>`, a globe and the current code, sits beside the page links.
- **The Menu.** One `<kazoku-menu which="menu">` has the table colours, the theme switch, the Help switch and the GitHub and npm links.
- **A setting of the package's own.** `settings` is a list of `{ say, html }`. Each is a labelled row of the Menu, between the table colours and the theme switch. The page connects the control itself, and has the label in its table of texts.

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

The page imports the `define` modules of the Menu, the language picker, the theme switch and the page frame. `kazoku-parts site` bundles them into one small `kazoku-parts.js` that every page of the site, the documentation pages included, loads. [The demo](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html) shows the stylesheet and a header with tabs, a Resources list and its own settings row.

## The footer, the head and the words

`familyFooter` lists every package of the family, in `FAMILY_GROUPS` order, and marks the current one. `familyHead` returns the shared `<head>` lines, and `familyUnreviewed` the note that a native speaker has not yet checked the Japanese. `FAMILY_SCRIPT` is a classic script. It fills every `data-say` element from the page's table of texts, stores the language, and runs the Help switch and the table colours. `FAMILY_WORDS` has the template's own texts in both languages; a page's table overrides them.

The list is `FAMILY`, with `FAMILY_PITCH` and `FAMILY_PITCH_JA` (a line about each package), `FAMILY_NOT_ON_NPM`, `FAMILY_APPS` (members that are applications and not npm packages), `FAMILY_NOT_SITES` and `FAMILY_CLOTHS`. `familyMissing(names)` returns the published packages that are missing from the list; kazoku-ui uses it to check the npm registry. The number of packages in the footers and READMEs is always `FAMILY.length`. `familyRepo` and `familySite` give a package's repository and demo addresses. `FAMILY_EMBED_BUILDER_WORDS` and `familyEmbedBuilder` are the family's embed builder. `FAMILY_TEMPLATE_VERSION` is the day the template last changed.

Add a new package to the list **here**. Every site then shows it after its next update of kazoku-ui.

## The README block

`kazoku-family-readme` rewrites the block between `<!-- family:start -->` and `<!-- family:end -->` under a README's "The family" heading, from the same list; `--check` fails if the block is out of date. `familyReadmeBlock(id)` returns the block, `withFamilyBlock(readme, id)` puts it in a README text (or returns `null` if there are no markers), `familyBlockOf(readme)` returns the block of a README, and `FAMILY_BLOCK_START` and `FAMILY_BLOCK_END` are its markers. The block is short, because READMEs have a size limit: each package has two links, its kana and a few words, not the longer `FAMILY_PITCH` line. A test checks that it stays under 190 characters per package.

## The documentation site

`kazoku-docs-site build` writes the package's documentation site to `site/docs/`: the guides from `docs/guides/` and `docs/guides/ja/`, a reference page for every export from its doc comments, the changelog, a search page (Pagefind, built with the site and run in the browser) and `llms.txt`. It runs every example, type-checks the TypeScript examples, and stops if it finds a problem. `check` runs the checks and the examples and writes nothing; `size --write` measures each entry point into `docs/bundle-size.json`.

A package's own part of the site is `docs/site.json` (its job in plain English, the pitch and name lines, a title for each entry point) and its guides. No other settings are needed: the name, the Japanese name and the pitch come from the family list, the entry points from `package.json`.

The package needs `marked`, `typescript`, `esbuild` and `pagefind` as devDependencies (kazoku-ui lists them as optional peers). From code, `runDocsSite(argv, root)` runs one command and `buildDocsSite({ root, out, search })` builds the site. The functions and constants are also exported: `packageOf`, `referenceOf`, `guidesOf`, `modelOf`, `docsProblems`, `runExamples`, `measureBundles`, `sizeBadge`, `importLineOf`, `fencesOf`, `parseFrontMatter` (which reads front matter as strictly as YAML), `renderMarkdown` and `highlight` (with `tab="Name"` fenced blocks turned into one set of tabs), `slugOf`, `escapeHtml`, `navigationEntries`, `shortLabel`, and the constants `DOCS_SITE_VERSION`, `DOCS_WORDS`, `DOCS_CSS` and `GUIDE_SECTIONS`.

The generator looks for `family.css` in `site/`, then in `demo/`, then in kazoku-ui. The pages of a family member load `site/kazoku-parts.js` if the build created it.

## Moving a package to the shared files

Delete `demo/family.css`, `scripts/docs-site.mjs`, `scripts/family-template.mjs` and `scripts/family-readme.mjs`. Depend on `"@johnmorrisdotca/kazoku-ui": "^1.2.0"`. Import `@johnmorrisdotca/kazoku-ui/family-template` where `./family-template.mjs` was. Call `kazoku-docs-site` where `node scripts/docs-site.mjs` was. End the `site` script with `kazoku-family-css site`. The `family-files` and `docs-site` items of the [must-have list](../package-standard.md) accept this from 1.2.

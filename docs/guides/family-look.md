---
title: The family's look
section: how-to
order: 24
description: The one stylesheet, header, footer, README block and documentation site every family package takes from kazoku-ui, and how a package calls them instead of keeping a copy.
---

Every package of the family has a demo site with the same look: a header with page tabs, a Resources list the language button, and one Menu (theme and the package's own settings), a footer that lists the family, and one stylesheet. From 1.2.0 that look is **in this package and nowhere else**. A package depends on kazoku-ui, calls these parts with its own words, and keeps no copy of a shared file. To change the look, change it here and release.

| Part | What it is | How a package uses it |
|---|---|---|
| `@johnmorrisdotca/kazoku-ui/family.css` | the stylesheet | `kazoku-family-css site` copies it beside the pages; each page links `family.css` |
| `@johnmorrisdotca/kazoku-ui/family-style` | the path of that file, and the header's parts bundled | `familyCssPath`, `copyFamilyCss`, `buildFamilyParts`, `FAMILY_PARTS`, `FAMILY_CSS_URL`; the commands `kazoku-family-css` and `kazoku-parts` |
| `@johnmorrisdotca/kazoku-ui/family-template` | the header, footer, `<head>` lines, the list of the family | `familyHead`, `familyHeader`, `familyUnreviewed`, `familyFooter`, `FAMILY_SCRIPT` |
| `@johnmorrisdotca/kazoku-ui/family-readme` | the README's "The family" block | `familyReadmeBlock`, `withFamilyBlock`, `familyBlockOf`; the command `kazoku-family-readme` |
| `@johnmorrisdotca/kazoku-ui/docs-site` | the documentation site generator | the command `kazoku-docs-site build`, `check` or `size`, or `buildDocsSite` and `runDocsSite` from code |

## The stylesheet

`family.css` holds the colours (light, dark, and either one forced by `data-theme` on `<html>`), the page, the header, the buttons, segmented choices, fields, panels and tabs, cards, the felt, code, tables and focus. A package never edits it. What is its own (a cube, a card table, a map) goes in a stylesheet of its own, loaded after it.

A site build puts the file beside its pages. The package's `site` script ends with the command, and the pages keep `<link rel="stylesheet" href="family.css" />`:

```sh
kazoku-family-css site
```

A bundler can also take it from the package: `import "@johnmorrisdotca/kazoku-ui/family.css"`. The older two-button language chooser (`.lang`) is still styled, for a header written before the Menu.

### The buttons

The buttons are soft: 8 px corners, 36 px tall with a mouse and 44 px for a finger. A row of choices sits in a tray, and the one chosen is raised. A page has one green main button (`.fam-button` with `data-primary="true"`); the others are quiet.

The colours of the buttons are worked out from the page's own `--surface`, `--ink` and `--rule`, so a package with a palette of its own needs nothing more. Four settings can be changed on `:root`, after `family.css`:

| Setting | What it is | Starts as |
|---|---|---|
| `--primary` | the main button, and the line round a choice that is on | `#2f5d4a`, dark `#39755c` |
| `--primary-ink` | the words on the main button | `#fff` |
| `--control-height` | the height of a button or a field | `36px`, `44px` for a finger |
| `--control-radius` | the corners | `8px` |

`family.css` passes them on to the parts as `--kazoku-primary`, `--kazoku-primary-ink`, `--kazoku-control-height` and `--kazoku-control-radius`. A page without `family.css` can set those itself.

## The header

`familyHeader` writes the `<header>`: the name with its kana, the pitch, a line on the name, the page tabs, and the one Menu. It is written once, for every package, so a package passes only its own links and its own words.

- **Page tabs.** `links` is a list of `{ href, say }`, where `say` is a key in the page's words. `current` is the file being built, and the tab for it gets `aria-current="page"`. A tab with `also` stays current on those other files too.
- **A Resources list.** A link with `group: "resources"` goes into one `<kazoku-menu which="resources">` beside the tabs. The Resources button is the current page when one of its links is.
- **The language.** `<kazoku-language-picker>`, a globe and the current code, sits beside the page links.
- **The Menu.** One `<kazoku-menu which="menu">` holds the table cloth patches, the theme switch, the Help switch and the GitHub and npm links.
- **A setting of the package's own.** `settings` is a list of `{ say, html }`. Each is a labelled row of the Menu, between the cloth patches and the theme switch. The page wires its control itself, and gives the label's key in its words.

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

The page imports the `define` modules of the Menu, the language picker, the theme switch and the page frame. `kazoku-parts site` bundles them into one small `kazoku-parts.js` that every page of the site, the documentation pages included, loads. [The demo](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html) shows the stylesheet and a header with tabs, a Resources list and a row of its own.

## The footer, the head and the words

`familyFooter` lists every package of the family, in `FAMILY_GROUPS` order, and marks the one being read. `familyHead` writes the shared `<head>` lines, and `familyUnreviewed` the line that says the Japanese has not yet been read by a native reader. `FAMILY_SCRIPT` is the classic script that fills every `data-say` element from the page's words, keeps the language, runs the Help switch and the cloth patches. `FAMILY_WORDS` are the words the template says itself, in both languages; a page's own table is laid over them.

The list is `FAMILY`, with `FAMILY_PITCH` and `FAMILY_PITCH_JA` (a line on each package), `FAMILY_NOT_ON_NPM`, `FAMILY_APPS` (members that are applications, never npm packages), `FAMILY_NOT_SITES` and `FAMILY_CLOTHS`. `familyMissing(names)` returns the published packages the list lacks; kazoku-ui checks the npm registry with it, and the count the footers and READMEs show is always `FAMILY.length`, never typed. `familyRepo` and `familySite` give a package's repository and demo addresses. `FAMILY_EMBED_BUILDER_WORDS` and `familyEmbedBuilder` are the family's embed builder. `FAMILY_TEMPLATE_VERSION` is the day the template last changed.

A new package is added to the list **here**, once, in the release that follows. Every site picks it up with its next kazoku-ui.

## The README block

`kazoku-family-readme` rewrites the block between `<!-- family:start -->` and `<!-- family:end -->` under a README's "The family" heading, from the same list; `--check` fails when the block is not the one it would write. `familyReadmeBlock(id)` is the block, `withFamilyBlock(readme, id)` puts it in a README text (or returns `null` with no markers), `familyBlockOf(readme)` reads it back, and `FAMILY_BLOCK_START` and `FAMILY_BLOCK_END` are its markers. The block is kept short (under 190 characters a package, held by a test) because a README has a size budget: each package gets its two links, its kana and a few words, not the longer `FAMILY_PITCH` line.

## The documentation site

`kazoku-docs-site build` writes the package's documentation site under `site/docs/`: the guides from `docs/guides/` and `docs/guides/ja/`, a reference page for every export from its doc comments, the changelog, a search page (Pagefind, built with the site and run in the browser) and `llms.txt`. It runs every example, type-checks the TypeScript ones, and stops on a problem. `check` does the checks and the examples and writes nothing; `size --write` measures each entry point into `docs/bundle-size.json`.

A package's own part of the site is `docs/site.json` (its job in plain English, the pitch and name lines, a title for each entry point) and its guides. There is nothing else to pass: the name, the Japanese name and the pitch come from the family list, the entry points from `package.json`.

The package needs `marked`, `typescript`, `esbuild` and `pagefind` as devDependencies (kazoku-ui lists them as optional peers). From code, `runDocsSite(argv, root)` runs one command and `buildDocsSite({ root, out, search })` builds the site. The pieces are exported too: `packageOf`, `referenceOf`, `guidesOf`, `modelOf`, `docsProblems`, `runExamples`, `measureBundles`, `sizeBadge`, `importLineOf`, `fencesOf`, `parseFrontMatter` (front matter read as strictly as YAML), `renderMarkdown` and `highlight` (with `tab="Name"` fenced blocks turned into one set of tabs), `slugOf`, `escapeHtml`, `navigationEntries`, `shortLabel`, and the constants `DOCS_SITE_VERSION`, `DOCS_WORDS`, `DOCS_CSS` and `GUIDE_SECTIONS`.

The generator looks for `family.css` in `site/`, then in `demo/`, then in kazoku-ui. A page of a family member loads `site/kazoku-parts.js` when the build made one.

## Moving a package over

Delete `demo/family.css`, `scripts/docs-site.mjs`, `scripts/family-template.mjs` and `scripts/family-readme.mjs`. Depend on `"@johnmorrisdotca/kazoku-ui": "^1.2.0"`. Import `@johnmorrisdotca/kazoku-ui/family-template` where `./family-template.mjs` was. Call `kazoku-docs-site` where `node scripts/docs-site.mjs` was. End the `site` script with `kazoku-family-css site`. The `family-files` and `docs-site` items of the [must-have list](../package-standard.md) accept this from 1.2.

# The must-have list for a package

Every package in the family publishes the same parts. Chikyu Earth 0.3.0 to 0.5.0 were released without a demo, an embed page, a documentation site or a usage guide, and no check caught it. This page lists what a package must have, and `check-standard.mjs` checks the list in CI. The rule and its reasons are in spx-stats `docs/package-work.md`, "The must-have list": **a package needs every item before its first release**.

## The README

Every public package has one `README.md` in English and Japanese. Half of the packages are about Japanese subjects, and many readers prefer Japanese. If a README is in one language, readers of the other language can use only the code.

Write headings as `English / 日本語` and follow each English paragraph with a paragraph in plain Japanese. Do not translate the package title, code, or headings that are only a proper name or code. If a script writes part of the README, it must write both languages. See [michroma-jp's README](https://github.com/johnmorrisdotca/michroma-jp#readme) for the format.

README は、両方の言語で書いた `README.md` 一つです。見出しは `English / 日本語` と書き、英語の段落のあとに平易な日本語の段落を置きます。コードは変えません。

The README is a short front page: what the package is, a picture, the install command, a quick start, the few examples that most readers need, a table of links to the guides, the licence and credits, and the required markers and generated blocks. Keep it under 45,000 characters. Everything else goes in guides under `docs/guides/`, in both languages: each English page has a Japanese version with the same file name in `docs/guides/ja/`. Move content as a whole; do not cut it to fit.

README は短い入口のページです。パッケージの紹介、画像、インストールの一行、すぐに試す方法、多くの人に必要な少数の例、ガイドへのリンクの表、ライセンスとクレジット、必須の目印と自動生成の部分を載せます。45,000 字未満にします。それ以外はすべて `docs/guides/` のガイドに、両方の言語で書きます。英語の各ページには、`docs/guides/ja/` に同じ名前の日本語版を置きます。内容はまるごと移し、字数に合わせて削りません。

## The English

Follow the [writing style guide](writing-style.md) in everything that a user reads: the README, the guides, API comments, error messages, the demo and the changelog. Before a release, new or changed English is read by an editor who did not write it. If the pages state facts, measurements or methods, one person who did not write them also [checks them as a scientist would](writing-style.md#facts-measurements-and-methods).

Run `kazoku-wording` to find the words that the style guide replaces. Add `"check:wording": "kazoku-wording"` to the package's scripts and run it in CI. It prints warnings until the package turns on errors ([settings](writing-style.md#the-check)).

## The UX rules

Apply the [shared UX guidelines](ux-guidelines.md) to the demo and site. Each guideline says how to check it. `check-standard.mjs` checks only one of them, the language control (`language-picker`, below).

## Controls are not selectable

Dragging or double-clicking on a control must not select its text. Set `-webkit-user-select: none; user-select: none; -webkit-touch-callout: none;` on:

- buttons, tabs, chips, segmented choices, steppers, `summary`, `select` and sliders;
- checkboxes, radio buttons and their labels;
- the captions and values in a control panel;
- labels drawn over a draggable map, canvas or 3D view.

`family.css` and every kazoku-ui part already do this. A package adds it to the controls it draws itself. Text that people copy (names, descriptions, prose, tables, code) and text fields stay selectable, so never set it on `body`, a page wrapper or a whole element.

操作部品の上をドラッグしたりダブルクリックしたりしても、文字が選択されないようにします。ボタン、タブ、チップ、切り替えボタン、ステッパー、`summary`、`select`、スライダー、チェックボックス、ラジオボタンとそのラベル、操作パネルの見出しと数値の表示、ドラッグできる地図・キャンバス・3D表示に重ねた文字には、`-webkit-user-select: none; user-select: none; -webkit-touch-callout: none;` を指定します。`family.css` と kazoku-ui の部品には、すでに指定してあります。パッケージが自分で作る操作部品には、そのパッケージで指定します。名前、説明、本文、表、コードなど、コピーして使う文字と、入力欄は、選択できるままにします。そのため、`body`、ページ全体を囲む要素、要素全体には指定しません。

## Being found

Search engines need a list of a site's pages and one address for each page. `kazoku-docs-site build` writes `site/sitemap.xml` and the canonical links, for the demo pages as well as the docs, so run it after the demo is built. Give an embed page or a page that is not for readers `noindex`. A package adds nothing else: `check-standard.mjs` has no item for this, and the build checks the map itself.

検索エンジンには、サイトのページの一覧と、ページごとに一つのURLが必要です。`kazoku-docs-site build` は、ドキュメントだけでなくデモのページも対象にして、`site/sitemap.xml` を書き、正規URL（canonical）を指定します。そのため、デモをビルドしたあとに実行します。埋め込みページや、読者向けではないページには `noindex` を付けます。パッケージ側で追加するものはありません。`check-standard.mjs` にはこれに対応する項目がなく、サイトマップはビルドが検査します。

## The family list

The family list, in footers, READMEs and the front page, follows three rules. `src/family-template/index.mjs` holds the list.

- A page that belongs to a package lists that package's groups first: its main group, then its second. The other groups follow in the default order. Other pages use the default order.
- A package is in a second group only when someone would really look for it there. It is never in more than two.
- A group never has only one member.

フッター、README、トップページに表示するファミリーの一覧には、ルールが3つあります。一覧は `src/family-template/index.mjs` にあります。

- パッケージのページでは、そのパッケージの分類を先に並べます。主な分類、次に2つ目の分類です。残りの分類は、既定の順番で続きます。ほかのページは、既定の順番です。
- 2つ目の分類に入れるのは、そこでそのパッケージを探す人が本当にいる場合だけです。分類は2つまでです。
- パッケージが1つだけの分類は作りません。

## The check

`templates/check-standard.mjs` is copied unchanged into each repository as `scripts/check-standard.mjs`, like the family's other shared files. A test in the repository compares the file with a recorded hash and fails when an item is missing. The check only reads files; it does not run any code from the package:

```sh
node scripts/check-standard.mjs        # prints what is missing, exit 1; or "ok"
```

| Item | What it requires |
|---|---|
| `demo` | `demo/index.html`, made with the family's header and footer |
| `family-footer` | the demo page has the family footer: `familyFooter` from `family-template` (called by the build or the page's script, or the `<!--family:footer-->` placeholder), or the page frame's `<kazoku-page-footer>` |
| `readme-family` | the README lists the family between `<!-- family:start -->` and `<!-- family:end -->`, written by `kazoku-family-readme` |
| `pages` | `.github/workflows/pages.yml`, which deploys the demo, and GitHub Pages turned on for the repository |
| `homepage` | `package.json`'s `homepage` is `https://johnmorrisdotca.github.io/<package>/`, the README links to it, and it is the repository's homepage |
| `embed` | `demo/embed.html` (or `demo/embed/index.html`): a page for use in an `<iframe>`, which shows what its URL parameters select |
| `embed-panel` | the demo's "Put it in your page" panel is kazoku-ui's `<kazoku-embed-panel>` (the tag is on a page in `demo/`), with the package's own choices and code |
| `page-frame` | every `demo/*.html` page, except embed pages and test pages, has a `<title>`, the family's page header (`<kazoku-page-header>`: what the page is, a link home and a link to the printable sheets) and the credit line (`<kazoku-page-credits>`); an embed page needs only the credit line, in its `embed` form |
| `language-picker` | no `demo/*.html` page has `<kazoku-language-picker inline>`, the row of language buttons, inside its `<header>`; the header shows the globe and the current language code.<br>`demo/*.html` のページは、ヘッダーに言語ボタンを横に並べる形（`inline`）を置きません。ヘッダーには地球のマークと現在の言語コードを表示します。 |
| `family-files` | with kazoku-ui 1.2 or later: `"@johnmorrisdotca/kazoku-ui": "^1.2.0"` as a dependency, the package in kazoku-ui's list, and no copies of the shared files in the repository (`@johnmorrisdotca/kazoku-ui/family-template`, `family-readme` and `family.css` replace them; [guide](guides/family-look.md)). With an older version: unedited copies of `scripts/family-template.mjs`, `scripts/family-readme.mjs` and `demo/family.css` |
| `docs-site` | the `kazoku-docs-site` command (kazoku-ui 1.2 or later; with an older version, `scripts/docs-site.mjs`), `docs/site.json`, and guides in `docs/guides/` |
| `ja-guides` | a Japanese version of every guide in `docs/guides/ja/`, with one language per page |
| `usage-tested` | an `examples/` folder and a `test:usage` script that builds, runs or type-checks every example |
| `usage-in-ci` | `.github/workflows/ci.yml` runs `test:usage` |
| `software-gl` | every Playwright config, or file in `e2e/` or `test/e2e/`, that starts Chromium with software rendering (one that contains `swiftshader`) uses `SOFTWARE_GL_ARGS` from `@johnmorrisdotca/kazoku-ui/testing` or includes `--disable-gpu-rasterization`. With only the four older arguments, the page itself is still drawn by the emulated GPU, and its first frames can take seconds. |
| `playwright-image` | every workflow in `.github/workflows` that runs in Microsoft's Playwright image (`mcr.microsoft.com/playwright:vX.Y.Z-noble`, `-jammy` and so on) uses the version of `@playwright/test` that `pnpm-lock.yaml` pins, in every importer and catalog. The image has the browsers of that version only; with another version, CI fails with "Executable doesn't exist". The message gives the tag to write, with the workflow's own suffix, and the importer. It also reports a lockfile entry that is not a version (`link:`, `workspace:`). Comments, and tags that are not a full version (`${{ }}`, `latest`, `v1.64`), are not checked |
| `pnpm-version` | `package.json`'s `packageManager` is `pnpm@10.34.10` or a later pnpm (older ones have published security advisories) |
| `release-cooldown` | `pnpm-workspace.yaml` sets `minimumReleaseAge: 10080` (pnpm installs a release only after seven days) and `strictDepBuilds: true`; copy `templates/tooling/pnpm-workspace.yaml` |
| `script-tag`, `esm`, `bundlers`, `react`, `vue`, `svelte`, `angular`, `iframe`, `typescript` | the README or a guide has a copy-paste example of it, which the test runs |

## When an item cannot apply

Some items do not apply to every package: a data package has no element to put in a template, and a game has no import to show. Give the reason in `package.json`, where a reviewer can read it:

```json
{ "family": { "notApplicable": { "angular": "a data package: there is no element to put in a template" } } }
```

The check rejects a reason shorter than 12 characters and an item that is not on the list.

## Adopting it

1. Copy `templates/check-standard.mjs` to `scripts/check-standard.mjs`.
2. Add `"check:standard": "node scripts/check-standard.mjs"` and a test that runs `standardOf(".")` and compares the file's hash with the recorded one (see chikyu-earth's `test/standard.test.ts`).
3. Add what the check reports as missing. [chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth) has every item and is a good example to copy: its `examples/`, `scripts/check-usage.ts`, `docs/guides/`, `demo/embed.html`.

## The page frame

The `page-frame` item was added in STANDARD_VERSION 2026-11-10. Visitors can arrive on any page of a demo, from a search, a shared link or a README. So every page must say what it is, link to the home page and the printable sheets, credit its data, and have its own title and description. All of this must be visible on desktop and on a phone without opening a menu. This section has the rule and the steps to adopt it; the details are in the [page frame guide](guides/page-frame.md).

1. **Which pages.** Every `demo/*.html` page except the embed pages (`embed.html`, `embed-3d.html`, `embed-page.html`, `*-embed.html`) and test pages (`*-check.html`, `test.html`). An embed page is shown on another site, so it has only the credit line, in its `embed` form.
2. **How.** Put `<kazoku-page-header name what sheets meta>` inside the page's top bar, as a row (not as a second bar), and `<kazoku-page-credits credits href>` at the end of the page, above the family footer. If a build makes the page from a source file, put the placeholders `<!--frame:head-->`, `<!--frame:header-->` and `<!--frame:credits-->` in the source (the family template's `<!--family:head-->` also counts for the head). The build replaces them with the output of `pageHeadHtml`, `pageHeaderHtml` and `pageCreditsHtml` from `@johnmorrisdotca/kazoku-ui/page-frame`, using one table of the page's text in English and Japanese. The page's script imports `@johnmorrisdotca/kazoku-ui/page-frame/define`.
3. **The check.** `check-standard.mjs` reads the sources and lists each page without a title, header or credit line. It does not see the built HTML, so the package's own test also runs `pageProblems` on every built page (`site/*.html`, with `{ embed: true }` for the embed pages). The guide has an example.
4. **What the credit line contains.** The credits for the data on the page, a "Data and credits" link to the NOTICE or credits page, or both. If the licence of the data requires attribution, show the credit on the page, not only in `NOTICE.md`.
5. **When it does not apply.** A package without a demo page gives the reason in `family.notApplicable`, as for any other item.

## The embed panel

The `embed-panel` item (STANDARD_VERSION 2026-11-03) requires the shared panel, not a copy of it. The panel has:

- a picker and a choice of size;
- a tab each for HTML, ES module, React, Vue, Angular, Svelte and iframe, and any tabs of the package's own, such as an image;
- a live preview that fits its box;
- a labelled Copy button, links to the embed page and the documentation, and the credit line.

The [embed panel guide](guides/embed-panel.md) explains how to add it. The [survey](embed-panel-survey.md) compares the panels that packages had before, so that no feature is lost when a package changes to the shared one. A package without a visual part uses it too, with `no-preview no-size` and the tabs that apply. A package without a demo page gives the reason in `family.notApplicable`.

The `pnpm-version` and `release-cooldown` items (STANDARD_VERSION 2026-12-12) check that a package uses the pnpm settings from the family template. The limits are `MIN_PNPM` and `MIN_RELEASE_AGE` in `check-standard.mjs`. Raise them there when the family moves to newer values.

The `data-door` item (STANDARD_VERSION 2026-11-10b) is optional: a package does not need a data door. If it has `src/data-door.ts`, the file must be an unchanged copy of kazoku-ui's `templates/data-door.ts`. The check compares its SHA-256 with `DATA_DOOR_SHA256`, and a kazoku-ui test checks that value against the template. The [data door guide](guides/data-door.md) explains what a data door is and how to add one.

To change the list, change `check-standard.mjs` in kazoku-ui and give it a new `STANDARD_VERSION`. Then update the copy and the recorded hash in every repository.

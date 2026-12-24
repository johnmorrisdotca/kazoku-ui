# The embed panel: what each package has, and which does each part best

This survey was written for KAZOKU-UI-40 and KAZOKU-UI-30 on 2026-11-03. The decision made that day was that where one package does a part better, the shared panel uses it as its template, and that KAZOKU-UI-40 must improve things and remove nothing. Every package's published demo and its source on `origin/main` were checked that day. The tables below record what each package's "Put it in your page" panel (or its builder's code section) has, so that nothing is lost when it adopts `<kazoku-embed-panel>`. The shared panel takes each part from the package that does it best. If a package's own panel does something better than the shared one, the shared panel is changed; the package is not made to do less.

**Which package is the family's reference is still undecided.** This survey uses wakusei-planets as the model, because its panel has the most parts (a size, seven tabs, a picture from the same choices, Copy, the embed page, the docs, the credit line and its own picker). It uses senshu-jerseys and the family embed builder for the parts they do better. Another package may be chosen.

## The best of each part

| Part | Done best by | Why, and what the shared panel took |
|---|---|---|
| The tabs | wakusei-planets: HTML, ES module, React, Vue, Angular, Svelte and iframe as a real tab list (arrow keys, with the choice kept in the address as `?embed=`) | The seven tabs the family needs and no others to scroll through. Adopted as is, with Home and End added; a package can add its own (an image address, an SVG, an iframe URL). |
| The code for each tab | wakusei-planets' `embedCode` (one description of the element, seven generators, imports only in the browser) | It is the only set in which a test parses or builds every tab. Copied byte for byte as `embedSnippet`, so every package has it. |
| The size | wakusei-planets and dougu-sports: a row of buttons (160, 240, 320, 480), with the size in the code only when it is not the default | No drop-down, and the picture follows. Adopted as `sizes`, kept in the address as `?size=`. |
| The picture | dougu-sports' stage ("the code, running") and wakusei-planets' picture built from the same choices | The picture shows the code, not a second drawing. Adopted, with one thing neither does: it is scaled to fit its box (wakusei's Venus overflowed its box and was cut off on the right). |
| The picker | wakusei-planets: group, then planet, then body, as picture tiles | The user can change the thing without scrolling away from the code. Adopted as the built-in picker (chips by group, a search box with twelve or more items, buttons that scroll in their own box) and as the `picker` slot, so wakusei can keep its tiles. |
| Copy | wakusei-planets, senshu-jerseys, uchusen-rockets: a primary button with a text label and a polite status ("Copied") beside it | The blank Copy pill of MODULES-286 cannot happen any more, because the word is part of the button. The label is "Copy code" (the family builder's wording, コードをコピー in Japanese). If the clipboard is blocked, the code is selected and the panel asks the user to copy it manually. |
| Open the embed page | uchusen-rockets and wakusei-planets: a link that follows the choices and opens in a new tab | The user sees the page the iframe will show, with their choices. Adopted as `open-href`. |
| Read the docs | wakusei-planets | A link beside Copy, hidden when a package has no docs. Adopted as `docs-href`. |
| The credit line | uchusen-rockets: shown only for what is in the picture (a painted rocket's credit comes from the parts shown); wakusei-planets: the same for the look and the body | A credit that matches what is drawn. Adopted as `credits`, a string or a function of the choices. |
| A note on a tab | senshu-jerseys and uchusen-rockets: one line above the code | "The embed page is for a site that cannot run script." Adopted as `note`. |
| A package's own options | dougu-sports (Turning: Still, By hand, By itself), senshu-jerseys (turnable) | They go in the `options` slot and keep the package's own state, so nothing a package had is lost. |
| A package's own buttons | uchusen-rockets (Save SVG, Save PNG), dougu-sports and senshu-jerseys (Download), the family builder (Copy a link to this setup, Start again) | They go in the `actions` slot beside Copy. |
| Only non-default options in the code | The family embed builder ("Only choices that differ from the defaults are included in the code.") and wakusei-planets (320 omitted) | The code stays short and follows any change to the package's defaults. This is a rule for every `generate`, stated in the guide. |
| Extra tabs for a package's own formats | hata and the family builder: `img`, `data`, `url` (an iframe address); uchusen-rockets: `svg`, `data`, `link` | The page chooses the tab ids: `kinds="html module react vue angular svelte iframe image"`, with `labels` for the names. |
| The segmented pill style of the tab strip | meigen-sports' builder | A single rounded strip is easy to use on a phone. The shared tabs are separate pills that scroll sideways, as in wakusei, dougu and the family builder, so meigen's strip is only a style, not a part. |

## Reading the table of packages

Each row describes what the package's "Put it in your page" panel (or the code section of its builder page) had on 2026-11-03: **where** it is; **tabs** (the kinds of code it shows); **size**; **picture** (a live picture made from the same choices); **Copy** (the button's text); **links** (Open the embed page, Read the docs); **credit**; and **extras** that must be kept. A dash means it is missing.

"Family builder" is the shared embed builder (`familyEmbedBuilder` in each repo's `scripts/family-template.mjs`, the same file everywhere). It has nine tabs (element, iframe, module, react, vue, svelte, angular, html, url), a live preview, "Copy code", "Copy a link to this setup" and "Start again", but no size and no docs link. Every package that uses it gets the panel once the builder's code section uses it, so that is one change (a ticket on the kazoku-ui board) followed by one kazoku-ui update per package.

## The packages that use the family embed builder

Each builder page's code section (`builder.html`, "The code") comes from the family embed builder. It has an underlined strip of tabs (Custom element, iframe, ES module, React 19, Vue, Svelte, Angular, Plain HTML, iframe URL), the code in a light box, a dark **Copy code** pill and a note ("Only the choices that differ from the defaults are in the code"). Above it, beside the live preview, are **Copy a link to this &lt;thing&gt;** and **Start again**. It has no size row (size is one of the builder's own options), no picker in the code section (the builder's groups are beside the preview), no Open the embed page, no docs link in the section (the page header has Docs) and no credit line. When the panel replaces the code section, keep the nine tabs and their names, Copy a link and Start again (in the `actions` slot, or beside the preview as now) and the rule that only non-default options are in the code.

| Package | Differences from that |
|---|---|
| address-plus, bushu, chizu, hikidashi, hitotsu, jarajara, jirai, karakuri, kazu, korokoro, kotoba, kumimoji, kuni, meikyuu, narabe, sugoroku, suido, tane, tenka, tobiishi, toranpu, tsunagi | none: the nine tabs, Copy code, Copy a link, Start again. Their index pages contain the game or tool itself, with a Docs link and, in some, a "Build an embed" link to the builder (address-plus, hitotsu, tenka). chizu's index also has "Put this map on your page" with a Copy button for the map's SVG. korokoro's and meikyuu's builders have their own tabs for what to build (History, Stats, Odds; Arrows, Labyrinth) above the same code section. |
| fuda-cards | the nine tabs except Plain HTML; Look, Words, Material, Stack, Wear, Motion and Pile are the builder's option tabs; "Copy the code" and "Copy a link to this card". (Not part of this work.) |
| hata | eleven tabs: adds `<img>` and `data: URI` (hata's own image formats); "Copy a link to this flag". |
| kyuubu | only five tabs (ES module, React 19, Vue, Svelte, Angular): no Custom element, iframe, Plain HTML or URL, although it has `demo/embed.html`. |
| domino, gunjin, houseki | domino: "Copy the code", "Copy link to this deal" and "Copy the game" on the index, with no tabs and no embed page; gunjin and houseki: no panel and no embed page. |

## The packages with a panel of their own

| Package | Where | Tabs | Size | Picture | Copy | Links | Credit | Extras to keep |
|---|---|---|---|---|---|---|---|---|
| wakusei-planets | index "Put it in your page"; the same on `builder.html` and `portrait.html` | HTML, ES module, React, Vue, Angular, Svelte, iframe (arrow keys; `?embed=`) | 160, 240, 320, 480 (`?size=`) | the body, from the same choices; it overflowed its box (Venus) | "Copy", a dark pill (MODULES-286 reported that its text was unreadable; a test now checks that it can be read) | Open the embed page, Read the docs | yes, from the look and the body | the body picker (tiles; group, planet, moon) |
| chikyu-earth | index: one iframe; `builder.html` | index: iframe only. Builder: HTML, Module, React, Iframe | builder: 240, 320, 420, 560 | the globe above the code | index: none (no Copy button); builder: Copy | Open the embed page, Read the docs / The documentation | no | the index explains "one iframe, no script of your own" |
| dougu-sports | index; `builder.html` | How: Element, iframe, ES module, Image, SVG. Builder: Script and tag, Tag, Frame, Module, Image, SVG | the page's own size row (32, 64, 128, 256); builder 64 to 256 | "the code, running": the emblem drawn from the code | "Copy it"; builder "Copy the code" | builder: Getting started, Architecture; none in the index | no | Turning (Still, By hand, By itself), Download the SVG |
| senshu-jerseys | index; `builder.html` | Element, Iframe, JavaScript, SVG, Data URI. Builder: Element, Frame, Module, SVG, Data address | none | none beside the code (the jersey is above) | "Copy"; builder "Copy the code" | none in the panel; a Presets link under | no | a note per tab, Turnable, Download |
| uchusen-rockets | index; `builder.html` | CDN script, Iframe, Module, SVG, Data address, Image link | none | none beside the code (the rocket is above) | "Copy"; builder "Copy the code" | Open the embed page; builder also The documentation | yes, hidden when the picture needs none | a note per tab, Save SVG, Save PNG |
| hako-devices | index "Put this on your site" (owned by machine1; not changed) | element, iframe, module, svg, data | none | none | "Copy", in the tab row | none | no | the note about the embed page |
| kyogijo-stadiums | index; `builder.html` (owned by machine1; not changed) | Module, Element, Iframe, SVG. Builder: Module, Element, Frame, SVG file | none | none | "Copy" | none | no | Copy link |
| meigen-sports | `builder.html` (the index shows only "Use the same data in your project": import code) | Module, Frame | none | the card above | "Copy the code" | Getting started, Architecture, The embed page | no | the segmented pill look of the tabs |
| taisen-brackets | `builder.html` | The call, In a page | none | the bracket above | "Copy the code" | Getting started, Layouts, API reference | no | |
| koyomi-calendars | `builder.html`; index "Copy the code" | "Code for": A page, One design alone, A file on a server | the builder's own: 64, 96, 160, 256 | the calendar above | "Copy" | Docs | no | |
| jisho | none (`embed.html` only; no panel) | none | none | none | none | Docs | no | |
| kazoku-ui | the new panel's demo, `embed-panel.html` | all of the panel's | 160 to 480 | yes | "Copy code" | yes | yes | the made-up badge's ring and Download |

Where the table says "none" for a package that draws something (senshu, uchusen, hako, kyogijo, meigen, taisen, koyomi, chikyu's index), the panel adds the preview beside the code and the size. Anything package-specific (a note, Turnable, Save SVG, Copy link, Turning) goes in a slot.

## What to do for each package

1. **List what the package's panel has now**, from its row above and from its page (tabs, size, picker, picture, Copy, links, credit, extras).
2. **Add the shared panel** and keep every item: the package's own options in `options`, its own buttons in `actions`, a richer picker in `picker`, and its notes and credit in `note` and `credits`. If the panel cannot hold something, request a change to the panel (a ticket on the kazoku-ui board with the repo and the case); do not drop the item.
3. **Add a test that counts the items** (wakusei-planets has one in `e2e/embed-builder.demo.ts`): tabs, sizes, picker, picture, Copy, links and credit.
4. **Check it visually** on desktop and phone, light and dark, on every tab, with before and after screenshots for the review.
5. A package with no embed page adds `demo/embed.html` (a page that draws what its address describes). A package that draws nothing sets `no-preview no-size` and keeps the tabs that make sense.
6. Make sure the `embed-panel` item of the family's `check-standard.mjs` passes, then release.

The family builder needs one change, not thirty: its code section moves to `<kazoku-embed-panel>` in `scripts/family-template.mjs` once, and each of its packages updates its kazoku-ui version (a ticket on the kazoku-ui board). Each package with its own panel has a ticket on its own board.

---
title: Every part and subpath
section: explanation
order: 40
description: What each subpath holds, and whether it imports on a server.
---

## The parts

Each its own subpath; later ones: picture-tile pickers, Help, GitHub and npm pills, the family's backgrounds.

| Subpath | What it is |
|---|---|
| `@johnmorrisdotca/kazoku-ui/view-controls` | The controller, the arithmetic, the address and the labels. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/view-controls/element` | The `ViewControlsElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/view-controls/define` | Registers `<kazoku-view-controls>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/theme-switch` | The theme choices, how one is applied and remembered. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/theme-switch/element` | The `ThemeSwitchElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/theme-switch/define` | Registers `<kazoku-theme-switch>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/language-picker` | The language codes, each language's own name, which one to start in, how one is applied. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/language-picker/element` | The `LanguagePickerElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/language-picker/define` | Registers `<kazoku-language-picker>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/ruby` | Writes escaped HTML with furigana from a supplied reading or split. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/ruby/element` | The `RubyElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/ruby/define` | Registers `<kazoku-ruby>` when the tag is free. |
| `@johnmorrisdotca/kazoku-ui/filter-bar` | Groups, choices, the address and labels of the filter bar. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/filter-bar/element` | The `FilterBarElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/filter-bar/define` | Registers `<kazoku-filter-bar>` when the tag is free. |
| `@johnmorrisdotca/kazoku-ui/favourites` | The store, ids, merging, filtering and labels. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/favourites/element` | The `FavouriteButtonElement` and `FavouritesElement` classes (need a browser). |
| `@johnmorrisdotca/kazoku-ui/favourites/define` | Registers `<kazoku-favourite-button>` and `<kazoku-favourites>` when their tags are free. |
| `@johnmorrisdotca/kazoku-ui/save-image` | The formats, the file name, the size and the functions that render and download a canvas, an SVG or an element as PNG or SVG. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/save-image/element` | The `SaveImageElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/save-image/define` | Registers `<kazoku-save-image>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/speed-buttons` | The steps, how a speed reads, the nearest step and the address key of the speed buttons. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/element` | The `SpeedButtonsElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/define` | Registers `<kazoku-speed-buttons>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/embed-panel` | The seven ways a page is made and their text (`embedSnippet`), the sizes, the picker's search and the labels of the embed panel. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/embed-panel/element` | The `EmbedPanelElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/embed-panel/define` | Registers `<kazoku-embed-panel>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/detail-view` | The tabs, the keys, the subject's size and the labels of the full-screen detail view. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/detail-view/element` | The `DetailViewElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/detail-view/define` | Registers `<kazoku-detail-view>` (once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/page-frame` | The words of a page and what is made from them: the `<title>` and description a build writes (`pageHeadHtml`), the header and credit line as HTML (`pageHeaderHtml`, `pageCreditsHtml`) and `pageProblems`, a check of a built page. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/page-frame/element` | The `PageHeaderElement` and `PageCreditsElement` classes (need a browser). |
| `@johnmorrisdotca/kazoku-ui/page-frame/define` | Registers `<kazoku-page-header>`, `<kazoku-page-credits>` and `<kazoku-page-footer>` (each once, and only if the tag is free). |
| `@johnmorrisdotca/kazoku-ui/interface` | The tokens, the words, the icons and the rules of the interface parts: the control bar, scale switch, object card, layers panel, segmented switch, buttons, top bar and reading page. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/interface/element` | The interface parts' element classes (need a browser). |
| `@johnmorrisdotca/kazoku-ui/interface/define` | Registers the nine interface tags and puts the tokens on the page. |
| `@johnmorrisdotca/kazoku-ui/print` | Page sizes and margins, the header, info box and footer of a printable sheet, a poster tiled over pages with cut marks, kid and normal type, a QR code encoder (byte mode, level M, versions 1 to 20, no dependency) and the Print / save PDF helper. No element; imports on a server. |
| `@johnmorrisdotca/kazoku-ui/renderer` | The shared 3D renderer: one WebGL context for the focused view, shared assets, stills, drawing on demand, a pixel budget. three.js is an optional peer, loaded by your `import("three")`. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/clock` | The family's clock: a moment, a speed and running or paused (`createFamilyClock`), one that opens moving at the focused body's speed and waits for Play under reduced motion, the clock a view follows from outside (`createClockSlot`) and the clock in the address (`readClockAddress`, `clockAddress`). No DOM; imports on a server. |
| `@johnmorrisdotca/kazoku-ui/pan-zoom` | A flat pan and zoom for a chart or a map (`createPanZoomController`): a view `{ x, y, zoom }` moved by one-finger drag, two-finger pinch, the wheel about the pointer and the keys, with limits of your own. Draws nothing. |
| `@johnmorrisdotca/kazoku-ui/stack-layout` | Where the cards of a stack lie, from neat to messy (`stackLayout`): seeded, so the same seed lays the same stack, and a card put on top moves none of those under it. Draws nothing. |
| `@johnmorrisdotca/kazoku-ui/scene` | One scene, one camera and one clock from the layers of many packages (`composeScene`), on the renderer's one WebGL context: the SPX frame in float64 kilometres, a floating origin (`placeInFrame`), two depth slices (`planSlices`). three.js is the page's own. No DOM; imports on a server. |
| `@johnmorrisdotca/kazoku-ui/testing` | The gesture check (`checkGestures`: every gesture of the view controls, on any view) and the freeze checks for a 3D package's e2e: count contexts, GPU objects, draws and frames; the canvas size against the budget; and the browser lock (`withBrowserLock`, `acquireBrowserLock`, a Playwright `globalSetup`, `kazoku-browser-lock status`) so one headless browser runs at a time on a machine, with `kazoku-ci-image` for runs in CI's own Playwright image, several at once. No test framework named. |
| `@johnmorrisdotca/kazoku-ui/address-state` | Choices kept in the address: read, write and subscribe to URL parameters with `replaceState`. No element; imports on a server. |
| `@johnmorrisdotca/kazoku-ui/recent-searches` | History parsing, filtering, deduplication and labels. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/recent-searches/element` | The `RecentSearchesElement` class. |
| `@johnmorrisdotca/kazoku-ui/recent-searches/define` | Registers `<kazoku-recent-searches>` when the tag is free. |
| `@johnmorrisdotca/kazoku-ui/choice-buttons` | The options, how a key moves the choice, the labels and `choiceFromSelect`, which swaps a `<select>` for the buttons. Imports on a server. |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/element` | The `ChoiceButtonsElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/define` | Registers `<kazoku-choice-buttons>` when the tag is free. |

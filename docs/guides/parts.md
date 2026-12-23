---
title: Every part and subpath
section: explanation
order: 40
description: What each subpath has, and whether it can be imported on a server.
---

## The parts

Each part has its own subpath. Planned: picture-tile pickers, Help, GitHub and npm buttons, and the family's backgrounds.

| Subpath | What it is |
|---|---|
| `@johnmorrisdotca/kazoku-ui/view-controls` | The controller, the calculations, the address and the labels. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/view-controls/element` | The `ViewControlsElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/view-controls/define` | Registers `<kazoku-view-controls>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/theme-switch` | The theme choices, and how one is applied and stored. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/theme-switch/element` | The `ThemeSwitchElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/theme-switch/define` | Registers `<kazoku-theme-switch>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/language-picker` | The language codes, each language's own name, the choice of the first language, and how one is applied. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/language-picker/element` | The `LanguagePickerElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/language-picker/define` | Registers `<kazoku-language-picker>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/ruby` | Writes escaped HTML with furigana from a reading, or a split reading, that you supply. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/ruby/element` | The `RubyElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/ruby/define` | Registers `<kazoku-ruby>` if the tag is not already registered. |
| `@johnmorrisdotca/kazoku-ui/filter-bar` | Groups, choices, the address and labels of the filter bar. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/filter-bar/element` | The `FilterBarElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/filter-bar/define` | Registers `<kazoku-filter-bar>` if the tag is not already registered. |
| `@johnmorrisdotca/kazoku-ui/favourites` | The store, ids, merging, filtering and labels. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/favourites/element` | The `FavouriteButtonElement` and `FavouritesElement` classes (need a browser). |
| `@johnmorrisdotca/kazoku-ui/favourites/define` | Registers `<kazoku-favourite-button>` and `<kazoku-favourites>` if the tags are not already registered. |
| `@johnmorrisdotca/kazoku-ui/save-image` | The formats, the file name, the size and the functions that render and download a canvas, an SVG or an element as PNG or SVG. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/save-image/element` | The `SaveImageElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/save-image/define` | Registers `<kazoku-save-image>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/speed-buttons` | The steps, the text of a speed, the nearest step and the address key of the speed buttons. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/element` | The `SpeedButtonsElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/define` | Registers `<kazoku-speed-buttons>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/embed-panel` | The seven types of code and their text (`embedSnippet`), the sizes, the picker's search and the labels of the embed panel. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/embed-panel/element` | The `EmbedPanelElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/embed-panel/define` | Registers `<kazoku-embed-panel>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/detail-view` | The tabs, the keys, the subject's size and the labels of the full-screen detail view. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/detail-view/element` | The `DetailViewElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/detail-view/define` | Registers `<kazoku-detail-view>` (once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/page-frame` | The texts of a page and the HTML made from them: the `<title>` and description for a build (`pageHeadHtml`), the header and credit line as HTML (`pageHeaderHtml`, `pageCreditsHtml`) and `pageProblems`, a check of a built page. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/page-frame/element` | The `PageHeaderElement` and `PageCreditsElement` classes (need a browser). |
| `@johnmorrisdotca/kazoku-ui/page-frame/define` | Registers `<kazoku-page-header>`, `<kazoku-page-credits>` and `<kazoku-page-footer>` (each once, if the tag is not already registered). |
| `@johnmorrisdotca/kazoku-ui/interface` | The tokens, the labels, the icons and the rules of the interface parts: the control bar, scale switch, object card, layers panel, segmented switch, buttons, top bar and reading page. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/interface/element` | The interface parts' element classes (need a browser). |
| `@johnmorrisdotca/kazoku-ui/interface/define` | Registers the nine interface tags and adds the tokens to the page. |
| `@johnmorrisdotca/kazoku-ui/print` | Page sizes and margins, the header, info box and footer of a printable sheet, a poster split over several pages with cut marks, large type for children and normal type, a QR code encoder (byte mode, level M, versions 1 to 20, no dependency) and the Print / save PDF helper. No custom element. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/renderer` | The shared 3D renderer: one WebGL context for the focused view, shared assets, stills, drawing on demand, a pixel budget. three.js is an optional peer, loaded by your `import("three")`. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/clock` | The family's clock: a time, a speed, and running or paused (`createFamilyClock`). It can start running at the speed of the focused body, and waits for Play under reduced motion. `createClockSlot` lets a view follow an outside clock, and `readClockAddress` and `clockAddress` store the clock in the address. No DOM. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/pan-zoom` | A flat pan and zoom for a chart or a map (`createPanZoomController`): a view `{ x, y, zoom }` moved by one-finger drag, two-finger pinch, the wheel about the pointer and the keys, with your own limits. It does not draw. |
| `@johnmorrisdotca/kazoku-ui/stack-layout` | The positions of the cards in a stack, from neat to messy (`stackLayout`). The same seed gives the same stack, and a card added on top does not move the cards under it. It does not draw. |
| `@johnmorrisdotca/kazoku-ui/scene` | One scene, one camera and one clock from the layers of many packages (`composeScene`), on the renderer's one WebGL context: the SPX frame in float64 kilometres, a floating origin (`placeInFrame`), two depth slices (`planSlices`). three.js is the page's own. No DOM. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/testing` | The gesture check (`checkGestures`: every gesture of the view controls, on any view) and the freeze checks for a 3D package's e2e: count contexts, GPU objects, draws and frames; the canvas size against the budget; and the browser lock (`withBrowserLock`, `acquireBrowserLock`, a Playwright `globalSetup`, `kazoku-browser-lock status`) so one headless browser runs at a time on a machine, with `kazoku-ci-image` for runs in CI's own Playwright image, several at once. It does not depend on a test framework. |
| `@johnmorrisdotca/kazoku-ui/address-state` | Choices stored in the address: read, write and subscribe to URL parameters with `replaceState`. No custom element. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/recent-searches` | History parsing, filtering, deduplication and labels. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/recent-searches/element` | The `RecentSearchesElement` class. |
| `@johnmorrisdotca/kazoku-ui/recent-searches/define` | Registers `<kazoku-recent-searches>` if the tag is not already registered. |
| `@johnmorrisdotca/kazoku-ui/choice-buttons` | The options, the keyboard handling, the labels and `choiceFromSelect`, which replaces a `<select>` with the buttons. Can be imported on a server. |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/element` | The `ChoiceButtonsElement` class (needs a browser). |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/define` | Registers `<kazoku-choice-buttons>` if the tag is not already registered. |

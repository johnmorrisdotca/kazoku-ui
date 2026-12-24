---
title: The interface parts
section: how-to
order: 24
description: The family's interface parts (tokens, icon button, control bar, scale switch, object card, layers panel, segmented switch, buttons, top bar, footer and reading page), how to combine them, and the fonts they use.
---

Four packages draw a sky, a solar system, an Earth and a rocket. A reader moving between them should find the same controls every time: one control bar, one layers panel and one object card, in the same places, with the same English and Japanese text. These parts are those shared controls, and no package keeps its own copy of them.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/interface/define";
  import "@johnmorrisdotca/kazoku-ui/page-frame/define";
  import { createFamilyClock } from "@johnmorrisdotca/kazoku-ui/clock"; // any object with the same shape (BarClock) also works
  bar.clock = createFamilyClock();
  card.data = { kind: { en: "Planet · gas giant", ja: "惑星・ガス惑星" }, name: { en: "Jupiter", ja: "木星" }, stats: [/* each with a source */] };
</script>
<kazoku-top-bar brand="Hoshi Stars" home="index.html"></kazoku-top-bar>
<kazoku-scale-switch value="solar"></kazoku-scale-switch>
<kazoku-object-card id="card"></kazoku-object-card>
<kazoku-control-bar id="bar"></kazoku-control-bar>
<kazoku-page-footer href="credits.html"></kazoku-page-footer>
```

The page owns the view, the clock and the data. Each part reports what the user did with a `kazoku-*` event, and the page applies it. A part never draws the page's scene. In the demo, [interface.html](https://johnmorrisdotca.github.io/kazoku-ui/interface.html) shows all the parts over a view, [interface-parts.html](https://johnmorrisdotca.github.io/kazoku-ui/interface-parts.html) shows each one on its own, and [interface-page.html](https://johnmorrisdotca.github.io/kazoku-ui/interface-page.html) is a reading page.

## Entries

| Entry | Contents |
|---|---|
| `@johnmorrisdotca/kazoku-ui/interface` | The tokens, words, icons and all the pure functions (no DOM; it can be imported on a server or in a build). |
| `@johnmorrisdotca/kazoku-ui/interface/element` | The element classes and their tags (browser only). |
| `@johnmorrisdotca/kazoku-ui/interface/define` | Registers the nine tags, skipping any already registered, and adds the tokens to the page. |
| `@johnmorrisdotca/kazoku-ui/page-frame/define` | Also registers `<kazoku-page-footer>`, part 9, which extends the page frame. |

## The tokens

Dark is the default, and the parts are dark whatever the device's preference. There is no light theme for reading and printing yet, and the family's `data-theme` mechanism does not affect these parts. Every part reads its colours as `var(--kui-name, default)`, so a page that installs nothing still gets the design's colours, and a page that sets a property changes it.

| Token | Value | Used for |
|---|---|---|
| `--kui-space` | `#070A10` | behind a 3D or sky view |
| `--kui-page` | `#0B0E14` | behind a reading page |
| `--kui-panel` | `#121722` | bars, cards, panels and fields |
| `--kui-line` | `#232B3A` | 1 px borders, and the fill of an active control |
| `--kui-line-strong` | `#3A4860` | the border of an outlined button |
| `--kui-text` | `#E8ECF2` | main text and icons |
| `--kui-text-soft` | `#C9D2E0` | reading paragraphs |
| `--kui-text-quiet` | `#9AA6B8` | labels and inactive items |
| `--kui-sun` | `#F2B84B` | the single accent colour for actions (text on it is `--kui-on-sun`, `#141413`) |
| `--kui-sky` | `#8EC2FF` | links (`--kui-sky-hover`, `#B9D9FF`, on hover) |

`COLOURS`, `FONTS`, `RADII`, `SIZES` and `TOKEN_PROPERTIES` contain the tokens as data. `tokensCss()` writes them as a CSS rule, and `installTokens(document)` adds that rule to the page once as an adopted stylesheet (not an inline style, so a strict Content Security Policy allows it). Importing `interface/define` does this for you. `kui("panel")` returns `var(--kui-panel, #121722)` for your own styles. All text and icon colours have a contrast of at least 4.5:1 against their backgrounds: `READABLE_PAIRS` lists the pairs, `contrastRatio` measures one (using `luminance`) and `unreadablePairs()` returns the failing ones (none). The outlined button's border (`--kui-line-strong` on `--kui-panel`) is only 1.9:1, but the button is identified by its label, which passes.

Text is set in IBM Plex Sans, with IBM Plex Sans JP as the fallback for Japanese, and every number, date, time and unit is in IBM Plex Mono. The corner radius is 8 px for controls, 12 px for panels and cards, and 16 px for the top corners of a bottom sheet on a phone.

## Fonts

IBM Plex is licensed under the SIL Open Font License 1.1, which allows you to use, copy and serve it with software, provided the licence text accompanies the font files. The package does not include the fonts and never loads them from Google or any other site. Serve them from your own address: copy the files you need from the `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-sans-jp` and `@fontsource/ibm-plex-mono` packages (each includes the OFL text; copy it with them) and link their stylesheets. `scripts/fonts.mjs` in this repository does this for the demo, copying Plex Sans and Sans JP (400 and 600) and Plex Mono (400 and 500) to `fonts/`. A page that loads no font gets the system fonts listed after Plex in `FONTS`, and the parts still work.

## The parts

Each part is a custom element with a `data` or other plain property, real controls (`<button>`, `<a href>`, `<input>` with a `<label>`), an accessible name in English and Japanese, and a 44 px touch target. `placement` is `fixed` (to the screen, the default), `absolute` (to the nearest positioned ancestor) or `static` (in the document flow).

1. **Icon button, `<kazoku-icon-button>`** (`IconButtonElement`). 44 by 44 px with an 18 px icon (20 px on a phone), stroked 1.75 with round caps. It is transparent at rest and filled with `--kui-line` on hover and when on. Set `icon` to a built-in name (`ICON_NAMES`, drawn from `ICONS` or written with `iconSvg`; `isIconName` tests a name; `ICON_STROKE` is 1.75), or put your own `<svg>` inside. It always has an `aria-label`: your `label`, or else the icon's own word in the page's language. `pressed` and `expanded` are also announced to screen readers; `on` changes only the appearance.
2. **Control bar, `<kazoku-control-bar>`** (`ControlBarElement`). One floating panel with a fixed order: Slower, Play or Pause, Faster, the clock, Back to now, a divider, Your location, Layers, Look and Free flight (`CONTROL_ORDER`; the first five are `TIME_CONTROLS` and the last four `VIEW_CONTROLS`). Use `controls="play clock layers"` to show only what a view supports; `parseControls` keeps the fixed order. On a phone it is a full-width bar at the bottom, 116 px tall, with the clock on one line above a row of buttons.
   - **The clock** shows the moment in the device's time zone, with the zone named ("10 Nov 2026 · 21:14 MST", `zoneName`; `timezone="utc"` shows UTC, and addresses are always in UTC), and below it the speed in words (`formatMoment`, `speedWords`: "1 hour each second", "1秒で1時間"). It is a button that opens a date and time picker (`toInputValue`, `fromInputValue`).
   - It drives the family clock, set as the `clock` property: a `BarClock` (time, speed, `running`, `set`, `setSpeed`, `play`, `pause`, `onChange`), which a `FamilyClock` already satisfies. Slower and Faster move through `SPEED_LADDER` using `stepSpeed` and `canStep`.
   - The bar starts in the clock's state: running from now, or paused with Play available for users who prefer reduced motion. The bar itself starts nothing.
   - The Look button cycles through `LOOKS` (`parseLooks`, `nextLook`, `lookName`). Every press also fires `kazoku-control` with `{ action, value }`.
3. **Scale switch, `<kazoku-scale-switch>`** (`ScaleSwitchElement`). Surface, Moons, Solar system, Stars and Galaxy (`SCALE_STEPS`), always in that order; `steps="solar stars"` offers fewer (`parseScaleSteps`, `isScaleStep`, `scaleName`). On desktop it is a 148 px panel on the left with 44 px steps, the current one filled with a 2 px `sun` mark. On a phone it is a horizontally scrolling row of pills below the top bar, the current one with a `sun` border. Event: `kazoku-scalechange`.
4. **Object card, `<kazoku-object-card>`** (`ObjectCardElement`). One layout for a star, planet, moon, galaxy, black hole or rocket: the kind, the name with its Japanese name, a close button, a grid of figures (a label above a monospaced value), the line "Every number links to its source" and two buttons, the filled one first. Pass `ObjectCardData` as `data` (`CardStat`, `CardAction`, `SourceLink`, `Bilingual`; `say` picks a language).
   - Every number links to its source. `cardProblems(data)` reports a number without a source and a computed number with no value.
   - `formatValue` formats a number (`—` for none). Very large or small numbers are written as "1.898 × 10²⁷", never "1.898e27", with the exponent in a real `<sup>` (`scientificParts`, `superscript`). `hasValue` tests whether there is a value.
   - `refreshValues()` redraws computed values after the clock moves.
   - On a phone the card is a sheet that slides up from above the control bar, with a handle, three columns of figures and two buttons side by side. Event: `kazoku-cardclose`.
5. **Layers panel, `<kazoku-layers-panel>`** (`LayersPanelElement`). A 320 px panel above the control bar: the label "Layers" and real checkboxes in two columns, checked in `sun` (`LayerItem`). It also lists the data door's external sources, each with its credit and licence (`licenceText` spells out "non-commercial" and "share-alike"), so that a source can be switched off (`LayerSource`). Pass a view's `credits()` through `sourcesFromCredits(credits, enabled)`. The package's own data is not listed. The page must keep the list of sources, because a source that is switched off disappears from `credits()` but must stay listed so it can be switched on again. `DoorCredit` and `DoorSourceInfo` are the data door's types, reduced to what the panel reads. Event: `kazoku-layerchange` with `{ kind, id, checked }`.
6. **Segmented switch, `<kazoku-segmented-switch>`** (`SegmentedSwitchElement`). `kind="language"` offers EN and 日本語 (`LANGUAGE_SEGMENTS`) and sets `lang` on the page. `kind="culture"` offers Western, Japanese and Chinese (`cultureSegments`). Or set your own with `options="a:Label|b:Label"` (`parseSegments`, `Segment`). Each segment is a button with `aria-pressed`, 40 px tall on desktop and 44 px on a phone. Event: `kazoku-segmentchange`.
7. **Buttons, `<kazoku-button>`** (`ButtonElement`). Use one filled `sun` button per screen, for the main action; everything else is `variant="outlined"` (the default) or an icon. With `href` it is a real `<a href>`, otherwise a real `<button>`; 48 px tall on desktop and 44 px on a phone. `icon` adds a built-in icon before the text. A second filled button on one screen logs a console warning once (`filledButtonCount` counts them; mark each screen in a gallery with `data-screen`).
8. **Top bar, `<kazoku-top-bar>`** (`TopBarElement`). The brand, linking home, followed by a breadcrumb trail (`TrailItem`, `trailText`) or the site's sections (`SectionLink`). On the right are a search field (a search icon on a phone), the language switch and, on a phone, a menu button whose links go in the `menu` slot. It is 64 px tall on desktop and 56 px on a phone. A sky view's culture switch (`culture="western"`) is in the bar, never in a menu: beside the language switch on desktop and on a second line on a phone. "/" focuses the search field. While on the page, the bar publishes its height as `--kui-top-offset` on the document. Event: `kazoku-topbar`.
9. **Page footer, `<kazoku-page-footer>`** (`PageFooterElement`, `FOOTER_TAG`, `pageFooterHtml`, `PageFooterOptions`). The third part of the page frame. On a view, it is one unobtrusive line at the bottom left: "Positions computed for the time shown · Data and credits". With `variant="page"`, it is the reading page's footer: "Drawn with <package>", "Sources for every number on this page: data and credits", "How to cite", "Sheets to print" and a link home. Set its `sources` property to a view's `credits()` and it writes the credit line with each licence (`creditsText`).
10. **Reading page, `<kazoku-reading-page>`** (`ReadingPageElement`). An object's own page, at most 1,120 px wide: the picture beside the kind, name, a one-sentence summary and the buttons; "Right now" as three tiles; "The numbers" as a table of measure, value and comparison with its source; related objects as link tiles in groups; and the footer in the `footer` slot. On a phone it is one column, and the table keeps the measure and value. The data is `ReadingPageData` (`ReadingTile`, `ReadingRow`, `ReadingRelated`, `ReadingGroup`), and `readingProblems(data)` reports what is missing.

`TAGS` lists the nine tags and `TAG` is the control bar's. `defineBasics` and `defineInterface` register them, and `InterfacePart` is their shared base class. `WORDS`, `wordsFor` and `languageOf` provide the text in both languages (a page can override any of it with the `labels` property). `BarClockChange` is what a clock passes to its listeners. The element entry also exports each tag name (`ICON_BUTTON_TAG`, `CONTROL_BAR_TAG`, `SCALE_SWITCH_TAG`, `OBJECT_CARD_TAG`, `LAYERS_PANEL_TAG`, `SEGMENTED_SWITCH_TAG`, `BUTTON_TAG`, `TOP_BAR_TAG`, `READING_PAGE_TAG`) and each event name (`CONTROL_EVENT`, `SCALE_EVENT`, `CARD_CLOSE_EVENT`, `LAYER_EVENT`, `SEGMENT_EVENT`, `TOP_BAR_EVENT`).

## The clock

The control bar is designed for the family clock, `createFamilyClock` from `@johnmorrisdotca/kazoku-ui/clock` (see [the clock](clock.md)); any object with the `BarClock` shape works. The demo and tests use a small stand-in clock in `src/interface/clock-adapter.ts`, which is not exported. It counts elapsed time, keeps its speed while paused, sends "tick" at most four times a second (never while paused or in a hidden tab) and starts paused if the user prefers reduced motion.

## Checking a page

In a test, run `cardProblems` and `readingProblems` on each page's data and `unreadablePairs` on the tokens. Also check that each screen has one filled button, 44 px targets and real controls. `e2e/interface.demo.mjs` in this repository does this in a real browser at 390 px and at desktop width, in English and Japanese.

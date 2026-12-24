# Language picker

`<kazoku-language-picker>` offers the languages that the page lists, each in its own name (English, 日本語, Français). It writes the choice as `lang` on a target
(the page's `<html>` unless you name another), keeps it in the address and, if asked, in `localStorage`, and tells the page with an event. It translates nothing: your page
listens for the event and changes its own text.

The picker is one button, a globe and the current language code. It opens a list titled “Language” under the button, as the Menu does (a sheet from the bottom on a phone), with each language's own name and, where it differs, its English name in small text under it. `inline` shows a row of buttons instead, for the rare place that needs every language on show; keep it out of the header. See the [shared UX guidelines](ux-guidelines.md).

```html
<kazoku-language-picker languages="en ja zh-tw" address storage></kazoku-language-picker>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-languagechange", ({ detail }) => say(detail.lang));
</script>
```

## Attributes

| Attribute | |
|---|---|
| `inline` | A row of language buttons in place of the globe button and its list. |
| `compact` | The default, and accepted so that a page that sets it keeps working. Enter or Space opens the list, the Up and Down arrows, Home and End move in it, and Escape, Close or a press outside closes it. |
| `languages` | The codes, separated by spaces or commas: `en ja fr`. Valid ones, once each, in the order given. `en ja` by default. A code is lower case with dashes (`pt-br`); `ja_JP` and `EN` are read as `ja-jp` and `en`. |
| `value` | The language to start in. Setting it later applies it. |
| `target` | A CSS selector for the element that gets `lang`. The page's `<html>` by default. Found in the picker's own tree first, so it works inside a shadow root. Or set `element.target = someElement`. |
| `address` | Keep the choice in the address (`?lang=ja`). `address-key` renames the parameter. |
| `storage` | Also remember it in `localStorage`. A bare `storage` uses the key `kazoku-lang`; `storage="my-key"` names it. The switch still works in a browser that stores nothing. |
| `theme` | `light` or `dark`: its own look, otherwise the page's. |

**Which language it starts in**, strongest first: the address, the store, `value`, the reader's languages (`navigator.languages`: a browser asking for `ja-JP` gets `ja`), what the
target's `lang` says now, then the first code of `languages`. A tag matches the code it names, or its main language (`ja-JP` is `ja`). A code the page did not list is never chosen.

`element.value` reads and sets it. `element.languages` is the list, `element.names = { fr: "Français (Canada)" }` replaces a name, and `element.words = { group: "Choose a language" }` replaces the group label. The list keeps the English word “Language” in its title with any group label. Colours are custom properties `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`. The parts are `group` and `button`. The button that opens the list is `.opener` in the shadow root and is not a part.

Each name carries its own `lang`, so a screen reader says the native name in its own language and the English name in English. The names of the family's languages are in `OWN_NAMES`. For any other code the name comes from `Intl.DisplayNames` in that language. The English names come from `Intl.DisplayNames` in English.

## The event

`kazoku-languagechange` is dispatched on the element (it bubbles and crosses shadow roots). `event.detail`:

| Field | Meaning |
|---|---|
| `lang` | The language now chosen: one of the codes, lower case. |
| `previous` | The one before; `undefined` at `init`. |
| `reason` | `init` (once, a moment after it connects, with the start), `user` (a button), `set` (the `value` property or attribute, or the list no longer holding the language), or `external` (something else wrote the target's `lang`). |
| `target` | The element the choice is written on. |

When something else writes `lang` on the target, the picker follows, if the new value is one of its codes (`ja-JP` moves it to `ja`).

## Without the element

```js
import { startingLanguage, applyLanguage, languageName } from "@johnmorrisdotca/kazoku-ui/language-picker";

const lang = startingLanguage({ list: ["en", "ja"], search: location.search, storage: localStorage, preferred: navigator.languages });
applyLanguage(document.documentElement, lang);
languageName("ja"); // "日本語"
```

`parseLanguages(text)`, `matchLanguage(tag, list)`, `normaliseCode(text)`, `languageName(code, names?)` and the words import on a server.

## Content-Security-Policy

The styles are adopted as a constructable stylesheet (see [csp.md](csp.md)); `demo/csp.html` and `demo/csp-nonce.html` have a picker under a strict `style-src`.

## The demo and the tests

Buttons 44 px tall for a finger and 36 px with a mouse, light and dark (it follows the page's `data-theme`, so it is dark when the theme switch forces dark). `pnpm test:demo` tests it in Chromium and WebKit at a phone's width and a desk's
(`e2e/language-picker.demo.mjs`): the globe button and its list, the inline row, each name, `lang` on the page, the event for each reason, a reader whose browser asks for Japanese, the address, the store, a browser with no store,
another writer of `lang`, a changed list, a picker inside another element's shadow root. The demo's own page, view controls and theme switch follow it.

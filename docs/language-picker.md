# Language picker

`<kazoku-language-picker>` offers the languages your page lists, each under its own name (English, 日本語, Français). It sets `lang` on a target
(the page's `<html>` by default), stores the choice in the address and optionally in `localStorage`, and sends an event. It translates nothing: your page
listens for the event and updates its own text.

The picker is one button with a globe and the current language code. Like the Menu, it opens a list below the button (a bottom sheet on a phone), titled “Language”. Each entry shows the language's own name, with its English name in small text below if the two differ. `inline` shows a row of buttons instead, for the rare page that needs every language visible; do not use it in the header. See the [shared UX guidelines](https://github.com/johnmorrisdotca/.github/blob/main/UX-STANDARD.md).

```html
<kazoku-language-picker languages="en ja zh-tw" address storage></kazoku-language-picker>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-languagechange", ({ detail }) => say(detail.lang));
</script>
```

## Attributes

| Attribute | Meaning |
|---|---|
| `inline` | Show a row of language buttons instead of the globe button and its list. |
| `compact` | The default, so you do not need it. Enter or Space opens the list; Up, Down, Home and End move through it; Escape, Close or a press outside closes it. |
| `languages` | Language codes, separated by spaces or commas: `en ja fr`. The default is `en ja`. Invalid codes and duplicates are ignored, and the order is kept. Codes are normalized to lower case with hyphens (`pt-br`), so `ja_JP` is read as `ja-jp` and `EN` as `en`. |
| `value` | The language to start in. Setting it later applies it. |
| `target` | A CSS selector for the element that gets `lang`: the page's `<html>` by default. The picker searches its own tree first, so it works inside a shadow root. You can also set `element.target = someElement`. |
| `address` | Store the choice in the address (`?lang=ja`). `address-key` renames the parameter. |
| `storage` | Also store it in `localStorage`, under `kazoku-lang`, or under your own key with `storage="my-key"`. If the browser cannot store it, the picker still works. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

**The starting language** comes from the first of these: the address, the stored choice, `value`, the user's languages (`navigator.languages`: a browser asking for `ja-JP` gets `ja`), the
target's current `lang` and the first code in `languages`. A tag matches the same code or its main language (`ja-JP` matches `ja`). A code that is not in `languages` is never chosen.

`element.value` gets and sets the language, and `element.languages` is the list. `element.names = { fr: "Français (Canada)" }` replaces a name. `element.words = { group: "Choose a language" }` replaces the group label; the list's title always includes “Language” too. Style it with `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` and the parts `group` and `button`. The button that opens the list is `.opener` in the shadow root and is not a part.

Each name has its own `lang`, so a screen reader pronounces the native name in its language and the English name in English. `OWN_NAMES` has the names of the family's languages. Other codes get their names from `Intl.DisplayNames` in that language, and English names come from `Intl.DisplayNames` in English.

## The event

`kazoku-languagechange` is dispatched on the element (it bubbles and crosses shadow roots). `event.detail`:

| Field | Meaning |
|---|---|
| `lang` | The chosen language: one of the codes, in lower case. |
| `previous` | The previous language; `undefined` at `init`. |
| `reason` | `init` (once, just after it connects), `user` (a button), `set` (the `value` property or attribute, or the language was removed from the list) or `external` (other code changed the target's `lang`). |
| `target` | The element that has the choice. |

The picker also follows other changes to `lang` on the target, if the new value matches one of its codes (`ja-JP` selects `ja`).

## Without the element

```js
import { startingLanguage, applyLanguage, languageName } from "@johnmorrisdotca/kazoku-ui/language-picker";

const lang = startingLanguage({ list: ["en", "ja"], search: location.search, storage: localStorage, preferred: navigator.languages });
applyLanguage(document.documentElement, lang);
languageName("ja"); // "日本語"
```

`parseLanguages(text)`, `matchLanguage(tag, list)`, `normaliseCode(text)`, `languageName(code, names?)` and the labels can be imported on a server.

## Content-Security-Policy

The styles are a constructable stylesheet (see [csp.md](csp.md)). `demo/csp.html` and `demo/csp-nonce.html` show a picker under a strict `style-src`.

## The demo and the tests

Buttons are 44 px tall for touch and 36 px with a mouse. The picker follows the page's `data-theme`, so it is dark when the theme switch forces dark. `pnpm test:demo` tests it in Chromium and WebKit at phone and desktop widths
(`e2e/language-picker.demo.mjs`): the globe button and its list, the inline row, each name, `lang` on the page, the event for each reason, a browser that asks for Japanese, the address, storage, a browser without storage,
other code changing `lang`, a changed list and a picker inside another element's shadow root. The demo's own page, view controls and theme switch follow it.

---
title: Language picker
section: how-to
order: 6
description: A globe button that shows the current language code and opens a list of languages. It sets lang on the page, stores the choice in the address and localStorage, and sends an event.
---

`<kazoku-language-picker>` is one button with a globe and the current language code. Put it in the header, so that visitors can find it whatever language the page is in. The button opens a short list. Each row shows the language's own name, and its English name beside it if the two differ. The chosen one has a tick. `inline` shows a row of buttons instead.

![The language picker and the theme switch in the demo's header](../images/switches-light.webp)

The picker sets `lang` on a target (the page's `<html>` by default) and sends an event. It can also store the choice in the address and in `localStorage`. Your page listens for the event and updates its own text.

## Use it

```html
<kazoku-language-picker languages="en ja zh-tw" address storage></kazoku-language-picker>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-languagechange", ({ detail }) => console.log(detail.lang));
</script>
```

## Attributes

| Attribute | Meaning |
|---|---|
| `inline` | Show a row of language buttons instead of one button that opens a list. |
| `compact` | The default, so you do not need it. Enter or Space opens the list; Up, Down, Home and End move through it; Escape or a press outside closes it. |
| `languages` | Language codes, separated by spaces or commas: `en ja fr`. The default is `en ja`. Invalid codes and duplicates are ignored, and the order is kept. Codes are normalized to lower case with hyphens (`pt-br`), so `ja_JP` is read as `ja-jp` and `EN` as `en`. |
| `value` | The language to start in. Setting it later applies it. |
| `target` | A CSS selector for the element that gets `lang`: the page's `<html>` by default. The picker searches its own tree first. You can also set `element.target = someElement`. |
| `address` | Store the choice in the address (`?lang=ja`). `address-key` renames the parameter. |
| `storage` | Also store it in `localStorage`. Without a value, the key is `kazoku-lang`; `storage="my-key"` sets another key. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

**The starting language** comes from the first of these: the address, the stored choice, `value`, the user's languages (`navigator.languages`), the target's current `lang` and the first code in `languages`. A tag matches the same code or its main language (`ja-JP` matches `ja`). A code that is not in `languages` is never chosen.

`element.value` gets and sets the language, and `element.languages` is the list. `element.names = { fr: "Français (Canada)" }` replaces a name. `element.words = { group: "Choose a language" }` replaces the group label; screen readers hear both “Language” and this label as the list's name. Each name has its own `lang`, so that screen readers pronounce it correctly.

## The event

`kazoku-languagechange` is dispatched on the element and bubbles across shadow roots. `event.detail`:

| Field | Meaning |
|---|---|
| `lang` | The chosen language: one of the codes, in lower case. |
| `previous` | The previous language; `undefined` at `init`. |
| `reason` | `init` (a moment after it connects), `user` (a button), `set` (the `value` property or attribute, or the language was removed from the list), or `external` (other code changed the target's `lang`). |
| `target` | The element that has the choice. |

If other code changes `lang` on the target to one of the picker's codes, the picker changes too.

## Without the element

```js
import { DEFAULT_LANGUAGES, LANGUAGE_ADDRESS_KEY, LANGUAGE_ATTRIBUTE, LANGUAGE_STORAGE_KEY, OWN_NAMES, languageName, matchLanguage, normaliseCode, parseLanguages, startingLanguage } from "@johnmorrisdotca/kazoku-ui/language-picker";

console.log(DEFAULT_LANGUAGES.join(" "), LANGUAGE_ADDRESS_KEY, LANGUAGE_ATTRIBUTE, LANGUAGE_STORAGE_KEY);
console.log(parseLanguages("en ja pt_BR").join(" "), normaliseCode("ja_JP"), normaliseCode("not a code"));
console.log(languageName("ja"), languageName("fr"), languageName("en", { en: "English (CA)" }));
console.log(matchLanguage("ja-JP", ["en", "ja"]), matchLanguage("fr", ["en", "ja"]));
console.log(startingLanguage({ list: ["en", "ja"], search: "?lang=ja" }));
console.log(startingLanguage({ list: ["en", "ja"], preferred: ["ja-JP"] }), Object.keys(OWN_NAMES).includes("ja"));
// en ja lang lang kazoku-lang
// en ja pt-br ja-jp undefined
// 日本語 Français English (CA)
// ja undefined
// ja
// ja true
```

- `startingLanguage({ list, search, storage, value, preferred, current })` returns the first language, in the order above.
- `applyLanguage(target, lang)` sets `lang` on a target.
- `languageName(code, names?)` returns a language's own name: from `names`, the family's table (`OWN_NAMES`), `Intl.DisplayNames` in that language, or the code itself.
- `parseLanguages`, `matchLanguage` and `normaliseCode` parse the codes. All of these can be imported on a server. `TAG` and `EVENT` are the names of the tag and the event; `WORDS` and `wordsFor` have the labels.

## Translating the page

The picker does not translate anything: your page changes its own text, from its own strings. Other parts, such as the view controls and the save-image buttons, follow the nearest `lang` above them, so they change when the picker sets it. You can also set `lang` on each part.

## At a glance

`<kazoku-language-picker languages="en ja">` is one button with a globe and the current code. It opens a list of the page's languages, each under its own name, with the English name beside it if the two differ. `inline` shows a row of buttons instead. It sets `lang` on the page's `<html>` (or a `target`), stores the choice in the address (`address`, `?lang=ja`) and optionally in `localStorage` (`storage`), and sends `kazoku-languagechange` with `{ lang, previous, reason, target }`. The starting language comes from the address, the stored choice, `value`, the browser's languages or the first code, in that order. Your page translates its own text.

```html
<kazoku-language-picker languages="en ja" address storage></kazoku-language-picker>
<script type="module">import "@johnmorrisdotca/kazoku-ui/language-picker/define";</script>
```

For more, see [docs/language-picker.md](../language-picker.md). The demo has a picker in its header.

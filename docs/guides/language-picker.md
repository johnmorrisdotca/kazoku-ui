---
title: Language picker
section: how-to
order: 6
description: A globe button with the current language code that opens the language list, sets lang on the page, stores the choice in the address and in localStorage, and sends an event.
---

`<kazoku-language-picker>` is one button with a globe and the current language code. Put it in the header, so that visitors can find it in any language. It opens a list with “Language” in its title and each language's own name, with the English name under it if the two differ. `inline` shows a row of buttons instead.

![The language picker and the theme switch in the demo's header](../images/switches-light.webp)

The picker sets the choice as `lang` on a target (the page's `<html>` by default) and sends an event. It can store the choice in the address and in `localStorage`. The page listens to the event and updates its own text.

## Use it

```html
<kazoku-language-picker languages="en ja zh-tw" address storage></kazoku-language-picker>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-languagechange", ({ detail }) => console.log(detail.lang));
</script>
```

## Attributes

| Attribute | |
|---|---|
| `inline` | A row of language buttons instead of the button that opens the list. |
| `compact` | The default. The attribute is still accepted, for pages that set it. Enter or Space opens the list, Up, Down, Home and End move in it, and Escape, Close or a press outside closes it. |
| `languages` | The codes, separated by spaces or commas: `en ja fr`. Invalid codes and duplicates are ignored, and the order stays the same. `en ja` by default. A code is lower case with dashes (`pt-br`); `ja_JP` and `EN` are read as `ja-jp` and `en`. |
| `value` | The language to start in. Setting it later applies it. |
| `target` | A CSS selector for the element that gets `lang`. The page's `<html>` by default. Found in the picker's own tree first. Or set `element.target = someElement`. |
| `address` | Store the choice in the address (`?lang=ja`). `address-key` renames the parameter. |
| `storage` | Also store it in `localStorage`. Without a value, the key is `kazoku-lang`; `storage="my-key"` sets another key. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

**The first language** is the first of these: the address, the stored choice, `value`, the user's languages (`navigator.languages`), the target's current `lang`, and the first code of `languages`. A language tag matches the same code or its main language (`ja-JP` matches `ja`). A code that is not in `languages` is never chosen.

`element.value` gets and sets the language. `element.languages` is the list, `element.names = { fr: "Français (Canada)" }` replaces a name, and `element.words = { group: "Choose a language" }` replaces the group label. The title of the list has “Language” as well as the group label. Each name has its own `lang` for pronunciation.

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

The picker does not translate anything. Your page changes its own text, from its own table. The other parts, such as the view controls and the save-image buttons, use the nearest `lang` above them, which the picker sets. You can also set `lang` on each part.

## At a glance

`<kazoku-language-picker languages="en ja">` is one button with a globe and the current code. It opens a list of the page's languages, each with its own name, and the English name under it if the two differ. `inline` shows a row of buttons instead. It sets `lang` on the page's `<html>` (or a `target`), stores the choice in the address (`address`, `?lang=ja`) and optionally in `localStorage` (`storage`), and sends `kazoku-languagechange` with `{ lang, previous, reason, target }`. The first language comes from the address, the stored choice, `value`, the browser's languages or the first code, in that order. The page translates its own text.

```html
<kazoku-language-picker languages="en ja" address storage></kazoku-language-picker>
<script type="module">import "@johnmorrisdotca/kazoku-ui/language-picker/define";</script>
```

See [docs/language-picker.md](../language-picker.md). The globe in the demo's header is an example.

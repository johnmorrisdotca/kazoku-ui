---
title: Accessibility and labels
section: explanation
order: 11
description: The rules every part follows for keyboards, touch, screen readers, reduced motion and colour, and the English and Japanese labels you can replace.
---

The rules are in the repository's contributing guide, and each has a test or a demo check. Every part follows them.

## What every part does

- **Controls on the view or directly beside it.** They are visible without scrolling, and changing a control does not stop or reset the turn.
- **44 px touch targets** (36 px with a mouse) and no browser-default controls. On a phone the bar is compact: it shows the icons, and screen readers read the labels.
- **Keyboard.** The theme switch and the language picker are radio groups: one tab stop, and the arrow keys change the choice. In the view, the arrows turn and tilt it, Shift and Left or Right to roll, `+` and `-` to zoom, and `0` or Home for Front and Fit, once it has focus (give it a `tabindex`). The zoom slider has its own keys: Page Up and Page Down move from mark to mark.
- **Reduced motion.** With reduced motion there is no automatic turn, and Centre is not animated.
- **Screen readers.** The zoom is announced politely when it stops changing ("Zoom level 2.4×"), not on load and not for every step of a pinch. Each language button has its own `lang`, so a screen reader reads `日本語` in Japanese. The save buttons have a status line (Saved, Could not save).
- **Light and dark.** Every part follows the page's `data-theme`, or the device's setting if there is none. `theme="light"` or `theme="dark"` on one element changes that element only.
- **No marks.** The package has no brand, league, federation or sponsor marks.

## Labels in English and Japanese

`lang="ja"` (on the element or on a parent) selects Japanese, and `lang="fr"` or any `fr-*` tag selects Canadian French; any other value is English. A unit test checks that every key is in all three languages. Each part has its own table, `WORDS`, and `wordsFor(language, over?)` returns it with your own labels, if any, in place of the originals.

```js
import { WORDS as viewWords, languageOf, wordsFor } from "@johnmorrisdotca/kazoku-ui/view-controls";
import { WORDS as themeWords, wordsFor as themeWordsFor } from "@johnmorrisdotca/kazoku-ui/theme-switch";
import { WORDS as languageWords, wordsFor as languageWordsFor } from "@johnmorrisdotca/kazoku-ui/language-picker";
import { WORDS as saveWords, wordsFor as saveWordsFor } from "@johnmorrisdotca/kazoku-ui/save-image";

console.log(languageOf("ja-JP"), languageOf("en-CA"), languageOf("fr"));
console.log(Object.keys(viewWords.en).length === Object.keys(viewWords.ja).length);
console.log(wordsFor("en").front, wordsFor("en", { front: "Home" }).front, wordsFor("ja").front);
console.log(themeWordsFor("en").auto, themeWordsFor("en", { auto: "System" }).auto);
console.log(languageWordsFor("en").group.length > 0, saveWordsFor("en").png);
console.log(Object.keys(themeWords.en).join(" "), "|", Object.keys(languageWords.en).join(" "), "|", Object.keys(saveWords.en).join(" "));
// ja en fr
// true
// Front Home 正面
// Auto System
// true Save PNG
// group light dark auto | group | group png svg saved failed
```

To replace labels on one element, assign `element.words = { front: "Home" }`. The view controls have 23 keys, among them `group`, `angle`, `tilt`, `autoTurn`, `front`, `zoom`, `zoomOut`, `zoomIn`, `fit`, `centre`, `pan`, `zoomLevel`, `zoomReset`, `more`, `speed`, `slow`, `medium` and `fast`. The theme switch has `group`, `light`, `dark` and `auto`; the language picker has one label for its group, because the names of the languages are not translated: each is written in its own language. The save buttons have `group`, `png`, `svg`, `saved` and `failed`. The full tables, with the reading and the meaning of each Japanese word, are in the repository's [labels page](../labels.md), the one page that shows both languages.

## Review of the Japanese

The Japanese labels are written for this interface, and a native speaker has not yet checked them. If your users are Japanese, read the labels in context first. You can replace any of them with `words`, without changing the others.

## The drag rule

In every turnable view the surface under the pointer moves with the pointer, the arrow keys move it the same way, and Auto-turn turns the object in its real direction. On a globe, `grab-radius` keeps the touched point under the pointer during a drag. The rule, the option and the shared browser check are in the repository's [drag rule](../drag-rule.md).

## Related

[View controls](view-controls.md) for every attribute, [Frameworks and CSP](frameworks-and-csp.md) for strict policies.

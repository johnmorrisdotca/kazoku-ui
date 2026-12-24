---
title: Accessibility and labels
section: explanation
order: 11
description: The rules every part follows for keyboard, touch, screen readers, reduced motion and colour, and the English and Japanese labels, which you can replace.
---

These rules come from the repository's contributing guide, and each is checked by a test or a demo check. Every part follows them.

## What every part does

- **Controls are on the view or directly beside it.** They are visible without scrolling, and changing a control does not stop or reset the turn.
- **Touch targets are 44 px** (36 px with a mouse), and there are no browser-default controls. On a phone the bar is compact: it shows icons, and screen readers read the labels.
- **Keyboard.** The theme switch and language picker are radio groups: one tab stop, and the arrow keys change the choice. When the view has focus (give it a `tabindex`), the arrow keys rotate and tilt, Shift with Left or Right rolls, `+` and `-` zoom, and `0` or Home returns to Front and Fit. The zoom slider has its own keys: Page Up and Page Down move from mark to mark.
- **Reduced motion.** There is no automatic turning, and Centre is not animated.
- **Screen readers.** The zoom level is announced politely once it stops changing ("Zoom level 2.4×"), not on load or at every step of a pinch. Each language button has its own `lang`, so a screen reader reads `日本語` in Japanese. The save buttons have a status line (Saved, Could not save).
- **Light and dark.** Every part except the [interface parts](interface.md), which are always dark, follows the page's `data-theme`, or the device's setting if there is none. `theme="light"` or `theme="dark"` on an element changes only that element.
- **No marks.** The package contains no brand, league, federation or sponsor marks.

## Labels in English and Japanese

`lang="ja"` (on the element or an ancestor) selects Japanese, `lang="fr"` or any `fr-*` tag selects Canadian French, and any other value selects English. A unit test checks that every key exists in all three languages. Each part has its own table, `WORDS`, and `wordsFor(language, over?)` returns it with any labels you supply replacing the originals.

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

To replace labels on one element, assign `element.words = { front: "Home" }`. The view controls have 37 keys, including `group`, `angle`, `tilt`, `autoTurn`, `front`, `zoom`, `zoomOut`, `zoomIn`, `fit`, `centre`, `pan`, `zoomLevel`, `zoomReset`, `more`, `speed`, `slow`, `medium` and `fast`. The theme switch has `group`, `light`, `dark` and `auto`. The language picker has one label, for its group, because language names are not translated: each is written in its own language. The save buttons have `group`, `png`, `svg`, `saved` and `failed`. The full tables, with the reading and meaning of each Japanese label, are on the repository's [labels page](../labels.md), the one page that shows both languages.

## Japanese review

The Japanese labels were written for this interface and have not yet been checked by a native speaker. If your users are Japanese, check the labels in context first. You can replace any of them with `words` without affecting the others.

## The drag rule

In every rotatable view, the surface under the pointer moves with the pointer, the arrow keys move it the same way, and Auto-turn rotates the object in its real direction. On a globe, `grab-radius` keeps the touched point under the pointer during a drag. The rule, the option and the shared browser test are described in the repository's [drag rule](../drag-rule.md).

## Related

See [View controls](view-controls.md) for every attribute and [Frameworks and CSP](frameworks-and-csp.md) for strict policies.

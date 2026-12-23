---
title: Choice buttons
section: how-to
order: 33
description: One group of buttons in place of a drop-down, every option on screen at once with an optional small picture, kept in an attribute and the address; a 2D or 3D view choice is always buttons, never a select.
---

A choice of two or three, such as a view that is 2D or 3D, is buttons, never a select: the reader sees every option at once and picks one with a single press, and a select hides them behind a second tap. `<kazoku-choice-buttons>` is that group of buttons for the whole family. It moves nothing itself; the page applies the value it is told.

## Use it

A 2D or 3D view choice that keeps `?view=` in the address (the start, 2D, leaves the address plain, and a reload comes back to the choice):

```html
<kazoku-choice-buttons name="view" label="View" address layout="tiles">
  <option value="2d" data-label-ja="2D">2D</option>
  <option value="3d" data-label-ja="3D">3D</option>
</kazoku-choice-buttons>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/choice-buttons/define";
  document.querySelector("kazoku-choice-buttons").addEventListener("kazoku-choicechange", ({ detail }) => {
    console.log(detail.value, detail.reason);
  });
</script>
```

The group is one radio group: `role="radiogroup"` named by `label`, each button `role="radio"` with `aria-checked`. It has one tab stop (the chosen button); the arrow keys move the choice and the focus together, going round at the ends, and Home and End go to the first and last. Every button is at least 44 px tall for a finger and 36 px with a mouse, the group spans the width of its box, and a row that does not fit wraps onto more rows, so a phone never scrolls sideways.

## Options

The options are the child `<option>` elements: `value` is what the page hears and the address keeps, the text is the English label and `data-label-ja` is the Japanese one (the English is used where there is none). Setting `element.options` replaces them: `[{ value, label, labelJa?, icon? }]`; `null` brings the children back. The choice stays if it is still an option, else it is the first.

A small picture goes over or beside each label. It is decorative (`aria-hidden`), so the label is what a screen reader says. Pictures are SVG markup the page owns, given as `icon` on an option or by value in `element.icons`:

```js no-run
const view = document.querySelector("kazoku-choice-buttons");
view.icons = {
  "2d": '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  "3d": '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};
```

The markup is parsed as an SVG fragment and its nodes are imported (never `innerHTML`); scripts, `foreignObject`, event handlers and `javascript:` links are left out, and text that is not an SVG draws nothing. Even so, the page owns the markup: give it only SVG you wrote, never text a reader typed. Draw with `currentColor` so a picture follows light and dark; the root `svg` is filled with `currentColor` by default, so use `fill="none"` on shapes you want as outlines, and presentation attributes rather than a `style` attribute under a strict Content-Security-Policy.

## Attributes

| Attribute | |
|---|---|
| `value` | The option that is on. It is the start, and it follows the reader's choice, so the attribute is always true. A value that is not an option is ignored; with none, the first option is on. |
| `label` | The group's name, shown above the buttons and said by a screen reader. "Choice" (選択 in Japanese) by default. `no-label` hides it from the eye and not from a screen reader. |
| `layout` | `row` (the default) puts a picture beside its label; `tiles` stacks it over the label. |
| `address`, `address-key` | Keep the choice in the page's address under the key `address-key` names, else the element's `name`, else `choice`. The start is left off, and other parameters are kept. |
| `lang`, `theme` | `en` or `ja` (otherwise the page's `lang`); `light` or `dark` (otherwise the page's). |

`element.value` reads and sets the choice; `element.options`, `element.icons` and `element.words` (your own labels over the language's, `{ group }`) are set from script. The colours are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, the corner is `--kui-radius-control` (8px), and the parts are `label`, `group`, `button`, `icon` and `text`. Reduced motion is respected: nothing animates under it.

## The event

`kazoku-choicechange` (bubbles, crosses shadow roots) has `detail.value` and `detail.reason`: `init` once when it comes up, `user` for a press or a key, `set` for the property, the attribute or options that no longer hold the choice.

## Replacing a select

`choiceFromSelect(select, options?)` puts the buttons where a `<select>` is and returns the element. Each `<option>` becomes a button; an option with no value (a "Choose…" placeholder), or a disabled or hidden one, is left out. The select stays in the page, hidden, so a form still sends it and the page's own code still reads it, and it is kept the same as the buttons: it gets `input` and `change` events when the reader chooses. Set `element.value`, or dispatch `change` on the select, to move the buttons from script. The options are `icons`, `layout`, `address` (`true` for the select's `name`, or the key), `label` and `lang`; the name defaults to the select's `aria-label`, else its `<label>`, which stays on screen. Import the `define` file first; the function throws if the tag is not registered.

```js no-run
import "@johnmorrisdotca/kazoku-ui/choice-buttons/define";
import { choiceFromSelect } from "@johnmorrisdotca/kazoku-ui/choice-buttons";

const buttons = choiceFromSelect(document.querySelector("#era"), { address: true, layout: "row" });
buttons.addEventListener("kazoku-choicechange", ({ detail }) => console.log(detail.value));
```

## The parts

| Import | What it is |
| --- | --- |
| `choice-buttons/define` | Runs `defineChoiceButtons()`, which registers `<kazoku-choice-buttons>` only when the name is free. |
| `choice-buttons/element` | The class `ChoiceButtonsElement`, to register it yourself. |
| `choice-buttons` | `choiceFromSelect`, and the pure side with no DOM at import: `parseOptions` (the options of a list), `pickValue` and `startValue` (a value that is an option, and the start), `moveChoice` (what a key does), `labelOf` (a label in a language), `parseLayout` and `LAYOUTS`, the names (`CHOICE_ADDRESS_KEY` is `choice`, `TAG`, `EVENT`) and the labels (`WORDS`, `wordsFor`, `languageOf`). |

```js
import { moveChoice, parseOptions, startValue } from "@johnmorrisdotca/kazoku-ui/choice-buttons";

const view = parseOptions([{ value: "2d", label: "2D" }, { value: "3d", label: "3D" }]);
console.log(startValue("3d", view), moveChoice("ArrowRight", ["2d", "3d"], "3d"), moveChoice("End", ["2d", "3d"], "2d"));
// 3d 2d 3d
```

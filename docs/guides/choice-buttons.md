---
title: Choice buttons
section: how-to
order: 33
description: A group of buttons in place of a drop-down, with every option visible, optional small pictures, and the choice stored in an attribute and the address. Use buttons rather than a select for a 2D or 3D choice.
---

For a choice between two or three options, such as a 2D or 3D view, use buttons rather than a select: all the options are visible, and one press chooses. `<kazoku-choice-buttons>` is the family's button group for this. The page applies the chosen value.

## Use it

A 2D or 3D choice stored in the address as `?view=`. The default, 2D, is not stored, and a reload restores the choice:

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

The group is a radio group: `role="radiogroup"`, named by `label`, with each button `role="radio"` with `aria-checked`. It has one tab stop, the chosen button. The arrow keys move the choice and focus together and wrap around, and Home and End go to the first and last options. Every button is at least 44 px tall on touch screens and 36 px with a mouse. The group fills the width of its container and wraps onto more rows if needed, so a phone does not scroll sideways.

## Options

The options are the child `<option>` elements: `value` is used in the event and address, the text is the English label and `data-label-ja` the Japanese label (default: the English one). Setting `element.options` to `[{ value, label, labelJa?, icon? }]` replaces them; `null` restores the child elements. If the current choice is no longer among the options, the first option is chosen.

Each label can have a small picture above or beside it. The picture is decorative (`aria-hidden`), and screen readers read the label. A picture is your own SVG markup, set as `icon` on an option or by value in `element.icons`:

```js no-run
const view = document.querySelector("kazoku-choice-buttons");
view.icons = {
  "2d": '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  "3d": '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};
```

The markup is parsed as an SVG fragment and its nodes are imported (never with `innerHTML`). Scripts, `foreignObject`, event handlers and `javascript:` links are removed, and text that is not SVG is ignored. Even so, only use SVG you wrote, never user input. Draw with `currentColor`, so that the picture works in light and dark. The root `svg` is filled with `currentColor` by default, so use `fill="none"` for outlines. Under a strict Content Security Policy, use presentation attributes rather than a `style` attribute.

## Attributes

| Attribute | Meaning |
|---|---|
| `value` | The chosen option. The attribute changes as the user chooses. A value that is not an option is ignored. Without a value, the first option is chosen. The initial value is the default. |
| `label` | The group's label, shown above the buttons and read by screen readers. Default: "Choice" (選択 in Japanese). `no-label` hides it visually only. |
| `layout` | `row` (the default) puts a picture beside its label; `tiles` puts it above. |
| `address`, `address-key` | Stores the choice in the page address, under `address-key`, else the element's `name`, else `choice`. The default value is not stored, and other parameters are kept. |
| `lang`, `theme` | `en`, `ja` or `fr` (default: the page's `lang`); `light` or `dark` (default: the page's). |

`element.value` gets and sets the choice. Set `element.options`, `element.icons` and `element.words` (your own labels, `{ group }`) from script. The colours are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, the corner radius is `--kui-radius-control` (8px), and the shadow parts are `label`, `group`, `button`, `icon` and `text`. Nothing is animated for users who prefer reduced motion.

## The event

`kazoku-choicechange` (bubbles, crosses shadow roots) has `detail.value` and `detail.reason`: `init` once at the start, `user` for a press or key, and `set` for a change through the property or attribute, or new options that do not include the current choice.

## Replacing a select

`choiceFromSelect(select, options?)` shows the buttons in place of a `<select>` and returns the element. Each `<option>` becomes a button, except options without a value (a "Choose…" placeholder) and disabled or hidden ones. The select stays in the page, hidden, so that forms and your code keep working. It always has the same value as the buttons and receives `input` and `change` events when the user chooses. To change the buttons from script, set `element.value` or dispatch `change` on the select. The options are `icons`, `layout`, `address` (`true` to use the select's `name`, or the key), `label` and `lang`. The default label is the select's `aria-label` or its `<label>`, which stays visible. Import the `define` file first; the function throws if the tag is not registered.

```js no-run
import "@johnmorrisdotca/kazoku-ui/choice-buttons/define";
import { choiceFromSelect } from "@johnmorrisdotca/kazoku-ui/choice-buttons";

const buttons = choiceFromSelect(document.querySelector("#era"), { address: true, layout: "row" });
buttons.addEventListener("kazoku-choicechange", ({ detail }) => console.log(detail.value));
```

## Imports

| Import | Contents |
| --- | --- |
| `choice-buttons/define` | Runs `defineChoiceButtons()`, which registers `<kazoku-choice-buttons>` if the tag is not already registered. |
| `choice-buttons/element` | The `ChoiceButtonsElement` class, to register yourself. |
| `choice-buttons` | `choiceFromSelect` and the functions without DOM code: `parseOptions` (the options of a list), `pickValue` and `startValue` (a value that is one of the options, and the default), `moveChoice` (the choice after a key press), `labelOf` (a label in a language), `parseLayout` and `LAYOUTS`, the names (`CHOICE_ADDRESS_KEY` is `choice`, `TAG`, `EVENT`) and the labels (`WORDS`, `wordsFor`, `languageOf`). |

```js
import { moveChoice, parseOptions, startValue } from "@johnmorrisdotca/kazoku-ui/choice-buttons";

const view = parseOptions([{ value: "2d", label: "2D" }, { value: "3d", label: "3D" }]);
console.log(startValue("3d", view), moveChoice("ArrowRight", ["2d", "3d"], "3d"), moveChoice("End", ["2d", "3d"], "2d"));
// 3d 2d 3d
```

---
title: Filter bar
section: how-to
order: 33
description: "Filters for a list: a chip per filter on desktop and a Filters button with a bottom sheet on phones, with choices stored in the address. English and Japanese."
---

`<kazoku-filter-bar>` is a row of filters above a list. Your page defines the groups, listens for `kazoku-filterchange` and filters the list itself.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/filter-bar/define";
</script>

<kazoku-filter-bar id="bar" address></kazoku-filter-bar>

<script type="module">
  const bar = document.getElementById("bar");
  const showMatches = (chosen) => document.querySelectorAll("li").length; // your page redraws its list and returns the number of matches
  bar.groups = [
    { id: "month", label: "Month", labelJa: "月", multiple: true, options: [{ value: "jan", label: "Jan", labelJa: "1月" }, { value: "feb", label: "Feb", labelJa: "2月" }] },
    { id: "kind", label: "Kind", labelJa: "種類", options: [{ value: "animal", label: "Animal", labelJa: "動物" }, { value: "person", label: "Person", labelJa: "人" }] },
  ];
  bar.addEventListener("kazoku-filterchange", (event) => {
    const { value } = event.detail; // { month: ["jan"], kind: [] }
    bar.resultCount = showMatches(value); // the number on the phone's "Show N" button
  });
</script>
```

## On desktop

Each filter is a small chip showing its choice: `Month: any`, `Month: Jan`, `Month: 2 chosen`. A chip opens a menu with check marks, following the menu button pattern:

| Key | What it does |
| --- | --- |
| Arrow Down, Arrow Up on the chip | Opens the menu at the first or last choice. |
| Arrow keys, Home, End in the menu | Move between choices. |
| Space, Enter on a choice | Selects or clears it. The menu stays open, so you can select several. |
| Escape | Closes the menu and returns focus to the chip. |
| Tab, or a click outside | Closes the menu. |

A menu that would extend past the right edge of the page opens to the left of its chip. A group with more than six options shows its menu as a grid. Chips are 44 px tall on touch screens and 36 px with a mouse.

## On phones

At 700 px wide or less, a single Filters button replaces the chips. Its badge shows the number of active filters, and it opens a bottom sheet with each filter as a row of toggle buttons. The sheet is a modal `role="dialog"` that traps focus and returns it to the button when closed. At the bottom of the sheet are Clear all, Close and a Show N button, where N is the page's `resultCount`. Escape, Close, Show N and a tap on the backdrop close the sheet. The chips and sheet offer the same choices.

## Groups and the value

A group is `{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }`.

- `chipLabel` and `chipLabelJa` give a shorter name for the chip when the full one is too wide (`Best month` on the sheet, `Month` on the chip). The sheet and menu show `label`, and so does the chip if there is no `chipLabel`.
- A group allows one choice unless `multiple` is true. Selecting the chosen option of a single-choice group again clears it.
- An option's `value` is used in the event and address, so it must not contain a comma.
- A group without a Japanese name shows its English name.

`value` is an object with the chosen values of each group, such as `{ month: ["jan", "feb"], kind: [] }`, always in option order. Setting `value` or `groups` ignores values that no group has, redraws the bar and reports the change. To start with a choice, set `value` before `groups`.

## Address

With the `address` attribute, each group's choices are stored under its id, joined with commas: `?month=jan,feb&kind=animal`. The bar reads the address on start. Other parameters are kept, and a group without a choice has no key. However, if a group started with a choice and the user clears it, the key remains as `kind=`, so that a reload does not restore the initial choice.

## Attributes, properties and the event

| Name | What it does |
| --- | --- |
| `groups` | The filters, as above. Property only. |
| `value` | The choices, by group id. Property only; reading it returns a copy. |
| `resultCount` | The number on the sheet's Show N button. Without it the button says Show results. Property only. |
| `words` | Your own labels, such as `{ clear: "Reset" }`. Property only. |
| `address` | Stores the choices in the address. |
| `label` | The name of the bar, the phone button and the sheet. Default: Filters. |
| `lang`, `theme` | `en`, `ja` or `fr`; `light` or `dark`. Default: the page's. |

The `detail` of `kazoku-filterchange` is `{ value }`, including every group. The event is sent once when the bar starts (with the choices from the address), after each choice and when the page sets `value` or `groups`. It bubbles and crosses shadow roots.

## Styling and labels

The bar's colours are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, in light and dark. Its parts are `bar`, `chips`, `chip`, `chip-button`, `menu`, `item`, `opener`, `sheet`, `choice`, `clear`, `show` and `close`. Its styles are a constructable stylesheet, so they work with a strict `style-src`. The page's strings are inserted as text, not HTML. Reduced motion turns off the sheet animation. The English and Japanese labels are listed in [labels](../labels.md).

## Imports

| Import | Contents |
| --- | --- |
| `filter-bar/define` | Runs `defineFilterBar()`, which registers `<kazoku-filter-bar>` if the tag is not already registered. |
| `filter-bar/element` | The `FilterBarElement` class, to register yourself. |
| `filter-bar` | The functions without DOM code: `cleanValue`, `toggleValue`, `countActive`, `chipText`, `groupLabel`, `optionLabel`, `readAddress`, `writeAddress`, `WORDS`, `wordsFor`, `languageOf`, the tag `TAG` and the event name `EVENT`. |

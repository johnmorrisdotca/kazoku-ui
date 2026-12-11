---
title: Filter bar
section: how-to
order: 33
description: "The filters of a list: a chip for each filter on a desk, one Filters button with a bottom sheet on a phone, the choices kept in the address, English and Japanese."
---

`<kazoku-filter-bar>` is the row of filters over a list. It filters nothing itself: the page gives it the groups, hears `kazoku-filterchange` and shows what matches.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/filter-bar/define";
</script>

<kazoku-filter-bar id="bar" address></kazoku-filter-bar>

<script type="module">
  const bar = document.getElementById("bar");
  const showMatches = (chosen) => document.querySelectorAll("li").length; // your page draws its list and says how many match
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

## On a desk

Each filter is a small chip that shows its choice: `Month: any`, `Month: Jan`, `Month: 2 chosen`. A chip opens a menu of choices you can tick. It follows the menu-button pattern:

| Key | What it does |
| --- | --- |
| Arrow Down, Arrow Up on the chip | Opens the menu on the first or the last choice. |
| Arrow keys, Home, End in the menu | Move between the choices. |
| Space, Enter on a choice | Ticks it, or takes the tick off, and leaves the menu open, so choices add up. |
| Escape | Closes the menu and puts the focus back on the chip. |
| Tab, or a click outside | Closes the menu. |

A menu that would run off the right edge of the page opens to the left of its chip. A group with more than six options shows its menu as a grid. A chip is 48 px tall for a finger and 36 px for a mouse.

## On a phone

At 700 px wide or less the chips give way to one Filters button. It carries a badge with the number of filters that are on, and opens a bottom sheet (`role="dialog"`, modal, the focus kept inside and returned to the button) with every filter as a row of toggle buttons. The sheet ends with Clear all, Close and a Show N button, where N is the `resultCount` the page gives. Escape, Close, Show N and a press on the dark backdrop close the sheet. The chips and the sheet read and write the same choices.

## Groups and the value

A group is `{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }`. `chipLabel` and `chipLabelJa` are a shorter name for the chip on a desk, for a group whose full name is too wide there (`Best month` on the sheet, `Month` on the chip); the phone's sheet and the menu keep `label`, and a group without them shows `label` on its chip. A group takes one choice unless `multiple` is true; ticking the chosen option of a single group again leaves none. An option's `value` is what the event and the address carry, so it holds no comma. A group without a Japanese name shows its English one.

The `value` is an object with the values chosen in each group, `{ month: ["jan", "feb"], kind: [] }`, always in the order of the options. Setting `value` (or `groups`) takes only what the groups allow, draws the bar and reports the change. A page that opens with a choice sets `value` before `groups`.

## In the address

With the `address` attribute the choices are kept under one key for each group id, the values joined with commas: `?month=jan,feb&kind=animal`. The address is read when the bar starts, other parameters are kept, and a group with no choice leaves its key off. If the page opened a group with a choice and the reader clears it, the key stays as `kind=` so a reload does not bring the start back.

## Attributes, properties and the event

| Name | What it does |
| --- | --- |
| `groups` | The filters, as above. Property only. |
| `value` | What is chosen, by group id. Property only; reading it gives a copy. |
| `resultCount` | The number on the sheet's Show N button. Without it the button reads Show results. Property only. |
| `words` | Your own labels over the language's, for example `{ clear: "Reset" }`. Property only. |
| `address` | Keeps the choices in the address. |
| `label` | The name of the bar, the phone's button and the sheet. Filters by default. |
| `lang`, `theme` | `en` or `ja`; `light` or `dark`. Without them the bar follows the page. |

`kazoku-filterchange` carries `{ value }`, the whole value with every group in it. It is said once when the bar starts (with the choices the address held), after each choice, and when the page sets `value` or `groups`. It bubbles and crosses shadow roots.

## Look and labels

The bar takes its colours from `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, light and dark. Its parts are `bar`, `chips`, `chip`, `chip-button`, `menu`, `item`, `opener`, `sheet`, `choice`, `clear`, `show` and `close`. The styles are adopted as a constructable stylesheet, so a strict `style-src` needs no allowance. Page strings are set as text, never as HTML. Reduced motion turns off the sheet's rise. The labels are in [labels](../labels.md), English and Japanese.

## The parts

| Import | What it is |
| --- | --- |
| `filter-bar/define` | Runs `defineFilterBar()`, which registers `<kazoku-filter-bar>` only when the name is free. |
| `filter-bar/element` | The class `FilterBarElement`, to register it yourself. |
| `filter-bar` | The pure side, with no DOM: `cleanValue`, `toggleValue`, `countActive`, `chipText`, `groupLabel`, `optionLabel`, `readAddress`, `writeAddress`, the `WORDS`, `wordsFor` and `languageOf`, the tag `TAG` and the event name `EVENT`. |

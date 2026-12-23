---
title: Filter bar
section: how-to
order: 33
description: "The filters of a list: a chip for each filter on a computer, one Filters button with a bottom sheet on a phone, the choices stored in the address, English and Japanese."
---

`<kazoku-filter-bar>` is a row of filters above a list. The page sets the groups, listens to `kazoku-filterchange`, and filters the list itself.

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

## On a computer

Each filter is a small chip that shows its choice: `Month: any`, `Month: Jan`, `Month: 2 chosen`. A chip opens a menu of choices with check marks. It follows the menu-button pattern:

| Key | What it does |
| --- | --- |
| Arrow Down, Arrow Up on the chip | Opens the menu on the first or the last choice. |
| Arrow keys, Home, End in the menu | Move between the choices. |
| Space, Enter on a choice | Selects or clears it. The menu stays open, so you can select several. |
| Escape | Closes the menu and returns the focus to the chip. |
| Tab, or a click outside | Closes the menu. |

A menu that would run off the right edge of the page opens to the left of its chip. A group with more than six options shows its menu as a grid. A chip is 44 px tall for touch and 36 px with a mouse.

## On a phone

At 700 px wide or less there is one Filters button instead of the chips. It has a badge with the number of active filters, and opens a bottom sheet with every filter as a row of toggle buttons. The sheet is a modal `role="dialog"`: it keeps the focus inside, and returns it to the button. At the end of the sheet are Clear all, Close and a Show N button, where N is the `resultCount` from the page. Escape, Close, Show N and a press on the dark backdrop close the sheet. The chips and the sheet have the same choices.

## Groups and the value

A group is `{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }`. `chipLabel` and `chipLabelJa` are a shorter name for the chip, if the full name is too wide there (`Best month` on the sheet, `Month` on the chip). The sheet and the menu show `label`, and so does the chip if there is no `chipLabel`. A group allows one choice unless `multiple` is true; selecting the chosen option of a single group again clears it. An option's `value` is used in the event and the address, so it must not contain a comma. A group without a Japanese name shows its English name.

The `value` is an object with the values chosen in each group, `{ month: ["jan", "feb"], kind: [] }`, always in the order of the options. Setting `value` (or `groups`) ignores values that the groups do not have, redraws the bar and reports the change. To start with a choice, set `value` before `groups`.

## In the address

With the `address` attribute the choices are stored with one key per group id, and the values are joined with commas: `?month=jan,feb&kind=animal`. The bar reads the address when it starts. Other parameters stay, and a group without a choice has no key. If a group had a choice at the start and the user clears it, the key stays as `kind=`, so that a reload does not restore the first choice.

## Attributes, properties and the event

| Name | What it does |
| --- | --- |
| `groups` | The filters, as above. Property only. |
| `value` | The choices, by group id. Property only; reading it returns a copy. |
| `resultCount` | The number on the sheet's Show N button. Without it the label is Show results. Property only. |
| `words` | Your own labels in place of the originals, for example `{ clear: "Reset" }`. Property only. |
| `address` | Stores the choices in the address. |
| `label` | The name of the bar, the phone's button and the sheet. Filters by default. |
| `lang`, `theme` | `en` or `ja`; `light` or `dark`. Without them the bar follows the page. |

The `detail` of `kazoku-filterchange` is `{ value }`, with every group. The event is sent once when the bar starts (with the choices from the address), after each choice, and when the page sets `value` or `groups`. It bubbles and crosses shadow roots.

## Look and labels

The colours of the bar are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, light and dark. Its parts are `bar`, `chips`, `chip`, `chip-button`, `menu`, `item`, `opener`, `sheet`, `choice`, `clear`, `show` and `close`. The styles are a constructable stylesheet, so they work with a strict `style-src`. The page's strings are inserted as text, not as HTML. Reduced motion turns off the animation of the sheet. The labels are in [labels](../labels.md), English and Japanese.

## Imports

| Import | What it is |
| --- | --- |
| `filter-bar/define` | Runs `defineFilterBar()`, which registers `<kazoku-filter-bar>` if the tag is not already registered. |
| `filter-bar/element` | The class `FilterBarElement`, to register it yourself. |
| `filter-bar` | The functions without DOM code: `cleanValue`, `toggleValue`, `countActive`, `chipText`, `groupLabel`, `optionLabel`, `readAddress`, `writeAddress`, the `WORDS`, `wordsFor` and `languageOf`, the tag `TAG` and the event name `EVENT`. |

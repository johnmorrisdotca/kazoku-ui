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

A group is `{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple?, limit?, find?, sort?, folded?, range? }`. `limit`, `find`, `sort`, `folded` and the range boxes are for the panel layout.

- `chipLabel` and `chipLabelJa` give a shorter name for the chip when the full one is too wide (`Best month` on the sheet, `Month` on the chip). The sheet and menu show `label`, and so does the chip if there is no `chipLabel`.
- A group allows one choice unless `multiple` is true. Selecting the chosen option of a single-choice group again clears it.
- An option's `value` is used in the event and address, so it must not contain a comma.
- A group without a Japanese name shows its English name.

`value` is an object with the chosen values of each group, such as `{ month: ["jan", "feb"], kind: [] }`, always in option order. Setting `value` or `groups` ignores values that no group has, redraws the bar and reports the change. To start with a choice, set `value` before `groups`.

## Address

With the `address` attribute, each group's choices are stored under its id, joined with commas: `?month=jan,feb&kind=animal`. The bar reads the address on start. Other parameters are kept, and a group without a choice has no key. However, if a group started with a choice and the user clears it, the key remains as `kind=`, so that a reload does not restore the initial choice.

## The panel layout

With `layout="panel"` the part is the same at every width:

- One line with your own search field, a Filters button with a badge for the number of chips, the count of matches ("12 of 340") and Clear, which shows only when something is on.
- The chosen filters as chips under the line. Pressing a chip removes it.
- One panel, opened by Filters, with a row for each group: its name, then its options as toggle buttons with a count on each. An option with a count of 0 that is not chosen is disabled. Escape closes the panel and returns to the Filters button.

The part follows its own width, so in a narrow side column the group's name moves above its options.

```html
<kazoku-filter-bar id="bar" layout="panel" address>
  <input type="search" slot="search" aria-label="Search" placeholder="Search" />
</kazoku-filter-bar>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/filter-bar/define";
  import { readRange } from "@johnmorrisdotca/kazoku-ui/filter-bar";

  const bar = document.querySelector("#bar");
  const search = bar.querySelector("input");
  const things = [{ name: "Old tower", type: "tower", height: 80 }, { name: "New bridge", type: "bridge", height: 210 }];
  const types = ["tower", "bridge"];

  function show() {
    const { type, height } = bar.value;
    const { from = 0, to = Infinity } = readRange(height[0] ?? "") ?? {};
    const named = things.filter((thing) => thing.name.toLowerCase().includes(search.value.toLowerCase()));
    const tall = named.filter((thing) => thing.height >= from && thing.height <= to);
    const found = tall.filter((thing) => type.length === 0 || type.includes(thing.type));
    bar.resultCount = found.length;
    bar.totalCount = things.length;
    bar.counts = { type: Object.fromEntries(types.map((one) => [one, tall.filter((thing) => thing.type === one).length])) };
    bar.extraChips = search.value ? [{ id: "search", label: `Search: ${search.value}` }] : [];
  }

  bar.groups = [
    { id: "type", label: "Type", multiple: true, options: types.map((value) => ({ value, label: value })) },
    { id: "height", label: "Height", range: { min: 0, max: 900, unit: "m" }, options: [] },
  ];
  bar.addEventListener("kazoku-filterchange", (event) => {
    if (event.detail.cleared || event.detail.removed === "search") search.value = "";
    show();
  });
  search.addEventListener("input", show);
  show();
</script>
```

Your page still filters the list and counts the matches. For the numbers on a group, count with every other filter applied and that group's own choice left out, so its other options stay on offer.

### Ranges

A group with `range` has two number boxes, from and to. Its `options` are ready-made choices and may be `[]`.

```js
const year = {
  id: "year", label: "Built", labelJa: "完成",
  range: { min: 1900, max: 2030, unitJa: "年" },
  options: [{ value: "-1979", label: "Before 1980" }, { value: "1980-1999", label: "1980 to 1999" }],
};
```

| Field | What it does |
| --- | --- |
| `min`, `max` | Set on the boxes, and shown as their placeholders. They are hints: a number outside them is still used. |
| `digits` | The digits a whole number has, such as 4 for a year. A shorter number is not used while it is typed, and the part says so when the user leaves the box. |
| `fromPlaceholder`, `toPlaceholder` | Other text in an empty box. |
| `unit`, `unitJa` | Shown after the boxes and in the chip, such as `m`. `unitJa` is used in Japanese. |

The group has one value: the `value` of an option, or a range written `from-to`, `from-` or `-to`, such as `height=100-300` in the address. `multiple` does not apply. An option whose `value` is a range fills the boxes, and typing the same numbers chooses it. The boxes take effect as the user types. Numbers are 0 or more. `readRange("100-")` gives `{ from: 100 }`.

If the first number is above the second when the user presses Enter or leaves the box, the part says so under the boxes and uses no range for that group. It never swaps them. The same range in the address is not used either, and the boxes show it with the message.

### Long groups, and the page's own rows

A group shows its first 10 options, or `limit` of them, and any chosen one after those, then a More button. Three more fields help when there are many choices:

| Field | What it does |
| --- | --- |
| `find: true` | A group with more options than its limit gets a Find box. It looks in the English name, the Japanese name and the value of every option, also the ones behind More. |
| `sort: "count"` | The options with the highest `counts` come first. Options with the same count keep your order. |
| `folded: true` | The group is a button in a last row named More filters. The button opens and closes the group's own row, one at a time, and names what is chosen, such as `Roof: Tile`. |

```js
const city = {
  id: "city", label: "City", labelJa: "都市", multiple: true,
  limit: 2, find: true, sort: "count",
  options: [{ value: "tokyo", label: "Tokyo", labelJa: "東京" }, { value: "osaka", label: "Osaka", labelJa: "大阪" }, { value: "nara", label: "Nara", labelJa: "奈良" }],
};
const roof = { id: "roof", label: "Roof", labelJa: "屋根", folded: true, options: [{ value: "tile", label: "Tile", labelJa: "瓦" }] };
```

Put your own controls, such as sort buttons, at the end of the panel with `slot="panel"`.

### A group that starts with a choice

Set `value` before `groups`, such as `{ status: ["standing"] }`. That choice has no chip, Clear returns to it, and in a group of one choice, pressing the chosen option or removing another chip returns to it too.

## Attributes, properties and the event

| Name | What it does |
| --- | --- |
| `groups` | The filters, as above. Property only. |
| `value` | The choices, by group id. Property only; reading it returns a copy. |
| `resultCount` | The number of matches: on the sheet's Show N button, and in the panel layout's line. Without it the button says Show results and the line has no count. Property only. |
| `layout` | `panel` for the panel layout. Without it, chips and a sheet. |
| `totalCount` | Panel layout: the "of 340" in the count. Property only. |
| `counts` | Panel layout: the number on each option, as `{ groupId: { value: n } }`. In a group that is listed, an option that is not counts as 0. Property only. |
| `extraChips` | Panel layout: chips for what your page holds itself, as `[{ id, label, labelJa? }]`. Property only. |
| `open` | Panel layout: the panel is showing. |
| `slot="search"`, `slot="panel"` | Panel layout: your search field, and your own rows at the end of the panel. |
| `words` | Your own labels, such as `{ clear: "Reset" }`. Property only. |
| `address` | Stores the choices in the address. |
| `label` | The name of the bar, the phone button and the sheet. Default: Filters. |
| `lang`, `theme` | `en`, `ja` or `fr`; `light` or `dark`. Default: the page's. |

The `detail` of `kazoku-filterchange` is `{ value }`, including every group. In the panel layout it also has `cleared: true` when the user pressed Clear, and `removed` with the `id` of an extra chip the user removed. The event is sent once when the bar starts (with the choices from the address), after each choice and when the page sets `value` or `groups`. It bubbles and crosses shadow roots.

## Styling and labels

The bar's colours are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, in light and dark. Its parts are `bar`, `chips`, `chip`, `chip-button`, `menu`, `item`, `opener`, `sheet`, `choice`, `clear`, `show` and `close`. The panel layout has `line`, `opener`, `badge`, `count`, `clear`, `chips`, `chip`, `panel`, `row`, `choice`, `more`, `range` and `error`. Its styles are a constructable stylesheet, so they work with a strict `style-src`. The page's strings are inserted as text, not HTML. Reduced motion turns off the sheet animation. The English and Japanese labels are listed in [labels](../labels.md).

## Imports

| Import | Contents |
| --- | --- |
| `filter-bar/define` | Runs `defineFilterBar()`, which registers `<kazoku-filter-bar>` if the tag is not already registered. |
| `filter-bar/element` | The `FilterBarElement` class, to register yourself. |
| `filter-bar` | The functions without DOM code: `cleanValue`, `toggleValue`, `countActive`, `chipText`, `groupLabel`, `optionLabel`, `readRange`, `readAddress`, `writeAddress`, `WORDS`, `wordsFor`, `languageOf`, the tag `TAG` and the event name `EVENT`. |

---
title: Stack layout
section: how-to
order: 32
description: "Where the cards of a stack lie, from neat to messy, the same every time for the same seed. Numbers only: it draws nothing."
---

`@johnmorrisdotca/kazoku-ui/stack-layout` gives each card of a stack a place: how far it is nudged across and down, in card widths, and how far it is turned, in degrees. It is plain numbers, with no DOM, so a page, a canvas or a 3D scene can use it.

```js no-run
import { stackLayout } from "@johnmorrisdotca/kazoku-ui/stack-layout";

const places = stackLayout(52, { messiness: 0.4, seed: 7 });
// ten places, bottom first: { x, y, rotate } for each card under the top one
```

## Options

| Option | What it does |
| --- | --- |
| `messiness` | From 0 (squared up) to 1 (very messy). 0.3 by default. |
| `seed` | The stack's own seed: the same seed lays the same stack the same way. 1 by default. |
| `depth` | How many cards under the top one are laid out at most, so a stack of 52 costs no more than one of 11. 10 by default. |
| `top` | When true, the list ends with the top card's own place. False by default: the top card is drawn on its own, live, and lies square. |
| `edge` | For a stack drawn without a real thickness: how many card widths each card below the top sits further down (and 0.6 of that across), so a neat stack still shows its edge. 0 by default. |

A card's place depends only on its number from the bottom and the seed, so a card put on top moves none of those under it. A stack of none or one has nothing under the top. `seededRandom(seed)` is the stream of numbers in [0, 1) the places are made from (mulberry32).

A stack with a true thickness (a card as thick as a card is) uses the defaults. A stack that fakes thickness by moving each card down the page asks for `{ top: true, edge: 0.012 }`.

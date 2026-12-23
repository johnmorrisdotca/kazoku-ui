---
title: Stack layout
section: how-to
order: 32
description: "The positions of the cards in a stack, from neat to messy, always the same for the same seed. It returns numbers and does not draw."
---

`@johnmorrisdotca/kazoku-ui/stack-layout` returns a position for each card of a stack: the offset across and down, in card widths, and the rotation, in degrees. It returns numbers and does not use the DOM, so it works for a page, a canvas or a 3D scene.

```js no-run
import { stackLayout } from "@johnmorrisdotca/kazoku-ui/stack-layout";

const places = stackLayout(52, { messiness: 0.4, seed: 7 });
// ten places, bottom first: { x, y, rotate } for each card under the top one
```

## Options

| Option | What it does |
| --- | --- |
| `messiness` | From 0 (neat) to 1 (very messy). 0.3 by default. |
| `seed` | The seed of the stack: the same seed always gives the same stack. 1 by default. |
| `depth` | The most cards under the top one to include, so a stack of 52 takes no more work than one of 11. 10 by default. |
| `top` | If true, the list ends with the position of the top card. False by default, because the top card is usually drawn separately and is not rotated. |
| `edge` | For a stack drawn without real thickness: how far down each card below the top is moved, in card widths (and 0.6 of that across), so that a neat stack still shows its edge. 0 by default. |

A card's position depends only on the seed and its number from the bottom, so a card added on top does not move the cards under it. A stack of no cards or one card has no cards under the top. `seededRandom(seed)` is the random number generator for the positions (mulberry32, numbers in [0, 1)).

For a stack with real thickness, use the defaults. For a stack that shows thickness by moving each card down the page, use `{ top: true, edge: 0.012 }`.

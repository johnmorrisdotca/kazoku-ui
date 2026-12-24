---
title: Stack layout
section: how-to
order: 32
description: "Positions for the cards in a stack, from neat to messy, the same every time for a given seed. It returns numbers and draws nothing."
---

`@johnmorrisdotca/kazoku-ui/stack-layout` returns a position for each card in a stack: the horizontal and vertical offset, in card widths, and the rotation, in degrees. It returns plain numbers and does not use the DOM, so you can use it for a page, a canvas or a 3D scene.

```js no-run
import { stackLayout } from "@johnmorrisdotca/kazoku-ui/stack-layout";

const places = stackLayout(52, { messiness: 0.4, seed: 7 });
// ten places, bottom first: { x, y, rotate } for each card under the top one
```

## Options

| Option | What it does |
| Option | Meaning |
| `messiness` | From 0 (neat) to 1 (very messy). 0.3 by default. |
| `seed` | The same seed always gives the same stack. 1 by default. |
| `depth` | The most cards to return below the top one, so that a stack of 52 costs no more than a stack of 11. 10 by default. |
| `top` | End the list with the top card's position. Off by default, because the top card is usually drawn separately, without rotation. |
| `edge` | For a stack drawn without real thickness: how far to move each card below the top downward, in card widths (and 0.6 times that sideways), so that even a neat stack shows its edge. 0 by default. |

A card's position depends only on the seed and its number counting from the bottom, so adding a card on top does not move the cards below. A stack with no cards or one card has nothing below the top. `seededRandom(seed)` is the random number generator used for the positions (mulberry32, numbers in [0, 1)).

For a stack with real thickness, use the defaults. To suggest thickness by offsetting each card down the page, use `{ top: true, edge: 0.012 }`.

---
title: Options window
section: how-to
order: 18
description: A small floating window for a package's own controls. One attribute changes it to a shelf or an inspector.
---

# Options window

`<kazoku-options-window>` is a small window over a view. The page puts its own controls in the default slot, and handles them itself.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/options-window/define";
</script>

<div style="position: relative; height: 420px">
  <kazoku-options-window title="Planet options" address variant="card">
    <p>Turn speed</p>
    <p slot="help">How fast it spins.</p>
  </kazoku-options-window>
</div>
```

## Choosing the frame

`variant` is `card`, `shelf` or `inspector`. `parseVariant` parses it, and any other value is `card`. `VARIANTS` lists the three.

The card can be dragged by its title; it snaps to a corner or an edge and stays inside the view. The shelf is at the right edge. The inspector is a wider card. The title, the slot and the help are the same in all three: `frameOf` copies them and changes only the presentation (`float`, `edge` or `wide`).

```ts
import { addressKeys, frameOf, gestureHelp, namedPlace, OPEN_KEY, parsePlace, parseVariant, PLACE_KEY, settle, SNAPS, WORDS, wordsFor, languageOf, TAG } from "@johnmorrisdotca/kazoku-ui/options-window";

const view = { width: 800, height: 600 };
const size = { width: 280, height: 160 };
const placed = settle(view, size, { x: 4, y: 4 });
const frame = frameOf(parseVariant("shelf"), { title: "Planet options", help: gestureHelp("en"), open: true });
console.log(placed.snap, frame.presentation, frame.title, addressKeys("open:ow").open, namedPlace(view, size, "tr").x, parsePlace("bl") !== null, SNAPS.includes("tl"), WORDS.en.collapse, wordsFor("ja").help, languageOf("ja"), OPEN_KEY, PLACE_KEY, TAG);
// tl edge Planet options ow 520 true true Collapse ヘルプ ja open place kazoku-options-window
```

`settle` keeps the window inside the view and, within 28 pixels of an edge, moves it to that edge. `namedPlace` returns the point for a named corner. `SNAPS` lists the names, and `parsePlace` parses a name or `x,y`.

## Move, fold, help

Drag the title. Escape folds the window to its title chip, and a click on the chip opens it. Collapse does the same. Arrow keys move it while the title has focus.

The ? button opens help. The first line is `gestureHelp`, the view controls' sentence about gestures. The `help` slot after it is for the package's own help. A page's own Help button can show `gestureHelp` too.

On a screen up to 700 pixels wide the window is a sheet at the bottom of the view.

## Storing the position

With `address`, a folded window is stored as `open=off`, and a position other than the top-right corner as `place` (`tl`, or `120,40`). The top-right corner is the default and is not stored. `addressKeys` renames the keys (`open:ow,place:op`). `OPEN_KEY` is `open` and `PLACE_KEY` is `place`.

Without `address`, both are stored on the device, with the key in `storage`. The default key is `kazoku-options-window`. Two windows on one page need different keys.

`WORDS`, `wordsFor` and `languageOf` are for the labels. `TAG` is `kazoku-options-window`. The class is `OptionsWindowElement`, and `defineOptionsWindow` registers it.

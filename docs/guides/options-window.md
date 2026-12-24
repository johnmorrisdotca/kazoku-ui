---
title: Options window
section: how-to
order: 18
description: A small floating window for a package's own controls. One attribute turns it into a side shelf or an inspector.
---

`<kazoku-options-window>` is a small window over a view. Put your own controls in its default slot; your page handles them.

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

`variant` is `card` (the default), `shelf` or `inspector`. `parseVariant` parses the value, treating anything else as `card`, and `VARIANTS` lists all three.

You can drag the card by its title; it snaps to a corner or an edge and stays inside the view. The shelf sits at the right edge, and the inspector is a wider card. The title, slot and help are the same in all three: `frameOf` copies them and changes only the presentation (`float`, `edge` or `wide`).

```ts
import { addressKeys, frameOf, gestureHelp, namedPlace, OPEN_KEY, parsePlace, parseVariant, PLACE_KEY, settle, SNAPS, WORDS, wordsFor, languageOf, TAG } from "@johnmorrisdotca/kazoku-ui/options-window";

const view = { width: 800, height: 600 };
const size = { width: 280, height: 160 };
const placed = settle(view, size, { x: 4, y: 4 });
const frame = frameOf(parseVariant("shelf"), { title: "Planet options", help: gestureHelp("en"), open: true });
console.log(placed.snap, frame.presentation, frame.title, addressKeys("open:ow").open, namedPlace(view, size, "tr").x, parsePlace("bl") !== null, SNAPS.includes("tl"), WORDS.en.collapse, wordsFor("ja").help, languageOf("ja"), OPEN_KEY, PLACE_KEY, TAG);
// tl edge Planet options ow 520 true true Collapse ヘルプ ja open place kazoku-options-window
```

`settle` keeps the window inside the view and snaps it to any edge within 28 pixels. `namedPlace` returns the point for a named corner, `SNAPS` lists the names, and `parsePlace` parses a name or `x,y`.

## Move, fold, help

Drag the title to move the window, or use the arrow keys while the title has focus. Escape or Collapse folds the window into a chip that shows its title. Click or tap the chip, or press Enter on it, to open the window again.

The ? button opens the help. It starts with `gestureHelp`, the sentence about gestures from the view controls, followed by your own content in the `help` slot. You can show `gestureHelp` from your own Help button too.

On screens up to 700 pixels wide, the window is a sheet at the bottom of the view.

The window starts open. Where it would cover something the reader comes to see, add `start="folded"`: it starts as its title chip and opens when the reader clicks it.

## Storing the position

With `address`, a folded window is stored as `open=off`, and any position except the default top-right corner as `place` (`tl`, or `120,40`). With `start="folded"` it is the other way round: an open window is stored as `open=on`. `addressKeys` renames the keys (`open:ow,place:op`). `OPEN_KEY` is `open` and `PLACE_KEY` is `place`.

Without `address`, both are stored on the device under the key in `storage`, `kazoku-options-window` by default. Give two windows on one page different keys.

`WORDS`, `wordsFor` and `languageOf` provide the labels. `TAG` is `kazoku-options-window`, `OptionsWindowElement` is the class, and `defineOptionsWindow` registers it.

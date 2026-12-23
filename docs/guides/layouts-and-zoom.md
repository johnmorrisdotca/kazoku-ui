---
title: Layouts and the zoom slider
section: how-to
order: 3
description: Choose the position of the view controls with one attribute, use the zoom slider and its marks, and use the functions of its scale in your own code.
---

The `layout` attribute of `<kazoku-view-controls>` sets the position of the controls. `controls` (`basic` or `advanced`) and the More button set which controls are shown, the same in every layout. The default layout is `classic`.

![The four layouts side by side, each under a turned card](../images/layouts-light.webp)

## The four layouts

| `layout` | What it looks like | Basic shows | More adds |
|---|---|---|---|
| `classic` (the default) | The original bar: one wrapping row on a computer, two rows on a phone. No zoom slider. | Angle, Auto-turn, zoom readout, Fit, More | Tilt, 0.5×, 1×, 2×, Front; the pan pad when zoomed in |
| `horizontal` | A bar under the view: the turn on one row (Angle, Auto-turn, More), the **zoom slider** on the next. One row when the bar is 1040 px or wider. Under 560 px the labels are read by a screen reader only. Under 440 px the zoom slider has its own row, with the buttons under it, so that its marks do not overlap them. | Angle, Auto-turn, the zoom slider, readout, Fit, More | Tilt and Front, then the speeds; the pan pad last |
| `vertical` | A column beside the view, `--kazoku-column-width` wide (16rem). Auto-turn and More at the top, so More does not move when it opens. | Auto-turn, More, Angle, the zoom slider, readout, Fit | Tilt, the speeds, Front, the pan pad |
| `compact` | The smallest layout, for a card or a phone: **one row** of Auto-turn, minus, the readout, plus and More. There is no second row until More is pressed. | Auto-turn, readout, More | All other controls, under the row |

```html
<div id="view" tabindex="0" style="height: 200px">Your scene</div>
<kazoku-view-controls for="view" layout="horizontal"></kazoku-view-controls>
<script type="module">import "@johnmorrisdotca/kazoku-ui/view-controls/define";</script>
```

A vertical bar goes beside the view; on a narrow screen put it under the view and give it `width: auto`:

```html
<div style="display: flex; gap: 12px">
  <div id="view" tabindex="0" style="flex: 1; min-height: 240px">Your scene</div>
  <kazoku-view-controls for="view" layout="vertical"></kazoku-view-controls>
</div>
<script type="module">import "@johnmorrisdotca/kazoku-ui/view-controls/define";</script>
```

A compact bar can float over the bottom corner of a positioned card with `overlay`:

```html
<div style="position: relative; height: 240px">
  <div id="view" tabindex="0" style="height: 100%">Your scene</div>
  <kazoku-view-controls for="view" layout="compact" overlay></kazoku-view-controls>
</div>
<script type="module">import "@johnmorrisdotca/kazoku-ui/view-controls/define";</script>
```

`layout` can change at any time; any other value is `classic`. The host has `data-layout` with the current layout. `parseLayout` parses a value, and `LAYOUTS` lists the four:

```js
import { LAYOUTS, parseLayout } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(LAYOUTS.join(" "));
console.log(parseLayout("compact"), parseLayout("sideways"), parseLayout(null));
// classic horizontal vertical compact
// compact classic classic
```

![The horizontal layout on a phone: the card with its bar under it](../images/layouts-phone-light.webp)

## The zoom slider

The horizontal, vertical and compact layouts have a zoom slider. It runs from `zoom-min` to `zoom-max` on a logarithmic scale, so a press of the minus or plus button moves it the same distance anywhere along it. It has labelled marks at the two ends and at the common zooms that fit between them (1x, 2x, 3x and 5x, for example). A drag that ends near a mark snaps to it.

You can use the functions of the scale for your own slider:

```js
import { COMMON_ZOOMS, MARK_GAP, SLIDER_STEP, SNAP_PX, zoomAtPosition, zoomMarks, zoomPosition, zoomSnap, zoomStep, zoomText, zoomToMark } from "@johnmorrisdotca/kazoku-ui/view-controls";

const marks = zoomMarks(1, 5);
console.log(marks.map((mark) => `${mark.zoom}@${mark.at.toFixed(2)}${mark.end ? "!" : ""}`).join(" "));
console.log(COMMON_ZOOMS.join(" "), MARK_GAP, SLIDER_STEP, SNAP_PX);
console.log(zoomPosition(2, 1, 5).toFixed(3), zoomAtPosition(0.5, 1, 5).toFixed(3));
console.log(zoomText(2.44), zoomText(0.5));
console.log(zoomStep(1.9, marks, 1, 1, 5), zoomToMark(2, marks, 1, 1, 5), zoomSnap(1.97, marks, 1, 5, 0.05));
// 1@0.00! 2@0.43 3@0.68 5@1.00!
// 1 2 4 0.5 3 10 8 5 0.25 6 16 20 32 50 64 100 0.18 1.1 8
// 0.431 2.236
// 2.4× 0.5×
// 2 3 2
```

- `zoomMarks(min, max, gap?)` returns the marks for a range: both ends, and the common zooms between them that are at least `MARK_GAP` of the slider's length from every other mark.
- `zoomPosition(zoom, min, max)` and `zoomAtPosition(position, min, max)` convert between a zoom and a position on the slider, 0 to 1.
- `zoomStep` returns the zoom after an arrow key: one `SLIDER_STEP` up or down. It stops at a mark that the step would pass, so 1.9x goes to 2x, and the next press continues from there.
- `zoomToMark` returns the zoom after Page Up or Page Down: the next mark above (1) or below (-1), or the end of the range.
- `zoomSnap` returns the nearest mark if a drag ends within `tolerance` of it, otherwise the zoom itself. `SNAP_PX` is the usual distance in pixels.
- `zoomText` returns the readout: `1×`, `2.4×`, and two digits below 1, so that a small zoom is not shown as `0×`.

## Choosing a range

The marks depend on the range. The default is 0.1× to 50× (see [An element with the controls built in](element-controls.md) for why it is wide), and over a range of `WIDE` (100×) or more from end to end the marks are mainly powers of ten: 0.1×, 1×, 10×, 50×. For a zoom from 0.5 to 8, set `zoom-min="0.5"` and `zoom-max="8"`; the marks are then the ends and the common zooms between them. The layouts demo shows eight ranges side by side. The readout shows the exact zoom, and a press on it returns to Fit.

```js
import { zoomMarks } from "@johnmorrisdotca/kazoku-ui/view-controls";

for (const [min, max] of [[1, 5], [0.5, 8], [1, 2], [0.1, 100]]) console.log(min, max, zoomMarks(min, max).map((mark) => mark.zoom).join(" "));
// 1 5 1 2 3 5
// 0.5 8 0.5 1 2 4 8
// 1 2 1 2
// 0.1 100 0.1 1 10 100
```

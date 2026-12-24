---
title: A flat pan and zoom
section: how-to
order: 30
description: Pan and zoom for a flat chart or map. One finger drags, two fingers pinch, the wheel zooms about the pointer and the keys do both, within zoom limits that you set.
---

`@johnmorrisdotca/kazoku-ui/pan-zoom` is for flat views such as a star chart, a country map or a tournament bracket. The [view controls](view-controls.md) are designed for rotating a 3D object: a finger drag never tilts, the zoom range is short and the plain wheel is left to the page. A flat chart needs the opposite. This module only tracks a **view** and calls your page when it changes. It draws nothing, sends no events and has no DOM of its own, so you can import it on a server.

```ts no-check
import { createPanZoomController } from "@johnmorrisdotca/kazoku-ui/pan-zoom";

const pz = createPanZoomController({
  minZoom: 0.6,
  maxZoom: 60,
  onChange: ({ x, y, zoom }, reason) => draw(x, y, zoom),
});
const unbind = pz.bind(canvas); // canvas needs tabindex="0" to hear the keys
```

## The view

A view is `{ x, y, zoom }`. `x` and `y` are how far, in CSS pixels, the content has moved right of and below the middle of the element. `zoom` is 1 at Fit, and 2 draws the content twice as large. Your page maps the three numbers onto its own projection (such as a centre and scale, or a transform). `pz.view` is the current view, and `onChange(view, reason)` is called on every change, with a `reason` of `"drag"`, `"pinch"`, `"wheel"`, `"key"` or `"api"`.

## What `bind(element)` does

| Input | Result |
| --- | --- |
| One finger, a pen or the left mouse button | Drags the content in any direction. |
| Two fingers | Pinching zooms about the point between the fingers, and moving that point pans. |
| The wheel | Zooms about the pointer (see below). A trackpad pinch arrives as a wheel event with Ctrl held. |
| Arrow keys | Move the content in the direction of the key, by a tenth of the element's shorter side. |
| `+` and `-` (also `=` and `_`) | Zoom by 1.25 about the middle. |
| `Home` | Goes back to the home view. |

`bind` sets `touch-action: none` on the element, so that a finger pans the chart instead of scrolling the page; `unbind()` restores the old value. A drag still ends with a click event, so if your chart responds to clicks, ignore a click that follows a `"drag"` change. `bind` adds no tab stop or role: add those yourself, with a name that says what the chart is.

## The plain wheel

The 3D parts zoom only with Ctrl or Command, so that the page still scrolls, but pages with a map usually zoom with the plain wheel. For a flat chart, choose with `wheel`:

- `"zoom"` (the default): the plain wheel zooms about the pointer. Use it for a chart that fills its page or its own panel.
- `"modifier"`: only Ctrl or Command with the wheel zooms, and the plain wheel scrolls the page. Use it for a chart in the middle of a long page.
- `"none"`: the wheel is ignored.

## Limits and the home view

`minZoom` (default 0.1) and `maxZoom` (default 50) are independent of the view controls' limits, so a sky chart can use 0.6 to 60. `home` is the starting view, and the one that `reset()` and `Home` return to. Your own buttons can change the view with `pz.set({ x, y, zoom })`, `pz.panBy(dx, dy)`, `pz.zoomBy(factor, about)` and `pz.reset()`. A call that does not change the view calls no `onChange`. The math is also exported on its own: `zoomAbout(view, factor, px, py, min, max)` (which keeps the content under (`px`, `py`) in place), `panBy`, `clampZoom`, `wheelFactor` and `distance`.

## Not included

The view is not written to the address. A page that wants `?x=&y=&zoom=` can read `pz.view` and call `pz.set` itself; the [address state](address-state.md) module writes any keys you give it.

## Imports

| Import | Contents |
| --- | --- |
| `pan-zoom` | `createPanZoomController`, `zoomAbout`, `panBy`, `clampZoom`, `wheelFactor` and `distance`, with their types. It does not touch the DOM until you call `bind`. |

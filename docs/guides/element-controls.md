---
title: An element with the controls built in
section: how-to
order: 20
description: How a package's own custom element handles the drag, the pinch, the wheel and the keys with one call, the attributes that turn them off or set their limits, and why the default zoom range is wide.
---

When you put a package's tag on a page, you expect the picture to zoom and pan. The element can do that itself: it calls `carryControls` when it is connected. The page then needs no `<kazoku-view-controls>` and no code. To show buttons as well, add the bar.

## The call

```html
<my-card id="card" zoom-max="20"></my-card>

<script type="module">
  import { carryControls } from "@johnmorrisdotca/kazoku-ui/view-controls";

  class MyCard extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot === null) this.attachShadow({ mode: "open" }).innerHTML = "<div id=card>Card</div>";
      this.controls = carryControls(this, { onChange: (state) => this.draw(state) });
      this.draw(this.controls.controller.state);
    }
    disconnectedCallback() {
      this.controls.unbind();
    }
    draw({ yaw, tilt, zoom, panX, panY }) {
      this.shadowRoot.getElementById("card").style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${-tilt}deg) rotateY(${yaw}deg)`;
    }
  }
  customElements.define("my-card", MyCard);
</script>
```

`carryControls(element, options)` returns `{ controller, setLimits, unbind }`. `onChange(state, info)` is the only required option: the element applies the state, as it would from the bar's `kazoku-viewchange` event. The rest are the [controller's options](view-controller.md) (`turnable`, `grabRadius`, `objectSize`, `fitScale`, `zoom`, `limits` and the others), and `on`. `controller` is for the element's own `set`, `fit` and `state`. `unbind` removes the event handlers and destroys the controller. A view that is moved and connected again calls `carryControls` again, and starts from Fit or from `initial`.

## What it does

- **Drag and pinch.** A drag turns the picture at every zoom (the middle button, Ctrl or Command and a drag, Space and a drag, and the wheel move it); two fingers pinch, move and twist. A double tap goes to 2× and back, unless `double-press="off"` or `doublePress: false`. Before that zoom the view fires `kazoku-doublepress`, which a page can cancel.
- **The wheel.** At Fit the plain wheel scrolls the page, so the picture does not stop the page from scrolling. Ctrl, Command or Alt with the wheel zooms about the pointer, and when the view is zoomed, the plain wheel moves it. With `immersive` (the attribute, `immersive: true` to `carryControls`, or the controller's `immersive`) a plain wheel zooms about the pointer, and a finger drag turns and tips instead of scrolling the page. A bar bound to the element does the same.
- **Keys.** The arrows turn, + and − zoom, 0 and Home reset it. The element gets `tabindex="0"` if it has no `tabindex`, also when a bar was bound to it before it started, so that the keys always work.
- **`touch-action`.** It is `pan-y` at Fit, so a finger can still scroll the page, and `none` when zoomed. A custom element is inline by default, and `touch-action` has no effect on an inline element, so an inline element becomes a block while its controls are on.
- **Reduced motion.** Nothing starts by itself, and Centre is not animated.
- **Off screen.** If the page starts an automatic turn, it pauses while the element is not visible.

## The attributes

| Attribute | |
|---|---|
| `controls` | By default the controls are on (for a still picture, `on: false` in the options starts with them off). `controls="none"` turns them off. The attribute is watched, so you can change it at run time. |
| `zoom-min`, `zoom-max` | The zoom range. They override the `limits` in the options, which override the defaults. `zoom-min` is at most 1 and `zoom-max` at least `zoom-min`, so Fit is always inside the range. Watched too. |
| `tilt-max`, `roll-max` | The tilt (30) and roll (180) limits, in degrees. |
| `double-press` | By default a double tap zooms to 2× and back. `off` turns this off, like `doublePress: false`. Watched, and only this attribute resets it. |
| `immersive` | A plain wheel zooms about the pointer, and a finger drag turns and tips. By default the plain wheel scrolls at Fit. The same as `immersive: true`. Watched, and only this attribute resets it. A bound bar does the same. |

## Limits that change

If the detail of a view changes (a map that loads more tiles, a body that the camera follows), change the range: call `setLimits` with any of `zoomMin`, `zoomMax`, `tiltMax` and `rollMax`.

```js no-check
const { setLimits } = carryControls(this, { onChange, limits: { zoomMax: 5 } });
setLimits({ zoomMax: 20 });
```

The new numbers replace the `limits` from the package. The order is still the attribute, then the package, then the defaults, so a `zoom-max` attribute on the element overrides `setLimits`. Limits that you omit do not change. A zoom outside the new range is moved into it. A bound bar gets the new limits from the `kazoku-viewcarry` event and redraws its marks and sliders. The page, rather than the package, can also set the element's `zoom-min` and `zoom-max` attributes.

## With a bar

While a `<kazoku-view-controls for="card">` is bound to the same element, the bar handles the input. It marks the element with `data-kazoku-bar` and sends a `kazoku-viewbar` event, and the element turns off its own controls, so a drag is not handled twice. The page applies the bar's `kazoku-viewchange` events as usual. When the bar is removed, the element's own controls are on again, from Fit. With a bar, the zoom range comes from the bar's own `zoom-min`, `zoom-max`, `tilt-max` and `roll-max`. For any that are not set, it comes from the element (its attributes, then the `limits` from the package), which sends a `kazoku-viewcarry` event (`detail.limits`) when they change.

When the element moves the view itself (to a place that the user chose, not by a drag), call `show` with the new view: `yaw`, `tilt`, `zoom` and, if used, `roll`, `panX` and `panY`. `show` sets that view in the element's controller and does not call `onChange`. While a bar is bound it also sends `kazoku-viewshow` (`SHOW_EVENT`; `detail` is that view). The bar uses the new view and does not send `kazoku-viewchange`, so the page does not apply it twice. The bar's next change, from a zoom button or a drag, starts from that view. Without a bar, `show` only updates the controller, and the next drag starts from there.

## The zoom range

The default is **0.1× to 50×** (`DEFAULT_LIMITS`; before 0.21 it was 1× to 5×). It can be wide because zooming does not draw more pixels: the canvas has a fixed size, within the renderer's limit of 4096 pixels a side and 6 million pixels. The minimum is arbitrary; a tenth of Fit shows the whole scene small. The maximum depends only on how much detail the picture has.

If a package's picture has less detail, set other limits in `limits`, or with `zoom-max` on its tag:

- A line drawing, an SVG, a star chart or a 3D model has detail at any scale: 50× or more.
- A painted map is sharp to about 1.5× for a 2048 pixel map and about 3× for a 4096 pixel one, and blurred above that; its element sets a lower `zoomMax` until it loads finer tiles.
- A view that spans many orders of magnitude (the planets and their distances) sets its own minimum, such as `zoomMin: 1e-6`.

The zoom slider is logarithmic, so a press of − or + moves it the same distance anywhere. Over a wide range (100× or more from end to end) its marks are mainly powers of ten: 0.1× to 50× has the marks 0.1×, 1×, 10× and 50×, and 0.1× to 1000× has 0.1×, 1×, 10×, 100× and 1000×. A narrow range has the marks 1×, 2×, 3× and 5×.

```js
import { DEFAULT_LIMITS, readLimits, zoomMarks } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(JSON.stringify(DEFAULT_LIMITS));
console.log(JSON.stringify(readLimits((name) => ({ "zoom-max": "8" })[name] ?? null, { ...DEFAULT_LIMITS, zoomMin: 0.5 })));
console.log(zoomMarks(0.1, 50).map((mark) => mark.zoom).join(" "));
console.log(zoomMarks(0.1, 1000).map((mark) => mark.zoom).join(" "));
// {"tiltMax":30,"rollMax":180,"zoomMin":0.1,"zoomMax":50}
// {"tiltMax":30,"rollMax":180,"zoomMin":0.5,"zoomMax":8}
// 0.1 1 10 50
// 0.1 1 10 100 1000
```

For the old range, set `zoom-min="1" zoom-max="5"` on the bar or the element. [Upgrading](upgrading.md) lists what the new default changes.

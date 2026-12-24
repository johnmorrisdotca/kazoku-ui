---
title: An element with the controls built in
section: how-to
order: 20
description: Give a package's custom element drag, pinch, wheel and key controls with one call, with attributes to turn them off or set limits. Also why the default zoom range is wide.
---

People expect to be able to zoom and pan the picture when they add a package's tag to a page. The element can provide this itself by calling `carryControls` when it is connected. The page then needs no `<kazoku-view-controls>` and no extra code. To show buttons as well, add the control bar.

## Adding the controls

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

`carryControls(element, options)` returns `{ controller, setLimits, unbind }`. The only required option is `onChange(state, info)`, where the element applies the state, as it would for the bar's `kazoku-viewchange` event. The other options are those of the [controller](view-controller.md) (`turnable`, `grabRadius`, `objectSize`, `fitScale`, `zoom`, `limits` and so on), plus `on`. Use `controller` for the element's own calls to `set`, `fit` and `state`. `unbind` removes the event listeners and destroys the controller. A view that is moved and reconnected calls `carryControls` again and starts at Fit or at `initial`.

## What it does

- **Drag and pinch.** A drag rotates the picture at every zoom level. The middle button, Ctrl or Command with a drag, Space with a drag and the wheel pan it. Two fingers zoom, pan and twist. A double tap zooms to 2× and back, unless `double-press="off"` or `doublePress: false`. Before zooming, the view fires `kazoku-doublepress`, which a page can cancel.
- **Wheel.** At Fit the plain wheel scrolls the page, so the picture never traps scrolling. Ctrl, Command or Alt with the wheel zooms about the pointer. When zoomed in, the plain wheel pans. With `immersive` (the attribute, `immersive: true` passed to `carryControls`, or the controller's `immersive`), the plain wheel zooms about the pointer, and a finger drag rotates and tilts instead of scrolling the page. A bar bound to the element behaves the same way.
- **Keys.** The arrow keys rotate, + and − zoom, and 0 and Home reset. An element without a `tabindex` gets `tabindex="0"`, even if a bar was bound to it first, so that the keys always work.
- **`touch-action`.** It is `pan-y` at Fit, so a finger can still scroll the page, and `none` when zoomed. `touch-action` has no effect on inline elements, and custom elements are inline by default, so an inline element is made a block while its controls are on.
- **Reduced motion.** Nothing starts by itself, and Centre is not animated.
- **Off screen.** An automatic turn started by the page pauses while the element is not visible.

## Attributes

| Attribute | What it does |
|---|---|
| `controls` | The controls are on by default. `controls="none"` turns them off. For a still picture, `on: false` in the options starts with them off. The attribute is observed, so it can be changed at run time. |
| `zoom-min`, `zoom-max` | The zoom range. They override `limits` in the options, which override the defaults. `zoom-min` is capped at 1 and `zoom-max` is at least `zoom-min`, so Fit is always within the range. Observed. |
| `tilt-max`, `roll-max` | The tilt (30) and roll (180) limits, in degrees. |
| `double-press` | By default a double tap zooms to 2× and back. `off` disables this, like `doublePress: false`. Observed; only this attribute resets it. |
| `immersive` | The plain wheel zooms about the pointer, and a finger drag rotates and tilts. By default the plain wheel scrolls the page at Fit. Same as `immersive: true`. Observed; only this attribute resets it. A bound bar does the same. |

## Changing the limits

If a view's level of detail changes (a map that loads more tiles, or a body the camera follows), change the range by calling `setLimits` with any of `zoomMin`, `zoomMax`, `tiltMax` and `rollMax`.

```js no-check
const { setLimits } = carryControls(this, { onChange, limits: { zoomMax: 5 } });
setLimits({ zoomMax: 20 });
```

The new values replace the package's `limits`; omitted limits are unchanged. The order of precedence is still attribute, package, default, so a `zoom-max` attribute on the element overrides `setLimits`. A zoom outside the new range is brought inside it. A bound bar receives the new limits through the `kazoku-viewcarry` event and redraws its marks and sliders. The page, as opposed to the package, can also set `zoom-min` and `zoom-max` on the element.

## Using a bar as well

While a `<kazoku-view-controls for="card">` is bound to the element, the bar handles input. It adds `data-kazoku-bar` to the element and sends a `kazoku-viewbar` event, and the element turns its own controls off, so that a drag is not handled twice. The page applies the bar's `kazoku-viewchange` events as usual. When the bar is removed, the element's own controls come back on, at Fit. With a bar, the zoom range comes from the bar's `zoom-min`, `zoom-max`, `tilt-max` and `roll-max`. Any that are not set come from the element (its attributes, then the package's `limits`), which sends a `kazoku-viewcarry` event (`detail.limits`) when they change.

When the element moves the view itself (for example, when the user picks a place from a list), call `show` with the new `yaw`, `tilt`, `zoom` and, if used, `roll`, `panX` and `panY`. `show` sets the view in the element's controller without calling `onChange`. While a bar is bound, it also sends `kazoku-viewshow` (`SHOW_EVENT`, with the view as `detail`). The bar adopts the view without sending `kazoku-viewchange`, so the page does not apply it twice, and its next change (from a zoom button or a drag) starts from there. Without a bar, `show` only updates the controller, and the next drag starts from there.

## The zoom range

The default is **0.1× to 50×** (`DEFAULT_LIMITS`; before 0.21 it was 1× to 5×). It can be this wide because zooming does not draw more pixels: the canvas has a fixed size, within the renderer's limits of 4096 pixels per side and 6 million pixels. The minimum is arbitrary: at a tenth of Fit the whole scene looks small. The useful maximum depends only on how much detail the picture has.

If a package's picture has less detail, set other limits in `limits`, or with `zoom-max` on its tag:

- A line drawing, SVG, star chart or 3D model has detail at any scale: 50× or more.
- A painted map is sharp to about 1.5× for a 2048 pixel map and about 3× for a 4096 pixel one, and blurry beyond that. Its element sets a lower `zoomMax` until it loads finer tiles.
- A view spanning many orders of magnitude (the planets and their distances) sets its own minimum, such as `zoomMin: 1e-6`.

The zoom slider is logarithmic, so each press of − or + moves it by the same distance anywhere on the scale. Over a wide range (100× or more from end to end), its marks are mainly powers of ten: 0.1× to 50× has marks at 0.1×, 1×, 10× and 50×, and 0.1× to 1000× at 0.1×, 1×, 10×, 100× and 1000×. A narrow range has marks at 1×, 2×, 3× and 5×.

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

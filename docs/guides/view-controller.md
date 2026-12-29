---
title: The view controller and its arithmetic
section: how-to
order: 4
description: Use the controller without the element on a page with its own buttons, keep buttons and links inside the view working, and call the camera functions directly.
---

`createViewController` provides the same input handling and state as the element, without any markup, for pages that draw their own buttons. It touches the DOM only in `bind`, so you can create, control and test it without a page.

![The demo's bar: angle slider, Auto-turn, zoom, Fit and More](../images/hero-light.webp)

## Use it

```js
import { createViewController } from "@johnmorrisdotca/kazoku-ui/view-controls";

const seen = [];
const view = createViewController({
  speed: 30, // degrees per second for Auto-turn
  clock: { request: () => 0, cancel() {} }, // the controller's only source of time, so a test can drive it by hand
  onChange(state, { final, reason }) {
    seen.push(`${reason}${final ? "!" : ""}`);
  },
});
view.set({ yaw: 40, tilt: 10 });
view.zoomBy(1.4);
console.log(view.state.yaw, view.state.tilt, view.state.zoom);
view.front();
console.log(view.state.yaw, view.state.tilt, view.state.turning);
console.log(seen.join(" "));
view.destroy();
// 40 10 1.4
// 0 0 false
// set! zoom! front!
```

On a page, `bind` connects the controller to an element's pointer, pinch, wheel and key input, and returns a function that disconnects it:

```js no-run
import { createViewController } from "@johnmorrisdotca/kazoku-ui/view-controls";

const view = createViewController({ onChange: (state) => draw(state) }); // { yaw, tilt, roll, orientation, zoom, panX, panY, turning }
const unbind = view.bind(document.getElementById("scene")); // pointer, pinch, wheel, keys
myPlayButton.onclick = () => view.toggle();
myZoomIn.onclick = () => view.zoomBy(1.4);
```

Auto-turn is idle while the view cannot be seen (scrolled out of view or in a hidden tab). Its frame loop stops, so no animation frames are requested. `state.turning` stays true, and the turn resumes where it was when the view is visible again.

## Options and members

`createViewController` takes `initial`, `turnable`, `speed`, `turnAxis`, `tiltSpeed`, `rollSpeed`, `limits`, `zoom` (`"fit"` or a number), `fitScale`, `ignore`, `anchor`, `keyTilt`, `stopTurn`, `tiltStep`, `grabRadius`, `objectSize`, `freePan`, `size`, `onChange` and `clock`. All timing comes from `clock`, so a test can pass its own and step the controller.

| Member | What it does |
|---|---|
| `state` | The current `{ yaw, tilt, roll, orientation, zoom, panX, panY, turning }`. |
| `set(next, final?, reason?)` | Changes any part of the state. |
| `play(seconds?)`, `pause()`, `toggle()` | Control Auto-turn, with an optional time limit in seconds. |
| `turnAxis`, `speed`, `tiltSpeed`, `rollSpeed` | With `turnAxis` set to `all`, set separate speeds for Tilt and Roll in degrees per second. Each defaults to the size of `speed`. The three rates drift as the view turns. |
| `front()`, `fit()`, `centre(animate?)` | Reset the angle to 0, reset the zoom to Fit, or move the object back to the middle. |
| `zoomAt(next, at?, final?)`, `zoomBy(factor, at?)` | Zoom about a given point, or else the anchor or the middle of the view. |
| `panBy(stepsX, stepsY)` | Pans by multiples of a fraction of the view's size. |
| `suspendTurn()`, `resumeTurn()`, `holdTurn()`, `releaseTurn()` | Pause and resume the turn. Calls are counted, so they can be nested. |
| `bind(view)`, `destroy()` | Attach input; release everything. |
| `anchor`, `ignore`, `keyTilt`, `stopTurn`, `tiltStep`, `grabRadius`, `objectSize`, `freePan` | Options that can be changed at any time. `freePan` (a share of the view's size, above 0) lets the view pan at any zoom level, including zoomed out; the view then takes every touch. |
| `fitScale`, `startZoom`, `setFitScale(n)`, `setStartZoom(zoom)` | The scale that zoom 1 stands for, and the opening zoom. |

## Buttons and links inside the view

The controller captures the pointer on the view, so without an exception a press on a button or link inside it would be treated as a drag and the click lost. A press on anything that matches `ignore` is left alone (no capture, drag or double tap), and the click goes through. The default selector, `DEFAULT_IGNORE`, is `button, a, input, select, textarea, label, [data-kazoku-ignore]`. Add `data-kazoku-ignore` to any other child that needs it.

`ignore` works with shadow DOM: it checks every element on the event's path, so a button in a component's open shadow root is left alone even though the event's target is the component. The contents of a closed shadow root are hidden, so only the component itself can match: mark the host.

```js
import { DEFAULT_IGNORE, DEFAULT_KEYS, DEFAULT_LIMITS, EVENT, LEVEL_STORAGE_KEY, TAG } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(DEFAULT_IGNORE);
console.log(JSON.stringify(DEFAULT_LIMITS));
console.log(TAG, EVENT, LEVEL_STORAGE_KEY);
console.log(Object.keys(DEFAULT_KEYS).join(" "));
// button, a, input, select, textarea, label, [data-kazoku-ignore]
// {"tiltMax":30,"rollMax":180,"zoomMin":0.1,"zoomMax":50}
// kazoku-view-controls kazoku-viewchange kazoku-view-controls
// yaw tilt zoom speed direction roll axis tiltDirection rollDirection tiltPace rollPace
```

## Zooming about your own point

The zoom buttons and keys have no pointer position, so they zoom about the middle of the view. If the middle of your scene is elsewhere, give the controls its position, in pixels from the middle of the view at Fit (`controls.anchor = { x: 60, y: -30 }`, or `anchor` on the controller). Zooming is centred on that point of the picture, which stays in place on screen however far the user zooms in.

## Camera functions

The camera is `{ yaw, tilt, zoom, panX, panY }`, and every gesture is a pure function of it. These functions can be imported on a server, and the controller itself uses them:

| Function or constant | What it does |
|---|---|
| `clamp(value, low, high)` | Limits a number to a range. |
| `wrapYaw(angle)` | Wraps an angle into [-180, 180). |
| `between(from, to, fraction)` | An intermediate camera between two, eased out; used for the Centre animation. |
| `zoomAbout(camera, next, at, limits?)` | Zooms to `next` while keeping the point `at` in place. |
| `clampPan(camera, size, object?)` | Limits the pan so that the object stays in view. |
| `pinchTo(start, a, b, centre, limits?)` | The camera for two fingers now at `a` and `b`. |
| `dragTurn(start, dx, dy, size, tips, limits?, step?, grabRadius?)` | Rotation from a one-pointer drag. A finger does not tilt. |
| `dragRoll(start, dx, size, grabRadius?)` | Roll from a sideways drag. Positive `dx` is clockwise, with the same degrees per pixel as rotation. |
| `degreesPerPixel(radius)` | Degrees of rotation per pixel of drag on a sphere with that radius on screen. |
| `wheelMove(event, page?)` | What one wheel event does: with Ctrl, Command or Alt it zooms, a plain wheel pans, and Shift pans sideways. A positive delta moves the picture up or left. |
| `wheelPanPixels(delta, deltaMode, page?)` | The number of pixels for one axis of a wheel event. A line is 16 pixels and a page is `page` pixels. |
| `wheelZoomFactor(deltaY, deltaMode, kind)` | The zoom factor for a wheel event. `kind` is `"pinch"` (the default: Ctrl or Command with the wheel) or `"wheel"` (Alt with a mouse wheel, about 1.2 times per notch). |
| `WHEEL_GESTURE_MS` | Wheel events less than this apart (300 ms) count as one scroll or swipe. |
| `TURN_ACROSS`, `TILT_ACROSS` | Degrees of rotation across the width of the view (180) and of tilt across its height (60). |
| `ZOOM_STEP`, `PAN_STEP`, `ZOOMED` | The factor of a zoom button (1.4), the step of the pan pad (a quarter of the view) and the zoom at or below which the view counts as not zoomed. |
| `PACES`, `PACE_FACTOR`, `parsePace`, `parseLevel` | The three old speed words (`slow`, `medium`, `fast`), still read from addresses, the levels (`basic`, `advanced`) and the parsers for the attributes. |

```js
import { PACE_FACTOR, PACES, PAN_STEP, TILT_ACROSS, TURN_ACROSS, ZOOMED, ZOOM_STEP, between, clamp, clampPan, degreesPerPixel, dragTurn, parseLevel, parsePace, pinchTo, wheelZoomFactor, wrapYaw, zoomAbout } from "@johnmorrisdotca/kazoku-ui/view-controls";

const camera = { yaw: 0, tilt: 0, zoom: 1, panX: 0, panY: 0 };
console.log(clamp(7, 0, 5), wrapYaw(190), wrapYaw(-190));
const zoomed = zoomAbout(camera, 2, { x: 50, y: 0 });
console.log(zoomed.zoom, zoomed.panX);
console.log(JSON.stringify(dragTurn(camera, 90, 0, { width: 360, height: 240 }, false)));
console.log(JSON.stringify(clampPan({ ...camera, zoom: 2, panX: 999 }, { width: 400, height: 300 })));
console.log(degreesPerPixel(100).toFixed(3), TURN_ACROSS, TILT_ACROSS, ZOOM_STEP, PAN_STEP, ZOOMED);
console.log(between(camera, { ...camera, yaw: 90 }, 1).yaw, typeof pinchTo, wheelZoomFactor(-100, 0) > 1);
console.log(PACES.join(" "), JSON.stringify(PACE_FACTOR), parsePace("fast"), parseLevel("advanced"), parseLevel("x"));
// 5 -170 170
// 2 -50
// {"yaw":45,"tilt":0}
// {"yaw":0,"tilt":0,"zoom":2,"panX":200,"panY":0}
// 0.573 180 60 1.4 0.25 1.05
// 90 function true
// slow medium fast {"slow":0.5,"medium":1,"fast":2} fast advanced undefined
```

The element's labels are in `WORDS` (English, Japanese and French). `wordsFor(language, over?)` returns them with any of your own applied, and `languageOf("ja-JP")` is `ja` and `languageOf("fr-CA")` is `fr` (anything else is English). See [Accessibility and labels](accessibility-and-labels.md).

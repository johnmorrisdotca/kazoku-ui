---
title: View controls
section: how-to
order: 2
description: "The view-controls element in full: what users get, every attribute, the event it sends, the keys and gestures, and the page address."
---

`<kazoku-view-controls>` adds rotate, tilt, zoom and pan controls to any 3D or zoomable view. It does not draw the scene. It reports the user's changes in one event, and your page applies them to a canvas, WebGL, SVG or CSS 3D.

![The demo at a desk's width: the Space Shuttle turned a little and tipped, with the bar under it](../images/hero-light.webp)

## What users get

- **A simple bar with two levels.** The default, `controls="basic"`, shows one slider and the Auto-turn axis chips (Angle, Tilt, Roll or All). The slider changes the axis selected by the chips (with All, it changes the angle). Next are Auto-turn, zoom out and in with a **zoom readout** (`2.4×`; tap it to return to Fit), Fit and a small More button. More adds the speed buttons (4 min, 2 min, 1 min and 30 s per turn), the turn direction, Front and the pan pad, and the choice is remembered.
- **Mouse and touch.** A left drag or a one-finger drag rotates the view at every zoom level (one finger does not tilt, so the page can still scroll at Fit). Shift with a drag, or a two-finger twist, rolls. The wheel or a two-finger swipe pans the view, and Shift with the wheel pans sideways. The wheel with Ctrl, Command or Alt, or a pinch, zooms about the pointer. To pan by dragging, hold Ctrl or Command, use the middle or right button, hold Space (the pointer becomes a hand) or drag with two fingers. A plain left drag does not change the roll. At Fit there is nowhere to pan, so the wheel scrolls the page. Once zoomed in, the wheel pans the view, and a new scroll that starts at the edge of the panning range scrolls the page again. With `free-pan`, all of these pan the view at any zoom level, including zoomed out, and the view takes every touch.
- **A pinch always goes to the view.** Over a bound view, a trackpad pinch (Ctrl or Command with the wheel) is captured at every zoom level, including both ends of the range, so the browser never zooms the whole page. Safari's pinch events (`gesturestart`, `gesturechange` and `gestureend`) are captured in the same way, and their scale zooms the view. At either end of the range, the plain wheel and Alt with the wheel can still scroll the page.
- **Speed on each axis.** Choose an axis, then pick its speed in More. All shows the speed for Angle. Choosing a speed on All sets the same multiplier for all three axes.
- **By default the speed buttons show the time for one full turn.** They are the family's [speed buttons](speed-buttons.md) at 0.125, 0.25, 0.5 and 1 times `speed`, labelled 4 min, 2 min, 1 min and 30 s (4分 to 30秒 under 1周 in Japanese). A screen reader says, for example, "The view turns once in 30 seconds", so that they are not confused with a clock's `1×` speed buttons. While the view is turning at the basic level, one small button shows "One turn in" above the time, and pressing it selects the next speed. The speed for Angle is stored in the `pace` attribute and in the address as `?pace=0.5`. For faster turns, list the speeds in `paces` (`paces="1 4 8"`). For 0.5×, 1× and 2×, use `pace-labels="multipliers"`.
- **Other controls never stop or reset the turn.** Zoom, tilt, pan, Fit and Front all leave Auto-turn running (Front only sets the angle to 0, and the turn continues from there). Dragging the angle slider or the view pauses the turn until the user lets go. Only the Auto-turn button stops it.
- **Choosing how to turn also starts the turn.** When the view is still, pressing an axis (Angle, Tilt, Roll or All), a direction (Left or Right) or a speed starts it turning, just as the Auto-turn button does, even for users who prefer reduced motion. While the view is turning, a press only changes how it turns. Values set by the page, read from the address or passed to `set()` do not start it.
- **Keys on the view:** the arrow keys rotate and tilt, Shift with Left or Right rolls, `+` and `-` zoom, and `0` or Home returns to Front and Fit.
- **Accessibility and languages:** English, Japanese and French labels, light and dark themes, 44 px touch targets (36 px with a mouse), a compact bar on phones, and no automatic turning for users who prefer reduced motion.
- **Centring.** Once the view is zoomed or panned, a **Centre** button (`中央`) returns the object to the middle, at Fit and the default angle, with a 0.25 second animation (instantly if the user prefers reduced motion). Pressing on the view stops the animation where it is. `element.centre()` does the same from code and ends with a change whose `reason` is `centre`. Panning is limited so that the object stays visible: the picture keeps covering the view or, with `object-size`, a quarter of the object stays in view.
- **Zoom readout.** It shows the view's `zoom` (1× is Fit), the only zoom number on the bar, and updates however the zoom changes. A screen reader announces it ("Zoom level 2.4×") once the zoom has settled, not at every step of a pinch. A single scroll gesture that is zooming stays with the view even if the zoom reaches its limit partway through, so the page does not jump. A new scroll at the limit scrolls the page.

## Use it

```html
<div id="scene" tabindex="0" style="height: 260px">Your scene</div>
<kazoku-view-controls for="scene" address controls="basic"></kazoku-view-controls>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  const bar = document.querySelector("kazoku-view-controls");
  bar.addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY, final } = event.detail;
    scene.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
    if (final) scene.dataset.settled = "yes";
  });
</script>
```

Put the element on the view or directly beside it, so that the two are on screen together. `for` names the element that receives pointer, pinch, wheel and key input. Give that element a `tabindex` if you want the keys to work. You can also set `element.view = someElement`.

## The event

`kazoku-viewchange` is dispatched on the element; it bubbles and crosses shadow roots. `event.detail` is the same object the controller's `onChange` gets:

| Field | Meaning |
|---|---|
| `yaw` | Degrees from -180 to 180: rotation about the vertical axis. Dragging right increases it. |
| `tilt` | Degrees, limited to plus or minus `tilt-max` (30). Dragging up increases it and tips the top away. Within the limit, Auto-turn swings it back and forth. With `tilt-max` 90 or more it rolls over the top, and `orientation` stays continuous. |
| `roll` | Degrees about the forward axis, limited to plus or minus `roll-max` (180). |
| `orientation` | The pose as a quaternion `{ x, y, z, w }`. Use it for drawing when a tumble rolls past a right angle, so that the up axis does not flip. |
| `zoom` | 0.1 to 50 (`zoom-min`, `zoom-max`), where 1 is Fit. Draw the scene at `zoom * fitScale`. |
| `panX`, `panY` | How far the picture is moved from the centre of the view, in CSS pixels. 0 at 1x and below, unless `free-pan` is on. |
| `turning` | True while Auto-turn is running. |
| `final` | False during a drag, a pinch, a slider movement or an automatic turn; true when the view has settled. Do expensive drawing on `final`, and the inexpensive transform on every event. |
| `reason` | What caused the change: `init`, `auto`, `drag`, `pinch`, `wheel`, `key`, `slider`, `zoom`, `pan`, `front`, `fit`, `centre`, `fit-scale`, `play`, `pause` or `set`. |

One `init` event is sent shortly after the element connects, with the starting view (from the attributes and the address). `element.state` is the current view at any time. The constants `TAG` and `EVENT` name the tag and the event.

## Attributes

| Attribute | What it does |
|---|---|
| `for` | The id of the view that receives input. Or set `element.view = someElement`. |
| `lang` | `en`, `ja` or `fr`. Default: the nearest ancestor's `lang`, else English. |
| `yaw`, `tilt`, `roll` | The starting angle, tilt and roll. |
| `zoom` | The starting zoom: `fit` (the default), or a scale where 1 is the scene's natural size. The view opens at that number divided by `fit-scale`. |
| `fit-scale` | The scale at which your page draws the scene at Fit (event `zoom` 1). Default 1. You can also call `element.setFitScale(n)` once the scene has been measured. |
| `ignore` | A CSS selector for elements inside the view that ignore gestures, so that clicks reach them. Default: `button, a, input, select, textarea, label, [data-kazoku-ignore]`. |
| `anchor` | `x,y`: the point that the + and - buttons and the keys zoom about, in CSS pixels from the centre of the view at Fit. |
| `key-tilt` | `drag` (the default: Arrow Up tilts like an upward drag) or `wheel` (Arrow Up tilts the opposite way, as scrolling up did before 0.13.0; the wheel now pans). |
| `stop-turn` | A press on the view, the wheel or a key stops the automatic turn. Off by default. Buttons and sliders never stop it. |
| `upright` | Keeps the view the right way up while it turns by itself, for views such as a solar system. Angle and Tilt each turn about one axis, Tilt swings back at least 10 degrees before a pole (80 degrees at most), All turns the angle only, and the roll changes only when the user chooses Roll. Off by default: with `tilt-max` 90 or more, Tilt goes over the pole and All tumbles. You can also pass `upright: true` to `createViewController` or `carryControls`. |
| `double-press` | A double-click or double tap zooms to 2× about that point, and the next one returns to 1×. `off` disables this. Before zooming, the view fires a cancelable `kazoku-doublepress` event (`DOUBLE_PRESS_EVENT`) whose `detail` is `{ x, y, zoom, next }`: the point, the current zoom and the zoom the built-in step would use. Call `preventDefault` to skip that step and use your own zoom levels. Any value other than `off` leaves it on. The controller has the same setting, `doublePress`. |
| `immersive` | For a view that fills the screen. The plain wheel zooms about the pointer, and a finger drag rotates and tilts the view instead of scrolling the page. The wheel with Ctrl, Command, Alt or Shift behaves as usual. Set the attribute, pass `immersive: true` to `carryControls`, or set `immersive` on the controller. `checkGestures(page, view, { immersive: true })` then tests the plain wheel as zoom and still tests Shift with the wheel as pan, so a test does not need to list `wheel-pan` in `lacks`. |
| `zooming` | How users may zoom. `always` (the default): the wheel with Ctrl, Command or Alt, a pinch, a double press, the buttons and the keys. `focus`: the wheel scrolls the page until the view has focus (from a press or Tab), then behaves like `always`. `buttons`: the wheel and pinch go to the page; the buttons, slider and keys still zoom. `none`: no user zoom (no wheel, pinch, double press or plus and minus keys), and the zoom buttons, slider and readout are hidden. Rotate, pan and Fit are not affected, and `set({ zoom })` from your code still zooms. `carryControls` takes the same attribute or a `zooming` option, and the controller has the same `zooming` setting. `parseZooming` and `ZOOMINGS` (from `view-controls`) parse and list the four values. |
| `tilt-step` | Rounds the tilt of a drag to a multiple of this many degrees. Default 0: no rounding. |
| `object-size` | `w,h`: the object's size at Fit in CSS pixels, when it is smaller than the view. Panning then keeps at least a quarter of it in view. |
| `free-pan` | Lets the view pan at any zoom level, including zoomed out, by up to this share of its size in either direction. Values above 0 and up to 4; the attribute alone, or any other value, means 0.5 (the centre can reach the edge). Use it for a 3D space whose zoom is far below 1, where the view could otherwise never pan. The view then takes every touch; a middle-button drag, Ctrl or Command with a drag, Space with a drag and the wheel pan at every zoom level; and the pan pad is shown. You can also set `element.freePan` (`freePan` on the controller). |
| `grab-radius` | Exact grab for a globe or other rotatable object: its radius on screen in CSS pixels at Fit, or `fit`. A drag then keeps the grabbed point under the pointer. |
| `autoplay` | Turns by itself from the start, unless the user prefers reduced motion. |
| `autoplay-for` | The number of seconds after which a turn stops by itself. It applies to turns started by `autoplay`, the Auto-turn button, a press of an axis, direction or speed, or `play()`. `play(seconds)` takes its own limit. |
| `speed` | Degrees per second at a pace of 1. Default 12, one turn in 30 seconds (30 before 0.33). A negative number turns to the left. |
| `direction` | The direction of Auto-turn for the angle, `left` or `right`. The Left and Right buttons set whichever axis is turning (all three when All is on). Stored in the address as `direction`. The user's choice, from the buttons or from the address the page opened with, is written to this attribute. If omitted, the sign of `speed` decides. |
| `axis` | The axis that Auto-turn drives: `angle` (the default), `tilt`, `roll` or `all`. `all` is a tumble, with three rates that drift so that the motion does not repeat. All four buttons are always on the bar. Stored in the address as `axis` (omitted for the starting axis). The user's choice, from the buttons or the address, is written to this attribute. |
| `tilt-direction`, `roll-direction` | The direction of those axes, `left` or `right`. Stored as `tiltDirection` and `rollDirection` when they differ from the starting directions. The user's choice, from the buttons or the address, is written to these attributes. |
| `pace` | Angle’s speed as a multiple of `speed`. The default is 1. The controls write the choice to this attribute and to `pace` in the address. |
| `tilt-pace`, `roll-pace` | The speeds for Tilt and Roll. Each starts at `pace` unless set separately. If the page leaves an attribute out, the controls remove it when that axis returns to Angle’s speed. The address uses `tiltPace` and `rollPace` for speeds that differ from the page’s settings. |
| `paces` | The speeds offered by the buttons: `0.125 0.25 0.5 1` by default. Any numbers work (`paces="1 4 8"`), with a turn time on each button by default. |
| `pace-labels="multipliers"` | Show 0.5×, 1× and 2× in More. Use `paces` to set your own multipliers. |
| `controls` | `basic` (the default) or `advanced`. The level the user chose with More is remembered in `localStorage` and takes precedence. Changing the attribute later changes the level immediately, and the host's `data-level` attribute gives the current level. |
| `layout` | `classic` (the default), `horizontal`, `vertical` or `compact`: see [Layouts and the zoom slider](layouts-and-zoom.md). |
| `storage` | The `localStorage` key where the level is stored (`kazoku-view-controls`). |
| `flat` | The view cannot rotate: there is no angle, tilt, Auto-turn or Front, and a drag pans it. |
| `tilt-max`, `roll-max`, `zoom-min`, `zoom-max` | The limits (30, 180, 0.1, 50). Below 90, tilt swings like a pendulum during Auto-turn; at 90 or more it goes over the top. |
| `sway` | `off` (the default), `gentle` or `more`. While the view is already moving (during an automatic turn or the glide back to centre), adds a slight drift in angle, tilt, roll and position, made of a few slow waves whose periods do not align, so it does not visibly repeat. The bar's angle does not include the drift, and neither does the address. A drag, pinch or slider movement fades it out, and it fades back in afterwards. There is none for users who prefer reduced motion, and a still view requests no animation frames. The state passed to `onChange` and `kazoku-viewchange` includes the drift, for drawing. The angle without it is `controller.state`, which a page that accumulates the change from frame to frame must use. The last frame of a movement is drawn without drift, so the picture settles on the chosen angle (a step of up to about a degree with `more`). |
| `address` | Stores the user's choices in the page address (`?yaw=40&tilt=10&zoom=2&pace=0.5&direction=left`). |
| `address-keys` | Renames the address keys: `yaw:a,zoom:z`. |
| `theme` | `light` or `dark`. Default: the page's colour scheme. |
| `overlay` | Places the bar over the bottom of a positioned parent. |

The methods are `play()`, `pause()`, `front()`, `fit()`, `centre()`, `set({ yaw, tilt, zoom, panX, panY })` and `setFitScale(n)`. The [controller](view-controller.md) behind the element is `controller`. `element.words = { front: "Home" }` replaces labels. Colours come from the custom properties `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`. The shadow parts are `bar`, `field`, `slider`, `button` and `zoom-slider` (on the zoom slider's field and input).

## The address

Only the user's choices are stored: angle, tilt, roll, the axis, the tilt and roll directions, zoom, the three speeds (`pace`, `tiltPace` and `rollPace`) and direction (`direction=left` or `direction=right`). A value equal to its starting value is removed from the address. For Angle, the starting value is 1 unless the page's `pace` attribute says otherwise, in which case a chosen 1 is stored as `pace=1`. A `speed` parameter used by your page is never touched. The pan (which is in pixels for one particular screen) and whether the view is turning are not stored.

```js
import { DEFAULT_KEYS, formatAddress, parseAddress, parseKeys } from "@johnmorrisdotca/kazoku-ui/view-controls";

const choices = { yaw: 40, tilt: 10, zoom: 2 };
console.log(formatAddress("?x=1", choices));
console.log(JSON.stringify(parseAddress("?yaw=40&tilt=x&zoom=2")));
console.log(JSON.stringify(DEFAULT_KEYS));
console.log(JSON.stringify(parseKeys("yaw:a,zoom:z")));
// ?x=1&yaw=40&tilt=10&zoom=2
// {"yaw":40,"zoom":2}
// {"yaw":"yaw","tilt":"tilt","zoom":"zoom","speed":"pace","direction":"direction","roll":"roll","axis":"axis","tiltDirection":"tiltDirection","rollDirection":"rollDirection","tiltPace":"tiltPace","rollPace":"rollPace"}
// {"yaw":"a","tilt":"tilt","zoom":"z","speed":"pace","direction":"direction","roll":"roll","axis":"axis","tiltDirection":"tiltDirection","rollDirection":"rollDirection","tiltPace":"tiltPace","rollPace":"rollPace"}
```

## Opening at the scene's natural size

Zoom 1 is Fit, however large that is on the page. Suppose a page draws its scene at `fitScale` (for example, 0.4 of natural size to fit the view) and should open at natural size. Set `zoom="1"` and give the controls the scale:

```js no-run
const controls = document.querySelector("kazoku-view-controls");
controls.setAttribute("zoom", "1"); // natural size
controls.setFitScale(0.4); // the scale the scene is drawn at when it fits
// the event's zoom is now 2.5; draw at event.detail.zoom * controls.fitScale
```

## Pose functions

The rotation calculations are pure functions in `view-controls`, without the DOM, for pages or tests that need the same numbers.

| Export | What it returns |
| --- | --- |
| `quatIdentity()` | The resting pose, `{ x: 0, y: 0, z: 0, w: 1 }`. |
| `quatFromEuler(yaw, tilt, roll)` | A pose from degrees: yaw about Y, then tilt about X, then roll about Z. |
| `eulerFromQuat(q)` | The yaw, tilt and roll that the sliders show for a pose. Tilt stays within 90 degrees. |
| `spinLocal(q, yaw, tilt, roll)` | `q` rotated by those angles about its own axes. Small steps pass through the poles without a jump. |
| `upVector(q)` | The view's up axis after applying `q`. |
| `pendulumTilt(phase, amplitude)` | The tilt during Auto-turn's swing, within `amplitude` degrees, so a limited tilt never goes over the top. |
| `tumbleRates(seconds, speed, signs, speeds?)` | Degrees per second on each axis for a tumble (`axis="all"`). Set `speeds.tiltSpeed` and `speeds.rollSpeed` for separate speeds. Each axis follows its own drifting wave, so the motion does not repeat. |
| `rateSign(value)` | -1 or 1: the direction of a rate (0 counts as 1). |
| `parseAxis(text)` | `angle`, `tilt`, `roll` or `all` from an attribute value, else `undefined`. |

## Why the tag is defined only if it is not already registered

`customElements.define` throws if a name is already registered. That can happen without any mistake in the page: two copies of this package, a script loaded twice, or a page that registered the tag to supply its own element. So `defineViewControls` (which the `define` import runs) calls `customElements.get` first, and the first registration wins. To register the class yourself, import `ViewControlsElement` from `view-controls/element`.

## Gestures and the gesture test

Every interactive view in the family uses the same gestures, so users only learn them once.

| Gesture | Action |
|---|---|
| Drag | Rotate (yaw) at every zoom level, and tilt with a mouse. A flat view, which cannot rotate, pans instead |
| Shift with a drag, or a two-finger twist | Roll |
| Ctrl or Command with a left drag, Space with a drag, a middle- or right-button drag, or a two-finger drag | Pan a zoomed view, or with `free-pan` a view at any zoom level |
| The wheel, Shift with the wheel, a two-finger swipe | Pan a zoomed view (at Fit the page scrolls) |
| Ctrl, Command or Alt with the wheel, a trackpad pinch, spreading or closing two fingers | Zoom about the pointer |
| Arrow keys, `+` and `-` | Rotate and tilt, zoom |
| A double-click on a zoomed view, Home or `0` | Fit (Home and `0` also return to the front) |

The controller handles all of these. A page that binds `<kazoku-view-controls>` (or calls `carryControls`) gets every row, and only has to apply `panX`, `panY`, `zoom`, `yaw`, `tilt` and `roll` from the change event. `panX` and `panY` are CSS pixels from the centre of the view, and the picture must move by exactly that much. On a Mac, Ctrl with a click opens the context menu. The controller suppresses the menu while a Ctrl or right-button drag is panning the view, and otherwise leaves it alone.

`checkGestures` in `@johnmorrisdotca/kazoku-ui/testing` tests this. It takes Playwright's `page` and the selector of the bound view. It performs each gesture with a real mouse and keyboard (two-finger gestures with pointer events), reads the view from the controls' change events and checks that each gesture changed the view as the table says. For pans it also takes screenshots and checks that the picture moved by as many pixels as the controls report, so a page that ignores the pan fails. The view needs a `tabindex` for the keyboard rows. One error lists every gesture that failed.

It also works for a view that has built-in controls from `carryControls` and no `<kazoku-view-controls>` on the page. Such an element sends the same `kazoku-viewchange` events (they do not bubble, and are not sent while a bar is bound) and has `controller`, `state` and `pause` for the test to read (each only if the element has no property of that name already). `checkGestures` reads the element itself when the page has no bar; you can also pass the element's selector as `controls`.

A view that creates its own controller (`createViewController(...).bind(view)`), with no bar and no `carryControls`, exposes no event, `controller` or `state` for the test to read. Pass the controller's path from `window` in the `controller` option (`"earth.controller"`, or an object that has it as `controller`). The test then reads `controller.state` after each gesture and sets the view with `controller.set`, so your page does not need to send `kazoku-viewchange`. Without events there is no change `reason` to check; all other checks, including the screenshots, are the same.

If your page keeps the controller in a closure, expose it as a property of `window` for the test (the demo's `own-controller.html` sets `window.ownView`). The test never guesses where the controller is. With no bar, `controls` or `controller`, it reads the view element and, if that has no controller, tells you what to pass. Pages with a bar are not affected.

If a view's Fit is not zoom 1 (for example, with `zoom-max` 0.8 the default start of 1 is beyond the maximum), pass its Fit zoom as `startZoom`: `checkGestures(page, "#earth", { controller: "views.earth", startZoom: 0.4 })`. Every zoom level the test sets, and every zoom change it expects, is a multiple of `startZoom`, so the maximum must be at least 2.2 times `startZoom`. The pans are tested at 3 times `startZoom` unless the `zoom` option says otherwise.

If a view intentionally cannot rotate or roll, such as a flat map, list the missing gestures with a reason in `lacks`; nothing is skipped silently. `GESTURES` lists the names, `GESTURE_NAMES` their order, and `bestShift` is the search used by the screenshot comparison.

```js no-run
import { checkGestures } from "@johnmorrisdotca/kazoku-ui/testing";

await checkGestures(page, "#view");
await checkGestures(page, "#earth", { controller: "views.earth" }); // a view that binds its own controller, with no bar
await checkGestures(page, "#map", { lacks: { turn: "a flat map", roll: "a flat map", "key-turn": "a flat map" } });
```

## Related

To control a view without the element, see [The view controller and its arithmetic](view-controller.md). The rule that the surface under the pointer follows the pointer is described in the repository's [drag rule](../drag-rule.md).

## At a glance

`<kazoku-view-controls>` rotates, tilts, zooms and pans a view that your page draws: it reports the view, and your page draws it. The sections above cover every attribute, the event, the address and the gesture test.

- **A simple bar with two levels.** `controls="basic"` (the default) shows the angle slider, Auto-turn, zoom out and in with a **zoom readout** (`2.4×`; tap it for Fit), Fit and More. More, or `controls="advanced"`, adds the turn speeds, Left and Right, Front and, when zoomed in, the pan pad. The user's choice with More is remembered and overrides the attribute.
- **Auto-turn** usually shows how long one turn takes (4 min to 30 s). The user chooses each axis’s speed and direction, which are kept in the attributes and the address. Other controls never stop or reset the turn; only the Auto-turn button stops it. If the view is still, pressing an axis, direction or speed also starts it turning. Nothing is drawn while the view is off screen or the tab is hidden.
- **The wheel pans the view** once it is zoomed in; at Fit it scrolls the page.

  | Gesture | How |
  |---|---|
  | Rotate | Drag |
  | Tilt | Drag up or down |
  | Roll | Shift with a drag, or a two-finger twist |
  | Pan | The wheel, Shift with the wheel, Ctrl or Command with a drag, Space with a drag, a middle- or right-button drag, or a two-finger drag |
  | Zoom | Ctrl, Command or Alt with the wheel, or a pinch |
  | Keys | The arrow keys rotate and tilt, `+` and `-` zoom |
  | Fit | A double-click when zoomed in, or Home or 0 |

  Every row works the same way on every page that binds the controls. A package tests this with `await checkGestures(page, "#view")` from `@johnmorrisdotca/kazoku-ui/testing` ([the gesture test](#gestures-and-the-gesture-test)).

- **Four layouts** (`layout`: classic, horizontal, vertical, compact) and a **zoom slider** with marks: see [Layouts and the zoom slider](layouts-and-zoom.md) and the [layouts demo](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html).
- English, Japanese and French labels, light and dark themes, 44 px touch targets (36 px with a mouse), a compact bar on phones, and no automatic turning for users who prefer reduced motion.

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/layouts-dark.webp">
<img alt="The four layouts side by side, each below a rotated Space Shuttle. Horizontal: a row with an Angle slider, Auto-turn and More, and below it a Zoom slider marked 0.1×, 1×, 10× and 50× with zoom out, the readout 1.6×, zoom in and Fit. Vertical: a column beside the view with Auto-turn and More at the top, then the Angle slider, the Zoom slider with its marks, and zoom out, 1.6×, zoom in and Fit. Compact: one short row of Auto-turn, zoom out, 1.6×, zoom in and More, shown opened with the zoom slider and Fit, angle and tilt, the three speeds, Front and the pan pad. Classic: the original bar. Each has its code and a Copy button." src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/layouts-light.webp" width="720">
</picture>

### In plain HTML

```html
<div id="scene" tabindex="0" style="height: 320px">...your scene...</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY } = event.detail;
    scene.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
  });
</script>
```

Put the element on the view or beside it. `for` names the element that receives input (pointer, pinch, wheel and keys). Give it a `tabindex` so that the keys work, and make it the size of the view. With `overlay`, the bar sits over the bottom of its positioned parent.

More guides: [using it in a framework](frameworks-and-csp.md) (a ref and one listener); [without the element](view-controller.md) (`createViewController`: the same behaviour with no markup, buttons inside the view, zooming about your own point, Centre, keys and wheel); [an element with built-in controls](element-controls.md) (`carryControls`); [the drag rule and exact grab](../drag-rule.md); [opening at the scene's natural size](#opening-at-the-scenes-natural-size).

## The event at a glance

`kazoku-viewchange` is dispatched on the element (it bubbles and crosses shadow roots). `event.detail`, which is also the first argument of `onChange`, has these fields:

| Field | Meaning |
|---|---|
| `yaw` | Degrees from -180 to 180: rotation about the vertical axis. Dragging right increases it. |
| `tilt` | Degrees, limited to plus or minus `tilt-max` (30). Dragging up increases it and tips the top away. |
| `zoom` | 0.1 to 50 (`zoom-min`, `zoom-max`), where 1 is Fit. Draw the scene at `zoom * fitScale`. |
| `panX`, `panY` | How far the zoomed picture is moved from the centre of the view, in CSS pixels; 0 at 1x. |
| `turning` | True while Auto-turn is running. |
| `final` | False during a drag, a pinch, a slider movement or an automatic turn; true when the view has settled. Do expensive drawing on `final`, and the inexpensive transform on every event. |
| `reason` | What caused the change: `init`, `auto`, `drag`, `pinch`, `wheel`, `key`, `slider`, `zoom`, `pan`, `front`, `fit`, `centre`, `fit-scale`, `play`, `pause` or `set`. |

One `init` event is sent shortly after the element connects, with the starting view (from the attributes and the address). `element.state` is the current view at any time.

### The main attributes

The [full table above](#attributes) has every attribute (including `ignore`, `anchor`, `key-tilt`, `stop-turn`, `tilt-step`, `object-size`, `grab-radius`, `autoplay-for` and `storage`), as well as the methods, colours and parts.

| Attribute |  |
|---|---|
| `for` | The id of the view that receives input. Or set `element.view = someElement`. |
| `lang` | `en`, `ja` or `fr`. Default: the nearest ancestor's `lang`, else English. |
| `yaw`, `tilt`, `zoom` | The starting angle, tilt and zoom (`fit`, the default, or a number where 1 is the scene's natural size, used with `fit-scale`). |
| `speed` | Degrees per second at a pace of 1 (12). A negative number turns to the left. |
| `direction`, `pace` | Angle’s Auto-turn direction (`left` or `right`) and its speed as a multiple of `speed` (1). The user's choice, from the buttons or the address, is written to these attributes and stored in the address; it is never treated as the page's own starting value. |
| `tilt-pace`, `roll-pace` | The speeds for Tilt and Roll. |
| `paces` | The speeds offered by the buttons, `0.125 0.25 0.5 1` by default. |
| `pace-labels="multipliers"` | Show 0.5×, 1× and 2× in More. Use `paces` to set your own multipliers. |
| `controls`, `layout` | `basic` or `advanced`; `classic`, `horizontal`, `vertical` or `compact`. |
| `autoplay` | Turns by itself from the start, unless the user prefers reduced motion. |
| `flat` | The view cannot rotate: a drag pans it. |
| `tilt-max`, `zoom-min`, `zoom-max` | The limits (30, 0.1, 50). |
| `address`, `address-keys` | Stores the user's choices in the page address (`?yaw=40&zoom=2&pace=0.5&direction=left`), optionally under other keys (`yaw:a,zoom:z`). Only the user's choices are stored: see [the address](#the-address). |
| `theme`, `overlay` | `light` or `dark`; place the bar over the bottom of a positioned parent. |

`define` registers the tag only if it is not already registered, so two copies of the package on one page do not throw: [why](#why-the-tag-is-defined-only-if-it-is-not-already-registered).

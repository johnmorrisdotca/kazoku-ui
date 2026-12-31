# @johnmorrisdotca/kazoku-ui API reference

Every export of @johnmorrisdotca/kazoku-ui 2.8.0, one section for each entry point, written by `pnpm docs:api` from the built declarations. Do not edit it by hand: `pnpm docs:check` fails when it is out of date. The guides are in [docs/guides](guides/getting-started.md).

## `@johnmorrisdotca/kazoku-ui`

1 value and 1 type.

```js
import { PARTS } from '@johnmorrisdotca/kazoku-ui';
```

### PARTS

*constant*. The subpaths of the parts, in the order they were added.

```ts
const PARTS: readonly ["view-controls", "theme-switch", "language-picker", "address-state", "save-image", "speed-buttons", "embed-panel", "renderer", "testing", "replay-bar", "options-window", "print", "wide-layout", "full-screen", "detail-view", "page-frame", "interface", "clock", "pan-zoom", "stack-layout", "scene", "body-label", "collection-picker", "menu", "search-box", "time-scrubber", "recent-searches", "ruby", "choice-buttons", "filter-bar", "favourites"];
```

### Part

*type*

```ts
type Part = (typeof PARTS)[number];
```

## `@johnmorrisdotca/kazoku-ui/view-controls`

64 values and 26 types.

```js
import { between, carryControls, clamp, clampPan, COMMON_ZOOMS, createViewController, DEFAULT_IGNORE, DEFAULT_KEYS, DEFAULT_LIMITS, degreesPerPixel, DOUBLE_PRESS_EVENT, dragRoll, dragTurn, eulerFromQuat, EVENT, formatAddress, languageOf, LAYOUTS, LEVEL_STORAGE_KEY, MARK_GAP, PACE_FACTOR, PACES, PAN_STEP, parseAddress, parseAxis, parseKeys, parseLayout, parseLevel, parsePace, parseZooming, pendulumTilt, pinchTo, quatFromEuler, quatIdentity, rateSign, readLimits, SHOW_EVENT, SLIDER_STEP, SNAP_PX, spinLocal, TAG, TILT_ACROSS, tumbleRates, TURN_ACROSS, upVector, WHEEL_GESTURE_MS, wheelMove, wheelPanPixels, wheelZoomFactor, WIDE, WORDS, wordsFor, wrapYaw, ZOOM_STEP, zoomAbout, zoomAtPosition, ZOOMED, ZOOMINGS, zoomMarks, zoomPosition, zoomSnap, zoomStep, zoomText, zoomToMark } from '@johnmorrisdotca/kazoku-ui/view-controls';
```

### between

*function*. The camera `fraction` of the way (0 to 1) from `from` to `to`, eased out: fast at first, slow at the end.

```ts
function between(from: Camera, to: Camera, fraction: number): Camera;
```

### carryControls

*function*. Adds the shared view gestures to `element`. Call it from `connectedCallback`. A drag turns the view, two fingers pinch, Ctrl or Command with the wheel zooms about the pointer, and a plain wheel moves the view or, at Fit, scrolls the page. The arrow keys, + and -, 0 and Home work once the element has focus, so it gets `tabindex="0"` unless it has one (also when a bar was bound to it first). `touch-action` follows the zoom, and an inline element is made a block, because touch gestures would not reach it otherwise. Nothing moves by itself, so there is nothing to disable for reduced motion.

The element's attributes are read now and watched. `controls="none"` turns the gestures off. `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` override the `limits` option, which overrides `DEFAULT_LIMITS`. `immersive` (the attribute, or `immersive: true`) makes a plain wheel zoom about the pointer and a finger drag turn and tip; a bound bar follows it (`CARRY_EVENT`). `double-press="off"` (or `doublePress: false`) disables the double-tap zoom. Each is read again only when its attribute changes, so a value set directly on the controller survives a later `zoom-min` change. A `<kazoku-view-controls>` for the same element takes over while it is there. The bar has its own `double-press`; the element's applies only to the element's own gestures, which are off while a bar is bound.

```ts
function carryControls(element: HTMLElement, options: CarryOptions): ElementControls;
```

### clamp

*constant*

```ts
const clamp: (value: number, low: number, high: number) => number;
```

### clampPan

*function*. Limits the pan so the object cannot be dragged out of sight. By default the object is the picture, which fills the view at Fit. At zoom z it may move (z - 1) / 2 of the view's size either way, so it still covers the view. If the object is smaller than the view, pass `object` (its size at Fit in CSS pixels). Once zoomed in, it may move until only a quarter of it is still in view, whatever the view's size. To allow movement at any zoom (for a 3D space whose zoom is far below 1), pass `free`, a fraction of the view's size. The view may then move that fraction of its width and height either way at every zoom, and never less than the limits above.

```ts
function clampPan(camera: Camera, size: Size | undefined, object?: Size, free?: number): Camera;
```

### COMMON_ZOOMS

*constant*. Candidate zooms for marks, in order of priority. When two are too close for both labels, the earlier one is kept.

```ts
const COMMON_ZOOMS: readonly number[];
```

### createViewController

*function*

```ts
function createViewController(options?: ViewControllerOptions): ViewController;
```

### DEFAULT_IGNORE

*constant*. The default `ignore` selector: the page's own controls inside the view.

```ts
const DEFAULT_IGNORE = "button, a, input, select, textarea, label, [data-kazoku-ignore]";
```

### DEFAULT_KEYS

*constant*

```ts
const DEFAULT_KEYS: AddressKeys;
```

### DEFAULT_LIMITS

*constant*. The default limits. Zooming does not draw more pixels (the canvas size is fixed), so the zoom range is wide: 0.1 to 50 times Fit. A package passes its own `zoomMax` where its detail runs out.

```ts
const DEFAULT_LIMITS: Limits;
```

### degreesPerPixel

*constant*. Degrees of turn per pixel of drag for an object with an on-screen radius of `radius` pixels. A point at the centre of a sphere's face then moves one pixel, so it stays under the pointer.

```ts
const degreesPerPixel: (radius: number) => number;
```

### DOUBLE_PRESS_EVENT

*constant*. Fired on the view before a double press zooms. Cancel it to keep the current zoom and zoom your own way.

```ts
const DOUBLE_PRESS_EVENT = "kazoku-doublepress";
```

### dragRoll

*function*. A sideways drag that rolls about the view axis. Positive `dx` rolls clockwise, so the surface above the middle moves with the pointer. The degrees per pixel are the same as a turn (`dragTurn`).

```ts
function dragRoll(start: Camera, dx: number, size: Size, grabRadius?: number): number;
```

### dragTurn

*function*. The camera after a one-pointer turning drag of `dx` and `dy` pixels in a view of `size`. The tilt changes only if `tips` is true (a finger drag normally leaves vertical movement to page scrolling). A `step` above 0 rounds the tilt to a multiple of it. A `grabRadius` above 0 is the on-screen radius, in pixels, of a globe or other turnable object. Both axes then turn so that a point at the centre of its face follows the drag (`degreesPerPixel`), instead of turning a fixed angle across the view.

```ts
function dragTurn(start: Camera, dx: number, dy: number, size: Size, tips: boolean, limits?: Limits, step?: number, grabRadius?: number): Pick<Camera, "yaw" | "tilt">;
```

### eulerFromQuat

*function*. The slider values (yaw, tilt and roll) for a quaternion. Tilt stays within a right angle, but the quaternion itself does not flip.

```ts
function eulerFromQuat(q: Quat): {
    yaw: number;
    tilt: number;
    roll: number;
};
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-viewchange";
```

### formatAddress

*function*. Returns a query string (with its `?`, or empty) that stores `choices` and keeps every other parameter of `search`. A choice at its starting value is left out, so an unchanged view has a plain address. Set `leaveYaw` while the view turns by itself to leave the angle, tilt and roll in the address as they are (they would change every frame). `startZoom` is the zoom the view opens at (1, Fit, unless the page starts elsewhere). `startPace` is the pace the page starts at (1 unless the page sets another). Only that pace is left out, so a page that starts at 1440 still stores a chosen 1. `starts` gives the page's starting axis and directions for Tilt and Roll. By default these are `angle` and `right`.

```ts
function formatAddress(search: string, choices: AddressChoices, keys?: AddressKeys, leaveYaw?: boolean, startZoom?: number, startPace?: number, starts?: Pick<AddressChoices, "axis" | "tiltDirection" | "rollDirection">): string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### LAYOUTS

*constant*

```ts
const LAYOUTS: readonly Layout[];
```

### LEVEL_STORAGE_KEY

*constant*. The default localStorage key for the chosen level. The `storage` attribute sets another.

```ts
const LEVEL_STORAGE_KEY = "kazoku-view-controls";
```

### MARK_GAP

*constant*. The least distance between two marks, as a share of the slider's length, so their labels never touch.

```ts
const MARK_GAP = 0.18;
```

### PACE_FACTOR

*constant*

```ts
const PACE_FACTOR: Record<Pace, number>;
```

### PACES

*constant*

```ts
const PACES: readonly Pace[];
```

### PAN_STEP

*constant*. The pan pad moves the view by this fraction of the view's size.

```ts
const PAN_STEP = 0.25;
```

### parseAddress

*function*. Read the choices from a query string (`?yaw=40`, with or without the `?`). Missing or invalid values are left out of the result.

```ts
function parseAddress(search: string, keys?: AddressKeys, limits?: Limits): Partial<AddressChoices>;
```

### parseAxis

*constant*. Parses an axis from an attribute or the address, ignoring case and surrounding spaces. Returns `undefined` for anything else.

```ts
const parseAxis: (text: string | null | undefined) => TurnAxis | undefined;
```

### parseKeys

*function*. Parse the `address-keys` attribute. `yaw:a,tilt:b` renames those two keys and keeps the default for the rest.

```ts
function parseKeys(text: string | null): AddressKeys;
```

### parseLayout

*constant*. Returns `text` if it names a layout, otherwise `classic`.

```ts
const parseLayout: (text: string | null | undefined) => Layout;
```

### parseLevel

*constant*

```ts
const parseLevel: (text: string | null | undefined) => Level | undefined;
```

### parsePace

*constant*

```ts
const parsePace: (text: string | null | undefined) => Pace | undefined;
```

### parseZooming

*constant*. Parses a `zooming` value from an attribute or the address, ignoring case and surrounding spaces. Anything else, or no value, is `always`.

```ts
const parseZooming: (text: string | null | undefined) => Zooming;
```

### pendulumTilt

*constant*. A tilt that swings between plus and minus `amplitude` degrees. `phase` is the position in the swing, in radians. It reverses at each end, so a limited tilt never rolls over.

```ts
const pendulumTilt: (phase: number, amplitude: number) => number;
```

### pinchTo

*function*. The camera for two fingers now at `a` and `b`. The change in their distance zooms about where the pinch began, their midpoint drags the view, and a twist rolls it about the view axis. `centre` is the view's centre in client pixels. With `free`, the view may move at any zoom, so dragging works when zoomed out too.

```ts
function pinchTo(start: PinchStart, a: Point, b: Point, centre: Point, limits?: Limits, free?: boolean): Camera;
```

### quatFromEuler

*function*. The quaternion for yaw about Y, then tilt about X, then roll about Z, in degrees. Past a right angle the angles jump, so a tumble that rolls over keeps its quaternion and uses the angles only for the sliders.

```ts
function quatFromEuler(yaw: number, tilt: number, roll: number): Quat;
```

### quatIdentity

*constant*

```ts
const quatIdentity: () => Quat;
```

### rateSign

*constant*. The sign of a rate, -1 or 1. Zero and anything that is not a number give 1.

```ts
const rateSign: (value: number) => number;
```

### readLimits

*function*. Reads the limits from an element's attributes `tilt-max`, `roll-max`, `zoom-min` and `zoom-max`, falling back to `base` for any that is missing or not a positive number. `zoomMin` is at most 1, and `zoomMax` is at least `zoomMin`.

```ts
function readLimits(get: (name: string) => string | null | undefined, base?: Limits): Limits;
```

### SHOW_EVENT

*constant*. Tells a bound bar the view the element is showing now. `detail` is a partial view (`yaw`, `tilt`, `zoom`, and `roll`, `panX`, `panY` when the element has them). The bar applies it and does not send `kazoku-viewchange`.

```ts
const SHOW_EVENT = "kazoku-viewshow";
```

### SLIDER_STEP

*constant*. One key press on the slider multiplies or divides the zoom by this: finer than a press of + or -.

```ts
const SLIDER_STEP = 1.1;
```

### SNAP_PX

*constant*. How close to a mark, in pixels, a drag must end to snap to it.

```ts
const SNAP_PX = 8;
```

### spinLocal

*function*. Turn `q` by `yaw`, `tilt` and `roll` degrees about its own axes (Y, X, then Z). Small steps stay continuous through the poles: the up vector never jumps.

```ts
function spinLocal(q: Quat, yaw: number, tilt: number, roll: number): Quat;
```

### TAG

*constant*

```ts
const TAG = "kazoku-view-controls";
```

### TILT_ACROSS

*constant*

```ts
const TILT_ACROSS = 60;
```

### tumbleRates

*function*. Degrees a second for a tumble. The three rates differ, and each drifts on its own incommensurate wave, so the motion does not repeat. `speed` is the size of the angle's rate. Tilt and Roll use it too unless given separate speeds. A sign below 0 reverses that axis.

```ts
function tumbleRates(seconds: number, speed: number, signs: TumbleSigns, speeds?: {
    tiltSpeed?: number;
    rollSpeed?: number;
}): TumbleSigns;
```

### TURN_ACROSS

*constant*. Degrees of turn for a drag across the view's whole width (half a turn), and of tilt across its whole height.

```ts
const TURN_ACROSS = 180;
```

### upVector

*function*. The view's up axis after `q`.

```ts
function upVector(q: Quat): Vec3;
```

### WHEEL_GESTURE_MS

*constant*. Wheel steps closer together than this, in milliseconds, belong to one turn of the wheel or one swipe (with its glide).

```ts
const WHEEL_GESTURE_MS = 300;
```

### wheelMove

*function*. What one wheel event should do. With Ctrl, Command or Alt it zooms about the pointer (a trackpad pinch arrives as Ctrl and small steps). A plain wheel moves the view, and Shift with the wheel moves it sideways. A positive delta moves the picture up or to the left, the way a page scrolls.

```ts
function wheelMove(event: {
    deltaX: number;
    deltaY: number;
    deltaMode: number;
    shiftKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
}, page?: number): {
    zoom: boolean;
    panX: number;
    panY: number;
};
```

### wheelPanPixels

*constant*. The distance in pixels for one axis of a wheel or a swipe. A line is 16 pixels and a page is `page` pixels. The sign is the same as the event's.

```ts
const wheelPanPixels: (delta: number, deltaMode: number, page?: number) => number;
```

### wheelZoomFactor

*constant*. The zoom factor for a wheel event. Scrolling up (a negative `deltaY`) zooms in. `deltaMode` 1 is lines and 2 is pages. `kind` `"pinch"` (the default) is a trackpad's pinch, which arrives as Ctrl and the wheel in small steps. `"wheel"` is Alt and a mouse wheel, whose steps are larger (about 100 pixels a notch), so one notch zooms about 1.2 times, close to the + key, and one such event never zooms more than 2 times either way.

```ts
const wheelZoomFactor: (deltaY: number, deltaMode: number, kind?: "pinch" | "wheel") => number;
```

### WIDE

*constant*. When the range spans a factor of `WIDE` or more, powers of ten get marks first, nearest Fit first, so 0.1 to 100 shows 0.1×, 1×, 10× and 100×, not 1×, 4× and 16×.

```ts
const WIDE = 100;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, ViewWords>;
```

### wordsFor

*constant*. The words for a language, with your overrides applied.

```ts
const wordsFor: (language: Language, overrides?: Partial<ViewWords>) => ViewWords;
```

### wrapYaw

*constant*. Wraps an angle to [-180, 180).

```ts
const wrapYaw: (angle: number) => number;
```

### ZOOM_STEP

*constant*. A zoom button multiplies the zoom by this.

```ts
const ZOOM_STEP = 1.4;
```

### zoomAbout

*function*. Zooms to `next` (clamped to the limits), keeping the point `at` (pixels from the view's centre) fixed. At Fit or below the view is centred again, unless it may move at any zoom (`free`).

```ts
function zoomAbout(camera: Camera, next: number, at: Point, limits?: Limits, free?: boolean): Camera;
```

### zoomAtPosition

*function*. The zoom at a position on the slider, 0 to 1.

```ts
function zoomAtPosition(at: number, min: number, max: number): number;
```

### ZOOMED

*constant*. At or below this zoom the view counts as not zoomed (the pan pad is hidden and the page may scroll).

```ts
const ZOOMED = 1.05;
```

### ZOOMINGS

*constant*

```ts
const ZOOMINGS: readonly Zooming[];
```

### zoomMarks

*function*. The slider's marks for the range `min` to `max`, in order: both ends, then the common zooms inside that keep `gap` from every other mark. None when there is no range.

```ts
function zoomMarks(min: number, max: number, gap?: number): ZoomMark[];
```

### zoomPosition

*function*. The position of a zoom on the slider, from 0 at `min` to 1 at `max`, limited to that range.

```ts
function zoomPosition(zoom: number, min: number, max: number): number;
```

### zoomSnap

*function*. Snaps to a mark within `tolerance` (a fraction of the slider's length, `SNAP_PX` divided by the length in pixels). Otherwise returns `zoom`.

```ts
function zoomSnap(zoom: number, marks: readonly ZoomMark[], min: number, max: number, tolerance: number): number;
```

### zoomStep

*function*. The zoom after an arrow key: one `SLIDER_STEP` up or down, limited to the range. It stops at a mark that the step would pass, so 1.9× goes to 2×, and the next press continues from there.

```ts
function zoomStep(zoom: number, marks: readonly ZoomMark[], direction: 1 | -1, min: number, max: number, factor?: number): number;
```

### zoomText

*constant*. Formats a zoom for the readout: `1×`, `2.4×`. Below 1 it keeps two significant figures, so a small zoom never shows as `0×`.

```ts
const zoomText: (zoom: number) => string;
```

### zoomToMark

*function*. For Page Up and Page Down: the next mark above (`direction` 1) or below (-1) the current zoom, or the end of the range.

```ts
function zoomToMark(zoom: number, marks: readonly ZoomMark[], direction: 1 | -1, min: number, max: number): number;
```

### AddressChoices

*interface*

```ts
interface AddressChoices {
    yaw: number;
    tilt: number;
    zoom: number;
    /** Angle's auto-turn speed as a multiple of the element's `speed`. */
    pace?: number;
    /** The speeds for Tilt and Roll. Omit to keep a key, or pass `null` to remove it. */
    tiltPace?: number | null;
    rollPace?: number | null;
    /** The Auto-turn direction. `formatAddress` writes a direction, removes the key for `null` (the page's own starting direction), and leaves the key unchanged when this is omitted. */
    direction?: Direction | null;
    roll?: number;
    /** The axis of Auto-turn. The starting axis is left out of the address. When omitted, the key is unchanged. */
    axis?: TurnAxis | null;
    /** Tilt's direction. `null` removes it from the address; when omitted, the key is unchanged. */
    tiltDirection?: Direction | null;
    /** Roll's direction. `null` removes it from the address; when omitted, the key is unchanged. */
    rollDirection?: Direction | null;
}
```

### AddressKeys

*interface*

```ts
interface AddressKeys {
    yaw: string;
    tilt: string;
    zoom: string;
    /** No longer used, because a plain drag always turns (since 0.26.0). `formatAddress` removes an old `drag` from the address. */
    drag?: string;
    /** The key for the auto-turn speed, a number such as `0.5` or `2` (the starting speed is left out of the address). `pace` by default, so that it does not clash with a page's own `speed` parameter (for a clock or a replay). */
    speed?: string;
    /** The key for the Auto-turn direction, `left` or `right`. `direction` by default. */
    direction?: string;
    /** The key for the roll, in degrees. `roll` by default. */
    roll?: string;
    /** The key for the axis of Auto-turn. `axis` by default. */
    axis?: string;
    /** The key for the direction of tilt's auto-turn. `tiltDirection` by default. */
    tiltDirection?: string;
    /** The key for the direction of roll's auto-turn. `rollDirection` by default. */
    rollDirection?: string;
    /** The keys for the tilt and roll speeds. `tiltPace` and `rollPace` by default. */
    tiltPace?: string;
    rollPace?: string;
}
```

### Camera

*interface*. The values a gesture or a control changes. `panX` and `panY` are CSS pixels from the centre of the view.

```ts
interface Camera {
    yaw: number;
    tilt: number;
    /** Degrees about the view's forward axis. 0 when omitted. */
    roll?: number;
    zoom: number;
    panX: number;
    panY: number;
}
```

### CarryOptions

*interface*

```ts
interface CarryOptions extends Omit<ViewControllerOptions, "onChange"> {
    /** Draws the state. Changes from the element's drag, pinch, wheel and keys all arrive here. */
    onChange: (state: ViewState, info: ChangeInfo) => void;
    /** Whether the controls are on when the element has no `controls` attribute. True by default; pass false for a still picture. `controls="none"` always turns them off. */
    on?: boolean;
}
```

### ChangeInfo

*interface*

```ts
interface ChangeInfo {
    /** False for each step of a drag, pinch, slider move or automatic turn; true for a finished change (a button, release, key or wheel step). */
    final: boolean;
    /** What caused the change: "set", "init", "auto", "drag", "pinch", "slider", "wheel", "key", "zoom", "pan", "front", "fit", "fit-scale", "centre", "play" or "pause". */
    reason: string;
}
```

### Clock

*interface*

```ts
interface Clock {
    request(callback: (now: number) => void): number;
    cancel(id: number): void;
}
```

### ElementControls

*interface*

```ts
interface ElementControls {
    /** The controller that handles the gestures, for the element's own `set`, `fit` and `state`. */
    readonly controller: ViewController;
    /** Changes the package's own limits after setup, for a view whose level of detail changes (new map tiles load, or the camera is attached to a moving body). The attributes `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` still override them. A zoom outside the new limits is clamped, and a bound bar receives the new limits (`CARRY_EVENT`). */
    setLimits(limits: Partial<Limits>): void;
    /**
     * Tells the controls the view the element is now showing, after the element moved it (for example to a chosen place, not by a drag). The controller applies it without calling `onChange`.
     * While a bar is bound, the element also sends `SHOW_EVENT`, so the bar's next change keeps this yaw and tilt.
     */
    show(view: Partial<ViewState>): void;
    /** Removes the gestures and destroys the controller. Call it in `disconnectedCallback`. */
    unbind(): void;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### Layout

*type*. The layout of the controls (the `layout` attribute). `classic`, the default, is the bar as it was in 0.10 and earlier. `horizontal` is a bar under the view with the zoom slider. `vertical` is a column beside the view. `compact` is one short row for a card or a phone, with the rest behind More. The level (`controls`) sets what is shown, and the layout sets where.

```ts
type Layout = "classic" | "horizontal" | "vertical" | "compact";
```

### Level

*type*. `basic`, the default, has turn, zoom with its readout, Fit and Auto-turn, and the speed while the view turns. `advanced` adds the speed buttons, the turn direction, Front and the pan pad.

```ts
type Level = "basic" | "advanced";
```

### Limits

*interface*

```ts
interface Limits {
    tiltMax: number;
    /** The largest roll, in degrees either way. 180 (the default) allows a full turn. */
    rollMax: number;
    zoomMin: number;
    zoomMax: number;
}
```

### Pace

*type*. The named speeds from 0.12 and 0.13: `medium` is the element's `speed`, `slow` half of it and `fast` twice it. A pace can now be any number (see the `pace` and `paces` attributes), but these names are still read as 0.5, 1 and 2.

```ts
type Pace = "slow" | "medium" | "fast";
```

### PinchStart

*interface*. The state at the start of a pinch: the distance between the fingers, their midpoint, the camera, and the fingers' angle if a twist should roll.

```ts
interface PinchStart {
    distance: number;
    middle: Point;
    camera: Camera;
    /** The angle between the fingers (`atan2`), in radians. When omitted, a twist does not roll. */
    angle?: number;
}
```

### Point

*interface*

```ts
interface Point {
    x: number;
    y: number;
}
```

### Quat

*interface*. A rotation. `w` is the real part. The identity is `{ x: 0, y: 0, z: 0, w: 1 }`.

```ts
interface Quat {
    x: number;
    y: number;
    z: number;
    w: number;
}
```

### Size

*interface*

```ts
interface Size {
    width: number;
    height: number;
}
```

### Sway

*type*. How strong the drift is. `off` is the default.

```ts
type Sway = "off" | "gentle" | "more";
```

### TumbleSigns

*interface*

```ts
interface TumbleSigns {
    yaw: number;
    tilt: number;
    roll: number;
}
```

### TurnAxis

*type*. Which axis Auto-turn drives. `angle` is yaw, the default. `all` is a tumble on yaw, tilt and roll at once.

```ts
type TurnAxis = "angle" | "tilt" | "roll" | "all";
```

### Vec3

*interface*

```ts
interface Vec3 {
    x: number;
    y: number;
    z: number;
}
```

### ViewController

*interface*

```ts
interface ViewController {
    readonly state: ViewState;
    turnable: boolean;
    speed: number;
    /** Which axis `play` turns. `angle` is yaw. `all` tumbles on three axes. */
    turnAxis: TurnAxis;
    /** Keep the view upright while it turns by itself (see `ViewControllerOptions.upright`). Can be changed at any time. */
    upright: boolean;
    /** Tilt's direction (1 or -1) while `turnAxis` is `all`. While it is `tilt`, the sign of `speed` is used. */
    tiltSign: number;
    /** Roll's direction (1 or -1) while `turnAxis` is `all`. */
    rollSign: number;
    /** The speeds for Tilt and Roll in a tumble, before the drift. Each defaults to the size of `speed`. */
    tiltSpeed?: number;
    rollSpeed?: number;
    readonly limits: Limits;
    /** Selector for what a pointer press ignores inside the view (see `ViewControllerOptions.ignore`). Can be changed at any time. */
    ignore: string;
    /** The point the buttons and keys zoom about (see `ViewControllerOptions.anchor`); `undefined` for the view's centre. Can be changed at any time. */
    anchor: Point | undefined;
    keyTilt: KeyTilt;
    stopTurn: boolean;
    /** A hand-held drift while the view is already moving (`off`, `gentle` or `more`). Can be changed at any time. `off` by default. */
    sway: Sway;
    /**
     * A double press zooms to 2× and back (see `ViewControllerOptions.doublePress`). Can be changed at any time.
     *
     * @example
     * controller.doublePress = false;
     */
    doublePress: boolean;
    /**
     * A plain wheel zooms and a finger drag turns, for a view that fills the screen (see `ViewControllerOptions.immersive`). Can be changed at any time.
     *
     * @example
     * controller.immersive = true;
     */
    immersive: boolean;
    /**
     * How the user may zoom (see `ViewControllerOptions.zooming`). Can be changed at any time.
     *
     * @example
     * controller.zooming = "none";
     */
    zooming: Zooming;
    tiltStep: number;
    /** Exact grab (see `ViewControllerOptions.grabRadius`). Can be changed at any time. */
    grabRadius: number | "fit";
    /** The object's size at Fit (see `ViewControllerOptions.objectSize`). Can be changed at any time. */
    objectSize: Size | undefined;
    /** The fraction of the view's size it may move at any zoom (see `ViewControllerOptions.freePan`); `undefined` for none. Can be changed at any time. */
    freePan: number | undefined;
    /** The page's drawing scale at zoom 1 (see `ViewControllerOptions.fitScale`). */
    readonly fitScale: number;
    /** The starting `state.zoom`: 1 for "fit", otherwise the starting scale divided by `fitScale`. A zoom with this value is left out of the address. */
    readonly startZoom: number;
    /** Set the drawing scale at zoom 1. If the user has not zoomed yet, the view goes to the starting zoom for the new scale. */
    setFitScale(scale: number): void;
    /** Set the starting zoom, "fit" or a scale relative to natural size, and apply it now. */
    setStartZoom(zoom: "fit" | number): void;
    set(next: Partial<ViewState>, final?: boolean, reason?: string): void;
    /** Start the automatic turn (does nothing after `destroy`). With `seconds`, it pauses after that many seconds of turning; time spent suspended does not count. `toggle` and `play()` with no argument turn without limit. */
    play(seconds?: number): void;
    pause(): void;
    toggle(): void;
    /** Stop the frame loop while the view cannot be seen (off screen or in a hidden tab). No frames are requested and no "auto" change is sent, but `state.turning` stays true. Calls nest. */
    suspendTurn(): void;
    /** Undo one `suspendTurn`. The turn resumes where it was when all are undone. */
    resumeTurn(): void;
    /** Pause the automatic turn while a slider is being dragged; after `releaseTurn` it continues from the new angle. Calls nest. */
    holdTurn(): void;
    releaseTurn(): void;
    front(): void;
    fit(): void;
    /** Put the object back in the centre at Fit and the default angle (yaw, tilt and roll 0). The move takes a quarter of a second, or is immediate if `animate` is false or the user prefers reduced motion. Any input on the view stops it. Ends with a change `{ final: true, reason: "centre" }`. */
    centre(animate?: boolean): void;
    /** Zoom to `next` about the point `at` (client pixels). When omitted, about the `anchor`, or else the view's centre. */
    zoomAt(next: number, at?: Point, final?: boolean): void;
    zoomBy(factor: number, at?: Point): void;
    /** Move the view in steps of a quarter of its size: `panBy(1, 0)` moves it a quarter of its width to the right. */
    panBy(stepsX: number, stepsY: number): void;
    /** Attach the pointer, pinch, wheel and key handlers to `view`, and suspend the automatic turn while `view` is off screen or the tab is hidden. Returns a function that detaches them. */
    bind(view: HTMLElement): () => void;
    destroy(): void;
}
```

### ViewControllerOptions

*interface*

```ts
interface ViewControllerOptions {
    initial?: Partial<ViewState>;
    /** False for a flat view that cannot turn. A drag then moves it, and the angle and tilt never change. */
    turnable?: boolean;
    /** The speed of the automatic turn in degrees a second. The default is `TURN_SPEED` (12, one turn in 30 seconds). The sign gives the direction of the active axis. */
    speed?: number;
    /** Speeds in degrees a second for Tilt and Roll in a tumble. Each defaults to the size of `speed`. */
    tiltSpeed?: number;
    rollSpeed?: number;
    /** The axis of the automatic turn. `angle` (yaw) by default. */
    turnAxis?: TurnAxis;
    limits?: Partial<Limits>;
    /** The starting zoom: "fit" (the default), or a scale where 1 is the scene's natural size. A number opens the view at that scale divided by `fitScale`, so with the default `fitScale` of 1 it is the same as `ViewState.zoom`. `initial.zoom` is used only when this is omitted or "fit". */
    zoom?: "fit" | number;
    /** The page's drawing scale at Fit (`state.zoom` 1). The scene is drawn at `state.zoom * fitScale`. 1 by default. */
    fitScale?: number;
    /** A CSS selector for elements inside the view that `bind` ignores. A press on a match is not captured, so its click works normally. An empty string ignores nothing. */
    ignore?: string;
    /** The point the zoom buttons and keys zoom about, in content coordinates: CSS pixels from the view's centre when it is at Fit (zoom 1, no pan). It moves with the picture, so the point stays where it is on screen while the view zooms. When omitted, they zoom about the view's centre. */
    anchor?: Point;
    /** Which way Arrow Up tips the view (see `KeyTilt`). `"drag"` by default. */
    keyTilt?: KeyTilt;
    /**
     * Keep the view upright while it turns by itself. Angle and Tilt each turn about one axis, All turns only the angle, and the roll changes only when Roll is the chosen axis. Tilt swings back at 80 degrees at most, 10 short of the pole, whatever `limits.tiltMax` is.
     * When false (the default), Tilt can roll over a pole if `limits.tiltMax` is 90 or more, and All tumbles.
     */
    upright?: boolean;
    /** Stop the automatic turn when the user presses the view, or uses the wheel or a handled key on it. When false (the default), it keeps turning. Buttons and sliders never stop it. */
    stopTurn?: boolean;
    /** A double press zooms to 2× about that point, and the next one back to 1×. True by default. The view fires `kazoku-doublepress` first; call `preventDefault` to do your own zoom. False turns this off. */
    doublePress?: boolean;
    /** For a view that fills the screen. A plain wheel zooms about the pointer, and a finger drag turns and tips instead of scrolling the page. The wheel with Ctrl, Alt or Shift behaves as usual. When false (the default), a plain wheel moves the view. */
    immersive?: boolean;
    /** How the user may zoom: `"always"` (the default), `"focus"` (the wheel zooms only once the view has focus), `"buttons"` (no wheel or pinch; the buttons and keys still zoom) or `"none"` (no user zoom at all). Turn, move and Fit are not affected. The page can still zoom with `set` and `zoomAt`. */
    zooming?: Zooming;
    /** Round the tilt of a drag to a multiple of this many degrees. 0 (the default) does not round; 1 gives whole degrees. */
    tiltStep?: number;
    /** Exact grab: the on-screen radius, in CSS pixels at Fit, of the globe or other turnable object, or `"fit"` for half the smaller side of the view. A drag then keeps the touched point under the pointer (see `degreesPerPixel`), and the radius scales with the zoom. With 0 (the default), a drag across the view turns by a fixed angle. */
    grabRadius?: number | "fit";
    /** The object's size at Fit in CSS pixels, if it is smaller than the view. A pan then keeps at least a quarter of it in view (see `clampPan`). When omitted, the object is assumed to cover the view. */
    objectSize?: Size;
    /** Let the view move at any zoom, including zoomed out, by up to this fraction of its size in each direction (at 0.5, the centre can reach the edge). Meant for a 3D space whose zoom is far below 1. When omitted, the view moves only when zoomed in, within the limits of `clampPan`. */
    freePan?: number;
    /** The view's size in CSS pixels, used to limit the pan. When omitted, it is read from the element passed to `bind`. */
    size?: () => Size | undefined;
    onChange?: (state: ViewState, info: ChangeInfo) => void;
    /** The source of animation frames. The browser's `requestAnimationFrame` by default; tests pass their own. */
    clock?: Clock;
    /**
     * A hand-held drift, added only while the view is already moving. `off` by default. With drift on, the state passed to `onChange` includes it and is what to draw.
     * A page that adds up the change between frames must read `controller.state` instead, which has no drift. The last frame of a move is drawn without drift.
     */
    sway?: Sway;
    /** Returns the time in ms, used for the drift. Defaults to `performance.now`; tests pass their own. */
    now?: () => number;
}
```

### ViewState

*interface*

```ts
interface ViewState extends Camera {
    /** The orientation to draw. It stays continuous during a tumble, even when the slider values jump at a pole. */
    orientation: Quat;
    /** True while the view turns by itself. `play` and `pause` change it, and so does input on the view when `stopTurn` is set. Holding the turn while a slider is dragged does not (see `holdTurn`). */
    turning: boolean;
}
```

### ViewWords

*interface*

```ts
interface ViewWords {
    group: string;
    angle: string;
    tilt: string;
    roll: string;
    /** The name of the button that tumbles on all three axes. */
    tumble: string;
    /** The name of the row that chooses which axis Auto-turn drives. */
    axis: string;
    autoTurn: string;
    front: string;
    zoom: string;
    zoomOut: string;
    /** No longer shown. The bar's "2×" button was removed when the zoom readout was added, because the readout looked like one. Kept so a page's own `words` still type-check. */
    zoomTwo: string;
    zoomIn: string;
    fit: string;
    centre: string;
    pan: string;
    panLeft: string;
    panRight: string;
    panUp: string;
    panDown: string;
    zoomLevel: string;
    zoomReset: string;
    more: string;
    /** The label for the turn speeds. They show how long one turn of the view takes, so they are not mistaken for the speed of time. */
    speed: string;
    /** A turn's time on a button, `{n}` the number: "{n} s", "{n} min". */
    seconds: string;
    minutes: string;
    /** The same as read by a screen reader: "One turn in {t}", with `{t}` "{n} seconds" or "{n} minutes". */
    turnEvery: string;
    secondsLong: string;
    minutesLong: string;
    /** The same for exactly one: "{n} second", "{n} minute". */
    secondLong: string;
    minuteLong: string;
    /** The name of the pair of buttons that choose which way Auto-turn goes. */
    direction: string;
    turnLeft: string;
    turnRight: string;
    slow: string;
    medium: string;
    fast: string;
    /** Instructions for the gestures and keys. Read by a screen reader, not shown. */
    gestures: string;
}
```

### Zooming

*type*. How the user may zoom the view (the `zooming` attribute). `always`, the default, allows the wheel with Ctrl, Command or Alt, a pinch, a double press, the buttons and the keys. `focus` leaves the wheel to the page until the view has focus (from a press or Tab), then behaves like `always`. `buttons` leaves the wheel and pinch to the page and zooms only with the buttons, slider and keys. `none` allows no user zoom and hides the zoom buttons, slider and readout.

```ts
type Zooming = "always" | "focus" | "buttons" | "none";
```

### ZoomMark

*interface*. A mark on the slider: its zoom, its position from 0 (the least zoom) to 1 (the most), and whether it is an end.

```ts
interface ZoomMark {
    zoom: number;
    at: number;
    end: boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/view-controls/element`

3 values and 1 type.

```js
import { EVENT, TAG, ViewControlsElement } from '@johnmorrisdotca/kazoku-ui/view-controls/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-viewchange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-view-controls";
```

### ViewControlsElement

*class*. Attributes: `for` (the id of the view to bind). `lang` (en, ja or fr; else the page's). `yaw`, `tilt` (the starting view). `zoom` (`fit`, the default, or a scale where 1 is the scene's natural size). `fit-scale` (the page's drawing scale at Fit, zoom 1). `ignore` (a selector for what a pointer press ignores inside the view; buttons, links and form controls by default). `autoplay` (turn by itself from the start, unless the user prefers reduced motion). `autoplay-for` (stop the turn after this many seconds, whether `autoplay`, the Play button, a direction, pace or axis button, or `play()` started it). `speed` (degrees a second at a pace of 1; a negative value turns left). `direction` (`left` or `right`, the Auto-turn direction. The user's choice, from the Left and Right buttons or the address, is written here and stored in the address as `direction`. The turn continues from the current angle at the same speed). `pace` (the auto-turn speed as a multiple of `speed`, 1 by default. The user's choice, from the buttons or the opening address, is written here and stored in the address as `pace`). `paces` (the speeds on the buttons, `0.125 0.25 0.5 1` by default). `axis` (`angle`, `tilt`, `roll` or `all`). `roll` and `roll-max` (the starting roll and its limit). `tilt-direction` and `roll-direction` (left or right). `tilt-pace` and `roll-pace` (the speeds for those axes, starting at `pace` unless set separately). `pace-labels="multipliers"` shows 0.5×, 1× and 2× in More, or the steps in `paces`. `anchor` (`x,y`, the point the zoom buttons and keys zoom about, in pixels from the view's centre at Fit). `key-tilt` (`drag`, the default, or `wheel`: which way Arrow Up tips). `controls` (`basic`, the default, or `advanced`, which controls are shown. Both show the zoom readout, and the speed while the view turns. The user's choice with the More button is stored in localStorage, under `kazoku-view-controls` or the key `storage` names, and takes precedence). `layout` (`classic`, the default, `horizontal`, `vertical` or `compact`, where the controls sit. All but classic have the zoom slider). `stop-turn` (a press, the wheel or a key on the view stops the automatic turn). `double-press` (`off` disables the double-click and double-tap zoom; otherwise the view fires a cancelable `kazoku-doublepress` and then zooms to 2× and back). `immersive` (a plain wheel zooms about the pointer, and a finger drag turns and tips instead of scrolling). `zooming` (`always`, the default, `focus` (the wheel zooms only once the view has focus), `buttons` (no wheel or pinch) or `none` (no user zoom, and no zoom controls)). `tilt-step` (round a drag's tilt to a multiple of this many degrees). `object-size` (`w,h`, the object's size at Fit in pixels if it is smaller than the view, so a pan keeps a quarter of it in view). `free-pan` (the view moves at any zoom, including zoomed out, by up to this fraction of its size either way; a bare attribute means 0.5; for a 3D space whose zoom is far below 1). `grab-radius` (exact grab: the on-screen radius of the object in pixels, or `fit`; a drag then keeps the touched point under the pointer). `flat` (the view cannot turn). `tilt-max`, `zoom-min`, `zoom-max`. `address` (store the choices in the page's address). `address-keys` (`yaw:a,tilt:b`). `theme` (light or dark). `overlay` (sit over the bottom of a positioned parent). `sway` (`off`, the default, `gentle` or `more`: a small drift of the picture while the view is already moving. It does not change the angle, and a still view requests no frames).

```ts
class ViewControlsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The element's controller, with the same methods and state a page without the element would use. */
    get controller(): ViewController;
    /** A copy of the current view state. */
    get state(): ViewState;
    get view(): HTMLElement | undefined;
    /** The element to bind the gestures to, instead of the one `for` names. */
    set view(element: HTMLElement | undefined);
    /** Overrides labels for the current language, for example `{ front: "Home" }`. */
    set words(words: Partial<ViewWords>);
    /** Start the automatic turn. It stops after `seconds` of turning, or after the `autoplay-for` time if `seconds` is omitted. */
    play(seconds?: number): void;
    pause(): void;
    front(): void;
    /** Centre the object at Fit and the default angle with a short move. It is immediate if the user prefers reduced motion or `animate` is false. */
    centre(animate?: boolean): void;
    fit(): void;
    set(next: Partial<ViewState>): void;
    /** The fraction of the view's size it may move at any zoom, including zoomed out (see the `free-pan` attribute). `undefined` turns this off. */
    get freePan(): number | undefined;
    set freePan(share: number | undefined | null);
    /** The point the zoom buttons and keys zoom about: `{ x, y }` in CSS pixels from the view's centre when it is at Fit, moving with the picture. When `undefined`, they zoom about the view's centre. The `anchor` attribute (`"x,y"`) sets the same value. */
    get anchor(): Point | undefined;
    set anchor(point: Point | undefined | null);
    /** The page's drawing scale at zoom 1. The scene is drawn at `state.zoom * fitScale`. */
    get fitScale(): number;
    setFitScale(scale: number): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### ViewChangeDetail

*interface*. The `detail` of the `kazoku-viewchange` event.

```ts
interface ViewChangeDetail extends ViewState {
    final: boolean;
    reason: string;
}
```

## `@johnmorrisdotca/kazoku-ui/view-controls/define`

1 value and 0 types.

```js
import { defineViewControls } from '@johnmorrisdotca/kazoku-ui/view-controls/define';
```

### defineViewControls

*function*

```ts
function defineViewControls(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/theme-switch`

15 values and 5 types.

```js
import { applyTheme, EVENT, languageOf, parseModes, parseTheme, readTheme, resolveTheme, TAG, THEME_ADDRESS_KEY, THEME_ATTRIBUTE, THEME_STORAGE_KEY, themeOf, THEMES, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/theme-switch';
```

### applyTheme

*function*. Applies the choice to the target (`data-theme="light"`, `"dark"`, or no attribute for auto).

```ts
function applyTheme(target: Element, choice: Theme): void;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-themechange";
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### parseModes

*function*. The choices a switch offers, from `modes="light dark"`: the known choices, without duplicates, in the order light, dark, auto. Defaults to all three.

```ts
function parseModes(value: string | null | undefined): Theme[];
```

### parseTheme

*constant*

```ts
const parseTheme: (value: unknown) => Theme | undefined;
```

### readTheme

*function*. The saved choice: from the address first, then the store. `undefined` if neither has a valid one.

```ts
function readTheme(from: RememberedTheme): Theme | undefined;
```

### resolveTheme

*constant*. The colours for a choice: `light` and `dark` as named, `auto` follows the device.

```ts
const resolveTheme: (choice: Theme, prefersDark: boolean) => Scheme;
```

### TAG

*constant*

```ts
const TAG = "kazoku-theme-switch";
```

### THEME_ADDRESS_KEY

*constant*. The address parameter, with `address`.

```ts
const THEME_ADDRESS_KEY = "theme";
```

### THEME_ATTRIBUTE

*constant*. The attribute set on the target. `auto` removes it, so the page's own `prefers-color-scheme` rules decide.

```ts
const THEME_ATTRIBUTE = "data-theme";
```

### THEME_STORAGE_KEY

*constant*. The localStorage key, with a bare `storage`.

```ts
const THEME_STORAGE_KEY = "kazoku-theme";
```

### themeOf

*constant*. A target's current theme: `light` or `dark` if set, else `auto`.

```ts
const themeOf: (target: Element) => Theme;
```

### THEMES

*constant*

```ts
const THEMES: readonly ["light", "dark", "auto"];
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, ThemeWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<ThemeWords>) => ThemeWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### RememberedTheme

*interface*. The places to read a saved choice from. A page that saves nothing passes neither.

```ts
interface RememberedTheme {
    /** An address' search string such as `?theme=dark`, read with `addressKey`. */
    search?: string;
    addressKey?: string;
    /** A localStorage-like object and the key in it. A store that throws is treated as empty. */
    storage?: Pick<Storage, "getItem">;
    storageKey?: string;
}
```

### Scheme

*type*

```ts
type Scheme = "light" | "dark";
```

### Theme

*type*

```ts
type Theme = (typeof THEMES)[number];
```

### ThemeWords

*interface*

```ts
interface ThemeWords {
    group: string;
    light: string;
    dark: string;
    auto: string;
}
```

## `@johnmorrisdotca/kazoku-ui/theme-switch/element`

3 values and 1 type.

```js
import { EVENT, TAG, ThemeSwitchElement } from '@johnmorrisdotca/kazoku-ui/theme-switch/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-themechange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-theme-switch";
```

### ThemeSwitchElement

*class*. Attributes: `value` (`light`, `dark` or `auto`; the choice), `target` (a CSS selector for the element that gets `data-theme`; the page's <html> by default), `modes` (which buttons: `light dark` leaves Auto out), `address` (keep the choice in `?theme=`, or the key `address-key` names), `storage` (also remember it in localStorage under that key; a bare `storage` uses `kazoku-theme`), `lang` (`en` or `ja`), `theme` (`light` or `dark`: its own appearance; otherwise the page's). The starting choice comes from the first of: the address, the store, `value`, then the target's current value.

```ts
class ThemeSwitchElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The current choice: `light`, `dark` or `auto`. Setting it applies it (event reason `set`). */
    get value(): Theme;
    set value(next: string);
    /** The colours now shown: `light` or `dark`. */
    get scheme(): Scheme;
    /** The element that gets `data-theme`. */
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Overrides the built-in labels, for example `{ auto: "System" }`. */
    set words(words: Partial<ThemeWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### ThemeChangeDetail

*interface*. The `detail` of the `kazoku-themechange` event.

```ts
interface ThemeChangeDetail {
    /** The user's choice: `light`, `dark` or `auto`. */
    choice: Theme;
    /** The colours now shown: `light` or `dark`. Auto follows the device. */
    scheme: Scheme;
    /** `init`, `user` (a button), `set` (the `value` property or attribute), `system` (the device's setting changed while on Auto) or `external` (other code changed the target's `data-theme`). */
    reason: "init" | "user" | "set" | "system" | "external";
    /** The element that gets `data-theme`. */
    target: Element;
}
```

## `@johnmorrisdotca/kazoku-ui/theme-switch/define`

1 value and 0 types.

```js
import { defineThemeSwitch } from '@johnmorrisdotca/kazoku-ui/theme-switch/define';
```

### defineThemeSwitch

*function*

```ts
function defineThemeSwitch(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/menu`

6 values and 3 types.

```js
import { EVENT, languageOf, parseWhich, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/menu';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-menutoggle";
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### parseWhich

*function*. Parses `resources` (the resources menu) or `menu` (the page's single Menu). Anything else, including a missing value, is Settings.

```ts
function parseWhich(value: string | null | undefined): MenuWhich;
```

### TAG

*constant*

```ts
const TAG = "kazoku-menu";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, MenuWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<MenuWords>) => MenuWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### MenuWhich

*type*. Which menu the button is labelled as. The default is Settings.

```ts
type MenuWhich = "settings" | "resources" | "menu";
```

### MenuWords

*interface*

```ts
interface MenuWords {
    settings: string;
    resources: string;
    menu: string;
}
```

## `@johnmorrisdotca/kazoku-ui/menu/element`

3 values and 1 type.

```js
import { EVENT, MenuElement, TAG } from '@johnmorrisdotca/kazoku-ui/menu/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-menutoggle";
```

### MenuElement

*class*. Parts: `opener` (the button) and `panel`. An `aria-current` on the element (meaning the current page is one of its links) is copied to the button. Attributes: `which` (the button's label: `settings`, the default, `resources`, or `menu`; `menu` is the page's single Menu, shown with a chevron), `lang` (`en` or `ja`; else the page's), `open` (the panel starts open). The page's controls are the element's children. They are shown in the panel and manage their own address and storage. Escape or a press outside closes the panel and returns focus to the button; moving the focus out of it with Tab closes it too. The panel is moved sideways to stay inside the window. Up, Down, Home and End move between its links and buttons.

```ts
class MenuElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the panel is open. Setting it opens or closes the panel. */
    get open(): boolean;
    set open(next: boolean);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-menu";
```

### MenuToggleDetail

*interface*. The `detail` of the `kazoku-menutoggle` event.

```ts
interface MenuToggleDetail {
    /** Whether the panel is open after the change. */
    open: boolean;
    /** `settings`, `resources` or `menu`. */
    which: MenuWhich;
}
```

## `@johnmorrisdotca/kazoku-ui/menu/define`

1 value and 0 types.

```js
import { defineMenu } from '@johnmorrisdotca/kazoku-ui/menu/define';
```

### defineMenu

*function*

```ts
function defineMenu(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/language-picker`

16 values and 3 types.

```js
import { applyLanguage, DEFAULT_LANGUAGES, EVENT, LANGUAGE_ADDRESS_KEY, LANGUAGE_ATTRIBUTE, LANGUAGE_STORAGE_KEY, languageName, languageOf, matchLanguage, normaliseCode, OWN_NAMES, parseLanguages, startingLanguage, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/language-picker';
```

### applyLanguage

*function*. Writes the choice as `lang` on the target.

```ts
function applyLanguage(target: Element, code: string): void;
```

### DEFAULT_LANGUAGES

*constant*. The default codes.

```ts
const DEFAULT_LANGUAGES: readonly string[];
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-languagechange";
```

### LANGUAGE_ADDRESS_KEY

*constant*. The address parameter, with `address`.

```ts
const LANGUAGE_ADDRESS_KEY = "lang";
```

### LANGUAGE_ATTRIBUTE

*constant*. The attribute the choice is written to on the target.

```ts
const LANGUAGE_ATTRIBUTE = "lang";
```

### LANGUAGE_STORAGE_KEY

*constant*. The localStorage key, with a bare `storage`.

```ts
const LANGUAGE_STORAGE_KEY = "kazoku-lang";
```

### languageName

*function*. A language's name in that language, from the first of: `names`, the family's table, `Intl.DisplayNames`, else the code.

```ts
function languageName(code: string, names?: Readonly<Record<string, string>>): string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### matchLanguage

*function*. The entry of `list` matching a language tag: the tag itself, else its primary language ("ja-JP" is "ja"). `undefined` if the list has neither.

```ts
function matchLanguage(tag: string | null | undefined, list: readonly string[]): string | undefined;
```

### normaliseCode

*function*. Normalizes a code such as "EN", "ja_JP" or " fr " to lower case with dashes. Returns `undefined` if it is not a language code.

```ts
function normaliseCode(value: string | null | undefined): string | undefined;
```

### OWN_NAMES

*constant*. Each language's name in that language, for the family's codes. Other codes get their name from `Intl.DisplayNames`, else the code itself.

```ts
const OWN_NAMES: Readonly<Record<string, string>>;
```

### parseLanguages

*function*. The codes of `languages="en ja fr"`: valid codes, without duplicates, in the order given. Defaults to `en` and `ja` if none are valid.

```ts
function parseLanguages(value: string | null | undefined): string[];
```

### startingLanguage

*function*. The starting language, from the first of: the address, the store, `value`, the user's languages, the target's current value, then the first code.

```ts
function startingLanguage(from: StartingLanguage): string;
```

### TAG

*constant*

```ts
const TAG = "kazoku-language-picker";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, PickerWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<PickerWords>) => PickerWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### PickerWords

*interface*

```ts
interface PickerWords {
    group: string;
}
```

### StartingLanguage

*interface*. The sources of the starting language, highest priority first.

```ts
interface StartingLanguage {
    list: readonly string[];
    /** The address' search string such as `?lang=ja`, read with `addressKey`. */
    search?: string;
    addressKey?: string;
    /** A localStorage-like object. A store that throws is treated as empty. */
    storage?: Pick<Storage, "getItem">;
    storageKey?: string;
    /** The page's starting value (the `value` attribute). */
    value?: string | null;
    /** The user's languages, most preferred first (`navigator.languages`). */
    preferred?: readonly string[];
    /** The target's current value. */
    current?: string | null;
}
```

## `@johnmorrisdotca/kazoku-ui/language-picker/element`

3 values and 1 type.

```js
import { EVENT, LanguagePickerElement, TAG } from '@johnmorrisdotca/kazoku-ui/language-picker/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-languagechange";
```

### LanguagePickerElement

*class*. Attributes: `languages` (the codes, `en ja` by default), `value` (the starting language), `target` (a CSS selector for the element that gets `lang`; the page's <html> by default), `address` (keep the choice in `?lang=`, or the key `address-key` names), `storage` (also remember it in localStorage under that key; a bare `storage` uses `kazoku-lang`), `theme` (`light` or `dark`: its own appearance), `inline` (a row of language buttons in place of the globe button and its list; `compact`, the default, is still accepted). The starting language is taken from the first of: the address, the store, `value`, the user's languages (`navigator.languages`), the target's own `lang`, then the first code.

```ts
class LanguagePickerElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The chosen language. Setting it applies it (event reason `set`); a code not in `languages` is ignored. */
    get value(): string;
    set value(code: string);
    /** The language codes the picker offers. */
    get languages(): readonly string[];
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Overrides the built-in language names, for example `{ fr: "Français (Canada)" }`. */
    set names(names: Record<string, string>);
    /** Overrides the built-in labels, for example `{ group: "Choose a language" }`. */
    set words(words: Partial<PickerWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-language-picker";
```

### LanguageChangeDetail

*interface*. The `detail` of the `kazoku-languagechange` event.

```ts
interface LanguageChangeDetail {
    /** The chosen language: one of the page's codes, in lower case ("en", "ja"). */
    lang: string;
    /** The previous language; `undefined` at `init`. */
    previous: string | undefined;
    /** `init` (once, shortly after it connects), `user` (a button), `set` (the `value` property or attribute) or `external` (other code changed the target's `lang`). */
    reason: "init" | "user" | "set" | "external";
    /** The element that gets `lang`. */
    target: Element;
}
```

## `@johnmorrisdotca/kazoku-ui/language-picker/define`

1 value and 0 types.

```js
import { defineLanguagePicker } from '@johnmorrisdotca/kazoku-ui/language-picker/define';
```

### defineLanguagePicker

*function*

```ts
function defineLanguagePicker(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/collection-picker`

11 values and 4 types.

```js
import { addId, EVENT, indexItems, languageOf, moveId, removeId, searchItems, SUGGEST_LIMIT, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/collection-picker';
```

### addId

*function*. Adds `id` at the end. An id already chosen stays where it is.

```ts
function addId(ids: readonly string[], id: string): string[];
```

### EVENT

*constant*. Fired on the element when the chosen ids change. `detail` is `{ ids, reason }`.

```ts
const EVENT = "kazoku-collectionchange";
```

### indexItems

*function*. Builds one normalized search string per item, once, so it is not rebuilt at each keystroke.

```ts
function indexItems(items: readonly CollectionItem[]): IndexedItem[];
```

### languageOf

*constant*. Japanese for a `lang` that starts with ja, French for one that starts with fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### moveId

*function*. Moves `id` by `by` positions. A missing id, or a move past either end, leaves the list unchanged.

```ts
function moveId(ids: readonly string[], id: string, by: number): string[];
```

### removeId

*function*. Removes `id`. An unknown id leaves the list unchanged.

```ts
function removeId(ids: readonly string[], id: string): string[];
```

### searchItems

*function*. The first `limit` items whose search string contains every word of `query`. An empty query matches nothing, so an empty box does not list every item.

```ts
function searchItems(index: readonly IndexedItem[], query?: string, limit?: number): CollectionItem[];
```

### SUGGEST_LIMIT

*constant*. The default number of suggestions for a query.

```ts
const SUGGEST_LIMIT = 8;
```

### TAG

*constant*

```ts
const TAG = "kazoku-collection-picker";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, CollectionWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<CollectionWords>) => CollectionWords;
```

### CollectionItem

*interface*

```ts
interface CollectionItem {
    /** The kind of item, in the page's own words (`body`, `place`). */
    kind: string;
    /** Stable id. The chosen list stores ids, in order. */
    id: string;
    /** The display name, in the user's language. */
    name: string;
    /** An optional group, also matched by search. */
    group?: string;
    /** Extra search words, besides the name, kind and id. */
    keywords?: readonly string[];
}
```

### CollectionWords

*interface*

```ts
interface CollectionWords {
    search: string;
    suggestions: string;
    chosen: string;
    add: string;
    remove: string;
    up: string;
    down: string;
    empty: string;
    /** Shown when nothing matches and a word is close. `{word}` is that word, which is pressed to search for it. */
    didYouMean: string;
    none: string;
}
```

### IndexedItem

*interface*

```ts
interface IndexedItem {
    item: CollectionItem;
    hay: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

## `@johnmorrisdotca/kazoku-ui/collection-picker/element`

3 values and 1 type.

```js
import { CollectionPickerElement, EVENT, TAG } from '@johnmorrisdotca/kazoku-ui/collection-picker/element';
```

### CollectionPickerElement

*class*. Items are not set by attributes: a page sets the `items` property and reads `value` (the chosen ids, in order). `lang` picks the labels. `theme` is `light`, `dark` or left out. `limit` is the number of suggestions to show (default 8). When nothing matches, the closest known name is offered as "Did you mean"; `suggest="off"` turns that off, and the `words` property changes any label.

```ts
class CollectionPickerElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    get items(): readonly CollectionItem[];
    set items(items: readonly CollectionItem[]);
    /** The page's own labels, over the built-in ones for the language. */
    set words(words: Partial<CollectionWords>);
    /** The chosen ids, in order. Setting it reports `reason: "set"`. */
    get value(): string[];
    set value(ids: readonly string[]);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### EVENT

*constant*. Fired on the element when the chosen ids change. `detail` is `{ ids, reason }`.

```ts
const EVENT = "kazoku-collectionchange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-collection-picker";
```

### CollectionDetail

*interface*. The `detail` of the `kazoku-collectionchange` event.

```ts
interface CollectionDetail {
    /** The chosen ids, in the user's order. */
    ids: string[];
    /** `user` for a press or a key, `set` for the `value` property. */
    reason: "user" | "set";
}
```

## `@johnmorrisdotca/kazoku-ui/collection-picker/define`

1 value and 0 types.

```js
import { defineCollectionPicker } from '@johnmorrisdotca/kazoku-ui/collection-picker/define';
```

### defineCollectionPicker

*function*

```ts
function defineCollectionPicker(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/search-box`

39 values and 32 types.

```js
import { actionsFit, actionsOf, announcement, chipsOf, countPhrase, createPreviewLoader, createSearchRunner, EVENT, highlight, iconPaths, isActionEnabled, isSafeColor, isSafeImageUrl, isSafePath, languageOf, MAX_ACTIONS, MAX_FACT_LABEL, MAX_FACT_VALUE, MAX_FACTS, MAX_ICON_PATH, MAX_ICON_TEXT, MAX_KIND, MAX_PICTURE_ALT, MAX_TITLE, planLines, PREVIEW_ACTION_ID, previewView, rank, RANK, ROW_ICON_NAMES, rowIconSpec, sanitizePreview, SEARCH_ICON_NAMES, SEARCH_ICONS, stepIndex, TAG, toggleAnnouncement, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/search-box';
```

### actionsFit

*function*. How many of a row's actions to draw on its line. `room` is the width available for actions (the row's width less the name's smallest share), `widths` is the width of each action, `moreWidth` the width of the "more" button that holds the rest, and `gap` the space between buttons. All actions are shown if they fit; otherwise as many as leave room for "more", and at least one. A single action is never put behind "more".

```ts
function actionsFit(room: number, widths: readonly number[], moreWidth: number, gap: number): number;
```

### actionsOf

*function*. A row's actions: up to three of its own, or else the default `open`.

```ts
function actionsOf(row: SearchRow, openLabel?: string): SearchAction[];
```

### announcement

*function*. The polite announcement when an answer arrives: the total, then each kind and its count. With no results it is the `empty` message.

```ts
function announcement(words: SearchBoxWords, groups: readonly SearchGroup[]): string;
```

### chipsOf

*function*. The chips for an answer: every group with results, in the source's order.

```ts
function chipsOf(groups: readonly SearchGroup[]): Array<{
    id: string;
    label: string;
    total: number;
}>;
```

### countPhrase

*function*. `n` as a phrase: "1 result", "12 results" (English), "12`件`" (Japanese).

```ts
function countPhrase(words: SearchBoxWords, n: number): string;
```

### createPreviewLoader

*function*. Creates the preview loader. A preview object on the row is shown at once. A function on the row, or the page's `fallback`, is called after the delay, if the row is still highlighted. Each request has its own `AbortController`, and highlighting another row aborts it; a late answer is ignored. Answers are cached by key (the least recently used removed first), so highlighting a row again shows it at once. While a request is pending only `onWait` and, later, `onStale` are called. A failed request shows no preview and is not cached. The row is requested again only if it is highlighted after another row.

```ts
function createPreviewLoader(options: PreviewLoaderOptions): PreviewLoader;
```

### createSearchRunner

*function*. Creates a runner that ignores stale answers. Each call to the source has its own `AbortController`. A new request aborts the previous one, and a late answer is ignored even if the source ignored the abort. Only `request` calls the source, and the caller must skip empty queries.

```ts
function createSearchRunner(options: SearchRunnerOptions): SearchRunner;
```

### EVENT

*constant*. Fired on the element when the reader picks a result's action. `detail` is `{ id, group, action, pressed? }`.

```ts
const EVENT = "kazoku-search-pick";
```

### highlight

*function*. Splits `text` into pieces and marks the parts that match `query`. It looks for the whole query first, then for each word. Case, accents, width and kana folding are as in `rank`, and the pieces always join back into `text` exactly. With no match there is one unmarked piece.

```ts
function highlight(text: string, query: string): Segment[];
```

### iconPaths

*function*. The path data to draw for an action's `icon`, or `undefined` if it has none (the action is then a text button). A built-in name returns its paths. An unknown name, or path data that is not safe, returns the dot, so a typo is visible and nothing unsafe is drawn.

```ts
function iconPaths(icon: SearchIcon | undefined): readonly string[] | undefined;
```

### isActionEnabled

*constant*. Whether an action is available. All are, unless the page set `disabled`.

```ts
const isActionEnabled: (action: SearchAction) => boolean;
```

### isSafeColor

*constant*. Whether a string is a colour that this box accepts: a hex colour, a colour name, or `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()` or `oklch()` with plain numbers. A `var()`, a `url()` and any string with a semicolon or a brace are rejected.

```ts
const isSafeColor: (color: string) => boolean;
```

### isSafeImageUrl

*function*. Whether the box will load a URL as a row or preview picture. It accepts relative URLs, `https:`, `http:`, and base64 `data:` PNG, JPEG, WebP, GIF or AVIF, up to 2000 characters. It rejects `javascript:` and every other scheme.

```ts
function isSafeImageUrl(src: string): boolean;
```

### isSafePath

*constant*. Whether a string is path data the box accepts: only path commands, numbers, signs, commas and spaces, and at most `MAX_ICON_PATH` characters.

```ts
const isSafePath: (d: string) => boolean;
```

### languageOf

*constant*. Japanese for a `lang` that starts with ja, French for one that starts with fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### MAX_ACTIONS

*constant*. The most actions a row shows.

```ts
const MAX_ACTIONS = 3;
```

### MAX_FACT_LABEL

*constant*. The most characters kept of a fact's label.

```ts
const MAX_FACT_LABEL = 60;
```

### MAX_FACT_VALUE

*constant*. The most characters kept of a fact's value.

```ts
const MAX_FACT_VALUE = 240;
```

### MAX_FACTS

*constant*. The most facts a preview shows.

```ts
const MAX_FACTS = 8;
```

### MAX_ICON_PATH

*constant*. The most characters of path data a page's own icon may have (one string).

```ts
const MAX_ICON_PATH = 800;
```

### MAX_ICON_TEXT

*constant*. The most characters a text icon may have (a flag is two).

```ts
const MAX_ICON_TEXT = 8;
```

### MAX_KIND

*constant*. The most characters kept of a preview's kind.

```ts
const MAX_KIND = 80;
```

### MAX_PICTURE_ALT

*constant*. The most characters kept of a picture's description.

```ts
const MAX_PICTURE_ALT = 240;
```

### MAX_TITLE

*constant*. The most characters kept of a preview's title.

```ts
const MAX_TITLE = 160;
```

### planLines

*function*. Plans the lines to draw for an answer. When not narrowed, each group gets a header, its first `perGroup` rows, and `See all` if it has more results than that. When narrowed to one group, that group gets a header, its first `drawn` rows (`windowSize` by default) and `Show more` while rows remain. Groups with no rows are left out.

```ts
function planLines(groups: readonly SearchGroup[], narrowed: string, perGroup: number, windowSize: number, drawn?: number): PlanLine[];
```

### PREVIEW_ACTION_ID

*constant*. The id of the action the box adds to a row on a narrow screen to open the preview. `kazoku-search-pick` never reports it.

```ts
const PREVIEW_ACTION_ID = "kazoku-preview";
```

### previewView

*function*. A row's preview as the pane draws it. The title and the kind come from the row and its group unless the preview has its own, and the row's icon is checked here. `preview` may be `undefined` or anything the page's code returned (see `sanitizePreview`). An invalid value gives just the row's name, kind and icon.

```ts
function previewView(row: SearchRow, groupLabel: string, preview: SearchPreview | undefined): PreviewView;
```

### rank

*function*. How well `query` matches a name or any of its aliases: `RANK.exact` (4) for the whole name, then `RANK.prefix` (3), `RANK.wordStart` (2) for the start of a later word, `RANK.contains` (1), and `RANK.none` (0) for no match. The best of the name and the aliases counts. An empty query matches nothing.

```ts
function rank(query: string, name: string, aliases?: readonly string[]): Rank;
```

### RANK

*constant*. The ranks `rank` returns. A larger number is a better match.

```ts
const RANK: {
    readonly none: 0;
    readonly contains: 1;
    readonly wordStart: 2;
    readonly prefix: 3;
    readonly exact: 4;
};
```

### ROW_ICON_NAMES

*constant*. The built-in row icons. `disc`, `star`, `dot` and `square` are filled, and `ring` is an outline.

```ts
const ROW_ICON_NAMES: readonly ["disc", "ring", "star", "dot", "square"];
```

### rowIconSpec

*function*. What to draw for a row's `icon`, or `undefined` if there is nothing to draw. A built-in name gives its shape (an unknown name gives the dot). Path data is validated as for an action icon. Text is trimmed and cut to `MAX_ICON_TEXT` characters. A URL must pass `isSafeImageUrl`. A colour that fails `isSafeColor` is dropped, so the row's text colour is used.

```ts
function rowIconSpec(icon: RowIcon | undefined | null): RowIconSpec | undefined;
```

### sanitizePreview

*function*. Returns a validated copy of a page's preview, or `undefined` if it is not an object. Text is trimmed and cut (`MAX_TITLE`, `MAX_KIND`, `MAX_FACT_LABEL`, `MAX_FACT_VALUE`, `MAX_PICTURE_ALT`). It drops `facts` that is not an array, any fact without a text label and value, and a picture with an unsafe URL. It keeps at most `MAX_FACTS` facts, and `element` only if it is an object. It never throws, so a bad answer just gives a sparse preview. The loader caches this form.

```ts
function sanitizePreview(preview: unknown): SearchPreview | undefined;
```

### SEARCH_ICON_NAMES

*constant*. The names of the built-in action icons. `eye` and `arrow` are other names for `show` and `go`. The box uses `info` for the preview button on a narrow screen.

```ts
const SEARCH_ICON_NAMES: readonly ["star", "show", "go", "dot", "eye", "arrow", "info"];
```

### SEARCH_ICONS

*constant*. The paths of each built-in icon, on the 24 grid.

```ts
const SEARCH_ICONS: Readonly<Record<"star" | "show" | "go" | "dot" | "info", readonly string[]>>;
```

### stepIndex

*function*. The next index in a list of `count` rows. Moving past either end gives -1 (the input), and moving from -1 goes to the first row (down) or the last (up).

```ts
function stepIndex(current: number, count: number, step: 1 | -1): number;
```

### TAG

*constant*. The element's tag name.

```ts
const TAG = "kazoku-search-box";
```

### toggleAnnouncement

*function*. The polite announcement for a toggle change: the action, the row, then the new state (`Favourite Mars, on`).

```ts
function toggleAnnouncement(words: SearchBoxWords, actionLabel: string, rowLabel: string, pressed: boolean): string;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, SearchBoxWords>;
```

### wordsFor

*constant*. The words for a language, with the page's overrides applied.

```ts
const wordsFor: (language: Language, overrides?: Partial<SearchBoxWords>) => SearchBoxWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### PlanLine

*type*. One line of the list the box draws.

```ts
type PlanLine = {
    type: "header";
    group: SearchGroup;
    shown: number;
} | {
    type: "row";
    group: SearchGroup;
    row: SearchRow;
} | {
    type: "all";
    group: SearchGroup;
} | {
    type: "more";
    group: SearchGroup;
    remaining: number;
};
```

### PreviewContext

*interface*. Passed to a preview function with each call.

```ts
interface PreviewContext {
    /** Aborted if another row is highlighted before this preview is ready. Use it to cancel the request if you can; a late answer is ignored either way. */
    signal: AbortSignal;
    /** The id of the row's group. */
    group: string;
}
```

### PreviewLoader

*interface*. What `createPreviewLoader` returns.

```ts
interface PreviewLoader {
    /** Call when this row is highlighted. Shows its preview at once if the row or the cache has it, otherwise requests it after the delay. Repeating the same row does nothing. */
    highlight(key: string, row: SearchRow, group: string): void;
    /** Cancels the waiting request and aborts the one in flight; neither is shown. The cache is kept. */
    cancel(): void;
    /** Cancels, and clears the cache (the page's data or language changed). */
    clear(): void;
    /** How many times the page's function was called. A test aid. */
    readonly calls: number;
    /** How many previews are kept. */
    readonly size: number;
}
```

### PreviewLoaderOptions

*interface*

```ts
interface PreviewLoaderOptions {
    /** The page's function for rows that carry no preview of their own, read at each call so a page can replace it. */
    fallback: () => SearchPreviewSource | undefined;
    /** Delay in ms after a row is highlighted before its preview is requested. Arrowing through rows requests none of the rows passed. */
    debounceMs: number;
    /** How long a request may take before `onStale` is called, in ms, so the pane can show that its content is the previous row's. */
    staleMs: number;
    /** The maximum number of cached previews. The least recently used is removed first. */
    cacheSize: number;
    /** Called with the preview to draw: from the cache, from the row, or from the function. `preview` is `undefined` if there is nothing more to show or the request failed (`failed`). Never called with an older row's answer. */
    onShow: (target: PreviewTarget, preview: SearchPreview | undefined, failed: boolean) => void;
    /** Called when a request is made, so the pane can show that it is loading. */
    onWait?: (target: PreviewTarget) => void;
    /** Called when the request is still pending after `staleMs`. */
    onStale?: (target: PreviewTarget) => void;
    /** Defaults to `setTimeout` and `clearTimeout`. */
    timers?: SearchTimers;
}
```

### PreviewTarget

*interface*. What the loader reports about a row: the cache key it was highlighted with, the row and its group's id.

```ts
interface PreviewTarget {
    key: string;
    row: SearchRow;
    group: string;
}
```

### PreviewView

*interface*. A preview as the pane draws it: every part checked, with the row's name, kind and icon filled in where the preview has none.

```ts
interface PreviewView {
    title: string;
    kind: string;
    facts: SearchFact[];
    picture?: string;
    pictureAlt: string;
    element?: Node;
    icon?: RowIconSpec;
}
```

### Rank

*type*. One of the numbers in `RANK`.

```ts
type Rank = (typeof RANK)[keyof typeof RANK];
```

### RowIcon

*type*. What a result row's `icon` can be, drawn at 20 px before its name.

```ts
type RowIcon = RowIconName | RowIconNamed | RowIconShape | RowIconText | RowIconImage;
```

### RowIconImage

*interface*. A row icon that is a small image, given by its URL.

```ts
interface RowIconImage {
    src: string;
}
```

### RowIconName

*type*

```ts
type RowIconName = (typeof ROW_ICON_NAMES)[number];
```

### RowIconNamed

*interface*. A built-in row icon with a colour: `{ name: "disc", color: "#c1440e" }`.

```ts
interface RowIconNamed {
    name: RowIconName;
    /** A CSS colour: `#rgb`, `#rrggbb`, a colour name, or `rgb()`, `hsl()`, `oklch()` and the like. Anything else is ignored and the row's text colour is used. */
    color?: string;
}
```

### RowIconShape

*interface*. A row icon the page draws as path data on a 24 by 24 grid, stroked, or filled when `filled` is true.

```ts
interface RowIconShape {
    path: string | readonly string[];
    color?: string;
    filled?: boolean;
}
```

### RowIconSpec

*type*. A row icon after checking, ready to draw.

```ts
type RowIconSpec = {
    type: "shape";
    paths: readonly string[];
    filled: boolean;
    color?: string;
} | {
    type: "text";
    text: string;
    color?: string;
} | {
    type: "image";
    src: string;
};
```

### RowIconText

*interface*. A row icon that is a few characters: a flag, a letter, a symbol.

```ts
interface RowIconText {
    text: string;
    color?: string;
}
```

### SearchAction

*interface*. An action on a row. A row has up to three.

```ts
interface SearchAction {
    /** What `kazoku-search-pick` reports in `detail.action`. */
    id: string;
    /** The action's name. It is the tooltip, and screen readers hear it with the row (`Favourite Mars`). It is the button's text when the action has no `icon`. */
    label: string;
    /** The button's icon: a built-in name (`star`, `show`, `go`, `dot`) or the page's own path data (`{ path: "M4 12h16" }`, on a 24 by 24 grid). When omitted, the button shows the label as text. */
    icon?: SearchIcon;
    /** Set to true or false to make this a toggle. The pick event then reports the new state. When omitted, it is a plain button. */
    pressed?: boolean;
    /** Set to true when the action is not available (a kind with nothing to do yet). It is dimmed and marked `aria-disabled`. Pressing Enter or clicking it does nothing and fires no event; for the first action, the same applies to clicking the row's text. The arrow keys still reach it, so a screen reader user hears why. */
    disabled?: boolean;
    /** Why the action is disabled, or what it does. Used as the button's tooltip and its description for screen readers. */
    title?: string;
}
```

### SearchBoxWords

*interface*

```ts
interface SearchBoxWords {
    /** The box's accessible name and its placeholder. */
    search: string;
    /** The name of the row of kind chips. */
    kinds: string;
    /** The chip that shows all kinds again. */
    all: string;
    /** The row that narrows to one group. `{n}` is the group's total. */
    seeAll: string;
    /** The row that draws the next batch of a narrowed group. */
    showMore: string;
    /** The count line under a narrowed list that has more rows than are drawn. `{n}` is the rows drawn, `{total}` the group's total. */
    showing: string;
    /** The popup's message when nothing matches. */
    empty: string;
    /** The popup's message while a search is running. */
    searching: string;
    /** The popup's message when the page's source fails. */
    failed: string;
    /** The name of the popup of results. */
    results: string;
    /** One result, as a phrase. `{n}` is the number. */
    countOne: string;
    /** Several results, as a phrase. `{n}` is the number. */
    countMany: string;
    /** Announced when an answer arrives: how many in all, then the kinds. `{count}` is the phrase for the total, `{kinds}` the list. */
    announce: string;
    /** One kind and its count inside the announcement. `{label}` is the kind's name, `{n}` its total. */
    kindCount: string;
    /** What separates the kinds in the announcement, and a kind from its count once narrowed. */
    join: string;
    /** The label of the default action, for rows without actions of their own. */
    open: string;
    /** The name of the button that holds the actions that do not fit on a narrow row. */
    more: string;
    /** A toggle action's new state when it is on, said after the row (`Favourite Mars, on`). */
    on: string;
    /** A toggle action's new state when it is off. */
    off: string;
    /** The name of the preview pane (a region), also announced when its sheet opens on a narrow screen. */
    preview: string;
    /** What the pane says before a row is highlighted. */
    previewHint: string;
    /** What the pane says while a preview is on its way and nothing is shown yet. */
    previewLoading: string;
    /** What the pane says when a preview could not be loaded. */
    previewFailed: string;
    /** The name of the button that opens a row's preview on a narrow screen. */
    details: string;
    /** The button that closes the preview sheet and returns to the list. */
    back: string;
}
```

### SearchContext

*interface*. Passed to the source with each call.

```ts
interface SearchContext {
    /** Aborted when a newer call replaces this one. Use it to cancel the request if you can; a late answer is ignored either way. */
    signal: AbortSignal;
    /** The id of the group the user narrowed to (with a chip or See all), or "" for every group. */
    group: string;
}
```

### SearchFact

*interface*. One fact in a preview: a label and its value, drawn as a term and its description.

```ts
interface SearchFact {
    label: string;
    value: string;
}
```

### SearchGroup

*interface*. The results of one kind.

```ts
interface SearchGroup {
    /** A stable id such as `stars` or `planets`. It is reported in the pick event, and passed to the source as `group` when the user narrows to this group. */
    id: string;
    /** The kind's name, in the user's language. */
    label: string;
    /** The total number of results of this kind, which may be more than the number of `rows`. */
    total: number;
    /** The rows to draw. The box draws the first few (`per-group`), or more in batches once narrowed. */
    rows: readonly SearchRow[];
}
```

### SearchIcon

*type*. What an action's `icon` can be.

```ts
type SearchIcon = SearchIconName | SearchIconPath;
```

### SearchIconName

*type*

```ts
type SearchIconName = (typeof SEARCH_ICON_NAMES)[number];
```

### SearchIconPath

*interface*. A page's own icon: SVG path data (`d`) on a 24 by 24 grid, one string or several. It is stroked, so draw it with lines. A toggle that is on fills it.

```ts
interface SearchIconPath {
    path: string | readonly string[];
}
```

### SearchPickDetail

*interface*. The `detail` of `kazoku-search-pick`.

```ts
interface SearchPickDetail {
    /** The row's id. */
    id: string;
    /** The id of the group the row is in. */
    group: string;
    /** The action's id. */
    action: string;
    /** The new state of a toggle action. Omitted for a plain button. */
    pressed?: boolean;
}
```

### SearchPreview

*interface*. What the preview pane shows for one row. Everything is optional: an empty preview shows the row's name, icon and kind.

```ts
interface SearchPreview {
    /** The name, when it should differ from the row's `label` (a longer form). */
    title?: string;
    /** The kind, in the user's language. Defaults to the group's label. */
    kind?: string;
    /** A few facts as label and value, at most `MAX_FACTS` (8). Values are text, never markup. */
    facts?: readonly SearchFact[];
    /** A picture URL, loaded lazily when the preview is shown, into a box of fixed size so nothing around it moves. Must pass `isSafeImageUrl`. */
    picture?: string;
    /** What the picture shows, for a screen reader. When omitted, the picture is decorative. */
    pictureAlt?: string;
    /** A node the page creates (a canvas, a drawing), shown in the picture's box instead of `picture`. It is kept and reused when the row is highlighted again. */
    element?: Node;
}
```

### SearchPreviewSource

*type*. The page's preview function. It receives the row, the group and the signal, and returns a preview or a promise of one. `undefined` means there is nothing more to show.

```ts
type SearchPreviewSource = (row: SearchRow, context: PreviewContext) => Promise<SearchPreview | undefined> | SearchPreview | undefined;
```

### SearchRow

*interface*. One result.

```ts
interface SearchRow {
    /** A stable id, reported in the pick event. */
    id: string;
    /** The name shown to the user, in their language. The part that matches the query is highlighted. */
    label: string;
    /** A second line (a kind, a place, a figure). It is not highlighted. */
    detail?: string;
    /** A small picture before the name, drawn 20 px square: a built-in shape (`disc`, `ring`, `star`, `dot`, `square`) with an optional colour, path data, a few characters (a flag), or a picture URL. Rows without one keep the space so the names line up. */
    icon?: RowIcon;
    /** The preview for this row, or a function that returns it when the row is highlighted. When omitted, the box's `loadPreview` is used; without that, the pane shows only the row's name, icon and kind. Nothing is requested for a row that is not highlighted. */
    preview?: SearchPreview | SearchPreviewSource;
    /** Up to three actions. The first is the default, fired by Enter or a press on the row's text. When omitted, the row has one action, `open`. */
    actions?: readonly SearchAction[];
}
```

### SearchRunner

*interface*. What `createSearchRunner` returns.

```ts
interface SearchRunner {
    /** Request `query` after the delay, replacing a request that is still waiting. `immediate` skips the delay. */
    request(query: string, group?: string, immediate?: boolean): void;
    /** Cancel the waiting request and abort the one in flight. Neither is answered. */
    cancel(): void;
    /** True while a request waits or a call is in flight. */
    readonly busy: boolean;
}
```

### SearchRunnerOptions

*interface*

```ts
interface SearchRunnerOptions {
    /** The page's source, read at each call so a page can replace it. */
    source: () => SearchSource | undefined;
    /** Delay in ms after the last keystroke before the source is called. 0 calls it at once. */
    debounceMs: number;
    /** Called when a call to the source starts. */
    onStart?: (query: string, group: string) => void;
    /** Called with the answer to the newest call, and never with an older one. */
    onAnswer: (groups: readonly SearchGroup[], query: string, group: string) => void;
    /** Called when the newest call failed. An aborted or replaced call is not a failure. */
    onFail?: (error: unknown, query: string, group: string) => void;
    /** Called when the newest call has ended, answered or failed. */
    onIdle?: () => void;
    /** Defaults to `setTimeout` and `clearTimeout`. */
    timers?: SearchTimers;
}
```

### SearchSource

*type*. The page's search function, which returns groups or a promise of them. When `group` is set, return as many rows as you can for that group (the box draws them in batches). Other groups may be sent with `rows: []` and their `total`, so the chips keep their counts.

```ts
type SearchSource = (query: string, context: SearchContext) => Promise<readonly SearchGroup[]> | readonly SearchGroup[];
```

### SearchTimers

*interface*. Timer functions for the runner, so a test can control time.

```ts
interface SearchTimers {
    set(run: () => void, ms: number): unknown;
    clear(handle: unknown): void;
}
```

### Segment

*interface*. A piece of a text: `match` is true for a part that matches the query.

```ts
interface Segment {
    text: string;
    match: boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/search-box/element`

3 values and 1 type.

```js
import { EVENT, SearchBoxElement, TAG } from '@johnmorrisdotca/kazoku-ui/search-box/element';
```

### EVENT

*constant*. Fired on the element when the reader picks a result's action. `detail` is `{ id, group, action, pressed? }`.

```ts
const EVENT = "kazoku-search-pick";
```

### SearchBoxElement

*class*. A search box that shows results in groups. The page sets `source` (an async function `(query, { signal, group }) => groups`) and listens for `kazoku-search-pick` with `{ id, group, action }`. `lang` picks the labels. `theme` is `light`, `dark` or omitted. `debounce` is the delay in ms after typing before the source is called (120). `per-group` is how many rows each group shows (3). `window` is how many rows a narrowed group draws at a time (20). `shortcut` names keys that focus the box (`/`, `mod+k`; off when omitted). `placeholder` replaces the box's hint (by default the word for Search). An action with `disabled` (and a `title` saying why) does nothing when pressed. A toggle's change is announced politely (`Favourite Mars, on`). A row may have an `icon` (drawn before its name) and a `preview`. `loadPreview` is the page's function for rows without a preview. With either, the highlighted row's preview is shown beside the list in a wide popup (about 540 px or more; the popup grows to this if the page has room), or in a narrow one in a sheet opened by a Details button. `preview="off"` turns previews off. Nothing is requested for a row that is not highlighted.

```ts
class SearchBoxElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The page's search function: `(query, { signal, group }) => groups`. The box gets results only from this. */
    get source(): SearchSource | undefined;
    set source(source: SearchSource | undefined);
    /**
     * The page's function for the previews of rows without a `preview`: `(row, { signal, group }) => preview`. It is called after a row has stayed highlighted for a short delay (`preview-delay`, 150 ms).
     * Moving to another row aborts the call, and a late answer is ignored. Answers are cached by row and language, so highlighting the same row again makes no call. Setting this property clears the cache and cancels any pending call.
     *
     * @example
     * box.loadPreview = async (row, { signal, group }) => (await fetch(`/previews/${group}/${row.id}.json`, { signal })).json();
     */
    get loadPreview(): SearchPreviewSource | undefined;
    set loadPreview(load: SearchPreviewSource | undefined);
    /**
     * Clears the cached previews and cancels any pending call, then requests the highlighted row again. Use it when the page's data changes.
     *
     * @example
     * box.clearPreviews();
     */
    clearPreviews(): void;
    /** The hint in the empty box. If omitted or empty, it is the word for Search in the box's language. Reading returns the text shown; setting writes the `placeholder` attribute. */
    get placeholder(): string;
    set placeholder(text: string);
    /** The text in the box. Setting it calls the source, as typing does. */
    get value(): string;
    set value(text: string);
    /** The number of times the results have been drawn, for tests. Each answer draws once; moving the highlight does not draw. */
    get drawCount(): number;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string): void;
    /** Focus the box. */
    focus(options?: FocusOptions): void;
    /** Close the popup and keep the text. */
    close(): void;
    /** Empty the box, close the popup, and remove the narrowing. */
    clear(): void;
    /** Set a toggle action's state in the drawn rows without calling the source again. */
    setPressed(group: string, id: string, action: string, pressed: boolean): void;
}
```

### TAG

*constant*. The element's tag name.

```ts
const TAG = "kazoku-search-box";
```

### SearchPickDetail

*interface*. The `detail` of `kazoku-search-pick`.

```ts
interface SearchPickDetail {
    /** The row's id. */
    id: string;
    /** The id of the group the row is in. */
    group: string;
    /** The action's id. */
    action: string;
    /** The new state of a toggle action. Omitted for a plain button. */
    pressed?: boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/search-box/define`

1 value and 0 types.

```js
import { defineSearchBox } from '@johnmorrisdotca/kazoku-ui/search-box/define';
```

### defineSearchBox

*function*. Registers `<kazoku-search-box>` in `registry`, and does nothing if the tag is already registered. Returns whether it registered.

```ts
function defineSearchBox(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/recent-searches`

10 values and 2 types.

```js
import { CHANGE_EVENT, DEFAULT_MAX, filterSearches, parseHistory, parseMax, PICK_EVENT, rememberSearch, removeSearch, TAG, WORDS } from '@johnmorrisdotca/kazoku-ui/recent-searches';
```

### CHANGE_EVENT

*constant*

```ts
const CHANGE_EVENT = "kazoku-recentchange";
```

### DEFAULT_MAX

*constant*

```ts
const DEFAULT_MAX = 10;
```

### filterSearches

*function*. Returns the matching queries in their existing order. An empty query matches all.

```ts
function filterSearches(items: readonly string[], text: string): string[];
```

### parseHistory

*function*. Parses a stored JSON array, dropping invalid, empty and duplicate entries.

```ts
function parseHistory(value: string | null, max?: number): string[];
```

### parseMax

*function*. Parses a positive integer limit, or returns the default.

```ts
function parseMax(value: string | null): number;
```

### PICK_EVENT

*constant*

```ts
const PICK_EVENT = "kazoku-recentpick";
```

### rememberSearch

*function*. Moves a query to the front, keeping its latest spelling and at most `max` entries.

```ts
function rememberSearch(items: readonly string[], text: string, max?: number): string[];
```

### removeSearch

*function*. Removes every entry that matches a query, ignoring case and width.

```ts
function removeSearch(items: readonly string[], text: string): string[];
```

### TAG

*constant*

```ts
const TAG = "kazoku-recent-searches";
```

### WORDS

*constant*. English, Japanese and French labels. The remove label goes around the search text.

```ts
const WORDS: {
    en: {
        recent: string;
        clear: string;
        remove: (text: string) => string;
    };
    ja: {
        recent: string;
        clear: string;
        remove: (text: string) => string;
    };
    fr: {
        recent: string;
        clear: string;
        remove: (text: string) => string;
    };
};
```

### RecentChangeDetail

*interface*

```ts
interface RecentChangeDetail {
    /** A copy of the full history, newest first. */
    items: string[];
    reason: "remember" | "remove" | "clear";
}
```

### RecentPickDetail

*interface*

```ts
interface RecentPickDetail {
    text: string;
}
```

## `@johnmorrisdotca/kazoku-ui/recent-searches/element`

4 values and 2 types.

```js
import { CHANGE_EVENT, PICK_EVENT, RecentSearchesElement, TAG } from '@johnmorrisdotca/kazoku-ui/recent-searches/element';
```

### CHANGE_EVENT

*constant*

```ts
const CHANGE_EVENT = "kazoku-recentchange";
```

### PICK_EVENT

*constant*

```ts
const PICK_EVENT = "kazoku-recentpick";
```

### RecentSearchesElement

*class*. Search history for the input whose id is in `for`. Put the element directly below the input.

```ts
class RecentSearchesElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldValue: string | null, value: string | null): void;
    /** Saves a query. Call it when the page runs the search. */
    remember(text: string): void;
    /** Removes a query from the history. With no argument, removes this element from the page. */
    remove(text?: string): void;
    /** Removes all queries, including those hidden by the current filter. */
    clear(): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-recent-searches";
```

### RecentChangeDetail

*interface*

```ts
interface RecentChangeDetail {
    /** A copy of the full history, newest first. */
    items: string[];
    reason: "remember" | "remove" | "clear";
}
```

### RecentPickDetail

*interface*

```ts
interface RecentPickDetail {
    text: string;
}
```

## `@johnmorrisdotca/kazoku-ui/recent-searches/define`

1 value and 0 types.

```js
import { defineRecentSearches } from '@johnmorrisdotca/kazoku-ui/recent-searches/define';
```

### defineRecentSearches

*function*. Registers the element if the tag is not taken.

```ts
function defineRecentSearches(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/time-scrubber`

36 values and 4 types.

```js
import { applyMove, clamp, clockText, coarserOf, DATE_KEY, DAY_MS, daysIn, dayStart, DEFAULT_FROM, DEFAULT_TO, EVENT, fieldText, fractionOf, hasTime, HOUR_MS, INSTANT_SCALES, isoDate, isoInstant, keyMove, languageOf, MINUTE_MS, momentAt, parseDate, parseInstant, partsOf, scaleOf, SCALES, SHORT_RANGE_MS, stepBy, TAG, ticksFor, utc, valueText, windowFor, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/time-scrubber';
```

### applyMove

*function*. Applies a key move to a time and limits it to the range.

```ts
function applyMove(ms: number, move: KeyMove, from: number, to: number, keepTime?: boolean): number;
```

### clamp

*constant*

```ts
const clamp: (ms: number, from: number, to: number) => number;
```

### clockText

*function*. The time of day in UTC, `09:30` (`09:30:15` with seconds, or when the instant has some).

```ts
function clockText(ms: number, seconds?: boolean): string;
```

### coarserOf

*constant*. The next larger scale: Page Up at the month scale moves a year. The year scale has none larger, so it moves ten years.

```ts
const coarserOf: (scale: Scale) => Scale | "decade";
```

### DATE_KEY

*constant*. The address key for the date, and for its scale (`date-scale`), unless `address-key` names another.

```ts
const DATE_KEY = "date";
```

### DAY_MS

*constant*

```ts
const DAY_MS = 86400000;
```

### daysIn

*function*. How many days a month has.

```ts
function daysIn(year: number, month: number): number;
```

### dayStart

*constant*. The UTC midnight at the start of the day of a time.

```ts
const dayStart: (ms: number) => number;
```

### DEFAULT_FROM

*constant*. The start of the default range.

```ts
const DEFAULT_FROM = "1900-01-01";
```

### DEFAULT_TO

*constant*

```ts
const DEFAULT_TO = "2100-12-31";
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-timechange";
```

### fieldText

*function*. Formats a date for the user's language: `2026-11-17` in English and French, `2026年11月17日` in Japanese. With `timed`, the UTC time of day follows: `2026-11-17 09:30 UTC`, `2026年11月17日 9:30 UTC`.

```ts
function fieldText(ms: number, language: Language, timed?: boolean): string;
```

### fractionOf

*constant*. A time's position on the track, 0 to 1.

```ts
const fractionOf: (ms: number, window: {
    start: number;
    end: number;
}) => number;
```

### hasTime

*constant*. Whether a `from`, `to` or `value` includes a time of day, which makes a range an instant range.

```ts
const hasTime: (text: string | null | undefined) => boolean;
```

### HOUR_MS

*constant*

```ts
const HOUR_MS = 3600000;
```

### INSTANT_SCALES

*constant*. An instant range adds the hour and the minute.

```ts
const INSTANT_SCALES: readonly ["year", "month", "day", "hour", "minute"];
```

### isoDate

*function*. `2026-11-17`.

```ts
function isoDate(ms: number): string;
```

### isoInstant

*function*. `2026-11-17T09:30:00Z`: an instant as ISO 8601, in UTC.

```ts
function isoInstant(ms: number): string;
```

### keyMove

*function*. Arrow keys step by one unit of the scale, Page Up and Page Down by one of the next larger scale (ten years at the year scale), and Home and End go to the ends of the range. Returns null for other keys.

```ts
function keyMove(key: string, scale: Scale): KeyMove | null;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### MINUTE_MS

*constant*

```ts
const MINUTE_MS = 60000;
```

### momentAt

*function*. The time at a point on the track, snapped to the scale: the year under the pointer (keeping month and day, clamped), the month (keeping the day) or the day.

```ts
function momentAt(fraction: number, scale: Scale, current: number, from: number, to: number, instant?: boolean): number;
```

### parseDate

*function*. Parses a date typed by a user: `2026-11-17`, `2026/11/17`, `2026.11.17`, `2026年11月17日`, `2026-11` (the 1st) or `2026` (January 1st). Full-width digits are fine.

```ts
function parseDate(text: string | null | undefined): number | null;
```

### parseInstant

*function*. Parses a date, or a date and time, typed by a user or set by a page: `2026-11-17`, `2026-11-17T09:30`, `2026-11-17 09:30:15`, `2026-11-17T09:30:15Z`, `2026-11-17T18:30+09:00`, `2026年11月17日 9:30`. A time without an offset is UTC. A date alone is its UTC midnight.

```ts
function parseInstant(text: string | null | undefined): number | null;
```

### partsOf

*function*. The year, month (1 to 12) and day of a moment.

```ts
function partsOf(ms: number): {
    year: number;
    month: number;
    day: number;
};
```

### scaleOf

*constant*. Parses a `scale` value; anything else gives `year`. Hour and minute are valid only for an instant range.

```ts
const scaleOf: (value: string | null | undefined, instant?: boolean) => Scale;
```

### SCALES

*constant*. The scales, coarse to fine. The scale sets how far an arrow key moves and how much time the track covers.

```ts
const SCALES: readonly ["year", "month", "day"];
```

### SHORT_RANGE_MS

*constant*. An instant range shorter than this shows the time of day everywhere, and puts ticks on hours or minutes.

```ts
const SHORT_RANGE_MS: number;
```

### stepBy

*function*. Moves a time by `n` years, months, days, hours or minutes. If the result would be past the end of the month (31 March plus a month), it uses the last day of that month. Year and month steps go to midnight unless `keepTime` is true (for an instant range).

```ts
function stepBy(ms: number, unit: Scale, n: number, keepTime?: boolean): number;
```

### TAG

*constant*

```ts
const TAG = "kazoku-time-scrubber";
```

### ticksFor

*function*. The ticks under the track for a window: a label for each decade (year scale), each month, or the 1st, 8th, 15th, 22nd and 29th. Never more than about 14.

```ts
function ticksFor(window: {
    start: number;
    end: number;
}, scale: Scale, language: Language, instant?: boolean): {
    fraction: number;
    label: string;
}[];
```

### utc

*function*. Midnight UTC of a year, month (1 to 12) and day, with a month or day that is too large clamped. Years 0 to 99 are not shifted to 1900.

```ts
function utc(year: number, month: number, day: number): number;
```

### valueText

*function*. The text a screen reader reads for the value: `2026` at the year scale, `November 2026` at the month scale, `17 November 2026` at the day (`2026年11月17日` in Japanese, `17 novembre 2026` in French). With `timed` (the hour and minute scales, or a short instant range) it is always the day and the time: `17 November 2026, 09:30 UTC`.

```ts
function valueText(ms: number, scale: Scale, language: Language, timed?: boolean): string;
```

### windowFor

*function*. The time span the track shows: the whole range at the year scale, the current year at the month scale, the current month at the day scale.

```ts
function windowFor(ms: number, scale: Scale, from: number, to: number, instant?: boolean): {
    start: number;
    end: number;
};
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, ScrubberWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<ScrubberWords>) => ScrubberWords;
```

### KeyMove

*type*. What a key does: step by a unit, or jump to the start or end of the range.

```ts
type KeyMove = {
    to: "from" | "to";
} | {
    by: number;
    unit: Scale;
};
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### Scale

*type*

```ts
type Scale = (typeof INSTANT_SCALES)[number];
```

### ScrubberWords

*interface*

```ts
interface ScrubberWords {
    /** The whole control's name for screen readers. */
    group: string;
    /** The slider's name. */
    slider: string;
    /** The date field's name. */
    field: string;
    /** The name of the row of scale buttons. */
    scales: string;
    /** The scale buttons: years, months, days, and for an instant range hours and minutes. */
    year: string;
    month: string;
    day: string;
    hour: string;
    minute: string;
    /** The field's message when the text is not a date. */
    invalid: string;
}
```

## `@johnmorrisdotca/kazoku-ui/time-scrubber/element`

3 values and 1 type.

```js
import { EVENT, TAG, TimeScrubberElement } from '@johnmorrisdotca/kazoku-ui/time-scrubber/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-timechange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-time-scrubber";
```

### TimeScrubberElement

*class*. Attributes: `from` and `to` (the range, `YYYY-MM-DD`; 1900-01-01 to 2100-12-31 by default), `value` (the day), `scale` (`year`, `month` or `day`), `instant` (an instant range: also on when `from` or `to` has a time, `2026-11-17T09:30:00Z`; `value` may then have one too, the scales add `hour` and `minute`, and the field shows the UTC time of day), `no-field` (the slider alone), `address` and `address-key` (`date` by default; the scale is kept under `<key>-scale`), `label`, `lang`, `theme`. Properties: `value` (milliseconds), `scale`, `words`. The part does not draw the page's scene.

```ts
class TimeScrubberElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The day, in milliseconds since 1970 (UTC). Setting it limits it to the range and reports `set`. */
    get value(): number;
    set value(next: number);
    /** `year`, `month` or `day`. */
    get scale(): Scale;
    set scale(next: Scale);
    /** Overrides the built-in labels. */
    set words(words: Partial<ScrubberWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### TimeChangeDetail

*interface*. The `detail` of the `kazoku-timechange` event.

```ts
interface TimeChangeDetail {
    /** The moment, in milliseconds since 1970 (UTC midnight of the day, or the instant in an instant range). */
    value: number;
    /** The same day as `2026-11-17`. */
    date: string;
    /** The moment as ISO 8601 in UTC, `2026-11-17T09:30:00Z` (midnight of the day for a day-only range). */
    instant: string;
    scale: Scale;
    /** `init` (once, at startup), `user` (the slider, a key, a scale button or the field) or `set` (a property or attribute). */
    reason: "init" | "user" | "set";
}
```

## `@johnmorrisdotca/kazoku-ui/time-scrubber/define`

1 value and 0 types.

```js
import { defineTimeScrubber } from '@johnmorrisdotca/kazoku-ui/time-scrubber/define';
```

### defineTimeScrubber

*function*

```ts
function defineTimeScrubber(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/choice-buttons`

14 values and 5 types.

```js
import { CHOICE_ADDRESS_KEY, choiceFromSelect, EVENT, labelOf, languageOf, LAYOUTS, moveChoice, parseLayout, parseOptions, pickValue, startValue, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/choice-buttons';
```

### CHOICE_ADDRESS_KEY

*constant*. The address key for the buttons' choice, unless `address-key` (or the element's `name`) names another.

```ts
const CHOICE_ADDRESS_KEY = "choice";
```

### choiceFromSelect

*function*. Replaces a <select> with `<kazoku-choice-buttons>` and returns the element. Each `<option>` becomes a button (the text is the English label and `data-label-ja` the Japanese one); an option with no value (such as a "Choose..." placeholder), or a disabled or hidden one, is left out. The select is hidden and its value follows the buttons (it gets `input` and `change` events when the user chooses, so existing listeners keep working); setting `select.value` in script does not move the buttons: set `element.value` instead, or dispatch a `change` event on the select. Throws if the tag is not defined (`import "@johnmorrisdotca/kazoku-ui/choice-buttons/define"` first).

```ts
function choiceFromSelect(select: HTMLSelectElement, options?: ChoiceFromSelectOptions): HTMLElement;
```

### EVENT

*constant*. The element's event name and tag name.

```ts
const EVENT = "kazoku-choicechange";
```

### labelOf

*constant*. A button's label in a language: the Japanese label for `ja` if there is one, else the English.

```ts
const labelOf: (option: ChoiceOption, language: Language) => string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### LAYOUTS

*constant*. The two layouts: the picture beside the label (`row`, the default) or over it (`tiles`).

```ts
const LAYOUTS: readonly ["row", "tiles"];
```

### moveChoice

*function*. The value a key moves to, as in a group of radio buttons: Arrow Right and Arrow Down go to the next, Arrow Left and Arrow Up to the previous (both wrap around at the ends), Home to the first and End to the last. Returns `undefined` for any other key, or if there is nothing to move to.

```ts
function moveChoice(key: string, values: readonly string[], current: string): string | undefined;
```

### parseLayout

*constant*. Returns `tiles` if the text is `tiles`, else `row`.

```ts
const parseLayout: (text: string | null | undefined) => Layout;
```

### parseOptions

*function*. Reads the options in a list. Each needs a non-empty text value. The label defaults to the value. Duplicate values and other entries are ignored.

```ts
function parseOptions(list: readonly unknown[] | null | undefined): ChoiceOption[];
```

### pickValue

*constant*. The value from an address or attribute if it is one of the options, else `undefined`.

```ts
const pickValue: (text: string | null | undefined, options: readonly ChoiceOption[]) => string | undefined;
```

### startValue

*constant*. The buttons' starting value: `text` if it is an option, else the first option's value. An empty string if there are no options.

```ts
const startValue: (text: string | null | undefined, options: readonly ChoiceOption[]) => string;
```

### TAG

*constant*

```ts
const TAG = "kazoku-choice-buttons";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, ChoiceWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<ChoiceWords>) => ChoiceWords;
```

### ChoiceFromSelectOptions

*interface*

```ts
interface ChoiceFromSelectOptions {
    /** SVG markup by option value. The page is responsible for the markup; see the guide. */
    icons?: Record<string, string>;
    /** `row` (the default) or `tiles`. */
    layout?: Layout;
    /** Keeps the choice in the address: `true` uses the select's `name` (or `choice`) as the key, or pass a key. */
    address?: boolean | string;
    /** The group's name. Defaults to the select's `aria-label`, else the text of its <label>, else "Choice" or 選択. */
    label?: string;
    /** `en` or `ja` for these buttons. By default they follow the page. */
    lang?: string;
}
```

### ChoiceOption

*interface*. One button: its value and its label.

```ts
interface ChoiceOption {
    /** The value sent in the event and stored in the address. Never empty. */
    value: string;
    /** The English label (and the fallback for any other language). */
    label: string;
    /** The Japanese label; the English one is used where this is missing. */
    labelJa?: string;
    /** An SVG fragment drawn over or beside the label. The page owns this markup; see the guide. */
    icon?: string;
}
```

### ChoiceWords

*interface*

```ts
interface ChoiceWords {
    /** The default name of the button group, shown above it and read by a screen reader. */
    group: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### Layout

*type*

```ts
type Layout = (typeof LAYOUTS)[number];
```

## `@johnmorrisdotca/kazoku-ui/choice-buttons/element`

3 values and 1 type.

```js
import { ChoiceButtonsElement, EVENT, TAG } from '@johnmorrisdotca/kazoku-ui/choice-buttons/element';
```

### ChoiceButtonsElement

*class*. Attributes: `value` (the selected value; sets the starting choice and follows the user's choice; defaults to the first option), `label` (the group's name, shown above the buttons and read by a screen reader; "Choice" or `選択` by default), `no-label` (hides the name visually), `layout` (`row`, the default, puts a picture beside its label; `tiles` stacks it over), `address` (keep the choice in the address under `address-key`, else `name`, else `choice`; the starting value is left out of the address), `lang` (`en` or `ja`), `theme` (`light` or `dark`). Options come from child `<option value="2d" data-label-ja="2次元">2D</option>` elements (the text is the English label), or from the `options` property, which wins.

```ts
class ChoiceButtonsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The value of the button that is on. Setting a value that is not an option does nothing. */
    get value(): string;
    set value(next: string);
    /** The options, as `{ value, label, labelJa?, icon? }`. Setting a list replaces the child `<option>` elements; setting `null` brings them back. The choice stays if it is still an option; otherwise the first option is selected. */
    get options(): readonly ChoiceOption[];
    set options(list: readonly ChoiceOption[] | null);
    /**
     * Pictures by value, as SVG markup: `{ "2d": "<svg viewBox=...>...</svg>" }`. The markup is parsed as an SVG fragment and its nodes are imported (never `innerHTML`); scripts, `foreignObject`, event
     * handlers and `javascript:` links are dropped. The page is responsible for the markup: pass only SVG it wrote itself. An option's `icon` takes priority over this.
     */
    get icons(): Readonly<Record<string, string>>;
    set icons(icons: Record<string, string> | null);
    /** Overrides the built-in labels, for example `{ group: "View" }`. */
    set words(words: Partial<ChoiceWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### EVENT

*constant*. The element's event name and tag name.

```ts
const EVENT = "kazoku-choicechange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-choice-buttons";
```

### ChoiceChangeDetail

*interface*. The `detail` of the `kazoku-choicechange` event.

```ts
interface ChoiceChangeDetail {
    /** The current value: one of the options' values. */
    value: string;
    /** `init` (once, at startup), `user` (a button or a key) or `set` (the `value` property or attribute, or new options that do not include the choice). */
    reason: "init" | "user" | "set";
}
```

## `@johnmorrisdotca/kazoku-ui/choice-buttons/define`

1 value and 0 types.

```js
import { defineChoiceButtons } from '@johnmorrisdotca/kazoku-ui/choice-buttons/define';
```

### defineChoiceButtons

*function*

```ts
function defineChoiceButtons(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/favourites`

20 values and 9 types.

```js
import { BUTTON_TAG, createFavourites, DEFAULT_STORE_KEY, EVENT, favouriteId, favouritesFor, FILE_VERSION, filterFavourites, groupByKind, languageOf, mergeFavourites, parseFavourites, readFavourite, safeLink, stringifyFavourites, TAG, titleIn, visibleFavourites, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/favourites';
```

### BUTTON_TAG

*constant*

```ts
const BUTTON_TAG = "kazoku-favourite-button";
```

### createFavourites

*function*. Creates a separate store on each call. Elements use `favouritesFor`, which shares one store per key.

```ts
function createFavourites(options?: FavouritesOptions): FavouritesStore;
```

### DEFAULT_STORE_KEY

*constant*

```ts
const DEFAULT_STORE_KEY = "kazoku-favourites";
```

### EVENT

*constant*. Fired by the button and the panel (bubbling and composed) after a favourite is saved, removed or given a note. `detail` is `{ id, saved, reason }`.

```ts
const EVENT = "kazoku-favouritechange";
```

### favouriteId

*constant*. The id of a favourite: the package, the kind and a key, joined by colons (`favouriteId("hoshi", "star", "HR2491")` is `hoshi:star:HR2491`).

```ts
const favouriteId: (pkg: string, kind: string, key: string | number) => string;
```

### favouritesFor

*function*. The shared store for a key, used by every button and panel on the page. It also picks up changes from other tabs.

```ts
function favouritesFor(key?: string): FavouritesStore;
```

### FILE_VERSION

*constant*

```ts
const FILE_VERSION = 1;
```

### filterFavourites

*function*. The entries whose title (in either language), kind or note contains every word of the query. An empty query keeps all.

```ts
function filterFavourites(items: readonly Favourite[], query: string): Favourite[];
```

### groupByKind

*function*. Groups entries by kind, in the order the kinds first appear.

```ts
function groupByKind(items: readonly Favourite[]): {
    kind: string;
    items: Favourite[];
}[];
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### mergeFavourites

*function*. Merges two lists by id. The entry changed later wins (the local one if the times are equal), so a removal made after a save stays removed.

```ts
function mergeFavourites(local: readonly Favourite[], remote: readonly Favourite[]): Favourite[];
```

### parseFavourites

*function*. Parses the list from stored or exported JSON (`{ version, items }` or a bare array), skipping invalid entries. A later entry with the same id replaces an earlier one. Unreadable input gives an empty list.

```ts
function parseFavourites(json: string | null | undefined, now?: string): Favourite[];
```

### readFavourite

*function*. Reads one entry from stored or imported data. Returns `undefined` if it has no id or title. Every field is validated: anything that is not a string is treated as empty.

```ts
function readFavourite(value: unknown, now: string): Favourite | undefined;
```

### safeLink

*function*. Returns the link if it is safe to put on a page (http, https or relative), else an empty string.

```ts
function safeLink(href: string): string;
```

### stringifyFavourites

*constant*. The list as JSON, with its version.

```ts
const stringifyFavourites: (items: readonly Favourite[]) => string;
```

### TAG

*constant*

```ts
const TAG = "kazoku-favourites";
```

### titleIn

*constant*. The title to show in a language: the Japanese title for Japanese, if there is one.

```ts
const titleIn: (one: Pick<Favourite, "title" | "titleJa">, language: Language) => string;
```

### visibleFavourites

*constant*. The entries to show: those not removed, newest first.

```ts
const visibleFavourites: (items: readonly Favourite[]) => Favourite[];
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, FavouritesWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language) => FavouritesWords;
```

### Favourite

*interface*. One saved thing. `id` is namespaced by package, `wakusei:body:mars`. A removed one stays in the list with `removed` set, so a sync can distinguish "removed here" from "never saved".

```ts
interface Favourite {
    id: string;
    /** The group it is listed in: `body`, `star`, `place`. */
    kind: string;
    title: string;
    titleJa: string;
    /** A link back to the matching view of the demo. */
    href: string;
    note: string;
    /** When it was saved, an ISO time. */
    added: string;
    /** When it last changed, an ISO time. A sync keeps the later of two. */
    updated: string;
    removed?: boolean;
}
```

### FavouriteChange

*type*

```ts
type FavouriteChange = {
    reason: "add" | "remove" | "note" | "clear" | "import" | "sync" | "storage";
    id?: string;
};
```

### FavouriteInput

*interface*. What a page passes to save one. The store manages `added`, `updated` and `note`.

```ts
interface FavouriteInput {
    id: string;
    kind?: string;
    title: string;
    titleJa?: string;
    href?: string;
    note?: string;
}
```

### FavouritesFile

*interface*. What is stored and exported.

```ts
interface FavouritesFile {
    version: 1;
    items: Favourite[];
}
```

### FavouritesOptions

*interface*

```ts
interface FavouritesOptions {
    /** The localStorage key. Defaults to `kazoku-favourites`; a package may use its own list. */
    key?: string;
    /** Where the list is saved; defaults to `localStorage`. If saving fails, the list still works for the visit. */
    storage?: Pick<Storage, "getItem" | "setItem"> | undefined;
    now?: () => string;
}
```

### FavouritesStore

*interface*

```ts
interface FavouritesStore {
    readonly key: string;
    /** The entries to show: not removed, newest first. */
    list(): Favourite[];
    /** All entries, including removed ones, as a sync sends them. */
    all(): Favourite[];
    has(id: string): boolean;
    get(id: string): Favourite | undefined;
    add(input: FavouriteInput): Favourite;
    remove(id: string): void;
    /** Adds it, or removes it if already saved. Returns whether it is now a favourite. */
    toggle(input: FavouriteInput): boolean;
    setNote(id: string, note: string): void;
    clear(): void;
    /** The list as JSON: `{ version: 1, items }`, without removed ones. */
    exportJson(): string;
    /** Imports a list from JSON. `merge` (the default) keeps existing entries and takes newer ones; `replace` keeps only the file's. Returns the number of favourites in the file, or 0 if it is not a favourites file. */
    importJson(json: string, mode?: "merge" | "replace"): number;
    filter(query: string): Favourite[];
    subscribe(listener: (change: FavouriteChange) => void): () => void;
    /** Reads the browser's copy again (after another tab changed it). */
    reload(): void;
    setSync(adapter: SyncAdapter | undefined): void;
    /** Pulls, merges (the later change wins), pushes and saves the result. Resolves to the number of favourites. If the adapter fails, rejects with its error and leaves the list unchanged. */
    sync(): Promise<number>;
}
```

### FavouritesWords

*interface*

```ts
interface FavouritesWords {
    /** The panel's title. */
    title: string;
    search: string;
    empty: string;
    noMatch: string;
    note: string;
    added: string;
    exportAll: string;
    importFile: string;
    clearAll: string;
    importBad: string;
    /** The button's name for the item called `title`. */
    save: (title: string) => string;
    unsave: (title: string) => string;
    remove: (title: string) => string;
    noteFor: (title: string) => string;
    count: (n: number) => string;
    imported: (n: number) => string;
    removed: (title: string) => string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### SyncAdapter

*interface*. How a page syncs the list with an account. `pull` returns the account's list and `push` receives the merged list, including removed entries. The store calls them only from `sync()`.

```ts
interface SyncAdapter {
    pull(): Promise<readonly Favourite[]>;
    push(items: readonly Favourite[]): Promise<void>;
}
```

## `@johnmorrisdotca/kazoku-ui/favourites/element`

5 values and 1 type.

```js
import { BUTTON_TAG, EVENT, FavouriteButtonElement, FavouritesElement, TAG } from '@johnmorrisdotca/kazoku-ui/favourites/element';
```

### BUTTON_TAG

*constant*

```ts
const BUTTON_TAG = "kazoku-favourite-button";
```

### EVENT

*constant*. Fired by the button and the panel (bubbling and composed) after a favourite is saved, removed or given a note. `detail` is `{ id, saved, reason }`.

```ts
const EVENT = "kazoku-favouritechange";
```

### FavouriteButtonElement

*class*. The heart button for one item, shown pressed when it is a favourite. Set `favourite-id`, `title` and, for the link back, `href` (defaults to the page's address).

```ts
class FavouriteButtonElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** Whether it is a favourite. */
    get saved(): boolean;
    /** Saves or removes it. Returns whether it is now a favourite. */
    toggle(): boolean;
}
```

### FavouritesElement

*class*. The "My favourites" panel: the saved items grouped by kind, with a search box, a note and a Remove button for each, and Export, Import and Remove all.

```ts
class FavouritesElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** The heading for each kind: `{ body: { en: "Planets and moons", ja: "惑星と衛星" } }`. A kind with no entry is shown as is. */
    get kindLabels(): Record<string, {
        en: string;
        ja?: string;
        fr?: string;
    }>;
    set kindLabels(value: Record<string, {
        en: string;
        ja?: string;
        fr?: string;
    }>);
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-favourites";
```

### FavouriteChangeDetail

*interface*

```ts
interface FavouriteChangeDetail {
    id: string;
    /** Whether it is now a favourite. */
    saved: boolean;
    reason: "add" | "remove" | "note" | "clear" | "import" | "sync" | "storage";
}
```

## `@johnmorrisdotca/kazoku-ui/favourites/define`

1 value and 0 types.

```js
import { defineFavourites } from '@johnmorrisdotca/kazoku-ui/favourites/define';
```

### defineFavourites

*function*

```ts
function defineFavourites(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/ruby`

2 values and 1 type.

```js
import { ruby, TAG } from '@johnmorrisdotca/kazoku-ui/ruby';
```

### ruby

*function*. Escapes text and adds furigana using the supplied split or the whole reading.

```ts
function ruby(text: string, reading?: string | null, parts?: readonly RubyPart[]): string;
```

### TAG

*constant*

```ts
const TAG = "kazoku-ruby";
```

### RubyPart

*interface*. A part of the written text with its reading, or null if the split is unknown.

```ts
interface RubyPart {
    readonly char: string;
    readonly reading: string | null;
}
```

## `@johnmorrisdotca/kazoku-ui/ruby/element`

2 values and 0 types.

```js
import { RubyElement, TAG } from '@johnmorrisdotca/kazoku-ui/ruby/element';
```

### RubyElement

*class*. Inline Japanese text with furigana. Attributes are `text` and `reading`.

```ts
class RubyElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    /** Optionally splits the text into parts, each with a reading. */
    get parts(): readonly RubyPart[];
    set parts(parts: readonly RubyPart[]);
    connectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-ruby";
```

## `@johnmorrisdotca/kazoku-ui/ruby/define`

1 value and 0 types.

```js
import { defineRuby } from '@johnmorrisdotca/kazoku-ui/ruby/define';
```

### defineRuby

*function*. Registers the ruby element. Returns false if the tag is already taken.

```ts
function defineRuby(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/filter-bar`

15 values and 8 types.

```js
import { chipLabel, chipText, cleanValue, countActive, EVENT, groupLabel, languageOf, optionLabel, readAddress, readRange, TAG, toggleValue, WORDS, wordsFor, writeAddress } from '@johnmorrisdotca/kazoku-ui/filter-bar';
```

### chipLabel

*constant*. The group's chip label in the user's language: the short name if there is one, else the group's name.

```ts
const chipLabel: (group: FilterGroup, language: Language) => string;
```

### chipText

*function*. A chip's text: the chosen option, `words.chosen` with the count if several, or `any`.

```ts
function chipText(group: FilterGroup, chosen: readonly string[], language: Language, words: {
    any: string;
    chosen: string;
}): string;
```

### cleanValue

*function*. A new value object with every group present, unknown groups and values removed, and at most one value in a group that is not `multiple`.

```ts
function cleanValue(groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>> | null | undefined): FilterValue;
```

### countActive

*constant*. The number of groups with a choice, shown on the phone's button.

```ts
const countActive: (groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>) => number;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-filterchange";
```

### groupLabel

*constant*. The group's name in the user's language: Japanese if there is one, else English.

```ts
const groupLabel: (group: FilterGroup, language: Language) => string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### optionLabel

*constant*. The option's name in the user's language: Japanese if there is one, else English.

```ts
const optionLabel: (option: FilterOption, language: Language) => string;
```

### readAddress

*function*. The values of the groups that appear in the address. A key with no value means an empty choice.

```ts
function readAddress(groups: readonly FilterGroup[], search: string): FilterValue;
```

### readRange

*function*. The numbers of a range value such as `100-300`, `100-` or `-300`. `null` for other text, and for a range whose start is above its end.

```ts
function readRange(value: string): {
    from?: number;
    to?: number;
} | null;
```

### TAG

*constant*

```ts
const TAG = "kazoku-filter-bar";
```

### toggleValue

*function*. The group's values after the user toggles `option`. It is added, or removed if already chosen. In a group that is not `multiple` it replaces the choice, and toggling it again clears it.

```ts
function toggleValue(group: FilterGroup, chosen: readonly string[], option: string): string[];
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, FilterWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<FilterWords>) => FilterWords;
```

### writeAddress

*function*. Writes the value into a search string: one key per group id, values joined with commas, other parameters kept. A group still at its starting value (`start`, the choice the page opened with) is left out. A group that started with a choice and is now empty is written as `id=`, so a reload does not restore the starting choice.

```ts
function writeAddress(search: string, groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>, start?: Readonly<Record<string, readonly string[] | undefined>>): string;
```

### FilterChip

*interface*. A chip for something the page holds itself, such as its search text, shown with the panel layout's chips.

```ts
interface FilterChip {
    id: string;
    label: string;
    labelJa?: string;
}
```

### FilterCounts

*type*. The panel layout's number on each option, by group id and then option value. In a group that is here, an option that is not listed counts as 0. A group that is not here shows no numbers.

```ts
type FilterCounts = Readonly<Record<string, Readonly<Record<string, number>> | undefined>>;
```

### FilterGroup

*interface*. One filter. `id` is its key in the value and in the address. A group takes one choice unless `multiple` is true. `chipLabel` and `chipLabelJa` are a shorter name for the desktop chip, where the full `label` is too wide. The phone sheet and the menu use the full name. A group with `range` takes one value, which is one of its options or a range such as `1980-1999`, `1980-` or `-1999`. `limit` is how many options the panel layout shows before its More button (10).

```ts
interface FilterGroup {
    id: string;
    label: string;
    labelJa?: string;
    chipLabel?: string;
    chipLabelJa?: string;
    options: readonly FilterOption[];
    multiple?: boolean;
    limit?: number;
    range?: FilterRange;
    /** Panel layout: a group with more options than its limit has a box that finds an option by name. */
    find?: boolean;
    /** Panel layout: the group is a button in a last row, and opens one at a time. */
    folded?: boolean;
    /** Panel layout: `count` lists the options with the highest counts first. */
    sort?: "count";
}
```

### FilterOption

*interface*. One choice in a group. `value` goes in the address and the event (no commas). `label` is shown to the user, and `labelJa` in Japanese.

```ts
interface FilterOption {
    value: string;
    label: string;
    labelJa?: string;
}
```

### FilterRange

*interface*. From and to number boxes for a group, in the panel layout: years, metres, a count. The numbers are 0 or more. `min`, `max` and the placeholders are hints on the boxes, and without a placeholder a box shows `min` or `max`. `unit` follows the boxes and the chip, and `unitJa` in Japanese.

```ts
interface FilterRange {
    min?: number;
    max?: number;
    fromPlaceholder?: string;
    toPlaceholder?: string;
    unit?: string;
    unitJa?: string;
    /** The digits a whole number has, such as 4 for a year. A shorter number is still being typed and is not used. */
    digits?: number;
}
```

### FilterValue

*type*. The chosen values by group id. A group with nothing chosen may be omitted.

```ts
type FilterValue = Record<string, string[]>;
```

### FilterWords

*interface*

```ts
interface FilterWords {
    /** The name of the whole bar, the phone's button and the sheet's title. */
    filters: string;
    /** The chip text when nothing is chosen: "Month: any". */
    any: string;
    /** The chip text when more than one is chosen; `{n}` is the number. */
    chosen: string;
    /** The sheet's button that shows the results; `{n}` is the number the page gives as `resultCount`. */
    show: string;
    /** The same button when the page has not set a count. */
    showResults: string;
    /** The sheet's button that turns every filter off. */
    clear: string;
    /** The sheet's button that closes it. */
    close: string;
    /** Added to the phone button's name for screen readers, for the active filters; `{n}` is the number. */
    active: string;
    /** The panel layout's count of matches; `{n}` is `resultCount` and `{total}` is `totalCount`. */
    of: string;
    /** The same when the page gives no total; `{n}` is the number. */
    results: string;
    /** The button that shows the rest of a long group's options; `{n}` is how many are hidden. */
    more: string;
    /** The same button once they are all shown. */
    less: string;
    /** In the box that finds an option in a long group. */
    find: string;
    /** Shown when no option has the text in that box. */
    noOption: string;
    /** The name of the panel's last row, which holds the folded groups. */
    moreFilters: string;
    /** A chip's name for screen readers; `{filter}` is the chip's text. */
    remove: string;
    /** The name of the list of chosen filters, for screen readers. */
    chosenList: string;
    /** Before the first box of a range. */
    from: string;
    /** Before the second box of a range. */
    to: string;
    /** A range with both ends; `{from}` and `{to}` are the numbers. */
    between: string;
    /** A range with a start only; `{from}` is the number. */
    atLeast: string;
    /** A range with an end only; `{to}` is the number. */
    atMost: string;
    /** Under the boxes when the first number is above the second. */
    badOrder: string;
    /** Under the boxes when one holds something that is not a number of 0 or more. */
    badNumber: string;
    /** Under a range's boxes when a number is too short, as "198" is for a year. {n} is the number of digits. */
    badDigits: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

## `@johnmorrisdotca/kazoku-ui/filter-bar/element`

3 values and 1 type.

```js
import { EVENT, FilterBarElement, TAG } from '@johnmorrisdotca/kazoku-ui/filter-bar/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-filterchange";
```

### FilterBarElement

*class*. Properties: `groups` (`[{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }]`; a group takes one choice unless `multiple` is true; `chipLabel` and `chipLabelJa` are a shorter name for the desktop chip only; the sheet and the menu keep `label`), `value` (`{ [groupId]: string[] }`), `resultCount` (the number on the sheet's "Show N" button) and `words` (overrides for the built-in labels). Attributes: `address` (keep the choices in the address, one key for each group id, values joined with commas, so `?month=jan,feb`), `label` (the bar's name), `lang` (`en` or `ja`), `theme` (`light` or `dark`). The part does not filter or draw the page's list.

With `layout="panel"`: `totalCount` (the "of 340" beside `resultCount`), `counts` (the number on each option, by group id and value), `extraChips` (chips for what the page holds itself, such as its search text), the `open` attribute (the panel is showing), and the slots `search` (the page's search field) and `panel` (the page's own rows at the end of the panel).

```ts
class FilterBarElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The filters. Setting them redraws the bar and keeps the choices that still exist. */
    get groups(): readonly FilterGroup[];
    set groups(groups: readonly FilterGroup[]);
    /** The choices by group id. Reading gives a copy, so set the property to change it. Setting it drops values the groups do not allow, redraws, updates the address and fires a change event. */
    get value(): FilterValue;
    set value(value: Readonly<Record<string, readonly string[] | undefined>>);
    /** The number of results for the current choices: on the sheet's "Show N" button, and in the panel layout's count. `undefined` gives a button with no number and no count. */
    get resultCount(): number | undefined;
    set resultCount(count: number | undefined);
    /** The number of items before any filter, for the panel layout's "12 of 340". */
    get totalCount(): number | undefined;
    set totalCount(total: number | undefined);
    /** The panel layout's number on each option. An option at 0 that is not chosen cannot be pressed. */
    get counts(): FilterCounts;
    set counts(counts: FilterCounts);
    /** The panel layout's chips for what the page holds itself. Removing one fires the change event with its id in `removed`. */
    get extraChips(): readonly FilterChip[];
    set extraChips(chips: readonly FilterChip[]);
    /** Overrides the built-in labels. */
    set words(words: Partial<FilterWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-filter-bar";
```

### FilterChangeDetail

*interface*. The `detail` of the `kazoku-filterchange` event.

```ts
interface FilterChangeDetail {
    /** The current choices by group id. Every group is present, with an empty list if nothing is chosen. */
    value: FilterValue;
    /** `true` when the user pressed the panel layout's Clear button, so the page empties what it holds itself, such as its search field. */
    cleared?: boolean;
    /** The `id` of one of the page's `extraChips` that the user removed. */
    removed?: string;
}
```

## `@johnmorrisdotca/kazoku-ui/filter-bar/define`

1 value and 0 types.

```js
import { defineFilterBar } from '@johnmorrisdotca/kazoku-ui/filter-bar/define';
```

### defineFilterBar

*function*

```ts
function defineFilterBar(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/address-state`

13 values and 8 types.

```js
import { applyParams, createAddressState, createAddressWriter, keepReadings, parseReadings, READINGS_KEY, READINGS_ON, READINGS_STORAGE_KEY, readingsParams, readingsStorage, readParam, readParams, readReadings } from '@johnmorrisdotca/kazoku-ui/address-state';
```

### applyParams

*function*. Applies `changes` to a search string. A value sets the parameter. `null`, `undefined` or the key's value in `defaults` removes it (so default choices do not appear in the URL). Other parameters keep their order. Returns a string such as `?a=1`, or an empty string.

```ts
function applyParams(search: string, changes: Readonly<Record<string, AddressValue>>, defaults?: Readonly<Record<string, string>>): string;
```

### createAddressState

*function*

```ts
function createAddressState(options?: AddressStateOptions): AddressState;
```

### createAddressWriter

*function*. Creates a writer that updates the URL in place (`replaceState`), keeping the pathname and hash. If a write fails, the latest value is written a second later. If that fails too, the writer logs a warning (only once) and gives up on that change. On a page that cannot change its URL (a sandboxed frame), nothing throws and the choices still work.

```ts
function createAddressWriter(options?: AddressWriterOptions): AddressWriter;
```

### keepReadings

*function*. Saves the user's setting of the switch on the device (`on` or `off`) for the next visit. Only the user's own presses are saved, not choices from a link.

```ts
function keepReadings(on: boolean): void;
```

### parseReadings

*function*. Parses the address value for readings: on for `on`, `1`, `true`, `yes` or the bare key (`?readings`), off for `off`, `0`, `false` or `no` (any case, spaces around it ignored), and `undefined` for no key or any other value. The caller then uses the choice saved on the device, or off if there is none.

```ts
function parseReadings(value: string | null | undefined): boolean | undefined;
```

### READINGS_KEY

*constant*. The address key: `?readings=on` turns the readings on.

```ts
const READINGS_KEY = "readings";
```

### READINGS_ON

*constant*. The value the address is given when the readings are on. Off is no key at all.

```ts
const READINGS_ON = "on";
```

### READINGS_STORAGE_KEY

*constant*. The localStorage key for the user's own setting of the switch.

```ts
const READINGS_STORAGE_KEY = "kazoku-readings";
```

### readingsParams

*function*. The address change for a choice, for `applyParams` or an address state's `setMany`: `{ readings: "on" }`, or `{ readings: null }` to take it off.

```ts
function readingsParams(on: boolean): {
    [READINGS_KEY]: string | null;
};
```

### readingsStorage

*constant*. This browser's localStorage, for `readReadings({ search, storage: readingsStorage() })`.

```ts
const readingsStorage: () => Storage | undefined;
```

### readParam

*function*. One parameter from a URL's search string, or `null`.

```ts
function readParam(key: string, search?: string): string | null;
```

### readParams

*function*. The parameters of a URL's search string. For a repeated parameter, the first value is used.

```ts
function readParams(search?: string): Record<string, string>;
```

### readReadings

*function*. Whether readings start on: from the address, else from the setting saved on the device, else off.

```ts
function readReadings(from?: RememberedReadings): boolean;
```

### AddressChange

*interface*. The change passed to a subscriber.

```ts
interface AddressChange {
    key: string;
    /** The key's new value in the URL, or `null` if it is absent. */
    value: string | null;
    /** The previous value, or `null` if it was absent. */
    previous: string | null;
    /** `set` (a `set`, `setMany` or `remove` on a state of this page) or `navigation` (the user went back or forward to another URL). */
    source: "set" | "navigation";
}
```

### AddressHost

*interface*. The parts of `window` that are used: the current location and a way to change it without adding a history entry.

```ts
interface AddressHost {
    location: {
        search: string;
        pathname: string;
        hash: string;
    };
    history: {
        state: unknown;
        replaceState(state: unknown, unused: string, url: string): void;
    };
    addEventListener?(type: "popstate", listener: () => void): void;
    removeEventListener?(type: "popstate", listener: () => void): void;
}
```

### AddressState

*interface*

```ts
interface AddressState {
    /** The key's value, including any pending change; else its default, else `null`. */
    get(key: string): string | null;
    /** Whether the URL, after pending changes, has the key. */
    has(key: string): boolean;
    /** All parameters, including pending changes. */
    all(): Record<string, string>;
    /** Sets a key; `null`, `undefined` or the key's default removes it. Subscribers are notified immediately; the URL is written after the delay. */
    set(key: string, value: AddressValue): void;
    setMany(values: Readonly<Record<string, AddressValue>>): void;
    remove(key: string): void;
    /** Subscribes to URL changes made through any address state on this page, and to back and forward navigation. `keys` limits it to those keys. Returns an unsubscribe function. */
    subscribe(listener: (change: AddressChange) => void, keys?: readonly string[]): () => void;
    /** Writes any pending changes. */
    flush(): void;
    /** Writes any pending changes and stops listening for back and forward navigation. */
    destroy(): void;
}
```

### AddressStateOptions

*interface*

```ts
interface AddressStateOptions {
    /** Default values by key. A value equal to its default is left out of the URL, and `get` returns the default when the URL has no value. */
    defaults?: Readonly<Record<string, string>>;
    /** As for `createAddressWriter`. */
    delay?: number;
    host?: AddressHost;
}
```

### AddressValue

*type*. A parameter value. `null` and `undefined` remove the parameter.

```ts
type AddressValue = string | number | null | undefined;
```

### AddressWriter

*interface*

```ts
interface AddressWriter {
    /** Schedules the URL's search string to become `compute(current search string)`. Calls within the delay are combined into one write, using only the latest `compute`. */
    write(compute: (search: string) => string): void;
    /** Writes any pending change now. */
    flush(): void;
    /** Discards any pending change. */
    cancel(): void;
}
```

### AddressWriterOptions

*interface*

```ts
interface AddressWriterOptions {
    /** The delay in milliseconds before writing, so that many changes become one write: Safari blocks a page that changes its URL more than a hundred times in thirty seconds. 250 by default; 0 writes immediately. */
    delay?: number;
    host?: AddressHost;
}
```

### RememberedReadings

*interface*. Where to read the choice from. A page that saves nothing passes neither.

```ts
interface RememberedReadings {
    /** A URL's search string such as `?readings=on`. */
    search?: string;
    /** A localStorage-like object. A store that throws is treated as empty. */
    storage?: Pick<Storage, "getItem">;
}
```

## `@johnmorrisdotca/kazoku-ui/save-image`

22 values and 7 types.

```js
import { downloadBlob, ERROR_EVENT, EVENT, filenameFor, FORMATS, formatsFor, kindOf, languageOf, MAX_PIXELS, MAX_SIDE, MIME, parseFormats, pixelSize, renderImage, saveImage, serializeElement, serializeSvg, sizeOf, svgToPng, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/save-image';
```

### downloadBlob

*function*. Downloads the blob with that file name.

```ts
function downloadBlob(blob: Blob, filename: string): void;
```

### ERROR_EVENT

*constant*

```ts
const ERROR_EVENT = "kazoku-saveerror";
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-save";
```

### filenameFor

*function*. A file name safe on any system, with the format's extension: no path, control characters or reserved characters, and at most 80 characters before the extension.

```ts
function filenameFor(name: string | null | undefined, format: Format): string;
```

### FORMATS

*constant*

```ts
const FORMATS: readonly ["png", "svg"];
```

### formatsFor

*constant*. The formats each kind of target supports: an SVG can be saved as PNG or SVG, and a canvas or other element only as PNG.

```ts
const formatsFor: (kind: TargetKind) => readonly Format[];
```

### kindOf

*function*. The kind of target.

```ts
function kindOf(target: Element): TargetKind;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### MAX_PIXELS

*constant*

```ts
const MAX_PIXELS = 36000000;
```

### MAX_SIDE

*constant*. The maximum side length and total pixels of a picture. Larger canvases fail in some browsers, so the scale is reduced instead.

```ts
const MAX_SIDE = 8192;
```

### MIME

*constant*

```ts
const MIME: Record<Format, string>;
```

### parseFormats

*function*. The formats of `formats="png svg"`: the known formats, without duplicates, in the order given. Defaults to `png` and `svg`.

```ts
function parseFormats(value: string | null | undefined): Format[];
```

### pixelSize

*function*. The pixels of a PNG of a target `width` by `height` CSS pixels at `scale`: in whole pixels, with the scale reduced so that no side exceeds MAX_SIDE and the total stays within MAX_PIXELS.

```ts
function pixelSize(width: number, height: number, scale: number): {
    width: number;
    height: number;
    scale: number;
};
```

### renderImage

*function*. Renders the target as a picture. Rejects if the target does not support the format (SVG from a canvas) or the browser cannot draw it.

```ts
function renderImage(target: Element, options: RenderImageOptions): Promise<Picture>;
```

### saveImage

*function*. Renders the target and downloads it as `name` with the format's extension.

```ts
function saveImage(target: Element, options: RenderImageOptions & {
    name?: string;
}): Promise<Picture & {
    filename: string;
}>;
```

### serializeElement

*function*. Serializes an element as an SVG that draws it in a `foreignObject`, with styles inlined.

```ts
function serializeElement(element: Element, options?: RenderOptions): {
    text: string;
    width: number;
    height: number;
};
```

### serializeSvg

*function*. Serializes an SVG as a standalone file, with namespaces, a size, a `viewBox` and (unless `inlineStyles` is false) its styles.

```ts
function serializeSvg(svg: Element, options?: RenderOptions): {
    text: string;
    width: number;
    height: number;
};
```

### sizeOf

*function*. The target's size in CSS pixels: a canvas's own size, else its size on the page, else an SVG's `viewBox`.

```ts
function sizeOf(target: Element): {
    width: number;
    height: number;
};
```

### svgToPng

*function*. Renders SVG text as a PNG at `scale` times its size. Rejects if the browser cannot draw it or the canvas would be tainted.

```ts
function svgToPng(text: string, width: number, height: number, scale: number, background?: string): Promise<{
    blob: Blob;
    width: number;
    height: number;
}>;
```

### TAG

*constant*

```ts
const TAG = "kazoku-save-image";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, SaveWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<SaveWords>) => SaveWords;
```

### Format

*type*

```ts
type Format = (typeof FORMATS)[number];
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### Picture

*interface*. The result of a render.

```ts
interface Picture {
    blob: Blob;
    format: Format;
    /** The picture's size: pixels for a PNG, CSS pixels for an SVG. */
    width: number;
    height: number;
}
```

### RenderImageOptions

*interface*

```ts
interface RenderImageOptions extends RenderOptions {
    format: Format;
    /** PNG pixels for each CSS pixel of an SVG or element. 2 by default. A canvas is saved at its own size. */
    scale?: number;
    /** A CSS background colour for a PNG; transparent if omitted. */
    background?: string;
}
```

### RenderOptions

*interface*

```ts
interface RenderOptions {
    /** Inlines computed styles, so the saved file looks the same without the page's stylesheets. On by default. */
    inlineStyles?: boolean;
}
```

### SaveWords

*interface*

```ts
interface SaveWords {
    group: string;
    png: string;
    svg: string;
    saved: string;
    failed: string;
}
```

### TargetKind

*type*. The kind of target: a canvas, an SVG, or any other element (drawn through an SVG `foreignObject`).

```ts
type TargetKind = "canvas" | "svg" | "element";
```

## `@johnmorrisdotca/kazoku-ui/save-image/element`

4 values and 2 types.

```js
import { ERROR_EVENT, EVENT, SaveImageElement, TAG } from '@johnmorrisdotca/kazoku-ui/save-image/element';
```

### ERROR_EVENT

*constant*

```ts
const ERROR_EVENT = "kazoku-saveerror";
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-save";
```

### SaveImageElement

*class*. Attributes: `for` (the id of the canvas, SVG or element to save; or set `element.target`), `formats` (`png svg`, the buttons, in order; formats the target does not support are left out), `name` (the file name without its extension; `image` by default), `scale` (PNG pixels for each CSS pixel of an SVG or element; 2 by default; a canvas is saved at its own size), `background` (a CSS colour behind a PNG; transparent without it), `manual` (make the picture and send the event, but do not download), `no-inline-styles` (leave the computed styles out of what is saved), `lang` (`en` or `ja`), `theme` (`light` or `dark`: its own appearance; otherwise the page's).

```ts
class SaveImageElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The element to save: the one with the `for` id, or the one you set. */
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Overrides the built-in labels, for example `{ png: "Download PNG" }`. */
    set words(words: Partial<SaveWords>);
    /** Saves the target in a format (default: the first button's) and resolves to the picture. Rejects with the same error as the `kazoku-saveerror` event. */
    save(format?: Format): Promise<SaveDetail>;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-save-image";
```

### SaveDetail

*interface*. The `detail` of the `kazoku-save` event.

```ts
interface SaveDetail extends Picture {
    /** The suggested file name, with the extension. */
    filename: string;
    /** `user` (a button) or `api` (`save()` called by the page). */
    reason: "user" | "api";
}
```

### SaveErrorDetail

*interface*. The `detail` of the `kazoku-saveerror` event.

```ts
interface SaveErrorDetail {
    format: Format;
    error: Error;
    reason: "user" | "api";
}
```

## `@johnmorrisdotca/kazoku-ui/save-image/define`

1 value and 0 types.

```js
import { defineSaveImage } from '@johnmorrisdotca/kazoku-ui/save-image/define';
```

### defineSaveImage

*function*

```ts
function defineSaveImage(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/speed-buttons`

14 values and 2 types.

```js
import { DEFAULT_STEPS, DEFAULT_UNIT, EVENT, languageOf, nearestStep, parseSpeed, parseSteps, SPEED_ADDRESS_KEY, speedText, startStep, stepFrom, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/speed-buttons';
```

### DEFAULT_STEPS

*constant*. The default steps: half speed, normal and double.

```ts
const DEFAULT_STEPS: readonly number[];
```

### DEFAULT_UNIT

*constant*. The default unit shown after the number on each button.

```ts
const DEFAULT_UNIT = "\u00D7";
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-speedchange";
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### nearestStep

*function*. The step nearest `value`: by ratio if both are above zero (so 2.5 is nearer 2 than 4), else by difference. Returns `undefined` if there are no steps.

```ts
function nearestStep(value: number, steps: readonly number[]): number | undefined;
```

### parseSpeed

*function*. Parses a speed from an address or attribute and returns the nearest step. Returns `undefined` if it is not a number. The first view controls' words `slow`, `medium` and `fast` mean 0.5, 1 and 2.

```ts
function parseSpeed(text: string | null | undefined, steps: readonly number[]): number | undefined;
```

### parseSteps

*function*. Parses the steps in a list such as `0.5 1 2` or `1, 10, 100`: finite numbers in order, without duplicates. Returns `fallback` if there are none. A step may be 0 (paused) or negative (backwards).

```ts
function parseSteps(text: string | null | undefined, fallback?: readonly number[]): number[];
```

### SPEED_ADDRESS_KEY

*constant*. The address key for the choice, unless `address-key` names another.

```ts
const SPEED_ADDRESS_KEY = "speed";
```

### speedText

*function*. Formats a number as a button shows it: `0.5×`, `1×`, `100×`, `−1×` (a real minus sign). At most four significant figures, so 0.333333 shows as `0.333×`.

```ts
function speedText(value: number, unit?: string): string;
```

### startStep

*function*. The starting step: 1 (normal speed) if present, else the first.

```ts
function startStep(steps: readonly number[]): number;
```

### stepFrom

*function*. The step after (`direction` 1) or before (-1) `value`, wrapping around, for a single button that cycles through the speeds.

```ts
function stepFrom(value: number, steps: readonly number[], direction?: 1 | -1): number;
```

### TAG

*constant*

```ts
const TAG = "kazoku-speed-buttons";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, SpeedWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<SpeedWords>) => SpeedWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### SpeedWords

*interface*

```ts
interface SpeedWords {
    /** The group's name, shown before the buttons and read by a screen reader. */
    group: string;
}
```

## `@johnmorrisdotca/kazoku-ui/speed-buttons/element`

3 values and 2 types.

```js
import { EVENT, SpeedButtonsElement, TAG } from '@johnmorrisdotca/kazoku-ui/speed-buttons/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-speedchange";
```

### SpeedButtonsElement

*class*

```ts
class SpeedButtonsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The current speed. Setting a speed that is not a step selects the nearest step. */
    get value(): number;
    set value(next: number | string);
    /** The speeds on the buttons. Setting a list (or text such as `1 10 100`) redraws them and selects the step nearest the current speed. */
    get steps(): readonly number[];
    set steps(list: readonly number[] | string);
    /** Overrides the built-in labels, for example `{ group: "Time" }`. */
    set words(words: Partial<SpeedWords>);
    /**
     * Custom text for each step in place of the number and unit, in the user's language: `text` is shown on the button and `label`, if set, is what a screen reader
     * reads. The view controls use it to show the time for one turn ("30 s") instead of `1×`. `null` restores the numbers.
     */
    get format(): StepFormat | null;
    set format(format: StepFormat | null);
    /** Moves to the next speed (`direction` 1) or the previous one (-1), wrapping around, for a single cycling button. */
    step(direction?: 1 | -1): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-speed-buttons";
```

### SpeedChangeDetail

*interface*. The `detail` of the `kazoku-speedchange` event.

```ts
interface SpeedChangeDetail {
    /** The current speed: one of `steps`. */
    value: number;
    steps: readonly number[];
    /** `init` (once, at startup), `user` (a button or `step()`) or `set` (the `value` property or attribute). */
    reason: "init" | "user" | "set";
}
```

### StepFormat

*type*. A step's text: what its button shows, and what a screen reader says if different.

```ts
type StepFormat = (value: number, language: Language) => {
    text: string;
    label?: string;
};
```

## `@johnmorrisdotca/kazoku-ui/speed-buttons/define`

1 value and 0 types.

```js
import { defineSpeedButtons } from '@johnmorrisdotca/kazoku-ui/speed-buttons/define';
```

### defineSpeedButtons

*function*

```ts
function defineSpeedButtons(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/replay-bar`

11 values and 2 types.

```js
import { addressKeys, DEFAULT_STEPS, EVENT, flagOn, languageOf, PLAY_KEY, REPEAT_KEY, SPEED_KEY, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/replay-bar';
```

### addressKeys

*function*. The address keys for play and repeat. `play:p,repeat:r` renames either; an unknown name is ignored.

```ts
function addressKeys(spec: string | null | undefined): {
    play: string;
    repeat: string;
};
```

### DEFAULT_STEPS

*constant*. The default replay speeds. A page can set its own with `steps`.

```ts
const DEFAULT_STEPS = "0.25 0.5 1 2 4";
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-replay";
```

### flagOn

*function*. Whether an address or attribute value means on. Anything else, including a missing value, is off.

```ts
function flagOn(value: string | null | undefined): boolean;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### PLAY_KEY

*constant*. The address key for playback, unless `address-keys` names another.

```ts
const PLAY_KEY = "play";
```

### REPEAT_KEY

*constant*. The address key for the repeat loop, unless `address-keys` names another.

```ts
const REPEAT_KEY = "repeat";
```

### SPEED_KEY

*constant*. The address key the bar's speed buttons use, so they do not share a view's `pace`.

```ts
const SPEED_KEY = "replay-speed";
```

### TAG

*constant*

```ts
const TAG = "kazoku-replay-bar";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, ReplayWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<ReplayWords>) => ReplayWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### ReplayWords

*interface*

```ts
interface ReplayWords {
    /** The bar's name for screen readers. */
    group: string;
    /** The button that starts playback. */
    play: string;
    /** The same button while playing. */
    pause: string;
    /** The button that goes back to the start. */
    start: string;
    /** The button that loops. */
    repeat: string;
}
```

## `@johnmorrisdotca/kazoku-ui/replay-bar/element`

3 values and 1 type.

```js
import { EVENT, ReplayBarElement, TAG } from '@johnmorrisdotca/kazoku-ui/replay-bar/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-replay";
```

### ReplayBarElement

*class*. Attributes: `playing` (present, or `on`, while playing), `repeat` (the loop), `no-repeat` (no Repeat button, and a repeat is never reported), `back-label` (the text of the back-to-start button), `steps` and `speed` (passed to the speed buttons), `scrub` (a date slider and field under the buttons: `range-from` and `range-to` are the range, `date` and `date-scale` the day and its scale, passed to `<kazoku-time-scrubber>`; the page listens for its `kazoku-timechange`; moving it never plays or pauses), `address` (keep play, repeat and the speed in the address), `address-keys` (`play:p,repeat:r`), `speed-key` (the speed's own key, `replay-speed` by default), `user-play` (kept for older pages; it has no effect, because Play always works with reduced motion), `lang`, `theme`. With reduced motion the view starts still with Play ready: `playing`, `play=on` in the address and the property do not start it. Only a press on Play does.

```ts
class ReplayBarElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether it is playing. With reduced motion this stays false until the user presses Play. */
    get playing(): boolean;
    set playing(next: boolean);
    /** Whether the page should loop at the end. */
    get repeat(): boolean;
    set repeat(next: boolean);
    /** Overrides the built-in labels. */
    set words(words: Partial<ReplayWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-replay-bar";
```

### ReplayDetail

*interface*. The `detail` of the `kazoku-replay` event.

```ts
interface ReplayDetail {
    /** What was pressed. `play` and `pause` share one button. */
    action: "play" | "pause" | "start" | "repeat";
    playing: boolean;
    repeat: boolean;
    /** `init` (once, at startup), `user` (a button) or `set` (a property or attribute). */
    reason: "init" | "user" | "set";
}
```

## `@johnmorrisdotca/kazoku-ui/replay-bar/define`

1 value and 0 types.

```js
import { defineReplayBar } from '@johnmorrisdotca/kazoku-ui/replay-bar/define';
```

### defineReplayBar

*function*

```ts
function defineReplayBar(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/options-window`

15 values and 8 types.

```js
import { addressKeys, frameOf, gestureHelp, languageOf, namedPlace, OPEN_KEY, parsePlace, parseVariant, PLACE_KEY, settle, SNAPS, TAG, VARIANTS, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/options-window';
```

### addressKeys

*function*. `open:ow,place:op` renames either key. A key not named keeps its default.

```ts
function addressKeys(raw: string | null | undefined): {
    open: string;
    place: string;
};
```

### frameOf

*function*. Combines the content (title, help and open state) with the chosen frame. Only the presentation differs between frames.

```ts
function frameOf(variant: Variant, content: WindowContent): WindowContent & {
    variant: Variant;
    presentation: "float" | "edge" | "wide";
};
```

### gestureHelp

*constant*. The view's mouse and keyboard instructions in the user's language, the same text the view controls show.

```ts
const gestureHelp: (language: Language) => string;
```

### languageOf

*constant*. Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### namedPlace

*function*. The top-left position of a window on a named corner or edge, kept inside the view.

```ts
function namedPlace(view: ViewSize, size: ViewSize, snap: Snap): Point;
```

### OPEN_KEY

*constant*

```ts
const OPEN_KEY = "open";
```

### parsePlace

*function*. Parses a saved position: a corner or edge name, or `x,y` pixels. Returns nothing for anything else.

```ts
function parsePlace(value: string | null | undefined): {
    snap: Exclude<Snap, "free">;
} | Point | null;
```

### parseVariant

*function*. The requested frame; the default is the card.

```ts
function parseVariant(value: string | null | undefined): Variant;
```

### PLACE_KEY

*constant*

```ts
const PLACE_KEY = "place";
```

### settle

*function*. Places a window dragged to `at`, kept inside the view. Within `snapPx` of an edge it snaps to it, and near two edges to the corner. With `snapPx` 0 it stays where the drag ended, still inside the view.

```ts
function settle(view: ViewSize, size: ViewSize, at: Point, snapPx?: number): Place;
```

### SNAPS

*constant*

```ts
const SNAPS: readonly ["tl", "tr", "bl", "br", "left", "right", "top", "bottom", "free"];
```

### TAG

*constant*

```ts
const TAG = "kazoku-options-window";
```

### VARIANTS

*constant*

```ts
const VARIANTS: readonly ["card", "shelf", "inspector"];
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, OptionsWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<OptionsWords>) => OptionsWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### OptionsWords

*interface*

```ts
interface OptionsWords {
    /** The window's default name. */
    group: string;
    /** The button that collapses the window to its title. */
    collapse: string;
    /** The title chip that opens a collapsed window. */
    expand: string;
    /** The ? button. */
    help: string;
    /** The same button while help is open. */
    closeHelp: string;
}
```

### Place

*interface*

```ts
interface Place extends Point {
    snap: Snap;
}
```

### Point

*interface*

```ts
interface Point {
    x: number;
    y: number;
}
```

### Snap

*type*

```ts
type Snap = (typeof SNAPS)[number];
```

### Variant

*type*

```ts
type Variant = (typeof VARIANTS)[number];
```

### ViewSize

*interface*

```ts
interface ViewSize {
    width: number;
    height: number;
}
```

### WindowContent

*interface*

```ts
interface WindowContent {
    title: string;
    help: string;
    open: boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/options-window/element`

2 values and 0 types.

```js
import { OptionsWindowElement, TAG } from '@johnmorrisdotca/kazoku-ui/options-window/element';
```

### OptionsWindowElement

*class*. Attributes: `title` (the name in the title bar), `variant` (`card`, `shelf` or `inspector`), `address` (keep the open state and position in the address), `address-keys` (`open:ow,place:op`), `storage` (the storage key when `address` is not set), `start` (`folded` to start as the title chip), `lang`, `theme`. The default slot holds the page's controls. The `help` slot holds this window's help, below the shared gesture instructions.

```ts
class OptionsWindowElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the window is open. A closed window is shown as a title chip. */
    get open(): boolean;
    set open(next: boolean);
    /** Overrides the built-in labels. */
    set words(words: Partial<OptionsWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-options-window";
```

## `@johnmorrisdotca/kazoku-ui/options-window/define`

1 value and 0 types.

```js
import { defineOptionsWindow } from '@johnmorrisdotca/kazoku-ui/options-window/define';
```

### defineOptionsWindow

*function*. Registers the options window. Returns false if the tag is already taken.

```ts
function defineOptionsWindow(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/embed-panel`

20 values and 5 types.

```js
import { attrText, DEFAULT_KINDS, DEFAULT_SIZE, DEFAULT_SIZES, EMBED_KINDS, embedSnippet, EVENT, filterItems, groupsOf, KIND_ADDRESS_KEY, kindLabel, languageOf, nearestSize, parseKinds, parseSizes, SEARCH_FROM, SIZE_ADDRESS_KEY, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/embed-panel';
```

### attrText

*function*. Formats attributes as written in a tag: `body="mars" moons`.

```ts
function attrText(attrs: SnippetSpec["attrs"]): string;
```

### DEFAULT_KINDS

*constant*. The default tabs: the seven types of code.

```ts
const DEFAULT_KINDS: readonly string[];
```

### DEFAULT_SIZE

*constant*. The initial size when the page does not set one, if it is among the sizes.

```ts
const DEFAULT_SIZE = 320;
```

### DEFAULT_SIZES

*constant*. The sizes (pixels across) the size buttons offer by default.

```ts
const DEFAULT_SIZES: readonly number[];
```

### EMBED_KINDS

*constant*. The kinds of code `embedSnippet` can write, in the panel's tab order.

```ts
const EMBED_KINDS: readonly ["html", "module", "react", "vue", "angular", "svelte", "iframe"];
```

### embedSnippet

*function*. Returns the code that adds an element to a page, for one kind of code: a script tag from the CDN, an ES module, a React component, a Vue single-file component, an Angular standalone component, a Svelte component, or an iframe.

```ts
function embedSnippet(kind: EmbedKind, spec: SnippetSpec): string;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-embedchange";
```

### filterItems

*function*. The items in `group` (all items if it is empty) whose label, id, group or words contain every word of `query`, ignoring case and accents.

```ts
function filterItems(items: readonly PickItem[], query?: string, group?: string): PickItem[];
```

### groupsOf

*function*. The unique groups in a list, in order of first appearance.

```ts
function groupsOf(items: readonly PickItem[]): string[];
```

### KIND_ADDRESS_KEY

*constant*. The URL parameters that store the panel's tab and size.

```ts
const KIND_ADDRESS_KEY = "embed";
```

### kindLabel

*function*. A tab's label: the built-in word for the id, else the page's `labels`, else the id.

```ts
function kindLabel(id: string, language: Language, labels?: Readonly<Record<string, string>>, overrides?: Partial<PanelWords>): string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### nearestSize

*function*. Chooses a size: the requested one if it is in the list, else the nearest one to it. With no valid request, returns the size nearest `DEFAULT_SIZE`.

```ts
function nearestSize(wish: number | string | null | undefined, sizes: readonly number[]): number;
```

### parseKinds

*function*. Parses tab ids from a string such as `html module react`: lower-cased, without duplicates, in order. Returns the default list if there are no valid ids.

```ts
function parseKinds(text: string | null | undefined, fallback?: readonly string[]): string[];
```

### parseSizes

*function*. Parses sizes from a string such as `160 240 320`: whole numbers from 16 to 4096, without duplicates, smallest first. Returns the default sizes if there are no valid numbers.

```ts
function parseSizes(text: string | null | undefined, fallback?: readonly number[]): number[];
```

### SEARCH_FROM

*constant*. The picker shows a search box when it has more than this many items.

```ts
const SEARCH_FROM = 12;
```

### SIZE_ADDRESS_KEY

*constant*

```ts
const SIZE_ADDRESS_KEY = "size";
```

### TAG

*constant*

```ts
const TAG = "kazoku-embed-panel";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, PanelWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<PanelWords>) => PanelWords;
```

### EmbedKind

*type*. One of the kinds in `EMBED_KINDS`.

```ts
type EmbedKind = (typeof EMBED_KINDS)[number];
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### PanelWords

*interface*

```ts
interface PanelWords {
    /** The panel's heading, shown with the `heading` attribute. */
    title: string;
    /** The name of the group of size buttons. */
    size: string;
    /** The name of the row of tabs. */
    kinds: string;
    /** The name of the picker. */
    pick: string;
    search: string;
    all: string;
    /** Shown below the picker when the search finds nothing. */
    none: string;
    /** The name of the picture beside the code. */
    preview: string;
    /** The name of the code box. */
    code: string;
    copy: string;
    copied: string;
    copyFail: string;
    open: string;
    docs: string;
    credits: string;
    /** Tab names (`kind_<id>`). */
    kind_html: string;
    kind_module: string;
    kind_react: string;
    kind_vue: string;
    kind_angular: string;
    kind_svelte: string;
    kind_iframe: string;
    kind_image: string;
    kind_element: string;
    kind_url: string;
    kind_svg: string;
}
```

### PickItem

*interface*. One item in the compact picker: a planet, a jersey, a stadium.

```ts
interface PickItem {
    /** The id that `value` returns. */
    id: string;
    /** The button text. */
    label: string;
    /** The item's group, shown as a filter chip above the list. Items with no group appear only under All. */
    group?: string;
    /** Extra search terms (another name, a country). */
    words?: string;
}
```

### SnippetSpec

*interface*. What `embedSnippet` needs to know about an element: its package, its name and its attributes.

```ts
interface SnippetSpec {
    /** The npm name, for the `import` lines: `@scope/name`. */
    package: string;
    /** The package on the CDN with its version: `https://cdn.jsdelivr.net/npm/@scope/name@1.2.3`. */
    cdn: string;
    /** The element's tag. */
    tag: string;
    /** The subpath (under the package name) that defines the tag; an empty string means the package's main entry. */
    element: string;
    /** Extra subpaths to load with it (data, looks); may be empty. */
    entries: readonly string[];
    /** The attributes, in the order they are written. A value of `""` is written as a bare attribute. */
    attrs: readonly (readonly [string, string])[];
    /** The name the React, Angular and plain module examples use: `planet` gives `Planet`, `PlanetComponent`, `app-planet` and `#planet`. */
    name: string;
    /** The embed page as an iframe. */
    iframe: {
        src: string;
        title: string;
        width: number;
        height: number;
    };
}
```

## `@johnmorrisdotca/kazoku-ui/embed-panel/element`

3 values and 4 types.

```js
import { EmbedPanelElement, EVENT, TAG } from '@johnmorrisdotca/kazoku-ui/embed-panel/element';
```

### EmbedPanelElement

*class*. Attributes: `kinds` (the tabs, `html module react vue angular svelte iframe` by default; you can add your own, such as `image`), `kind` (the initial tab), `sizes` (`160 240 320 480`) and `size` (the initial size, 320), `no-size` (hide the size choice), `value` (the picker's selection), `open-href` (the embed page), `docs-href` (the docs), `aspect` (the preview's height divided by its width, 1), `no-preview` (hide the preview), `heading` (show the shared heading), `search` / `no-search` (force the picker's search box on or off), `pick-label` (the picker's name), `address` (keep the tab and the size in the address under `kind-key`, `embed`, and `size-key`, `size`; initial values are omitted), `lang` (`en` or `ja`), `theme` (`light` or `dark`). Slots: `lede` (a line under the heading), `picker` (your own picker in place of the built-in one), `options` (your own choices between the size and the tabs), `actions` (more buttons beside Copy: Save SVG, Download). Parts: `panel`, `title`, `picker`, `size`, `tabs`, `tab`, `preview`, `note`, `code`, `copy`, `open`, `docs`, `credits`, `credit-link`. Custom properties: `--kazoku-preview-bg` (behind the preview, the page's surface colour by default), `--kazoku-preview-width` (the preview column, 260px).

```ts
class EmbedPanelElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The current tab, one of `kinds`. Setting any other value has no effect. */
    get kind(): string;
    set kind(kind: string);
    /** The current width in pixels, one of `sizes`. Setting another number selects the nearest size. */
    get size(): number;
    set size(size: number | string);
    /** The tabs, in order. Setting a list (or a string such as `html react iframe`) redraws them. */
    get kinds(): readonly string[];
    set kinds(list: readonly string[] | string);
    /** The sizes on the size buttons, smallest first. */
    get sizes(): readonly number[];
    set sizes(list: readonly number[] | string);
    /** The picker's selection (an item's `id`). Setting an id that is not in `items` has no effect. */
    get value(): string;
    set value(id: string);
    /** The built-in picker's items. To use your own picker, leave this empty and fill the `picker` slot. */
    get items(): readonly PickItem[];
    set items(items: readonly PickItem[]);
    /** Renders the content of a picker button: a node (such as a small picture) or a string. The default is the label. */
    set renderItem(render: ((item: PickItem) => Node | string) | undefined);
    /** Returns a tab's code for the current choices. Required: without it the code box is empty. Call `update()` after the page's choices change. */
    set generate(generate: ((context: EmbedContext) => string) | undefined);
    /** Returns the preview as a node, or nothing. Called when the preview's choices change. If it returns nothing on the iframe tab, the panel draws the iframe itself. */
    set preview(preview: ((context: EmbedContext) => Node | undefined) | undefined);
    /**
     * The credit line shown under the code (and read by screen readers): a string, a list of pieces, some of them links (the
     * licence and the source each linked, `["Flag: ", { text: "CC BY 2.5", href }, ", ", { text: "Wikimedia Commons", href }]`),
     * or a function of the choices that returns either. Only http, https and relative addresses become links, which open in a new tab.
     * The credit is supplied by the page and is not part of the copied code.
     *
     * @example
     * ```ts
     * const panel = document.querySelector("kazoku-embed-panel")!;
     * panel.credits = ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }];
     * ```
     */
    set credits(credits: Credits);
    /** A note above the code for the current tab ("The embed page is for a site that cannot run script."): a string, or a function of the choices. */
    set note(note: Text);
    /** Names for tabs that have no built-in name: `{ image: "Image address" }`. */
    set labels(labels: Record<string, string>);
    /** Overrides for the built-in words. */
    set words(words: Partial<PanelWords>);
    /** The URL of "Open the embed page". Set it again when the choices change the URL. */
    get openHref(): string;
    set openHref(href: string);
    /** The URL of "Read the docs". */
    get docsHref(): string;
    set docsHref(href: string);
    /** The current tab's code, which Copy copies. */
    get code(): string;
    /** Refreshes the code, credit, note and links, and the preview if its choices changed. Call it whenever the page's choices change. It fires no event. */
    update(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-embedchange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-embed-panel";
```

### CreditPart

*type*. One piece of a credit line: a string or a link. A link's `href` is used only if it is http, https or relative; otherwise (javascript:, data:) only its text is shown. Links open in a new tab.

```ts
type CreditPart = string | {
    text: string;
    href: string;
};
```

### Credits

*type*. The credit line: a string, a list of pieces (some of them links), or a function of the choices that returns either. If the function returns anything else, no credit is shown.

```ts
type Credits = string | readonly CreditPart[] | ((context: EmbedContext) => string | readonly CreditPart[]);
```

### EmbedChangeDetail

*interface*. The `detail` of the `kazoku-embedchange` event.

```ts
interface EmbedChangeDetail {
    kind: string;
    size: number;
    /** The picker's selection (an item's `id`), or an empty string without a built-in picker. */
    value: string;
    /** The current code to copy. */
    code: string;
    /** `init` (once, at startup), `kind` (a tab), `size` (a size button), `pick` (the picker) or `set` (a property or attribute). */
    reason: "init" | "kind" | "size" | "pick" | "set";
}
```

### EmbedContext

*interface*. The argument passed to the page's `generate`, `preview`, `credits` and `note` functions.

```ts
interface EmbedContext {
    /** The tab: `html`, `module`, `react`, `vue`, `angular`, `svelte`, `iframe`, or one the page added. */
    kind: string;
    /** The selected width in pixels. */
    size: number;
    /** True when the text is for the picture beside the code, not for the user to copy. The page may then use a relative address so the preview works where the page is served. */
    preview: boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/embed-panel/define`

1 value and 0 types.

```js
import { defineEmbedPanel } from '@johnmorrisdotca/kazoku-ui/embed-panel/define';
```

### defineEmbedPanel

*function*

```ts
function defineEmbedPanel(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/wide-layout`

15 values and 4 types.

```js
import { applyWide, EVENT, isTyping, languageOf, parseWide, readWide, TAG, WIDE_ADDRESS_KEY, WIDE_ATTRIBUTE, WIDE_MIN_WIDTH_PX, WIDE_STORAGE_KEY, wideCss, wideOf, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/wide-layout';
```

### applyWide

*function*. Applies the choice to the target.

```ts
function applyWide(target: Element, wide: boolean): void;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-widechange";
```

### isTyping

*function*. Whether a key press is the user typing: a text field, a select, an editable element, or any key with Ctrl, Command or Alt held. The T key is ignored then.

```ts
function isTyping(target: Element | null, event: {
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
}): boolean;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### parseWide

*function*. `on`, `1`, `true` and `wide` are wide; `off`, `0`, `false` and `normal` are not; anything else gives `undefined`.

```ts
function parseWide(value: unknown): boolean | undefined;
```

### readWide

*function*. The saved choice: from the address first, then the store. `undefined` if neither has one.

```ts
function readWide(from: RememberedWide): boolean | undefined;
```

### TAG

*constant*

```ts
const TAG = "kazoku-wide-toggle";
```

### WIDE_ADDRESS_KEY

*constant*. The address parameter, with `address`: `?wide=on`.

```ts
const WIDE_ADDRESS_KEY = "wide";
```

### WIDE_ATTRIBUTE

*constant*. The attribute set on the target: `data-wide="on"` when wide, none when normal.

```ts
const WIDE_ATTRIBUTE = "data-wide";
```

### WIDE_MIN_WIDTH_PX

*constant*. Below this width the layout is already one column, so the toggle is hidden and the rule has no effect.

```ts
const WIDE_MIN_WIDTH_PX = 641;
```

### WIDE_STORAGE_KEY

*constant*. The localStorage key, with a bare `storage`.

```ts
const WIDE_STORAGE_KEY = "kazoku-wide";
```

### wideCss

*function*. The layout CSS for a page. A `.kazoku-stage` holds a `.kazoku-view` and a `.kazoku-side`. In Normal the panel is a column beside the view. When an ancestor (the page's <html> by default) has `data-wide="on"` the stage is one column: the view takes the full width, 16:9 and no taller than `maxHeight` (a view limited by the maximum height stays full width, so it is wider than 16:9), and the panel moves below it as a row that wraps into a grid. On a phone the stage is always one column. The page's container must not limit its width in Wide (`[data-wide="on"] main { max-width: none }`).

```ts
function wideCss(options?: WideCssOptions): string;
```

### wideOf

*constant*. Whether a target is wide now.

```ts
const wideOf: (target: Element) => boolean;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, WideWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<WideWords>) => WideWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### RememberedWide

*interface*. The places to read a saved choice from. A page that saves nothing passes neither.

```ts
interface RememberedWide {
    /** An address' search string such as `?wide=on`, read with `addressKey`. */
    search?: string;
    addressKey?: string;
    /** A localStorage-like object and the key in it. A store that throws is treated as empty. */
    storage?: Pick<Storage, "getItem">;
    storageKey?: string;
}
```

### WideCssOptions

*interface*

```ts
interface WideCssOptions {
    /** The side panel's width in Normal. 320px by default. */
    side?: string;
    /** The view's maximum height in Wide, keeping 16:9. 80vh by default. */
    maxHeight?: string;
}
```

### WideWords

*interface*

```ts
interface WideWords {
    /** The group's name for screen readers. */
    group: string;
    /** The button in Normal, which switches to Wide. */
    wide: string;
    /** The button in Wide, which switches to Normal. */
    normal: string;
}
```

## `@johnmorrisdotca/kazoku-ui/wide-layout/element`

3 values and 1 type.

```js
import { EVENT, TAG, WideToggleElement } from '@johnmorrisdotca/kazoku-ui/wide-layout/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-widechange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-wide-toggle";
```

### WideToggleElement

*class*. Attributes: `value` (`on` or `off`; the choice), `target` (a CSS selector for the element that gets `data-wide`; the page's <html> by default), `address` (keep the choice in `?wide=`, or the key `address-key` names), `storage` (also remember it in localStorage under that key; a bare `storage` uses `kazoku-wide`), `keys` (`off` turns the T key off), `resize` (`off` stops the window `resize` event after a change), `lang` (`en` or `ja`), `theme` (`light` or `dark`: its own appearance; otherwise the page's). The starting choice comes from the first of: the address, the store, `value`, then the target's current value. On a phone the toggle is hidden, because the layout is already one column.

```ts
class WideToggleElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the page is wide. Setting it applies it (event reason `set`). */
    get wide(): boolean;
    set wide(next: boolean);
    /** The element that gets `data-wide`. */
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Overrides the built-in labels, for example `{ wide: "Theatre" }`. */
    set words(words: Partial<WideWords>);
    /** Switches between Normal and Wide, like the button. */
    toggle(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### WideChangeDetail

*interface*. The `detail` of the `kazoku-widechange` event.

```ts
interface WideChangeDetail {
    /** Whether the page is wide now. */
    wide: boolean;
    /** `init`, `user` (the button), `key` (the T key), `set` (the `value` property or attribute) or `external` (something else wrote the target's `data-wide`). */
    reason: "init" | "user" | "key" | "set" | "external";
    /** The element that gets `data-wide`. */
    target: Element;
}
```

## `@johnmorrisdotca/kazoku-ui/wide-layout/define`

1 value and 0 types.

```js
import { defineWideToggle } from '@johnmorrisdotca/kazoku-ui/wide-layout/define';
```

### defineWideToggle

*function*

```ts
function defineWideToggle(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/full-screen`

9 values and 3 types.

```js
import { EVENT, FULL_ATTRIBUTE, FULL_MIN_WIDTH_PX, FULL_PART_ATTRIBUTE, fullCss, languageOf, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/full-screen';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-fullchange";
```

### FULL_ATTRIBUTE

*constant*. On the page's <html> while its part fills the window.

```ts
const FULL_ATTRIBUTE = "data-full";
```

### FULL_MIN_WIDTH_PX

*constant*. Below this width the page is one column already, so the button is hidden and the part goes back.

```ts
const FULL_MIN_WIDTH_PX = 901;
```

### FULL_PART_ATTRIBUTE

*constant*. On the part that fills the window, only while it does.

```ts
const FULL_PART_ATTRIBUTE = "data-full-part";
```

### fullCss

*function*. The CSS the element adds to the page. The part fills the window. In a `.kazoku-stage` the `.kazoku-view` has the height, and the `.kazoku-side` beside it scrolls by itself, with room under it for the button.

```ts
function fullCss(options?: FullCssOptions): string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### TAG

*constant*

```ts
const TAG = "kazoku-full-screen";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, FullWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<FullWords>) => FullWords;
```

### FullCssOptions

*interface*

```ts
interface FullCssOptions {
    /** The width of the choices beside the view. A third of the window, up to 416 px, by default. */
    side?: string;
}
```

### FullWords

*interface*

```ts
interface FullWords {
    /** The button on the page, which opens the full window. */
    open: string;
    /** The button in the full window, which goes back to the page. */
    close: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

## `@johnmorrisdotca/kazoku-ui/full-screen/element`

3 values and 1 type.

```js
import { EVENT, FullScreenElement, TAG } from '@johnmorrisdotca/kazoku-ui/full-screen/element';
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-fullchange";
```

### FullScreenElement

*class*. Attributes: `target` (a CSS selector for the part that fills the window; the page's `<main>` by default), `browser` (`off` fills the window without asking for the browser's full screen), `lang` (`en`, `ja` or `fr`), `theme` (`light` or `dark`: its own appearance; otherwise the page's). Put the element straight in the `<body>` or inside the part. On a phone it is hidden.

```ts
class FullScreenElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the part fills the window. Setting it opens or closes it (event reason `set`). */
    get full(): boolean;
    set full(next: boolean);
    /** Overrides the built-in labels, for example `{ open: "Fill the window" }`. */
    set words(words: Partial<FullWords>);
    /** Opens or closes the full window, like the button. */
    toggle(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-full-screen";
```

### FullChangeDetail

*interface*. The `detail` of the `kazoku-fullchange` event.

```ts
interface FullChangeDetail {
    /** Whether the part fills the window now. */
    full: boolean;
    /** `user` (the button), `key` (Escape), `browser` (the browser left its full screen), `narrow` (the window became a phone's width) or `set` (the page's own code). */
    reason: "user" | "key" | "browser" | "narrow" | "set";
    /** The part that fills the window. */
    target: Element;
}
```

## `@johnmorrisdotca/kazoku-ui/full-screen/define`

1 value and 0 types.

```js
import { defineFullScreen } from '@johnmorrisdotca/kazoku-ui/full-screen/define';
```

### defineFullScreen

*function*

```ts
function defineFullScreen(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/detail-view`

18 values and 4 types.

```js
import { chooseTab, COLLAPSED_PX, EVENT_CHANGE, EVENT_CLOSE, EVENT_STEP, EVENT_TAB, keepsKey, languageOf, nextTab, PHONE_MAX_WIDTH_PX, squareIn, stepOf, SUBJECT_PROPERTIES, subjectSize, tabsOf, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/detail-view';
```

### chooseTab

*constant*. The tab to show: the requested one if it exists, else the first.

```ts
const chooseTab: (ids: readonly string[], wanted: string | null | undefined) => string | undefined;
```

### COLLAPSED_PX

*constant*. The subject's size on a phone once the page has scrolled it up into the header.

```ts
const COLLAPSED_PX = 72;
```

### EVENT_CHANGE

*constant*

```ts
const EVENT_CHANGE = "kazoku-detailchange";
```

### EVENT_CLOSE

*constant*

```ts
const EVENT_CLOSE = "kazoku-detailclose";
```

### EVENT_STEP

*constant*

```ts
const EVENT_STEP = "kazoku-detailstep";
```

### EVENT_TAB

*constant*

```ts
const EVENT_TAB = "kazoku-detailtab";
```

### keepsKey

*function*. Whether a key press should be left to the focused control (a field, slider or menu) and not handled by the view.

```ts
function keepsKey(target: {
    closest?: (selector: string) => unknown;
} | null, event: {
    ctrlKey?: boolean;
    metaKey?: boolean;
    altKey?: boolean;
    shiftKey?: boolean;
}): boolean;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### nextTab

*function*. The tab a key moves to (←, →, Home and End; arrows wrap around), or undefined for any other key.

```ts
function nextTab(ids: readonly string[], current: string | undefined, key: string): string | undefined;
```

### PHONE_MAX_WIDTH_PX

*constant*. The width at and below which the view is one column, with the subject on top.

```ts
const PHONE_MAX_WIDTH_PX = 800;
```

### squareIn

*constant*. The side of the largest square in a box, with `padding` on every side; never below zero.

```ts
const squareIn: (width: number, height: number, padding?: number) => number;
```

### stepOf

*function*. The direction a key steps between items: -1 for ← and 1 for →, if there is an item that way; otherwise undefined.

```ts
function stepOf(key: string, has: {
    previous: boolean;
    next: boolean;
}): -1 | 1 | undefined;
```

### SUBJECT_PROPERTIES

*constant*. The custom properties the element sets on itself, in pixels: the box the subject may fill, and the largest square in it.

```ts
const SUBJECT_PROPERTIES: {
    readonly width: "--kazoku-subject-width";
    readonly height: "--kazoku-subject-height";
    readonly size: "--kazoku-subject-size";
};
```

### subjectSize

*function*. The subject's size on a phone as the page scrolls. It is `full` at the top, shrinks one pixel for each pixel scrolled, and stops at `small`.

```ts
function subjectSize(full: number, small: number, scrolled: number): number;
```

### tabsOf

*function*. The tabs for a page's panels, in order, in the user's language. Panels marked off or without a name are skipped.

```ts
function tabsOf(panels: readonly TabSource[], language: Language): TabInfo[];
```

### TAG

*constant*

```ts
const TAG = "kazoku-detail-view";
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, DetailViewWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<DetailViewWords>) => DetailViewWords;
```

### DetailViewWords

*interface*

```ts
interface DetailViewWords {
    /** The close button: it returns to the list. */
    close: string;
    /** The button and key for the item before this one. */
    previous: string;
    /** The button and key for the item after this one. */
    next: string;
    /** The tab row's name for screen readers. */
    tabs: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### TabInfo

*interface*. A tab's settings, read from `data-tab`, `data-label`, `data-label-ja` and `data-off` on a child with `slot="tab"`.

```ts
interface TabInfo {
    id: string;
    label: string;
}
```

### TabSource

*interface*

```ts
interface TabSource {
    tab?: string | undefined;
    id?: string | undefined;
    label?: string | undefined;
    labelJa?: string | undefined;
    off?: boolean | undefined;
}
```

## `@johnmorrisdotca/kazoku-ui/detail-view/element`

2 values and 4 types.

```js
import { DetailViewElement, TAG } from '@johnmorrisdotca/kazoku-ui/detail-view/element';
```

### DetailViewElement

*class*. Attributes: `open` (shown, full screen; the rest of the page is inert while it is), `tab` (the tab shown), `has-prev` and `has-next` (there is an item that way, which enables the buttons and the ← → keys), `label` (the view's name for a screen reader when there is no title), `lang` (`en` or `ja`; else the page's), `theme` (`light` or `dark`). Slots: `subject`, `player`, `title`, `subtitle`, `badge`, `tab` (many; each with `data-tab`, `data-label`, optionally `data-label-ja` and `data-off`). Events: `kazoku-detailclose` (cancelable), `kazoku-detailstep`, `kazoku-detailtab`, `kazoku-detailchange`. Custom properties it sets on itself, in pixels: `--kazoku-subject-width`, `--kazoku-subject-height` and `--kazoku-subject-size` (the largest square in the subject's space), for sizing the drawing.

```ts
class DetailViewElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the view is open. */
    get open(): boolean;
    set open(value: boolean);
    /** The tab shown. Setting it shows that tab (event reason `set`). */
    get tab(): string | undefined;
    set tab(id: string | undefined);
    /** The current tabs, from the page's panels, in the user's language. */
    get tabs(): TabInfo[];
    /** Overrides the built-in labels. */
    set words(words: Partial<DetailViewWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, old: string | null, value: string | null): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-detail-view";
```

### DetailChangeDetail

*interface*. The detail of `kazoku-detailchange`: whether the view is now open.

```ts
interface DetailChangeDetail {
    open: boolean;
}
```

### DetailCloseDetail

*interface*. The detail of `kazoku-detailclose`: how the close was requested. Cancel the event to keep the view open.

```ts
interface DetailCloseDetail {
    reason: "button" | "key";
}
```

### DetailStepDetail

*interface*. The detail of `kazoku-detailstep`: -1 for the previous item, 1 for the next.

```ts
interface DetailStepDetail {
    step: -1 | 1;
    reason: "button" | "key";
}
```

### DetailTabDetail

*interface*. The detail of `kazoku-detailtab`: the tab now shown.

```ts
interface DetailTabDetail {
    tab: string;
    reason: "user" | "key" | "set";
}
```

## `@johnmorrisdotca/kazoku-ui/detail-view/define`

1 value and 0 types.

```js
import { defineDetailView } from '@johnmorrisdotca/kazoku-ui/detail-view/define';
```

### defineDetailView

*function*

```ts
function defineDetailView(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/page-frame`

19 values and 12 types.

```js
import { applyPageMeta, CREDITS_TAG, creditsText, escapeHtml, FOOTER_TAG, languageOf, licenceText, pageCreditsHtml, pageFooterHtml, pageHeaderHtml, pageHeadHtml, pageProblems, pageTitle, pickText, samePage, TAG, watchPageMeta, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/page-frame';
```

### applyPageMeta

*function*. Sets `document.title` and the description (and the Open Graph pair, when the page has them) from the page's text in `language`. Returns the values it set.

```ts
function applyPageMeta(doc: Document, texts: PageTexts, language: Language): {
    title: string;
    description: string;
};
```

### CREDITS_TAG

*constant*

```ts
const CREDITS_TAG = "kazoku-page-credits";
```

### creditsText

*function*. Builds a credit line from a view's `credits()`: each source's credit and licence, the package's own first, joined with semicolons and ending with a full stop. In Japanese the licence goes in one pair of `（）` and the sources are joined with `／`, with no full stop. An empty list gives an empty string.

```ts
function creditsText(credits: readonly DoorCredit[], language: Language, words: {
    nonCommercial: string;
    shareAlike: string;
}): string;
```

### escapeHtml

*constant*. Escapes text for use in HTML, between tags or inside a double-quoted attribute.

```ts
const escapeHtml: (text: string) => string;
```

### FOOTER_TAG

*constant*

```ts
const FOOTER_TAG = "kazoku-page-footer";
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### licenceText

*function*. A source's terms as text: the licence name, plus "non-commercial" or "share-alike" where they apply, so pages always show the terms of their data. In Japanese the terms follow the name in full-width parentheses: "CC BY-NC 3.0 IGO`（非営利のみ、同一条件で共有）`".

```ts
function licenceText(info: DoorSourceInfo, words: {
    nonCommercial: string;
    shareAlike: string;
}, language?: Language): string;
```

### pageCreditsHtml

*function*. `<kazoku-page-credits>` as a string, for a build. Pass the page's credit line, an `href` to a credits page, or both. A line passed in pieces keeps its links, both in the `credit-parts` attributes and in the content inside the tag.

```ts
function pageCreditsHtml(credits: PageCredits | undefined, options?: PageCreditsOptions): string;
```

### pageFooterHtml

*function*. `<kazoku-page-footer>` as a string, for a build: with the same links and text inside the tag as the no-script fallback.

```ts
function pageFooterHtml(options?: PageFooterOptions): string;
```

### pageHeaderHtml

*function*. `<kazoku-page-header>` as a string, for a build: the package's name, what this page shows, the page's description (used by `meta`) and the links, with the same text inside the tag as the no-script fallback. Needs no DOM.

```ts
function pageHeaderHtml(texts: PageTexts, options?: PageHeaderOptions): string;
```

### pageHeadHtml

*function*. The lines of `<head>` that name the page: `<title>`, the description, and the same two for a shared link (Open Graph). Write them at build time, so the built HTML has them and search results and link previews are correct without running any script. Needs no DOM.

```ts
function pageHeadHtml(texts: PageTexts, language?: Language): string;
```

### pageProblems

*function*. Lists the problems with one page's HTML, as strings; an empty list means there are none. A page needs a `<title>` and description in the HTML itself, a `<kazoku-page-header>` with a `what` attribute, and a `<kazoku-page-credits>` with a line of credits or a link to them. An embed page needs the credit line, marked `embed`.

```ts
function pageProblems(html: string, options?: PageCheckOptions): string[];
```

### pageTitle

*function*. The page's `<title>`: the package's name, then what the page shows ("Hoshi Stars: The 88 constellations"; in Japanese a full-width colon, in French a no-break space before it).

```ts
function pageTitle(text: Pick<PageText, "name" | "what">, language?: Language): string;
```

### pickText

*constant*. The text for `language`, or English if there is none.

```ts
const pickText: (texts: PageTexts, language: Language) => PageText;
```

### samePage

*function*. True when `href` (relative to `base`) is the page at `base`: `index.html`, `./` and `/demo/` are one page, and the query string and hash are ignored.

```ts
function samePage(href: string, base: string): boolean;
```

### TAG

*constant*

```ts
const TAG = "kazoku-page-header";
```

### watchPageMeta

*function*. Sets the title and description now, and again whenever the page's `lang` changes (the language picker sets it on `<html>`). Returns a function that stops watching.

```ts
function watchPageMeta(doc: Document, texts: PageTexts): () => void;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, PageFrameWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<PageFrameWords>) => PageFrameWords;
```

### CreditPart

*type*. One piece of a credit line: a string or a link. A link's `href` is used only if it is http, https or relative; otherwise (javascript:, data:) only its text is shown. Links open in a new tab.

```ts
type CreditPart = string | {
    text: string;
    href: string;
};
```

### DoorCredit

*interface*. What a view's `credits()` returns for each source that drew something in the last frame.

```ts
interface DoorCredit {
    source: DoorSourceInfo;
    /** True for the package's own bundled data, which the layers panel cannot switch off. */
    own: boolean;
    /** The number of marks or tiles drawn from it. */
    used: number;
}
```

### DoorSourceInfo

*interface*. The data door's description of a source: its name, its credit line, its licence and its page.

```ts
interface DoorSourceInfo {
    id: string;
    name: Bilingual;
    credit: Bilingual;
    /** `nameJa` is the name in Japanese for a Japanese line (a source's own terms, `"UCAC4の利用条件"`); if omitted, an ordinary phrase is translated automatically and an identifier is left as it is. */
    licence: {
        name: string;
        nameJa?: string;
        url: string;
        nonCommercial?: boolean;
        shareAlike?: boolean;
    };
    url: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### PageCheckOptions

*interface*. What a page must have. An embed page (made for someone else's site) needs only the credit line.

```ts
interface PageCheckOptions {
    /** True for a page embedded in another site. It needs the small credit line and no header. */
    embed?: boolean;
}
```

### PageCredits

*interface*. The page's credit line in each language: a string, or pieces (strings or `{ text, href }`) so that a licence and its source can each be a link (only http, https and relative addresses become links). English is required.

```ts
interface PageCredits {
    en: string | readonly CreditPart[];
    ja?: string | readonly CreditPart[];
    fr?: string | readonly CreditPart[];
}
```

### PageCreditsOptions

*interface*. Options for the credit line.

```ts
interface PageCreditsOptions {
    /** A link to the NOTICE or credits page ("Data and credits"). With a line of credits too, the link follows it. */
    href?: string;
    /** The small form for a page embedded in someone else's site: the credit line only. */
    embed?: boolean;
    /** The language of the text inside the tag. Default `en`. */
    language?: Language;
    /** Overrides for the built-in words. */
    words?: Partial<PageFrameWords>;
}
```

### PageFooterOptions

*interface*. Options for the footer.

```ts
interface PageFooterOptions {
    /** `view` (the default): one quiet line; `page`: the reading page's footer. */
    variant?: "view" | "page";
    /** The page of data and credits. */
    href?: string;
    /** The package's name, for "Drawn with …", and where it links. */
    package?: string;
    packageHref?: string;
    /** The how-to-cite page and the printable sheets. An omitted one gets no link. */
    citeHref?: string;
    sheetsHref?: string;
    /** A link home; `index.html` by default. */
    home?: string;
    /** The language of the text inside the tag. Default `en`. */
    language?: Language;
    /** Overrides for the built-in words. */
    words?: Partial<PageFrameWords>;
}
```

### PageFrameWords

*interface*

```ts
interface PageFrameWords {
    /** The link to the demo's home page. */
    home: string;
    /** The link to the printable sheets. */
    sheets: string;
    /** The link to the credits page, and the lead-in to a page's own credit line. */
    credits: string;
    /** The screen reader name of the header's links. */
    site: string;
    /** The separator between the package's name and what the page shows: a colon. */
    colon: string;
    /** The footer line of a view: a note about the positions shown. */
    positions: string;
    /** The footer's "Drawn with <package>". */
    drawnWith: string;
    /** The footer's lead-in to the link to every source. */
    sourcesLead: string;
    /** The footer's link to how to cite the page. */
    cite: string;
    /** The footer's link to the printable sheets. */
    sheetsToPrint: string;
    /** The terms a credit line names, after a licence. */
    nonCommercial: string;
    shareAlike: string;
}
```

### PageHeaderOptions

*interface*. Options for the header: its links and how it is written.

```ts
interface PageHeaderOptions {
    /** The demo's home page, as a URL relative to the page or absolute. Default `index.html`. */
    home?: string;
    /** The printable sheets, when the package has them. If omitted, the header has no Sheets link. */
    sheets?: string;
    /** The language of the text inside the tag. Default `en`; the element updates it to the current language. */
    language?: Language;
    /** Also set the document's title and description from this text when the language changes (the element's `meta` attribute). */
    meta?: boolean;
    /** Overrides for the built-in Home and sheets link text. */
    words?: Partial<PageFrameWords>;
}
```

### PageText

*interface*. A page's text in one language.

```ts
interface PageText {
    /** The package's name as written in that language: "Hoshi Stars". */
    name: string;
    /** What this page shows, in plain words for a person who has never heard of the package: "Every one of the 88 constellations, pictured". */
    what: string;
    /** The page's description, for a search result and a shared link: one or two sentences. */
    description: string;
}
```

### PageTexts

*interface*. A page's text in each language. English is required and is the fallback for missing languages.

```ts
interface PageTexts {
    en: PageText;
    ja?: PageText;
    fr?: PageText;
}
```

## `@johnmorrisdotca/kazoku-ui/page-frame/element`

6 values and 0 types.

```js
import { CREDITS_TAG, FOOTER_TAG, PageCreditsElement, PageFooterElement, PageHeaderElement, TAG } from '@johnmorrisdotca/kazoku-ui/page-frame/element';
```

### CREDITS_TAG

*constant*

```ts
const CREDITS_TAG = "kazoku-page-credits";
```

### FOOTER_TAG

*constant*

```ts
const FOOTER_TAG = "kazoku-page-footer";
```

### PageCreditsElement

*class*. Attributes: `credits` (this page's credit line, for example "Stars: Yale Bright Star Catalogue, public domain"), `credits-ja`, `credit-parts` and `credit-parts-ja` (the line in pieces, as JSON: `["Flag: ", { "text": "CC BY 2.5", "href": "https://creativecommons.org/licenses/by/2.5/" }]`, so a licence and its source can each be a link; only http, https and relative addresses become links), `href` (a link to the NOTICE or credits page, labelled "Data and credits"; with a line of credits, the link follows it), `embed` (the small form for a page embedded in someone else's: the credit line only) and `lang`. A line of credits alone is preceded by "Data and credits:". It is always visible, never collapsed. The content inside the tag is shown until the script loads, or if scripting is off. Parts: `box`, `text`, `link`, `credit-link` (a piece's link, which opens in a new tab).

```ts
class PageCreditsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Overrides for the built-in words, for example `{ credits: "Sources" }`. */
    set words(words: Partial<PageFrameWords>);
    /**
     * The credit line in pieces. It overrides the `credits` attributes. Give one list for all languages, or one per
     * (`{ en: [...], ja: [...] }`). A piece is a text or `{ text, href }`; only http, https and relative addresses become links.
     *
     * @example
     * ```ts
     * document.querySelector("kazoku-page-credits")!.credits = {
     *   en: ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }],
     *   ja: ["旗：", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }],
     * };
     * ```
     */
    set credits(pieces: readonly CreditPart[] | Partial<Record<Language, readonly CreditPart[]>> | null);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### PageFooterElement

*class*. Attributes: `variant` (`view`, the default: the one-line form for a view; or `page`: the reading page's footer), `note` and `note-ja` (the start of the view's line, "Positions computed for the time shown" by default), `href` (the page of data and credits), `package` (the name for "Drawn with …"), `package-href`, `cite-href` (how to cite), `sheets-href` (sheets to print), `home` (a link home; `index.html` by default), `home-label` (its text; "Home" by default), `placement` (`fixed` at the bottom left for a view, `absolute` or `static`), `lang`. The `sources` property takes a view's `credits()`. The footer shows each source's credit and licence, plus "non-commercial" or "share-alike" where they apply. Parts: `line`, `footer`, `credits`.

```ts
class PageFooterElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Overrides for the built-in words, for example `{ cite: "Cite this page" }`. */
    set words(words: Partial<PageFrameWords>);
    /** The sources the view used: its `credits()`. */
    get sources(): readonly DoorCredit[];
    set sources(next: readonly DoorCredit[]);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### PageHeaderElement

*class*. Attributes: `name` (the package's name), `what` (what this page shows, in plain words), `home` (the demo's home page; `index.html` by default), `sheets` (the printable sheets; there is no Sheets link without it), `description` (the page's description) and `meta` (also set the document's `<title>` and description from this text, in the current language, each time it changes), and `lang`. `name`, `what` and `description` each have a Japanese version with `-ja` (`what-ja`); a language without one gets the English. The `texts` property takes the same text as one table (`{ en: { name, what, description }, ja: { … } }`), the same table `pageHeadHtml` uses. On the home page, Home is marked as the current page. The content inside the tag is shown until the script loads, or if scripting is off. Parts: `bar`, `line`, `link`.

```ts
class PageHeaderElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The page's text as one table. It overrides the attributes. */
    get texts(): PageTexts | undefined;
    set texts(texts: PageTexts | undefined);
    /** Overrides for the built-in Home and sheets link text, for example `{ sheets: "Sheets to print" }`. */
    set words(words: Partial<PageFrameWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### TAG

*constant*

```ts
const TAG = "kazoku-page-header";
```

## `@johnmorrisdotca/kazoku-ui/page-frame/define`

1 value and 0 types.

```js
import { definePageFrame } from '@johnmorrisdotca/kazoku-ui/page-frame/define';
```

### definePageFrame

*function*. Registers the three tags on `registry`. Returns true if it registered at least one.

```ts
function definePageFrame(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/interface`

55 values and 27 types.

```js
import { canStep, cardProblems, COLOURS, contrastRatio, CONTROL_ORDER, cultureSegments, FONTS, formatMoment, formatValue, fromInputValue, hasValue, ICON_NAMES, ICON_STROKE, ICONS, iconSvg, installTokens, isIconName, isScaleStep, kui, LANGUAGE_SEGMENTS, languageOf, licenceText, lookName, LOOKS, luminance, nextLook, parseControls, parseLooks, parseScaleSteps, parseSegments, RADII, READABLE_PAIRS, readingProblems, say, SCALE_STEPS, scaleName, scientificParts, SIZES, sourcesFromCredits, SPEED_LADDER, speedWords, stepSpeed, superscript, TAG, TAGS, TIME_CONTROLS, toInputValue, TOKEN_PROPERTIES, tokensCss, trailText, unreadablePairs, VIEW_CONTROLS, WORDS, wordsFor, zoneName } from '@johnmorrisdotca/kazoku-ui/interface';
```

### canStep

*function*. Whether Faster or Slower has another step from `speed`.

```ts
function canStep(speed: number, direction: 1 | -1, ladder?: readonly number[]): boolean;
```

### cardProblems

*function*. Lists the problems with a card as text, for a test or a page's own check: a number with no source, a computed number with no value, no name, kind or stats, or a second button without a first. Returns an empty list when there are no problems.

```ts
function cardProblems(data: ObjectCardData): string[];
```

### COLOURS

*constant*. The design's colours. Text and icons have a contrast of at least 4.5:1 on every background below (a test checks this).

```ts
const COLOURS: {
    /** Behind a 3D or sky view. */
    readonly space: "#070A10";
    /** Behind a reading page. */
    readonly page: "#0B0E14";
    /** Bars, cards, panels and fields. */
    readonly panel: "#121722";
    /** 1 px borders, dividers, and the fill of an active or pressed control. */
    readonly line: "#232B3A";
    /** The border of an outlined button, and orbit lines. */
    readonly "line-strong": "#3A4860";
    /** Main text and icons. */
    readonly text: "#E8ECF2";
    /** Reading paragraphs, and labels on a view. */
    readonly "text-soft": "#C9D2E0";
    /** Labels, secondary lines, inactive items. */
    readonly "text-quiet": "#9AA6B8";
    /** The one action colour: the filled button, the active marker, the speed readout, checked boxes. */
    readonly sun: "#F2B84B";
    /** Text on `sun`. */
    readonly "on-sun": "#141413";
    /** Links. */
    readonly sky: "#8EC2FF";
    /** A link on hover. */
    readonly "sky-hover": "#B9D9FF";
};
```

### contrastRatio

*function*. The contrast ratio of two `#rrggbb` colours, 1 to 21, as defined by WCAG 2.

```ts
function contrastRatio(a: string, b: string): number;
```

### CONTROL_ORDER

*constant*. The controls in the design's order: slower, play or pause, faster, the clock, back to now, a divider, your place, layers, look, free flight.

```ts
const CONTROL_ORDER: readonly ["slower", "play", "faster", "clock", "now", "place", "layers", "look", "flight"];
```

### cultureSegments

*function*. The sky culture switch, in the user's language.

```ts
function cultureSegments(words: Pick<InterfaceWords, "western" | "japanese" | "chinese">): Segment[];
```

### FONTS

*constant*. The fonts: Plex Sans for text, with Plex Sans JP for Japanese, and Plex Mono for numbers, dates, times and units. System fonts are the fallback while a font loads.

```ts
const FONTS: {
    readonly sans: "\"IBM Plex Sans\", \"IBM Plex Sans JP\", system-ui, -apple-system, \"Hiragino Sans\", \"Noto Sans JP\", \"Segoe UI\", sans-serif";
    readonly mono: "\"IBM Plex Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, \"Noto Sans Mono CJK JP\", monospace";
};
```

### formatMoment

*function*. Formats a moment as the clock shows it: "10 Nov 2026 · 21:14", in Japanese `2026年11月10日 21:14`. An invalid date gives "—".

```ts
function formatMoment(ms: number, language: Language, zone?: "utc" | "local", withZone?: boolean): string;
```

### formatValue

*function*. Formats a number as the card shows it: up to six significant figures with thousands separators. Very large and very small numbers use a power of ten with a real superscript ("1.898 × 10²⁷", never "1.898e27"). Text is returned unchanged and a missing value is "—". This is the plain-text form. A part that can draw markup uses `scientificParts` and puts the exponent in `<sup>`.

```ts
function formatValue(value: string | number | null | undefined): string;
```

### fromInputValue

*function*. The moment for a `datetime-local` value, or `NaN` when the value is not a valid date and time.

```ts
function fromInputValue(text: string, zone?: "utc" | "local"): number;
```

### hasValue

*constant*. Whether a stat has a value to show.

```ts
const hasValue: (stat: CardStat) => boolean;
```

### ICON_NAMES

*constant*. The names of the built-in icons.

```ts
const ICON_NAMES: readonly ["slower", "play", "pause", "faster", "now", "place", "layers", "look", "flight", "close", "search", "menu"];
```

### ICON_STROKE

*constant*. The stroke width of every icon, in the 24-unit grid.

```ts
const ICON_STROKE = 1.75;
```

### ICONS

*constant*. The path data of each icon.

```ts
const ICONS: Readonly<Record<IconName, readonly string[]>>;
```

### iconSvg

*function*. An icon as SVG markup, for a page written as plain HTML: `iconSvg("play")`. It is hidden from a screen reader; the button has the accessible name.

```ts
function iconSvg(name: IconName): string;
```

### installTokens

*function*. Adds the tokens to a document's `:root`, once, as an adopted stylesheet where the browser supports them (no inline style, so a strict Content-Security-Policy allows it), else as a `<style>` carrying `nonce`. Calling it again does nothing.

```ts
function installTokens(doc?: Document, nonce?: string): void;
```

### isIconName

*constant*. Whether a string is the name of a built-in icon.

```ts
const isIconName: (name: string | null | undefined) => name is IconName;
```

### isScaleStep

*constant*. Whether a string is one of the steps.

```ts
const isScaleStep: (value: string | null | undefined) => value is ScaleStep;
```

### kui

*constant*. A CSS reference to a token, with the design's value as the fallback: `kui("panel")` is `var(--kui-panel, #121722)`.

```ts
const kui: (name: ColourName) => string;
```

### LANGUAGE_SEGMENTS

*constant*. The language switch: each language in its own name, never translated.

```ts
const LANGUAGE_SEGMENTS: readonly Segment[];
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### licenceText

*function*. A source's terms as text: the licence name, plus "non-commercial" or "share-alike" where they apply, so pages always show the terms of their data. In Japanese the terms follow the name in full-width parentheses: "CC BY-NC 3.0 IGO`（非営利のみ、同一条件で共有）`".

```ts
function licenceText(info: DoorSourceInfo, words: {
    nonCommercial: string;
    shareAlike: string;
}, language?: Language): string;
```

### lookName

*constant*. The look's name, taken from `words`.

```ts
const lookName: (look: Look, words: Pick<InterfaceWords, "lookLine" | "lookRealistic" | "lookPainted">) => string;
```

### LOOKS

*constant*. The looks a view can have, which the Look button cycles through: line, realistic, painted.

```ts
const LOOKS: readonly ["line", "realistic", "painted"];
```

### luminance

*function*. The relative luminance of a `#rrggbb` colour, as defined by WCAG 2.

```ts
function luminance(hex: string): number;
```

### nextLook

*function*. The look after `current` in `looks`, wrapping around at the end.

```ts
function nextLook(current: string | null | undefined, looks?: readonly Look[]): Look;
```

### parseControls

*function*. The controls a view offers, from a list such as `play clock layers`: only the nine names, each once, always in the design's order. A missing list is all nine.

```ts
function parseControls(text: string | null | undefined): ControlName[];
```

### parseLooks

*function*. The looks a view offers, from a list such as `realistic painted`, in the design's order; all three when it is empty.

```ts
function parseLooks(text: string | null | undefined): Look[];
```

### parseScaleSteps

*function*. The steps a view offers, from a list such as `surface solar stars`: only the five names, each once, always in the design's order whatever order the list is in. An empty or missing list is all five.

```ts
function parseScaleSteps(text: string | null | undefined): ScaleStep[];
```

### parseSegments

*function*. The segments in an `options` attribute: `western:Western|japanese:Japanese`. A segment with no colon is its own value and label. Empty values and repeats are left out.

```ts
function parseSegments(text: string | null | undefined): Segment[];
```

### RADII

*constant*. The radii, in px: controls, panels and cards, and the top corners of a phone sheet.

```ts
const RADII: {
    readonly control: 8;
    readonly panel: 12;
    readonly sheet: 16;
};
```

### READABLE_PAIRS

*constant*. The text or icon colour and background pairs that the design requires to have a contrast of at least 4.5:1: `[foreground, ground]`.

```ts
const READABLE_PAIRS: readonly (readonly [ColourName, ColourName])[];
```

### readingProblems

*function*. Lists the problems with a reading page's data as text: no name, no summary, no buttons, a number with no source, or a "Right now" row that does not have three tiles or has a blank one. Returns an empty list when there are no problems.

```ts
function readingProblems(data: ReadingPageData): string[];
```

### say

*constant*. `text` in the language, or the English when the text for that language is empty.

```ts
const say: (text: string | Bilingual, language: Language) => string;
```

### SCALE_STEPS

*constant*. The five steps of scale, from the nearest to the farthest.

```ts
const SCALE_STEPS: readonly ["surface", "moons", "solar", "stars", "galaxy"];
```

### scaleName

*constant*. A step's name, taken from `words`.

```ts
const scaleName: (step: ScaleStep, words: Pick<InterfaceWords, ScaleStep>) => string;
```

### scientificParts

*function*. The two parts of a very large or very small number (a size of a billion or more, or under a thousandth): "1.898" and 27 for 1.898e27. Returns `undefined` for text and for any number that is written in full.

```ts
function scientificParts(value: string | number | null | undefined): ScientificParts | undefined;
```

### SIZES

*constant*. The design's named sizes, in px.

```ts
const SIZES: {
    /** The minimum width and height of a touch target. */
    readonly touch: 44;
    /** An icon, and on a phone. */
    readonly icon: 18;
    readonly iconPhone: 20;
    /** Label type: capitals, 0.08em apart, `text-quiet`. */
    readonly label: 11;
    readonly control: 14;
    readonly reading: 16;
    readonly nameDesk: 56;
    readonly namePhone: 40;
    readonly nameCard: 26;
    readonly nameCardPhone: 24;
    readonly topBar: 64;
    readonly topBarPhone: 56;
    readonly controlBarPhone: 116;
    readonly scaleSwitch: 148;
    readonly panel: 320;
    readonly page: 1120;
};
```

### sourcesFromCredits

*function*. The outside sources among a view's credits, ready for the panel; the package's own data is left out, because it cannot be switched off. `enabled` returns whether a source is on (by default, all are). Store this list in the page. A source that is switched off draws nothing and drops out of `credits()`, but it must stay in the list so it can be switched on again.

```ts
function sourcesFromCredits(credits: readonly DoorCredit[], enabled?: (id: string) => boolean): LayerSource[];
```

### SPEED_LADDER

*constant*. The speeds Slower and Faster step through: real time, a minute, ten minutes, an hour, a day, a week, a month and a year each second.

```ts
const SPEED_LADDER: readonly number[];
```

### speedWords

*function*. Describes a speed in plain words: "1 hour each second", "Real time", "Paused", "2 days each second, backwards"; in Japanese "1`秒で`1`時間`", in French "1 heure par seconde".

```ts
function speedWords(speed: number, language: Language, running: boolean, words: Pick<InterfaceWords, "paused" | "realTime" | "backwards">): string;
```

### stepSpeed

*function*. The speed after one press of Faster (`direction` 1) or Slower (-1): the next step of `ladder` in the direction the clock is running, stopping at either end. From a speed of 0 it starts at the first step.

```ts
function stepSpeed(speed: number, direction: 1 | -1, ladder?: readonly number[]): number;
```

### superscript

*constant*. An exponent as superscript characters: 27 is "²⁷", -5 is "⁻⁵".

```ts
const superscript: (exponent: number) => string;
```

### TAG

*constant*

```ts
const TAG: "kazoku-control-bar";
```

### TAGS

*constant*

```ts
const TAGS: {
    readonly iconButton: "kazoku-icon-button";
    readonly controlBar: "kazoku-control-bar";
    readonly scaleSwitch: "kazoku-scale-switch";
    readonly objectCard: "kazoku-object-card";
    readonly layersPanel: "kazoku-layers-panel";
    readonly segmentedSwitch: "kazoku-segmented-switch";
    readonly button: "kazoku-button";
    readonly topBar: "kazoku-top-bar";
    readonly readingPage: "kazoku-reading-page";
};
```

### TIME_CONTROLS

*constant*. The controls on the near side of the divider, and on the far side of it.

```ts
const TIME_CONTROLS: readonly ControlName[];
```

### toInputValue

*function*. The value a `<input type="datetime-local">` takes for a moment: "2026-11-10T21:14".

```ts
function toInputValue(ms: number, zone?: "utc" | "local"): string;
```

### TOKEN_PROPERTIES

*constant*. Every token as `--kui-<name>: value`, the single source for the CSS below and the parts' fallbacks.

```ts
const TOKEN_PROPERTIES: Readonly<Record<string, string>>;
```

### tokensCss

*function*. The tokens as one CSS rule, for a `<style>` in the page, a build or `installTokens`.

```ts
function tokensCss(selector?: string): string;
```

### trailText

*function*. The trail as plain text, for a title or a test: "Solar system / Jupiter `木星`".

```ts
function trailText(items: readonly TrailItem[]): string;
```

### unreadablePairs

*function*. The pairs in `READABLE_PAIRS` below 4.5:1. The list is empty with the design's colours.

```ts
function unreadablePairs(colours?: Readonly<Record<string, string>>): string[];
```

### VIEW_CONTROLS

*constant*

```ts
const VIEW_CONTROLS: readonly ControlName[];
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, InterfaceWords>;
```

### wordsFor

*constant*. The words in a language, with the page's overrides applied: `wordsFor("en", { layers: "Show" })`.

```ts
const wordsFor: (language: Language, overrides?: Partial<InterfaceWords>) => InterfaceWords;
```

### zoneName

*function*. The short name of the time zone a moment is shown in: "UTC", or the device's own ("MST", "JST", "GMT+1"), as the browser names it at that moment (so daylight saving time is correct).

```ts
function zoneName(ms: number, language: Language, zone?: "utc" | "local"): string;
```

### BarClock

*interface*. The clock the control bar drives: a moment (milliseconds since 1970, UTC), a speed (clock seconds per real second; negative runs backwards; kept while paused) and a running flag.

```ts
interface BarClock {
    readonly time: number;
    readonly speed: number;
    readonly running: boolean;
    set(time: number | "now"): void;
    setSpeed(speed: number): void;
    play(): void;
    pause(): void;
    /** Calls `fn` on every change; returns the function that stops listening. */
    onChange(fn: (change: BarClockChange) => void): () => void;
}
```

### BarClockChange

*interface*. What a clock tells its listeners. `reason` says why it changed: `tick` means time passed, and the others mean a method was called.

```ts
interface BarClockChange {
    time: number;
    speed: number;
    running: boolean;
    reason: "tick" | "set" | "speed" | "play" | "pause";
}
```

### Bilingual

*interface*. A word or name in both languages.

```ts
interface Bilingual {
    en: string;
    ja: string;
    fr?: string;
}
```

### CardAction

*interface*. A button on the card, which is a link. The first is filled ("Open page") and the second is outlined.

```ts
interface CardAction {
    label: Bilingual;
    href: string;
}
```

### CardStat

*interface*. One number on the card: a label over a value.

```ts
interface CardStat {
    id: string;
    label: Bilingual;
    /** The value. Numbers are formatted with `formatValue`; text is shown as given. */
    value: string | number | null | undefined;
    /** The unit, shown after the value in the same mono type: "km", "K", "AU". */
    unit?: string;
    /** True when the page calculates it for the time shown (a distance now, a phase). Such a value is never blank. */
    computed?: boolean;
    /** Where the number comes from. Every number has one. */
    source: SourceLink | undefined;
}
```

### ColourName

*type*

```ts
type ColourName = keyof typeof COLOURS;
```

### ControlName

*type*

```ts
type ControlName = (typeof CONTROL_ORDER)[number];
```

### DoorCredit

*interface*. What a view's `credits()` returns for each source that drew something in the last frame.

```ts
interface DoorCredit {
    source: DoorSourceInfo;
    /** True for the package's own bundled data, which the layers panel cannot switch off. */
    own: boolean;
    /** The number of marks or tiles drawn from it. */
    used: number;
}
```

### DoorSourceInfo

*interface*. The data door's description of a source: its name, its credit line, its licence and its page.

```ts
interface DoorSourceInfo {
    id: string;
    name: Bilingual;
    credit: Bilingual;
    /** `nameJa` is the name in Japanese for a Japanese line (a source's own terms, `"UCAC4の利用条件"`); if omitted, an ordinary phrase is translated automatically and an identifier is left as it is. */
    licence: {
        name: string;
        nameJa?: string;
        url: string;
        nonCommercial?: boolean;
        shareAlike?: boolean;
    };
    url: string;
}
```

### IconName

*type*

```ts
type IconName = (typeof ICON_NAMES)[number];
```

### InterfaceWords

*interface*

```ts
interface InterfaceWords {
    slower: string;
    play: string;
    pause: string;
    faster: string;
    now: string;
    place: string;
    layers: string;
    look: string;
    flight: string;
    close: string;
    search: string;
    menu: string;
    lookLine: string;
    lookRealistic: string;
    lookPainted: string;
    controlBar: string;
    clockButton: string;
    pickerTitle: string;
    pickerField: string;
    pickerSet: string;
    pickerCancel: string;
    paused: string;
    realTime: string;
    backwards: string;
    scale: string;
    surface: string;
    moons: string;
    solar: string;
    stars: string;
    galaxy: string;
    card: string;
    everyNumber: string;
    everyNumberLink: string;
    everyNumberTail: string;
    source: string;
    noValue: string;
    computed: string;
    layersTitle: string;
    dataSources: string;
    nonCommercial: string;
    shareAlike: string;
    languageGroup: string;
    cultureGroup: string;
    western: string;
    japanese: string;
    chinese: string;
    topBar: string;
    trail: string;
    searchField: string;
    home: string;
    readings: string;
    rightNow: string;
    theNumbers: string;
    measure: string;
    value: string;
    comparison: string;
    related: string;
    sourceWord: string;
    tapNote: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### LayerItem

*interface*. One layer a view offers: Orbits, Names, Moons, Spacecraft, Constellations, Black holes, and whatever else the view has.

```ts
interface LayerItem {
    id: string;
    label: Bilingual;
    checked: boolean;
}
```

### LayerSource

*interface*. One outside data source in the panel, with whether it is switched on.

```ts
interface LayerSource {
    info: DoorSourceInfo;
    enabled: boolean;
}
```

### Look

*type*

```ts
type Look = (typeof LOOKS)[number];
```

### ObjectCardData

*interface*. Everything the card shows.

```ts
interface ObjectCardData {
    /** The label line: the kind, such as "Planet · gas giant". */
    kind: Bilingual;
    /** The name in English and Japanese, shown side by side: "Mars 火星". */
    name: Bilingual;
    stats: readonly CardStat[];
    primary?: CardAction;
    secondary?: CardAction;
}
```

### ReadingGroup

*interface*. A group of related objects under a heading: "Its moons", "Places to land".

```ts
interface ReadingGroup {
    title: Bilingual;
    items: readonly ReadingRelated[];
}
```

### ReadingPageData

*interface*. Everything the reading page shows.

```ts
interface ReadingPageData {
    picture?: {
        src: string;
        alt: Bilingual;
    };
    /** The breadcrumb to this page: Atlas / Planets / Mars. */
    breadcrumb?: readonly TrailItem[];
    kind: Bilingual;
    name: Bilingual;
    /** One sentence. */
    summary: Bilingual;
    /** The buttons: the first is filled ("See it in the Universe"), the rest outlined. */
    actions: readonly CardAction[];
    /** Three tiles. */
    now: readonly ReadingTile[];
    numbers: readonly ReadingRow[];
    related: readonly ReadingGroup[];
}
```

### ReadingRelated

*interface*. A link tile to a related object.

```ts
interface ReadingRelated {
    label: Bilingual;
    /** What kind of thing it is, or a short line of numbers in the monospace font: "about 22 km across · orbits in 7 h 39 min". */
    kind?: Bilingual;
    /** The URL of a small picture. */
    picture?: string;
    href: string;
}
```

### ReadingRow

*interface*. One row of "The numbers": the measure, its value, a comparison, and where the number comes from.

```ts
interface ReadingRow {
    label: Bilingual;
    value: string | number | null | undefined;
    unit?: string;
    /** A comparison: "11 times Earth's radius". */
    comparison?: Bilingual;
    source: SourceLink | undefined;
}
```

### ReadingTile

*interface*. One of the three "Right now" tiles: a label above a monospaced value, calculated for the time shown.

```ts
interface ReadingTile {
    label: Bilingual;
    value: string | number | null | undefined;
    unit?: string;
    /** A small line under the value: "Light takes 43 minutes to arrive". */
    note?: Bilingual;
    /** A link at the bottom of the tile: "Show my sky". */
    link?: CardAction;
    source: SourceLink | undefined;
}
```

### ScaleStep

*type*

```ts
type ScaleStep = (typeof SCALE_STEPS)[number];
```

### ScientificParts

*interface*. A number split into mantissa and exponent, for a part that draws the exponent as a real superscript: `1.898 × 10` and `27`.

```ts
interface ScientificParts {
    mantissa: string;
    exponent: number;
}
```

### SectionLink

*interface*. One of the top bar's section links (such as Now, Universe or Atlas). The current one is marked.

```ts
interface SectionLink {
    label: string;
    href: string;
    current?: boolean;
}
```

### Segment

*interface*. One segment: its value and label.

```ts
interface Segment {
    value: string;
    label: string;
}
```

### SourceLink

*interface*. The source of a number.

```ts
interface SourceLink {
    /** What the link says, such as "NASA Planetary Fact Sheet". */
    label: string | Bilingual;
    href: string;
}
```

### TrailItem

*interface*. One step of the trail to the current page. A string is shown as is; an English and Japanese pair is shown side by side. Every step but the last can be a link.

```ts
interface TrailItem {
    label: string | Bilingual;
    href?: string;
}
```

## `@johnmorrisdotca/kazoku-ui/interface/element`

27 values and 5 types.

```js
import { BUTTON_TAG, ButtonElement, CARD_CLOSE_EVENT, CONTROL_BAR_TAG, CONTROL_EVENT, ControlBarElement, filledButtonCount, ICON_BUTTON_TAG, IconButtonElement, InterfacePart, LAYER_EVENT, LAYERS_PANEL_TAG, LayersPanelElement, OBJECT_CARD_TAG, ObjectCardElement, READING_PAGE_TAG, ReadingPageElement, SCALE_EVENT, SCALE_SWITCH_TAG, ScaleSwitchElement, SEGMENT_EVENT, SEGMENTED_SWITCH_TAG, SegmentedSwitchElement, TAG, TOP_BAR_EVENT, TOP_BAR_TAG, TopBarElement } from '@johnmorrisdotca/kazoku-ui/interface/element';
```

### BUTTON_TAG

*constant*

```ts
const BUTTON_TAG = "kazoku-button";
```

### ButtonElement

*class*. A button for the main action (`variant="filled"`, in `sun`; one per screen) or for any other action (outlined, the default).

Attributes: `variant` (`filled` or `outlined`), `href` (makes it a link, a real `<a href>`), `target`, `rel`, `disabled` (a button only), `icon` (a built-in icon name, drawn before the words), `lang`. The text inside the tag is the label. A second filled button in a screen logs a console warning, once. When a page shows several screens at once (a gallery of examples), put `data-screen` on each one's container. Parts: `control` (the inner button or link). It is 48 px tall on a desktop and 44 px on a phone.

```ts
class ButtonElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The real button or link inside. */
    get control(): HTMLButtonElement | HTMLAnchorElement | undefined;
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### CARD_CLOSE_EVENT

*constant*

```ts
const CARD_CLOSE_EVENT = "kazoku-cardclose";
```

### CONTROL_BAR_TAG

*constant*

```ts
const CONTROL_BAR_TAG = "kazoku-control-bar";
```

### CONTROL_EVENT

*constant*

```ts
const CONTROL_EVENT = "kazoku-control";
```

### ControlBarElement

*class*. Set the `clock` property to the family clock (a `BarClock`: a moment, a speed, play and pause). The bar controls and displays that clock. Without a clock it still reports presses to the page.

Attributes: `controls` (the controls this view has, for example `play clock layers`; all nine by default, always in the design's order, so a view just leaves out what it does not support), `looks` (`line realistic painted`, the looks this view has), `look` (the current one), `layers-open` (the Layers button is on), `flight` (Free flight is on), `place-on` (Your location is on: the view shows the sky from the user's location), `timezone` (the time shown is the device's own, with the zone named, "10 Nov 2026 · 21:14 MST"; `utc` shows UTC instead), `placement` (`fixed`, `absolute`, `static`), `lang`. Every press also fires `kazoku-control` with `{ action, value }`. The clock is responsible for reduced motion (it starts paused); the bar never starts anything by itself. Parts: `bar`, `clock`, `picker`.

```ts
class ControlBarElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The clock this bar controls. */
    get clock(): BarClock | undefined;
    set clock(next: BarClock | undefined);
    /** Whether the date and time picker is open. */
    get pickerOpen(): boolean;
    /** The current look. */
    get look(): Look;
    set look(next: Look);
    protected styles(): string;
    protected build(): void;
    protected listen(): (() => void)[];
    protected paint(): void;
}
```

### filledButtonCount

*function*. The number of filled buttons in the light DOM of `scope` (the page, or a button's nearest `[data-screen]`). The design allows one per screen.

```ts
function filledButtonCount(scope: ParentNode): number;
```

### ICON_BUTTON_TAG

*constant*

```ts
const ICON_BUTTON_TAG = "kazoku-icon-button";
```

### IconButtonElement

*class*. An icon-only button. It is a real `<button>` with an accessible name, 44 by 44 px.

Attributes: `icon` (a built-in name: slower, play, pause, faster, now, place, layers, look, flight, close, search, menu; or put your own `<svg>` inside the tag), `label` (the accessible name; a built-in icon has a default in English and Japanese), `pressed` (`true` or `false`: a toggle, read as `aria-pressed`), `expanded` (`true` or `false`: opens something, read as `aria-expanded`), `on` (looks on, but screen readers are not told; for a button whose name changes, such as Play and Pause), `disabled`, `lang`. Parts: `button`. Pressing it, by pointer, touch, Enter or Space, fires a native `click` that bubbles out of the tag.

```ts
class IconButtonElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The real button inside, for a test or a page that wants to focus it. */
    get button(): HTMLButtonElement;
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### InterfacePart

*class*

```ts
abstract class InterfacePart extends HTMLElement {
    #private;
    protected readonly root: ShadowRoot;
    protected ready: boolean;
    protected words: InterfaceWords;
    protected language: Language;
    constructor();
    /** The CSS of the part. */
    protected abstract styles(): string;
    /** Builds the tree, once, when the part first connects. */
    protected abstract build(): void;
    /** Updates the tree to match the attributes, properties, language and words. Called again after every change. */
    protected abstract paint(): void;
    /** Called after the first paint, to add listeners the part needs while connected. Return a function that removes them. */
    protected listen(): (() => void)[];
    /** Overrides for the built-in words, for example `{ close: "Dismiss" }`. */
    set labels(own: Partial<InterfaceWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** Reloads the language and words, then repaints. */
    protected refresh(): void;
    /** Dispatches a bubbling, composed `CustomEvent` with the given name. */
    protected emit<T>(name: string, detail: T): boolean;
}
```

### LAYER_EVENT

*constant*

```ts
const LAYER_EVENT = "kazoku-layerchange";
```

### LAYERS_PANEL_TAG

*constant*

```ts
const LAYERS_PANEL_TAG = "kazoku-layers-panel";
```

### LayersPanelElement

*class*. Set `layers` (each `{ id, label, checked }`) and, when the data door has outside sources, `sources` (from `sourcesFromCredits`). Each is a real `<input type="checkbox">` with a `<label>`. It fires `kazoku-layerchange` with `{ kind, id, checked }`. The page must apply the change; the panel does not. Attributes: `label` (the heading; "Layers" by default), `placement`, `lang`. Parts: `box`, `heading`, `layers`, `sources`.

```ts
class LayersPanelElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The view's own layers. */
    get layers(): readonly LayerItem[];
    set layers(next: readonly LayerItem[]);
    /** The outside data sources, and whether each is on. */
    get sources(): readonly LayerSource[];
    set sources(next: readonly LayerSource[]);
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### OBJECT_CARD_TAG

*constant*

```ts
const OBJECT_CARD_TAG = "kazoku-object-card";
```

### ObjectCardElement

*class*. Set the `data` property (an `ObjectCardData`: the kind, the name in English and Japanese, the numbers each with a source link, and the two buttons). Setting `data` shows the card. A number that is computed live must never be blank. Use `cardProblems(data)` to check a card before showing it. Closing the card hides it and fires `kazoku-cardclose`. Attributes: `placement` (`fixed` by default, `absolute` or `static`), `sources-href` (makes the word "source" in the note a link to the page of sources), `lang`. Parts: `card`, `kind`, `name`, `stats`, `stat`, `value`, `source-note`, `actions`.

```ts
class ObjectCardElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The card's content. */
    get data(): ObjectCardData | undefined;
    set data(next: ObjectCardData | undefined);
    /** Redraws the computed numbers. Change the `data` object in place, then call this after the clock moves. */
    refreshValues(): void;
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### READING_PAGE_TAG

*constant*

```ts
const READING_PAGE_TAG = "kazoku-reading-page";
```

### ReadingPageElement

*class*. Set the `data` property (a `ReadingPageData`) and put the page footer in the `footer` slot. Use `readingProblems(data)` to check the data before showing it. Attributes: `lang`. Parts: `hero`, `breadcrumb`, `picture`, `name`, `summary`, `actions`, `now`, `numbers`, `related`.

```ts
class ReadingPageElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The page's content. */
    get data(): ReadingPageData | undefined;
    set data(next: ReadingPageData | undefined);
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### SCALE_EVENT

*constant*

```ts
const SCALE_EVENT = "kazoku-scalechange";
```

### SCALE_SWITCH_TAG

*constant*

```ts
const SCALE_SWITCH_TAG = "kazoku-scale-switch";
```

### ScaleSwitchElement

*class*. Attributes: `value` (the current step: surface, moons, solar, stars or galaxy), `steps` (the steps this view offers, for example `solar stars galaxy`; all five if omitted; they are always in the design's order), `label` (the group's name for screen readers), `placement` (`fixed` by default, `absolute` or `static`), `lang`. Each step is a `<button>` with `aria-pressed`. It fires `kazoku-scalechange` with `{ value, previous, reason }`. Parts: `group`, `step`, `pill`.

```ts
class ScaleSwitchElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The current step. Setting a step that this view does not offer has no effect. */
    get value(): ScaleStep;
    set value(next: ScaleStep);
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### SEGMENT_EVENT

*constant*

```ts
const SEGMENT_EVENT = "kazoku-segmentchange";
```

### SEGMENTED_SWITCH_TAG

*constant*

```ts
const SEGMENTED_SWITCH_TAG = "kazoku-segmented-switch";
```

### SegmentedSwitchElement

*class*. Attributes: `kind` (`language`: EN and `日本語`, which also sets the page's <html lang> to the choice unless `no-apply` is present; `culture`: Western, Japanese, Chinese; or leave it off and give `options`), `options` (`western:Western|japanese:Japanese`; the `options` property takes `{ value, label }` objects), `value` (the selected segment; the language switch uses the page's `lang` instead), `label` (the group's name for screen readers), `lang`, `no-apply`. Each segment is a `<button>` with `aria-pressed`. 40 px tall on a desktop, 44 px on a phone. It fires `kazoku-segmentchange` with `{ value, previous, reason }`. Parts: `group`, `segment`.

```ts
class SegmentedSwitchElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The selected value. The language switch follows the page's `lang`. */
    get value(): string;
    set value(next: string);
    /** The segments as objects. When set, they override the `options` attribute. */
    get options(): readonly Segment[];
    set options(list: readonly Segment[]);
    protected styles(): string;
    protected build(): void;
    protected paint(): void;
}
```

### TAG

*constant*

```ts
const CONTROL_BAR_TAG = "kazoku-control-bar";
```

### TOP_BAR_EVENT

*constant*

```ts
const TOP_BAR_EVENT = "kazoku-topbar";
```

### TOP_BAR_TAG

*constant*

```ts
const TOP_BAR_TAG = "kazoku-top-bar";
```

### TopBarElement

*class*. Attributes: `brand` (the name on the left), `home` (where the brand links; `/` by default), `culture` (the current sky culture, `western`, `japanese` or `chinese`; if present, the culture switch is shown, for sky views), `no-language` (leave out the language switch), `no-search` (leave out the search), `search-text` (the field's text), `placeholder` (the empty field's placeholder; "Search" by default; "/" focuses the field), `placement` (`fixed` at the top by default, `absolute` or `static`), `lang`. Set the `trail` property to the path to the current page (`[{ label, href? }]`; a label that is `{ en, ja }` shows both names side by side). Put links in the `menu` slot for the phone's menu, which opens under the bar. It fires `kazoku-topbar` with `{ action, value }` for search, culture, language and menu actions. While connected, it sets its height as `--kui-top-offset` on the document, so the scale switch and the card sit just below it. Parts: `bar`, `brand`, `trail`, `search`, `menu`.

```ts
class TopBarElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The site's section links (such as Now, Universe and Atlas on a reading page), with the current one marked. A sky view uses the trail instead. */
    get sections(): readonly SectionLink[];
    set sections(next: readonly SectionLink[]);
    /** The trail to the current page. */
    get trail(): readonly TrailItem[];
    set trail(next: readonly TrailItem[]);
    protected styles(): string;
    protected build(): void;
    protected listen(): (() => void)[];
    protected paint(): void;
}
```

### ControlDetail

*interface*. The `detail` of the `kazoku-control` event: the control that was pressed and its new value.

```ts
interface ControlDetail {
    action: ControlName;
    /** For `look`, the new look; for `layers`, `place` and `flight`, whether it is on; for `play`, whether the clock is running; for `slower` and `faster`, the speed; for `clock`, the new moment. */
    value: string | number | boolean | undefined;
}
```

### LayerChangeDetail

*interface*. The `detail` of the `kazoku-layerchange` event.

```ts
interface LayerChangeDetail {
    /** `layer` for one of the view's own layers, `source` for an outside data source. */
    kind: "layer" | "source";
    id: string;
    checked: boolean;
}
```

### ScaleChangeDetail

*interface*. The `detail` of the `kazoku-scalechange` event.

```ts
interface ScaleChangeDetail {
    value: ScaleStep;
    previous: ScaleStep | undefined;
    /** `user` (a button press) or `set` (the `value` property or attribute). */
    reason: "user" | "set";
}
```

### SegmentChangeDetail

*interface*. The `detail` of the `kazoku-segmentchange` event.

```ts
interface SegmentChangeDetail {
    /** The new value. */
    value: string;
    /** The previous value; `undefined` the first time. */
    previous: string | undefined;
    /** `user` (a press) or `set` (the `value` property or attribute). */
    reason: "user" | "set";
}
```

### TopBarDetail

*interface*. The `detail` of the `kazoku-topbar` event.

```ts
interface TopBarDetail {
    /** `search` (the field was submitted; `value` is the text), `culture` (the sky culture changed; `value` is it), `language` (the language changed), or `menu` (the menu button; `value` is whether it is open). */
    action: "search" | "culture" | "language" | "menu";
    value: string | boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/interface/define`

1 value and 0 types.

```js
import { defineInterface } from '@johnmorrisdotca/kazoku-ui/interface/define';
```

### defineInterface

*function*. Registers each of the nine tags on `registry` that is not already defined. Returns true if it registered at least one.

```ts
function defineInterface(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/clock`

7 values and 6 types.

```js
import { browserSource, CLOCK_KEYS, clockAddress, createClockSlot, createFamilyClock, prefersReducedMotion, readClockAddress } from '@johnmorrisdotca/kazoku-ui/clock';
```

### browserSource

*function*. The browser's clocks.

```ts
function browserSource(): ClockSource;
```

### CLOCK_KEYS

*constant*. The address keys for the time, the speed and playback.

```ts
const CLOCK_KEYS: {
    readonly time: "time";
    readonly speed: "speed";
    readonly play: "play";
};
```

### clockAddress

*function*. The clock's state as address parameters, for `applyParams` or an address writer: the time as a date and time, the speed, and `on` or `off`.

```ts
function clockAddress(clock: Pick<FamilyClock, "time" | "speed" | "running">): Record<string, string>;
```

### createClockSlot

*function*. Holds a view's clock. A view reads `slot.clock` at each draw and requests a redraw when `onChange` fires. To share one clock between views, a page calls `attach` on each. While a clock is attached the view ignores its own `time` and `speed` attributes: writes to them go to the shared clock (`slot.clock.set`, `slot.clock.setSpeed`).

```ts
function createClockSlot(options?: FamilyClockOptions): ClockSlot;
```

### createFamilyClock

*function*. The family's clock. It advances by the real time between two updates, not by a fixed step per frame: at 86,400 times real time it moves a day for every real second on any machine, however slowly it draws, so a view drawn five times a second shows the same time as one drawn sixty times. It has no limit of its own: a page that was out of sight jumps to where the speed would have taken it. Time spent paused is not counted: `play` resumes from where the clock stopped.

By default it starts at the real time, running, at speed 1. A page with a body in focus passes that body's opening speed to `openAt` (or `openingSpeed`). A time, speed or pause from a link takes priority. For a user who asked for reduced motion it starts paused, with Play ready.

```ts
function createFamilyClock(options?: FamilyClockOptions): FamilyClock;
```

### prefersReducedMotion

*function*. Whether the user asked their system for reduced motion. False where there is no `matchMedia` (a server or a test).

```ts
function prefersReducedMotion(): boolean;
```

### readClockAddress

*function*. Reads the clock settings from an address, as options for `createFamilyClock`. `time` is `now`, a number of milliseconds since 1970, or a date and time (`2026-11-10T12:00:00Z`); `speed` is a number; `play` is `on` or `off` (`off` is a pause). Other values and missing keys are ignored, so the clock uses its default.

```ts
function readClockAddress(search: string | URLSearchParams): FamilyClockOptions;
```

### ClockChange

*interface*. What a listener receives.

```ts
interface ClockChange {
    /** The clock's time, in milliseconds since 1970. */
    time: number;
    speed: number;
    running: boolean;
    reason: ClockReason;
}
```

### ClockReason

*type*. Why a clock notified its listeners.

```ts
type ClockReason = "tick" | "set" | "speed" | "play" | "pause";
```

### ClockSlot

*interface*. What `createClockSlot` returns.

```ts
interface ClockSlot {
    /** The clock to read the time from: the outside clock if one is attached, else the view's own. */
    readonly clock: FamilyClock;
    /** True while an outside clock is attached. */
    readonly attached: boolean;
    /** Follows an outside clock. The view's own clock is dropped, and listeners now receive the outside clock's changes. */
    attach(outside: FamilyClock): void;
    /** Detaches the outside clock and returns a new clock of the view's own with the same time, speed and pause state. Does nothing if no clock is attached. */
    detach(): FamilyClock;
    /** Listens for changes of whichever clock is in use; one subscription lasts for the life of the slot. Returns a function that stops listening. */
    onChange(listener: (change: ClockChange) => void): () => void;
    /** Stops listening to the clock in use. */
    dispose(): void;
}
```

### ClockSource

*interface*. A clock's time sources: the page's monotonic clock (`performance.now()`) and the wall clock (`Date.now()`), both in milliseconds.

```ts
interface ClockSource {
    /** The page's monotonic clock, used to measure elapsed time. */
    now(): number;
    /** The wall clock, used when the clock follows real time (`"now"` at speed 1). */
    wall(): number;
    /** True while the tab is hidden; no `"tick"` is sent then. Defaults to the document's `visibilityState`, if there is a document. */
    hidden?(): boolean;
}
```

### FamilyClock

*interface*. The clock `createFamilyClock` returns.

```ts
interface FamilyClock {
    /** The time at the last update, in milliseconds since 1970 (UTC, as in JavaScript). */
    readonly time: number;
    /** Clock seconds per real second: 1 is real time, negative runs backwards. Kept while paused. */
    readonly speed: number;
    /** True while time is moving: not paused and the speed is not 0. */
    readonly running: boolean;
    /** True once the user (or a link) has chosen the speed. From then on `openAt` does not change it. */
    readonly touched: boolean;
    /** Advances the time to `now` and returns it. It adds the real time since the last update, multiplied by the speed, however few frames were drawn. A paused clock does not move. */
    advance(now?: number): number;
    /** Sets the time in milliseconds since 1970, or `"now"` to follow the wall clock. Time counts on from there. */
    set(time: number | "now", now?: number): void;
    /** Sets the speed the user chose. Time up to now is first counted at the old speed. After this, `openAt` does not change the speed. */
    setSpeed(speed: number, now?: number): void;
    /** Resumes from the current time. A speed of 0 returns to the last non-zero speed (if there was none, the opening speed, or 1). */
    play(now?: number): void;
    /** Pauses the time. The speed is kept. */
    pause(now?: number): void;
    /**
     * Sets the opening speed of the body in focus, the speed at which its motion first shows. It applies only while the user has not set a speed, so moving the focus from the Earth to Mars
     * changes the speed only if nobody has chosen one. Returns whether the speed was accepted. It does not start or stop the clock.
     */
    openAt(speed: number, now?: number): boolean;
    /** Listens for changes: a tick at most 4 times a second (none while paused or in a hidden tab), and each `set`, speed change, play and pause immediately. Returns a function that stops listening. */
    onChange(listener: (change: ClockChange) => void): () => void;
}
```

### FamilyClockOptions

*interface*. The options for `createFamilyClock`. All are optional: by default the clock starts at the real time, running, at speed 1.

```ts
interface FamilyClockOptions {
    /** The starting time, in milliseconds since 1970, or `"now"` (the default) to follow the wall clock. Pass the time from a link here. */
    start?: number | "now";
    /** The speed the user or a link chose. If omitted, the clock opens at `openingSpeed`, and the user has not yet chosen a speed. */
    speed?: number;
    /** The opening speed of the body in focus, in clock seconds per real second (1). */
    openingSpeed?: number;
    /** Starts paused (for a link with a pause). If omitted, the clock runs unless `reducedMotion` is true. */
    paused?: boolean;
    /** Whether the user asked for reduced motion: if so, the clock starts paused and Play runs it at the opening speed. Defaults to the browser's `prefers-reduced-motion`. `paused` takes priority. */
    reducedMotion?: boolean;
    /** The time sources. Defaults to the browser's. A test can pass its own, for example one that gives five frames a second. */
    source?: ClockSource;
    /** The minimum time between `"tick"` events, in milliseconds (250, which is 4 a second). */
    tickMs?: number;
}
```

## `@johnmorrisdotca/kazoku-ui/stack-layout`

2 values and 2 types.

```js
import { seededRandom, stackLayout } from '@johnmorrisdotca/kazoku-ui/stack-layout';
```

### seededRandom

*function*. A seeded random number generator returning values in [0, 1) (mulberry32).

```ts
function seededRandom(seed: number): () => number;
```

### stackLayout

*function*. The positions of the cards in a stack of `count`, bottom first: the cards below the top one (at most `depth`), then the top card if `top` is set. A card's position depends on its index from the bottom, so the same seed gives the same layout and adding a card on top does not move those below. With zero or one card there is nothing below the top.

```ts
function stackLayout(count: number, options?: StackLayoutOptions): StackPlace[];
```

### StackLayoutOptions

*interface*

```ts
interface StackLayoutOptions {
    /** From 0 (squared up) to 1 (very messy). Default 0.3. */
    messiness?: number;
    /** The random seed: the same seed gives the same layout. Default 1. */
    seed?: number;
    /** The maximum number of cards laid out below the top one, so a stack of 52 costs no more than one of 11. Default 10. */
    depth?: number;
    /** Whether to include the top card at the end. False (the default) lists only the cards below, for an interactive top card that lies square. */
    top?: boolean;
    /** For a stack drawn without thickness: the extra downward offset of each card below the top, in card widths (plus 0.6 of that across), so a neat stack still shows an edge. Default 0. */
    edge?: number;
}
```

### StackPlace

*interface*. One card's position.

```ts
interface StackPlace {
    /** Horizontal offset in card widths from the squared position. */
    x: number;
    /** Vertical offset, in card widths. */
    y: number;
    /** Rotation in degrees. */
    rotate: number;
}
```

## `@johnmorrisdotca/kazoku-ui/pan-zoom`

6 values and 5 types.

```js
import { clampZoom, createPanZoomController, distance, panBy, wheelFactor, zoomAbout } from '@johnmorrisdotca/kazoku-ui/pan-zoom';
```

### clampZoom

*constant*

```ts
const clampZoom: (zoom: number, min: number, max: number) => number;
```

### createPanZoomController

*function*. Creates a pan and zoom controller.

```ts
function createPanZoomController(options?: PanZoomOptions): PanZoomController;
```

### distance

*constant*. The distance between two points.

```ts
const distance: (a: {
    x: number;
    y: number;
}, b: {
    x: number;
    y: number;
}) => number;
```

### panBy

*constant*. The view moved by (`dx`, `dy`) pixels.

```ts
const panBy: (view: PanZoomView, dx: number, dy: number) => PanZoomView;
```

### wheelFactor

*function*. Converts a wheel movement to a zoom factor: 0.2% for each pixel, so a notch of 100 is about 1.22 and the opposite notch undoes it. Deltas in lines (`deltaMode` 1) or pages (2) are converted to pixels first.

```ts
function wheelFactor(deltaY: number, deltaMode?: number, height?: number): number;
```

### zoomAbout

*function*. The view after multiplying the zoom by `factor` about the point (`px`, `py`), in CSS pixels from the element's middle: the content under that point stays under it. The zoom is kept between `min` and `max`; when it is limited, the content moves only as much as the limited zoom requires.

```ts
function zoomAbout(view: PanZoomView, factor: number, px: number, py: number, min: number, max: number): PanZoomView;
```

### PanZoomController

*interface*

```ts
interface PanZoomController {
    /** A copy of the current view. */
    readonly view: Readonly<PanZoomView>;
    readonly minZoom: number;
    readonly maxZoom: number;
    /** Changes part of the view; the zoom is kept within the limits. */
    set(view: Partial<PanZoomView>): void;
    /** Moves the content by pixels. */
    panBy(dx: number, dy: number): void;
    /** Multiplies the zoom by `factor` about a point, in CSS pixels from the middle of the element (default: the middle). */
    zoomBy(factor: number, about?: {
        x: number;
        y: number;
    }): void;
    /** Returns to the home view. */
    reset(): void;
    /** Adds listeners to `element` and sets `touch-action: none` on it, so a finger pans instead of scrolling the page. Returns a function that removes the listeners and restores `touch-action`. */
    bind(element: HTMLElement): () => void;
}
```

### PanZoomOptions

*interface*

```ts
interface PanZoomOptions {
    /** The smallest zoom (default 0.1). */
    minZoom?: number;
    /** The largest zoom (default 50). A sky wants 0.6 to 60. */
    maxZoom?: number;
    /** The starting view, restored by `reset` (default `{ x: 0, y: 0, zoom: 1 }`). */
    home?: Partial<PanZoomView>;
    /** What the wheel does (default `"zoom"`). */
    wheel?: PanZoomWheel;
    /** Called after every change with the new view. */
    onChange?: (view: Readonly<PanZoomView>, reason: PanZoomReason) => void;
}
```

### PanZoomReason

*type*. Why the view changed: `"drag"`, `"pinch"`, `"wheel"`, `"key"`, or `"api"` (a call to `set`, `panBy`, `zoomBy` or `reset`).

```ts
type PanZoomReason = "drag" | "pinch" | "wheel" | "key" | "api";
```

### PanZoomView

*interface*

```ts
interface PanZoomView {
    /** CSS pixels the content has moved right of the element's middle. */
    x: number;
    /** CSS pixels the content has moved below the element's middle. */
    y: number;
    /** 1 is Fit; 2 draws the content twice as big. */
    zoom: number;
}
```

### PanZoomWheel

*type*. What the wheel does without a modifier key. `"zoom"` zooms about the pointer, as on a map. `"modifier"` zooms only with Ctrl or Command held and otherwise lets the page scroll, as the 3D parts do (a trackpad pinch always arrives with Ctrl). `"none"` ignores the wheel.

```ts
type PanZoomWheel = "zoom" | "modifier" | "none";
```

## `@johnmorrisdotca/kazoku-ui/body-label`

9 values and 11 types.

```js
import { BODY_LABEL_FACE_WIDTH, BODY_LABEL_FONT, BODY_LABEL_FONT_BYTES, BODY_LABEL_HEIGHTS, BODY_LABEL_MAX_LATITUDE, bodyLabelFacing, bodyLabelLayout, createBodyLabel, loadBodyLabelFont } from '@johnmorrisdotca/kazoku-ui/body-label';
```

### BODY_LABEL_FACE_WIDTH

*constant*. The most of the equator one copy of a name may cover, in degrees. A wider name runs past the edge of the visible side, so the body hides its first and last letters. A wider name is shrunk until it fits on the facing side.

```ts
const BODY_LABEL_FACE_WIDTH = 64;
```

### BODY_LABEL_FONT

*constant*. The family's default font for a name on a globe, Microma JP (Michroma with kana, SIL Open Font License 1.1), loaded by `loadBodyLabelFont`.

```ts
const BODY_LABEL_FONT = "Microma JP";
```

### BODY_LABEL_FONT_BYTES

*constant*. The font file's size in bytes, for a page that tracks how much it loads.

```ts
const BODY_LABEL_FONT_BYTES = 46360;
```

### BODY_LABEL_HEIGHTS

*constant*. The letters' height in degrees of latitude for each size.

```ts
const BODY_LABEL_HEIGHTS: Readonly<Record<BodyLabelSize, number>>;
```

### BODY_LABEL_MAX_LATITUDE

*constant*. The highest latitude a name is written at, north or south, in degrees. Beyond it the letters would be stretched too much on the small circle.

```ts
const BODY_LABEL_MAX_LATITUDE = 70;
```

### bodyLabelFacing

*function*. For a name that keeps facing the user: returns the rotation about the body's axis, in radians, that brings the name's middle (`longitude`) round to the camera. It takes the camera's position in the globe's own frame (x and z; y is the axis). Rotating the label by this angle about +y puts its middle on the camera's side.

```ts
function bodyLabelFacing(x: number, z: number, longitude?: number): number;
```

### bodyLabelLayout

*function*. Lays the name out on the globe. A name too long for its share of the circle, or wider than `BODY_LABEL_FACE_WIDTH`, is shrunk to fit. Copies therefore never touch, and the edge of the globe does not hide the ends.

```ts
function bodyLabelLayout(input: BodyLabelLayoutInput): BodyLabelLayout;
```

### createBodyLabel

*function*. Write a body's name on its globe. The label is a child of the globe, so it turns with it. With `facing`, `update` turns it back toward the user.

```ts
function createBodyLabel(three: BodyLabelThree, options: BodyLabelOptions): BodyLabel;
```

### loadBodyLabelFont

*function*. Loads Microma JP into the page and resolves to its family name, for `createBodyLabel`'s `font`. Later calls do not load it again. Pass `url` to load your own copy.

```ts
function loadBodyLabelFont(url?: string | URL): Promise<string>;
```

### BodyLabel

*interface*. The label `createBodyLabel` returns.

```ts
interface BodyLabel {
    /** The mesh: add it to the body's turning globe (`globe.add(label.object)`). */
    readonly object: BodyLabelObject;
    /** Resolves once the name is drawn in its font (immediately if the font is already loaded). Redraw the view then. */
    readonly ready: Promise<void>;
    /** The current layout: the band and each copy's position. */
    readonly layout: BodyLabelLayout;
    /** The current settings. */
    readonly options: Readonly<Required<BodyLabelOptions>>;
    /**
     * Call it before a draw, with the camera and the body's radius on screen in CSS pixels. Without a radius, the label always shows. It hides the label below `minRadiusPx` and, with
     * `facing`, turns it to the camera. Returns true when something changed, so the host knows the view needs drawing. It allocates nothing and redraws no texture.
     */
    update(camera: BodyLabelCamera, radiusPx?: number): boolean;
    /** Change settings. The texture is redrawn only when the text, font, look, size, repeat, latitude or longitude changes. A change of strength does not redraw it. */
    set(options: Partial<BodyLabelOptions>): void;
    /** Frees the texture, the material and the geometry. Remove the object from the scene first. */
    dispose(): void;
}
```

### BodyLabelCamera

*interface*. The parts of a camera that `update` reads.

```ts
interface BodyLabelCamera {
    getWorldPosition(target: never): unknown;
}
```

### BodyLabelLayout

*interface*. The band and the copies of the name in it.

```ts
interface BodyLabelLayout {
    /** The latitude of the middle of the band, in degrees. */
    latitude: number;
    /** The letters' height, degrees of latitude (an em: the font size). */
    height: number;
    /** The horizontal stretch at this latitude compared with the equator, 1 / cos(latitude). It keeps the letters' shape on the smaller circle. */
    stretch: number;
    spans: BodyLabelSpan[];
}
```

### BodyLabelLayoutInput

*interface*. The input to the layout: the text's width in ems (measured with the page's font) and the settings.

```ts
interface BodyLabelLayoutInput {
    /** The text's width divided by its font size, as measured in the font (`measureText(text).width / fontPx`). */
    widthEm: number;
    /** The latitude of the middle of the band, in degrees; 0 is the equator. Limited to ±70. */
    latitude?: number;
    /** Where the (first) name is centred, degrees east. */
    longitude?: number;
    repeat?: BodyLabelRepeat;
    size?: BodyLabelSize;
}
```

### BodyLabelLook

*type*. How the letters look on the surface: pale paint (the default), a light etch, an outline or burned in (darker).

```ts
type BodyLabelLook = "painted" | "etched" | "outline" | "burned";
```

### BodyLabelObject

*interface*. The parts of the label's three `Mesh` that a host uses.

```ts
interface BodyLabelObject {
    visible: boolean;
    name: string;
    renderOrder: number;
    rotation: {
        y: number;
    };
    parent: {
        updateWorldMatrix(parents: boolean, children: boolean): void;
        worldToLocal(vector: never): unknown;
    } | null;
    geometry: unknown;
}
```

### BodyLabelOptions

*interface*. What a name on a globe looks like and where it sits. Every setting is optional but `text`.

```ts
interface BodyLabelOptions {
    /** The name exactly as it should appear (pass capitals for the family's look: `EARTH`, `地球`). */
    text: string;
    /** A CSS font family the page has loaded. Default Microma JP. */
    font?: string;
    /** The font family for characters that `font` does not have (for kanji, `"Noto Sans JP"`). Default none: the page's sans (`system-ui`). */
    fallbackFont?: string;
    look?: BodyLabelLook;
    /** The label's opacity, 0 to 1. Default 0.5. */
    strength?: number;
    repeat?: BodyLabelRepeat;
    /** The band's latitude in degrees. The default is 0, the equator. */
    latitude?: number;
    /** Where the (first) name is centred, degrees east in the body's own frame. */
    longitude?: number;
    size?: BodyLabelSize;
    /** If true, the name keeps facing the user while the body turns under it. */
    facing?: boolean;
    /** The globe's radius in its mesh's own units. Default 1. */
    radius?: number;
    /** Hides the label while the body's radius on screen is less than this many CSS pixels. Default 24. */
    minRadiusPx?: number;
}
```

### BodyLabelRepeat

*type*. How many times the name is written: once, twice on opposite sides, or as many times as fit all round.

```ts
type BodyLabelRepeat = "once" | "both" | "around";
```

### BodyLabelSize

*type*. The letters' height: small, medium (the default) or large.

```ts
type BodyLabelSize = "small" | "medium" | "large";
```

### BodyLabelSpan

*interface*. One copy of the name on the globe.

```ts
interface BodyLabelSpan {
    /** The longitude of its middle, in degrees east, within [0, 360). */
    centre: number;
    /** Its width along the band, in degrees of longitude. */
    width: number;
}
```

### BodyLabelThree

*interface*. The parts of three.js the label uses. Any object with this shape works; nothing here imports three.js.

```ts
interface BodyLabelThree {
    CanvasTexture: new (canvas: never) => {
        colorSpace: string;
        anisotropy: number;
        needsUpdate: boolean;
        dispose(): void;
    };
    SphereGeometry: new (radius: number, widthSegments: number, heightSegments: number, phiStart: number, phiLength: number, thetaStart: number, thetaLength: number) => {
        dispose(): void;
    };
    MeshLambertMaterial: new (parameters: Record<string, unknown>) => {
        opacity: number;
        blending: number;
        needsUpdate: boolean;
        dispose(): void;
    };
    Mesh: new (geometry: never, material: never) => BodyLabelObject;
    Vector3: new () => {
        x: number;
        y: number;
        z: number;
    };
    SRGBColorSpace: string;
    NormalBlending: number;
    AdditiveBlending: number;
}
```

## `@johnmorrisdotca/kazoku-ui/scene`

12 values and 18 types.

```js
import { AU_KM, composeScene, fitDistanceKm, lengthKm, lowPrecisionSun, orbitOffsetKm, placeInFrame, planSlices, SKY_FAR, SKY_NEAR, SKY_RADIUS, subKm } from '@johnmorrisdotca/kazoku-ui/scene';
```

### AU_KM

*constant*. The astronomical unit in kilometres.

```ts
const AU_KM = 149597870.7;
```

### composeScene

*function*. Combines layers from many packages into one scene with one camera and clock, on the shared renderer's single WebGL context (one per page, not one per package). Give the result to `renderer.view(host, scene)`, call `scene.bind(view)` so the view draws when the clock or the camera changes, and drive the camera from the view controls with `scene.camera.look(state)`.

- **One frame.** Each frame the clock advances once and every layer receives the same `ms`, the same `focusKm` (the floating origin, float64) and the same `unitKm`.
- **True scale only.** A body too small to see is not enlarged; its layer draws a marker a few pixels across (`frame.camera.heightPx` says how big a pixel is).
- **Two depth slices.** The sky (`layer.sky`) is drawn first with no depth; the far bodies next; the depth buffer is cleared; the near bodies last (`planSlices`). This needs the renderer's `clearDepth` and   `autoClear`; on a renderer without them the scene is drawn in one pass over the whole range.
- **Idle when paused.** The scene requests another draw only while the clock runs or a layer is still moving, so with a paused clock no frames are requested (the renderer's limit of 30 a second applies).

```ts
function composeScene(three: SceneThree, options: ComposeOptions): ComposedScene;
```

### fitDistanceKm

*function*. The camera distance from a body's centre at which the body fills the view's width, in kilometres (slightly farther, so it does not touch the edges).

```ts
function fitDistanceKm(radiusKm: number, fovDeg: number, margin?: number): number;
```

### lengthKm

*constant*. The length of an offset.

```ts
const lengthKm: (a: Vec3Km) => number;
```

### lowPrecisionSun

*function*. The Sun's geocentric position in the SPX frame, in kilometres, from the Astronomical Almanac's low-precision formula (about 0.01 degrees from 1950 to 2050). A host with wakusei-planets' `frameAt` should pass that as the scene's `sun` instead; this is the default.

```ts
function lowPrecisionSun(ms: number): Vec3Km;
```

### orbitOffsetKm

*function*. The camera's position as an offset from its target: `distanceKm` away, `yaw` degrees round the north axis (0 looks from +z), `tilt` degrees above the equator.

```ts
function orbitOffsetKm(distanceKm: number, yawDeg: number, tiltDeg: number): Vec3Km;
```

### placeInFrame

*function*. Places an object at a body's position relative to the floating origin: `position = (place - focus) / unit`, `scale = sizeKm / unit`. Each layer calls this one function, so none puts absolute coordinates into geometry.

```ts
function placeInFrame(object: Object3DLike, placeKm: Vec3Km, frame: Pick<SceneFrame, "focusKm" | "unitKm">, sizeKm?: number): Vec3Km;
```

### planSlices

*function*. Splits bodies into two depth slices, instead of using a logarithmic depth buffer (which custom shaders do not support without changes). The near slice has the bodies whose surface is within `ratio` times the closest surface distance, and the far slice has the rest. The far slice is drawn first, the depth buffer is cleared and the near slice is drawn over it. Each slice's planes are set from its bodies: the near plane at half the closest surface distance and the far plane just past the farthest edge, so no body is clipped and the far-to-near ratio stays within what a 24-bit depth buffer resolves. From 400 km above the Earth with the camera a few metres from a rocket, the rocket is the near slice and the Earth and the Moon are the far one; a kilometre back, the rocket and the Earth share the near slice and only the Moon is far. Each body is drawn whole in one slice, and the near slice always draws over the far one, so a far body never hides a near one.

```ts
function planSlices(bodies: readonly SliceBody[], options?: SliceOptions): DepthSlice[];
```

### SKY_FAR

*constant*

```ts
const SKY_FAR = 1000;
```

### SKY_NEAR

*constant*. The sky camera's near and far planes.

```ts
const SKY_NEAR = 1;
```

### SKY_RADIUS

*constant*. The radius of a layer's sky, in scene units from the origin (the sky camera sees from 1 to 1000).

```ts
const SKY_RADIUS = 100;
```

### subKm

*constant*. `a - b`.

```ts
const subKm: (a: Vec3Km, b: Vec3Km) => Vec3Km;
```

### CameraLike

*interface*. The parts of a three `PerspectiveCamera` the host uses.

```ts
interface CameraLike {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    position: {
        set(x: number, y: number, z: number): unknown;
    };
    up: {
        set(x: number, y: number, z: number): unknown;
    };
    quaternion: {
        copy(other: unknown): unknown;
    };
    lookAt(x: number, y: number, z: number): void;
    updateProjectionMatrix(): void;
}
```

### ComposedScene

*interface*. An item for the shared renderer, with the camera, clock and layers a page controls it with.

```ts
interface ComposedScene extends Item3D {
    readonly clock: FamilyClock;
    readonly layers: readonly SceneLayer[];
    /** The bodies of all layers. */
    readonly bodies: readonly SceneBody[];
    readonly camera: SceneCamera;
    /** The last frame sent to the layers, if any. */
    readonly frame: SceneFrame | undefined;
    readonly stats: SceneStats;
    /** Redraws when the clock is set, played, paused or changes speed, and when the camera moves. Pass the renderer's `View`. Returns a function that unbinds. */
    bind(view: {
        invalidate(): void;
    }): () => void;
    /** The layers' credits, without duplicates. */
    credits(): readonly Credit[];
    /** Disposes every layer. The renderer disposes the scenes it built; call this once to dispose the layers. */
    dispose(): void;
}
```

### ComposeOptions

*interface*. The options for `composeScene`.

```ts
interface ComposeOptions {
    /** The layers, in the order they are added: each package's `create…Layer`. */
    layers: readonly SceneLayer[];
    /** The shared clock that gives every layer its time. */
    clock: FamilyClock;
    /** The initially focused body (default: the first body of the first layer). */
    focus?: string;
    /** The initial camera (default: the distance that fits the focused body, yaw 0, tilt 15, a 40 degree field of view). */
    camera?: Partial<Omit<SceneCameraState, "focus">>;
    /** The Sun's position at a time, in the SPX frame, in kilometres, such as wakusei-planets' `frameAt` times the astronomical unit. Defaults to `lowPrecisionSun`. */
    sun?: (ms: number) => Vec3Km;
    /** Kilometres per scene unit: a number, or a function of the focused body. The default is its radius, so the focused body has a radius of one unit and the camera is a few units away. */
    unitKm?: number | ((focus: SceneBody) => number);
    /** See `planSlices` (1000). */
    ratio?: number;
    /** See `planSlices` (0.00001 km). */
    minNearKm?: number;
    /** The cache key for the still. */
    key?: string;
}
```

### Credit

*interface*. One entry for the page's credits: data or work the layer uses.

```ts
interface Credit {
    /** The credit, in English. */
    text: string;
    /** The same in Japanese, when there is one. */
    textJa?: string;
    /** Where to read more. */
    href?: string;
}
```

### DepthSlice

*interface*. A depth range in which some bodies are drawn, after clearing the depth buffer.

```ts
interface DepthSlice {
    ids: readonly string[];
    /** The near and far planes of this pass, in kilometres. */
    nearKm: number;
    farKm: number;
}
```

### Object3DLike

*interface*. The parts of a three `Object3D` the host uses.

```ts
interface Object3DLike {
    visible: boolean;
    parent: unknown;
    position: {
        set(x: number, y: number, z: number): unknown;
    };
    scale: {
        setScalar(scale: number): unknown;
    };
}
```

### SceneBody

*interface*. One body a layer draws: a star, a planet, a rocket.

```ts
interface SceneBody {
    /** The body's id, chosen by the layer and unique on the page (`"earth"`, `"moon"`, `"mars"`). */
    readonly id: string;
    /** The body's root object, in its own axes (+y is the north pole), containing everything of the body, including lights. The layer positions and rotates it in `update`; the host adds it to the scene and toggles `visible` for each depth slice. */
    readonly root: Object3DLike;
    /** The body's bounding radius in kilometres, atmosphere included: used to find the nearest surface and plan depth slices. */
    readonly radiusKm: number;
    /** The speed, in game seconds per real second, at which this body's motion becomes visible. The clock uses it while this body is focused, until the user sets a speed. */
    readonly openingSpeed: number;
    /** The position of the body's centre at `ms` (milliseconds since 1970), in the SPX frame, in kilometres. Must be pure; the host calls it once a frame. */
    placeKm(ms: number): Vec3Km;
}
```

### SceneCamera

*interface*. The camera of a composed scene, kept outside the built scene, so it survives rebuilds (for a still, or a view that loses and regains the renderer).

```ts
interface SceneCamera {
    /** A copy of the camera's state. */
    readonly state: Readonly<SceneCameraState>;
    /** Changes any part of it and redraws the bound view, if something changed. */
    set(change: Partial<SceneCameraState>): void;
    /** Focuses another body: the origin moves to it, the camera moves to the distance that fits it (unless `change` sets one), and the clock takes its opening speed if the user has not set a speed. */
    focusOn(id: string, change?: Partial<Omit<SceneCameraState, "focus">>): void;
    /** Sets rotation, tilt and zoom from the view controls' state (`event.detail` of `kazoku-viewchange`). Zoom 1 fits the focused body in the view; the camera never goes inside it. */
    look(look: SceneLook): void;
    /** The distance at which the body fills the view (the focused body's by default), in kilometres. */
    fitKm(id?: string): number;
    /** Listens for camera changes. Returns a function that stops listening. */
    onChange(listener: (state: Readonly<SceneCameraState>) => void): () => void;
}
```

### SceneCameraState

*interface*. Where the camera is: orbiting the centre of the focused body.

```ts
interface SceneCameraState {
    /** The id of the focused body; the scene's origin is at its centre. */
    focus: string;
    /** Distance from the body's centre to the camera, in kilometres. */
    distanceKm: number;
    /** Degrees round the north axis. */
    yaw: number;
    /** Degrees above the equator. */
    tilt: number;
    /** The vertical field of view, in degrees. */
    fovDeg: number;
}
```

### SceneFrame

*interface*. The data the host passes to every layer each frame.

```ts
interface SceneFrame {
    /** The clock's time, in milliseconds since 1970, the same for every layer in a draw. */
    ms: number;
    /** The position of the scene's origin, in kilometres: the focused body's centre. Layers set `position = (place - focusKm) / unitKm`. */
    focusKm: Vec3Km;
    /** Kilometres per scene unit this frame. A layer sets `scale` to a size in kilometres divided by this. */
    unitKm: number;
    /** The Sun's position in kilometres, for lighting. */
    sunKm: Vec3Km;
    /** The position of every body's centre at `ms`, by id (from one `placeKm` call each). */
    positionsKm: ReadonlyMap<string, Vec3Km>;
    /** The camera. `heightPx` is the view's height in device pixels, for a marker a few pixels across. */
    camera: {
        positionKm: Vec3Km;
        fovDeg: number;
        heightPx: number;
    };
    pixelRatio: number;
}
```

### SceneLayer

*interface*. What a package provides to a host: its bodies, an optional sky and a per-frame update.

```ts
interface SceneLayer {
    readonly id: string;
    readonly bodies: readonly SceneBody[];
    /** The sky (stars), drawn first with no depth: points `SKY_RADIUS` scene units from the origin. The host draws it with a camera at the origin that rotates with the view but never moves. */
    readonly sky?: Object3DLike;
    /** Positions and rotates the bodies for this frame. Return true while something is moving independently of the clock (a clock-driven layer returns false, since the host redraws while the clock runs). */
    update(frame: SceneFrame): boolean;
    /** The layer's credits. */
    credits(): readonly Credit[];
    dispose(): void;
}
```

### SceneLike

*interface*. The parts of a three `Scene` the host uses.

```ts
interface SceneLike {
    add(object: Object3DLike): unknown;
    remove(object: Object3DLike): unknown;
}
```

### SceneLook

*interface*. The view settings from the view controls (or a test): `yaw`, `tilt` and `zoom`, as `<kazoku-view-controls>` reports them.

```ts
interface SceneLook {
    /** Degrees the body is turned about its north axis, as in the view controls: a drag to the right turns the near face right, so the camera moves the opposite way. */
    yaw?: number;
    tilt?: number;
    /** 1 fits the focused body in the view; 2 is twice as close. */
    zoom?: number;
}
```

### SceneStats

*interface*. The composed scene's counters, for tests or display.

```ts
interface SceneStats {
    /** Frames computed and sent to the layers. */
    frames: number;
    /** Passes drawn: the sky, then each slice. */
    passes: number;
    /** The depth slices of the last frame, far first. */
    slices: readonly DepthSlice[];
}
```

### SceneThree

*interface*. The parts of the `three` module the host uses.

```ts
interface SceneThree {
    Scene: new () => SceneLike;
    PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => CameraLike;
}
```

### SliceBody

*interface*. A body, as input to the depth planner.

```ts
interface SliceBody {
    id: string;
    /** From the camera to the body's centre, in kilometres. */
    distanceKm: number;
    radiusKm: number;
}
```

### SliceOptions

*interface*. The limits for `planSlices`.

```ts
interface SliceOptions {
    /** A body is in the near slice if the distance to its surface is within this multiple of the closest surface distance (1000). */
    ratio?: number;
    /** The minimum near plane distance, in kilometres (0.00001, a centimetre). */
    minNearKm?: number;
}
```

### Vec3Km

*type*. A position or offset in the SPX frame, in kilometres, as float64 numbers (never float32 scene units): J2000 equatorial, x to the vernal equinox, y to the celestial north pole, z = minus the equatorial y.

```ts
type Vec3Km = readonly [number, number, number];
```

## `@johnmorrisdotca/kazoku-ui/print`

29 values and 23 types.

```js
import { bodyRoom, buildSheet, cutMarks, DEFAULT_LAYOUT, DEFAULT_MARGIN_MM, fitToPage, isoDate, languageOf, LAYOUT_ATTRIBUTES, layoutFromSheet, layoutOf, MAX_BYTES, MIN_MARGIN_MM, openPrintView, PAGE_NAMES, pageOf, PAGES, pageSize, printableSize, printCss, printSheet, qrMatrix, qrSvg, ROOT_ATTRIBUTE, ROOT_CLASS, tilePoster, TYPE_PRESETS, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/print';
```

### bodyRoom

*function*. The width and height of `.kazoku-body` on each page `buildSheet(options)` would make (one for each of `options.pages`, or one), as the browser lays them out. The first page is shorter than the rest when it has an info box. The contents of `options.pages` are not used: each page is measured empty, so you do not need to draw anything first. Posters have no body and return an empty list. Requires a rendered document.

```ts
function bodyRoom(options: SheetOptions, doc?: Document): PageSize[];
```

### buildSheet

*function*. Builds the sheet: a `.kazoku-sheet` containing a `.kazoku-page` for each page (or each poster tile), with its layout in data attributes. Add `printCss(layout)` to the page once, and the sheet looks the same on screen and on paper.

```ts
function buildSheet(options: SheetOptions, doc?: Document): HTMLElement;
```

### cutMarks

*function*. The cut marks of one page, in millimetres from the page's top left: at each corner of the printable window, a line along each edge, extending into the margin and `gapMm` away from the window.

```ts
function cutMarks(page: PageName, orientation?: Orientation, marginMm?: number, lengthMm?: number, gapMm?: number): Segment[];
```

### DEFAULT_LAYOUT

*constant*

```ts
const DEFAULT_LAYOUT: Layout;
```

### DEFAULT_MARGIN_MM

*constant*. Half an inch. Home printers cannot print right to the edge (most stop 3 to 6 mm short), so nothing important on the sheet is closer to the edge than this.

```ts
const DEFAULT_MARGIN_MM = 12.7;
```

### fitToPage

*function*. Scales a picture to a page's printable area, keeping its aspect ratio, and returns the orientation used. Throws a RangeError if the picture has no size or the margins leave no area.

```ts
function fitToPage(options: FitOptions): Fit;
```

### isoDate

*constant*

```ts
const isoDate: (date: Date) => string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### LAYOUT_ATTRIBUTES

*constant*. The data attributes that record the layout on a sheet, so `printSheet` can read it.

```ts
const LAYOUT_ATTRIBUTES: {
    readonly page: "data-page";
    readonly orientation: "data-orientation";
    readonly marginMm: "data-margin-mm";
    readonly type: "data-type";
    readonly language: "data-language";
};
```

### layoutFromSheet

*function*. Reads a sheet's layout from its data attributes.

```ts
function layoutFromSheet(sheet: Element): Layout;
```

### layoutOf

*function*. A complete layout from partial input. An invalid page name, orientation or type, or a margin below the minimum, is replaced with a valid value.

```ts
function layoutOf(given?: Partial<Layout>): Layout;
```

### MAX_BYTES

*constant*. The maximum bytes of text in one code at level M.

```ts
const MAX_BYTES: number;
```

### MIN_MARGIN_MM

*constant*. The minimum margin; smaller values are raised to it, so a home printer never cuts off the edge.

```ts
const MIN_MARGIN_MM = 8;
```

### openPrintView

*function*. Creates a print-only copy of a sheet and the page rules for its paper. Call `close` when done. Any open view is closed first.

```ts
function openPrintView(sheet: HTMLElement, doc?: Document): PrintView;
```

### PAGE_NAMES

*constant*

```ts
const PAGE_NAMES: PageName[];
```

### pageOf

*constant*. "Page 2 of 6" (or "2 / 6 `ページ`").

```ts
const pageOf: (words: PrintWords, n: number, total: number) => string;
```

### PAGES

*constant*. The sizes a sheet is printed on, in millimetres, in portrait.

```ts
const PAGES: Record<PageName, PageSize>;
```

### pageSize

*function*. The page size for the orientation.

```ts
function pageSize(page: PageName, orientation?: Orientation): PageSize;
```

### printableSize

*function*. The area inside the margins.

```ts
function printableSize(page: PageName, orientation?: Orientation, marginMm?: number): PageSize;
```

### printCss

*function*. The CSS for a sheet: the page size, the print-only view (everything else on the page hidden on paper, the copy hidden on screen) and the look of the header, info box, footer and poster tiles.

```ts
function printCss(given?: Partial<Layout>): string;
```

### printSheet

*function*. Prints a sheet: opens the print-only view, calls `window.print()` (the dialog's "Save as PDF" makes the file), and removes the view when the dialog is done.

```ts
function printSheet(sheet: HTMLElement, options?: PrintOptions, doc?: Document): PrintView;
```

### qrMatrix

*function*. The modules of a QR code for a text (UTF-8, level M, the smallest version that fits); `true` is dark. Throws a RangeError for more than `MAX_BYTES` bytes.

```ts
function qrMatrix(text: string, options?: QrOptions): boolean[][];
```

### qrSvg

*function*. A QR code as an SVG string: one path for every dark module, a light square behind it, `viewBox` in modules so any CSS size works.

```ts
function qrSvg(text: string, options?: QrSvgOptions): string;
```

### ROOT_ATTRIBUTE

*constant*

```ts
const ROOT_ATTRIBUTE = "data-kazoku-print";
```

### ROOT_CLASS

*constant*. The `.kazoku-print-root` class of the print-only copy, and the attribute on `<html>` while it is open.

```ts
const ROOT_CLASS = "kazoku-print-root";
```

### tilePoster

*function*. Plans how many pages a poster needs and which part each page prints. Throws a RangeError if the poster has no size or the overlap is at least as large as a page's window.

```ts
function tilePoster(options: PosterOptions): PosterPlan;
```

### TYPE_PRESETS

*constant*

```ts
const TYPE_PRESETS: Record<TypeName, TypePreset>;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, PrintWords>;
```

### wordsFor

*constant*

```ts
const wordsFor: (language: Language, overrides?: Partial<PrintWords>) => PrintWords;
```

### Fit

*interface*

```ts
interface Fit {
    orientation: Orientation;
    /** The scaled size: the largest that fits the printable area with the same aspect ratio. */
    widthMm: number;
    heightMm: number;
    /** The scaled size over the given size. */
    scale: number;
    /** The offset that centres the scaled picture in the printable area, from the area's top left. */
    offsetXMm: number;
    offsetYMm: number;
}
```

### FitOptions

*interface*

```ts
interface FitOptions {
    page: PageName;
    /** The picture's size, in any one unit (only its shape and, for `scale`, its millimetre size matter). */
    widthMm: number;
    heightMm: number;
    /** `"auto"` (the default) picks the orientation that makes the picture larger. */
    orientation?: Orientation | "auto";
    marginMm?: number;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### Layout

*interface*

```ts
interface Layout {
    page: PageName;
    orientation: Orientation;
    marginMm: number;
    type: TypeName;
    language: Language;
}
```

### Orientation

*type*

```ts
type Orientation = "portrait" | "landscape";
```

### PageName

*type*

```ts
type PageName = "a4" | "letter" | "a3" | "tabloid";
```

### PageNumber

*type*. `"always"` (the default); `"many"`: only a sheet of more than one page; `"never"`.

```ts
type PageNumber = "always" | "many" | "never";
```

### PageSize

*interface*

```ts
interface PageSize {
    widthMm: number;
    heightMm: number;
}
```

### Poster

*interface*

```ts
interface Poster {
    /** The content to print: any node, copied once for each page (SVG is best; a canvas loses its picture when copied). */
    content: Node;
    widthMm: number;
    heightMm: number;
    /** The repeat between pages, in millimetres (10 by default). */
    overlapMm?: number;
}
```

### PosterOptions

*interface*

```ts
interface PosterOptions {
    /** The poster's size, in millimetres. */
    widthMm: number;
    heightMm: number;
    page: PageName;
    orientation?: Orientation;
    marginMm?: number;
    /** The overlap between neighbouring pages, so they can be glued together. 10 mm by default. */
    overlapMm?: number;
}
```

### PosterPlan

*interface*

```ts
interface PosterPlan {
    columns: number;
    rows: number;
    pages: number;
    /** The size of each page's window (the printable area): how much of the poster a page shows. */
    windowMm: {
        widthMm: number;
        heightMm: number;
    };
    tiles: Tile[];
}
```

### PrintOptions

*interface*

```ts
interface PrintOptions {
    /** Called instead of `window.print`, for tests. */
    print?: () => void;
}
```

### PrintView

*interface*

```ts
interface PrintView {
    /** The print-only copy, a child of `<body>`: hidden on screen, and the only thing printed. */
    root: HTMLElement;
    /** Removes the copy, the style and the attribute on `<html>`. */
    close(): void;
}
```

### PrintWords

*interface*

```ts
interface PrintWords {
    /** The label before the line where a child writes their name. */
    name: string;
    region: string;
    flag: string;
    latitudeBand: string;
    season: string;
    level: string;
    language: string;
    version: string;
    date: string;
    address: string;
    /** "Page {n} of {total}" with the numbers filled in by `pageOf`. */
    page: string;
    glue: string;
    cut: string;
    tileOf: string;
    button: string;
    qr: string;
}
```

### QrOptions

*interface*

```ts
interface QrOptions {
    /** Use this mask (0 to 7) instead of the best one; for tests. */
    mask?: number;
}
```

### QrSvgOptions

*interface*

```ts
interface QrSvgOptions {
    /** The width of the light border around the code, in modules (the standard requires 4). */
    quiet?: number;
    dark?: string;
    light?: string;
}
```

### Segment

*interface*

```ts
interface Segment {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}
```

### SheetInfo

*interface*

```ts
interface SheetInfo {
    region?: string;
    /** The address of the flag's picture (a path or a data: address) and what it shows. */
    flagSrc?: string;
    flagAlt?: string;
    latitudeBand?: string;
    season?: string;
    level?: string;
    language?: string;
    /** Additional boxes after those, each a label and a value. */
    more?: {
        label: string;
        value: string;
    }[];
}
```

### SheetOptions

*interface*

```ts
interface SheetOptions extends Partial<Layout> {
    /** The header's first line, such as the family's name. There is no default. */
    brand?: string;
    packageName?: string;
    title: string;
    /** The "Name: ____" label and underline in the header (on by default). The option is called `nameBox` for historical reasons; it is a line, not a box. */
    nameBox?: boolean;
    /** The info box under the header of the first page. */
    info?: SheetInfo;
    credits?: string;
    version?: string;
    /** A Date is formatted as YYYY-MM-DD; a string is printed as is. */
    date?: Date | string;
    /** The address to print: as a QR code and as text. An address too long for a QR code is printed as text only. */
    address?: string;
    /** The content of each page, one node per page. */
    pages?: Node[];
    /** A poster to tile over pages instead. */
    poster?: Poster;
    /** On a poster, the address as text and a small QR code in the bottom margin of the tile pages: all of them, or the first and the last. Needs `address`. Off by default. */
    tileFooter?: TileFooter;
    /** When the page number is printed (on sheet pages and tile pages alike). `"many"` leaves it off a one-page sheet, such as a certificate. */
    pageNumber?: PageNumber;
    /** Overrides for any of the built-in labels. */
    words?: Partial<PrintWords>;
}
```

### Tile

*interface*

```ts
interface Tile {
    /** 1 for the first page, row by row from the top left. */
    index: number;
    column: number;
    row: number;
    /** The position of this page's window on the poster, in millimetres from the top left. */
    xMm: number;
    yMm: number;
    /** The glue strips: how much of this page is repeated on the pages to the right and below (0 for the last column and row). */
    overlapRightMm: number;
    overlapBottomMm: number;
}
```

### TileFooter

*type*. `"all"`: every tile page has the address and its QR code in the bottom margin; `"ends"`: the first and the last only; `"none"` (the default): neither.

```ts
type TileFooter = "none" | "ends" | "all";
```

### TypeName

*type*

```ts
type TypeName = "kid" | "normal";
```

### TypePreset

*interface*

```ts
interface TypePreset {
    /** The sheet's title. */
    titlePt: number;
    /** Names printed on the sheet (a planet, a country), in `.kazoku-name`. Never under 24 pt for `kid`. */
    namePt: number;
    bodyPt: number;
    /** Credits, version, address: the fine print. */
    smallPt: number;
    /** The thickness of the sheet's lines (the header's rule, the info box, the Name underline). `kid` is 1.2 mm, clear for a child without making the page look mostly black; `normal` is 0.4 mm. */
    lineMm: number;
    fontFamily: string;
}
```

## `@johnmorrisdotca/kazoku-ui/renderer`

16 values and 26 types.

```js
import { browserClock, createAssetCache, createScheduler, createSharedRenderer, createStillCache, disposeDeep, MAX_FPS, MAX_PIXELS, MAX_RATIO, MAX_SIDE, MAX_STILL_SIDE, pixelRatioFor, STILL_BYTES, stillAskedFor, stillKeyFor, stillSideFor } from '@johnmorrisdotca/kazoku-ui/renderer';
```

### browserClock

*constant*

```ts
const browserClock: () => FrameClock;
```

### createAssetCache

*function*

```ts
function createAssetCache(options?: AssetCacheOptions): AssetCache;
```

### createScheduler

*function*

```ts
function createScheduler(options?: SchedulerOptions): Scheduler;
```

### createSharedRenderer

*function*

```ts
function createSharedRenderer<T extends ThreeLike = ThreeLike>(options: SharedRendererOptions<T>): SharedRenderer<T>;
```

### createStillCache

*function*

```ts
function createStillCache(options?: StillCacheOptions): StillCache;
```

### disposeDeep

*function*. Frees a loaded model's geometries, materials and textures, for use in a `dispose` that frees a whole scene. It is duck-typed, so it does not import three.js.

```ts
function disposeDeep(root: unknown): void;
```

### MAX_FPS

*constant*. Maximum draws of one job per second (30): the family's rule for live 3D. A 60 Hz screen draws every second frame, a 120 Hz screen every fourth.

```ts
const MAX_FPS = 30;
```

### MAX_PIXELS

*constant*. Maximum pixels in a canvas.

```ts
const MAX_PIXELS = 6000000;
```

### MAX_RATIO

*constant*. Maximum device pixels per CSS pixel; a ratio of 3 or 4 adds no visible detail to a moving 3D view.

```ts
const MAX_RATIO = 2;
```

### MAX_SIDE

*constant*. Maximum pixels along one side (a common GPU texture limit).

```ts
const MAX_SIDE = 4096;
```

### MAX_STILL_SIDE

*constant*. Maximum long side of a still that a host may request with `data-still-size` (2048 by 2048 is 4.2 million pixels, inside `MAX_PIXELS`).

```ts
const MAX_STILL_SIDE = 2048;
```

### pixelRatioFor

*function*. The pixel ratio for a canvas of `width` by `height` CSS pixels: the device's ratio, at most `maxRatio`, reduced until the canvas fits within `maxPixels` and `maxSide`. It is rounded down, so `floor(width * ratio)` never exceeds a limit. A view larger than the limits gets a ratio below 1, and CSS scales it up.

```ts
function pixelRatioFor(width: number, height: number, deviceRatio: number, limits?: PixelLimits): number;
```

### STILL_BYTES

*constant*

```ts
const STILL_BYTES: number;
```

### stillAskedFor

*function*. The `data-still-size` for a view: the host's own, else the nearest ancestor's, going up through shadow roots to their host elements (a custom element with a stage in its shadow root has the attribute on itself, not on the stage). The first value above 0 wins, so a page may set it on its own element. Returns `null` if none has it.

```ts
function stillAskedFor(host: StillNode | null | undefined): string | null;
```

### stillKeyFor

*function*. The still cache key for an item at a size: the item's key at the renderer's default size, and `key@side` at any other, so each size is cached separately.

```ts
function stillKeyFor(key: string, side: number, base: number): string;
```

### stillSideFor

*function*. The long side of a still, in pixels: the host's `data-still-size` (`stillAskedFor`) if it is a number above 0 (rounded and kept between 16 and `MAX_STILL_SIDE` and the renderer's side limit), else the renderer's `base`. A large body drawn 1,600 CSS pixels wide can request a size near that; a small tile uses the renderer's default.

```ts
function stillSideFor(asked: string | null | undefined, base: number, limits?: PixelLimits): number;
```

### AssetCache

*interface*

```ts
interface AssetCache {
    /** The asset for `key`, created by `make` the first time. Each `acquire` needs a `release` of the same key (a scope does this for you). The `dispose` from the first call is used. */
    acquire<T>(key: string, make: () => T, dispose?: (value: T) => void): T;
    release(key: string): void;
    scope(): AssetScope;
    /** Disposes every asset immediately, used or not (when the page has finished with the renderer). */
    clear(): void;
    stats(): AssetCacheStats;
}
```

### AssetCacheOptions

*interface*

```ts
interface AssetCacheOptions {
    /** Milliseconds an unused asset is kept before disposal (1000). 0 disposes immediately. */
    lingerMs?: number;
    timers?: Timers;
}
```

### AssetCacheStats

*interface*

```ts
interface AssetCacheStats {
    /** Cached assets, used or not. */
    entries: number;
    /** Total references to assets. */
    refs: number;
    /** Requests served from the cache. */
    hits: number;
    /** Requests that created the asset. */
    misses: number;
    /** Assets disposed. */
    disposed: number;
}
```

### AssetScope

*interface*. One view's assets: it acquires them through its scope and releases them all with one `release()`.

```ts
interface AssetScope {
    acquire<T>(key: string, make: () => T, dispose?: (value: T) => void): T;
    release(): void;
}
```

### BuildContext

*interface*

```ts
interface BuildContext<T extends ThreeLike = ThreeLike> {
    three: T;
    /** Acquire every geometry, material, texture and model here: they are shared by key and released with the view. */
    assets: AssetScope;
    width: number;
    height: number;
}
```

### FrameClock

*interface*

```ts
interface FrameClock {
    request(callback: (now: number) => void): number;
    cancel(id: number): void;
    now(): number;
}
```

### GLRenderer

*interface*. The parts of three's `WebGLRenderer` that the renderer uses.

```ts
interface GLRenderer {
    readonly domElement: HTMLCanvasElement;
    setPixelRatio(ratio: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: unknown, camera: unknown): void;
    /** Whether `render` clears the canvas first (three's `autoClear`, true). A scene that draws its own passes (`Scene3D.render`) turns it off after the first pass and then restores it. */
    autoClear?: boolean;
    /** Clears only the depth buffer, so a later pass draws over an earlier one at any depth. */
    clearDepth?(): void;
    dispose(): void;
    forceContextLoss(): void;
}
```

### Item3D

*interface*. A package's adapter for one kind of item: its scene and framing.

```ts
interface Item3D<T extends ThreeLike = ThreeLike> {
    /** Identifies the item's appearance, for its still and the cache: items with the same key share one picture. */
    key: string;
    build(context: BuildContext<T>): Scene3D | Promise<Scene3D>;
}
```

### Job

*interface*

```ts
interface Job {
    /** Draw once. `dt` is seconds since this job's last draw while it kept animating, else 0. A job is drawn at most `MAX_FPS` times a second; an earlier request waits until enough time has passed. Return true to be drawn again next frame (for animation). */
    draw(now: number, dt: number): boolean | void;
}
```

### PixelLimits

*interface*

```ts
interface PixelLimits {
    maxPixels?: number;
    maxSide?: number;
    maxRatio?: number;
}
```

### Priority

*type*

```ts
type Priority = "focus" | "ambient";
```

### RendererStats

*interface*

```ts
interface RendererStats {
    /** WebGL contexts created so far: 1, unless one was released while hidden. */
    contexts: number;
    /** Draws of live views. */
    draws: number;
    /** Stills made. */
    snapshots: number;
    live: boolean;
    lost: boolean;
    /** The canvas's current size in device pixels. */
    canvas: {
        width: number;
        height: number;
        pixels: number;
    };
    frames: Scheduler["stats"];
    assets: ReturnType<AssetCache["stats"]>;
    stills: {
        count: number;
        bytes: number;
    };
}
```

### Scene3D

*interface*. A scene ready to draw, created by an item's `build`. Everything but `scene` and `camera` is optional.

```ts
interface Scene3D {
    scene: unknown;
    camera: unknown;
    /**
     * Draws the view yourself, in as many passes as needed (a sky, then far bodies, then near ones, clearing depth between). If omitted, the renderer draws `scene` with `camera` in one pass.
     * Called after `update` for each draw of the live view and for its still. Use `gl.autoClear` and `gl.clearDepth()` between passes, and restore `autoClear`.
     */
    render?(gl: GLRenderer): void;
    /** Called before each draw of a live view. Return true while something is moving, to draw again next frame. */
    update?(dt: number, now: number): boolean | void;
    /** Called when the view's size in CSS pixels changes (set the camera's aspect). */
    resize?(width: number, height: number): void;
    /** Frees what only this scene owns. The cache frees shared assets. */
    dispose?(): void;
}
```

### Scheduler

*interface*

```ts
interface Scheduler {
    /** Requests a draw. Repeated requests before the draw have no effect. */
    invalidate(job: Job, priority?: Priority): void;
    /** Removes a job (for a disposed view). */
    remove(job: Job): void;
    /** Stops requesting frames (no view is visible). Pauses are counted and nest; drawing resumes when all are undone. */
    pause(): void;
    resume(): void;
    readonly paused: boolean;
    /** True while a requested frame has not yet run. */
    readonly pending: boolean;
    readonly stats: SchedulerStats;
}
```

### SchedulerOptions

*interface*

```ts
interface SchedulerOptions {
    clock?: FrameClock;
    /** Maximum jobs drawn in one frame (2). */
    maxDraws?: number;
    /** No new job starts in a frame after this many milliseconds (10). A job already started finishes. */
    budgetMs?: number;
}
```

### SchedulerStats

*interface*

```ts
interface SchedulerStats {
    /** Animation frames requested. */
    requests: number;
    /** Frames that ran. */
    frames: number;
    /** Jobs drawn. */
    draws: number;
    /** Jobs left for the next frame because the budget was spent. */
    deferred: number;
}
```

### SharedRenderer

*interface*

```ts
interface SharedRenderer<T extends ThreeLike = ThreeLike> {
    view(host: HTMLElement, item: Item3D<T>, options?: ViewOptions): View;
    /** The view that is live, if any. */
    readonly focused: View | undefined;
    readonly stats: RendererStats;
    readonly assets: AssetCache;
    readonly stills: StillCache;
    readonly scheduler: Scheduler;
    /** Disposes everything: views, context, assets and stills. */
    dispose(): void;
}
```

### SharedRendererOptions

*interface*

```ts
interface SharedRendererOptions<T extends ThreeLike = ThreeLike> {
    /** `() => import("three")`: loads three once, when a view first goes live or the first still is made. */
    load: () => Promise<T>;
    maxPixels?: number;
    maxSide?: number;
    maxRatio?: number;
    /** Long side of a still, in pixels (320). */
    stillSize?: number;
    /** Maximum decoded bytes of stills (32 MB). */
    stillBytes?: number;
    /** Milliseconds an unused shared asset is kept (1000). */
    lingerMs?: number;
    /** Milliseconds out of sight, in a hidden tab or with no focused view (after `blur()`) before the context is released and views show stills (30000). It is recreated when a view takes focus. */
    releaseMs?: number;
    /** Milliseconds to wait for a lost context before creating a new one (3000). Some browsers never restore it (iOS Safari under memory pressure), which would leave the view black. If creating it fails, the renderer retries after twice as long, up to three attempts, then calls `onContext("unavailable")`. A rebuilt context is reported as `"restored"`. */
    restoreMs?: number;
    antialias?: boolean;
    /** Called when the context is lost or restored, or WebGL is not available. */
    onContext?: (state: "lost" | "restored" | "unavailable") => void;
    clock?: FrameClock;
    document?: Document;
    /** Your own cache or scheduler, for tests or sharing. */
    assets?: AssetCache;
    scheduler?: Scheduler;
}
```

### Still

*interface*

```ts
interface Still {
    /** An object URL (or any image URL) for an `<img>`. */
    url: string;
    width: number;
    height: number;
    /** Its decoded size in memory: width x height x 4. */
    bytes: number;
}
```

### StillCache

*interface*

```ts
interface StillCache {
    /** The picture for `key`, marked as recently used. */
    get(key: string): Still | undefined;
    set(key: string, still: Still): void;
    delete(key: string): void;
    clear(): void;
    readonly bytes: number;
    readonly size: number;
    keys(): string[];
}
```

### StillCacheOptions

*interface*

```ts
interface StillCacheOptions {
    /** Maximum decoded bytes in the list (32 MB). The picture just added is always kept. */
    maxBytes?: number;
    /** Called for each evicted picture, to revoke its URL (`URL.revokeObjectURL` by default). */
    free?: (still: Still) => void;
    onEvict?: (key: string, still: Still) => void;
}
```

### StillNode

*interface*. The parts of a node that `stillAskedFor` uses: attributes, a parent and its shadow root (whose `host` is the next node up). Duck-typed, so tests need no DOM.

```ts
interface StillNode {
    getAttribute?(name: string): string | null;
    parentElement?: StillNode | null;
    getRootNode?(): object | null | undefined;
}
```

### ThreeLike

*interface*. The parts of the `three` module that the renderer uses. The whole module is passed to `build`, so an adapter can use all of it.

```ts
interface ThreeLike {
    WebGLRenderer: new (...args: never[]) => GLRenderer;
}
```

### Timers

*interface*

```ts
interface Timers {
    set(callback: () => void, ms: number): unknown;
    clear(handle: unknown): void;
}
```

### View

*interface*

```ts
interface View {
    readonly host: HTMLElement;
    readonly item: Item3D;
    /** True while this view has the canvas and a scene. */
    readonly live: boolean;
    /** The scene while live. */
    readonly scene: Scene3D | undefined;
    /** Takes the renderer; the previous view goes back to its still. Resolves to true once this view is live, or false if another view took over or WebGL is not available. */
    focus(): Promise<boolean>;
    /** Releases the renderer, and the view shows its still. With `freeze: true` the still is the current frame, drawn once more and read from the canvas in the same task, so nothing else flashes and no scene is rebuilt. The view shows that frame until it takes focus again. Like any still it may be evicted when pictures exceed `stillBytes`; the view then shows its item's still. */
    blur(options?: {
        freeze?: boolean;
    }): void;
    /** Draws this view on the next frame. Call it when the camera or scene changes; otherwise nothing is drawn. */
    invalidate(): void;
    /** A PNG of the view as it is now, drawn on demand whether or not it is visible (a view scrolled out of sight does not draw by itself). A live view is drawn again on its canvas; other views are drawn in a temporary scene at the host's size and the page's pixel ratio, within the pixel limit. Resolves to `undefined` if WebGL is not available or the context is lost. Use it for captures such as `toPng`, instead of reading the host's picture. */
    capture(): Promise<Blob | undefined>;
    /** Creates the view's still if needed (one at a time, with the same renderer) and shows it. Call it when the view becomes visible. */
    showStill(): Promise<Still | undefined>;
    dispose(): void;
}
```

### ViewOptions

*interface*

```ts
interface ViewOptions {
    /** The `<img>` that shows the still. If omitted, one is created inside the host. `null` shows no still. */
    still?: HTMLImageElement | null;
}
```

## `@johnmorrisdotca/kazoku-ui/testing`

27 values and 22 types.

```js
import { acquireBrowserLock, bestShift, browserLockStatus, browserQueueStatus, browserSlots, browserSlotStatuses, canvasSize, checkGestures, ciImagePlan, clearBrowserLock, COUNT_SCRIPT, drainGpu, drawCounts, GESTURE_NAMES, GESTURES, GPU_KINDS, gpuObjects, orderBrowserQueue, playwrightVersion, readCounts, runCiImage, setBrowserPriority, slotsFile, SOFTWARE_GL_ARGS, untilStill, withBrowserLock, withinPixelBudget } from '@johnmorrisdotca/kazoku-ui/testing';
```

### acquireBrowserLock

*function*. Takes a browser slot, waiting while all of the machine's slots of that kind are held. Only one headless browser should run natively at a time on a machine: with software GL, two at once make heavy tests time out. The lock is a file in the user's cache folder (`~/Library/Caches/kazoku-ui` on a Mac, else `$XDG_CACHE_HOME` or `~/.cache`; `KAZOKU_BROWSER_LOCK_DIR` names another folder), created atomically. A lock whose pid is gone, or that is over three hours old, is taken over.

A machine can also have slots for runs in the CI image (a container with limited CPUs and memory, so several can run at once): `kind: "image"` takes one. The number of each kind is set in `~/.config/kazoku-ui/browser-slots.json` (`{ "native": 1, "image": 4 }`). Without the file a machine has one native slot and no image slots. Native and image runs never wait for each other. See `browserSlots`.

Waiting runs are served in order of arrival, in a separate line for each kind. Each writes a ticket in the `queue` folder next to the lock (`queue-image` for image runs). Only the oldest live tickets, one for each free slot, may take a slot, and tickets whose pid is gone are removed. `setBrowserPriority` can put one waiter first. While it waits, a run logs once a minute how far back it is and who holds the lock. The lock is released on exit, on an error and on SIGINT, SIGTERM and SIGHUP. A child process that inherits `KAZOKU_BROWSER_LOCK` runs under it without waiting. With `CI` set this does nothing. A run on older lock code, which has no queue, still works alongside: it takes the native slot whenever it is free.

```ts
function acquireBrowserLock(options?: BrowserLockOptions): Promise<BrowserLock>;
```

### bestShift

*function*. The best shift of `after` against `before` (grey values, row by row, `w` by `h`). It slides a window of `before` over `after`, up to `reach` pixels each way. `zero` is the difference with no shift.

```ts
function bestShift(before: ArrayLike<number>, after: ArrayLike<number>, w: number, h: number, reach: number, window?: [number, number, number, number]): {
    x: number;
    y: number;
    error: number;
    zero: number;
};
```

### browserLockStatus

*function*. The holder of the first native lock, if any, and whether it is stale. For every slot, native and image, see `browserSlotStatuses`.

```ts
function browserLockStatus(options?: Pick<BrowserLockOptions, "maxAgeMs">): BrowserLockStatus;
```

### browserQueueStatus

*function*. The status of every slot: who holds it and for how long, the waiters in the order they will be served, any priorities, and a warning when a holder has had a slot for more than 45 minutes. It changes nothing, so it is safe to call while others are testing.

```ts
function browserQueueStatus(options?: Pick<BrowserLockOptions, "maxAgeMs"> & {
    now?: number;
    alive?: (pid: number) => boolean;
}): BrowserQueueStatus;
```

### browserSlots

*function*. The slots this machine has, from `~/.config/kazoku-ui/browser-slots.json` (`{ "native": 1, "image": 4 }`). A missing or unreadable file, or a key that is not a number, gives the defaults: one native slot and no image slots. Native is never less than 1.

```ts
function browserSlots(): BrowserSlots;
```

### browserSlotStatuses

*function*. Every slot the machine has, native first and then image, with who holds it. It changes nothing.

```ts
function browserSlotStatuses(options?: Pick<BrowserLockOptions, "maxAgeMs"> & {
    now?: number;
}): BrowserSlotStatus[];
```

### canvasSize

*function*. The biggest canvas on the page, in device pixels.

```ts
function canvasSize(page: PageLike): Promise<CanvasSize>;
```

### checkGestures

*function*. Runs the family's gesture check on one view. Each gesture is performed with a real mouse and keyboard (pointer events for two fingers) and must change the view as the family's rules say. All the failures are reported together in one error. Resolves with the gestures checked and those the view lacks.

```ts
function checkGestures(page: GesturePage, view: string, options?: GestureOptions): Promise<GestureReport[]>;
```

### ciImagePlan

*function*. Builds the plan for one run (the image, the limits, the commands and the script) from the repo's lockfile, `package.json` and the options. It only reads files. Throws if an option is invalid or the repo has no pnpm or npm lockfile that names `@playwright/test`.

```ts
function ciImagePlan(options: CiImageOptions): CiImagePlan;
```

### clearBrowserLock

*function*. Removes stale locks by hand, in every slot, native and image. A lock whose holder is still running stays unless `force` is true. Returns true if a lock file was removed.

```ts
function clearBrowserLock(options?: Pick<BrowserLockOptions, "maxAgeMs"> & {
    force?: boolean;
}): boolean;
```

### COUNT_SCRIPT

*constant*. A script that installs the counters before the page's own scripts run. It is a string, so `page.addInitScript(COUNT_SCRIPT)` takes it as it is.

```ts
const COUNT_SCRIPT: string;
```

### drainGpu

*function*. Waits until the GPU has finished all the drawing the page asked for, and returns how long that took (ms). Software drawing (SwiftShader) is far slower than the 30 frames a second a view asks for. A test that draws for a few seconds can leave the GPU tens of seconds behind, and the next test then waits for that backlog while its own time limit runs. End such a test with this call, so it pays for its own drawing. It reads one pixel from every WebGL canvas, including those in shadow roots. The synchronous read waits for all earlier commands (`gl.finish()` does not: Chromium makes it a flush). It requests a WebGL context from each canvas, which creates one if there is none, so call it only on a page whose canvases are WebGL.

```ts
function drainGpu(page: PageLike): Promise<number>;
```

### drawCounts

*function*. The current draw and animation-frame request counts, as a reading for `untilStill`. While both stay the same, nothing is drawn or requested.

```ts
function drawCounts(page: PageLike): Promise<readonly [number, number]>;
```

### GESTURE_NAMES

*constant*. The names in the order the check runs them.

```ts
const GESTURE_NAMES: GestureName[];
```

### GESTURES

*constant*. Each gesture the check performs, and what the view must do.

```ts
const GESTURES: {
    readonly turn: "a plain drag turns the view (yaw) at Fit and zoomed in, and does not roll or move it";
    readonly roll: "Shift and a drag rolls it";
    readonly "key-turn": "the arrow keys turn and tip it";
    readonly "key-zoom": "+ and - zoom in and out";
    readonly "wheel-zoom": "Ctrl, Command or Alt with the wheel zooms about the pointer (up is in, down is out)";
    readonly "pinch-zoom": "two fingers moving apart zoom in and moving together zoom out";
    readonly "wheel-pan": "the wheel, and Shift and the wheel, move a zoomed view";
    readonly "ctrl-drag-pan": "Ctrl or Command and a left drag moves a zoomed view, and does not open the browser's context menu";
    readonly "space-drag-pan": "Space and a drag moves a zoomed view";
    readonly "middle-drag-pan": "the middle button and a drag moves a zoomed view";
    readonly "right-drag-pan": "the right button and a drag moves a zoomed view, and does not open the browser's context menu";
    readonly "touch-pan": "two fingers dragging together move a zoomed view";
    readonly fit: "a double-click on a zoomed view, and Home, fit it";
};
```

### GPU_KINDS

*constant*. The GL object kinds counted.

```ts
const GPU_KINDS: readonly ["Buffer", "Texture", "VertexArray", "Program", "Framebuffer", "Renderbuffer"];
```

### gpuObjects

*function*. The number of GPU objects alive (created minus deleted, all kinds). If it stays flat across a series of changes, nothing leaks.

```ts
function gpuObjects(counts: GlCounts): number;
```

### orderBrowserQueue

*function*. Sorts tickets into the order they are served: oldest first, except that the oldest ticket from the `priority` folder (or inside it) goes to the front. It is pure: it reads and removes no files.

```ts
function orderBrowserQueue(tickets: readonly BrowserQueueTicket[], priority?: string | null): BrowserQueueTicket[];
```

### playwrightVersion

*function*. The `@playwright/test` version a lockfile pins, or null. Reads `pnpm-lock.yaml`, `package-lock.json` and `yarn.lock`.

```ts
function playwrightVersion(lockfile: string): string | null;
```

### readCounts

*function*. A copy of the current counts.

```ts
function readCounts(page: PageLike): Promise<GlCounts>;
```

### runCiImage

*function*. Runs Playwright in CI's own image, in a container with limited CPUs and memory, and returns Playwright's exit code (2 for a mistake in the options or the repo, 3 when Docker is not installed or not running). It takes one of the machine's image slots (`~/.config/kazoku-ui/browser-slots.json`), waiting if they are all held. It copies in the repo's files (those git tracks or does not ignore, never the Mac's `node_modules`), installs from the lockfile and builds as CI does, runs `playwright <args>`, and copies `test-results` and `playwright-report` out. It always removes the container, including on SIGINT, SIGTERM and SIGHUP.

```ts
function runCiImage(options: CiImageOptions): Promise<number>;
```

### setBrowserPriority

*function*. Puts one waiting run first: the oldest waiter whose folder is `cwd` (or inside it) is served before the rest. The run that holds the lock keeps it, and the priority is cleared when that waiter takes the lock. Pass null to remove it. A priority is for one kind of slot: the native line unless `kind` is `"image"`.

```ts
function setBrowserPriority(cwd: string | null, kind?: BrowserSlotKind): void;
```

### slotsFile

*constant*. The config file that sets the slot counts: `KAZOKU_BROWSER_SLOTS_FILE`, else `~/.config/kazoku-ui/browser-slots.json`.

```ts
const slotsFile: () => string;
```

### SOFTWARE_GL_ARGS

*constant*. Launch arguments that make headless Chromium draw in software, never on the machine's graphics card: WebGL on ANGLE and SwiftShader, and the page's own pictures (SVG, text, a map) on the CPU. Every package's Playwright config gives them to its Chromium projects: `use: { launchOptions: { args: [...SOFTWARE_GL_ARGS] } }`. A test run on a Mac's own GPU once panicked its graphics driver. Without `--disable-gpu-rasterization`, Chromium also rasterizes a page's own pictures on the emulated GPU, where one world-map SVG kept it busy for 5 to 10 seconds, during which the page drew no frame and answered no click. WebGL is drawn in software either way.

```ts
const SOFTWARE_GL_ARGS: readonly string[];
```

### untilStill

*function*. Waits until what `read` reports has stayed the same for `quietMs`. `read` returns a number or a list of numbers. Holding a clock or stopping the controls' turn leaves one frame already queued, and that frame is rightly drawn. On a loaded machine (software drawing) it can arrive more than a second later. A test that nothing is drawn while held should take its first reading after this, so that frame is not counted. Throws if the reading is still changing after `timeoutMs`, which is the bug this is meant to find.

```ts
function untilStill<P extends PageLike>(page: P, read: (page: P) => Promise<number | readonly number[]>, options?: UntilStillOptions): Promise<void>;
```

### withBrowserLock

*function*. Run `fn` under the browser lock and release it afterwards, whether `fn` returns or throws. For a script that launches Chromium itself.

```ts
function withBrowserLock<T>(fn: () => Promise<T> | T, options?: BrowserLockOptions): Promise<T>;
```

### withinPixelBudget

*function*. True when a canvas is within the budget (by default the renderer's own limits: 6 million pixels and 4096 a side).

```ts
function withinPixelBudget(size: CanvasSize, maxPixels?: number, maxSide?: number): boolean;
```

### BrowserLock

*interface*. An acquired lock.

```ts
interface BrowserLock {
    /** Releases the lock. Safe to call twice. */
    release(): void;
}
```

### BrowserLockHolder

*interface*. Who holds the browser lock.

```ts
interface BrowserLockHolder {
    /** Passed to child processes in `KAZOKU_BROWSER_LOCK`, so they may run under the lock without waiting for it. */
    token: string;
    pid: number;
    /** The package name from the holder's `package.json`, else the folder name. */
    repo: string;
    cwd: string;
    command: string;
    /** The npm script that started the run (`test:demo`), when there is one. A holder from an older kazoku-ui has none. */
    script?: string;
    /** The kind of slot held. Absent from older kazoku-ui versions, which means native. */
    kind?: BrowserSlotKind;
    /** Which slot of its kind, 0 for the first. */
    slot?: number;
    /** ISO time the lock was taken. */
    startedAt: string;
}
```

### BrowserLockOptions

*interface*

```ts
interface BrowserLockOptions {
    /** How often to check again while waiting. Defaults to 500 ms. */
    pollMs?: number;
    /** How often to log the holder and the run's place in line while waiting. Defaults to 60 000 ms. */
    reportMs?: number;
    /** A lock older than this is taken over even if its pid is alive. Defaults to three hours. */
    maxAgeMs?: number;
    /** Receives the waiting messages. Defaults to standard error. */
    log?: (line: string) => void;
    /**
     * Which kind of slot to take. `"native"` (the default) is the machine's own browser, one at a time unless the machine says more. `"image"` is a run in the CI image
     * container, as many at once as the machine's `browser-slots.json` says; with none set up it throws.
     */
    kind?: BrowserSlotKind;
}
```

### BrowserLockStatus

*interface*

```ts
interface BrowserLockStatus {
    /** The lock file's path. */
    file: string;
    /** Who holds it, or null when it is free. */
    holder: BrowserLockHolder | null;
    /** True when the holder's pid is gone or the lock is older than `maxAgeMs`: the next run takes it over. */
    stale: boolean;
}
```

### BrowserQueueEntry

*interface*. One waiter in the line, as the status shows it.

```ts
interface BrowserQueueEntry {
    /** 1 is next, in the line of its own kind. */
    place: number;
    /** Which line it waits in. */
    kind: BrowserSlotKind;
    ticket: BrowserQueueTicket;
    /** Whole minutes since it joined. */
    waitedMinutes: number;
    /** True when the priority file put it first. */
    byPriority: boolean;
}
```

### BrowserQueueStatus

*interface*

```ts
interface BrowserQueueStatus extends BrowserLockStatus {
    /** Whole minutes the holder of the first native slot has had it, or null when it is free. */
    heldMinutes: number | null;
    /** Every slot, native and then image, with its holder. `holder`, `stale` and `file` above describe the first native one. */
    slots: BrowserSlotStatus[];
    /** How many slots of each kind the machine has (from its `browser-slots.json`). */
    configured: BrowserSlots;
    /** The waiters, native line first and then the image line, each in the order it is served. Tickets of dead pids are left out. */
    queue: BrowserQueueEntry[];
    /** The folder the native priority file names, or null. */
    priority: string | null;
    /** The folder the image priority file names, or null. */
    imagePriority: string | null;
    /** Warnings to show: a holder over `LONG_HOLD_MINUTES`, or a stale lock. */
    warnings: string[];
}
```

### BrowserQueueTicket

*interface*. A waiting run's ticket: a small file in the queue folder, next to the lock.

```ts
interface BrowserQueueTicket {
    /** A unique id for this ticket. The lock has the same token once this run takes it. */
    token: string;
    pid: number;
    /** The package name from the waiter's `package.json`, else the folder name. */
    repo: string;
    cwd: string;
    command: string;
    /** The npm script that started the run (`test:demo`), when there is one. */
    script?: string;
    /** Which kind of slot the run waits for. A ticket from an older kazoku-ui has none, and waits for a native slot. */
    kind?: BrowserSlotKind;
    /** ISO time the run joined the line. The oldest live ticket is served next. */
    queuedAt: string;
}
```

### BrowserSlotKind

*type*. The kind of slot a browser run takes. A `native` run uses the machine's own browser (timing tests need the machine to themselves, so there is one native slot unless the machine says more). An `image` run is a container of Microsoft's Playwright image with limited CPUs and memory, so several can run at once without slowing each other; the machine's `browser-slots.json` says how many.

```ts
type BrowserSlotKind = "native" | "image";
```

### BrowserSlots

*interface*. How many slots of each kind a machine has.

```ts
interface BrowserSlots {
    /** Browser runs on the machine itself at once. At least 1; the default is 1. */
    native: number;
    /** Runs in the CI image at once. The default is 0, so a machine that has not been set up runs none and behaves as before. */
    image: number;
}
```

### BrowserSlotStatus

*interface*. One slot as the status shows it.

```ts
interface BrowserSlotStatus extends BrowserLockStatus {
    kind: BrowserSlotKind;
    /** 0 for the first slot of its kind. */
    index: number;
    /** Whole minutes the holder has had the slot, or null when it is free. */
    heldMinutes: number | null;
}
```

### CanvasSize

*interface*

```ts
interface CanvasSize {
    /** The largest number of pixels in any canvas on the page, and the longest side of any. */
    pixels: number;
    side: number;
    count: number;
}
```

### CiImageOptions

*interface*. Options for one run in the CI image.

```ts
interface CiImageOptions {
    /** The repo's folder. Defaults to the current folder. */
    repo?: string;
    /** CPUs the container may use (`docker --cpus`). Defaults to 3. */
    cpus?: number;
    /** The container's memory, swap included (`docker --memory`, such as `8g` or `4096m`). Defaults to 8g. */
    memory?: string;
    /** Playwright's arguments, for example `["test", "e2e/a.demo.mjs", "--project=chromium-desk"]`. `test` is added if the first word is not a Playwright command. */
    args: readonly string[];
    /** Where the container's `test-results` and `playwright-report` are copied. By default each run gets its own folder, `test-results/ci-image/<time>-<pid>` in the repo (the newest ten are kept), so concurrent runs never overwrite each other. */
    out?: string;
    /** Shell commands that replace the default build (`pnpm build`, then `pnpm site` when there is a `site` script). The install always runs first. */
    setup?: string;
    /** A Node version to install in the container (for example `24`, as CI's `setup-node` has). Otherwise the image's own Node is used. */
    node?: string;
    /** Print the plan (the image, the container's options and its script) without running anything. */
    dryRun?: boolean;
    /** Receives progress messages. Defaults to standard error. */
    log?: (line: string) => void;
    /** Passed to the slot lock (a test sets `pollMs`). */
    lock?: Pick<BrowserLockOptions, "pollMs" | "reportMs" | "maxAgeMs">;
}
```

### CiImagePlan

*interface*. Everything the command prepares before it starts Docker.

```ts
interface CiImagePlan {
    /** The image: `mcr.microsoft.com/playwright:v<version>-noble`. */
    image: string;
    /** The `@playwright/test` version in the lockfile. */
    playwright: string;
    cpus: number;
    memory: string;
    /** The package manager the lockfile belongs to. */
    manager: "pnpm" | "npm";
    /** The commands run in the container before Playwright, in order. */
    steps: string[];
    /** The Playwright arguments, with `test` and `--workers` added. */
    args: string[];
    /** The shell script the container runs (the Playwright arguments reach it as `"$@"`). */
    script: string;
}
```

### GestureLocator

*interface*. The parts of a Playwright locator the check uses.

```ts
interface GestureLocator {
    boundingBox(): Promise<{
        x: number;
        y: number;
        width: number;
        height: number;
    } | null>;
    screenshot(options?: {
        scale?: "css" | "device";
    }): Promise<Uint8Array>;
    focus(): Promise<void>;
}
```

### GestureName

*type*

```ts
type GestureName = keyof typeof GESTURES;
```

### GestureOptions

*interface*

```ts
interface GestureOptions {
    /** The selector of the element whose `kazoku-viewchange` events and `controller` are read: a `<kazoku-view-controls>`, or a view with its own controls (`carryControls` gives its element both). Defaults to `"kazoku-view-controls"` if the page has one, else the view. */
    controls?: string;
    /**
     * For a view that binds its own controller (`createViewController(...).bind(view)`) and has no `<kazoku-view-controls>` and no `carryControls`: the path from `window` to that controller
     * (`"earth.controller"`, or `"spx.views.sky"`). It can name the controller itself or an object whose `controller` property is the controller. The check reads the view from `controller.state` after each gesture and sets it with
     * `controller.set`, so the page needs no `kazoku-viewchange` event. Without events there is no change reason to check; every other check is the same. To check a page that does not expose its controller, make it a property of `window` for the test.
     * With both `controls` and `controller`, the events are read from `controls` and the state from `controller`.
     */
    controller?: string;
    /** The selector of what to screenshot (the view by default; the canvas or the picture itself if the view is bigger than it). */
    picture?: string;
    /**
     * The gestures this view intentionally does not have, each with the reason, for example `{ roll: "a flat map has no roll" }`. A gesture not named here is checked, and one named
     * here is reported as skipped with its reason. `"picture"` skips the screenshot check of the pans, for a view that cannot be screenshotted.
     */
    lacks?: Partial<Record<GestureName | "picture", string>>;
    /** The part of the picture to track, as fractions `[left, right, top, bottom]` (by default the middle 40%). If the object is small, give the part that contains it. */
    window?: [number, number, number, number];
    /** Resolves when the package has finished drawing. Awaited before each screenshot. */
    ready?: () => Promise<unknown>;
    /** The longest wait, in ms, for the view or its picture to come to rest (5000). */
    timeout?: number;
    /** The zoom the pans are made at (3 times `startZoom`). */
    zoom?: number;
    /**
     * The zoom at which the view fits: where Fit and Home return it, and where a plain gesture starts (1). Set it for a view whose Fit is not zoom 1, for example a view with `zoom-max` 0.8 and a start of 0.4.
     * Every zoom the check sets, and every zoom distance it expects, is a multiple of it, so the view's maximum zoom must be at least `2.2 * startZoom`.
     */
    startZoom?: number;
    /** The view is immersive: a plain wheel zooms about the pointer, and a finger drag tips as well as turns. Shift and the wheel still moves. Do not list `wheel-pan` in `lacks` for this. */
    immersive?: boolean;
}
```

### GesturePage

*interface*. The parts of a Playwright page the check uses: `Page` fits.

```ts
interface GesturePage {
    evaluate<R, A>(fn: (arg: A) => R | Promise<R>, arg: A): Promise<R>;
    locator(selector: string): GestureLocator;
    waitForTimeout(ms: number): Promise<void>;
    mouse: {
        move(x: number, y: number): Promise<void>;
        down(options?: {
            button?: "left" | "right" | "middle";
        }): Promise<void>;
        up(options?: {
            button?: "left" | "right" | "middle";
        }): Promise<void>;
        wheel(deltaX: number, deltaY: number): Promise<void>;
        dblclick(x: number, y: number): Promise<void>;
    };
    keyboard: {
        down(key: string): Promise<void>;
        up(key: string): Promise<void>;
        press(key: string): Promise<void>;
    };
}
```

### GestureReport

*interface*

```ts
interface GestureReport {
    gesture: GestureName | "picture";
    result: "checked" | "lacks";
    /** The reason given for a gesture the view lacks. */
    reason?: string;
}
```

### GlCounts

*interface*

```ts
interface GlCounts {
    /** WebGL contexts created. */
    contexts: number;
    /** Draw calls (drawArrays, drawElements and their instanced forms). */
    draws: number;
    /** `requestAnimationFrame` calls made, and the callbacks that ran. */
    rafRequests: number;
    rafCallbacks: number;
    created: Record<GpuKind, number>;
    deleted: Record<GpuKind, number>;
}
```

### GpuKind

*type*

```ts
type GpuKind = (typeof GPU_KINDS)[number];
```

### PageLike

*interface*. The part of a page these helpers use: Playwright's `Page` fits.

```ts
interface PageLike {
    evaluate<R>(fn: () => R): Promise<R>;
}
```

### UntilStillOptions

*interface*

```ts
interface UntilStillOptions {
    /** How long the reading must stay the same, in ms. Default 1000. */
    quietMs?: number;
    /** How long to wait for that before failing, in ms. Default 20000. */
    timeoutMs?: number;
}
```

## `@johnmorrisdotca/kazoku-ui/testing/global-setup`

1 value and 0 types.

```js
import { default } from '@johnmorrisdotca/kazoku-ui/testing/global-setup';
```

### default

*function*. A Playwright `globalSetup` that takes the browser lock before any test starts and returns a teardown that releases it. Name it in `playwright.config`; the workers it starts run under the lock.

```ts
default function globalSetup(): Promise<() => void>;
```

## `@johnmorrisdotca/kazoku-ui/family-style`

5 values and 0 types.

```js
import { buildFamilyParts, copyFamilyCss, FAMILY_CSS_URL, FAMILY_PARTS, familyCssPath } from '@johnmorrisdotca/kazoku-ui/family-style';
```

### buildFamilyParts

*function*. Bundle the header's parts (the language picker, the theme switch, the Menu and the page frame) into one small module, `kazoku-parts.js`, for every page of a site to load. Needs `esbuild`, which the package has as a devDependency.

```ts
function buildFamilyParts(folder?: string, resolveDir?: string): Promise<string>;
```

### copyFamilyCss

*function*. Copy family.css into a folder, for the site build to publish beside its pages. The folder is created if it does not exist.

```ts
function copyFamilyCss(folder?: string): string;
```

### FAMILY_CSS_URL

*constant*. Where family.css is, as a file URL: the file that `@johnmorrisdotca/kazoku-ui/family.css` resolves to.

```ts
const FAMILY_CSS_URL: URL;
```

### FAMILY_PARTS

*constant*. The parts of the family header that `buildFamilyParts` bundles.

```ts
const FAMILY_PARTS: readonly string[];
```

### familyCssPath

*function*. The absolute path of kazoku-ui's family.css.

```ts
function familyCssPath(): string;
```

## `@johnmorrisdotca/kazoku-ui/family-template`

31 values and 7 types.

```js
import { FAMILY, FAMILY_APPS, FAMILY_CLOTHS, FAMILY_EMBED_BUILDER_WORDS, FAMILY_GROUPS, FAMILY_NOT_ON_NPM, FAMILY_NOT_SITES, FAMILY_PITCH, FAMILY_PITCH_JA, FAMILY_SCRIPT, FAMILY_SLOGAN, FAMILY_SLOGAN_JA, FAMILY_TAB_NAMES, FAMILY_TABS, FAMILY_TABS_OPTIONAL, FAMILY_TEMPLATE_VERSION, FAMILY_WORDS, familyEmbedBuilder, familyFooter, familyGroupsFor, familyHead, familyHeader, familyMissing, familyMore, familyRepo, familySite, familyTabPages, familyTabs, familyUnreviewed, familyUse, withFamilyTabs } from '@johnmorrisdotca/kazoku-ui/family-template';
```

### FAMILY

*constant*. The packages, one row each, in the order of FAMILY_GROUPS.

```ts
const FAMILY: FamilyMember[];
```

### FAMILY_APPS

*constant*. The ids of members that are applications, run from npm with `npx`: in place of the install line, the "use" tab says that they run on the user's own computer and has the `npx` line.

```ts
const FAMILY_APPS: string[];
```

### FAMILY_CLOTHS

*constant*. The table cloth colours offered by the header's patches.

```ts
const FAMILY_CLOTHS: Record<string, { felt: string; deep: string; ink: string }>;
```

### FAMILY_EMBED_BUILDER_WORDS

*constant*. The words of the family embed builder, in both languages.

```ts
const FAMILY_EMBED_BUILDER_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
```

### FAMILY_GROUPS

*constant*. The kinds of package. Each package is in one.

```ts
const FAMILY_GROUPS: FamilyGroup[];
```

### FAMILY_NOT_ON_NPM

*constant*. The ids of packages that are not on npm yet.

```ts
const FAMILY_NOT_ON_NPM: string[];
```

### FAMILY_NOT_SITES

*constant*. Packages under the scope that have no demo site and so are not in FAMILY, such as the shared library.

```ts
const FAMILY_NOT_SITES: string[];
```

### FAMILY_PITCH

*constant*. One English line on each package.

```ts
const FAMILY_PITCH: Record<string, string>;
```

### FAMILY_PITCH_JA

*constant*. One Japanese line on each package.

```ts
const FAMILY_PITCH_JA: Record<string, string>;
```

### FAMILY_SCRIPT

*constant*. The source of the classic script that provides the shared text in both languages, the tabs, the Copy buttons, the Help switch, the cloth choice and `familyLanguage`.

```ts
const FAMILY_SCRIPT: string;
```

### FAMILY_SLOGAN

*constant*. One short sentence for each package, shown large under its name.

```ts
const FAMILY_SLOGAN: Record<string, string>;
```

### FAMILY_SLOGAN_JA

*constant*. FAMILY_SLOGAN in Japanese.

```ts
const FAMILY_SLOGAN_JA: Record<string, string>;
```

### FAMILY_TAB_NAMES

*constant*. The tab names. The name of "more" is its group's `more`.

```ts
const FAMILY_TAB_NAMES: Record<string, FamilyName>;
```

### FAMILY_TABS

*constant*. The tabs of each kind's sites, in order, by group id.

```ts
const FAMILY_TABS: Record<string, string[]>;
```

### FAMILY_TABS_OPTIONAL

*constant*. The tabs a site may leave out.

```ts
const FAMILY_TABS_OPTIONAL: string[];
```

### FAMILY_TEMPLATE_VERSION

*constant*. The day the template was last changed.

```ts
const FAMILY_TEMPLATE_VERSION: string;
```

### FAMILY_WORDS

*constant*. The built-in text of the shared header and footer, in both languages.

```ts
const FAMILY_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
```

### familyEmbedBuilder

*function*. The family embed builder, as a function that a site writes into a browser module with `toString()`.

```ts
function familyEmbedBuilder(config: Record<string, unknown>): unknown;
```

### familyFooter

*function*. The footer: the package's name and note, its credits, every package by kind with this one marked, and the licence.

```ts
function familyFooter(options: { id: string; credits?: string; creditsJa?: string; creditsHref?: string; cards?: string }): string;
```

### familyGroupsFor

*function*. The groups with the package's own first, then the rest in the default order.

```ts
function familyGroupsFor(id: string): FamilyGroup[];
```

### familyHead

*function*. The lines of `<head>` every site shares: charset, viewport, title, description, theme colour, Open Graph.

```ts
function familyHead(options: { id: string; title: string; description: string; ogTitle?: string; ogDescription?: string }): string;
```

### familyHeader

*function*. The header: the name, the pitch, the page links, and the Menu that holds the settings (language, cloth, the package's own rows, theme, Help, GitHub, npm).

```ts
function familyHeader(options: { id: string; links?: readonly HeaderLink[]; current?: string; settings?: readonly HeaderSetting[] }): string;
```

### familyMissing

*function*. The ids in `published` that FAMILY does not list and FAMILY_NOT_SITES does not list.

```ts
function familyMissing(published: string[]): string[];
```

### familyMore

*function*. The "more" tab: every package of this one's kind, with its picture, name and slogan.

```ts
function familyMore(options: { id: string; cards?: string }): string;
```

### familyRepo

*function*. The repository address of a package.

```ts
function familyRepo(id: string): string;
```

### familySite

*function*. The demo site's address of a package.

```ts
function familySite(id: string): string;
```

### familyTabPages

*function*. The pages of a site whose tabs have paths, from its finished front page: one for each tab but the first, opened on that tab, with its own title.

```ts
function familyTabPages(html: string): { tab: string; path: string; html: string }[];
```

### familyTabs

*function*. The page's tabs and their content, in the order of the package's kind. A tab of the kind without content is an error, except those in `FAMILY_TABS_OPTIONAL`.

```ts
function familyTabs(options: { id: string; panels: Readonly<Record<string, string>>; own?: readonly FamilyOwnTab[]; cards?: string; paths?: boolean }): string;
```

### familyUnreviewed

*function*. The line shown only in Japanese: saying that the Japanese has not yet been reviewed by a native speaker.

```ts
function familyUnreviewed(options: { id: string }): string;
```

### familyUse

*function*. The "use" tab: the install line, the links to the guides, API reference, repository and npm page, and the package's own embed panel and examples.

```ts
function familyUse(options: { id: string; html?: string; docs?: string | null; api?: string }): string;
```

### withFamilyTabs

*function*. The page with its tabs written in: each tab's content is in the page's source between `<!--family:tabs-->` and `<!--/family:tabs-->`, after a `<!--tab:play-->` line.

```ts
function withFamilyTabs(html: string, options: { id: string; own?: readonly FamilyOwnTab[]; cards?: string; docs?: string | null; api?: string; paths?: boolean }): string;
```

### FamilyGroup

*interface*. One kind of package. Its sites share the same tabs.

```ts
interface FamilyGroup extends FamilyName {
  id: string;
  /** The name of the tab that lists the rest of the kind. */
  more: FamilyName;
  /** The packages, in alphabetical order. */
  members: string[];
  /** The parts that divide the "more" tab of a large kind. */
  sections?: (FamilyName & { members: string[] })[];
}
```

### FamilyMember

*interface*. One package of the family.

```ts
interface FamilyMember {
  /** The package's id, which is its repository name and the end of its npm name. */
  id: string;
  /** The name shown in the footer. */
  name: string;
  /** The name in Japanese. */
  kana: string;
  /** The Japanese name in two lines, for the footer, when it is too long for one. */
  mark?: readonly string[];
  /** For a package that is not under MIT: the licence's name and the file that holds it. */
  licence?: { name: string; file: string };
  /** The repository's address, when it is not the family's usual one. */
  repo?: string;
  /** The demo site's address, when it is not the family's usual one. */
  site?: string;
}
```

### FamilyName

*interface*. A name in English and Japanese.

```ts
interface FamilyName {
  en: string;
  ja: string;
}
```

### FamilyOwnTab

*interface*. A view of the site's own, shown as a tab before "more".

```ts
interface FamilyOwnTab extends FamilyName {
  id: string;
}
```

### FamilyWordTable

*type*. The words one language gives the template.

```ts
type FamilyWordTable = Record<string, string>;
```

### HeaderLink

*interface*. One link of the header: a page tab, or, with `group: "resources"`, a link in the Resources menu.

```ts
interface HeaderLink {
  /** Where it goes. */
  href: string;
  /** The key of its label in the page's words. */
  say: string;
  /** `"resources"` puts the link in the Resources menu. */
  group?: string;
  /** Other files on which this link is marked as the current page. */
  also?: readonly string[];
}
```

### HeaderSetting

*interface*. One row of the Menu's settings that the package adds.

```ts
interface HeaderSetting {
  /** The key in the page's words that labels the row. */
  say: string;
  /** The control's HTML; the page wires it. */
  html: string;
}
```

## `@johnmorrisdotca/kazoku-ui/family-readme`

5 values and 0 types.

```js
import { FAMILY_BLOCK_END, FAMILY_BLOCK_START, familyBlockOf, familyReadmeBlock, withFamilyBlock } from '@johnmorrisdotca/kazoku-ui/family-readme';
```

### FAMILY_BLOCK_END

*constant*. The line that closes the family block in a README.

```ts
const FAMILY_BLOCK_END: string;
```

### FAMILY_BLOCK_START

*constant*. The line that opens the family block in a README.

```ts
const FAMILY_BLOCK_START: string;
```

### familyBlockOf

*function*. The README's current family block, including markers.

```ts
function familyBlockOf(readme: string): string | null;
```

### familyReadmeBlock

*function*. The block for the package `id`: markers included, no trailing newline.

```ts
function familyReadmeBlock(id: string): string;
```

### withFamilyBlock

*function*. The README with an updated family block. In a two-language README, the heading above it is also written in both languages.

```ts
function withFamilyBlock(readme: string, id: string): string | null;
```

## `@johnmorrisdotca/kazoku-ui/docs-site`

26 values and 5 types.

```js
import { buildDocsSite, DOCS_CSS, DOCS_SITE_VERSION, DOCS_WORDS, docsProblems, escapeHtml, fencesOf, GUIDE_SECTIONS, guidesOf, highlight, importLineOf, measureBundles, modelOf, navigationEntries, packageOf, parseFrontMatter, referenceOf, renderMarkdown, runDocsSite, runExamples, shortLabel, sitemapProblems, sizeBadge, slugOf, suggestionWords, writeSitemap } from '@johnmorrisdotca/kazoku-ui/docs-site';
```

### buildDocsSite

*function*. Make the site's docs under `out`. Throws on any problem, any failed example, or a search index that could not be built.

```ts
function buildDocsSite(options?: { root?: string; out?: string; log?: (line: string) => void; search?: boolean }): Promise<{ pages: unknown[]; model: DocsModel }>;
```

### DOCS_CSS

*constant*. The stylesheet of the documentation pages, applied on top of family.css.

```ts
const DOCS_CSS: string;
```

### DOCS_SITE_VERSION

*constant*. The day the documentation site generator was last changed.

```ts
const DOCS_SITE_VERSION: string;
```

### DOCS_WORDS

*constant*. The docs' built-in text, in both languages.

```ts
const DOCS_WORDS: Readonly<{ en: Record<string, string>; ja: Record<string, string> }>;
```

### docsProblems

*function*. Lists every problem in a package's docs, as sentences that name the file and the fix.

```ts
function docsProblems(root: string, model?: DocsModel): string[];
```

### escapeHtml

*function*. Escape text for HTML.

```ts
function escapeHtml(text: unknown): string;
```

### fencesOf

*function*. The fenced code blocks in a Markdown text, in order.

```ts
function fencesOf(markdown: string): Fence[];
```

### GUIDE_SECTIONS

*constant*. The kinds of guide, in the order the contents list them.

```ts
const GUIDE_SECTIONS: readonly string[];
```

### guidesOf

*function*. Every guide of the package, in both languages.

```ts
function guidesOf(site: DocsPackage): unknown[];
```

### highlight

*function*. A small highlighter for the languages the examples are in.

```ts
function highlight(code: string, lang: string): string;
```

### importLineOf

*function*. A valid TypeScript import line for a public export.

```ts
function importLineOf(item: unknown): string;
```

### measureBundles

*function*. Bundle and minify each entry point with code splitting, as a user's bundler would, and gzip it. `minified` and `gzip` cover the entry file and the shared files it imports at once; code loaded on demand (`import()`) is counted in `chunks`.

```ts
function measureBundles(root: string): Promise<{ measured: string; entries: Record<string, { minified: number; gzip: number; chunks?: { count: number; minified: number; gzip: number; largestGzip: number } }> }>;
```

### modelOf

*function*. The data the pages are built from, and the links between them.

```ts
function modelOf(root: string): DocsModel;
```

### navigationEntries

*function*. The sidebar entries for the current page.

```ts
function navigationEntries(entries: unknown[], currentPath: string): unknown[];
```

### packageOf

*function*. Reads the site's information about the package in `root`.

```ts
function packageOf(root: string): DocsPackage;
```

### parseFrontMatter

*function*. Parses a guide's front matter strictly, as YAML would.

```ts
function parseFrontMatter(text: string): FrontMatter;
```

### referenceOf

*function*. The reference: every entry point and every export, each export once.

```ts
function referenceOf(site: DocsPackage): { entries: unknown[]; items: unknown[]; unread: unknown[] };
```

### renderMarkdown

*function*. Markdown as HTML, with its links resolved and its tabs made.

```ts
function renderMarkdown(markdown: string, options?: Record<string, unknown>): string;
```

### runDocsSite

*function*. Run one command of `kazoku-docs-site`: `build`, `check`, or `size` (with `--write`).

```ts
function runDocsSite(argv?: string[], root?: string): Promise<void>;
```

### runExamples

*function*. Run the examples in the guides and doc comments.

```ts
function runExamples(model: DocsModel, options?: { log?: (line: string) => void }): Promise<Map<string, string>>;
```

### shortLabel

*function*. An entry's sidebar name: a short clause is kept, and a long sentence is replaced by a name made from the path.

```ts
function shortLabel(title: string, key?: string): string;
```

### sitemapProblems

*function*. Lists what is wrong with the site map of a built site.

```ts
function sitemapProblems(options: { out: string; siteUrl: string }): string[];
```

### sizeBadge

*function*. The README badge for the package's whole size.

```ts
function sizeBadge(site: DocsPackage, gzip: number): string;
```

### slugOf

*function*. A heading's id, generated as GitHub does: lower case, punctuation dropped, spaces as hyphens.

```ts
function slugOf(text: string): string;
```

### suggestionWords

*function*. The words a "Did you mean" suggestion may name, from a site's titles, headings and names.

```ts
function suggestionWords(texts: readonly string[], lang: string): string[];
```

### writeSitemap

*function*. Write `sitemap.xml` for the built site in `out`, and add a canonical link to each listed page that has none.

```ts
function writeSitemap(options: { out: string; siteUrl: string }): { addresses: number; bytes: number };
```

### DocsModel

*type*. The data the pages are built from, and the links between them.

```ts
type DocsModel = Record<string, unknown>;
```

### DocsPackage

*interface*. The site's information about a package: its name, kana, entry point titles and URLs.

```ts
interface DocsPackage {
  root: string;
  repositoryRoot: string;
  pkg: Record<string, unknown> & { name: string; version: string };
  id: string;
  name: string;
  kana: string;
  inFamily: boolean;
  job: string | null;
  headline: string;
  repoUrl: string;
  siteUrl: string;
  docsUrl: string;
  [key: string]: unknown;
}
```

### Fence

*interface*. A fenced block of a Markdown text.

```ts
interface Fence {
  info: string;
  lang: string;
  flags: string[];
  code: string;
  line: number;
}
```

### FrontMatter

*interface*. A guide's front matter, parsed as YAML would parse it.

```ts
interface FrontMatter {
  /** The `key: value` pairs, or `null` when the guide has no front matter. */
  data: Record<string, string> | null;
  /** The guide's text after the front matter. */
  body: string;
  /** Problems with the front matter; empty if there are none. */
  problems: FrontMatterProblem[];
}
```

### FrontMatterProblem

*interface*. One problem in a guide's front matter: the line number (starting at 1) and a description.

```ts
interface FrontMatterProblem {
  line: number;
  text: string;
}
```

## `@johnmorrisdotca/kazoku-ui/react`

15 values and 8 types.

```js
import { Button, Dialog, Input, Menu, MenuItem, MenuLine, Select, Switch, Tab, TabList, TabPanel, Tabs, ToggleGroup, ToggleItem, Tooltip } from '@johnmorrisdotca/kazoku-ui/react';
```

### Button

*function*. A button. One that shows only an icon needs an `aria-label`.

```ts
function Button({ variant, size, busy, asChild, className, disabled, type, children, ...rest }: ButtonProps): import("react").JSX.Element;
```

### Dialog

*function*. A box over the page. Tab stays inside it. Escape or a press outside closes it, and the focus goes back to where it was.

```ts
function Dialog({ open, onOpenChange, title, description, actions, className, children }: DialogProps): import("react").JSX.Element;
```

### Input

*function*. A text field. Put it in a `<label>`, or give it an `aria-label`.

```ts
function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement> & {
    ref?: Ref<HTMLInputElement>;
}): import("react").JSX.Element;
```

### Menu

*function*. A menu under a button. The arrow keys, Home, End and typing a letter move through it. Escape closes it.

```ts
function Menu({ trigger, align, className, children }: MenuProps): import("react").JSX.Element;
```

### MenuItem

*function*. One line of a `Menu`. `onSelect` runs when it is chosen; `asChild` makes it a link.

```ts
function MenuItem({ danger, className, ...rest }: {
    danger?: boolean;
} & ComponentProps<typeof Radix.Item>): import("react").JSX.Element;
```

### MenuLine

*function*. A line between two groups of a `Menu`.

```ts
function MenuLine(): import("react").JSX.Element;
```

### Select

*function*. One choice from a list that opens. The arrow keys, Home, End and typing a letter move through it, and Enter chooses.

```ts
function Select({ label, value, onValueChange, options, placeholder, disabled, name, className }: SelectProps): import("react").JSX.Element;
```

### Switch

*function*. An on and off switch with its words. The words can be pressed too.

```ts
function Switch({ children, className, ...rest }: {
    children: ReactNode;
} & ComponentProps<typeof Radix.Root>): import("react").JSX.Element;
```

### Tab

*function*. One tab.

```ts
function Tab({ className, ...rest }: ComponentProps<typeof Radix.Trigger>): import("react").JSX.Element;
```

### TabList

*function*. The row of tabs. `label` is its name for a screen reader, and `stretch` shares the full width between the tabs.

```ts
function TabList({ label, stretch, className, ...rest }: {
    label: string;
    stretch?: boolean;
} & ComponentProps<typeof Radix.List>): import("react").JSX.Element;
```

### TabPanel

*function*. What a tab shows.

```ts
function TabPanel({ className, ...rest }: ComponentProps<typeof Radix.Content>): import("react").JSX.Element;
```

### Tabs

*function*. Tabs: a `TabList` with a `Tab` for each view, and a `TabPanel` for each. The arrow keys move between the tabs.

```ts
function Tabs(props: ComponentProps<typeof Radix.Root>): import("react").JSX.Element;
```

### ToggleGroup

*function*. A row of choices: one (`type="single"`) or any number (`type="multiple"`). Tab goes to the row, and the arrow keys move inside it.

```ts
function ToggleGroup(props: ToggleGroupProps): import("react").JSX.Element;
```

### ToggleItem

*function*. One item of a `ToggleGroup`.

```ts
function ToggleItem({ value, className, ...rest }: ComponentProps<typeof Radix.Item>): import("react").JSX.Element;
```

### Tooltip

*function*. A short tip that opens when the pointer rests on an element, or when the keyboard reaches it. A finger does not open it, so it must not be the only place that says something.

```ts
function Tooltip({ content, children, side }: TooltipProps): import("react").JSX.Element;
```

### ButtonProps

*interface*

```ts
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** `secondary` is the default. `ghost` has no border until it is pointed at, `link` looks like a link, and `danger` is for something that cannot be undone. */
    variant?: ButtonVariant;
    /** `sm` is lower, for a row of a table. Both are 44 px high for a finger. */
    size?: "md" | "sm";
    /** The button is working: it cannot be pressed, and it shows a spinner. */
    busy?: boolean;
    /** Gives the one child (a link, for example) the look of the button: `<Button asChild><a href="/x">Go</a></Button>`. */
    asChild?: boolean;
    ref?: Ref<HTMLButtonElement>;
}
```

### ButtonVariant

*type*. The looks of a button. A page has one `primary`.

```ts
type ButtonVariant = "primary" | "secondary" | "ghost" | "link" | "danger";
```

### DialogProps

*interface*

```ts
interface DialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** The dialog's name. A screen reader reads it first. */
    title: string;
    /** A line under the title. */
    description?: string;
    /** The buttons at the bottom, with the main one last. */
    actions?: ReactNode;
    className?: string;
    children?: ReactNode;
}
```

### MenuProps

*interface*

```ts
interface MenuProps {
    /** The words on the button that opens the menu, which also gets a small arrow. Or your own button. */
    trigger: string | ReactElement;
    /** Which edge of the button the menu lines up with. */
    align?: "start" | "center" | "end";
    className?: string;
    /** `MenuItem`s, with a `MenuLine` between groups. */
    children: ReactNode;
}
```

### SelectOption

*interface*

```ts
interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}
```

### SelectProps

*interface*

```ts
interface SelectProps {
    /** The field's name for a screen reader. */
    label: string;
    value: string;
    onValueChange: (value: string) => void;
    options: readonly SelectOption[];
    /** Shown while nothing is chosen. */
    placeholder?: string;
    disabled?: boolean;
    /** The field's name in a form. */
    name?: string;
    className?: string;
}
```

### ToggleGroupProps

*type*

```ts
type ToggleGroupProps = (Common & {
    type: "single";
    value: string;
    onValueChange: (value: string) => void;
}) | (Common & {
    type: "multiple";
    value: string[];
    onValueChange: (value: string[]) => void;
});
```

### TooltipProps

*interface*

```ts
interface TooltipProps {
    /** The words of the tip. */
    content: ReactNode;
    /** The one element the tip is about: a button or a link. */
    children: ReactElement;
    side?: "top" | "bottom" | "left" | "right";
}
```

## `@johnmorrisdotca/kazoku-ui/biome.json`

Family packages extend these shared settings in their own Biome config.

```json
{
  "extends": [
    "@johnmorrisdotca/kazoku-ui/biome.json"
  ]
}
```

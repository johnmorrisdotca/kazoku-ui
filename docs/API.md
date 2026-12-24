# @johnmorrisdotca/kazoku-ui API reference

Every export of @johnmorrisdotca/kazoku-ui 1.13.0, one section for each entry point, written by `pnpm docs:api` from the built declarations. Do not edit it by hand: `pnpm docs:check` fails when it is out of date. The guides are in [docs/guides](guides/getting-started.md).

## `@johnmorrisdotca/kazoku-ui`

1 value and 1 type.

```js
import { PARTS } from '@johnmorrisdotca/kazoku-ui';
```

### PARTS

*constant*. The subpaths of the parts, in the order they were added.

```ts
const PARTS: readonly ["view-controls", "theme-switch", "language-picker", "address-state", "save-image", "speed-buttons", "embed-panel", "renderer", "testing", "replay-bar", "options-window", "print", "wide-layout", "detail-view", "page-frame", "interface", "clock", "pan-zoom", "stack-layout", "scene", "body-label", "collection-picker", "menu", "search-box", "time-scrubber", "recent-searches", "ruby", "choice-buttons", "filter-bar", "favourites"];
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

*function*. The camera `fraction` of the way (0 to 1) from `from` to `to`, eased out: quick at first, slow at the end.

```ts
function between(from: Camera, to: Camera, fraction: number): Camera;
```

### carryControls

*function*. Give `element` the shared hands, from `connectedCallback`. A drag turns it (and moves it once zoomed), two fingers pinch, Ctrl or Command and the wheel zoom about the pointer, the plain wheel moves it

```ts
function carryControls(element: HTMLElement, options: CarryOptions): ElementControls;
```

### clamp

*constant*

```ts
const clamp: (value: number, low: number, high: number) => number;
```

### clampPan

*function*. Hold the pan so the object cannot be lost. By default the object is the picture, which fills the view at Fit: at zoom z it may move (z - 1) / 2 of the view's size either way, so the picture still covers the view.

```ts
function clampPan(camera: Camera, size: Size | undefined, object?: Size, free?: number): Camera;
```

### COMMON_ZOOMS

*constant*. The zooms a mark goes to, the most wanted first: when two are too close for both labels, the earlier one stays.

```ts
const COMMON_ZOOMS: readonly number[];
```

### createViewController

*function*

```ts
function createViewController(options?: ViewControllerOptions): ViewController;
```

### DEFAULT_IGNORE

*constant*. What `bind` leaves alone by default: the page's own controls inside the view.

```ts
const DEFAULT_IGNORE = "button, a, input, select, textarea, label, [data-kazoku-ignore]";
```

### DEFAULT_KEYS

*constant*

```ts
const DEFAULT_KEYS: AddressKeys;
```

### DEFAULT_LIMITS

*constant*. Zoom draws no more pixels (the canvas is a fixed size), so the default range is wide: from a tenth of Fit to 50 times it. A package passes its own `zoomMax` where its detail runs out.

```ts
const DEFAULT_LIMITS: Limits;
```

### degreesPerPixel

*constant*. Degrees of turn for one pixel of drag when the piece's on-screen radius is `radius` pixels: the pixel that a point at the middle of a sphere's face moves by, so the touched point stays under the pointer.

```ts
const degreesPerPixel: (radius: number) => number;
```

### DOUBLE_PRESS_EVENT

*constant*. Fired on the view before a double press zooms. Cancel it to keep the zoom and do your own.

```ts
const DOUBLE_PRESS_EVENT = "kazoku-doublepress";
```

### dragRoll

*function*. A sideways drag that rolls about the view axis. Positive `dx` rolls clockwise, so the surface above the middle moves with the pointer.

```ts
function dragRoll(start: Camera, dx: number, size: Size, grabRadius?: number): number;
```

### dragTurn

*function*. A one-pointer drag that turns: `dx` and `dy` pixels from where it began, in a view of `size`. A finger does not tilt (the page's own scroll keeps the vertical drag). A `step` above 0 rounds the tilt to a multiple of it.

```ts
function dragTurn(start: Camera, dx: number, dy: number, size: Size, tips: boolean, limits?: Limits, step?: number, grabRadius?: number): Pick<Camera, "yaw" | "tilt">;
```

### eulerFromQuat

*function*. The yaw, tilt and roll a quaternion shows on the sliders. Tilt stays within a right angle; the quaternion itself does not flip.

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

*function*. The query string (with its `?`, or empty) that keeps `choices` and every other parameter of `search`. A choice at its starting value is left out, so

```ts
function formatAddress(search: string, choices: AddressChoices, keys?: AddressKeys, leaveYaw?: boolean, startZoom?: number, startPace?: number): string;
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

*constant*. The localStorage key the level is remembered under, unless `storage` names another.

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

*constant*. The arrow pad moves the view by this fraction of the view's size.

```ts
const PAN_STEP = 0.25;
```

### parseAddress

*function*. Read the choices out of a query string (`?yaw=40`, with or without the `?`). Anything missing or not a number is left out of the result.

```ts
function parseAddress(search: string, keys?: AddressKeys, limits?: Limits): Partial<AddressChoices>;
```

### parseAxis

*constant*. An axis from an attribute or the address, in any case and with spaces round it; anything else is `undefined`.

```ts
const parseAxis: (text: string | null | undefined) => TurnAxis | undefined;
```

### parseKeys

*function*. Read `address-keys`: `yaw:a,tilt:b` renames the keys it names and leaves the others.

```ts
function parseKeys(text: string | null): AddressKeys;
```

### parseLayout

*constant*. A layout is one of its words; anything else (or none) is `classic`.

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

*constant*. A way of zooming from an attribute or the address, in any case and with spaces round it; anything else (or none) is `always`.

```ts
const parseZooming: (text: string | null | undefined) => Zooming;
```

### pendulumTilt

*constant*. Tilt swinging inside `amplitude` degrees. `phase` is radians of the swing. At the ends it comes back, so a limited tilt never rolls over.

```ts
const pendulumTilt: (phase: number, amplitude: number) => number;
```

### pinchTo

*function*. The camera for two fingers now at `a` and `b`: zoom by the change of distance about where the pinch began, the middle of the fingers drags the view, and a twist rolls about the view axis. `centre` is the view's middle in client pixels. `free`: the view may move at any zoom, so the fingers drag it zoomed out too.

```ts
function pinchTo(start: PinchStart, a: Point, b: Point, centre: Point, limits?: Limits, free?: boolean): Camera;
```

### quatFromEuler

*function*. Yaw about Y, then tilt about X, then roll about Z, in degrees. Past a right angle the numbers fold, so a tumble that rolls over keeps its quaternion and only shows these for the sliders.

```ts
function quatFromEuler(yaw: number, tilt: number, roll: number): Quat;
```

### quatIdentity

*constant*

```ts
const quatIdentity: () => Quat;
```

### rateSign

*constant*. Which way a signed rate points: -1 or 1. Zero and anything that is not a number count as 1.

```ts
const rateSign: (value: number) => number;
```

### readLimits

*function*. The limits from an element's attributes `tilt-max`, `roll-max`, `zoom-min` and `zoom-max`, and from `base` for any attribute that is missing or not a positive number. `zoom-min` is at most 1 and `zoom-max` at

```ts
function readLimits(get: (name: string) => string | null | undefined, base?: Limits): Limits;
```

### SHOW_EVENT

*constant*. The view the element is showing now, so a bound bar keeps it: `detail` is a partial view (`yaw`, `tilt`, `zoom`, and `roll`, `panX`, `panY` when the element has them). The bar takes it and does not send `kazoku-viewchange`.

```ts
const SHOW_EVENT = "kazoku-viewshow";
```

### SLIDER_STEP

*constant*. One key press on the slider multiplies or divides the zoom by this: finer than a press of + or -.

```ts
const SLIDER_STEP = 1.1;
```

### SNAP_PX

*constant*. How near a mark a drag lets go to it, in pixels: a gentle pull, never a forced step.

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

*function*. Degrees a second for a tumble. The three rates differ, and each drifts on its own incommensurate wave, so the motion does not repeat.

```ts
function tumbleRates(seconds: number, speed: number, signs: TumbleSigns): TumbleSigns;
```

### TURN_ACROSS

*constant*. Degrees of turn across the view's whole width (a half turn), and of tilt across its whole height.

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

*function*. What one wheel event asks of the view. Ctrl, Command or Alt zoom about the pointer (a trackpad pinch arrives as Ctrl and small steps).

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

*constant*. Pixels one axis of a wheel or a swipe moves the view. A line is 16 pixels and a page is `page` pixels. The sign is the event's own.

```ts
const wheelPanPixels: (delta: number, deltaMode: number, page?: number) => number;
```

### wheelZoomFactor

*constant*. The factor a wheel turn zooms by: up (a negative `deltaY`) zooms in. `deltaMode` 1 is lines and 2 is pages. `kind` `"pinch"` (the default) is a

```ts
const wheelZoomFactor: (deltaY: number, deltaMode: number, kind?: "pinch" | "wheel") => number;
```

### WIDE

*constant*. Over a wide range (`WIDE` times or more from end to end) the marks are the powers of ten first, nearest Fit first, so 0.1 to 100 reads 0.1×, 1×, 10×, 100× and not 1×, 4×, 16×.

```ts
const WIDE = 100;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, ViewWords>;
```

### wordsFor

*constant*. The words for a language, with any of your own over them.

```ts
const wordsFor: (language: Language, overrides?: Partial<ViewWords>) => ViewWords;
```

### wrapYaw

*constant*. An angle brought into [-180, 180).

```ts
const wrapYaw: (angle: number) => number;
```

### ZOOM_STEP

*constant*. A zoom button multiplies the zoom by this.

```ts
const ZOOM_STEP = 1.4;
```

### zoomAbout

*function*. Zoom to `next` (held between the limits) keeping the point `at` (pixels from the view's middle) where it is. At Fit or below the view goes back to the middle, unless it may move at any zoom (`free`).

```ts
function zoomAbout(camera: Camera, next: number, at: Point, limits?: Limits, free?: boolean): Camera;
```

### zoomAtPosition

*function*. The zoom at a place on the slider, 0 to 1.

```ts
function zoomAtPosition(at: number, min: number, max: number): number;
```

### ZOOMED

*constant*. At or below this zoom the view counts as not zoomed (a drag turns it, the pan pad is hidden).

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

*function*. A drag that ends near a mark goes to it: within `tolerance` of the slider's length (`SNAP_PX` over its length in pixels); anywhere else it stays where it is.

```ts
function zoomSnap(zoom: number, marks: readonly ZoomMark[], min: number, max: number, tolerance: number): number;
```

### zoomStep

*function*. The zoom after an arrow key: one `SLIDER_STEP` up or down, limited to the range. It stops at a mark that the step would pass, so 1.9× goes to 2×, and the next press continues from there.

```ts
function zoomStep(zoom: number, marks: readonly ZoomMark[], direction: 1 | -1, min: number, max: number, factor?: number): number;
```

### zoomText

*constant*. The zoom as the readout shows it: `1×`, `2.4×`; below 1, two figures, so a small zoom never reads `0×`.

```ts
const zoomText: (zoom: number) => string;
```

### zoomToMark

*function*. Page Up and Page Down: the next mark above (`direction` 1) or below (-1) the zoom now, else the end.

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
    /** The auto-turn speed as a multiple of the element's `speed`: the number of the button that is on. */
    pace?: number;
    /** The way Auto-turn goes. In `formatAddress`: a way is written; `null` leaves it off the address (it is the page's own start); left out, the key is not touched. */
    direction?: Direction | null;
    roll?: number;
    /** Which axis Auto-turn drives. `angle` is the start and leaves the address. Left out, the key is not touched. */
    axis?: TurnAxis | null;
    /** Tilt's own way. `null` leaves it off the address; left out, the key is not touched. */
    tiltDirection?: Direction | null;
    /** Roll's own way. `null` leaves it off the address; left out, the key is not touched. */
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
    /** Not used any more: a plain drag always turns, so there is nothing to keep (0.26.0). `formatAddress` removes an old `drag` from the address. */
    drag?: string;
    /** The auto-turn speed, a number (`0.5`, `2`; 1 is the start and leaves the address). `pace` by default, because a page's own `speed` (a clock's, a replay's) is its own. */
    speed?: string;
    /** Which way Auto-turn goes, `left` or `right`; `direction` by default. */
    direction?: string;
    /** The roll, degrees. `roll` by default. */
    roll?: string;
    /** Which axis Auto-turn drives. `axis` by default. */
    axis?: string;
    /** Which way tilt's auto-turn goes. `tiltDirection` by default. */
    tiltDirection?: string;
    /** Which way roll's auto-turn goes. `rollDirection` by default. */
    rollDirection?: string;
}
```

### Camera

*interface*. What a gesture or a control changes. `panX` and `panY` are CSS pixels from the middle of the view.

```ts
interface Camera {
    yaw: number;
    tilt: number;
    /** Degrees about the view's forward axis. Left out, it is 0. */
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
    /** The page's own drawing: apply the state. The element's drag, pinch, wheel and keys all arrive here. */
    onChange: (state: ViewState, info: ChangeInfo) => void;
    /** Whether the element carries its controls when it has no `controls` attribute. True by default; a still picture passes false. `controls="none"` always turns them off. */
    on?: boolean;
}
```

### ChangeInfo

*interface*

```ts
interface ChangeInfo {
    /** False for the steps of a drag, a pinch, a slider or the automatic turn; true when something settled (a button, a release, a key, a wheel step). */
    final: boolean;
    /** What changed it: "set", "auto", "drag", "pinch", "wheel", "key", "zoom", "pan", "front", "fit", "play", "pause", "tap". */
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
    /** The controller behind the hands, for the element's own `set`, `fit` and `state`. */
    readonly controller: ViewController;
    /** Change the package's own limits after setup, for a view whose detail changes (map tiles found, a body ridden). The attributes `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` still win. A zoom outside the new limits is moved inside them, and a bar bound to the element hears the new limits (`CARRY_EVENT`). */
    setLimits(limits: Partial<Limits>): void;
    /**
     * The view the element is showing now, after it moved itself (a chosen place, not a drag). The controller takes it and `onChange` is not called.
     * While a bar is bound, the element sends `SHOW_EVENT` and the bar takes the same view, so the bar's next change keeps this yaw and tilt.
     */
    show(view: Partial<ViewState>): void;
    /** Let the hands go and destroy the controller. Call it in `disconnectedCallback`. */
    unbind(): void;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### Layout

*type*. How the controls are laid out, the `layout` attribute. `classic` is the default: the bar of 0.10 and before, unchanged. `horizontal` is a tidy bar under the view with the

```ts
type Layout = "classic" | "horizontal" | "vertical" | "compact";
```

### Level

*type*. `basic` is the default: turn, zoom with its readout, Fit and Auto-turn, and the speed while it turns. `advanced` adds tilt, the three speeds, Front and the pan pad.

```ts
type Level = "basic" | "advanced";
```

### Limits

*interface*

```ts
interface Limits {
    tiltMax: number;
    /** How far a hand may roll, in degrees. 180 (the default) is a full turn. */
    rollMax: number;
    zoomMin: number;
    zoomMax: number;
}
```

### Pace

*type*. The three speeds of 0.12 and 0.13 by name: Medium is the element's `speed`, Slow half of it and Fast twice it. A pace is now any number (the `pace` attribute, the `paces` it chooses from); these words still read as 0.5, 1 and 2.

```ts
type Pace = "slow" | "medium" | "fast";
```

### PinchStart

*interface*. What a pinch starts from: the distance between two fingers, their middle, the camera at that moment, and the fingers' angle when a twist should roll.

```ts
interface PinchStart {
    distance: number;
    middle: Point;
    camera: Camera;
    /** `atan2` of the fingers, in radians. Left out, a twist does not roll. */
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
    /** Tilt's own direction while `turnAxis` is `all` (and the sign of `speed` while it is `tilt`). 1 or -1. */
    tiltSign: number;
    /** Roll's own direction. 1 or -1. */
    rollSign: number;
    readonly limits: Limits;
    /** What a pointer press leaves alone inside the view (see `ViewControllerOptions.ignore`). Can be changed at any time. */
    ignore: string;
    /** The point the buttons and keys zoom about (see `ViewControllerOptions.anchor`); `undefined` for the view's middle. Can be changed at any time. */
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
     * How a reader may zoom (see `ViewControllerOptions.zooming`). Can be changed at any time.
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
    /** The share of the view's size it may move at any zoom (see `ViewControllerOptions.freePan`); `undefined` for none. Can be changed at any time. */
    freePan: number | undefined;
    /** What zoom 1 means to the page (see `ViewControllerOptions.fitScale`). */
    readonly fitScale: number;
    /** The `state.zoom` the view opens at: 1 for "fit", else the starting scale divided by `fitScale`. The address leaves a zoom at this value out. */
    readonly startZoom: number;
    /** Tell the controller what zoom 1 means. If the reader has not zoomed since the start, the view moves to the starting zoom for the new scale. */
    setFitScale(scale: number): void;
    /** Start at "fit" or at a scale relative to natural size, and go there now. */
    setStartZoom(zoom: "fit" | number): void;
    set(next: Partial<ViewState>, final?: boolean, reason?: string): void;
    /** Turn by itself (never after `destroy`). With `seconds`, stop by itself (as `pause`) after that many seconds of turning; time spent suspended does not count. `toggle` and a bare `play()` turn without a limit. */
    play(seconds?: number): void;
    pause(): void;
    toggle(): void;
    /** Stop the frame loop while nothing can see the view (it is off screen, the tab is hidden): no frames are asked for and no "auto" change is sent. `state.turning` stays true. Counts, so suspends nest. */
    suspendTurn(): void;
    /** Undo one `suspendTurn`; the turn goes on from where it was when the last one is undone. */
    resumeTurn(): void;
    /** Hold the automatic turn still while a hand (a slider being dragged) has the angle; `releaseTurn` lets it carry on from where the hand left it. Counts, so holds nest. */
    holdTurn(): void;
    releaseTurn(): void;
    front(): void;
    fit(): void;
    /** Put the object back in the middle at Fit and the default angle (yaw and tilt 0). It moves there over a quarter of a second, and at once for `animate` false or for a reader who prefers reduced motion; any hand on the view stops the move where it is. Ends with a change `{ final: true, reason: "centre" }`. */
    centre(animate?: boolean): void;
    /** Zoom to `next` about the point `at` (client pixels); left out, about the `anchor`, else the view's middle. */
    zoomAt(next: number, at?: Point, final?: boolean): void;
    zoomBy(factor: number, at?: Point): void;
    /** Move the view by whole fractions of its size: `panBy(1, 0)` is a quarter of its width to the right. */
    panBy(stepsX: number, stepsY: number): void;
    /** Bind the pointer, pinch, wheel and key hands to `view`, and hold the automatic turn while `view` is off screen or the tab is hidden. Returns a function that unbinds them. */
    bind(view: HTMLElement): () => void;
    destroy(): void;
}
```

### ViewControllerOptions

*interface*

```ts
interface ViewControllerOptions {
    initial?: Partial<ViewState>;
    /** False for a flat view that cannot turn: a drag then always moves it and the angle and tilt never change. */
    turnable?: boolean;
    /** Degrees a second when it turns by itself (`TURN_SPEED`, 12, one turn in 30 seconds, by default). The sign is the active axis's direction. */
    speed?: number;
    /** Which axis turns by itself. `angle` (yaw) by default. */
    turnAxis?: TurnAxis;
    limits?: Partial<Limits>;
    /** The starting zoom: "fit" (the default) or a scale where 1 is the scene's natural size; it opens at that scale divided by `fitScale`. With `fitScale` left at 1 a number is a zoom as `ViewState.zoom` has it. `initial.zoom` is used only when this is left out. */
    zoom?: "fit" | number;
    /** The page's scale when the view is at Fit (`state.zoom` 1): what zoom 1 means. The scene is drawn at `state.zoom * fitScale`. 1 by default. */
    fitScale?: number;
    /** A CSS selector for what inside the view `bind` leaves alone: a press on a match is not captured, so its click goes through. An empty string leaves nothing alone. */
    ignore?: string;
    /** The point the zoom buttons and keys zoom about, in content coordinates: CSS pixels from the view's middle when it is at Fit (zoom 1, no pan). It moves with the picture, so the point stays where it is on screen while the view zooms. Left out, they zoom about the view's middle. */
    anchor?: Point;
    /** Which way Arrow Up tips the view: `"drag"` (the default, as a drag up) or `"wheel"` (the other way, as the wheel turned up tipped it before 0.13.0; the wheel moves now). */
    keyTilt?: KeyTilt;
    /** Keep the view upright while it turns by itself: Angle and Tilt turn about one axis at a time, Tilt swings back at least 10 degrees before a pole (80 degrees at the most, whatever `limits.tiltMax` is), All turns the angle only, and the roll changes only when Roll is the chosen axis. False (the default) lets Tilt roll over a pole when `limits.tiltMax` is 90 or more, and All tumble. */
    upright?: boolean;
    /** True to stop the automatic turn when the reader presses the view, uses the wheel on it or presses a key it handles. False (the default) lets it carry on. Buttons and sliders never stop it. */
    stopTurn?: boolean;
    /** A double press zooms to 2× about that point, and the next one back to 1×. False switches it off. True (the default) fires `kazoku-doublepress` first; a page that calls `preventDefault` does its own zoom. */
    doublePress?: boolean;
    /** A view that fills the screen. A plain wheel zooms about the pointer, and a finger drag turns and tips instead of scrolling the page. Ctrl, Alt and Shift with the wheel stay as they are. False (the default) leaves the plain wheel as a move. */
    immersive?: boolean;
    /** How a reader may zoom: `"always"` (the default), `"focus"` (the wheel only once the view has the focus), `"buttons"` (no wheel or pinch; the buttons and keys still zoom) or `"none"` (no zoom by hand at all). Turn, move and Fit are not affected. `set` and `zoomAt` called by the page still zoom. */
    zooming?: Zooming;
    /** Round the tilt of a drag to a multiple of this many degrees; 0 (the default) leaves it unrounded, 1 gives whole degrees. */
    tiltStep?: number;
    /** Exact grab: the on-screen radius, in CSS pixels at Fit, of the globe or turnable piece, or `"fit"` for half the smaller side of the view. A drag then turns it by the angle that keeps the touched point under the pointer (`degreesPerPixel`), and at a zoom the radius grows with it. 0 (the default) keeps the fixed angle across the view. */
    grabRadius?: number | "fit";
    /** The object's size at Fit in CSS pixels, when it is smaller than the view: a pan then keeps at least a quarter of it in view (see `clampPan`). Left out, the object is the picture, which covers the view. */
    objectSize?: Size;
    /** Let the view move at any zoom, zoomed out too, by up to this share of its size either way (0.5: the middle may go to the edge). For a 3D space whose zoom is far below 1. Left out, the view moves only once zoomed in, and only as far as `clampPan` allows. */
    freePan?: number;
    /** The view's size in CSS pixels, for holding the pan; `bind` gives it from the element when this is left out. */
    size?: () => Size | undefined;
    onChange?: (state: ViewState, info: ChangeInfo) => void;
    /** Animation frames; the browser's requestAnimationFrame by default. A test passes its own. */
    clock?: Clock;
    /**
     * A hand-held drift while the view is already moving. `off` (the default) draws the state as it is. With a drift, the state `onChange` gets is the picture to draw, drift and all; the angle is
     * `controller.state`, which a page that adds up the change between frames must read instead. The last frame of a move is drawn without it.
     */
    sway?: Sway;
    /** The time in ms, for the drift. A test passes its own; the browser's clock otherwise. */
    now?: () => number;
}
```

### ViewState

*interface*

```ts
interface ViewState extends Camera {
    /** The pose the page should draw. A tumble keeps this continuous when the slider numbers fold at a pole. */
    orientation: Quat;
    /** True while the view turns by itself. A control never changes this; only play, pause and a grab of the view's own do not either (see `holdTurn`). */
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
    /** Not shown any more: the bar has no "2×" button since the readout came, as it read like one. Kept so a page's own `words` still type-check. */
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
    /** The name of the turn speeds: they say how long one turn of the view takes, so they are not read as the speed of time. */
    speed: string;
    /** A turn's time on a button, `{n}` the number: "{n} s", "{n} min". */
    seconds: string;
    minutes: string;
    /** The same, read out: "One turn in {t}", with `{t}` "{n} seconds" or "{n} minutes". */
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
    /** How the wheel, a pinch and Space move the view. Read out, not shown. */
    gestures: string;
}
```

### Zooming

*type*. How a reader may zoom the view, the `zooming` attribute. `always` is the default: the wheel with Ctrl, Command or Alt, a pinch, a double press, the buttons and the keys. `focus` keeps the wheel for the page until the view has the focus

```ts
type Zooming = "always" | "focus" | "buttons" | "none";
```

### ZoomMark

*interface*. A mark of the slider: its zoom, where it sits from 0 (the least zoom) to 1 (the most), and whether it is an end.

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

*class*. Attributes: `for` (the id of the view to bind), `lang` (en or ja; else the page's), `yaw`, `tilt` (the starting view), `zoom` (`fit`, the default, or a scale where 1

```ts
class ViewControlsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The controller behind the element: the same methods and state a page that wants no element would use. */
    get controller(): ViewController;
    /** The view now (a copy). */
    get state(): ViewState;
    get view(): HTMLElement | undefined;
    /** The element the hands bind to, in place of `for`. */
    set view(element: HTMLElement | undefined);
    /** Your own labels over the language's, for example `{ front: "Home" }`. */
    set words(words: Partial<ViewWords>);
    /** Turn by itself. With `seconds`, stop after that many seconds of turning; else the `autoplay-for` attribute's, if there is one. */
    play(seconds?: number): void;
    pause(): void;
    front(): void;
    /** Put the object back in the middle at Fit and the default angle, with a brief move (at once for a reader who prefers reduced motion, or with `false`). */
    centre(animate?: boolean): void;
    fit(): void;
    set(next: Partial<ViewState>): void;
    /** The share of the view's size it may move at any zoom, zoomed out too (see the `free-pan` attribute); `undefined` for none. */
    get freePan(): number | undefined;
    set freePan(share: number | undefined | null);
    /** The point the zoom buttons and keys zoom about: `{ x, y }` in CSS pixels from the view's middle when it is at Fit, moving with the picture. `undefined` zooms about the view's middle. The `anchor` attribute (`"x,y"`) sets the same. */
    get anchor(): Point | undefined;
    set anchor(point: Point | undefined | null);
    /** What zoom 1 means to the page: the scene is drawn at `state.zoom * fitScale`. */
    get fitScale(): number;
    setFitScale(scale: number): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### ViewChangeDetail

*interface*. What the `kazoku-viewchange` event carries in `detail`.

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

*function*. Writes the choice on the target (`data-theme="light"`, `"dark"`, or no attribute for auto).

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

*function*. The choices a switch offers, from `modes="light dark"`: the known ones, once each, in the order light, dark, auto. Nothing usable gives all three.

```ts
function parseModes(value: string | null | undefined): Theme[];
```

### parseTheme

*constant*

```ts
const parseTheme: (value: unknown) => Theme | undefined;
```

### readTheme

*function*. The remembered choice: the address first, then the store. `undefined` when neither holds a valid one.

```ts
function readTheme(from: RememberedTheme): Theme | undefined;
```

### resolveTheme

*constant*. The colours a choice gives: light and dark are themselves, auto is the device's.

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

*constant*. The attribute the choice is written to on the target. `auto` removes it, so the page's own `prefers-color-scheme` rules decide.

```ts
const THEME_ATTRIBUTE = "data-theme";
```

### THEME_STORAGE_KEY

*constant*. The localStorage key, with a bare `storage`.

```ts
const THEME_STORAGE_KEY = "kazoku-theme";
```

### themeOf

*constant*. The theme of a target now: `light` or `dark` if set, otherwise `auto`.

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

*interface*. Where a remembered choice may be read from. A page that keeps nothing passes neither.

```ts
interface RememberedTheme {
    /** An address' search string such as `?theme=dark`, read with `addressKey`. */
    search?: string;
    addressKey?: string;
    /** A localStorage-like object and the key in it. A store that throws is the same as an empty one. */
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

*class*. Attributes: `value` (`light`, `dark` or `auto`; the choice), `target` (a CSS selector for the element that gets `data-theme`; the page's <html> by default),

```ts
class ThemeSwitchElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The choice now: `light`, `dark` or `auto`. Setting it applies it (event reason `set`). */
    get value(): Theme;
    set value(next: string);
    /** The colours showing now: `light` or `dark`. */
    get scheme(): Scheme;
    /** The element the choice is written on. */
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Your own labels over the language's, for example `{ auto: "System" }`. */
    set words(words: Partial<ThemeWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### ThemeChangeDetail

*interface*. What the `kazoku-themechange` event carries in `detail`.

```ts
interface ThemeChangeDetail {
    /** What the reader chose: `light`, `dark` or `auto`. */
    choice: Theme;
    /** The colours now showing: `light` or `dark`. Auto is the device's. */
    scheme: Scheme;
    /** `init`, `user` (a button), `set` (the `value` property or attribute), `system` (the device changed under Auto) or `external` (something else wrote the target's `data-theme`). */
    reason: "init" | "user" | "set" | "system" | "external";
    /** The element the choice is written on. */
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

*function*. `resources` names the resources menu and `menu` the page's one Menu. Anything else, including a missing value, names Settings.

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

*type*. Which menu the button names. Anything else is Settings.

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
    close: string;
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

*class*. Parts: `opener` (the button) and `panel`. An `aria-current` on the element (the page being read is one of its links) is given to the button.

```ts
class MenuElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the panel is open. Setting it opens or closes without a pointer. */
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

*interface*. What the `kazoku-menutoggle` event carries in `detail`.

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

*constant*. The codes when a page gives none.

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

*function*. A language's own name: yours (`names`), the family's table, `Intl.DisplayNames` in that language, else the code.

```ts
function languageName(code: string, names?: Readonly<Record<string, string>>): string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### matchLanguage

*function*. The entry of `list` that a language tag means: the tag itself, else its main language ("ja-JP" is "ja"). `undefined` if the list has neither.

```ts
function matchLanguage(tag: string | null | undefined, list: readonly string[]): string | undefined;
```

### normaliseCode

*function*. A code as the page may write it ("EN", "ja_JP", " fr ") in the form this part compares: lower case, dashes. `undefined` if it is not a language code.

```ts
function normaliseCode(value: string | null | undefined): string | undefined;
```

### OWN_NAMES

*constant*. Each language's own name, for the codes the family uses. Any other code gets its name from `Intl.DisplayNames`, else the code itself.

```ts
const OWN_NAMES: Readonly<Record<string, string>>;
```

### parseLanguages

*function*. The codes of `languages="en ja fr"`: valid ones, once each, in the order given. Nothing usable gives `en` and `ja`.

```ts
function parseLanguages(value: string | null | undefined): string[];
```

### startingLanguage

*function*. The language to start in: the address, the store, `value`, the reader's languages, what the page holds now, then the first of the list.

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

*interface*. What may say which language to start in, strongest first. Each is a language tag or `undefined`.

```ts
interface StartingLanguage {
    list: readonly string[];
    /** The address' search string such as `?lang=ja`, read with `addressKey`. */
    search?: string;
    addressKey?: string;
    /** A localStorage-like object and the key in it. A store that throws is the same as an empty one. */
    storage?: Pick<Storage, "getItem">;
    storageKey?: string;
    /** The page's own start (the `value` attribute). */
    value?: string | null;
    /** The reader's languages, most wanted first (`navigator.languages`). */
    preferred?: readonly string[];
    /** What the target holds now. */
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

*class*. Attributes: `languages` (the codes, `en ja` by default), `value` (the language to start in), `target` (a CSS selector for the element that gets `lang`; the page's <html>

```ts
class LanguagePickerElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The language now chosen. Setting it applies it (event reason `set`); a code that is not in `languages` is ignored. */
    get value(): string;
    set value(code: string);
    /** The codes the picker offers. */
    get languages(): readonly string[];
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Your own names over the family's, for example `{ fr: "Français (Canada)" }`. */
    set names(names: Record<string, string>);
    /** Your own words over the language's, for example `{ group: "Choose a language" }`. */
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

*interface*. What the `kazoku-languagechange` event carries in `detail`.

```ts
interface LanguageChangeDetail {
    /** The language now chosen: one of the codes the page gave, lower case ("en", "ja"). */
    lang: string;
    /** The one before; `undefined` at `init`. */
    previous: string | undefined;
    /** `init` (once, a moment after it connects), `user` (a button), `set` (the `value` property or attribute) or `external` (something else wrote the target's `lang`). */
    reason: "init" | "user" | "set" | "external";
    /** The element the choice is written on. */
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

*function*. `id` at the end, once. An id already chosen is left where it is.

```ts
function addId(ids: readonly string[], id: string): string[];
```

### EVENT

*constant*. Fired on the element when the chosen ids change. `detail` is `{ ids, reason }`.

```ts
const EVENT = "kazoku-collectionchange";
```

### indexItems

*function*. One folded line per item, built once when the list is handed over, so each keystroke does not rebuild it.

```ts
function indexItems(items: readonly CollectionItem[]): IndexedItem[];
```

### languageOf

*constant*. Japanese for a `lang` that starts with ja, French for one that starts with fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### moveId

*function*. `id` moved by one place. A missing id, or a move past either end, leaves the list as it was.

```ts
function moveId(ids: readonly string[], id: string, by: number): string[];
```

### removeId

*function*. `id` taken out. An unknown id leaves the list as it was.

```ts
function removeId(ids: readonly string[], id: string): string[];
```

### searchItems

*function*. The first `limit` items whose folded line holds every word of `query`.

```ts
function searchItems(index: readonly IndexedItem[], query?: string, limit?: number): CollectionItem[];
```

### SUGGEST_LIMIT

*constant*. How many suggestions a query shows, unless a caller asks for another number.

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
    /** What kind of thing this is. The page decides the words (`body`, `place`). */
    kind: string;
    /** Stable id. The chosen list stores these, in order. */
    id: string;
    /** The name a reader sees. The page passes it in the reader's language. */
    name: string;
    /** A group the name can be searched with. Left out, the item has none. */
    group?: string;
    /** Extra words the search should find, besides the name, the kind and the id. */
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

*class*. No attributes decide the items: a page sets `items` and reads `value` (the chosen ids, in order).

```ts
class CollectionPickerElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    get items(): readonly CollectionItem[];
    set items(items: readonly CollectionItem[]);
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

*interface*. What `kazoku-collectionchange` carries in `detail`.

```ts
interface CollectionDetail {
    /** The chosen ids, in the reader's order. */
    ids: string[];
    /** `user` is a press or a key. `set` is the `value` property. */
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

*function*. How many of a row's actions to draw on its line. `room` is the width the actions may use (the row's width less the name's smallest share), `widths` is each action's own width,

```ts
function actionsFit(room: number, widths: readonly number[], moreWidth: number, gap: number): number;
```

### actionsOf

*function*. A row's actions: its own, at most three, or the one default `open`.

```ts
function actionsOf(row: SearchRow, openLabel?: string): SearchAction[];
```

### announcement

*function*. The sentence said politely when an answer arrives: how many results, then each kind and its count. Nothing matched gives the empty word.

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

*function*. The preview loader. A row that carries its preview (an object) shows it at once. A row that carries a function, or the page's `fallback`, is asked after the quiet time and only if it is still the highlighted row; the request has its own `AbortController`

```ts
function createPreviewLoader(options: PreviewLoaderOptions): PreviewLoader;
```

### createSearchRunner

*function*. The stale guard. Each call to the source gets its own `AbortController`; a new request aborts the one before it, and an answer that arrives after a newer call has started is

```ts
function createSearchRunner(options: SearchRunnerOptions): SearchRunner;
```

### EVENT

*constant*. Fired on the element when the reader picks a result's action. `detail` is `{ id, group, action, pressed? }`.

```ts
const EVENT = "kazoku-search-pick";
```

### highlight

*function*. `text` cut into pieces, the part `query` matched marked. The whole query is looked for first; when it is not there, each word of it is. Case, accents, width and kana

```ts
function highlight(text: string, query: string): Segment[];
```

### iconPaths

*function*. The path data to draw for an action's `icon`, or `undefined` when it has none (the action is then a text button). A built-in name gives its paths; an unknown name, or a page's own

```ts
function iconPaths(icon: SearchIcon | undefined): readonly string[] | undefined;
```

### isActionEnabled

*constant*. Whether an action can be done: every action can, unless the page set `disabled`.

```ts
const isActionEnabled: (action: SearchAction) => boolean;
```

### isSafeColor

*constant*. Whether a string is a colour that this box accepts: a hex colour, a colour name, or `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()` or `oklch()` with plain numbers. A `var()`, a `url()` and any string with a semicolon or a brace are rejected.

```ts
const isSafeColor: (color: string) => boolean;
```

### isSafeImageUrl

*function*. Whether an address is one this box will load as a row's or a preview's picture: a relative address, `https:`, `http:`, or a `data:` PNG, JPEG, WebP, GIF or AVIF. Never `javascript:`, never another scheme, and not longer than 2000 characters.

```ts
function isSafeImageUrl(src: string): boolean;
```

### isSafePath

*constant*. Whether a string is path data this box will draw: only the path commands, numbers, signs, commas and spaces, and not longer than `MAX_ICON_PATH`.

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

*function*. What to draw for an answer. Not narrowed: each group with rows gets a header, its first `perGroup` rows, and `See all` when it has more results than it draws. Narrowed to

```ts
function planLines(groups: readonly SearchGroup[], narrowed: string, perGroup: number, windowSize: number, drawn?: number): PlanLine[];
```

### PREVIEW_ACTION_ID

*constant*. The id of the action the box adds to a row on a narrow screen, which opens the preview; it is never reported by `kazoku-search-pick`.

```ts
const PREVIEW_ACTION_ID = "kazoku-preview";
```

### previewView

*function*. A row's preview as the pane draws it. The title and the kind come from the row and its group unless the preview has its own, and the row's icon is checked here. `preview` may be `undefined` or any value a page's code

```ts
function previewView(row: SearchRow, groupLabel: string, preview: SearchPreview | undefined): PreviewView;
```

### rank

*function*. How well `query` matches a name or any of its aliases: `RANK.exact` (4) for the whole name, then `RANK.prefix` (3), `RANK.wordStart` (2) for the start of a later word,

```ts
function rank(query: string, name: string, aliases?: readonly string[]): Rank;
```

### RANK

*constant*. The tiers `rank` returns, best first. A larger number is a better match.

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

*constant*. The names of the built-in icons a result row can wear in the list: `disc` and `star` and `dot` and `square` are filled, `ring` is an outline.

```ts
const ROW_ICON_NAMES: readonly ["disc", "ring", "star", "dot", "square"];
```

### rowIconSpec

*function*. What to draw for a row's `icon`, or `undefined` when it has none or is nothing to draw. A built-in name draws its shape (an unknown name is the dot); path data is checked as an action's icon is;

```ts
function rowIconSpec(icon: RowIcon | undefined | null): RowIconSpec | undefined;
```

### sanitizePreview

*function*. What a page's preview comes to once checked, or `undefined` when it is not an object. Texts are trimmed and cut (`MAX_TITLE`, `MAX_KIND`, `MAX_FACT_LABEL`, `MAX_FACT_VALUE`, `MAX_PICTURE_ALT`); `facts` that is not an array is dropped, and a fact that is not

```ts
function sanitizePreview(preview: unknown): SearchPreview | undefined;
```

### SEARCH_ICON_NAMES

*constant*. The names of the built-in action icons. `eye` and `arrow` are other names for `show` and `go`; `info` is the one the box draws for the preview on a narrow screen.

```ts
const SEARCH_ICON_NAMES: readonly ["star", "show", "go", "dot", "eye", "arrow", "info"];
```

### SEARCH_ICONS

*constant*. The paths of each built-in icon, on the 24 grid.

```ts
const SEARCH_ICONS: Readonly<Record<"star" | "show" | "go" | "dot" | "info", readonly string[]>>;
```

### stepIndex

*function*. The next place in a list of `count` rows: past either end it is `-1` (the box itself), and a move from the box goes to the first row (down) or the last (up).

```ts
function stepIndex(current: number, count: number, step: 1 | -1): number;
```

### TAG

*constant*. The element's tag name.

```ts
const TAG = "kazoku-search-box";
```

### toggleAnnouncement

*function*. The sentence said politely when a toggle action changes: the action, the row, then the new state (`Favourite Mars, on`).

```ts
function toggleAnnouncement(words: SearchBoxWords, actionLabel: string, rowLabel: string, pressed: boolean): string;
```

### WORDS

*constant*

```ts
const WORDS: Record<Language, SearchBoxWords>;
```

### wordsFor

*constant*. The words for a language, with any key a page wants said another way replaced.

```ts
const wordsFor: (language: Language, overrides?: Partial<SearchBoxWords>) => SearchBoxWords;
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### PlanLine

*type*. One line of the plan the box draws.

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

*interface*. What the box tells a preview function with each call.

```ts
interface PreviewContext {
    /** Aborted when another row is highlighted before this one is ready. A function that can stop its request does; one that cannot is not harmed, because its late answer is dropped. */
    signal: AbortSignal;
    /** The id of the row's group. */
    group: string;
}
```

### PreviewLoader

*interface*. What `createPreviewLoader` returns.

```ts
interface PreviewLoader {
    /** The reader's highlight is on this row. Shows its preview at once when the row carries it or the cache has it, otherwise asks for it after the quiet time. The same row again changes nothing. */
    highlight(key: string, row: SearchRow, group: string): void;
    /** Drop the waiting request and abort the one in flight; neither shows. The cache stays. */
    cancel(): void;
    /** Cancel, and forget every kept preview (the page's data or language changed). */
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
    /** Quiet time after a row is highlighted before its preview is asked for, in ms. Moving through rows with the arrows asks for none of the rows passed. */
    debounceMs: number;
    /** How long a request may take before `onStale` is called, in ms, so the pane can show that what it has is the last row's. */
    staleMs: number;
    /** The most previews kept (the oldest used goes first). */
    cacheSize: number;
    /** Called with the preview to draw: from the cache, from the row, or from the function. `preview` is `undefined` when nothing more is known or the request failed (`failed`). Never called with an older row's answer. */
    onShow: (target: PreviewTarget, preview: SearchPreview | undefined, failed: boolean) => void;
    /** Called when a request is made, so the pane can say it is waiting. */
    onWait?: (target: PreviewTarget) => void;
    /** Called when the request is still unanswered after `staleMs`. */
    onStale?: (target: PreviewTarget) => void;
    /** Left out, `setTimeout` and `clearTimeout`. */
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

*interface*. A preview as the pane draws it: every part checked, with the row's own name, kind and icon where the preview leaves them out.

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

*interface*. A row icon that is a small picture: an address the page serves.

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

*interface*. What a row can do. A row carries up to three.

```ts
interface SearchAction {
    /** What `kazoku-search-pick` reports in `detail.action`. */
    id: string;
    /** The word for the action: its tooltip, and for a screen reader the word and the row (`Favourite Mars`). Drawn as text on the button when the action has no `icon`. */
    label: string;
    /** What the button wears: a built-in name (`star`, `show`, `go`, `dot`) or the page's own path data (`{ path: "M4 12h16" }`, on a 24 by 24 grid). Left out, the action is a small text button. */
    icon?: SearchIcon;
    /** Set (true or false) to make this a toggle: the button is pressed or not, and the pick reports the new state. Left out, it is a plain button. */
    pressed?: boolean;
    /** Set to true when the action cannot be done now (a kind with nothing to do yet). It is drawn dimmed and marked `aria-disabled`; Enter, a press and a press on the row's text (for the first action) do nothing and report nothing. The arrows still reach it, so a reader hears why. */
    disabled?: boolean;
    /** Why the action is disabled, or what it does. Shown as the button's tooltip and given to a screen reader as its description. */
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
    /** The chip that clears the narrowing. */
    all: string;
    /** The row that narrows to one group. `{n}` is the group's total. */
    seeAll: string;
    /** The row that draws the next window of a narrowed group. */
    showMore: string;
    /** The count line under a narrowed list that has more rows than are drawn. `{n}` is the rows drawn, `{total}` the group's total. */
    showing: string;
    /** What the popup says when nothing matches. */
    empty: string;
    /** What the popup says while an answer is on its way. */
    searching: string;
    /** What the popup says when the page's source fails. */
    failed: string;
    /** The name of the popup of results. */
    results: string;
    /** One result, as a phrase. `{n}` is the number. */
    countOne: string;
    /** Several results, as a phrase. `{n}` is the number. */
    countMany: string;
    /** Said once an answer arrives: how many in all, then the kinds. `{count}` is the phrase for the total, `{kinds}` the list. */
    announce: string;
    /** One kind and its count inside the announcement. `{label}` is the kind's name, `{n}` its total. */
    kindCount: string;
    /** What separates the kinds in the announcement, and a kind from its count once narrowed. */
    join: string;
    /** What a row without actions of its own does, as an action id's label. */
    open: string;
    /** The name of the button that holds the actions that do not fit on a narrow row. */
    more: string;
    /** A toggle action's new state when it is on, said after the row (`Favourite Mars, on`). */
    on: string;
    /** A toggle action's new state when it is off. */
    off: string;
    /** The name of the preview pane (a region), and what is said when its sheet opens on a narrow screen. */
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

*interface*. What the box tells a source with each call.

```ts
interface SearchContext {
    /** Aborted when a newer call replaces this one. A source that can stop its request does; one that cannot is not harmed, because its late answer is dropped. */
    signal: AbortSignal;
    /** The id of the group the reader narrowed to (a chip, or See all), or "" for every group. */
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
    /** Stable id: `stars`, `planets`. Reported by the pick, and passed back to the source as `group` when the reader narrows to it. */
    id: string;
    /** The kind's name, in the reader's language. */
    label: string;
    /** How many results the kind has in all, which may be more than `rows` holds. */
    total: number;
    /** The rows to draw. The box draws a few of them (`per-group`), or a window of them once narrowed. */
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

*interface*. A page's own icon: SVG path data (`d`) on a 24 by 24 grid, one string or several. Stroked, so draw it as lines; a toggle that is on fills it.

```ts
interface SearchIconPath {
    path: string | readonly string[];
}
```

### SearchPickDetail

*interface*. What `kazoku-search-pick` carries in `detail`.

```ts
interface SearchPickDetail {
    /** The row's id. */
    id: string;
    /** The id of the group the row is in. */
    group: string;
    /** The action's id. */
    action: string;
    /** For a toggle action: the state it is in now. Left out for a plain button. */
    pressed?: boolean;
}
```

### SearchPreview

*interface*. What the preview pane shows for one row. Everything is optional: a preview with nothing in it shows the row's name, icon and kind.

```ts
interface SearchPreview {
    /** The name, when it should differ from the row's `label` (a longer form). */
    title?: string;
    /** The kind, in the reader's language. Left out, the group's label. */
    kind?: string;
    /** A few facts as label and value, at most `MAX_FACTS` (8). Values are text, never markup. */
    facts?: readonly SearchFact[];
    /** A picture's address, loaded only once this preview is shown (lazily), in a box of fixed size so nothing around it moves. Must pass `isSafeImageUrl`. */
    picture?: string;
    /** What the picture shows, for a screen reader. Left out, the picture is decorative. */
    pictureAlt?: string;
    /** A node the page makes (a canvas, a drawing), drawn in the picture's box instead of `picture`. It is kept and reused when the row is highlighted again. */
    element?: Node;
}
```

### SearchPreviewSource

*type*. The page's preview function: the row, and the group and signal, to a preview or a promise of one. `undefined` means nothing more is known about the row.

```ts
type SearchPreviewSource = (row: SearchRow, context: PreviewContext) => Promise<SearchPreview | undefined> | SearchPreview | undefined;
```

### SearchRow

*interface*. One result.

```ts
interface SearchRow {
    /** Stable id, reported by the pick. */
    id: string;
    /** The name a reader sees, in their language. The part the query matched is marked. */
    label: string;
    /** A second line (a kind, a place, a figure). Not matched, not marked. */
    detail?: string;
    /** A small picture before the name, drawn 20 px square: a built-in shape (`disc`, `ring`, `star`, `dot`, `square`) with an optional colour, path data, a few characters (a flag), or a picture's address. Rows without one keep the space so the names line up. */
    icon?: RowIcon;
    /** What the preview pane shows for this row: the preview itself, or a function that makes it when the row is highlighted. Left out, the box's `loadPreview` is used, and when that is not set the pane shows the row's name, its icon and its kind only. Nothing is asked for a row that is not highlighted. */
    preview?: SearchPreview | SearchPreviewSource;
    /** Up to three actions. The first is the default: Enter, and a press on the row's text, fire it. Left out, the row has one, `open`. */
    actions?: readonly SearchAction[];
}
```

### SearchRunner

*interface*. What `createSearchRunner` returns.

```ts
interface SearchRunner {
    /** Ask for `query` after the quiet time, replacing a request that is still waiting. `immediate` skips the wait. */
    request(query: string, group?: string, immediate?: boolean): void;
    /** Drop the waiting request and abort the one in flight. Neither answers. */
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
    /** Quiet time after the last keystroke before the source is asked, in ms. 0 asks at once. */
    debounceMs: number;
    /** Called when a call to the source starts. */
    onStart?: (query: string, group: string) => void;
    /** Called with the answer to the newest call, and never with an older one. */
    onAnswer: (groups: readonly SearchGroup[], query: string, group: string) => void;
    /** Called when the newest call failed. An aborted or replaced call is not a failure. */
    onFail?: (error: unknown, query: string, group: string) => void;
    /** Called when the newest call has ended, answered or failed. */
    onIdle?: () => void;
    /** Left out, `setTimeout` and `clearTimeout`. */
    timers?: SearchTimers;
}
```

### SearchSource

*type*. The page's search. It returns groups, or a promise of them. When `group` is set it should give that group all the rows it can (the box draws them in windows) and may send

```ts
type SearchSource = (query: string, context: SearchContext) => Promise<readonly SearchGroup[]> | readonly SearchGroup[];
```

### SearchTimers

*interface*. A timer the runner can be given, for a test that turns time by hand.

```ts
interface SearchTimers {
    set(run: () => void, ms: number): unknown;
    clear(handle: unknown): void;
}
```

### Segment

*interface*. A piece of a text: `match` is true for the part the query found.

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

*class*. A search box that answers in groups. The page sets `source` (an async function `(query, { signal, group }) => groups`), and hears `kazoku-search-pick` with `{ id, group, action }`.

```ts
class SearchBoxElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The page's search: `(query, { signal, group }) => groups`. The box calls it, and only it. */
    get source(): SearchSource | undefined;
    set source(source: SearchSource | undefined);
    /**
     * The page's function for a row's preview, used for the rows that carry no `preview` of their own: `(row, { signal, group }) => preview`. It is called when a row is highlighted, after a short quiet time (`preview-delay`, 150 ms),
     * only if that row is still the highlighted one; moving on aborts the call, an answer that comes late is dropped, and an answer is kept by row and language, so the same row again asks for nothing.
     * Setting it forgets what was kept and ends a call that is out.
     *
     * @example
     * box.loadPreview = async (row, { signal, group }) => (await fetch(`/previews/${group}/${row.id}.json`, { signal })).json();
     */
    get loadPreview(): SearchPreviewSource | undefined;
    set loadPreview(load: SearchPreviewSource | undefined);
    /**
     * Forget every preview kept and end a call that is out, so the highlighted row is asked for again (the page's data changed).
     *
     * @example
     * box.clearPreviews();
     */
    clearPreviews(): void;
    /** The hint shown in the empty box. Left out or empty, the word for Search in the box's language. Reads as the text shown; setting it writes the `placeholder` attribute. */
    get placeholder(): string;
    set placeholder(text: string);
    /** What is in the box. Setting it asks the source, like typing. */
    get value(): string;
    set value(text: string);
    /** How many times the box has drawn its results. A test aid: one answer is one draw, and moving the active row is none. */
    get drawCount(): number;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string): void;
    /** Focus the box. */
    focus(options?: FocusOptions): void;
    /** Close the popup and keep the text. */
    close(): void;
    /** Empty the box, close the popup, and forget the narrowing. */
    clear(): void;
    /** Set a toggle action's state in the drawn rows without asking the source again. */
    setPressed(group: string, id: string, action: string, pressed: boolean): void;
}
```

### TAG

*constant*. The element's tag name.

```ts
const TAG = "kazoku-search-box";
```

### SearchPickDetail

*interface*. What `kazoku-search-pick` carries in `detail`.

```ts
interface SearchPickDetail {
    /** The row's id. */
    id: string;
    /** The id of the group the row is in. */
    group: string;
    /** The action's id. */
    action: string;
    /** For a toggle action: the state it is in now. Left out for a plain button. */
    pressed?: boolean;
}
```

## `@johnmorrisdotca/kazoku-ui/search-box/define`

1 value and 0 types.

```js
import { defineSearchBox } from '@johnmorrisdotca/kazoku-ui/search-box/define';
```

### defineSearchBox

*function*. Registers `<kazoku-search-box>` in `registry`, and does nothing when the tag is already taken. Returns whether it registered.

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

*function*. Keep matching queries in their existing order. An empty query matches every entry.

```ts
function filterSearches(items: readonly string[], text: string): string[];
```

### parseHistory

*function*. Read a stored JSON array, dropping invalid, empty and duplicate entries.

```ts
function parseHistory(value: string | null, max?: number): string[];
```

### parseMax

*function*. Read a positive integer limit, or use the default.

```ts
function parseMax(value: string | null): number;
```

### PICK_EVENT

*constant*

```ts
const PICK_EVENT = "kazoku-recentpick";
```

### rememberSearch

*function*. Move a query to the front, keeping the latest spelling and at most `max` entries.

```ts
function rememberSearch(items: readonly string[], text: string, max?: number): string[];
```

### removeSearch

*function*. Remove every spelling of a query with the same case- and width-insensitive key.

```ts
function removeSearch(items: readonly string[], text: string): string[];
```

### TAG

*constant*

```ts
const TAG = "kazoku-recent-searches";
```

### WORDS

*constant*. English, Japanese and French labels. The remove label surrounds the search text.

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

*class*. History for the search input named by `for`. Put the element directly under the input.

```ts
class RecentSearchesElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldValue: string | null, value: string | null): void;
    /** Save a query at the point the page searches for it. */
    remember(text: string): void;
    /** Remove a query from the history. With no argument, remove this element from the page. */
    remove(text?: string): void;
    /** Remove all queries, including any hidden by the current filter. */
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

*function*. Register the element if its tag is free.

```ts
function defineRecentSearches(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/time-scrubber`

36 values and 4 types.

```js
import { applyMove, clamp, clockText, coarserOf, DATE_KEY, DAY_MS, daysIn, dayStart, DEFAULT_FROM, DEFAULT_TO, EVENT, fieldText, fractionOf, hasTime, HOUR_MS, INSTANT_SCALES, isoDate, isoInstant, keyMove, languageOf, MINUTE_MS, momentAt, parseDate, parseInstant, partsOf, scaleOf, SCALES, SHORT_RANGE_MS, stepBy, TAG, ticksFor, utc, valueText, windowFor, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/time-scrubber';
```

### applyMove

*function*. Applies a key move to a moment and keeps it inside the range.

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

*constant*. The scale one step coarser: a month's Page Up moves a year. A year has none coarser, so it moves ten years.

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

*constant*. The UTC midnight that starts the day of a moment.

```ts
const dayStart: (ms: number) => number;
```

### DEFAULT_FROM

*constant*. The range when a page names none.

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

*function*. The reader's own way to write a date: `2026-11-17` in English and French, `2026`年`11`月`17`日`` in Japanese. With `timed`, the UTC time of day follows: `2026-11-17 09:30 UTC`, `2026`年`11`月`17`日` 9:30 UTC`.

```ts
function fieldText(ms: number, language: Language, timed?: boolean): string;
```

### fractionOf

*constant*. Where a moment sits on the track, 0 to 1.

```ts
const fractionOf: (ms: number, window: {
    start: number;
    end: number;
}) => number;
```

### hasTime

*constant*. Whether a `from`, `to` or `value` carries a time of day, which makes a range an instant range.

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

*function*. Arrow keys step one of the scale; Page Up and Page Down step one of the next coarser scale (ten years at the year scale); Home and End go to the ends of the range.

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

*function*. The moment a point on the track means, snapped to the scale: the year under the pointer (month and day kept, clamped), the month (day kept) or the day.

```ts
function momentAt(fraction: number, scale: Scale, current: number, from: number, to: number, instant?: boolean): number;
```

### parseDate

*function*. Reads a date a reader typed: `2026-11-17`, `2026/11/17`, `2026.11.17`, `2026`年`11`月`17`日``, `2026-11` (the 1st) or `2026` (January 1st). Full-width digits are fine.

```ts
function parseDate(text: string | null | undefined): number | null;
```

### parseInstant

*function*. Reads a date, or a date and a time of day, a reader typed or a page wrote: `2026-11-17`, `2026-11-17T09:30`, `2026-11-17 09:30:15`, `2026-11-17T09:30:15Z`, `2026-11-17T18:30+09:00`, `2026`年`11`月`17`日` 9:30`.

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

*constant*. The scale a `scale` value names, or `year` for anything else. The hour and the minute are scales only for an instant range.

```ts
const scaleOf: (value: string | null | undefined, instant?: boolean) => Scale;
```

### SCALES

*constant*. The scales, coarse to fine. The scale is how far one arrow key moves and how much of the track one drag covers.

```ts
const SCALES: readonly ["year", "month", "day"];
```

### SHORT_RANGE_MS

*constant*. An instant range shorter than this shows the time of day everywhere, and puts its ticks on hours or minutes.

```ts
const SHORT_RANGE_MS: number;
```

### stepBy

*function*. Moves a moment by `n` years, months, days, hours or minutes. A year or month that lands past the end of the month (31 March plus a month) keeps the month and takes its last day.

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

*function*. Midnight UTC of a year, month (1 to 12) and day, with a month or day that is too big clamped to the month's last day. Years 0 to 99 stay themselves.

```ts
function utc(year: number, month: number, day: number): number;
```

### valueText

*function*. What a screen reader says for the value: `2026` at the year scale, `November 2026` at the month scale, `17 November 2026` at the day (`2026`年`11`月`17`日`` in Japanese, `17 novembre 2026` in French). With `timed` (the hour and minute scales, or a short instant range) it is always the day and the time: `17 November 2026, 09:30 UTC`.

```ts
function valueText(ms: number, scale: Scale, language: Language, timed?: boolean): string;
```

### windowFor

*function*. The stretch of time the track shows: the whole range at the year scale, the current year at the month scale, the current month at the day scale.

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

*type*. What a key does to the date: a step of some unit, or a jump to the start or the end of the range. Null for a key the slider ignores.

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
    /** The name of the whole control, said by a screen reader. */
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
    /** What the field says when the text is not a date. */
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

*class*. Attributes: `from` and `to` (the range, `YYYY-MM-DD`; 1900-01-01 to 2100-12-31 by default), `value` (the day), `scale` (`year`, `month` or `day`),

```ts
class TimeScrubberElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The day, in milliseconds since 1970 (UTC). Setting it keeps it inside the range and reports `set`. */
    get value(): number;
    set value(next: number);
    /** `year`, `month` or `day`. */
    get scale(): Scale;
    set scale(next: Scale);
    /** Your own labels over the language's. */
    set words(words: Partial<ScrubberWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### TimeChangeDetail

*interface*. What the `kazoku-timechange` event carries in `detail`.

```ts
interface TimeChangeDetail {
    /** The moment, in milliseconds since 1970 (UTC midnight of the day, or the instant in an instant range). */
    value: number;
    /** The same day as `2026-11-17`. */
    date: string;
    /** The moment as ISO 8601 in UTC, `2026-11-17T09:30:00Z` (midnight of the day for a day-only range). */
    instant: string;
    scale: Scale;
    /** `init` (once, when it comes up), `user` (the slider, a key, a scale button or the field) or `set` (a property or attribute). */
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

*constant*. The address key the buttons keep their choice under, unless `address-key` (or the element's `name`) names another.

```ts
const CHOICE_ADDRESS_KEY = "choice";
```

### choiceFromSelect

*function*. Replaces a <select> with `<kazoku-choice-buttons>` and returns the element. Each `<option>` becomes a button (the text is the English label and `data-label-ja` the Japanese one); an option with

```ts
function choiceFromSelect(select: HTMLSelectElement, options?: ChoiceFromSelectOptions): HTMLElement;
```

### EVENT

*constant*. What the element's event is called, and its tag.

```ts
const EVENT = "kazoku-choicechange";
```

### labelOf

*constant*. What a button says in a language: the Japanese label for `ja` where there is one, else the English.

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

*function*. The value a key moves the choice to, as a group of radio buttons does: Arrow Right and Arrow Down the next, Arrow Left and Arrow Up the one before (both going round at the

```ts
function moveChoice(key: string, values: readonly string[], current: string): string | undefined;
```

### parseLayout

*constant*. `tiles` where the text says so, else `row`.

```ts
const parseLayout: (text: string | null | undefined) => Layout;
```

### parseOptions

*function*. The options in a list: each needs a value that is text and not empty, and a label (the value when there is none). A value that came before is skipped. Anything else in the list is ignored.

```ts
function parseOptions(list: readonly unknown[] | null | undefined): ChoiceOption[];
```

### pickValue

*constant*. The value an address or attribute says, if it is one of the options; `undefined` when it is not (or there is none).

```ts
const pickValue: (text: string | null | undefined, options: readonly ChoiceOption[]) => string | undefined;
```

### startValue

*constant*. The value the buttons start on: the one `text` names if it is an option, else the first option's. Empty text when there are no options.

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
    /** SVG markup by option value. The page owns the markup; see the guide. */
    icons?: Record<string, string>;
    /** `row` (the default) or `tiles`. */
    layout?: Layout;
    /** Keep the choice in the address: `true` for the select's `name` (or `choice`), or the key to use. */
    address?: boolean | string;
    /** The group's name. By default the select's `aria-label`, else the text of its <label>, else "Choice" or 選択. */
    label?: string;
    /** `en` or `ja` for these buttons; by default they follow the page. */
    lang?: string;
}
```

### ChoiceOption

*interface*. One button: what it stands for and what it says.

```ts
interface ChoiceOption {
    /** What the page hears and the address keeps. Never empty. */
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
    /** The name of the group of buttons, said by a screen reader and shown above them, when the page gives none. */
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

*class*. Attributes: `value` (the one that is on; the start, and it follows the reader's choice; the first option's if left out), `label` (the group's name, shown above the buttons and read by a screen

```ts
class ChoiceButtonsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The value of the button that is on. Setting it to a value that is not an option does nothing. */
    get value(): string;
    set value(next: string);
    /** The options, as `{ value, label, labelJa?, icon? }`. Setting a list replaces the child `<option>` elements; setting `null` brings them back. The choice stays if it is still an option, else it is the first. */
    get options(): readonly ChoiceOption[];
    set options(list: readonly ChoiceOption[] | null);
    /**
     * Pictures by value, as SVG markup: `{ "2d": "<svg viewBox=...>...</svg>" }`. The markup is parsed as an SVG fragment and its nodes are imported (never `innerHTML`); scripts, `foreignObject`, event
     * handlers and `javascript:` links are dropped. The page owns the markup: give only SVG it wrote itself. An `icon` on an option wins over this.
     */
    get icons(): Readonly<Record<string, string>>;
    set icons(icons: Record<string, string> | null);
    /** Your own label over the language's, for example `{ group: "View" }`. */
    set words(words: Partial<ChoiceWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### EVENT

*constant*. What the element's event is called, and its tag.

```ts
const EVENT = "kazoku-choicechange";
```

### TAG

*constant*

```ts
const TAG = "kazoku-choice-buttons";
```

### ChoiceChangeDetail

*interface*. What the `kazoku-choicechange` event carries in `detail`.

```ts
interface ChoiceChangeDetail {
    /** The value now: one of the options'. */
    value: string;
    /** `init` (once, when it comes up), `user` (a button or a key) or `set` (the `value` property or attribute, or options that no longer hold the choice). */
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

*function*. A store on its own: one per call. Elements use `favouritesFor`, which shares one for each key.

```ts
function createFavourites(options?: FavouritesOptions): FavouritesStore;
```

### DEFAULT_STORE_KEY

*constant*

```ts
const DEFAULT_STORE_KEY = "kazoku-favourites";
```

### EVENT

*constant*. Sent by the button and the panel, bubbling and composed, after a favourite is saved, removed or given a note: `detail` is `{ id, saved, reason }`.

```ts
const EVENT = "kazoku-favouritechange";
```

### favouriteId

*constant*. The id of a favourite: the package, the kind and a key, joined by colons (`favouriteId("hoshi", "star", "HR2491")` is `hoshi:star:HR2491`).

```ts
const favouriteId: (pkg: string, kind: string, key: string | number) => string;
```

### favouritesFor

*function*. The one store for a key, shared by every button and panel of the page; another tab's change reaches it too.

```ts
function favouritesFor(key?: string): FavouritesStore;
```

### FILE_VERSION

*constant*

```ts
const FILE_VERSION = 1;
```

### filterFavourites

*function*. The ones whose title (either language), kind or note holds the words typed, every word. An empty query keeps all.

```ts
function filterFavourites(items: readonly Favourite[], query: string): Favourite[];
```

### groupByKind

*function*. The ones in groups by kind, in the order the kinds first appear.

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

*function*. Two lists in one: by id, the one changed later wins (the local one when the times are equal), so a removal made later than a save stays removed.

```ts
function mergeFavourites(local: readonly Favourite[], remote: readonly Favourite[]): Favourite[];
```

### parseFavourites

*function*. The list in stored or exported JSON (`{ version, items }`, or a bare array), without what is invalid or repeated. A later copy of an id replaces an earlier one. Anything unreadable is an empty list.

```ts
function parseFavourites(json: string | null | undefined, now?: string): Favourite[];
```

### readFavourite

*function*. One entry read from stored or imported data, or `undefined` when it has no id or no title. Nothing is trusted: every field is a string or taken as empty.

```ts
function readFavourite(value: unknown, now: string): Favourite | undefined;
```

### safeLink

*function*. A link that is safe to put on a page: http, https or a relative address; anything else is empty.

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

*constant*. The title to show in a language: the Japanese one when asked for and there is one.

```ts
const titleIn: (one: Pick<Favourite, "title" | "titleJa">, language: Language) => string;
```

### visibleFavourites

*constant*. The ones to show: not removed, newest saved first.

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

*interface*. One saved thing. `id` is namespaced by package, `wakusei:body:mars`. A removed one stays in the list with `removed` set, so a sync can tell "removed here" from "never had it".

```ts
interface Favourite {
    id: string;
    /** The group it is listed under: `body`, `star`, `place`. */
    kind: string;
    title: string;
    titleJa: string;
    /** Where it opens: a link back to the right view of the demo. */
    href: string;
    note: string;
    /** When it was saved, an ISO time. */
    added: string;
    /** The last change to it, an ISO time; a sync keeps the later of two. */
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

*interface*. What a page gives to save one. `added`, `updated` and `note` are the store's.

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
    /** The localStorage key. `kazoku-favourites` by default; a package may keep its own list. */
    key?: string;
    /** Where the browser's copy lives; `localStorage` by default. A page that cannot keep it still works for the visit. */
    storage?: Pick<Storage, "getItem" | "setItem"> | undefined;
    now?: () => string;
}
```

### FavouritesStore

*interface*

```ts
interface FavouritesStore {
    readonly key: string;
    /** What to show: not removed, newest first. */
    list(): Favourite[];
    /** Everything held, removed ones too, which is what a sync sends. */
    all(): Favourite[];
    has(id: string): boolean;
    get(id: string): Favourite | undefined;
    add(input: FavouriteInput): Favourite;
    remove(id: string): void;
    /** Add it, or remove it when it is there. Returns whether it is a favourite now. */
    toggle(input: FavouriteInput): boolean;
    setNote(id: string, note: string): void;
    clear(): void;
    /** The list as JSON: `{ version: 1, items }`, without removed ones. */
    exportJson(): string;
    /** Take a list from JSON. `merge` (the default) keeps what is held and takes what is newer; `replace` is the file alone. Returns how many favourites the file had; 0 for text that is not a favourites file. */
    importJson(json: string, mode?: "merge" | "replace"): number;
    filter(query: string): Favourite[];
    subscribe(listener: (change: FavouriteChange) => void): () => void;
    /** Read the browser's copy again (another tab changed it). */
    reload(): void;
    setSync(adapter: SyncAdapter | undefined): void;
    /** Pull, merge by the later change, keep the result here and push it. Resolves to how many favourites there are then. Rejects with the adapter's own error, and keeps the list as it was. */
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
    /** The button's name for a favourite called `title`, saved or not. */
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

*interface*. How a page saves the list to an account. `pull` returns what the account holds, `push` gets the merged list (removed ones included). The store calls them only from `sync()`.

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

*constant*. Sent by the button and the panel, bubbling and composed, after a favourite is saved, removed or given a note: `detail` is `{ id, saved, reason }`.

```ts
const EVENT = "kazoku-favouritechange";
```

### FavouriteButtonElement

*class*. The heart button for one thing: pressed when it is a favourite. Set `favourite-id`, `title` and, for the link back, `href` (the page's own address when left out).

```ts
class FavouriteButtonElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** Whether it is a favourite now. */
    get saved(): boolean;
    /** Save it, or take it out. Returns whether it is a favourite now. */
    toggle(): boolean;
}
```

### FavouritesElement

*class*. The "My favourites" panel: what the store holds, grouped by kind, with a search, a note and a remove for each, and Export, Import and Remove all.

```ts
class FavouritesElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** What to call each kind in a heading: `{ body: { en: "Planets and moons", ja: "惑星と衛星" } }`. A kind with no entry is shown as it is written. */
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
    /** Whether it is a favourite now. */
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

*interface*. A piece of the written text with its reading, or null when the split is unknown.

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
    /** Optional split of the text into pieces with readings. */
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

*function*. Registers the ruby element. Returns false when the tag is already taken.

```ts
function defineRuby(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/filter-bar`

14 values and 5 types.

```js
import { chipLabel, chipText, cleanValue, countActive, EVENT, groupLabel, languageOf, optionLabel, readAddress, TAG, toggleValue, WORDS, wordsFor, writeAddress } from '@johnmorrisdotca/kazoku-ui/filter-bar';
```

### chipLabel

*constant*. The name on the group's chip in the reader's language: its short one where it has one, else the group's name.

```ts
const chipLabel: (group: FilterGroup, language: Language) => string;
```

### chipText

*function*. What a chip says of its choice: the one chosen, `words.chosen` with the count for several, or `any`.

```ts
function chipText(group: FilterGroup, chosen: readonly string[], language: Language, words: {
    any: string;
    chosen: string;
}): string;
```

### cleanValue

*function*. The value with every group present, without unknown groups and values, and with at most one value in a group that is not `multiple`. Always a new object.

```ts
function cleanValue(groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>> | null | undefined): FilterValue;
```

### countActive

*constant*. How many groups have a choice: the number on the phone's button.

```ts
const countActive: (groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>) => number;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-filterchange";
```

### groupLabel

*constant*. The group's name in the reader's language: the Japanese one where there is one, else the English.

```ts
const groupLabel: (group: FilterGroup, language: Language) => string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### optionLabel

*constant*. The option's name in the reader's language: the Japanese one where there is one, else the English.

```ts
const optionLabel: (option: FilterOption, language: Language) => string;
```

### readAddress

*function*. The groups whose key the address holds (a key with nothing after it holds an empty choice), and what it says of each.

```ts
function readAddress(groups: readonly FilterGroup[], search: string): FilterValue;
```

### TAG

*constant*

```ts
const TAG = "kazoku-filter-bar";
```

### toggleValue

*function*. The group's values after the reader ticks `option`: added, or taken off if it was on; for a group that is not `multiple` it replaces the choice, and ticking it again leaves none.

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

*function*. A search string with the value in it: one key for each group id, the values joined with commas, other parameters kept. A group at its start (`start`, the choice the page opened with)

```ts
function writeAddress(search: string, groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>, start?: Readonly<Record<string, readonly string[] | undefined>>): string;
```

### FilterGroup

*interface*. One filter. `id` is its key in the value and in the address. A group takes one choice unless `multiple` is true. `chipLabel` and `chipLabelJa` are a shorter name for the chip on a desk, where the full `label` is too wide; the phone's sheet and the menu keep the full one.

```ts
interface FilterGroup {
    id: string;
    label: string;
    labelJa?: string;
    chipLabel?: string;
    chipLabelJa?: string;
    options: readonly FilterOption[];
    multiple?: boolean;
}
```

### FilterOption

*interface*. One choice in a group. `value` is what the address and the event carry (no comma); `label` is what the reader sees, `labelJa` in Japanese.

```ts
interface FilterOption {
    value: string;
    label: string;
    labelJa?: string;
}
```

### FilterValue

*type*. What is chosen: the chosen values of each group, by group id. A group with nothing chosen may be left out.

```ts
type FilterValue = Record<string, string[]>;
```

### FilterWords

*interface*

```ts
interface FilterWords {
    /** The name of the whole bar, the phone's button and the sheet's title. */
    filters: string;
    /** What a chip says when nothing is chosen: "Month: any". */
    any: string;
    /** What a chip says when more than one is chosen; `{n}` is the number. */
    chosen: string;
    /** The sheet's button that shows the results; `{n}` is the number the page gives as `resultCount`. */
    show: string;
    /** The same button when the page has not given a count. */
    showResults: string;
    /** The sheet's button that turns every filter off. */
    clear: string;
    /** The sheet's button that closes it. */
    close: string;
    /** What a screen reader adds to the phone's button for the filters that are on; `{n}` is the number. */
    active: string;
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

*class*. Properties: `groups` (`[{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }]`; a group takes one choice unless `multiple` is true; `chipLabel` and `chipLabelJa` are a shorter name for the desk chip only, the sheet and the menu keep `label`), `value` (`{ [groupId]: string[] }`), `resultCount`

```ts
class FilterBarElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The filters. Setting them draws the bar again and keeps the choices that still exist. */
    get groups(): readonly FilterGroup[];
    set groups(groups: readonly FilterGroup[]);
    /** What is chosen, by group id. A copy: change it by setting it. Setting it takes what the groups allow, draws, keeps the address and reports a change. */
    get value(): FilterValue;
    set value(value: Readonly<Record<string, readonly string[] | undefined>>);
    /** How many results the choices show now, for the sheet's "Show N" button; `undefined` gives a button with no number. */
    get resultCount(): number | undefined;
    set resultCount(count: number | undefined);
    /** Your own labels over the language's. */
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

*interface*. What the `kazoku-filterchange` event carries in `detail`.

```ts
interface FilterChangeDetail {
    /** What is chosen now, by group id: every group is there, with an empty list when nothing is chosen. */
    value: FilterValue;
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

*function*. A search string with `changes` made to it: a value sets the parameter, `null` or `undefined` takes it off, and a value equal to that key's entry in `defaults` takes it off too

```ts
function applyParams(search: string, changes: Readonly<Record<string, AddressValue>>, defaults?: Readonly<Record<string, string>>): string;
```

### createAddressState

*function*

```ts
function createAddressState(options?: AddressStateOptions): AddressState;
```

### createAddressWriter

*function*. Changes the address in place (`replaceState`) and keeps the pathname and hash. If a write fails, the latest value is written a second later. If that fails too, the writer

```ts
function createAddressWriter(options?: AddressWriterOptions): AddressWriter;
```

### keepReadings

*function*. Keeps a reader's press of the switch on the device (`on` or `off`), so their next visit starts the same. Only a press is kept, never a link's choice.

```ts
function keepReadings(on: boolean): void;
```

### parseReadings

*function*. Whether an address value turns the readings on: on for `on`, `1`, `true`, `yes` or the bare key (`?readings`), off for `off`, `0`, `false` or `no` (any case, spaces around it ignored), and `undefined` for no key or any other value. The choice stored on the device is then used, or off if there is none.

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

*constant*. The localStorage key for a reader's own press of the switch.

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

*constant*. The kept choice from this browser's localStorage, for `readReadings({ search, storage: readingsStorage() })`.

```ts
const readingsStorage: () => Storage | undefined;
```

### readParam

*function*. One parameter of an address' search string, or `null`.

```ts
function readParam(key: string, search?: string): string | null;
```

### readParams

*function*. The parameters of an address' search string. A repeated one keeps its first value.

```ts
function readParams(search?: string): Record<string, string>;
```

### readReadings

*function*. Whether the readings start on: the address first, then a press kept on the device, else off.

```ts
function readReadings(from?: RememberedReadings): boolean;
```

### AddressChange

*interface*. What a subscriber is told.

```ts
interface AddressChange {
    key: string;
    /** What the address holds for the key now: the string, or `null` when it is not there. */
    value: string | null;
    /** What it held before; `null` when it was not there. */
    previous: string | null;
    /** `set` (a `set`, `setMany` or `remove` on a state of this page) or `navigation` (the reader went back or forward to another address). */
    source: "set" | "navigation";
}
```

### AddressHost

*interface*. The part of `window` the address needs: where we are, and how to change it without a history entry.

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
    /** The key's value as the page will have it (a change still waiting included), else its default, else `null`. */
    get(key: string): string | null;
    /** Whether the address (or a change waiting) holds the key. */
    has(key: string): boolean;
    /** Every parameter, as `get` sees them. */
    all(): Record<string, string>;
    /** Sets a key; `null`, `undefined` or the key's default takes it off. Subscribers hear it now; the address is written after the delay. */
    set(key: string, value: AddressValue): void;
    setMany(values: Readonly<Record<string, AddressValue>>): void;
    remove(key: string): void;
    /** Hears every change to the address made through a state of this page, and the reader going back or forward. `keys` limits it to those keys. Returns the way to stop. */
    subscribe(listener: (change: AddressChange) => void, keys?: readonly string[]): () => void;
    /** Writes what is waiting. */
    flush(): void;
    /** Writes what is waiting and stops listening for back and forward. */
    destroy(): void;
}
```

### AddressStateOptions

*interface*

```ts
interface AddressStateOptions {
    /** A key's start: a value equal to it is left off the address, and `get` gives it when the address has none. */
    defaults?: Readonly<Record<string, string>>;
    /** As for `createAddressWriter`. */
    delay?: number;
    host?: AddressHost;
}
```

### AddressValue

*type*. What a parameter may be set to. `null` and `undefined` take it off the address.

```ts
type AddressValue = string | number | null | undefined;
```

### AddressWriter

*interface*

```ts
interface AddressWriter {
    /** Asks for the address to become `compute(its search string now)`. Calls inside the delay are one write, and `compute` is the latest, run when the time is up. */
    write(compute: (search: string) => string): void;
    /** Writes now what is waiting. */
    flush(): void;
    /** Drops what is waiting. */
    cancel(): void;
}
```

### AddressWriterOptions

*interface*

```ts
interface AddressWriterOptions {
    /** Milliseconds a write waits so that many changes become one: Safari stops a page that changes its address more than a hundred times in thirty seconds. 250 by default; 0 writes at once. */
    delay?: number;
    host?: AddressHost;
}
```

### RememberedReadings

*interface*. Where a choice may be read from. A page that keeps nothing passes neither.

```ts
interface RememberedReadings {
    /** An address' search string such as `?readings=on`. */
    search?: string;
    /** A localStorage-like object. A store that throws is the same as an empty one. */
    storage?: Pick<Storage, "getItem">;
}
```

## `@johnmorrisdotca/kazoku-ui/save-image`

22 values and 7 types.

```js
import { downloadBlob, ERROR_EVENT, EVENT, filenameFor, FORMATS, formatsFor, kindOf, languageOf, MAX_PIXELS, MAX_SIDE, MIME, parseFormats, pixelSize, renderImage, saveImage, serializeElement, serializeSvg, sizeOf, svgToPng, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/save-image';
```

### downloadBlob

*function*. Hands the blob to the browser as a download of that name.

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

*function*. A file name that is safe on any system, with the format's extension: no path, no control or reserved characters, at most 80 characters of name.

```ts
function filenameFor(name: string | null | undefined, format: Format): string;
```

### FORMATS

*constant*

```ts
const FORMATS: readonly ["png", "svg"];
```

### formatsFor

*constant*. Which formats a kind of target can give: an SVG both, a canvas and any other element a PNG.

```ts
const formatsFor: (kind: TargetKind) => readonly Format[];
```

### kindOf

*function*. What a target is.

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

*constant*. The most a picture may be on one side, and in all: past these a canvas fails in some browsers, so the scale is lowered instead.

```ts
const MAX_SIDE = 8192;
```

### MIME

*constant*

```ts
const MIME: Record<Format, string>;
```

### parseFormats

*function*. The formats of `formats="png svg"`: the known ones, once each, in the order given. Nothing usable gives `png` and `svg`.

```ts
function parseFormats(value: string | null | undefined): Format[];
```

### pixelSize

*function*. The pixels of a PNG of a target `width` by `height` CSS pixels at `scale`: whole pixels, and the scale lowered so that no side passes MAX_SIDE and the whole stays within MAX_PIXELS.

```ts
function pixelSize(width: number, height: number, scale: number): {
    width: number;
    height: number;
    scale: number;
};
```

### renderImage

*function*. The target as a picture. Rejects for a format the target cannot give (an SVG of a canvas) and when the browser cannot draw it.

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

*function*. Any element as an SVG that draws it (a `foreignObject`), the styles written in.

```ts
function serializeElement(element: Element, options?: RenderOptions): {
    text: string;
    width: number;
    height: number;
};
```

### serializeSvg

*function*. An SVG as text that stands alone: the namespaces, a size, a `viewBox`, and (unless `inlineStyles` is false) the styles it is drawn in.

```ts
function serializeSvg(svg: Element, options?: RenderOptions): {
    text: string;
    width: number;
    height: number;
};
```

### sizeOf

*function*. The target's size in CSS pixels: a canvas' own, else what is drawn on the page, else an SVG's `viewBox`.

```ts
function sizeOf(target: Element): {
    width: number;
    height: number;
};
```

### svgToPng

*function*. SVG text as a PNG `scale` times its size. A browser that will not draw it (or whose canvas would be tainted) rejects.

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

*interface*. What a render makes.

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
    /** A CSS colour painted behind a PNG; the PNG is transparent without it. */
    background?: string;
}
```

### RenderOptions

*interface*

```ts
interface RenderOptions {
    /** Write the computed styles into what is saved, so it looks the same away from the page's stylesheets. On by default. */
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

*type*. What a target is: a canvas, an SVG, or any other element (drawn through an SVG `foreignObject`).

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

*class*. Attributes: `for` (the id of the canvas, SVG or element to save; or set `element.target`), `formats` (`png svg`, the buttons, in order; one the target cannot give is left out),

```ts
class SaveImageElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The element that is saved: the one `for` names, or the one you set. */
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Your own labels over the language's, for example `{ png: "Download PNG" }`. */
    set words(words: Partial<SaveWords>);
    /** Saves the target in a format (the first button's by default) and resolves with the picture; rejects with the error the event reports. */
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

*interface*. What the `kazoku-save` event carries in `detail`.

```ts
interface SaveDetail extends Picture {
    /** The file name offered to the browser, with the extension. */
    filename: string;
    /** `user` (a button) or `api` (`save()` called by the page). */
    reason: "user" | "api";
}
```

### SaveErrorDetail

*interface*. What the `kazoku-saveerror` event carries in `detail`.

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

*constant*. The steps when a page names none: half speed, normal and double.

```ts
const DEFAULT_STEPS: readonly number[];
```

### DEFAULT_UNIT

*constant*. The word on each step's button after its number, when the page names none.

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

*function*. The step nearest `value`: by ratio where both are above zero (so 2.5 is nearer 2 than 4), else by plain distance. `undefined` when there are no steps.

```ts
function nearestStep(value: number, steps: readonly number[]): number | undefined;
```

### parseSpeed

*function*. What an address or attribute says: a number that is (or is nearest to) one of the steps. `undefined` when it is not a number at all. The words `slow`, `medium` and `fast` of the first view controls mean 0.5, 1 and 2.

```ts
function parseSpeed(text: string | null | undefined, steps: readonly number[]): number | undefined;
```

### parseSteps

*function*. The steps in a list such as `0.5 1 2` or `1, 10, 100`: finite numbers in the order given, each once. `fallback` when the list holds none. A step may be 0 (Paused) or negative (Back).

```ts
function parseSteps(text: string | null | undefined, fallback?: readonly number[]): number[];
```

### SPEED_ADDRESS_KEY

*constant*. The address key the buttons keep their choice under, unless `address-key` names another.

```ts
const SPEED_ADDRESS_KEY = "speed";
```

### speedText

*function*. The number as a button shows it: `0.5×`, `1×`, `100×`, `−1×` (a real minus sign). At most four significant figures, so 0.333333 reads `0.333×`.

```ts
function speedText(value: number, unit?: string): string;
```

### startStep

*function*. The step the buttons start on: 1 where the steps have it (normal speed), else the first.

```ts
function startStep(steps: readonly number[]): number;
```

### stepFrom

*function*. The step after (`direction` 1) or before (-1) `value`, going round at the ends: one press of a single button that cycles through the speeds.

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
    /** The name of the group of buttons, said by a screen reader and shown before them. */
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
    /** The speed now. Setting it to a speed that is not a step takes the nearest step. */
    get value(): number;
    set value(next: number | string);
    /** The speeds the buttons stand for. Setting a list (or a text such as `1 10 100`) draws them again, keeping the nearest to the speed now. */
    get steps(): readonly number[];
    set steps(list: readonly number[] | string);
    /** Your own label over the language's, for example `{ group: "Time" }`. */
    set words(words: Partial<SpeedWords>);
    /**
     * Your own words for each step in place of the number and its unit, in the reader's language: `text` is shown on the button and `label`, if given, is what a screen reader
     * says. The view controls use it to show how long one turn takes ("30 s") instead of a bare `1×`. `null` brings the numbers back.
     */
    get format(): StepFormat | null;
    set format(format: StepFormat | null);
    /** One press of a single button that cycles: the next speed (`direction` 1) or the one before (-1), going round at the ends. */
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

*interface*. What the `kazoku-speedchange` event carries in `detail`.

```ts
interface SpeedChangeDetail {
    /** The speed now: one of `steps`. */
    value: number;
    steps: readonly number[];
    /** `init` (once, when it comes up), `user` (a button or `step()`) or `set` (the `value` property or attribute). */
    reason: "init" | "user" | "set";
}
```

### StepFormat

*type*. A step's own words: what its button shows, and what a screen reader says if that differs.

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

*constant*. A replay's usual speeds. A page sets its own with `steps`.

```ts
const DEFAULT_STEPS = "0.25 0.5 1 2 4";
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-replay";
```

### flagOn

*function*. Whether an address or attribute value means on. Anything else, including nothing, is off.

```ts
function flagOn(value: string | null | undefined): boolean;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### PLAY_KEY

*constant*. The address key for playing, unless `address-keys` names another.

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
    /** The name of the bar, said by a screen reader. */
    group: string;
    /** The button that starts playback. */
    play: string;
    /** The same button while playback is going. */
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

*class*. Attributes: `playing` (present, or `on`, while it plays), `repeat` (the loop), `no-repeat` (no Repeat button, and a repeat is never reported), `back-label` (the back-to-the-start button's own words), `steps` and `speed` (handed to the speed buttons),

```ts
class ReplayBarElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether playback is going. Reduced motion keeps this false until the reader presses Play. */
    get playing(): boolean;
    set playing(next: boolean);
    /** Whether the page should loop when it reaches the end. */
    get repeat(): boolean;
    set repeat(next: boolean);
    /** Your own labels over the language's. */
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

*interface*. What the `kazoku-replay` event carries in `detail`.

```ts
interface ReplayDetail {
    /** What was pressed. `play` and `pause` are the one button. */
    action: "play" | "pause" | "start" | "repeat";
    playing: boolean;
    repeat: boolean;
    /** `init` (once, when it comes up), `user` (a button) or `set` (a property or attribute). */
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

*function*. `open:ow,place:op` renames either key. A missing half keeps its own name.

```ts
function addressKeys(raw: string | null | undefined): {
    open: string;
    place: string;
};
```

### frameOf

*function*. The same title, help and open state in whichever frame the page picked. Only the presentation changes.

```ts
function frameOf(variant: Variant, content: WindowContent): WindowContent & {
    variant: Variant;
    presentation: "float" | "edge" | "wide";
};
```

### gestureHelp

*constant*. The view's mouse and keyboard, in the reader's language. The same sentence the view controls show.

```ts
const gestureHelp: (language: Language) => string;
```

### languageOf

*constant*. Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### namedPlace

*function*. The top-left of a window sitting on a named corner or edge, held inside the view.

```ts
function namedPlace(view: ViewSize, size: ViewSize, snap: Snap): Point;
```

### OPEN_KEY

*constant*

```ts
const OPEN_KEY = "open";
```

### parsePlace

*function*. A remembered place: a corner or edge name, or `x,y` pixels. Anything else is nothing.

```ts
function parsePlace(value: string | null | undefined): {
    snap: Exclude<Snap, "free">;
} | Point | null;
```

### parseVariant

*function*. The frame a page asked for. Anything else is the card.

```ts
function parseVariant(value: string | null | undefined): Variant;
```

### PLACE_KEY

*constant*

```ts
const PLACE_KEY = "place";
```

### settle

*function*. A window dragged to `at`, held inside the view. Within `snapPx` of an edge it sits on that edge, and on a corner when it is near two.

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
    /** The name of the window when the page gives it none. */
    group: string;
    /** The button that folds the window to its title. */
    collapse: string;
    /** The title chip that opens a folded window. */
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

*class*. Attributes: `title` (the name in the title bar), `variant` (`card`, `shelf` or `inspector`), `address` (keep open and place in the address),

```ts
class OptionsWindowElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the window is open. A folded window is its title chip. */
    get open(): boolean;
    set open(next: boolean);
    /** Your own labels over the language's. */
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

*function*. Registers the options window. Returns false when the tag is already taken.

```ts
function defineOptionsWindow(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/embed-panel`

20 values and 5 types.

```js
import { attrText, DEFAULT_KINDS, DEFAULT_SIZE, DEFAULT_SIZES, EMBED_KINDS, embedSnippet, EVENT, filterItems, groupsOf, KIND_ADDRESS_KEY, kindLabel, languageOf, nearestSize, parseKinds, parseSizes, SEARCH_FROM, SIZE_ADDRESS_KEY, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/embed-panel';
```

### attrText

*function*. The attributes as they are written in a tag: `body="mars" moons`.

```ts
function attrText(attrs: SnippetSpec["attrs"]): string;
```

### DEFAULT_KINDS

*constant*. The tabs the panel shows when the page names none: the seven types of code.

```ts
const DEFAULT_KINDS: readonly string[];
```

### DEFAULT_SIZE

*constant*. The size the panel starts on when the page names none and it is one of the sizes.

```ts
const DEFAULT_SIZE = 320;
```

### DEFAULT_SIZES

*constant*. The sizes (pixels across) the size buttons offer by default.

```ts
const DEFAULT_SIZES: readonly number[];
```

### EMBED_KINDS

*constant*. The ways `embedSnippet` writes an element into a page, in the order the panel's tabs show them.

```ts
const EMBED_KINDS: readonly ["html", "module", "react", "vue", "angular", "svelte", "iframe"];
```

### embedSnippet

*function*. The text that puts an element in a page, for one way of making the page: a script tag from the CDN, an ES module, a React component, a Vue single-file component, an Angular

```ts
function embedSnippet(kind: EmbedKind, spec: SnippetSpec): string;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-embedchange";
```

### filterItems

*function*. The items that are in `group` (all of them when it is empty) and have every word of `query` in their label, id, group or words, ignoring case and accents.

```ts
function filterItems(items: readonly PickItem[], query?: string, group?: string): PickItem[];
```

### groupsOf

*function*. The groups of a list, once each, in the order they first appear.

```ts
function groupsOf(items: readonly PickItem[]): string[];
```

### KIND_ADDRESS_KEY

*constant*. The address parameters the panel keeps its two choices in.

```ts
const KIND_ADDRESS_KEY = "embed";
```

### kindLabel

*function*. What a tab says: the family's word for the id, else the page's own `labels`, else the id itself.

```ts
function kindLabel(id: string, language: Language, labels?: Readonly<Record<string, string>>, overrides?: Partial<PanelWords>): string;
```

### languageOf

*constant*. The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else.

```ts
const languageOf: (lang: string | null | undefined) => Language;
```

### nearestSize

*function*. The size to use for a wish: the wish if it is one of the sizes, else the sizes' nearest to it, else the one nearest `DEFAULT_SIZE`.

```ts
function nearestSize(wish: number | string | null | undefined, sizes: readonly number[]): number;
```

### parseKinds

*function*. The tab ids from a text such as `html module react`: lower case, once each, in order; no usable id is the default list.

```ts
function parseKinds(text: string | null | undefined, fallback?: readonly string[]): string[];
```

### parseSizes

*function*. The sizes from a text such as `160 240 320`: whole numbers from 16 up to 4096, once each, smallest first; no usable number is the default sizes.

```ts
function parseSizes(text: string | null | undefined, fallback?: readonly number[]): number[];
```

### SEARCH_FROM

*constant*. More than this many things to pick from and the picker shows a search box.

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

*type*. One of the ways in `EMBED_KINDS`.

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
    /** The panel's heading, when it shows one (`heading` attribute). */
    title: string;
    /** The name of the group of size buttons. */
    size: string;
    /** The name of the row of tabs. */
    kinds: string;
    /** The name of the picker. */
    pick: string;
    search: string;
    all: string;
    /** Said under the picker when the search finds nothing. */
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

*interface*. One thing the compact picker offers: a planet, a jersey, a stadium.

```ts
interface PickItem {
    /** What the page reads back from `value`. */
    id: string;
    /** What the button says. */
    label: string;
    /** The row of choices it is under (chips above the list); items with no group are only under All. */
    group?: string;
    /** More words the search matches (another name, a country). */
    words?: string;
}
```

### SnippetSpec

*interface*. What `embedSnippet` needs to know about an element: where it comes from, what it is called and what it is given.

```ts
interface SnippetSpec {
    /** The npm name, for the `import` lines: `@scope/name`. */
    package: string;
    /** The package on the CDN with its version: `https://cdn.jsdelivr.net/npm/@scope/name@1.2.3`. */
    cdn: string;
    /** The element's tag. */
    tag: string;
    /** The subpath (under the package name) that defines the tag; an empty text is the package's main entry. */
    element: string;
    /** More subpaths to load beside it (data, looks); none is fine. */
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

*class*. Attributes: `kinds` (the tabs, `html module react vue angular svelte iframe` by default; add your own such as `image`), `kind` (the tab to start on), `sizes` (`160 240 320 480`) and

```ts
class EmbedPanelElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The tab now: one of `kinds`. Setting one that is not there is ignored. */
    get kind(): string;
    set kind(kind: string);
    /** The size now, in pixels across: one of `sizes`. Setting a number that is not one takes the nearest. */
    get size(): number;
    set size(size: number | string);
    /** The tabs, in order. Setting a list (or a text such as `html react iframe`) draws them again. */
    get kinds(): readonly string[];
    set kinds(list: readonly string[] | string);
    /** The sizes the buttons offer, smallest first. */
    get sizes(): readonly number[];
    set sizes(list: readonly number[] | string);
    /** The picker's choice: an item's `id`. Setting one that is not in `items` is ignored. */
    get value(): string;
    set value(id: string);
    /** The things the built-in picker offers. Leave it empty and give the `picker` slot for a picker of your own. */
    get items(): readonly PickItem[];
    set items(items: readonly PickItem[]);
    /** How a picker button looks inside: a node (a small picture) or a text. The label by default. */
    set renderItem(render: ((item: PickItem) => Node | string) | undefined);
    /** The text of a tab for the choices as they are. Required: without it the code box is empty. Call `update()` after the page's own choices change. */
    set generate(generate: ((context: EmbedContext) => string) | undefined);
    /** The picture the code makes, as a node (or nothing). It is called when the picture's choices change; the iframe tab draws the iframe itself when this returns nothing for it. */
    set preview(preview: ((context: EmbedContext) => Node | undefined) | undefined);
    /**
     * The credit line shown under the code (and read by a screen reader): a text, its pieces with some of them links (the
     * licence and the source each linked, `["Flag: ", { text: "CC BY 2.5", href }, ", ", { text: "Wikimedia Commons", href }]`),
     * or a function of the choices that gives either. Only an http, https or relative address links, in a tab of its own.
     * The credit is the page's, not part of the copied code.
     *
     * @example
     * ```ts
     * const panel = document.querySelector("kazoku-embed-panel")!;
     * panel.credits = ["Flag: ", { text: "CC BY 2.5", href: "https://creativecommons.org/licenses/by/2.5/" }];
     * ```
     */
    set credits(credits: Credits);
    /** A line above the code for the tab shown ("The embed page is for a site that cannot run script."): a text, or a function of the choices. */
    set note(note: Text);
    /** The names of the tabs the family has no word for: `{ image: "Image address" }`. */
    set labels(labels: Record<string, string>);
    /** Your own words over the language's. */
    set words(words: Partial<PanelWords>);
    /** Where "Open the embed page" goes. Set it again when the choices change the address. */
    get openHref(): string;
    set openHref(href: string);
    /** Where "Read the docs" goes. */
    get docsHref(): string;
    set docsHref(href: string);
    /** The text of the tab shown: what Copy copies. */
    get code(): string;
    /** Reads the page's choices again: the code, the credit, the note, the links, and the picture if its choices changed. Call it whenever the page's own choices change. It tells no one. */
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

*type*. One piece of a credit line: a text, or a text that links. A link's `href` is used only where it is http, https or

```ts
type CreditPart = string | {
    text: string;
    href: string;
};
```

### Credits

*type*. The credit line: a text, its pieces (some of them links), or a function of the choices that gives either; a function

```ts
type Credits = string | readonly CreditPart[] | ((context: EmbedContext) => string | readonly CreditPart[]);
```

### EmbedChangeDetail

*interface*. What the `kazoku-embedchange` event carries in `detail`.

```ts
interface EmbedChangeDetail {
    kind: string;
    size: number;
    /** The picker's choice (an item's `id`), or an empty text where there is no built-in picker. */
    value: string;
    /** The text to copy now. */
    code: string;
    /** `init` (once, when it comes up), `kind` (a tab), `size` (a size button), `pick` (the picker) or `set` (a property or attribute). */
    reason: "init" | "kind" | "size" | "pick" | "set";
}
```

### EmbedContext

*interface*. What the page's `generate`, `preview`, `credits` and `note` functions are told.

```ts
interface EmbedContext {
    /** The tab: `html`, `module`, `react`, `vue`, `angular`, `svelte`, `iframe`, or one the page added. */
    kind: string;
    /** The size chosen, in pixels across. */
    size: number;
    /** True when the text is for the picture beside the code, not for the reader to copy: a page may use a relative address there so the picture works from where the page is. */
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

*function*. Writes the choice on the target.

```ts
function applyWide(target: Element, wide: boolean): void;
```

### EVENT

*constant*

```ts
const EVENT = "kazoku-widechange";
```

### isTyping

*function*. Whether a key press is the reader typing: a text field, a select, an editable element, or any key with Ctrl, Command or Alt held. The T key is left to them.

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

*function*. `on`, `1`, `true` and `wide` are wide; `off`, `0`, `false` and `normal` are not; anything else is no answer.

```ts
function parseWide(value: unknown): boolean | undefined;
```

### readWide

*function*. The remembered choice: the address first, then the store. `undefined` when neither holds one.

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

*constant*. The attribute the choice is written to on the target: `data-wide="on"` when wide, none when normal.

```ts
const WIDE_ATTRIBUTE = "data-wide";
```

### WIDE_MIN_WIDTH_PX

*constant*. Below this width the layout is already one column, so the toggle hides and the rule does nothing.

```ts
const WIDE_MIN_WIDTH_PX = 641;
```

### WIDE_STORAGE_KEY

*constant*. The localStorage key, with a bare `storage`.

```ts
const WIDE_STORAGE_KEY = "kazoku-wide";
```

### wideCss

*function*. The layout rule, as CSS for the page. A `.kazoku-stage` holds a `.kazoku-view` and a `.kazoku-side`. In Normal the panel is a column beside the view. When an ancestor (the page's <html> by

```ts
function wideCss(options?: WideCssOptions): string;
```

### wideOf

*constant*. What a target holds now.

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

*interface*. Where a remembered choice may be read from. A page that keeps nothing passes neither.

```ts
interface RememberedWide {
    /** An address' search string such as `?wide=on`, read with `addressKey`. */
    search?: string;
    addressKey?: string;
    /** A localStorage-like object and the key in it. A store that throws is the same as an empty one. */
    storage?: Pick<Storage, "getItem">;
    storageKey?: string;
}
```

### WideCssOptions

*interface*

```ts
interface WideCssOptions {
    /** The width of the side panel beside the view in Normal. 320px by default. */
    side?: string;
    /** The tallest the view gets in Wide, with its 16:9 shape kept. 80vh by default. */
    maxHeight?: string;
}
```

### WideWords

*interface*

```ts
interface WideWords {
    /** The group's name for a screen reader. */
    group: string;
    /** The button in Normal: press for wide. */
    wide: string;
    /** The button in Wide: press for normal. */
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

*class*. Attributes: `value` (`on` or `off`; the choice), `target` (a CSS selector for the element that gets `data-wide`; the page's <html> by default), `address` (keep the choice in `?wide=`, or the key

```ts
class WideToggleElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Whether the page is wide now. Setting it applies it (event reason `set`). */
    get wide(): boolean;
    set wide(next: boolean);
    /** The element the choice is written on. */
    get target(): Element | undefined;
    set target(element: Element | undefined);
    /** Your own labels over the language's, for example `{ wide: "Theatre" }`. */
    set words(words: Partial<WideWords>);
    /** Switch between Normal and Wide, as the button does. */
    toggle(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _old: string | null, value: string | null): void;
}
```

### WideChangeDetail

*interface*. What the `kazoku-widechange` event carries in `detail`.

```ts
interface WideChangeDetail {
    /** Whether the page is wide now. */
    wide: boolean;
    /** `init`, `user` (the button), `key` (the T key), `set` (the `value` property or attribute) or `external` (something else wrote the target's `data-wide`). */
    reason: "init" | "user" | "key" | "set" | "external";
    /** The element the choice is written on. */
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

## `@johnmorrisdotca/kazoku-ui/detail-view`

18 values and 4 types.

```js
import { chooseTab, COLLAPSED_PX, EVENT_CHANGE, EVENT_CLOSE, EVENT_STEP, EVENT_TAB, keepsKey, languageOf, nextTab, PHONE_MAX_WIDTH_PX, squareIn, stepOf, SUBJECT_PROPERTIES, subjectSize, tabsOf, TAG, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/detail-view';
```

### chooseTab

*constant*. The tab that is shown: the one asked for if there is one, else the first.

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

*function*. Whether a key press belongs to what has the focus (a field, a slider, a menu), and not to the view.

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

*function*. The tab a key moves to (←, →, Home, End; it wraps), or undefined for any other key.

```ts
function nextTab(ids: readonly string[], current: string | undefined, key: string): string | undefined;
```

### PHONE_MAX_WIDTH_PX

*constant*. The width at and below which the view is one column, with the subject on top.

```ts
const PHONE_MAX_WIDTH_PX = 800;
```

### squareIn

*constant*. The largest square in a box, less `padding` on every side; never below zero.

```ts
const squareIn: (width: number, height: number, padding?: number) => number;
```

### stepOf

*function*. The direction a key steps the item: -1 for ←, 1 for →, only if the page has an item that way; undefined otherwise.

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

*function*. The size of the subject on a phone as the page scrolls: all of `full` at the top, `small` once `scrolled` has gone `full - small`, and in between the same pixels the page has gone up.

```ts
function subjectSize(full: number, small: number, scrolled: number): number;
```

### tabsOf

*function*. The tabs a page's panels give, in order, in the reader's language; a panel marked off, or with no name, gives none.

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
    /** The tab row's name for a screen reader. */
    tabs: string;
}
```

### Language

*type*

```ts
type Language = "en" | "ja" | "fr";
```

### TabInfo

*interface*. What the page tells the element about each tab, with `data-tab`, `data-label`, `data-label-ja` and `data-off` on a child with `slot="tab"`.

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

*class*. Attributes: `open` (shown, full screen; the rest of the page is inert while it is), `tab` (the tab shown), `has-prev` and `has-next` (the page has an item that way: the buttons and the ← → keys work),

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
    /** The tabs the page's panels give now, in the reader's language. */
    get tabs(): TabInfo[];
    /** Your own labels over the language's. */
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

*interface*. What `kazoku-detailchange` carries: whether the view is open now.

```ts
interface DetailChangeDetail {
    open: boolean;
}
```

### DetailCloseDetail

*interface*. What `kazoku-detailclose` carries: how it was asked for. The event can be cancelled, and then the view stays open.

```ts
interface DetailCloseDetail {
    reason: "button" | "key";
}
```

### DetailStepDetail

*interface*. What `kazoku-detailstep` carries: -1 for the previous item, 1 for the next.

```ts
interface DetailStepDetail {
    step: -1 | 1;
    reason: "button" | "key";
}
```

### DetailTabDetail

*interface*. What `kazoku-detailtab` carries: the tab now shown.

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

*function*. Sets `document.title` and the description (and the Open Graph pair, when the page has them) from the page's words in `language`. Returns what it set.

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

*function*. A credit line from a view's `credits()`: each source's credit with its licence, the package's own first, joined with semicolons and ending in a full stop (in Japanese the licence goes in one pair of `（）` and the sources are joined with `／`, with no full stop). An empty list is an empty string.

```ts
function creditsText(credits: readonly DoorCredit[], language: Language, words: {
    nonCommercial: string;
    shareAlike: string;
}): string;
```

### escapeHtml

*constant*. Text as it is written into HTML, between tags or inside a double-quoted attribute.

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

*function*. The terms of a source in words: its licence name, with "non-commercial" or "share-alike" when it says so, so a page cannot hide the terms of the data it draws. In Japanese the terms follow the

```ts
function licenceText(info: DoorSourceInfo, words: {
    nonCommercial: string;
    shareAlike: string;
}, language?: Language): string;
```

### pageCreditsHtml

*function*. `<kazoku-page-credits>` as a string, for a build. Give the page's own credit line, or a `href` to a credits page, or both. A line given

```ts
function pageCreditsHtml(credits: PageCredits | undefined, options?: PageCreditsOptions): string;
```

### pageFooterHtml

*function*. `<kazoku-page-footer>` as a string, for a build: the links, with the same words inside as the no-script fallback.

```ts
function pageFooterHtml(options?: PageFooterOptions): string;
```

### pageHeaderHtml

*function*. `<kazoku-page-header>` as a string, for a build: the package's name, what this page shows, the page's description (kept for `meta`), and the links, with the same words

```ts
function pageHeaderHtml(texts: PageTexts, options?: PageHeaderOptions): string;
```

### pageHeadHtml

*function*. The lines of `<head>` that name the page: `<title>`, the description, and the same two for a shared link (Open Graph). Write them at build time, so the built HTML carries them

```ts
function pageHeadHtml(texts: PageTexts, language?: Language): string;
```

### pageProblems

*function*. What is wrong with one page's HTML, as lines of text; an empty list means the page is fine. A page needs a real `<title>` and description in the HTML itself, a

```ts
function pageProblems(html: string, options?: PageCheckOptions): string[];
```

### pageTitle

*function*. The page's `<title>`: the package's name, then what the page shows ("Hoshi Stars: The 88 constellations"; in Japanese a full-width colon, in French a no-break space before it).

```ts
function pageTitle(text: Pick<PageText, "name" | "what">, language?: Language): string;
```

### pickText

*constant*. The words for `language`: its own table, else English.

```ts
const pickText: (texts: PageTexts, language: Language) => PageText;
```

### samePage

*function*. True when `href` (relative to `base`) is the page at `base`: `index.html`, `./` and `/demo/` are one page, and a search or hash does not make another.

```ts
function samePage(href: string, base: string): boolean;
```

### TAG

*constant*

```ts
const TAG = "kazoku-page-header";
```

### watchPageMeta

*function*. Sets the title and description now, and again whenever the page's `lang` changes (the language picker writes it on `<html>`). Returns a function that stops watching.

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

*type*. One piece of a credit line: a text, or a text that links. A link's `href` is used only where it is http, https or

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
    /** True for the package's own data: bundled, never switched off from the layers panel. */
    own: boolean;
    /** Marks or tiles drawn from it. */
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
    /** `nameJa` is the name in Japanese for a Japanese line (a source's own terms, `"UCAC4の利用条件"`); left out, a plain phrase is translated and an identifier stays. */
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

*interface*. What a page must have. An embed page (made for someone else's site) needs the credit line only.

```ts
interface PageCheckOptions {
    /** True for a page that sits inside another site: the credit line, in its small form, and no header. */
    embed?: boolean;
}
```

### PageCredits

*interface*. What the page says in each language about its credits: the line itself, or its pieces (a text or `{ text, href }`) so a

```ts
interface PageCredits {
    en: string | readonly CreditPart[];
    ja?: string | readonly CreditPart[];
    fr?: string | readonly CreditPart[];
}
```

### PageCreditsOptions

*interface*. How the credit line is made.

```ts
interface PageCreditsOptions {
    /** A link to the NOTICE or credits page ("Data and credits"). With a line of credits too, the link follows it. */
    href?: string;
    /** The small form for a page that sits inside someone else's site: the credit line only. */
    embed?: boolean;
    /** The language of the words written inside the tag. Default `en`. */
    language?: Language;
    /** Your own words, over the family's. */
    words?: Partial<PageFrameWords>;
}
```

### PageFooterOptions

*interface*. How the footer is made.

```ts
interface PageFooterOptions {
    /** `view` (the default): one quiet line; `page`: the reading page's footer. */
    variant?: "view" | "page";
    /** The page of data and credits. */
    href?: string;
    /** The package's name, for "Drawn with …", and where it links. */
    package?: string;
    packageHref?: string;
    /** How to cite, and the sheets to print. Left out, there is no link. */
    citeHref?: string;
    sheetsHref?: string;
    /** A link home; `index.html` by default. */
    home?: string;
    /** The language of the words written inside the tag. Default `en`. */
    language?: Language;
    /** Your own words, over the family's. */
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
    /** The name of the header's links for a screen reader. */
    site: string;
    /** What stands between the package's name and what the page shows: a colon. */
    colon: string;
    /** The footer line of a view: what is true of the positions drawn. */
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

*interface*. Where the links go and how the header is made.

```ts
interface PageHeaderOptions {
    /** The demo's home page, as an address the page can use. Default `index.html`. */
    home?: string;
    /** The printable sheets, when the package has them. Left out, the header has no Sheets link. */
    sheets?: string;
    /** The language of the words written inside the tag. Default `en`; the element changes it with the reader's. */
    language?: Language;
    /** Also set the document's title and description from these words when the language changes (the element's `meta` attribute). */
    meta?: boolean;
    /** Your own words for Home and the sheets link, over the family's. */
    words?: Partial<PageFrameWords>;
}
```

### PageText

*interface*. One language's words for one page.

```ts
interface PageText {
    /** The package's name as that language writes it: "Hoshi Stars". */
    name: string;
    /** What this page shows, in plain words for a person who has never heard of the package: "Every one of the 88 constellations, pictured". */
    what: string;
    /** The page's description, for a search result and a shared link: one or two sentences. */
    description: string;
}
```

### PageTexts

*interface*. A page's words in each language. English is required, and stands in for a language that is left out.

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

*class*. Attributes: `credits` (this page's credit line, for example "Stars: Yale Bright Star Catalogue, public domain"), `credits-ja`, `credit-parts` and `credit-parts-ja` (the line in

```ts
class PageCreditsElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Your own words over the family's, for example `{ credits: "Sources" }`. */
    set words(words: Partial<PageFrameWords>);
    /**
     * The credit line in pieces, over the `credits` attributes: one list for every language, or one for each
     * (`{ en: [...], ja: [...] }`). A piece is a text or `{ text, href }`; only an http, https or relative address links.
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

*class*. Attributes: `variant` (`view`, the default: the quiet line of a view; or `page`: the reading page's footer), `note` and `note-ja` (the view line's first words, "Positions computed for the time shown" by default),

```ts
class PageFooterElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** Your own words over the family's, for example `{ cite: "Cite this page" }`. */
    set words(words: Partial<PageFrameWords>);
    /** What the view drew from: its `credits()`. */
    get sources(): readonly DoorCredit[];
    set sources(next: readonly DoorCredit[]);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
```

### PageHeaderElement

*class*. Attributes: `name` (the package's name), `what` (what this page shows, in plain words), `home` (the demo's home page; `index.html` by default), `sheets` (the printable sheets; no

```ts
class PageHeaderElement extends HTMLElement {
    #private;
    static observedAttributes: string[];
    constructor();
    /** The page's words as one table, over the attributes. */
    get texts(): PageTexts | undefined;
    set texts(texts: PageTexts | undefined);
    /** Your own words for Home and the sheets link over the family's, for example `{ sheets: "Sheets to print" }`. */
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

*function*. Registers the three tags on `registry`; true if it registered at least one.

```ts
function definePageFrame(registry?: CustomElementRegistry): boolean;
```

## `@johnmorrisdotca/kazoku-ui/interface`

55 values and 27 types.

```js
import { canStep, cardProblems, COLOURS, contrastRatio, CONTROL_ORDER, cultureSegments, FONTS, formatMoment, formatValue, fromInputValue, hasValue, ICON_NAMES, ICON_STROKE, ICONS, iconSvg, installTokens, isIconName, isScaleStep, kui, LANGUAGE_SEGMENTS, languageOf, licenceText, lookName, LOOKS, luminance, nextLook, parseControls, parseLooks, parseScaleSteps, parseSegments, RADII, READABLE_PAIRS, readingProblems, say, SCALE_STEPS, scaleName, scientificParts, SIZES, sourcesFromCredits, SPEED_LADDER, speedWords, stepSpeed, superscript, TAG, TAGS, TIME_CONTROLS, toInputValue, TOKEN_PROPERTIES, tokensCss, trailText, unreadablePairs, VIEW_CONTROLS, WORDS, wordsFor, zoneName } from '@johnmorrisdotca/kazoku-ui/interface';
```

### canStep

*function*. Whether Faster or Slower still has a step to go to from `speed`.

```ts
function canStep(speed: number, direction: 1 | -1, ladder?: readonly number[]): boolean;
```

### cardProblems

*function*. What is wrong with a card, in words, for a test or a page's own check: a number with no source, a number that is computed and shows nothing, a card with no name or no stats, a second action with no first.

```ts
function cardProblems(data: ObjectCardData): string[];
```

### COLOURS

*constant*. The colours, as the design gives them. Text and icons on every ground below pass 4.5:1 (a test holds that).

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

*function*. The contrast ratio of two `#rrggbb` colours, 1 to 21, as WCAG 2 reckons it.

```ts
function contrastRatio(a: string, b: string): number;
```

### CONTROL_ORDER

*constant*. The controls in the design's order: slower, play or pause, faster, the clock, back to now, a divider, your place, layers, look, free flight.

```ts
const CONTROL_ORDER: readonly ["slower", "play", "faster", "clock", "now", "place", "layers", "look", "flight"];
```

### cultureSegments

*function*. The sky culture switch, in the reader's language.

```ts
function cultureSegments(words: Pick<InterfaceWords, "western" | "japanese" | "chinese">): Segment[];
```

### FONTS

*constant*. The type: Plex Sans for words, Plex Sans JP behind it for Japanese, Plex Mono for every number, date, time and unit. The system faces are the fallback while a font loads.

```ts
const FONTS: {
    readonly sans: "\"IBM Plex Sans\", \"IBM Plex Sans JP\", system-ui, -apple-system, \"Hiragino Sans\", \"Noto Sans JP\", \"Segoe UI\", sans-serif";
    readonly mono: "\"IBM Plex Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, \"Noto Sans Mono CJK JP\", monospace";
};
```

### formatMoment

*function*. The moment as the clock shows it: "10 Nov 2026 · 21:14", in Japanese "2026`年`11`月`10`日` 21:14". A moment that is not a date reads "—".

```ts
function formatMoment(ms: number, language: Language, zone?: "utc" | "local", withZone?: boolean): string;
```

### formatValue

*function*. A number as the card writes it: up to six significant figures with thousands separated, and for the very large and the very small a power of ten with a real superscript ("1.898 × 10²⁷", never "1.898e27").

```ts
function formatValue(value: string | number | null | undefined): string;
```

### fromInputValue

*function*. The moment a `datetime-local` value names, or `NaN` when it names none.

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

*function*. An icon as SVG markup, for a page written as plain HTML: `iconSvg("play")`. It is hidden from a screen reader; the button carries the name.

```ts
function iconSvg(name: IconName): string;
```

### installTokens

*function*. Puts the tokens on a document's `:root`, once, as an adopted stylesheet where the browser has one (no inline style, so a strict Content-Security-Policy allows it),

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

*constant*. The value of a token as the CSS reads it, with the design's own value as the fallback: `kui("panel")` is `var(--kui-panel, #121722)`.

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

*function*. The terms of a source in words: its licence name, with "non-commercial" or "share-alike" when it says so, so a page cannot hide the terms of the data it draws. In Japanese the terms follow the

```ts
function licenceText(info: DoorSourceInfo, words: {
    nonCommercial: string;
    shareAlike: string;
}, language?: Language): string;
```

### lookName

*constant*. The look's name in the words' language.

```ts
const lookName: (look: Look, words: Pick<InterfaceWords, "lookLine" | "lookRealistic" | "lookPainted">) => string;
```

### LOOKS

*constant*. The ways a view can be drawn, which the Look button goes through: lines, realistic, painted.

```ts
const LOOKS: readonly ["line", "realistic", "painted"];
```

### luminance

*function*. The relative luminance of a `#rrggbb` colour, as WCAG 2 reckons it.

```ts
function luminance(hex: string): number;
```

### nextLook

*function*. The look after `current` in `looks`, going round.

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

*constant*. The pairs of text or icon colour and ground the design promises at 4.5:1 or better: `[foreground, ground]`.

```ts
const READABLE_PAIRS: readonly (readonly [ColourName, ColourName])[];
```

### readingProblems

*function*. What is wrong with a reading page's data, in words: a number with no source, a "Right now" row that is not three tiles or has a blank, no actions, no summary.

```ts
function readingProblems(data: ReadingPageData): string[];
```

### say

*constant*. `text` in the language, or its English when the other is empty.

```ts
const say: (text: string | Bilingual, language: Language) => string;
```

### SCALE_STEPS

*constant*. The five steps of scale, from the nearest to the farthest.

```ts
const SCALE_STEPS: readonly ["surface", "moons", "solar", "stars", "galaxy"];
```

### scaleName

*constant*. What a step is called, in the words' language.

```ts
const scaleName: (step: ScaleStep, words: Pick<InterfaceWords, ScaleStep>) => string;
```

### scientificParts

*function*. The pieces of a very large or very small number (a size of a billion or more, or under a thousandth): "1.898" and 27 for 1.898e27. `undefined` for any number that is written in full, and for text.

```ts
function scientificParts(value: string | number | null | undefined): ScientificParts | undefined;
```

### SIZES

*constant*. The sizes, in px, the design names.

```ts
const SIZES: {
    /** The least a touch target is, each way. */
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

*function*. The outside sources among a view's credits, ready for the panel; the package's own data is left out, since it is not for switching off. `enabled` says which are on (all, by default).

```ts
function sourcesFromCredits(credits: readonly DoorCredit[], enabled?: (id: string) => boolean): LayerSource[];
```

### SPEED_LADDER

*constant*. The speeds Slower and Faster step through: real time, a minute, ten minutes, an hour, a day, a week, a month and a year each second.

```ts
const SPEED_LADDER: readonly number[];
```

### speedWords

*function*. A speed in plain words: "1 hour each second", "Real time", "Paused", "2 days each second, backwards"; in Japanese "1`秒で`1`時間`", in French "1 heure par seconde".

```ts
function speedWords(speed: number, language: Language, running: boolean, words: Pick<InterfaceWords, "paused" | "realTime" | "backwards">): string;
```

### stepSpeed

*function*. The speed one press of Faster (`direction` 1) or Slower (-1) gives: the next step of `ladder` in the direction the clock runs, never past an end. A paused clock at 0 starts from the first step.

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

*constant*. Every token as `--kui-<name>: value`, the one list the CSS below and the parts' fallbacks are written from.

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

*function*. The pairs that fail 4.5:1, from `READABLE_PAIRS`: none, while the design is kept.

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

*constant*. The words in a language, with a page's own over them: `wordsFor("en", { layers: "Show" })`.

```ts
const wordsFor: (language: Language, overrides?: Partial<InterfaceWords>) => InterfaceWords;
```

### zoneName

*function*. The short name of the time zone a moment is shown in: "UTC", or the device's own ("MST", "JST", "GMT+1"), which the browser names for that moment (so summer time is right).

```ts
function zoneName(ms: number, language: Language, zone?: "utc" | "local"): string;
```

### BarClock

*interface*. The clock the control bar drives: a moment (milliseconds since 1970, UTC), a speed (moment seconds each real second; negative runs back; kept while paused) and a running flag.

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

*interface*. What a clock tells its listeners. `reason` is why: `tick` is the clock moving on by itself, the others are somebody asking.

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

*interface*. A button on the card: a link. The first is the filled one ("Open page"), the second outlined.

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
    /** The value. A number is written for you (`formatValue`); text is shown as given. */
    value: string | number | null | undefined;
    /** The unit, shown after the value in the same mono type: "km", "K", "AU". */
    unit?: string;
    /** True when the page works it out for the time shown (a distance now, a phase). Such a value is never blank. */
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
    /** True for the package's own data: bundled, never switched off from the layers panel. */
    own: boolean;
    /** Marks or tiles drawn from it. */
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
    /** `nameJa` is the name in Japanese for a Japanese line (a source's own terms, `"UCAC4の利用条件"`); left out, a plain phrase is translated and an identifier stays. */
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
    /** The name, with its Japanese name beside it: "Mars 火星". */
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
    /** Where this page sits: Atlas / Planets / Mars. */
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
    /** What kind of thing it is, or a short line of numbers in mono: "about 22 km across · orbits in 7 h 39 min". */
    kind?: Bilingual;
    /** A small picture, as an address. */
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
    /** What it is compared with: "11 times Earth's radius". */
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
    /** A link at the foot of the tile: "Show my sky". */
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

*interface*. A number in two pieces, for a part that draws the exponent as a real superscript: `1.898 × 10` and `27`.

```ts
interface ScientificParts {
    mantissa: string;
    exponent: number;
}
```

### SectionLink

*interface*. One link in the top bar's sections: a site's Now, Universe, Atlas, with the current one marked.

```ts
interface SectionLink {
    label: string;
    href: string;
    current?: boolean;
}
```

### Segment

*interface*. One segment: the value it stands for and what it says.

```ts
interface Segment {
    value: string;
    label: string;
}
```

### SourceLink

*interface*. The place a number comes from.

```ts
interface SourceLink {
    /** What the link says, such as "NASA Planetary Fact Sheet". */
    label: string | Bilingual;
    href: string;
}
```

### TrailItem

*interface*. One step of where you are. A word is shown as it is; a pair is shown side by side, English and Japanese. Every step but the last can be a link.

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

*class*. A button for the main thing to do (`variant="filled"`, in `sun`; one a screen) or for anything else (outlined, the default).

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

*class*. Give it the family clock in the `clock` property (a `BarClock`: a moment, a speed, play and pause). It drives that clock and shows it; with no clock it still tells the page what was pressed.

```ts
class ControlBarElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The clock this bar drives. */
    get clock(): BarClock | undefined;
    set clock(next: BarClock | undefined);
    /** Whether the date and time picker is open. */
    get pickerOpen(): boolean;
    /** The look now chosen. */
    get look(): Look;
    set look(next: Look);
    protected styles(): string;
    protected build(): void;
    protected listen(): (() => void)[];
    protected paint(): void;
}
```

### filledButtonCount

*function*. How many filled buttons are showing in `scope` (the page, or the nearest `[data-screen]` around a button), in the light DOM. The design allows one a screen.

```ts
function filledButtonCount(scope: ParentNode): number;
```

### ICON_BUTTON_TAG

*constant*

```ts
const ICON_BUTTON_TAG = "kazoku-icon-button";
```

### IconButtonElement

*class*. An icon you press. It is a real `<button>` with an accessible name, 44 by 44 px.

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
    /** Brings the tree in line with the attributes, the properties, the language and the words; called again on every change. */
    protected abstract paint(): void;
    /** Called after the first paint, for listeners a part needs while it is connected; returns what stops them. */
    protected listen(): (() => void)[];
    /** Your own words over the language's, for example `{ close: "Dismiss" }`. */
    set labels(own: Partial<InterfaceWords>);
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    /** Reads the language and the words again, then paints. */
    protected refresh(): void;
    /** Says something happened: a bubbling, composed `CustomEvent` with the part's own name. */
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

*class*. Give it `layers` (each `{ id, label, checked }`) and, when the data door has outside sources, `sources` (from `sourcesFromCredits`). Each is a real `<input type="checkbox">` with a `<label>`.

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

*class*. Give it its data in the `data` property (an `ObjectCardData`: the kind, the name in English and Japanese, the numbers each with a source link, and the two buttons). Setting `data` shows the card.

```ts
class ObjectCardElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** What the card shows. */
    get data(): ObjectCardData | undefined;
    set data(next: ObjectCardData | undefined);
    /** Redraws the numbers that are computed for the time shown: call it after the clock moves, with the same `data` object changed in place. */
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

*class*. Give it its data in the `data` property (a `ReadingPageData`) and put the page footer in the `footer` slot. `readingProblems(data)` says what is wrong with a page before it is shown.

```ts
class ReadingPageElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** What the page shows. */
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

*class*. Attributes: `value` (the step now: surface, moons, solar, stars or galaxy), `steps` (the ones this view offers, for example `solar stars galaxy`; all five when it is left off; they always keep the

```ts
class ScaleSwitchElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The step now. Setting it to one this view does not offer is ignored. */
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

*class*. Attributes: `kind` (`language`: EN and `日本語`, which also writes the choice as `lang` on the page's <html> unless `no-apply` is there; `culture`: Western, Japanese, Chinese; or leave it off and give

```ts
class SegmentedSwitchElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The value chosen now; for the language switch, it follows the page's own `lang`. */
    get value(): string;
    set value(next: string);
    /** The segments, when the page gives them as objects over the `options` attribute. */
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

*class*. Attributes: `brand` (the name at the left), `home` (where the brand links; `/` by default), `culture` (the sky culture now, `western`, `japanese` or `chinese`; its presence shows the culture switch, which a sky view has),

```ts
class TopBarElement extends InterfacePart {
    #private;
    static observedAttributes: string[];
    /** The site's sections as links in the bar (a reading page's Now, Universe, Atlas), the current one marked; a sky view uses the trail instead. */
    get sections(): readonly SectionLink[];
    set sections(next: readonly SectionLink[]);
    /** Where you are. */
    get trail(): readonly TrailItem[];
    set trail(next: readonly TrailItem[]);
    protected styles(): string;
    protected build(): void;
    protected listen(): (() => void)[];
    protected paint(): void;
}
```

### ControlDetail

*interface*. What `kazoku-control` carries in `detail`: which control was pressed, and what it now stands for.

```ts
interface ControlDetail {
    action: ControlName;
    /** For `look` the look now chosen; for `layers`, `place` and `flight` whether they are on; for `play` whether the clock is running; for `slower` and `faster` the speed; for `clock` the moment set. */
    value: string | number | boolean | undefined;
}
```

### LayerChangeDetail

*interface*. What `kazoku-layerchange` carries in `detail`.

```ts
interface LayerChangeDetail {
    /** `layer` for one of the view's own layers, `source` for an outside data source. */
    kind: "layer" | "source";
    id: string;
    checked: boolean;
}
```

### ScaleChangeDetail

*interface*. What `kazoku-scalechange` carries in `detail`.

```ts
interface ScaleChangeDetail {
    value: ScaleStep;
    previous: ScaleStep | undefined;
    /** `user` (a press) or `set` (the `value` property or attribute). */
    reason: "user" | "set";
}
```

### SegmentChangeDetail

*interface*. What `kazoku-segmentchange` carries in `detail`.

```ts
interface SegmentChangeDetail {
    /** The value now chosen. */
    value: string;
    /** The one before; `undefined` the first time. */
    previous: string | undefined;
    /** `user` (a press) or `set` (the `value` property or attribute). */
    reason: "user" | "set";
}
```

### TopBarDetail

*interface*. What `kazoku-topbar` carries in `detail`.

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

*function*. Registers the nine tags on `registry`, each only if it is free; true if it registered at least one.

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

*constant*. The address keys for the moment, the speed and playing.

```ts
const CLOCK_KEYS: {
    readonly time: "time";
    readonly speed: "speed";
    readonly play: "play";
};
```

### clockAddress

*function*. The address keys that say where a clock is, for `applyParams` or an address writer: the moment as a date and time, the speed, and `on` or `off`.

```ts
function clockAddress(clock: Pick<FamilyClock, "time" | "speed" | "running">): Record<string, string>;
```

### createClockSlot

*function*. The holder of a view's clock. A view asks `slot.clock` at each draw, asks to be drawn again when `onChange` fires, and a page that wants one clock for many views calls `attach` on each.

```ts
function createClockSlot(options?: FamilyClockOptions): ClockSlot;
```

### createFamilyClock

*function*. The family's clock. It advances by the time that really passed between two looks, never by a frame's step: at 86,400 times real time it moves a day for every real second on any machine,

```ts
function createFamilyClock(options?: FamilyClockOptions): FamilyClock;
```

### prefersReducedMotion

*function*. Whether the reader asked their system for reduced motion. False where there is no `matchMedia` (a server, a test).

```ts
function prefersReducedMotion(): boolean;
```

### readClockAddress

*function*. What an address says about the clock, as the options `createFamilyClock` takes. `time` is `now`, a number of milliseconds since 1970, or a date and time (`2026-11-10T12:00:00Z`);

```ts
function readClockAddress(search: string | URLSearchParams): FamilyClockOptions;
```

### ClockChange

*interface*. What a listener is told.

```ts
interface ClockChange {
    /** The moment, in milliseconds since 1970. */
    time: number;
    speed: number;
    running: boolean;
    reason: ClockReason;
}
```

### ClockReason

*type*. Why a clock told its listeners.

```ts
type ClockReason = "tick" | "set" | "speed" | "play" | "pause";
```

### ClockSlot

*interface*. What `createClockSlot` returns.

```ts
interface ClockSlot {
    /** The clock to read the moment from: the outside clock while one is attached, else the view's own. */
    readonly clock: FamilyClock;
    /** True while an outside clock is attached. */
    readonly attached: boolean;
    /** Follow an outside clock. The view's own clock is let go; its listeners now hear the outside one. */
    attach(outside: FamilyClock): void;
    /** Let go of the outside clock and make an own clock that starts from the moment, the speed and the pause the outside one had. Returns it. Nothing happens when none is attached. */
    detach(): FamilyClock;
    /** Hear changes of whichever clock is in use, one subscription for the life of the slot. Returns the way to stop. */
    onChange(listener: (change: ClockChange) => void): () => void;
    /** Stop hearing the clock in use. */
    dispose(): void;
}
```

### ClockSource

*interface*. A clock's sources of time: the page's monotonic clock (`performance.now()`) and the wall clock (`Date.now()`), both in milliseconds.

```ts
interface ClockSource {
    /** The page's monotonic clock, from which the time that has passed is taken. */
    now(): number;
    /** The wall clock, for a clock that follows the real time (`"now"` at speed 1). */
    wall(): number;
    /** True while the tab is hidden: a hidden tab sends no `"tick"`. Left out, the document's `visibilityState` is read when there is one. */
    hidden?(): boolean;
}
```

### FamilyClock

*interface*. The clock `createFamilyClock` returns.

```ts
interface FamilyClock {
    /** The moment as of the last look, in milliseconds since 1970 (UTC, as JavaScript counts). */
    readonly time: number;
    /** Game seconds for each real second: 1 is real time, negative runs backwards. Kept while paused. */
    readonly speed: number;
    /** True while the moment moves: not paused, and the speed is not 0. */
    readonly running: boolean;
    /** True once the reader (or a link) has chosen the speed: from then on `openAt` leaves it alone. */
    readonly touched: boolean;
    /** Bring the moment up to the page's clock at `now` and return it: the time that really passed since the last look, at the speed it ran at, however few frames were drawn. A paused clock keeps its moment. */
    advance(now?: number): number;
    /** Set the moment: milliseconds since 1970, or `"now"` to follow the wall clock. Starts the count again from there. */
    set(time: number | "now", now?: number): void;
    /** The reader chooses the speed. The time up to this moment is calculated at the old speed first. From now on `openAt` leaves the speed alone. */
    setSpeed(speed: number, now?: number): void;
    /** Run from the moment held. A speed of 0 comes back to the speed the clock opened at (1 if it had none). */
    play(now?: number): void;
    /** Hold the moment; the speed is kept. */
    pause(now?: number): void;
    /**
     * The speed a body first shows its motion at: the speed that the body in focus asks for. It is taken only while the reader has not touched the speed, so moving the focus from the Earth to Mars
     * changes the pace of a clock nobody has set, and never of one somebody has. Returns whether it was taken. It does not start or stop the clock.
     */
    openAt(speed: number, now?: number): boolean;
    /** Hear every change: a tick at most 4 a second (none while paused or in a hidden tab), and each `set`, speed change, play and pause at once. Returns the way to stop. */
    onChange(listener: (change: ClockChange) => void): () => void;
}
```

### FamilyClockOptions

*interface*. What `createFamilyClock` starts from. Every part is optional: with none, the clock starts at the real time, running, at speed 1.

```ts
interface FamilyClockOptions {
    /** The moment to start from, in milliseconds since 1970, or `"now"` (the default) to follow the wall clock. A link that names a time is obeyed. */
    start?: number | "now";
    /** The speed the reader or a link chose. Left out, the clock opens at `openingSpeed` and the speed is still the reader's to choose. */
    speed?: number;
    /** The speed the body in focus opens at, in game seconds for each real second (1). */
    openingSpeed?: number;
    /** Start paused (a link that names a pause). Left out, the clock runs, unless `reducedMotion` says to wait. */
    paused?: boolean;
    /** The reader asked for reduced motion: open paused with Play ready (the speed is the opening speed, kept for Play). Left out, the browser's `prefers-reduced-motion` is read. A link's `paused` wins. */
    reducedMotion?: boolean;
    /** The page's clocks; the browser's by default (a test passes its own, such as one that gives five frames a second). */
    source?: ClockSource;
    /** Most often a `"tick"` is sent, in milliseconds (250, which is 4 a second). */
    tickMs?: number;
}
```

## `@johnmorrisdotca/kazoku-ui/stack-layout`

2 values and 2 types.

```js
import { seededRandom, stackLayout } from '@johnmorrisdotca/kazoku-ui/stack-layout';
```

### seededRandom

*function*. A stream of numbers in [0, 1) fixed by a seed (mulberry32).

```ts
function seededRandom(seed: number): () => number;
```

### stackLayout

*function*. The places of the cards of a stack of `count`, bottom first: the cards under the top one (at most `depth` of them), and the top card's own place last when `top` is set.

```ts
function stackLayout(count: number, options?: StackLayoutOptions): StackPlace[];
```

### StackLayoutOptions

*interface*

```ts
interface StackLayoutOptions {
    /** From 0 (squared up) to 1 (very messy). 0.3 unless said. */
    messiness?: number;
    /** The stack's own seed: the same seed lays the same stack the same way. 1 unless said. */
    seed?: number;
    /** How many cards under the top one are laid out at most, so a stack of 52 costs no more than one of 11. 10 unless said. */
    depth?: number;
    /** Whether the list ends with the top card's own place. False (the default) lists only the cards under it, for a top card that is live and lies square. */
    top?: boolean;
    /** For a stack drawn without a real thickness: how many card widths each card below the top sits further down (and 0.6 of that across), so a neat stack still shows its edge. 0 (the default) adds nothing. */
    edge?: number;
}
```

### StackPlace

*interface*. Where one card lies.

```ts
interface StackPlace {
    /** Across, in card widths from where a square card lies. */
    x: number;
    /** Down, in card widths. */
    y: number;
    /** Turn in degrees. */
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

*function*. Make a pan and zoom controller.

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

*function*. A wheel's turn as a zoom factor: 0.2% for each pixel, so a notch of 100 is about 1.22 and the opposite notch undoes it. A wheel that counts in lines (`deltaMode` 1) or pages (2) is scaled to pixels first.

```ts
function wheelFactor(deltaY: number, deltaMode?: number, height?: number): number;
```

### zoomAbout

*function*. The view after multiplying the zoom by `factor` about the point (`px`, `py`), in CSS pixels from the element's middle: the content under that point stays under it. The zoom is held

```ts
function zoomAbout(view: PanZoomView, factor: number, px: number, py: number, min: number, max: number): PanZoomView;
```

### PanZoomController

*interface*

```ts
interface PanZoomController {
    /** The view now (a copy). */
    readonly view: Readonly<PanZoomView>;
    readonly minZoom: number;
    readonly maxZoom: number;
    /** Change part of the view; the zoom is held inside the limits. */
    set(view: Partial<PanZoomView>): void;
    /** Move the content by pixels. */
    panBy(dx: number, dy: number): void;
    /** Multiply the zoom by `factor` about a point in CSS pixels from the middle of the element (the middle if left out). */
    zoomBy(factor: number, about?: {
        x: number;
        y: number;
    }): void;
    /** Go back to the home view. */
    reset(): void;
    /** Listen on `element`. It sets `touch-action: none` on it (put back by the returned function) so a finger pans instead of scrolling the page. Returns a function that takes the listeners off. */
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
    /** The view to start from and to go back to on `reset` (default `{ x: 0, y: 0, zoom: 1 }`). */
    home?: Partial<PanZoomView>;
    /** The plain wheel (default `"zoom"`). */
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

*type*. What the plain wheel does: `"zoom"` zooms about the pointer, as a map page does; `"modifier"` zooms only with Ctrl or Command held (a trackpad's pinch always arrives so) and lets the page scroll otherwise, as the 3D parts do; `"none"` leaves the wheel alone.

```ts
type PanZoomWheel = "zoom" | "modifier" | "none";
```

## `@johnmorrisdotca/kazoku-ui/body-label`

9 values and 11 types.

```js
import { BODY_LABEL_FACE_WIDTH, BODY_LABEL_FONT, BODY_LABEL_FONT_BYTES, BODY_LABEL_HEIGHTS, BODY_LABEL_MAX_LATITUDE, bodyLabelFacing, bodyLabelLayout, createBodyLabel, loadBodyLabelFont } from '@johnmorrisdotca/kazoku-ui/body-label';
```

### BODY_LABEL_FACE_WIDTH

*constant*. The most of the equator one copy of a name may cover, in degrees. Wider than this, the ends cross the limb and the body hides them (a planet shows the first letters, a letter sticks out of a small moon).

```ts
const BODY_LABEL_FACE_WIDTH = 64;
```

### BODY_LABEL_FONT

*constant*. The family's default font for a name on a globe, Microma JP (Michroma with kana, SIL Open Font License 1.1), loaded by `loadBodyLabelFont`.

```ts
const BODY_LABEL_FONT = "Microma JP";
```

### BODY_LABEL_FONT_BYTES

*constant*. The font file's size in bytes, for a page that weighs what it loads.

```ts
const BODY_LABEL_FONT_BYTES = 46360;
```

### BODY_LABEL_HEIGHTS

*constant*. The letters' height in degrees of latitude for each size.

```ts
const BODY_LABEL_HEIGHTS: Readonly<Record<BodyLabelSize, number>>;
```

### BODY_LABEL_MAX_LATITUDE

*constant*. The farthest from the equator a name is written, in degrees: beyond it the letters would be stretched too far along a short circle.

```ts
const BODY_LABEL_MAX_LATITUDE = 70;
```

### bodyLabelFacing

*function*. For a name that keeps facing the reader: the turn about the body's axis, in radians, that brings the name's middle (`longitude`) round to the camera, given the camera's

```ts
function bodyLabelFacing(x: number, z: number, longitude?: number): number;
```

### bodyLabelLayout

*function*. Lay the name out on the globe. A name too long for its share of the circle, or wider than `BODY_LABEL_FACE_WIDTH`, is made smaller until the whole word stays on the facing side, so two copies never meet and the limb does not hide the ends.

```ts
function bodyLabelLayout(input: BodyLabelLayoutInput): BodyLabelLayout;
```

### createBodyLabel

*function*. Write a body's name on its globe. The label is a child of the globe, so it turns with it; with `facing` it turns back to the reader in `update`.

```ts
function createBodyLabel(three: BodyLabelThree, options: BodyLabelOptions): BodyLabel;
```

### loadBodyLabelFont

*function*. Load Microma JP into the page (once; again does nothing) and resolve its family name, for `createBodyLabel`'s `font`. Give `url` to load it from your own copy.

```ts
function loadBodyLabelFont(url?: string | URL): Promise<string>;
```

### BodyLabel

*interface*. The label `createBodyLabel` returns.

```ts
interface BodyLabel {
    /** The mesh: add it to the body's turning globe (`globe.add(label.object)`). */
    readonly object: BodyLabelObject;
    /** Resolves once the name is drawn in its own font (at once when the font is already loaded). Draw the view again then. */
    readonly ready: Promise<void>;
    /** The layout now: the band and each copy's place. */
    readonly layout: BodyLabelLayout;
    /** The settings now. */
    readonly options: Readonly<Required<BodyLabelOptions>>;
    /**
     * Call it before a draw, with the camera and the body's radius on screen in CSS pixels (left out: always shown). It hides the label below `minRadiusPx` and, with
     * `facing`, turns it to the camera. Returns true when something changed, so the host knows the view needs drawing. It allocates nothing and redraws no texture.
     */
    update(camera: BodyLabelCamera, radiusPx?: number): boolean;
    /** Change settings. The texture is drawn again only when the text, font, look, size, repeat, latitude or longitude changed; strength alone does not. */
    set(options: Partial<BodyLabelOptions>): void;
    /** Free the texture, the material and the geometry. Take the object out of the scene first. */
    dispose(): void;
}
```

### BodyLabelCamera

*interface*. A camera, as `update` reads it.

```ts
interface BodyLabelCamera {
    getWorldPosition(target: never): unknown;
}
```

### BodyLabelLayout

*interface*. The band and the copies in it.

```ts
interface BodyLabelLayout {
    /** The band's middle, degrees. */
    latitude: number;
    /** The letters' height, degrees of latitude (an em: the font size). */
    height: number;
    /** How much wider than on the equator a degree of text is drawn here, so the letters keep their shape on the shorter circle: 1 / cos(latitude). */
    stretch: number;
    spans: BodyLabelSpan[];
}
```

### BodyLabelLayoutInput

*interface*. What the layout needs: the text's width in ems (from the page's font), and the settings.

```ts
interface BodyLabelLayoutInput {
    /** The text's width over its font size, as the font draws it (`measureText(text).width / fontPx`). */
    widthEm: number;
    /** The middle of the band, degrees; 0 is the equator. Kept within ±70. */
    latitude?: number;
    /** Where the (first) name is centred, degrees east. */
    longitude?: number;
    repeat?: BodyLabelRepeat;
    size?: BodyLabelSize;
}
```

### BodyLabelLook

*type*. How the letters lie on the surface: pale paint (the default), a lightening etch, an outline, or burned in (darker).

```ts
type BodyLabelLook = "painted" | "etched" | "outline" | "burned";
```

### BodyLabelObject

*interface*. What of the label's three `Mesh` a host touches.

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
    /** The name as it is to be written (pass capitals for the family's look: `EARTH`, `地球`). */
    text: string;
    /** A CSS font family the page has loaded. Default Microma JP. */
    font?: string;
    /** The family for the letters `font` has none of (kanji: `"Noto Sans JP"`). Default none: the page's sans (`system-ui`). */
    fallbackFont?: string;
    look?: BodyLabelLook;
    /** How strongly it shows, 0 to 1. Default 0.5. */
    strength?: number;
    repeat?: BodyLabelRepeat;
    /** The band's latitude in degrees; 0, the equator, is the default. */
    latitude?: number;
    /** Where the (first) name is centred, degrees east in the body's own frame. */
    longitude?: number;
    size?: BodyLabelSize;
    /** True: the name keeps facing the reader while the body turns under it. */
    facing?: boolean;
    /** The globe's radius in its mesh's own units. Default 1. */
    radius?: number;
    /** No label while the body is drawn smaller than this many CSS pixels in radius. Default 24. */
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
    /** Its middle, degrees east, within [0, 360). */
    centre: number;
    /** How far it runs along the band, degrees of longitude. */
    width: number;
}
```

### BodyLabelThree

*interface*. The few shapes of three.js the label uses. Any three of the right shape fits; nothing here imports it.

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

*function*. One scene, one camera and one clock from many packages' layers, on the shared renderer's one WebGL context (one context for the page, not one for each package).

```ts
function composeScene(three: SceneThree, options: ComposeOptions): ComposedScene;
```

### fitDistanceKm

*function*. How far from a body's centre a camera must be for the whole body to fill the view across, in kilometres (a little beyond, so it does not touch the edge).

```ts
function fitDistanceKm(radiusKm: number, fovDeg: number, margin?: number): number;
```

### lengthKm

*constant*. The length of an offset.

```ts
const lengthKm: (a: Vec3Km) => number;
```

### lowPrecisionSun

*function*. Where the Sun is, geocentric, in the SPX frame, in kilometres: the Astronomical Almanac's low-precision formula (about 0.01 degrees from 1950 to 2050). A host with wakusei-planets' `frameAt`

```ts
function lowPrecisionSun(ms: number): Vec3Km;
```

### orbitOffsetKm

*function*. Where the camera is, as an offset from what it looks at: `distanceKm` away, `yaw` degrees round the north axis (0 looks from +z), `tilt` degrees above the equator.

```ts
function orbitOffsetKm(distanceKm: number, yawDeg: number, tiltDeg: number): Vec3Km;
```

### placeInFrame

*function*. Put an object where a body is, relative to the frame's floating origin: `position = (place - focus) / unit`, `scale = sizeKm / unit`. The one line each layer writes, so none of them

```ts
function placeInFrame(object: Object3DLike, placeKm: Vec3Km, frame: Pick<SceneFrame, "focusKm" | "unitKm">, sizeKm?: number): Vec3Km;
```

### planSlices

*function*. Two depth slices, not a logarithmic depth buffer (which a custom shader does not follow without editing). The bodies are dealt into a near slice (those whose nearest surface is within `ratio`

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

*constant*. Where a layer's sky sits, in scene units from the origin (the host's sky camera sees 1 to 1000).

```ts
const SKY_RADIUS = 100;
```

### subKm

*constant*. `a - b`.

```ts
const subKm: (a: Vec3Km, b: Vec3Km) => Vec3Km;
```

### CameraLike

*interface*. What of a three `PerspectiveCamera` the host uses.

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

*interface*. An item for the shared renderer, with the camera, the clock and the layers a page drives it with.

```ts
interface ComposedScene extends Item3D {
    readonly clock: FamilyClock;
    readonly layers: readonly SceneLayer[];
    /** Every layer's bodies. */
    readonly bodies: readonly SceneBody[];
    readonly camera: SceneCamera;
    /** The last frame every layer was told, if one was drawn. */
    readonly frame: SceneFrame | undefined;
    readonly stats: SceneStats;
    /** Draw again when the clock is set, played, paused or its speed changes, and when the camera moves. Give it the renderer's `View`. Returns the way to stop. */
    bind(view: {
        invalidate(): void;
    }): () => void;
    /** The layers' credits, each once. */
    credits(): readonly Credit[];
    /** Let go of every layer. The renderer lets go of the scenes it built; the layers are the page's to dispose, once, here. */
    dispose(): void;
}
```

### ComposeOptions

*interface*. What `composeScene` is made from.

```ts
interface ComposeOptions {
    /** The layers, in the order they are added: each package's `create…Layer`. */
    layers: readonly SceneLayer[];
    /** The one clock. Every layer reads its moment from here. */
    clock: FamilyClock;
    /** The body in focus at first (the first body of the first layer). */
    focus?: string;
    /** Where the camera starts (the distance that fits the focused body, yaw 0, tilt 15, a field of view of 40 degrees). */
    camera?: Partial<Omit<SceneCameraState, "focus">>;
    /** Where the Sun is at a moment, in the SPX frame, in kilometres: wakusei-planets' `frameAt` times the astronomical unit. `lowPrecisionSun` when left out. */
    sun?: (ms: number) => Vec3Km;
    /** Kilometres to a scene unit: a number, or a function of the focused body (its radius by default, so the focused body is about a unit across and the camera a few units away). */
    unitKm?: number | ((focus: SceneBody) => number);
    /** See `planSlices` (1000). */
    ratio?: number;
    /** See `planSlices` (0.00001 km). */
    minNearKm?: number;
    /** What the renderer shares a still by. */
    key?: string;
}
```

### Credit

*interface*. One credit for the page's credit line: what data or work the layer draws on.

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

*interface*. A range of the camera's depth that some bodies are drawn in, with the depth buffer cleared before it.

```ts
interface DepthSlice {
    ids: readonly string[];
    /** The near and far planes of this pass, in kilometres. */
    nearKm: number;
    farKm: number;
}
```

### Object3DLike

*interface*. What of a three `Object3D` the host touches.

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
    /** A name that is the layer's own and unique on the page (`"earth"`, `"moon"`, `"mars"`). */
    readonly id: string;
    /** The body's own axes, +y its north pole, with everything of the body inside it (its lights too). The layer places and turns it in `update`; the host adds it to the scene and switches `visible` for each depth slice. */
    readonly root: Object3DLike;
    /** The body's bounding radius in kilometres, atmosphere included: the host slices depth with it and finds the nearest surface. */
    readonly radiusKm: number;
    /** The speed, in game seconds for each real second, at which this body's motion first shows. The clock opens at it while this body is in focus, until the reader sets a speed. */
    readonly openingSpeed: number;
    /** Where the body's centre is at the moment `ms` (milliseconds since 1970), in the SPX frame, in kilometres. Pure: the host asks it once a frame for the focus and the depth slices. */
    placeKm(ms: number): Vec3Km;
}
```

### SceneCamera

*interface*. The camera of a composed scene, kept outside any one built scene so it survives the renderer's rebuilds (a still, a view that lets go and comes back).

```ts
interface SceneCamera {
    /** A copy of where the camera is. */
    readonly state: Readonly<SceneCameraState>;
    /** Change any of it. The bound view is drawn again; nothing is drawn if nothing changed. */
    set(change: Partial<SceneCameraState>): void;
    /** Put another body in focus: the origin moves to it, the camera takes the distance that fits it unless `change` says another, and the clock opens at that body's opening speed if the reader has not set one. */
    focusOn(id: string, change?: Partial<Omit<SceneCameraState, "focus">>): void;
    /** Turn, tip and zoom from the view controls' state (`event.detail` of `kazoku-viewchange`). Zoom 1 fits the focused body in the view; the camera never goes inside it. */
    look(look: SceneLook): void;
    /** The distance at which the body fills the view (the focused body's by default), in kilometres. */
    fitKm(id?: string): number;
    /** Hear every change of the camera. Returns the way to stop. */
    onChange(listener: (state: Readonly<SceneCameraState>) => void): () => void;
}
```

### SceneCameraState

*interface*. Where the camera is: orbiting the centre of the focused body.

```ts
interface SceneCameraState {
    /** The id of the body in focus: the scene's origin is held on its centre. */
    focus: string;
    /** From the body's centre to the camera, in kilometres. */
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

*interface*. What the host tells every layer each frame.

```ts
interface SceneFrame {
    /** The clock's moment, in milliseconds since 1970: the same number for every layer in one draw. */
    ms: number;
    /** The point the scene's origin is held on, in kilometres: the focused body's centre. Layers set `position = (place - focusKm) / unitKm`. */
    focusKm: Vec3Km;
    /** Kilometres to a scene unit this frame. A layer sets `scale` to a size in kilometres over this. */
    unitKm: number;
    /** Where the Sun is, in kilometres, for whoever needs light. */
    sunKm: Vec3Km;
    /** Where every body's centre is at `ms`, by id (the host asked each body's `placeKm` once). */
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

*interface*. What a package gives a host: its bodies, an optional sky, and how to move them to a frame.

```ts
interface SceneLayer {
    readonly id: string;
    readonly bodies: readonly SceneBody[];
    /** Drawn at infinity, first, with no depth (the stars): points at `SKY_RADIUS` scene units from the origin. The host draws it with a camera at the origin that turns with the view and never moves. */
    readonly sky?: Object3DLike;
    /** Place and turn the bodies for this frame. Return true while something still moves on its own (a clock-driven layer returns false: the host redraws while the clock runs). */
    update(frame: SceneFrame): boolean;
    /** What the layer draws on, for the page's credit line. */
    credits(): readonly Credit[];
    dispose(): void;
}
```

### SceneLike

*interface*. What of a three `Scene` the host uses.

```ts
interface SceneLike {
    add(object: Object3DLike): unknown;
    remove(object: Object3DLike): unknown;
}
```

### SceneLook

*interface*. What the view controls (or a test) say about the look: `yaw`, `tilt` and `zoom` as `<kazoku-view-controls>` reports them.

```ts
interface SceneLook {
    /** Degrees the body is turned about its north axis, as the view controls count them: a drag to the right turns the near face to the right, so the camera goes round the other way. */
    yaw?: number;
    tilt?: number;
    /** 1 fits the focused body in the view; 2 is twice as close. */
    zoom?: number;
}
```

### SceneStats

*interface*. What the composed scene counted, for a test or a page's numbers.

```ts
interface SceneStats {
    /** Frames computed and told to the layers. */
    frames: number;
    /** Passes drawn: the sky, then each slice. */
    passes: number;
    /** The depth slices of the last frame, far first. */
    slices: readonly DepthSlice[];
}
```

### SceneThree

*interface*. What of the `three` module the host uses.

```ts
interface SceneThree {
    Scene: new () => SceneLike;
    PerspectiveCamera: new (fov: number, aspect: number, near: number, far: number) => CameraLike;
}
```

### SliceBody

*interface*. One body as the depth planner sees it.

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
    /** A body belongs to the near slice when its nearest surface is within this many times the nearest surface of all (1000). */
    ratio?: number;
    /** The nearest a near plane may be, in kilometres (0.00001, a centimetre). */
    minNearKm?: number;
}
```

### Vec3Km

*type*. A place or an offset in the SPX frame, in kilometres, as float64 numbers (never float32 scene units): J2000 equatorial, x to the vernal equinox, y to the celestial north pole, z = minus the equatorial y.

```ts
type Vec3Km = readonly [number, number, number];
```

## `@johnmorrisdotca/kazoku-ui/print`

29 values and 23 types.

```js
import { bodyRoom, buildSheet, cutMarks, DEFAULT_LAYOUT, DEFAULT_MARGIN_MM, fitToPage, isoDate, languageOf, LAYOUT_ATTRIBUTES, layoutFromSheet, layoutOf, MAX_BYTES, MIN_MARGIN_MM, openPrintView, PAGE_NAMES, pageOf, PAGES, pageSize, printableSize, printCss, printSheet, qrMatrix, qrSvg, ROOT_ATTRIBUTE, ROOT_CLASS, tilePoster, TYPE_PRESETS, WORDS, wordsFor } from '@johnmorrisdotca/kazoku-ui/print';
```

### bodyRoom

*function*. The width and height of `.kazoku-body` on each page `buildSheet(options)` would make (one for each of `options.pages`, or one), as the browser lays them out. The first page is shorter than the

```ts
function bodyRoom(options: SheetOptions, doc?: Document): PageSize[];
```

### buildSheet

*function*. The sheet: one `.kazoku-sheet` holding a `.kazoku-page` for each page (or each tile of a poster). It carries its layout in data attributes. Add `printCss(layout)` once to the page and the sheet looks the same on screen and on paper.

```ts
function buildSheet(options: SheetOptions, doc?: Document): HTMLElement;
```

### cutMarks

*function*. The cut marks of one page, in millimetres from the page's top left: at each corner of the printable window, one line along each edge pointing out into the margin, kept off the window by `gapMm`.

```ts
function cutMarks(page: PageName, orientation?: Orientation, marginMm?: number, lengthMm?: number, gapMm?: number): Segment[];
```

### DEFAULT_LAYOUT

*constant*

```ts
const DEFAULT_LAYOUT: Layout;
```

### DEFAULT_MARGIN_MM

*constant*. Half an inch. Home printers cannot print right to the edge (most stop 3 to 6 mm short), so nothing the sheet needs sits nearer than this.

```ts
const DEFAULT_MARGIN_MM = 12.7;
```

### fitToPage

*function*. Scales a picture to the printable area of a page, keeping its shape, and says which turn of the page suits it. Throws a RangeError for a picture of no size or margins that leave no area.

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

*constant*. The attributes that record the layout on a sheet, so `printSheet` can read it back.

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

*function*. The layout a sheet was built with, read back from its data attributes.

```ts
function layoutFromSheet(sheet: Element): Layout;
```

### layoutOf

*function*. A layout from whatever was given: a name that is not a page, an orientation or a type that is not one, or a margin under the least falls back.

```ts
function layoutOf(given?: Partial<Layout>): Layout;
```

### MAX_BYTES

*constant*. The most bytes of text one code holds at level M.

```ts
const MAX_BYTES: number;
```

### MIN_MARGIN_MM

*constant*. The least margin allowed; a smaller one is raised to it, so a sheet never loses its edge on a home printer.

```ts
const MIN_MARGIN_MM = 8;
```

### openPrintView

*function*. Makes the print-only view of a sheet (a copy of it) and the page rules for its paper. Call `close` when done; a view already open is closed first.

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

*function*. The whole page, turned for the orientation.

```ts
function pageSize(page: PageName, orientation?: Orientation): PageSize;
```

### printableSize

*function*. What is left inside the margins.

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

*function*. The modules of a QR code for some text (UTF-8, level M, the smallest version that holds it): `true` is dark. Throws a RangeError for more than `MAX_BYTES` bytes.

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

*function*. How many pages a poster needs and which part of it each page prints. Throws a RangeError for a poster of no size or an overlap as big as a page's window.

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
    /** The picture's size once scaled: the largest that fits the printable area with its shape kept. */
    widthMm: number;
    heightMm: number;
    /** The scaled size over the given size. */
    scale: number;
    /** Where the scaled picture sits to be centred in the printable area, from the area's top left. */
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
    /** `"auto"` (the default) takes the turn that makes the picture larger. */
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
    /** What is printed: any node (an SVG is best; a canvas does not survive being copied). Copied once for each page. */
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
    /** How much of one page's picture is repeated on the next, so the pages can be glued over each other. 10 mm by default. */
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
    /** The window on each page: the printable area, which shows this much of the poster. */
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
    /** What to call instead of `window.print`, for tests. */
    print?: () => void;
}
```

### PrintView

*interface*

```ts
interface PrintView {
    /** The print-only copy, a child of `<body>`: hidden on screen, the only thing on paper. */
    root: HTMLElement;
    /** Removes the copy, the style and the mark on `<html>`. */
    close(): void;
}
```

### PrintWords

*interface*

```ts
interface PrintWords {
    /** The label before the underline a child writes a name on. */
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
    /** Light modules around the code, in modules (the standard asks for 4). */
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
    /** More boxes after those, each a label and a value. */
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
    /** The header's first line, such as the family's name; passed in, never built in. */
    brand?: string;
    packageName?: string;
    title: string;
    /** The "Name: ____" label and underline in the header (on by default; the name is `nameBox` for history, it is a line, not a box). */
    nameBox?: boolean;
    /** The info box under the header of the first page. */
    info?: SheetInfo;
    credits?: string;
    version?: string;
    /** A Date is written as YYYY-MM-DD; a string is written as it is. */
    date?: Date | string;
    /** The address to print: as a QR code and as text. Too long for a QR code, it is printed as text only. */
    address?: string;
    /** What each page holds, one node for each page. */
    pages?: Node[];
    /** A poster to tile over pages instead. */
    poster?: Poster;
    /** On a poster, the address as text and a small QR code in the bottom margin of the tile pages: all of them, or the first and the last. Needs `address`. Off by default. */
    tileFooter?: TileFooter;
    /** Whether the page number is printed (on sheet pages and tile pages alike). `"many"` leaves it off a one-page sheet, such as a certificate. */
    pageNumber?: PageNumber;
    /** Words to use instead of the built-in ones, for one or more keys. */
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
    /** Where this page's window starts on the poster, in millimetres from its top left. */
    xMm: number;
    yMm: number;
    /** How much of this page's picture is repeated on the page to its right, and the page below (0 for the last column and row): the glue strips. */
    overlapRightMm: number;
    overlapBottomMm: number;
}
```

### TileFooter

*type*. `"all"`: every tile page carries the address and its QR code in the bottom margin; `"ends"`: the first and the last only; `"none"` (the default): neither.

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
    /** The names a sheet prints (a planet, a country), in `.kazoku-name`. Never under 24 pt for `kid`. */
    namePt: number;
    bodyPt: number;
    /** Credits, version, address: the fine print. */
    smallPt: number;
    /** How thick the sheet's own lines are (the header's rule, the info box, the Name underline). `kid` is 1.2 mm: clearly drawn for a child's eye, and light enough that the page is not dominated by black; `normal` is 0.4 mm. */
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

*function*. Free what a loaded model holds (its geometries, materials and the textures of those), for a `dispose` that frees a whole scene. Duck-typed, so it needs no three.js import.

```ts
function disposeDeep(root: unknown): void;
```

### MAX_FPS

*constant*. Most draws of one job in a second (30): the family's rule for live 3D. A 60 Hz screen draws every second frame, a 120 Hz screen every fourth.

```ts
const MAX_FPS = 30;
```

### MAX_PIXELS

*constant*. Most pixels a canvas may hold.

```ts
const MAX_PIXELS = 6000000;
```

### MAX_RATIO

*constant*. Most device pixels to a CSS pixel; a ratio of 3 or 4 adds detail nobody sees on a moving 3D view.

```ts
const MAX_RATIO = 2;
```

### MAX_SIDE

*constant*. Most pixels along one side (a common GPU texture limit).

```ts
const MAX_SIDE = 4096;
```

### MAX_STILL_SIDE

*constant*. Most pixels along the long side of a still a host may ask for with `data-still-size` (2048 by 2048 is 4.2 million pixels, inside `MAX_PIXELS`).

```ts
const MAX_STILL_SIDE = 2048;
```

### pixelRatioFor

*function*. The pixel ratio for a canvas of `width` by `height` CSS pixels: the device's ratio, at most `maxRatio`, lowered until the canvas fits `maxPixels` and

```ts
function pixelRatioFor(width: number, height: number, deviceRatio: number, limits?: PixelLimits): number;
```

### STILL_BYTES

*constant*

```ts
const STILL_BYTES: number;
```

### stillAskedFor

*function*. The `data-still-size` a view's host asks for: its own, else the nearest ancestor's, going up out of shadow roots to the element that holds them (a custom element

```ts
function stillAskedFor(host: StillNode | null | undefined): string | null;
```

### stillKeyFor

*function*. The still cache's key for a thing at a size: the thing's own key at the renderer's own size (as before), and `key@side` at any other, so one thing at two sizes is two pictures.

```ts
function stillKeyFor(key: string, side: number, base: number): string;
```

### stillSideFor

*function*. The long side of a still, in pixels: the host's `data-still-size` (`stillAskedFor`) if it is a number above 0, rounded, at least 16 and at most `MAX_STILL_SIDE` and the renderer's side

```ts
function stillSideFor(asked: string | null | undefined, base: number, limits?: PixelLimits): number;
```

### AssetCache

*interface*

```ts
interface AssetCache {
    /** The asset for `key`, made by `make` the first time. Every `acquire` needs a `release` of the same key (a scope does that for you). `dispose` is kept from the first ask. */
    acquire<T>(key: string, make: () => T, dispose?: (value: T) => void): T;
    release(key: string): void;
    scope(): AssetScope;
    /** Dispose every asset now, used or not (the page is done with the renderer). */
    clear(): void;
    stats(): AssetCacheStats;
}
```

### AssetCacheOptions

*interface*

```ts
interface AssetCacheOptions {
    /** Milliseconds an asset with no users is kept before it is disposed (1000). 0 disposes at once. */
    lingerMs?: number;
    timers?: Timers;
}
```

### AssetCacheStats

*interface*

```ts
interface AssetCacheStats {
    /** Assets held, with or without users. */
    entries: number;
    /** Users of assets, in all. */
    refs: number;
    /** Asks answered from the cache. */
    hits: number;
    /** Asks that made the asset. */
    misses: number;
    /** Assets disposed. */
    disposed: number;
}
```

### AssetScope

*interface*. What one view takes: it asks for assets through its scope and lets all of them go with one `release()`.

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
    /** Take every geometry, material, texture and model through here: they are shared by key and released when the view lets go. */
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

*interface*. What of three's `WebGLRenderer` the renderer uses.

```ts
interface GLRenderer {
    readonly domElement: HTMLCanvasElement;
    setPixelRatio(ratio: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: unknown, camera: unknown): void;
    /** Whether `render` clears the canvas first (three's `autoClear`, true). A scene that draws its own passes (`Scene3D.render`) turns it off after the first and puts it back. */
    autoClear?: boolean;
    /** Clear the depth buffer only, so a later pass draws over an earlier one whatever its depth. */
    clearDepth?(): void;
    dispose(): void;
    forceContextLoss(): void;
}
```

### Item3D

*interface*. The package's adapter for one kind of thing: the scene for it and its framing.

```ts
interface Item3D<T extends ThreeLike = ThreeLike> {
    /** What the item looks like, for its still and for the cache: items with the same key share one picture. */
    key: string;
    build(context: BuildContext<T>): Scene3D | Promise<Scene3D>;
}
```

### Job

*interface*

```ts
interface Job {
    /** Draw once. `dt` is seconds since this job's last draw while it kept animating, else 0. A job is drawn at most `MAX_FPS` times a second: one asked for sooner waits for the frame that is a gap after its last draw. Return true to be drawn again next frame (an animation); anything else leaves it at rest. */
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
    /** WebGL contexts made over the page's life: 1, unless the page let it go while hidden. */
    contexts: number;
    /** Draws of live views. */
    draws: number;
    /** Stills made. */
    snapshots: number;
    live: boolean;
    lost: boolean;
    /** The canvas's size in device pixels now. */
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

*interface*. A scene ready to draw, made by an item's `build`. Everything but `scene` and `camera` is optional.

```ts
interface Scene3D {
    scene: unknown;
    camera: unknown;
    /**
     * Draw the view yourself, in as many passes as it takes (a sky, then far bodies, then near ones with the depth cleared between). Left out, the renderer draws `scene` with `camera` in one pass.
     * It is called for each draw of the live view and for the view's still, after `update`; use `gl.autoClear` and `gl.clearDepth()` between passes and put `autoClear` back.
     */
    render?(gl: GLRenderer): void;
    /** Called before each draw while the view is live. Return true while something is moving; the view is then drawn again next frame, else it rests. */
    update?(dt: number, now: number): boolean | void;
    /** The view's size in CSS pixels changed (set the camera's aspect). */
    resize?(width: number, height: number): void;
    /** Free what only this scene owns. Shared assets are freed by the cache. */
    dispose?(): void;
}
```

### Scheduler

*interface*

```ts
interface Scheduler {
    /** Ask for a draw. Asking again before it happens changes nothing. */
    invalidate(job: Job, priority?: Priority): void;
    /** Forget a job (a view that is gone). */
    remove(job: Job): void;
    /** Stop asking for frames (nothing can see the views). Counts, so pauses nest. Drawing resumes when the last is undone. */
    pause(): void;
    resume(): void;
    readonly paused: boolean;
    /** True while a frame is requested and has not run yet. */
    readonly pending: boolean;
    readonly stats: SchedulerStats;
}
```

### SchedulerOptions

*interface*

```ts
interface SchedulerOptions {
    clock?: FrameClock;
    /** Most jobs drawn in one frame (2). */
    maxDraws?: number;
    /** Milliseconds after which no further job is started in a frame (10). A job already started is finished. */
    budgetMs?: number;
}
```

### SchedulerStats

*interface*

```ts
interface SchedulerStats {
    /** Animation frames asked for. */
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
    /** Let go of everything: views, the context, the assets and the stills. */
    dispose(): void;
}
```

### SharedRendererOptions

*interface*

```ts
interface SharedRendererOptions<T extends ThreeLike = ThreeLike> {
    /** `() => import("three")`: where three is loaded from, once, when a view first goes live or a still is first made. */
    load: () => Promise<T>;
    maxPixels?: number;
    maxSide?: number;
    maxRatio?: number;
    /** Longest side of a still, in pixels (320). */
    stillSize?: number;
    /** Decoded bytes the stills may hold (32 MB). */
    stillBytes?: number;
    /** Milliseconds an unused shared asset is kept (1000). */
    lingerMs?: number;
    /** Milliseconds out of sight, in a hidden tab, or with no view in focus (after `blur()`), after which the context is let go and the views show stills (30000). It comes back when a view takes the focus. */
    releaseMs?: number;
    /** Milliseconds a lost context is waited for before a new one is made (3000). A browser that never gives it back (iOS Safari under memory pressure) would leave the view black for good. A new context that cannot be made is tried again after twice as long, up to three times, then `onContext("unavailable")`. A rebuilt context is told as `"restored"`. */
    restoreMs?: number;
    antialias?: boolean;
    /** Called when the context is lost or restored, or WebGL is not available. */
    onContext?: (state: "lost" | "restored" | "unavailable") => void;
    clock?: FrameClock;
    document?: Document;
    /** Your own cache or scheduler, for a test or to share them. */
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
    /** What it costs in memory once decoded: width x height x 4. */
    bytes: number;
}
```

### StillCache

*interface*

```ts
interface StillCache {
    /** The picture for `key`, marked as just used. */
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
    /** The most decoded bytes the list may hold (32 MB). The picture just set is always kept. */
    maxBytes?: number;
    /** Called with a picture that leaves the list, to revoke its URL (`URL.revokeObjectURL` by default). */
    free?: (still: Still) => void;
    onEvict?: (key: string, still: Still) => void;
}
```

### StillNode

*interface*. What `stillAskedFor` needs of a node: an attribute, a parent, and the shadow root it is in (whose `host` is the next one up). Duck-typed so a test needs no DOM.

```ts
interface StillNode {
    getAttribute?(name: string): string | null;
    parentElement?: StillNode | null;
    getRootNode?(): object | null | undefined;
}
```

### ThreeLike

*interface*. What of the `three` module the renderer uses; the whole module is handed to `build`, so an adapter can use all of it.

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
    /** True while this view has the renderer's canvas and a scene. */
    readonly live: boolean;
    /** The scene while live. */
    readonly scene: Scene3D | undefined;
    /** Take the renderer. The view that had it goes back to its still. Resolves true when this view is live, false if another took it meanwhile or WebGL is not available. */
    focus(): Promise<boolean>;
    /** Give the renderer back (the view shows its still). With `freeze: true` the view's picture is the frame it was showing: it is drawn once more and read from the canvas in the same task, so no other picture shows in between and no scene is built again. Until the view takes the focus again it shows that frame (it may be let go, like any still, when the pictures outgrow `stillBytes`, and the view then shows its item's own still). */
    blur(options?: {
        freeze?: boolean;
    }): void;
    /** Draw this view at the next frame. Call it when the camera or the scene changed; nothing is drawn without it. */
    invalidate(): void;
    /** The view as it is now as a PNG, drawn once on demand whether or not it is in sight (a view scrolled out of sight draws nothing by itself). A live view is drawn again on its canvas; one that is not live is drawn in a scene made for this alone, at the host's size and the page's pixel ratio inside the pixel budget. Resolves `undefined` when WebGL is not available or the context is lost. Call it for a capture such as `toPng`, instead of reading the host's picture. */
    capture(): Promise<Blob | undefined>;
    /** Make the view's still if there is none (one at a time, from the same renderer) and show it. Call it when the view comes into sight. */
    showStill(): Promise<Still | undefined>;
    dispose(): void;
}
```

### ViewOptions

*interface*

```ts
interface ViewOptions {
    /** The `<img>` that shows the still. Left out, one is made inside the host. `null` shows no still. */
    still?: HTMLImageElement | null;
}
```

## `@johnmorrisdotca/kazoku-ui/testing`

27 values and 22 types.

```js
import { acquireBrowserLock, bestShift, browserLockStatus, browserQueueStatus, browserSlots, browserSlotStatuses, canvasSize, checkGestures, ciImagePlan, clearBrowserLock, COUNT_SCRIPT, drainGpu, drawCounts, GESTURE_NAMES, GESTURES, GPU_KINDS, gpuObjects, orderBrowserQueue, playwrightVersion, readCounts, runCiImage, setBrowserPriority, slotsFile, SOFTWARE_GL_ARGS, untilStill, withBrowserLock, withinPixelBudget } from '@johnmorrisdotca/kazoku-ui/testing';
```

### acquireBrowserLock

*function*. Take a browser slot, waiting while the machine's slots of that kind are all held. Only one headless browser should run natively at a time on a machine: with software

```ts
function acquireBrowserLock(options?: BrowserLockOptions): Promise<BrowserLock>;
```

### bestShift

*function*. The best shift of `after` against `before` (grey values, row by row, `w` by `h`): slide a window of `before` over `after` up to `reach` pixels each way. `zero` is how different they are with no shift.

```ts
function bestShift(before: ArrayLike<number>, after: ArrayLike<number>, w: number, h: number, reach: number, window?: [number, number, number, number]): {
    x: number;
    y: number;
    error: number;
    zero: number;
};
```

### browserLockStatus

*function*. Who holds the first native browser lock now, if anyone, and whether it is stale. For every slot, native and image, see `browserSlotStatuses`.

```ts
function browserLockStatus(options?: Pick<BrowserLockOptions, "maxAgeMs">): BrowserLockStatus;
```

### browserQueueStatus

*function*. The whole picture: every slot and who holds it and for how long, the waiters in the order they will be served, the priorities if any is set, and a warning when a holder has

```ts
function browserQueueStatus(options?: Pick<BrowserLockOptions, "maxAgeMs"> & {
    now?: number;
    alive?: (pid: number) => boolean;
}): BrowserQueueStatus;
```

### browserSlots

*function*. The slots this machine has, from `~/.config/kazoku-ui/browser-slots.json` (`{ "native": 1, "image": 4 }`). A missing or unreadable file, or a key that is not a number,

```ts
function browserSlots(): BrowserSlots;
```

### browserSlotStatuses

*function*. Every slot the machine has, native first and then image, with who holds it. It only looks.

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

*function*. Run the family's gesture check on one view. Each gesture is done with a real mouse and keyboard (two fingers with pointer events) and must change the view as the family's rule says;

```ts
function checkGestures(page: GesturePage, view: string, options?: GestureOptions): Promise<GestureReport[]>;
```

### ciImagePlan

*function*. The plan for one run: the image, the limits, the commands and the script, based on the repo's lockfile, `package.json` and the options. It only reads files.

```ts
function ciImagePlan(options: CiImageOptions): CiImagePlan;
```

### clearBrowserLock

*function*. Remove a stale browser lock by hand. A lock whose holder is still running stays unless `force` is true. Returns true when a lock file was removed. Every slot is looked at,

```ts
function clearBrowserLock(options?: Pick<BrowserLockOptions, "maxAgeMs"> & {
    force?: boolean;
}): boolean;
```

### COUNT_SCRIPT

*constant*. Install the counters in a page, before its own scripts run. A string, so `page.addInitScript(COUNT_SCRIPT)` takes it as it is.

```ts
const COUNT_SCRIPT: string;
```

### drainGpu

*function*. Wait until the graphics processor has finished everything the page asked it to draw, and say how long that took (ms). Software drawing (SwiftShader) is far slower

```ts
function drainGpu(page: PageLike): Promise<number>;
```

### drawCounts

*function*. The draw count and the animation-frame request count now, as the pair to hand `untilStill`: nothing is drawn or asked for while both stay the same.

```ts
function drawCounts(page: PageLike): Promise<readonly [number, number]>;
```

### GESTURE_NAMES

*constant*. The names in the order the check runs them.

```ts
const GESTURE_NAMES: GestureName[];
```

### GESTURES

*constant*. Every gesture the check does, and what it asks of the view.

```ts
const GESTURES: {
    readonly turn: "a plain drag turns the view (yaw) at Fit and zoomed in, and does not roll or move it";
    readonly roll: "Shift and a drag rolls it";
    readonly "key-turn": "the arrow keys turn and tip it";
    readonly "key-zoom": "+ and - zoom in and out";
    readonly "wheel-zoom": "Ctrl, Command or Alt with the wheel zooms about the pointer (up is in, down is out)";
    readonly "pinch-zoom": "two fingers moving apart zoom in and moving together zoom out";
    readonly "wheel-pan": "the wheel, and Shift and the wheel, move a zoomed view";
    readonly "ctrl-drag-pan": "Ctrl or Command and a left drag moves a zoomed view, and the browser's menu stays out of it";
    readonly "space-drag-pan": "Space and a drag moves a zoomed view";
    readonly "middle-drag-pan": "the middle button and a drag moves a zoomed view";
    readonly "right-drag-pan": "the right button and a drag moves a zoomed view, and the browser's menu stays out of it";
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

*function*. GPU objects alive: made minus deleted, over every kind. Flat across a run of changes means nothing leaks.

```ts
function gpuObjects(counts: GlCounts): number;
```

### orderBrowserQueue

*function*. The order a line is served in: oldest ticket first, and the first ticket whose folder is the `priority` folder (or inside it) moved to the front. Pure: it reads

```ts
function orderBrowserQueue(tickets: readonly BrowserQueueTicket[], priority?: string | null): BrowserQueueTicket[];
```

### playwrightVersion

*function*. The `@playwright/test` version a lockfile pins, or null. Reads `pnpm-lock.yaml`, `package-lock.json` and `yarn.lock`.

```ts
function playwrightVersion(lockfile: string): string | null;
```

### readCounts

*function*. The counters now, as a copy.

```ts
function readCounts(page: PageLike): Promise<GlCounts>;
```

### runCiImage

*function*. Run Playwright in CI's own image, in a container with limited CPUs and memory, and return Playwright's exit code (2 for a mistake in the options or the repo, 3 when Docker

```ts
function runCiImage(options: CiImageOptions): Promise<number>;
```

### setBrowserPriority

*function*. Put one waiting run first: the oldest waiter whose folder is `cwd` (or inside it) is served before the rest. It does not take the lock from the run that holds it,

```ts
function setBrowserPriority(cwd: string | null, kind?: BrowserSlotKind): void;
```

### slotsFile

*constant*. Where the machine says how many slots it has: `KAZOKU_BROWSER_SLOTS_FILE`, else `~/.config/kazoku-ui/browser-slots.json`.

```ts
const slotsFile: () => string;
```

### SOFTWARE_GL_ARGS

*constant*. The launch arguments that make headless Chromium draw in software, never on the machine's graphics card: WebGL on ANGLE and SwiftShader, and the page's own

```ts
const SOFTWARE_GL_ARGS: readonly string[];
```

### untilStill

*function*. Wait until what `read` reports has stayed the same for `quietMs`: nothing is drawn or asked for any more. Holding a clock or stopping the controls' turn leaves one

```ts
function untilStill<P extends PageLike>(page: P, read: (page: P) => Promise<number | readonly number[]>, options?: UntilStillOptions): Promise<void>;
```

### withBrowserLock

*function*. Run `fn` under the browser lock and let go of it afterwards, whether `fn` returns or throws. For a script that launches Chromium itself.

```ts
function withBrowserLock<T>(fn: () => Promise<T> | T, options?: BrowserLockOptions): Promise<T>;
```

### withinPixelBudget

*function*. True when a canvas is within the budget (the renderer's own: 6 million pixels, 4096 a side).

```ts
function withinPixelBudget(size: CanvasSize, maxPixels?: number, maxSide?: number): boolean;
```

### BrowserLock

*interface*. A taken lock.

```ts
interface BrowserLock {
    /** Let go of the lock. Safe to call twice. */
    release(): void;
}
```

### BrowserLockHolder

*interface*. Who holds the browser lock.

```ts
interface BrowserLockHolder {
    /** Handed to child processes in `KAZOKU_BROWSER_LOCK`, so they may run under the lock without waiting for it. */
    token: string;
    pid: number;
    /** The package name from the holder's `package.json`, else the folder name. */
    repo: string;
    cwd: string;
    command: string;
    /** The npm script that started the run (`test:demo`), when there is one. A holder from an older kazoku-ui has none. */
    script?: string;
    /** Which kind of slot it holds. A holder from an older kazoku-ui has none: a native slot. */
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
    /** How often to look again while waiting. 500 ms. */
    pollMs?: number;
    /** How often to say who is holding it and how far back in line the run is, while waiting. 60 000 ms. */
    reportMs?: number;
    /** A lock older than this is taken over even if its pid is alive. Three hours. */
    maxAgeMs?: number;
    /** Where the waiting line goes. Standard error. */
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
    /** Every slot, native and then image, with its holder. `holder`, `stale` and `file` above are the first native one. */
    slots: BrowserSlotStatus[];
    /** How many slots of each kind the machine has (from its `browser-slots.json`). */
    configured: BrowserSlots;
    /** The waiters, native line first and then the image line, each in the order it is served. Tickets of dead pids are left out. */
    queue: BrowserQueueEntry[];
    /** The folder the native priority file names, or null. */
    priority: string | null;
    /** The folder the image priority file names, or null. */
    imagePriority: string | null;
    /** Lines to show a person: a holder over `LONG_HOLD_MINUTES`, a stale lock. */
    warnings: string[];
}
```

### BrowserQueueTicket

*interface*. A waiting run's place in the line: one small file in the queue folder, next to the lock.

```ts
interface BrowserQueueTicket {
    /** Tells this ticket from every other, and from the lock's own token. */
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
    /** ISO time the run joined the line. The oldest live ticket goes next. */
    queuedAt: string;
}
```

### BrowserSlotKind

*type*. What a browser run asks for. A `native` run uses the machine's own browser (timing tests need the machine to themselves, so there is one native slot unless the

```ts
type BrowserSlotKind = "native" | "image";
```

### BrowserSlots

*interface*. How many slots of each kind a machine has.

```ts
interface BrowserSlots {
    /** Browser runs on the machine itself at once. At least 1; the default is 1. */
    native: number;
    /** Runs in the CI image at once. The default is 0: a machine that has not been set up runs none, and nothing about it changes. */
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
    /** The most pixels any canvas on the page holds, and the longest side of any. */
    pixels: number;
    side: number;
    count: number;
}
```

### CiImageOptions

*interface*. What one run in the CI image is asked to do.

```ts
interface CiImageOptions {
    /** The folder of the repo. The current folder. */
    repo?: string;
    /** CPUs the container may use (`docker --cpus`). 3. */
    cpus?: number;
    /** The container's memory, swap included (`docker --memory`, so `8g`, `4096m`). 8g. */
    memory?: string;
    /** Playwright's own arguments: `["test", "e2e/a.demo.mjs", "--project=chromium-desk"]`. A first word that is not a Playwright command means `test`. */
    args: readonly string[];
    /** The folder the container's `test-results` and `playwright-report` are copied into. By default a folder of its own for each run, `test-results/ci-image/<time>-<pid>` in the repo (the newest ten are kept), so runs side by side never overwrite each other. */
    out?: string;
    /** Shell commands that replace the default build (`pnpm build`, then `pnpm site` when there is a `site` script). The install always runs first. */
    setup?: string;
    /** A Node major to put in the container (`24`, as CI's `setup-node` has), else the image's own Node. */
    node?: string;
    /** Show the plan (image, the container's options and its script) and run nothing. */
    dryRun?: boolean;
    /** Where progress goes. Standard error. */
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
    /** The Playwright arguments, with `test` and `--workers` filled in. */
    args: string[];
    /** The shell script the container runs (the Playwright arguments reach it as `"$@"`). */
    script: string;
}
```

### GestureLocator

*interface*. What the check needs of a Playwright locator.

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
    /** The selector of the element whose `kazoku-viewchange` events and `controller` are read: a `<kazoku-view-controls>`, or a view that carries its own hands (`carryControls` gives its element both). `"kazoku-view-controls"` when the page has one, else the view. */
    controls?: string;
    /**
     * For a view that binds its own controller (`createViewController(...).bind(view)`) and has no `<kazoku-view-controls>` and no `carryControls`: where the page keeps that controller, as a path from `window`
     * (`"earth.controller"`, or `"spx.views.sky"`). It can name the controller itself or any object that has it as `controller`. The check reads the view from `controller.state` after each gesture and sets it with
     * `controller.set`, so the page needs no `kazoku-viewchange` event. Without events there is no change reason to check, and every other check is the same. A page that hands out no controller cannot be checked this way: expose it, for a test, as a property of `window`.
     * `controls` and `controller` together read the events from `controls` and the state from `controller`.
     */
    controller?: string;
    /** The selector of what is photographed (the view by default; the canvas or the picture itself when the view is bigger than it). */
    picture?: string;
    /**
     * The gestures this view intentionally does not have, each with the reason, for example `{ roll: "a flat map has no roll" }`. A gesture not named here is checked, and one named
     * here is reported as skipped with its reason. `"picture"` stands for the picture check of the moves: a view whose picture cannot be photographed says why.
     */
    lacks?: Partial<Record<GestureName | "picture", string>>;
    /** The part of the picture that is followed, as shares `[left, right, top, bottom]` (the middle 40%). Give the part that holds the object when it is small. */
    window?: [number, number, number, number];
    /** The package's own signal that its draw is done, awaited before each picture. */
    ready?: () => Promise<unknown>;
    /** The longest wait, in ms, for the view or its picture to come to rest (5000). */
    timeout?: number;
    /** The zoom the moves are made at (3 times `startZoom`). */
    zoom?: number;
    /**
     * The zoom at which the view fits: what Fit and Home return it to, and where a plain gesture starts (1). Give it for a view whose Fit is not zoom 1, for example a view with `zoom-max` 0.8 and a start of 0.4.
     * Every zoom the check puts the view at, and every distance it expects the zoom to travel, is a multiple of it, so the zoom needs room above `startZoom`: its top is at least `2.2 * startZoom`.
     */
    startZoom?: number;
    /** The view is immersive: a plain wheel zooms about the pointer, and a finger drag tips as well as turns. Shift and the wheel still moves. A test then does not name `wheel-pan` as lacked. */
    immersive?: boolean;
}
```

### GesturePage

*interface*. What the check needs of a Playwright page: `Page` fits.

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
    /** WebGL contexts made. */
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

*interface*. What the page needs to be: Playwright's `Page` fits.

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

*function*. A Playwright `globalSetup` that takes the browser lock before any test starts and returns the teardown that lets it go. Name it in `playwright.config`; the

```ts
default function globalSetup(): Promise<() => void>;
```

## `@johnmorrisdotca/kazoku-ui/family-style`

5 values and 0 types.

```js
import { buildFamilyParts, copyFamilyCss, FAMILY_CSS_URL, FAMILY_PARTS, familyCssPath } from '@johnmorrisdotca/kazoku-ui/family-style';
```

### buildFamilyParts

*function*. Bundle the header's parts (the language picker, the theme switch, the Menu and the page frame) into one small module, `kazoku-parts.js`, for every page of a site to load.

```ts
function buildFamilyParts(folder?: string, resolveDir?: string): Promise<string>;
```

### copyFamilyCss

*function*. Copy family.css into a folder, for the site build to publish beside its pages. The folder is made when it is missing.

```ts
function copyFamilyCss(folder?: string): string;
```

### FAMILY_CSS_URL

*constant*. Where family.css is, as a file URL: the same file `@johnmorrisdotca/kazoku-ui/family.css` names.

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

20 values and 5 types.

```js
import { FAMILY, FAMILY_APPS, FAMILY_CLOTHS, FAMILY_EMBED_BUILDER_WORDS, FAMILY_GROUPS, FAMILY_NOT_ON_NPM, FAMILY_NOT_SITES, FAMILY_PITCH, FAMILY_PITCH_JA, FAMILY_SCRIPT, FAMILY_TEMPLATE_VERSION, FAMILY_WORDS, familyEmbedBuilder, familyFooter, familyHead, familyHeader, familyMissing, familyRepo, familySite, familyUnreviewed } from '@johnmorrisdotca/kazoku-ui/family-template';
```

### FAMILY

*constant*. The packages, in the order the footer lists them.

```ts
const FAMILY: FamilyMember[];
```

### FAMILY_APPS

*constant*. The ids of members that are applications, never npm packages: no npm pill, and a footer that says they run on the reader's own computer.

```ts
const FAMILY_APPS: string[];
```

### FAMILY_CLOTHS

*constant*. The table cloths of the header's patches.

```ts
const FAMILY_CLOTHS: Record<string, { felt: string; deep: string; ink: string }>;
```

### FAMILY_EMBED_BUILDER_WORDS

*constant*. The words of the family embed builder, in both languages.

```ts
const FAMILY_EMBED_BUILDER_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
```

### FAMILY_GROUPS

*constant*. The footer's groups of packages.

```ts
const FAMILY_GROUPS: FamilyGroup[];
```

### FAMILY_NOT_ON_NPM

*constant*. The ids of packages that are not on npm yet.

```ts
const FAMILY_NOT_ON_NPM: string[];
```

### FAMILY_NOT_SITES

*constant*. Packages under the scope that are not demo sites, so are not in FAMILY: the shared library itself.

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

*constant*. The source of the classic script that gives a page the Help switch, the cloth and `familyLanguage`.

```ts
const FAMILY_SCRIPT: string;
```

### FAMILY_TEMPLATE_VERSION

*constant*. The day the template was last changed.

```ts
const FAMILY_TEMPLATE_VERSION: string;
```

### FAMILY_WORDS

*constant*. The words the shared header and footer say themselves, in both languages.

```ts
const FAMILY_WORDS: { en: FamilyWordTable; ja: FamilyWordTable };
```

### familyEmbedBuilder

*function*. The family embed builder's behaviour, as a function a site writes into a browser module with `toString()`.

```ts
function familyEmbedBuilder(config: Record<string, unknown>): unknown;
```

### familyFooter

*function*. The footer: the page's note, the install line, the licence and the family, this package marked as the one being read.

```ts
function familyFooter(options: { id: string }): string;
```

### familyHead

*function*. The lines of `<head>` every site shares: charset, viewport, title, description, theme colour, Open Graph.

```ts
function familyHead(options: { id: string; title: string; description: string; ogTitle?: string; ogDescription?: string }): string;
```

### familyHeader

*function*. The header: the name, the pitch, the page links, and the one Menu that holds the settings (language, cloth, the package's own rows, theme, Help, GitHub, npm).

```ts
function familyHeader(options: { id: string; links?: readonly HeaderLink[]; current?: string; settings?: readonly HeaderSetting[] }): string;
```

### familyMissing

*function*. The ids in `published` that FAMILY does not list and FAMILY_NOT_SITES does not excuse.

```ts
function familyMissing(published: string[]): string[];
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

### familyUnreviewed

*function*. The line shown only in Japanese: that the Japanese has not yet been read by a native reader.

```ts
function familyUnreviewed(options: { id: string }): string;
```

### FamilyGroup

*interface*. A group of the footer's family list.

```ts
interface FamilyGroup {
  id: string;
  en: string;
  ja: string;
  members: string[];
}
```

### FamilyMember

*interface*. One package of the family.

```ts
interface FamilyMember {
  /** The package's id, which is its repository name and the end of its npm name. */
  id: string;
  /** The name as the footer shows it. */
  name: string;
  /** The name as it is written in Japanese. */
  kana: string;
  /** For a package that is not under MIT: the licence's name and the file that holds it. */
  licence?: { name: string; file: string };
  /** The repository's address, when it is not the family's usual one. */
  repo?: string;
  /** The demo site's address, when it is not the family's usual one. */
  site?: string;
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
  /** The key in the page's words that says it. */
  say: string;
  /** `"resources"` puts the link in the Resources menu. */
  group?: string;
  /** Other files that count as this link being the current page. */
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

*function*. The block as a README holds it now, markers included.

```ts
function familyBlockOf(readme: string): string | null;
```

### familyReadmeBlock

*function*. The block for the package `id`: markers included, no trailing newline.

```ts
function familyReadmeBlock(id: string): string;
```

### withFamilyBlock

*function*. The README with its family block refreshed, and, in a two-language README, the heading above it in both languages too.

```ts
function withFamilyBlock(readme: string, id: string): string | null;
```

## `@johnmorrisdotca/kazoku-ui/docs-site`

23 values and 5 types.

```js
import { buildDocsSite, DOCS_CSS, DOCS_SITE_VERSION, DOCS_WORDS, docsProblems, escapeHtml, fencesOf, GUIDE_SECTIONS, guidesOf, highlight, importLineOf, measureBundles, modelOf, navigationEntries, packageOf, parseFrontMatter, referenceOf, renderMarkdown, runDocsSite, runExamples, shortLabel, sizeBadge, slugOf } from '@johnmorrisdotca/kazoku-ui/docs-site';
```

### buildDocsSite

*function*. Make the site's docs under `out`. Throws on any problem, any failed example, or a search index that could not be built.

```ts
function buildDocsSite(options?: { root?: string; out?: string; log?: (line: string) => void; search?: boolean }): Promise<{ pages: unknown[]; model: DocsModel }>;
```

### DOCS_CSS

*constant*. The stylesheet of the documentation pages, laid over family.css.

```ts
const DOCS_CSS: string;
```

### DOCS_SITE_VERSION

*constant*. The day the documentation site generator was last changed.

```ts
const DOCS_SITE_VERSION: string;
```

### DOCS_WORDS

*constant*. The words the docs say themselves, in both languages.

```ts
const DOCS_WORDS: Readonly<{ en: Record<string, string>; ja: Record<string, string> }>;
```

### docsProblems

*function*. Everything wrong with a package's docs, as sentences naming the file and what to do.

```ts
function docsProblems(root: string, model?: DocsModel): string[];
```

### escapeHtml

*function*. Escape text for HTML.

```ts
function escapeHtml(text: unknown): string;
```

### fencesOf

*function*. The fenced blocks of a Markdown text, in order.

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

*function*. Bundle and minify each entry point as a reader's bundler would, with splitting, and gzip it: `minified` and `gzip` are the entry file alone, and what it loads on demand (`import()`) is counted in `chunks`.

```ts
function measureBundles(root: string): Promise<{ measured: string; entries: Record<string, { minified: number; gzip: number; chunks?: { count: number; minified: number; gzip: number; largestGzip: number } }> }>;
```

### modelOf

*function*. Everything the pages are made of, and the links between them.

```ts
function modelOf(root: string): DocsModel;
```

### navigationEntries

*function*. The sidebar's entries for the page being read.

```ts
function navigationEntries(entries: unknown[], currentPath: string): unknown[];
```

### packageOf

*function*. What the site knows about the package in `root`.

```ts
function packageOf(root: string): DocsPackage;
```

### parseFrontMatter

*function*. A guide's front matter read the way YAML reads it, and strictly.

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

*function*. The sidebar name of an entry: a short clause kept, a long sentence shortened to its path name.

```ts
function shortLabel(title: string, key?: string): string;
```

### sizeBadge

*function*. The README badge for the package's whole size.

```ts
function sizeBadge(site: DocsPackage, gzip: number): string;
```

### slugOf

*function*. A heading's id, the way GitHub makes them: lower case, punctuation dropped, spaces as hyphens.

```ts
function slugOf(text: string): string;
```

### DocsModel

*type*. Everything the pages are made of, and the links between them.

```ts
type DocsModel = Record<string, unknown>;
```

### DocsPackage

*interface*. What the site knows about a package: its name, its kana, its entry points' titles, its addresses.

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

*interface*. A guide's front matter read as YAML reads it.

```ts
interface FrontMatter {
  /** The `key: value` pairs, or `null` when the guide has no front matter. */
  data: Record<string, string> | null;
  /** The guide's text after the front matter. */
  body: string;
  /** What is wrong with the front matter; empty when nothing is. */
  problems: FrontMatterProblem[];
}
```

### FrontMatterProblem

*interface*. One problem in a guide's front matter: the line of the file (1 for the first) and what is wrong.

```ts
interface FrontMatterProblem {
  line: number;
  text: string;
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

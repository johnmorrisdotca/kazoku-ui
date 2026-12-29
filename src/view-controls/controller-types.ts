// The controller's types: state, change information, options and methods. controller.ts re-exports them.
import type { TurnAxis, Zooming } from "./levels.ts";
import type { Camera, Limits, Point, Quat, Size } from "./math.ts";
import type { Sway } from "./sway.ts";

export interface ViewState extends Camera {
  /** The orientation to draw. It stays continuous during a tumble, even when the slider values jump at a pole. */
  orientation: Quat;
  /** True while the view turns by itself. `play` and `pause` change it, and so does input on the view when `stopTurn` is set. Holding the turn while a slider is dragged does not (see `holdTurn`). */
  turning: boolean;
}

export interface ChangeInfo {
  /** False for each step of a drag, pinch, slider move or automatic turn; true for a finished change (a button, release, key or wheel step). */
  final: boolean;
  /** What caused the change: "set", "init", "auto", "drag", "pinch", "slider", "wheel", "key", "zoom", "pan", "front", "fit", "fit-scale", "centre", "play" or "pause". */
  reason: string;
}

/** Which way Arrow Up tips the view. `"drag"` (the default) tips it as dragging up does. `"wheel"` tips it the other way, as turning the wheel up did before 0.13.0 (the wheel now moves the view). */
export type KeyTilt = "drag" | "wheel";

export interface Clock {
  request(callback: (now: number) => void): number;
  cancel(id: number): void;
}

export interface ViewControllerOptions {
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

export interface ViewController {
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

// <kazoku-view-controls>: the view controls as a framework-free custom element. It never draws the scene. It binds the pointer, pinch, wheel and keys
// to the element named by `for`, and reports the view with a `kazoku-viewchange` event; the page applies it to its canvas, WebGL, SVG or CSS 3D.
import { createAddressWriter } from "../address-state/address.ts";
import { adoptStyles } from "../shared/adopt.ts";
import { followLanguage } from "../shared/language.ts";
import { localStore, remember } from "../shared/store.ts";
import { DEFAULT_KEYS, formatAddress, parseAddress, parseKeys } from "./address.ts";
import { BAR_EVENT, BAR_MARK, CARRY_EVENT, SHOW_EVENT } from "./carry.ts";
import { createViewController, DEFAULT_IGNORE, type ChangeInfo, type ViewController, type ViewState } from "./controller.ts";
import { EVENT, TAG } from "./index.ts";
import { type Direction, type Layout, LEVEL_STORAGE_KEY, type Level, parseAxis, parseDirection, parseLayout, parseLevel, parseZooming, TURN_PACES, TURN_SPEED, type TurnAxis, turnSeconds, type Zooming, zoomText } from "./levels.ts";
import { DEFAULT_LIMITS, type Limits, type Point, readLimits, ZOOM_STEP, ZOOMED } from "./math.ts";
import { turnOnlyInSight } from "./sight.ts";
import "../speed-buttons/define.ts";
import type { SpeedButtonsElement, SpeedChangeDetail } from "../speed-buttons/element.ts";
import { EVENT as SPEED_EVENT } from "../speed-buttons/index.ts";
import { DEFAULT_STEPS, nearestStep, parseSpeed, parseSteps, speedValue } from "../speed-buttons/steps.ts";
import { parseSway } from "./sway.ts";
import { HTML } from "./template.ts";
import { STYLES } from "./styles.ts";
import { languageOf, type Language, type ViewWords, wordsFor } from "./words.ts";
import { SNAP_PX, zoomAtPosition, type ZoomMark, zoomMarks, zoomPosition, zoomSnap, zoomStep, zoomToMark } from "./zoomScale.ts";

export { EVENT, TAG };

/** The `detail` of the `kazoku-viewchange` event. */
export interface ViewChangeDetail extends ViewState {
  final: boolean;
  reason: string;
}

/** The zoom slider's steps from end to end, and the width of its thumb in pixels (the styles draw it 28 wide). */
const SLIDER_SPAN = 1000;
const THUMB = 28;

/**
 * Attributes: `for` (the id of the view to bind). `lang` (en, ja or fr; else the page's). `yaw`, `tilt` (the starting view). `zoom` (`fit`, the default, or a scale where 1
 * is the scene's natural size). `fit-scale` (the page's drawing scale at Fit, zoom 1). `ignore` (a selector for what a pointer press ignores inside the view;
 * buttons, links and form controls by default). `autoplay` (turn by itself from the start, unless the user prefers reduced motion). `autoplay-for` (stop the turn after this many seconds, whether `autoplay`, the Play button, a direction, pace or axis button, or `play()` started it). `speed` (degrees a second at a pace of 1; a negative value turns left). `direction` (`left` or `right`, the Auto-turn direction. The user's choice, from the Left and Right buttons or the address, is written here and stored in the address as `direction`. The turn continues from the current angle at the same speed). `pace` (the auto-turn speed as a multiple of `speed`, 1 by default. The user's choice, from the buttons or the opening address, is written here and stored in the address as `pace`). `paces` (the speeds on the buttons, `0.125 0.25 0.5 1` by default).
 * `axis` (`angle`, `tilt`, `roll` or `all`). `roll` and `roll-max` (the starting roll and its limit). `tilt-direction` and `roll-direction` (left or right).
 * `tilt-pace` and `roll-pace` (the speeds for those axes, starting at `pace` unless set separately). `pace-labels="multipliers"` shows 0.5×, 1× and 2× in More, or the steps in `paces`.
 * `anchor` (`x,y`, the point the zoom buttons and keys zoom about, in pixels from the view's centre at Fit). `key-tilt` (`drag`, the default, or `wheel`: which way Arrow Up tips).
 * `controls` (`basic`, the default, or `advanced`, which controls are shown. Both show the zoom readout, and the speed while the view turns. The user's choice with the More button is stored in localStorage, under `kazoku-view-controls` or the key `storage` names, and takes precedence).
 * `layout` (`classic`, the default, `horizontal`, `vertical` or `compact`, where the controls sit. All but classic have the zoom slider).
 * `stop-turn` (a press, the wheel or a key on the view stops the automatic turn). `double-press` (`off` disables the double-click and double-tap zoom; otherwise the view fires a cancelable `kazoku-doublepress` and then zooms to 2× and back). `immersive` (a plain wheel zooms about the pointer, and a finger drag turns and tips instead of scrolling). `zooming` (`always`, the default, `focus` (the wheel zooms only once the view has focus), `buttons` (no wheel or pinch) or `none` (no user zoom, and no zoom controls)). `tilt-step` (round a drag's tilt to a multiple of this many degrees). `object-size` (`w,h`, the object's size at Fit in pixels if it is smaller than the view, so a pan keeps a quarter of it in view). `free-pan` (the view moves at any zoom, including zoomed out, by up to this fraction of its size either way; a bare attribute means 0.5; for a 3D space whose zoom is far below 1). `grab-radius` (exact grab: the on-screen radius of the object in pixels, or `fit`; a drag then keeps the touched point under the pointer). `flat` (the view cannot turn). `tilt-max`, `zoom-min`, `zoom-max`. `address` (store the choices in the page's address). `address-keys` (`yaw:a,tilt:b`). `theme` (light
 * or dark). `overlay` (sit over the bottom of a positioned parent). `sway` (`off`, the default, `gentle` or `more`: a small drift of the picture while the view is already moving. It does not change the angle, and a still view requests no frames).
 */
export class ViewControlsElement extends HTMLElement {
  static observedAttributes = ["for", "lang", "yaw", "tilt", "roll", "zoom", "fit-scale", "ignore", "anchor", "key-tilt", "stop-turn", "upright", "double-press", "immersive", "zooming", "tilt-step", "grab-radius", "object-size", "free-pan", "sway", "speed", "direction", "tilt-direction", "roll-direction", "axis", "pace", "tilt-pace", "roll-pace", "paces", "pace-labels", "controls", "layout", "flat", "tilt-max", "roll-max", "zoom-min", "zoom-max", "address-keys"];

  #root: ShadowRoot;
  #controller: ViewController | undefined;
  #view: HTMLElement | undefined;
  #unbind: (() => void) | undefined;
  /** Limits from a view with its own controls, or the defaults. This bar's attributes override them. */
  #carried: Limits = DEFAULT_LIMITS;
  /** The bound element's own `immersive`, from `CARRY_EVENT`. The bar's attribute also turns immersive on. */
  #carriedImmersive = false;
  /** The bound element's own `zooming`, from `CARRY_EVENT`; the bar's attribute wins when it has one. */
  #carriedZooming: Zooming | undefined;
  #words: Partial<ViewWords> = {};
  #ready = false;
  #sliderHeld = 0;
  #writer = createAddressWriter({ delay: 250 });
  #keys = DEFAULT_KEYS;
  #unwatch: (() => void) | undefined;
  #stopLanguage: (() => void) | undefined;
  #offPage = false;
  #level: Level = "basic";
  #layout: Layout = "classic";
  #marks: ZoomMark[] = [];
  #marksFor = "";
  /** The zoom the slider shows now; NaN until it has shown one, and again when the marks are redrawn for new limits. */
  #zoomShown = Number.NaN;
  #pace = 1;
  #tiltPace = 1;
  #rollPace = 1;
  #startTiltPace: number | undefined;
  #startRollPace: number | undefined;
  /** The current turn direction, and the page's starting direction (its `direction`, else the sign of its `speed`). The address stores a direction only if it differs from the start. */
  #direction: Direction = "right";
  #start: Direction | undefined;
  /** The `direction` attribute as the page last set it (`null` for none), read before the controls write the user's choice to it. `undefined` until first read. */
  #pageDirection: Direction | null | undefined;
  #axis: TurnAxis = "angle";
  #starts: { axis: TurnAxis; tiltDirection: Direction; rollDirection: Direction } = { axis: "angle", tiltDirection: "right", rollDirection: "right" };
  #tiltWay: Direction = "right";
  #rollWay: Direction = "right";
  #writing = false;
  /** The page's starting pace: its `pace` attribute as the page last set it, not snapped to a button value. A button press also writes the attribute but does not change this. */
  #startPace: number | undefined;
  #labels: ViewWords = wordsFor("en");
  #language: Language = "en";
  #said = "";
  #sayTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
  }

  /** The element's controller, with the same methods and state a page without the element would use. */
  get controller(): ViewController {
    return this.#ensure();
  }

  /** A copy of the current view state. */
  get state(): ViewState {
    return { ...this.#ensure().state };
  }

  get view(): HTMLElement | undefined {
    return this.#view;
  }

  /** The element to bind the gestures to, instead of the one `for` names. */
  set view(element: HTMLElement | undefined) {
    this.#bindTo(element);
  }

  /** Overrides labels for the current language, for example `{ front: "Home" }`. */
  set words(words: Partial<ViewWords>) {
    this.#words = words;
    this.#label();
  }

  /** Start the automatic turn. It stops after `seconds` of turning, or after the `autoplay-for` time if `seconds` is omitted. */
  play(seconds?: number): void {
    this.#ensure().play(seconds ?? this.#playLimit());
  }

  pause(): void {
    this.#ensure().pause();
  }

  front(): void {
    this.#ensure().front();
  }

  /** Centre the object at Fit and the default angle with a short move. It is immediate if the user prefers reduced motion or `animate` is false. */
  centre(animate = true): void {
    this.#ensure().centre(animate);
  }
  fit(): void {
    this.#ensure().fit();
  }

  set(next: Partial<ViewState>): void {
    this.#ensure().set(next);
  }

  /** The fraction of the view's size it may move at any zoom, including zoomed out (see the `free-pan` attribute). `undefined` turns this off. */
  get freePan(): number | undefined {
    return this.#ensure().freePan;
  }

  set freePan(share: number | undefined | null) {
    this.#ensure().freePan = share ?? undefined;
    if (this.#ready) this.#show();
  }

  /** The point the zoom buttons and keys zoom about: `{ x, y }` in CSS pixels from the view's centre when it is at Fit, moving with the picture. When `undefined`, they zoom about the view's centre. The `anchor` attribute (`"x,y"`) sets the same value. */
  get anchor(): Point | undefined {
    return this.#ensure().anchor;
  }

  set anchor(point: Point | undefined | null) {
    this.#ensure().anchor = point ?? undefined;
  }

  /** The page's drawing scale at zoom 1. The scene is drawn at `state.zoom * fitScale`. */
  get fitScale(): number {
    return this.#ensure().fitScale;
  }

  setFitScale(scale: number): void {
    this.#ensure().setFitScale(scale);
  }

  connectedCallback(): void {
    const c = this.#ensure();
    if (this.#offPage) c.resumeTurn();
    this.#offPage = false;
    if (this.#root.querySelector(".bar") === null) this.#build();
    this.#keys = parseKeys(this.getAttribute("address-keys"));
    this.#arrange();
    this.#limits();
    const start: Partial<ViewState> = {};
    for (const key of ["yaw", "tilt", "roll"] as const) {
      const value = Number(this.getAttribute(key));
      if (this.hasAttribute(key) && Number.isFinite(value)) start[key] = value;
    }
    const { pace, tiltPace, rollPace, direction, axis, tiltDirection, rollDirection, ...chosen } = this.hasAttribute("address") ? parseAddress(globalThis.location?.search ?? "", this.#keys, c.limits) : {};
    Object.assign(start, chosen);
    if (this.#start === undefined) {
      this.#starts.axis = parseAxis(this.getAttribute("axis")) ?? "angle";
      this.#starts.tiltDirection = parseDirection(this.getAttribute("tilt-direction")) ?? "right";
      this.#starts.rollDirection = parseDirection(this.getAttribute("roll-direction")) ?? "right";
    }
    this.#axis = axis ?? parseAxis(this.getAttribute("axis")) ?? "angle";
    this.#tiltWay = tiltDirection ?? parseDirection(this.getAttribute("tilt-direction")) ?? "right";
    this.#rollWay = rollDirection ?? parseDirection(this.getAttribute("roll-direction")) ?? "right";
    c.turnable = !this.hasAttribute("flat");
    this.#level = parseLevel(this.#remembered()) ?? parseLevel(this.getAttribute("controls")) ?? "basic";
    if (this.#startPace === undefined) {
      this.#startPace = speedValue(this.getAttribute("pace")) ?? 1;
      this.#startTiltPace = speedValue(this.getAttribute("tilt-pace"));
      this.#startRollPace = speedValue(this.getAttribute("roll-pace"));
    }
    this.#pace = this.#nearestPace(pace ?? parseSpeed(this.getAttribute("pace"), this.#paces()) ?? 1);
    this.#tiltPace = this.#nearestPace(tiltPace ?? speedValue(this.getAttribute("tilt-pace")) ?? this.#pace);
    this.#rollPace = this.#nearestPace(rollPace ?? speedValue(this.getAttribute("roll-pace")) ?? this.#pace);
    // A pace from the address is the user's choice, like a button press. Write it to the attribute, where a page reads it, and leave the page's starting pace unchanged.
    if (pace !== undefined) this.#writeAttribute("pace", String(this.#pace));
    if (tiltPace !== undefined) this.#writeAttribute("tilt-pace", String(this.#tiltPace));
    if (rollPace !== undefined) this.#writeAttribute("roll-pace", String(this.#rollPace));
    // Read the start only once. When the element is moved and reconnected, the attribute holds the user's choice, not the page's starting direction.
    const first = this.#start === undefined;
    // the page's own direction, read before a choice from the address is written over it
    if (this.#pageDirection === undefined) this.#pageDirection = parseDirection(this.getAttribute("direction")) ?? null;
    this.#start ??= this.#startDirection();
    this.#direction = direction ?? (first ? this.#start : this.#direction);
    // The other choices from the address are also the user's, so write them to their attributes too, after the page's starting values have been read.
    if (direction !== undefined) this.#writeAttribute("direction", direction);
    if (tiltDirection !== undefined) this.#writeAttribute("tilt-direction", tiltDirection);
    if (rollDirection !== undefined) this.#writeAttribute("roll-direction", rollDirection);
    if (axis !== undefined) this.#writeAttribute("axis", axis === "angle" ? null : axis);
    this.#speed();
    c.ignore = this.getAttribute("ignore") ?? DEFAULT_IGNORE;
    for (const name of ["key-tilt", "stop-turn", "upright", "double-press", "immersive", "zooming", "tilt-step", "grab-radius", "object-size", "free-pan", "sway"]) this.#option(name);
    if (this.hasAttribute("anchor")) this.#option("anchor");
    const fitScale = Number(this.getAttribute("fit-scale"));
    if (this.hasAttribute("fit-scale")) c.setFitScale(fitScale);
    c.setStartZoom(this.#startZoom());
    c.set(start, true, "init");
    this.#label();
    this.#stopLanguage = followLanguage(this, () => this.#label());
    this.#resolveView();
    if (this.#view === undefined && this.ownerDocument.readyState === "loading") this.ownerDocument.addEventListener("DOMContentLoaded", () => this.#resolveView(), { once: true });
    this.#ready = true;
    this.#show();
    this.#watch();
    // Dispatch after the page has had a chance to add listeners. A page can also read `state` at any time.
    queueMicrotask(() => {
      // If the element was removed (and perhaps added again), this controller is gone and a newer microtask reports the new one.
      if (this.#controller !== c) return;
      this.#dispatch(c.state, { final: true, reason: "init" });
      if (this.hasAttribute("autoplay") && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) c.play(this.#playLimit());
    });
  }

  disconnectedCallback(): void {
    // write any pending address change now, while the state still exists (otherwise moving the element would lose it)
    this.#writer.flush();
    this.#unwatch?.();
    this.#unwatch = undefined;
    this.#stopLanguage?.();
    this.#stopLanguage = undefined;
    this.#unbind?.();
    this.#unbind = undefined;
    this.#controller?.destroy();
    this.#controller = undefined;
    this.#offPage = false;
    this.#view = undefined;
    this.#ready = false;
    this.#sliderHeld = 0;
    clearTimeout(this.#sayTimer);
    this.#said = "";
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.#ready) return;
    const c = this.#ensure();
    if (name === "for") this.#resolveView();
    else if (name === "lang") this.#label();
    else if (name === "yaw" || name === "tilt" || name === "roll") {
      if (value !== null && Number.isFinite(Number(value))) c.set({ [name]: Number(value) });
    } else if (name === "axis") {
      if (this.#writing) return;
      this.#axis = parseAxis(value) ?? "angle";
      this.#starts.axis = this.#axis;
      this.#speed();
      this.#show();
    } else if (name === "zoom") c.setStartZoom(this.#startZoom());
    else if (name === "fit-scale") c.setFitScale(Number(value));
    else if (name === "ignore") c.ignore = value ?? DEFAULT_IGNORE;
    else if (name === "anchor" || name === "key-tilt" || name === "stop-turn" || name === "upright" || name === "double-press" || name === "immersive" || name === "zooming" || name === "tilt-step" || name === "grab-radius" || name === "object-size" || name === "sway") this.#option(name);
    else if (name === "free-pan") {
      this.#option(name);
      if (this.#ready) this.#show();
    }
    else if (name === "speed") {
      // The starting direction follows the sign of `speed`, unless the user has chosen the other way.
      const start = this.#startDirection();
      if (this.#direction === (this.#start ?? start)) this.#direction = start;
      this.#start = start;
      this.#speed();
      this.#labelSpeeds();
      this.#show();
    } else if (name === "direction") {
      if (this.#writing) return;
      this.#pageDirection = parseDirection(value) ?? null;
      this.#direction = this.#startDirection();
      this.#start = this.#direction;
      this.#speed();
      this.#show();
    }
    else if (name === "tilt-direction" || name === "roll-direction") {
      if (this.#writing) return;
      const way = parseDirection(value) ?? "right";
      if (name === "tilt-direction") {
        this.#tiltWay = way;
        this.#starts.tiltDirection = this.#tiltWay;
      } else {
        this.#rollWay = way;
        this.#starts.rollDirection = this.#rollWay;
      }
      this.#speed();
      this.#show();
    }
    else if (name === "tilt-pace" || name === "roll-pace") {
      if (this.#writing) return;
      const start = speedValue(value);
      if (name === "tilt-pace") {
        this.#startTiltPace = start;
        this.#tiltPace = this.#nearestPace(start ?? this.#pace);
      } else {
        this.#startRollPace = start;
        this.#rollPace = this.#nearestPace(start ?? this.#pace);
      }
      this.#speed();
      this.#show();
    }
    else if (name === "pace" || name === "paces" || name === "pace-labels") {
      if (this.#writing) return;
      this.#pace = this.#nearestPace(parseSpeed(this.getAttribute("pace"), this.#paces()) ?? this.#pace);
      this.#tiltPace = this.#nearestPace(speedValue(this.getAttribute("tilt-pace")) ?? this.#pace);
      this.#rollPace = this.#nearestPace(speedValue(this.getAttribute("roll-pace")) ?? this.#pace);
      // A pace the page sets (or 1, if it removes it) is the new starting pace. A button press also sets the attribute, but with `#writing` set, so it does not count.
      if (name === "pace") this.#startPace = value === null ? 1 : (speedValue(value) ?? this.#startPace);
      if (name === "pace-labels") this.#labelSpeeds();
      this.#speed();
      this.#show();
    }
    else if (name === "layout") {
      this.#arrange();
      this.#show();
    } else if (name === "controls") {
      this.#level = parseLevel(value) ?? "basic";
      this.#show();
    }
    else if (name === "flat") {
      c.turnable = value === null;
      this.#show();
    } else if (name === "address-keys") this.#keys = parseKeys(value);
    else {
      this.#limits();
      // Clamp the view to the new limits, which also updates the readout and the buttons.
      c.set({});
    }
  }

  #option(name: string): void {
    const c = this.#ensure();
    const value = this.getAttribute(name);
    if (name === "anchor") {
      const [x, y] = (value ?? "").trim().split(/[\s,]+/).map(Number);
      c.anchor = x !== undefined && y !== undefined && Number.isFinite(x) && Number.isFinite(y) ? { x, y } : undefined;
    } else if (name === "key-tilt") c.keyTilt = value === "wheel" ? "wheel" : "drag";
    else if (name === "stop-turn") c.stopTurn = value !== null;
    else if (name === "upright") c.upright = value !== null;
    else if (name === "double-press") c.doublePress = (value ?? "").trim().toLowerCase() !== "off";
    else if (name === "immersive") this.#applyImmersive();
    else if (name === "zooming") this.#applyZooming();
    else if (name === "tilt-step") c.tiltStep = Number(value) > 0 && Number.isFinite(Number(value)) ? Number(value) : 0;
    else if (name === "object-size") {
      const [w, h] = (value ?? "").trim().split(/[\s,x]+/).map(Number);
      c.objectSize = w !== undefined && w > 0 && Number.isFinite(w) ? { width: w, height: h !== undefined && h > 0 && Number.isFinite(h) ? h : w } : undefined;
    } else if (name === "free-pan") {
      // a fraction of the view's size, above 0 and up to 4. A bare or invalid attribute means 0.5 (the centre can reach the edge). Without the attribute there is no free pan.
      const share = Number(value);
      c.freePan = value === null ? undefined : share > 0 && share <= 4 ? share : 0.5;
    } else if (name === "grab-radius") c.grabRadius = value?.trim() === "fit" ? "fit" : Number(value) > 0 && Number.isFinite(Number(value)) ? Number(value) : 0;
    else if (name === "sway") c.sway = parseSway(value);
  }

  #startZoom(): "fit" | number {
    const value = Number(this.getAttribute("zoom"));
    return this.hasAttribute("zoom") && Number.isFinite(value) && value > 0 ? value : "fit";
  }

  #ensure(): ViewController {
    if (this.#controller === undefined) {
      const made: ViewController = createViewController({
        onChange: (state, info) => {
          // A page may keep a reference to an old controller after a move. Only the current one updates the element.
          if (this.#controller === made) this.#changed(state, info);
        },
      });
      this.#controller = made;
      // A disconnected element cannot be seen, so request no frames until it is connected.
      if (!this.isConnected) {
        made.suspendTurn();
        this.#offPage = true;
      }
    }
    return this.#controller;
  }

  #build(): void {
    this.#root.innerHTML = HTML;
    adoptStyles(this.#root, STYLES, this.nonce);
    const q = <T extends Element>(selector: string): T => this.#root.querySelector(selector) as T;
    // Look up the controller on each press: moving the element keeps these controls but creates a new controller.
    const c = (): ViewController => this.#ensure();
    const slider = (id: "yaw" | "tilt" | "roll"): void => {
      const input = q<HTMLInputElement>(`#${id}`);
      // Pause the automatic turn while a slider is held down, then continue from the new angle.
      const hold = (): void => {
        this.#sliderHeld += 1;
        if (this.#sliderHeld === 1) c().holdTurn();
      };
      const free = (): void => {
        if (this.#sliderHeld === 0) return;
        this.#sliderHeld = 0;
        c().releaseTurn();
      };
      input.addEventListener("pointerdown", () => hold());
      input.addEventListener("pointerup", free);
      input.addEventListener("pointercancel", free);
      input.addEventListener("input", () => c().set({ [id === "yaw" ? this.#hand() : id]: Number(input.value) }, false, "slider"));
      input.addEventListener("change", () => c().set({ [id === "yaw" ? this.#hand() : id]: Number(input.value) }, true, "slider"));
    };
    slider("yaw");
    slider("tilt");
    slider("roll");
    for (const axis of ["angle", "tilt", "roll", "all"] as const) {
      q<HTMLButtonElement>(`[data-b="axis-${axis}"]`).addEventListener("click", () => this.#chooseAxis(axis));
    }
    this.#zoomSlider(q<HTMLInputElement>("#zoom"), c);
    const on = (b: string, run: () => void): void => q<HTMLButtonElement>(`[data-b="${b}"]`).addEventListener("click", run);
    on("play", () => {
      if (c().state.turning) c().pause();
      else c().play(this.#playLimit());
    });
    on("front", () => c().front());
    on("out", () => c().zoomBy(1 / ZOOM_STEP));
    on("in", () => c().zoomBy(ZOOM_STEP));
    on("fit", () => c().fit());
    on("centre", () => c().centre());
    on("level", () => c().fit());
    on("more", () => {
      this.#level = this.#level === "basic" ? "advanced" : "basic";
      remember(this.#storageKey(), this.#level);
      this.#show();
    });
    // The speed buttons are the family's own element. Its value is the pace, stored in the attribute and the address.
    const speeds = q<SpeedButtonsElement>("kazoku-speed-buttons");
    speeds.addEventListener(SPEED_EVENT, (event) => {
      // Internal event: stop it here. The page listens for `kazoku-viewchange`.
      event.stopPropagation();
      const { value, reason } = (event as CustomEvent<SpeedChangeDetail>).detail;
      if (reason === "user") this.#choosePace(value);
    });
    // Pressing the selected pace fires no change event. On All it can still change Tilt and Roll.
    speeds.addEventListener("click", (event) => {
      if (!(event.composedPath()[0] instanceof HTMLButtonElement)) return;
      if (this.#axis === "all" && (this.#tiltPace !== this.#pace || this.#rollPace !== this.#pace)) this.#choosePace(speeds.value);
      this.play();
    });
    on("pace-now", () => {
      speeds.step(1);
      this.play();
    });
    on("turn-left", () => this.#chooseDirection("left"));
    on("turn-right", () => this.#chooseDirection("right"));
    on("left", () => c().panBy(-1, 0));
    on("right", () => c().panBy(1, 0));
    on("up", () => c().panBy(0, -1));
    on("down", () => c().panBy(0, 1));
  }

  /** Wires up the zoom slider. It is logarithmic, so + or - moves it the same distance anywhere. A drag that ends near a mark snaps to it. The keys step, jump between marks and go to the ends. */
  #zoomSlider(input: HTMLInputElement, c: () => ViewController): void {
    const go = (final: boolean): void => {
      const { zoomMin: min, zoomMax: max } = c().limits;
      const length = input.getBoundingClientRect().width - THUMB;
      const zoom = zoomAtPosition(Number(input.value) / SLIDER_SPAN, min, max);
      c().zoomAt(zoomSnap(zoom, this.#marks, min, max, length > 0 ? SNAP_PX / length : 0), undefined, final);
    };
    input.addEventListener("input", () => go(false));
    input.addEventListener("change", () => go(true));
    input.addEventListener("keydown", (event) => {
      const { zoomMin: min, zoomMax: max } = c().limits;
      const zoom = c().state.zoom;
      const up = event.key === "ArrowRight" || event.key === "ArrowUp";
      const down = event.key === "ArrowLeft" || event.key === "ArrowDown";
      let next: number | undefined;
      if (up || down) next = zoomStep(zoom, this.#marks, up ? 1 : -1, min, max);
      else if (event.key === "PageUp" || event.key === "PageDown") next = zoomToMark(zoom, this.#marks, event.key === "PageUp" ? 1 : -1, min, max);
      else if (event.key === "Home") next = min;
      else if (event.key === "End") next = max;
      if (next === undefined) return;
      event.preventDefault();
      c().zoomAt(next);
    });
  }

  /** Copy the `layout` attribute to `data-layout` on the host, for the styles. */
  #arrange(): void {
    this.#layout = parseLayout(this.getAttribute("layout"));
    if (this.dataset.layout !== this.#layout) this.dataset.layout = this.#layout;
  }

  /** Draw the slider's ticks and labels for the current limits. Redrawn only when the limits change. */
  #drawMarks(): void {
    const { zoomMin: min, zoomMax: max } = this.#ensure().limits;
    const key = `${min} ${max}`;
    if (key === this.#marksFor) return;
    this.#marksFor = key;
    this.#marks = zoomMarks(min, max);
    this.#zoomShown = Number.NaN;
    const track = this.#root.querySelector<HTMLElement>(".ztrack");
    const labels = this.#root.querySelector<HTMLElement>(".zmarks");
    if (track === null || labels === null) return;
    for (const tick of track.querySelectorAll(".ztick")) tick.remove();
    labels.replaceChildren();
    const doc = this.ownerDocument;
    for (const mark of this.#marks) {
      // Set the position through the CSSOM, which a strict style-src allows (a style attribute in markup is not).
      const tick = doc.createElement("span");
      tick.className = "ztick";
      tick.style.setProperty("--at", String(mark.at));
      track.append(tick);
      const label = doc.createElement("span");
      label.className = "zmark";
      label.dataset.zoom = String(mark.zoom);
      if (mark.end) label.dataset.end = mark.at === 0 ? "start" : "end";
      label.style.setProperty("--at", String(mark.at));
      label.textContent = zoomText(mark.zoom);
      labels.append(label);
    }
    this.#root.querySelector<HTMLElement>(".zslide")?.toggleAttribute("hidden", this.#marks.length === 0);
  }

  #storageKey(): string {
    return this.getAttribute("storage") || LEVEL_STORAGE_KEY;
  }

  #remembered(): string | null {
    try {
      return localStore()?.getItem(this.#storageKey()) ?? null;
    } catch {
      return null;
    }
  }

  /** The speeds on the buttons. A page can set its own steps for either kind of label. */
  #paces(): number[] {
    return parseSteps(this.getAttribute("paces"), this.getAttribute("pace-labels") === "multipliers" ? DEFAULT_STEPS : TURN_PACES);
  }

  #nearestPace(value: number): number {
    return nearestStep(value, this.#paces()) ?? 1;
  }

  /** All shows the angle's pace. A press on All sets all three paces, like a direction press. */
  #activePace(): number {
    if (this.#axis === "tilt") return this.#tiltPace;
    if (this.#axis === "roll") return this.#rollPace;
    return this.#pace;
  }

  #choosePace(pace: number): void {
    if (this.#axis === "angle" || this.#axis === "all") {
      this.#pace = pace;
      this.#writeAttribute("pace", String(pace));
    }
    if (this.#axis === "tilt" || this.#axis === "all") this.#tiltPace = pace;
    if (this.#axis === "roll" || this.#axis === "all") this.#rollPace = pace;
    // Keep the other axes at their old speeds when a change to Angle would move them too.
    this.#writeAttribute("tilt-pace", this.#startTiltPace === undefined && this.#tiltPace === this.#pace ? null : String(this.#tiltPace));
    this.#writeAttribute("roll-pace", this.#startRollPace === undefined && this.#rollPace === this.#pace ? null : String(this.#rollPace));
    this.#speed();
    this.#show();
    if (this.hasAttribute("address")) this.#save();
  }

  /** Write the user's choice to an attribute (`null` removes it), flagged so it is not treated as a change by the page. */
  #writeAttribute(name: string, value: string | null): void {
    if (this.getAttribute(name) === value) return;
    this.#writing = true;
    if (value === null) this.removeAttribute(name);
    else this.setAttribute(name, value);
    this.#writing = false;
  }

  /** The time for one turn at `pace`, in the bar's language: the button text ("30 s", "2 min") and its accessible name. The accessible name includes the button text as a separate word, because "30 s" does not appear in "30 seconds". In Japanese the sentence already contains it ("30秒" in "30秒で1周します"). */
  #turnTime(pace: number): { text: string; label: string } {
    const words = this.#labels;
    const seconds = turnSeconds(Number(this.getAttribute("speed")) || TURN_SPEED, pace);
    const minutes = seconds >= 60;
    const n = String(Number((minutes ? seconds / 60 : seconds).toPrecision(2)));
    const text = (minutes ? words.minutes : words.seconds).replace("{n}", n);
    const one = n === "1";
    const long = (minutes ? (one ? words.minuteLong : words.minutesLong) : one ? words.secondLong : words.secondsLong).replace("{n}", n);
    const said = words.turnEvery.replace("{t}", long);
    return { text, label: this.#language === "ja" ? said : `${text}${this.#language === "fr" ? "\u00a0" : ""}: ${said}` };
  }

  /**
   * The page's starting direction: its own `direction`, else left for a negative `speed` and right otherwise. It does not read the current attribute, which may hold the user's choice (from a press
   * or the address), so a change of `speed` cannot make that choice the page's start.
   */
  #startDirection(): Direction {
    const own = this.#pageDirection === undefined ? parseDirection(this.getAttribute("direction")) : this.#pageDirection;
    return own ?? (Number(this.getAttribute("speed")) < 0 ? "left" : "right");
  }

  /** The `autoplay-for` time limit in seconds, or `undefined` for none. */
  #playLimit(): number | undefined {
    const seconds = Number(this.getAttribute("autoplay-for"));
    return seconds > 0 && Number.isFinite(seconds) ? seconds : undefined;
  }

  /** Handle a direction button. It sets the active axis's direction (all three for All) and turns on from the current angle. */
  #chooseDirection(direction: Direction): void {
    const axes: TurnAxis[] = this.#axis === "all" ? ["angle", "tilt", "roll"] : [this.#axis];
    for (const axis of axes) this.#putWay(axis, direction);
    this.#speed();
    this.#show();
    if (this.hasAttribute("address")) this.#save();
    this.play();
  }

  #putWay(axis: TurnAxis, direction: Direction): void {
    const name = axis === "tilt" ? "tilt-direction" : axis === "roll" ? "roll-direction" : "direction";
    if (axis === "tilt") this.#tiltWay = direction;
    else if (axis === "roll") this.#rollWay = direction;
    else this.#direction = direction;
    this.#writeAttribute(name, direction);
  }

  /** Choose the axis for Auto-turn and the slider. */
  #chooseAxis(axis: TurnAxis): void {
    this.#axis = axis;
    this.#writeAttribute("axis", axis === "angle" ? null : axis);
    this.#speed();
    this.#show();
    if (this.hasAttribute("address")) this.#save();
    this.play();
  }

  /** The axis the slider shows. All is a tumble, so it shows the angle. */
  #hand(): "yaw" | "tilt" | "roll" {
    if (this.#axis === "tilt") return "tilt";
    if (this.#axis === "roll") return "roll";
    return "yaw";
  }

  /** The direction the Left and Right buttons show for the selected axis. All shows the angle's. */
  #activeWay(): Direction {
    if (this.#axis === "tilt") return this.#tiltWay;
    if (this.#axis === "roll") return this.#rollWay;
    return this.#direction;
  }

  /** Set the turn speed in degrees a second: the size of the `speed` attribute (default `TURN_SPEED`, 12) times the pace, negative when the active axis turns left. */
  #speed(): void {
    const c = this.#ensure();
    const size = Math.abs(Number(this.getAttribute("speed")) || TURN_SPEED);
    c.turnAxis = this.#axis;
    c.tiltSign = this.#tiltWay === "left" ? -1 : 1;
    c.rollSign = this.#rollWay === "left" ? -1 : 1;
    c.tiltSpeed = size * this.#tiltPace;
    c.rollSpeed = size * this.#rollPace;
    c.speed = size * this.#activePace() * (this.#activeWay() === "left" ? -1 : 1);
  }

  #labelSpeeds(): void {
    const speeds = this.#root.querySelector<SpeedButtonsElement>("kazoku-speed-buttons");
    if (speeds) {
      const multipliers = this.getAttribute("pace-labels") === "multipliers";
      speeds.format = multipliers ? null : (step) => this.#turnTime(step);
      speeds.setAttribute("label", multipliers ? this.#labels.autoTurn : this.#labels.speed);
    }
  }

  /** Immersive if either the bar or the bound element sets it. */
  #applyImmersive(): void {
    this.#ensure().immersive = this.hasAttribute("immersive") || this.#carriedImmersive;
  }

  /** Use the bar's `zooming` attribute, or else the bound element's, and update the zoom controls. */
  #applyZooming(): void {
    const own = this.getAttribute("zooming");
    this.#ensure().zooming = own !== null ? parseZooming(own) : (this.#carriedZooming ?? "always");
    if (this.#ready) this.#show();
  }

  #limits(): void {
    const c = this.#ensure();
    Object.assign(c.limits, readLimits((name) => this.getAttribute(name), this.#carried));
    const tilt = this.#root.querySelector<HTMLInputElement>("#tilt");
    if (tilt !== null) {
      tilt.min = String(-c.limits.tiltMax);
      tilt.max = String(c.limits.tiltMax);
    }
    const roll = this.#root.querySelector<HTMLInputElement>("#roll");
    if (roll !== null) {
      roll.min = String(-c.limits.rollMax);
      roll.max = String(c.limits.rollMax);
    }
    this.#drawMarks();
  }

  #resolveView(): void {
    const id = this.getAttribute("for");
    if (id === null) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const found = root.getElementById?.(id) ?? this.ownerDocument.getElementById(id);
    if (found !== null && found !== undefined) this.#bindTo(found);
  }

  #bindTo(element: HTMLElement | undefined): void {
    if (element === this.#view) return;
    this.#unbind?.();
    this.#unbind = undefined;
    this.#view = element;
    // A view receives keys only if it can be focused, so a page that wants the arrows, + and - on it must give it a tabindex.
    if (element !== undefined) {
      // A package element with its own controls turns them off while this bar is bound.
      const carried = (event: Event): void => {
        const detail = (event as CustomEvent<{ limits: Limits; immersive?: boolean; zooming?: Zooming }>).detail;
        this.#carried = detail.limits;
        this.#carriedImmersive = detail.immersive === true;
        this.#carriedZooming = detail.zooming;
        this.#limits();
        this.#applyImmersive();
        this.#applyZooming();
        this.#ensure().set({});
      };
      element.addEventListener(CARRY_EVENT, carried);
      const shown = (event: Event): void => {
        const detail = (event as CustomEvent<Partial<ViewState>>).detail;
        if (detail === null || typeof detail !== "object") return;
        this.#ensure().set(detail, true, "show");
        if (this.#ready) this.#show();
      };
      element.addEventListener(SHOW_EVENT, shown);
      element.setAttribute(BAR_MARK, "");
      element.dispatchEvent(new Event(BAR_EVENT));
      const off = this.#ensure().bind(element);
      this.#unbind = () => {
        off();
        element.removeEventListener(CARRY_EVENT, carried);
        element.removeEventListener(SHOW_EVENT, shown);
        element.removeAttribute(BAR_MARK);
        element.dispatchEvent(new Event(BAR_EVENT));
        this.#carried = DEFAULT_LIMITS;
        this.#carriedImmersive = false;
        this.#carriedZooming = undefined;
        this.#limits();
        this.#applyImmersive();
        this.#applyZooming();
      };
    }
    this.#watch();
  }

  /** The turn is suspended while the view cannot be seen. A bound view is watched by `bind`; until there is one, watch this element. */
  #watch(): void {
    this.#unwatch?.();
    this.#unwatch = undefined;
    if (this.#view === undefined && this.isConnected) this.#unwatch = turnOnlyInSight(this.#ensure(), this);
  }

  #label(): void {
    const language: Language = languageOf(this.getAttribute("lang") ?? this.closest("[lang]")?.getAttribute("lang") ?? this.ownerDocument.documentElement.lang);
    const words = wordsFor(language, this.#words);
    this.#labels = words;
    this.#language = language;
    for (const node of this.#root.querySelectorAll<HTMLElement>("[data-w]")) node.textContent = words[node.dataset.w as keyof ViewWords];
    const set = (selector: string, label: string): void => this.#root.querySelector(selector)?.setAttribute("aria-label", label);
    set(".bar", words.group);
    set('[data-b="play"]', words.autoTurn);
    set('[data-b="out"]', words.zoomOut);
    set('[data-b="in"]', words.zoomIn);
    set('[data-g="zoom"]', words.zoom);
    set('[data-g="pan"]', words.pan);
    set('[data-g="direction"]', words.direction);
    set('[data-g="axes"]', words.axis);
    const speeds = this.#root.querySelector<SpeedButtonsElement>("kazoku-speed-buttons");
    speeds?.setAttribute("lang", language);
    this.#labelSpeeds();
    set('[data-b="left"]', words.panLeft);
    set('[data-b="right"]', words.panRight);
    set('[data-b="up"]', words.panUp);
    set('[data-b="down"]', words.panDown);
    this.#root.querySelector(".bar")?.setAttribute("lang", language);
    if (this.#ready) this.#show();
  }

  #show(): void {
    const c = this.#ensure();
    const s = c.state;
    const q = <T extends Element>(selector: string): T => this.#root.querySelector(selector) as T;
    const yaw = q<HTMLInputElement>("#yaw");
    const tilt = q<HTMLInputElement>("#tilt");
    const roll = q<HTMLInputElement>("#roll");
    tilt.value = String(Math.round(s.tilt));
    roll.value = String(Math.round(s.roll ?? 0));
    // The main slider shows the axis chosen with the axis buttons. For All it shows the angle.
    const hand = this.#hand();
    const span = hand === "tilt" ? c.limits.tiltMax : hand === "roll" ? c.limits.rollMax : 180;
    const value = hand === "tilt" ? s.tilt : hand === "roll" ? (s.roll ?? 0) : s.yaw;
    const text = String(Math.round(value));
    if (yaw.max !== String(span)) {
      yaw.max = String(span);
      yaw.min = String(-span);
    }
    if (yaw.value !== text) yaw.value = text;
    const words = this.#labels;
    const name = hand === "tilt" ? words.tilt : hand === "roll" ? words.roll : words.angle;
    const label = q<HTMLLabelElement>('[data-w="angle"]');
    if (label.textContent !== name) label.textContent = name;
    q<HTMLOutputElement>('[data-o="yaw"]').value = `${text}°`;
    q<HTMLOutputElement>('[data-o="tilt"]').value = `${Math.round(s.tilt)}°`;
    q<HTMLOutputElement>('[data-o="roll"]').value = `${Math.round(s.roll ?? 0)}°`;
    for (const axis of ["angle", "tilt", "roll", "all"] as const) {
      q<HTMLButtonElement>(`[data-b="axis-${axis}"]`).setAttribute("aria-pressed", String(this.#axis === axis));
    }
    q<HTMLButtonElement>('[data-b="play"]').setAttribute("aria-pressed", String(s.turning));
    // Show Centre once the view is zoomed or moved, when the object can go out of sight. It returns the object to the centre at Fit and the default angle.
    q<HTMLElement>(".centre").hidden = s.zoom === 1 && s.panX === 0 && s.panY === 0;
    q<HTMLButtonElement>('[data-b="out"]').disabled = s.zoom <= c.limits.zoomMin + 1e-6;
    q<HTMLButtonElement>('[data-b="in"]').disabled = s.zoom >= c.limits.zoomMax - 1e-6;
    const advanced = this.#level === "advanced";
    const zoom = zoomText(s.zoom);
    // This runs on every frame of the automatic turn, so write only what changed.
    const write = (node: Element, text: string): void => {
      if (node.textContent !== text) node.textContent = text;
    };
    const say = (node: Element, label: string): void => {
      if (node.getAttribute("aria-label") !== label) node.setAttribute("aria-label", label);
    };
    write(q('[data-o="zoom"]'), zoom);
    // The slider always shows the actual zoom. A turn frame does not change it, so this costs one comparison.
    if (s.zoom !== this.#zoomShown) {
      this.#zoomShown = s.zoom;
      const slider = q<HTMLInputElement>("#zoom");
      const at = zoomPosition(s.zoom, c.limits.zoomMin, c.limits.zoomMax);
      const value = String(Math.round(at * SLIDER_SPAN));
      if (slider.value !== value) slider.value = value;
      q<HTMLElement>(".zbox").style.setProperty("--pos", String(at));
      if (slider.getAttribute("aria-valuetext") !== zoom) slider.setAttribute("aria-valuetext", zoom);
    }
    say(q('[data-b="level"]'), `${words.zoomLevel} ${zoom}${this.#language === "ja" ? "、" : ", "}${words.zoomReset}`);
    this.#sayZoom(`${words.zoomLevel} ${zoom}`);
    const speeds = q<SpeedButtonsElement>("kazoku-speed-buttons");
    const paces = this.#paces();
    if (speeds.getAttribute("steps") !== paces.join(" ")) speeds.setAttribute("steps", paces.join(" "));
    const active = this.#activePace();
    if (speeds.value !== active) speeds.value = active;
    const pace = this.#turnTime(active);
    write(q('[data-o="pace"]'), pace.text);
    const way = this.#activeWay();
    q<HTMLButtonElement>('[data-b="turn-left"]').setAttribute("aria-pressed", String(way === "left"));
    q<HTMLButtonElement>('[data-b="turn-right"]').setAttribute("aria-pressed", String(way === "right"));
    const more = q<HTMLButtonElement>('[data-b="more"]');
    more.setAttribute("aria-expanded", String(advanced));
    this.dataset.level = this.#level;
    for (const node of this.#root.querySelectorAll<HTMLElement>(".adv")) node.hidden = !advanced;
    const free = c.freePan !== undefined && c.freePan > 0 && Number.isFinite(c.freePan);
    q<HTMLElement>('[data-g="pan"]').hidden = !advanced || (s.zoom <= ZOOMED && !free);
    // No zoom by hand: the zoom buttons, the slider and the readout are not shown.
    q<HTMLElement>('[data-g="zoom"]').hidden = c.zooming === "none";
    // A flat view cannot turn: the angle, tilt, auto-turn and front are not shown, and a drag only moves.
    const flat = !c.turnable;
    for (const selector of [".angle", ".tilt", ".roll", ".play", '[data-g="axes"]']) q<HTMLElement>(selector).hidden = flat;
    for (const selector of [".front", '[data-g="pacing"]']) q<HTMLElement>(selector).hidden = flat || !advanced;
    // The speed is always visible while the view turns: basic has one small button that steps through the paces, and advanced shows them all.
    q<HTMLElement>(".pace-now").hidden = flat || advanced || !s.turning;
    this.toggleAttribute("data-turning", s.turning);
    if (this.hasAttribute("data-flat") !== flat) this.toggleAttribute("data-flat", flat);
  }

  /** Announce the zoom to screen readers after it stops changing (a pinch or a wheel makes many steps). */
  #sayZoom(text: string): void {
    if (text === this.#said) return;
    const first = this.#said === "";
    this.#said = text;
    if (first) return;
    clearTimeout(this.#sayTimer);
    this.#sayTimer = setTimeout(() => {
      const live = this.#root.querySelector('[data-live]');
      if (live !== null) live.textContent = text;
    }, 400);
  }

  #changed(state: ViewState, info: ChangeInfo): void {
    if (!this.#ready) return;
    this.#show();
    this.#dispatch(state, info);
    if (this.hasAttribute("address") && info.final) this.#save();
  }

  #dispatch(state: ViewState, info: ChangeInfo): void {
    this.dispatchEvent(new CustomEvent<ViewChangeDetail>(EVENT, { detail: { ...state, ...info }, bubbles: true, composed: true }));
  }

  /** The address is written at most four times a second: Safari blocks a page that changes its address more than a hundred times in thirty seconds. */
  #save(): void {
    this.#writer.write((search) => {
      const s = this.#ensure().state;
      return formatAddress(search, {
        ...s,
        pace: this.#pace,
        tiltPace: this.#tiltPace === this.#nearestPace(this.#startTiltPace ?? this.#pace) ? null : this.#tiltPace,
        rollPace: this.#rollPace === this.#nearestPace(this.#startRollPace ?? this.#pace) ? null : this.#rollPace,
        direction: this.#direction === (this.#start ?? this.#direction) ? null : this.#direction,
        axis: this.#axis,
        tiltDirection: this.#tiltWay,
        rollDirection: this.#rollWay,
      }, this.#keys, s.turning, this.#ensure().startZoom, this.#nearestPace(this.#startPace ?? 1), this.#starts);
    });
  }
}

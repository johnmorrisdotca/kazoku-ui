// View controls for a package's own custom element: drag, pinch, wheel and keys, with no bar. Nothing touches the DOM until it is called.
import { type ChangeInfo, createViewController, type ViewController, type ViewControllerOptions, type ViewState } from "./controller.ts";
import { parseZooming, type Zooming } from "./levels.ts";
import { DEFAULT_LIMITS, type Limits, readLimits } from "./math.ts";

/** A `<kazoku-view-controls for="...">` sets this attribute on the view it is bound to and fires `BAR_EVENT`. Until the bar is removed, only the bar handles input and the element's own gestures are off. */
export const BAR_MARK = "data-kazoku-bar";
export const BAR_EVENT = "kazoku-viewbar";
/** While a bar is bound, the element fires this event whenever its settings may have changed, with `detail.limits`, `detail.immersive` and `detail.zooming`. The bar's `zoom-min`, `zoom-max`, `tilt-max`, `roll-max` and `zooming` attributes override these values, and the bar is immersive if it or the element is. */
export const CARRY_EVENT = "kazoku-viewcarry";
/** Tells a bound bar the view the element is showing now. `detail` is a partial view (`yaw`, `tilt`, `zoom`, and `roll`, `panX`, `panY` when the element has them). The bar applies it and does not send `kazoku-viewchange`. */
export const SHOW_EVENT = "kazoku-viewshow";
/** With no bar bound, the element reports its view with the bar's event name (the event does not bubble), so `checkGestures` can read an element with its own controls the same way it reads a bar. */
export const ELEMENT_CHANGE_EVENT = "kazoku-viewchange";

export interface CarryOptions extends Omit<ViewControllerOptions, "onChange"> {
  /** Draws the state. Changes from the element's drag, pinch, wheel and keys all arrive here. */
  onChange: (state: ViewState, info: ChangeInfo) => void;
  /** Whether the controls are on when the element has no `controls` attribute. True by default; pass false for a still picture. `controls="none"` always turns them off. */
  on?: boolean;
}

export interface ElementControls {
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

/**
 * Adds the shared view gestures to `element`. Call it from `connectedCallback`. A drag turns the view, two fingers pinch, Ctrl or Command with the wheel zooms about the pointer, and a plain wheel moves the view or, at Fit, scrolls the page.
 * The arrow keys, + and -, 0 and Home work once the element has focus, so it gets `tabindex="0"` unless it has one (also when a bar was bound to it first). `touch-action` follows the zoom, and an inline element is made a block, because touch gestures would not reach it otherwise.
 * Nothing moves by itself, so there is nothing to disable for reduced motion.
 *
 * The element's attributes are read now and watched. `controls="none"` turns the gestures off. `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` override the `limits` option, which overrides `DEFAULT_LIMITS`.
 * `immersive` (the attribute, or `immersive: true`) makes a plain wheel zoom about the pointer and a finger drag turn and tip; a bound bar follows it (`CARRY_EVENT`). `double-press="off"` (or `doublePress: false`) disables the double-tap zoom.
 * Each is read again only when its attribute changes, so a value set directly on the controller survives a later `zoom-min` change.
 * A `<kazoku-view-controls>` for the same element takes over while it is there. The bar has its own `double-press`; the element's applies only to the element's own gestures, which are off while a bar is bound.
 *
 * @example
 * const hands = carryControls(element, { immersive: true, doublePress: false, onChange: (state) => draw(state) });
 * element.setAttribute("immersive", "");
 */
export function carryControls(element: HTMLElement, options: CarryOptions): ElementControls {
  const { on = true, limits, immersive, doublePress, zooming, ...rest } = options;
  const base = { ...DEFAULT_LIMITS, ...limits };
  const get = (name: string): string | null => element.getAttribute(name);
  const immersiveNow = (): boolean => immersive === true || element.hasAttribute("immersive");
  const doublePressNow = (): boolean => {
    const attr = get("double-press");
    if (attr !== null) return attr.trim().toLowerCase() !== "off";
    return doublePress !== false;
  };
  const zoomingNow = (): Zooming => {
    const attr = get("zooming");
    return attr !== null ? parseZooming(attr) : (zooming ?? "always");
  };
  const { onChange } = rest;
  // The element sends the bar's event too, unless a bar is bound (then the bar sends it).
  const tell = (state: ViewState, info: ChangeInfo): void => {
    onChange(state, info);
    if (!element.hasAttribute(BAR_MARK)) element.dispatchEvent(new CustomEvent(ELEMENT_CHANGE_EVENT, { detail: { ...state, ...info } }));
  };
  const controller = createViewController({ ...rest, onChange: tell, immersive: immersiveNow(), doublePress: doublePressNow(), zooming: zoomingNow(), limits: readLimits(get, base) });
  let off: (() => void) | undefined;
  let gaveTab = false;
  let gaveBlock = false;

  /** Unbind the gestures. With `all`, also remove the added tabindex and block display (a bound bar still needs them). */
  const hold = (all: boolean): void => {
    off?.();
    off = undefined;
    if (!all) return;
    if (gaveBlock) element.style.removeProperty("display");
    if (gaveTab) element.removeAttribute("tabindex");
    gaveBlock = false;
    gaveTab = false;
  };

  const apply = (changed?: string): void => {
    Object.assign(controller.limits, readLimits(get, base));
    if (changed === "immersive") controller.immersive = immersiveNow();
    if (changed === "double-press") controller.doublePress = doublePressNow();
    if (changed === "zooming") controller.zooming = zoomingNow();
    const { zoom } = controller.state;
    const { zoomMin, zoomMax } = controller.limits;
    if (zoom < zoomMin || zoom > zoomMax) controller.set({ zoom: Math.min(zoomMax, Math.max(zoomMin, zoom)) });
    if (element.hasAttribute(BAR_MARK)) element.dispatchEvent(new CustomEvent<{ limits: Limits; immersive: boolean; zooming: Zooming }>(CARRY_EVENT, { detail: { limits: readLimits(get, base), immersive: immersiveNow(), zooming: controller.zooming } }));
    const asked = get("controls");
    const wanted = asked === null ? on : asked !== "none";
    if (!wanted) hold(true);
    else {
      // A bar bound before the element started still needs focus for its keys and a block for its touch gestures.
      if (!element.hasAttribute("tabindex")) {
        element.tabIndex = 0;
        gaveTab = true;
      }
      if (!gaveBlock && element.ownerDocument.defaultView?.getComputedStyle(element).display === "inline") {
        element.style.display = "block";
        gaveBlock = true;
      }
      if (element.hasAttribute(BAR_MARK)) hold(false);
      else if (off === undefined) off = controller.bind(element);
    }
  };

  const watch = typeof MutationObserver === "function" ? new MutationObserver((records) => {
    const names = records.map((record) => record.attributeName).filter((name): name is string => name !== null);
    if (names.length === 0) apply();
    else for (const name of names) apply(name);
  }) : undefined;
  watch?.observe(element, { attributes: true, attributeFilter: ["controls", "immersive", "double-press", "zooming", "zoom-min", "zoom-max", "tilt-max", "roll-max", BAR_MARK] });
  const onBar = (): void => apply();
  element.addEventListener(BAR_EVENT, onBar);
  apply();

  // The bar's properties (`controller`, `state` and `pause`), so a test or a page can read the element as it reads a bar. Each is added only if the element has no property of that name.
  const surface: Record<string, PropertyDescriptor> = {
    controller: { get: () => controller },
    state: { get: () => controller.state },
    pause: { value: () => controller.pause() },
  };
  const lent = Object.keys(surface).filter((name) => !(name in element));
  for (const name of lent) Object.defineProperty(element, name, { ...surface[name], configurable: true });

  return {
    controller,
    setLimits(next) {
      Object.assign(base, next);
      apply();
    },
    show(view) {
      controller.set(view, true, "show");
      if (element.hasAttribute(BAR_MARK)) element.dispatchEvent(new CustomEvent(SHOW_EVENT, { detail: view }));
    },
    unbind() {
      watch?.disconnect();
      element.removeEventListener(BAR_EVENT, onBar);
      hold(true);
      for (const name of lent) delete (element as unknown as Record<string, unknown>)[name];
      controller.destroy();
    },
  };
}

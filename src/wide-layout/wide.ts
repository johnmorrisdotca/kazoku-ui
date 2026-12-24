// The wide layout (theatre mode) without the element: the choice, applying it to a page, remembering it, and the CSS rule that moves the side panel below the view. Nothing here touches the DOM until a function is called with an element.

/** The attribute set on the target: `data-wide="on"` when wide, none when normal. */
export const WIDE_ATTRIBUTE = "data-wide";
/** The address parameter, with `address`: `?wide=on`. */
export const WIDE_ADDRESS_KEY = "wide";
/** The localStorage key, with a bare `storage`. */
export const WIDE_STORAGE_KEY = "kazoku-wide";
/** Below this width the layout is already one column, so the toggle is hidden and the rule has no effect. */
export const WIDE_MIN_WIDTH_PX = 641;

/** `on`, `1`, `true` and `wide` are wide; `off`, `0`, `false` and `normal` are not; anything else gives `undefined`. */
export function parseWide(value: unknown): boolean | undefined {
  if (typeof value !== "string") return undefined;
  const word = value.trim().toLowerCase();
  if (["on", "1", "true", "wide"].includes(word)) return true;
  if (["off", "0", "false", "normal"].includes(word)) return false;
  return undefined;
}

/** Whether a target is wide now. */
export const wideOf = (target: Element): boolean => target.getAttribute(WIDE_ATTRIBUTE) === "on";

/** Applies the choice to the target. */
export function applyWide(target: Element, wide: boolean): void {
  if (wide) target.setAttribute(WIDE_ATTRIBUTE, "on");
  else target.removeAttribute(WIDE_ATTRIBUTE);
}

/** The places to read a saved choice from. A page that saves nothing passes neither. */
export interface RememberedWide {
  /** An address' search string such as `?wide=on`, read with `addressKey`. */
  search?: string;
  addressKey?: string;
  /** A localStorage-like object and the key in it. A store that throws is treated as empty. */
  storage?: Pick<Storage, "getItem">;
  storageKey?: string;
}

/** The saved choice: from the address first, then the store. `undefined` if neither has one. */
export function readWide(from: RememberedWide): boolean | undefined {
  if (from.search !== undefined) {
    const asked = parseWide(new URLSearchParams(from.search).get(from.addressKey ?? WIDE_ADDRESS_KEY));
    if (asked !== undefined) return asked;
  }
  if (from.storage !== undefined) {
    try {
      return parseWide(from.storage.getItem(from.storageKey ?? WIDE_STORAGE_KEY));
    } catch {
      /* storage is not available */
    }
  }
  return undefined;
}

/** Whether a key press is the user typing: a text field, a select, an editable element, or any key with Ctrl, Command or Alt held. The T key is ignored then. */
export function isTyping(target: Element | null, event: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean }): boolean {
  if (event.ctrlKey === true || event.metaKey === true || event.altKey === true) return true;
  if (target === null || typeof target.closest !== "function") return false;
  return target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])") !== null;
}

export interface WideCssOptions {
  /** The side panel's width in Normal. 320px by default. */
  side?: string;
  /** The view's maximum height in Wide, keeping 16:9. 80vh by default. */
  maxHeight?: string;
}

/**
 * The layout CSS for a page. A `.kazoku-stage` holds a `.kazoku-view` and a `.kazoku-side`. In Normal the panel is a column beside the view. When an ancestor (the page's <html> by
 * default) has `data-wide="on"` the stage is one column: the view takes the full width, 16:9 and no taller than `maxHeight` (a view limited by the maximum height stays full width, so it is wider than 16:9), and the panel moves below it as a row that wraps into a grid. On a
 * phone the stage is always one column. The page's container must not limit its width in Wide (`[data-wide="on"] main { max-width: none }`).
 */
export function wideCss(options: WideCssOptions = {}): string {
  const side = options.side ?? "320px";
  const max = options.maxHeight ?? "80vh";
  return `.kazoku-stage { display: grid; grid-template-columns: minmax(0, 1fr) ${side}; gap: 12px; align-items: start; }
.kazoku-stage > .kazoku-view, .kazoku-stage > .kazoku-side { min-width: 0; }
@media (max-width: ${WIDE_MIN_WIDTH_PX - 1}px) { .kazoku-stage { grid-template-columns: minmax(0, 1fr); } }
@media (min-width: ${WIDE_MIN_WIDTH_PX}px) {
  [${WIDE_ATTRIBUTE}="on"] .kazoku-stage { grid-template-columns: minmax(0, 1fr); }
  [${WIDE_ATTRIBUTE}="on"] .kazoku-stage > .kazoku-view { width: 100%; height: auto; aspect-ratio: 16 / 9; max-height: ${max}; }
  [${WIDE_ATTRIBUTE}="on"] .kazoku-stage > .kazoku-side { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 12px; align-items: start; }
}
`;
}

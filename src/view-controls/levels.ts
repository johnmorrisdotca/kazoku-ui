// The control levels, paces and other option parsers. They are pure, so a server or a test can use them.

/** `basic`, the default, has turn, zoom with its readout, Fit and Auto-turn, and the speed while the view turns. `advanced` adds the speed buttons, the turn direction, Front and the pan pad. */
export type Level = "basic" | "advanced";

export const parseLevel = (text: string | null | undefined): Level | undefined => (text === "basic" || text === "advanced" ? text : undefined);

/** The default localStorage key for the chosen level. The `storage` attribute sets another. */
export const LEVEL_STORAGE_KEY = "kazoku-view-controls";

/** The named speeds from 0.12 and 0.13: `medium` is the element's `speed`, `slow` half of it and `fast` twice it. A pace can now be any number (see the `pace` and `paces` attributes), but these names are still read as 0.5, 1 and 2. */
export type Pace = "slow" | "medium" | "fast";

export const PACES: readonly Pace[] = ["slow", "medium", "fast"];

export const PACE_FACTOR: Record<Pace, number> = { slow: 0.5, medium: 1, fast: 2 };

export const parsePace = (text: string | null | undefined): Pace | undefined => PACES.find((pace) => pace === text);

/**
 * The default turn speed in degrees a second at a pace of 1, used when a page gives no `speed` (one turn in 30 seconds).
 * Until 0.33 it was 30 (one turn in 12 seconds), which felt fast for turning a whole view. A pace of 1 is now about what 0.4 was.
 */
export const TURN_SPEED = 12;

/** The default paces on the turn speed buttons: the page's own speed and three slower ones. */
export const TURN_PACES: readonly number[] = [0.125, 0.25, 0.5, 1];

/** The seconds one full turn takes at `speed` degrees a second times `pace`, or `Infinity` if the view does not move. */
export const turnSeconds = (speed: number, pace: number): number => {
  const rate = Math.abs(speed * pace);
  return rate > 0 ? 360 / rate : Number.POSITIVE_INFINITY;
};

/** The Auto-turn direction. Dragging right increases `yaw`, so `right` is a positive speed and `left` a negative one. How that looks depends on the page's drawing. */
export type Direction = "left" | "right";

/** Parses `left` or `right` from an attribute or the address, ignoring case and surrounding spaces. Returns `undefined` for anything else. */
export const parseDirection = (text: string | null | undefined): Direction | undefined => {
  const word = text?.trim().toLowerCase();
  return word === "left" || word === "right" ? word : undefined;
};

/** Which axis Auto-turn drives. `angle` is yaw, the default. `all` is a tumble on yaw, tilt and roll at once. */
export type TurnAxis = "angle" | "tilt" | "roll" | "all";

/** Parses an axis from an attribute or the address, ignoring case and surrounding spaces. Returns `undefined` for anything else. */
export const parseAxis = (text: string | null | undefined): TurnAxis | undefined => {
  const word = text?.trim().toLowerCase();
  return word === "angle" || word === "tilt" || word === "roll" || word === "all" ? word : undefined;
};

/**
 * How the user may zoom the view (the `zooming` attribute). `always`, the default, allows the wheel with Ctrl, Command or Alt, a pinch, a double press, the buttons and the keys.
 * `focus` leaves the wheel to the page until the view has focus (from a press or Tab), then behaves like `always`. `buttons` leaves the wheel and pinch to the page and zooms only with the buttons, slider and keys. `none` allows no user zoom and hides the zoom buttons, slider and readout.
 */
export type Zooming = "always" | "focus" | "buttons" | "none";

export const ZOOMINGS: readonly Zooming[] = ["always", "focus", "buttons", "none"];

/** Parses a `zooming` value from an attribute or the address, ignoring case and surrounding spaces. Anything else, or no value, is `always`. */
export const parseZooming = (text: string | null | undefined): Zooming => {
  const word = text?.trim().toLowerCase();
  return ZOOMINGS.find((zooming) => zooming === word) ?? "always";
};

/** Formats a zoom for the readout: `1×`, `2.4×`. Below 1 it keeps two significant figures, so a small zoom never shows as `0×`. */
export const zoomText = (zoom: number): string => `${Number(zoom < 1 ? zoom.toPrecision(2) : zoom.toFixed(1))}×`;

/**
 * The layout of the controls (the `layout` attribute). `classic`, the default, is the bar as it was in 0.10 and earlier. `horizontal` is a bar under the view with the zoom slider.
 * `vertical` is a column beside the view. `compact` is one short row for a card or a phone, with the rest behind More. The level (`controls`) sets what is shown, and the layout sets where.
 */
export type Layout = "classic" | "horizontal" | "vertical" | "compact";

export const LAYOUTS: readonly Layout[] = ["classic", "horizontal", "vertical", "compact"];

/** Returns `text` if it names a layout, otherwise `classic`. */
export const parseLayout = (text: string | null | undefined): Layout => LAYOUTS.find((layout) => layout === text) ?? "classic";

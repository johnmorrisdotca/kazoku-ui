// The choices stored in the page's address. These are pure string functions, so a server or a test can use them. Only lasting choices are stored
// (angle, tilt, zoom, roll and the auto-turn settings). The pan is in pixels of one screen, and whether the view is turning changes from moment to moment, so neither is stored.
import { type Direction, PACE_FACTOR, parseAxis, parseDirection, parsePace, type TurnAxis } from "./levels.ts";
import { clamp, DEFAULT_LIMITS, type Limits, wrapYaw } from "./math.ts";

export interface AddressKeys {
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

export const DEFAULT_KEYS: AddressKeys = { yaw: "yaw", tilt: "tilt", zoom: "zoom", speed: "pace", direction: "direction", roll: "roll", axis: "axis", tiltDirection: "tiltDirection", rollDirection: "rollDirection", tiltPace: "tiltPace", rollPace: "rollPace" };

export interface AddressChoices {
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

const rounded = (value: number, places: number): number => Number(value.toFixed(places));

// A page may already use either new name for an older choice.
function paceKeys(keys: AddressKeys) {
  const used = new Set([
    keys.yaw, keys.tilt, keys.zoom, keys.drag ?? "drag", keys.speed ?? "pace", keys.direction ?? "direction",
    keys.roll ?? "roll", keys.axis ?? "axis", keys.tiltDirection ?? "tiltDirection", keys.rollDirection ?? "rollDirection",
  ]);
  const tiltPace = keys.tiltPace ?? "tiltPace";
  const rollPace = keys.rollPace ?? "rollPace";
  return {
    tiltPace: used.has(tiltPace) ? undefined : tiltPace,
    rollPace: used.has(rollPace) || rollPace === tiltPace ? undefined : rollPace,
  };
}

/** Read the choices from a query string (`?yaw=40`, with or without the `?`). Missing or invalid values are left out of the result. */
export function parseAddress(search: string, keys: AddressKeys = DEFAULT_KEYS, limits: Limits = DEFAULT_LIMITS): Partial<AddressChoices> {
  const params = new URLSearchParams(search);
  const out: Partial<AddressChoices> = {};
  const number = (key: string): number | undefined => {
    const text = params.get(key);
    if (text === null || text.trim() === "") return undefined;
    const value = Number(text);
    return Number.isFinite(value) ? value : undefined;
  };
  const yaw = number(keys.yaw);
  const tilt = number(keys.tilt);
  const zoom = number(keys.zoom);
  if (yaw !== undefined) out.yaw = rounded(wrapYaw(yaw), 0);
  if (tilt !== undefined) out.tilt = rounded(clamp(tilt, -limits.tiltMax, limits.tiltMax), 0);
  const roll = number(keys.roll ?? "roll");
  if (roll !== undefined) out.roll = rounded(clamp(wrapYaw(roll), -limits.rollMax, limits.rollMax), 0);
  const axis = parseAxis(params.get(keys.axis ?? "axis"));
  if (axis !== undefined) out.axis = axis;
  if (zoom !== undefined) out.zoom = rounded(clamp(zoom, limits.zoomMin, limits.zoomMax), 2);
  const said = params.get(keys.speed ?? "pace");
  // The pace is a number, or one of the words used in 0.12 and 0.13 (`slow`, `medium`, `fast`), which old links still have.
  const named = parsePace(said);
  const value = named !== undefined ? PACE_FACTOR[named] : said === null || said.trim() === "" ? Number.NaN : Number(said);
  if (Number.isFinite(value)) out.pace = value;
  const paces = paceKeys(keys);
  for (const name of ["tiltPace", "rollPace"] as const) {
    const key = paces[name];
    if (key === undefined) continue;
    const pace = number(key);
    if (pace !== undefined) out[name] = pace;
  }
  const direction = parseDirection(params.get(keys.direction ?? "direction"));
  if (direction !== undefined) out.direction = direction;
  const tiltDirection = parseDirection(params.get(keys.tiltDirection ?? "tiltDirection"));
  if (tiltDirection !== undefined) out.tiltDirection = tiltDirection;
  const rollDirection = parseDirection(params.get(keys.rollDirection ?? "rollDirection"));
  if (rollDirection !== undefined) out.rollDirection = rollDirection;
  return out;
}

/**
 * Returns a query string (with its `?`, or empty) that stores `choices` and keeps every other parameter of `search`. A choice at its starting value is left out, so an unchanged view has a plain address.
 * Set `leaveYaw` while the view turns by itself to leave the angle, tilt and roll in the address as they are (they would change every frame). `startZoom` is the zoom the view opens at (1, Fit, unless the page starts elsewhere).
 * `startPace` is the pace the page starts at (1 unless the page sets another). Only that pace is left out, so a page that starts at 1440 still stores a chosen 1.
 * `starts` gives the page's starting axis and directions for Tilt and Roll. By default these are `angle` and `right`.
 */
export function formatAddress(search: string, choices: AddressChoices, keys: AddressKeys = DEFAULT_KEYS, leaveYaw = false, startZoom = 1, startPace = 1, starts: Pick<AddressChoices, "axis" | "tiltDirection" | "rollDirection"> = {}): string {
  const params = new URLSearchParams(search);
  const set = (key: string, value: string | undefined): void => {
    if (value === undefined) params.delete(key);
    else params.set(key, value);
  };
  if (!leaveYaw) {
    set(keys.yaw, Math.round(choices.yaw) === 0 ? undefined : String(rounded(wrapYaw(choices.yaw), 0)));
    set(keys.tilt, Math.round(choices.tilt) === 0 ? undefined : String(rounded(choices.tilt, 0)));
    if (choices.roll !== undefined) set(keys.roll ?? "roll", Math.round(choices.roll) === 0 ? undefined : String(rounded(wrapYaw(choices.roll), 0)));
  }
  set(keys.zoom, Math.abs(choices.zoom - startZoom) < 0.005 ? undefined : String(rounded(choices.zoom, 2)));
  // An old link may still have `drag=turn`. It has no effect now, so it is removed the next time the address is written.
  set(keys.drag ?? "drag", undefined);
  // The pace key changes only when the caller passes a pace. The page's starting pace is left out.
  const paceKey = keys.speed ?? "pace";
  if (choices.pace !== undefined) set(paceKey, choices.pace === startPace || !Number.isFinite(choices.pace) ? undefined : String(choices.pace));
  const paces = paceKeys(keys);
  for (const name of ["tiltPace", "rollPace"] as const) {
    const key = paces[name];
    const pace = choices[name];
    if (key !== undefined && pace !== undefined) set(key, pace === null || !Number.isFinite(pace) ? undefined : String(pace));
  }
  if (choices.direction !== undefined) set(keys.direction ?? "direction", choices.direction === null ? undefined : choices.direction);
  if (choices.axis !== undefined) set(keys.axis ?? "axis", choices.axis === null || choices.axis === (starts.axis ?? "angle") ? undefined : choices.axis);
  for (const name of ["tiltDirection", "rollDirection"] as const) {
    const way = choices[name];
    if (way !== undefined) set(keys[name] ?? name, way === null || way === (starts[name] ?? "right") ? undefined : way);
  }
  const text = params.toString();
  return text === "" ? "" : `?${text}`;
}

/** Parse the `address-keys` attribute. `yaw:a,tilt:b` renames those two keys and keeps the default for the rest. */
export function parseKeys(text: string | null): AddressKeys {
  const keys = { ...DEFAULT_KEYS };
  for (const part of (text ?? "").split(",")) {
    const [name, key] = part.split(":").map((s) => s.trim());
    if (name !== undefined && key !== undefined && key !== "" && name in keys) keys[name as keyof AddressKeys] = key;
  }
  return keys;
}

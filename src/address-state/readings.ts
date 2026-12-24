// The family's shared keys and values for the readings switch (ふりがな, furigana: small kana readings beside kanji): `?readings=on` in the address, `kazoku-readings` on the device.
// Each package draws its own switch with its display options (not in the view controls) and shows it only where there is kanji. This module stores the choice.
import { localStore, remember } from "../shared/store.ts";

/** The address key: `?readings=on` turns the readings on. */
export const READINGS_KEY = "readings";
/** The value the address is given when the readings are on. Off is no key at all. */
export const READINGS_ON = "on";
/** The localStorage key for the user's own setting of the switch. */
export const READINGS_STORAGE_KEY = "kazoku-readings";

const ON = ["", "on", "1", "true", "yes"];
const OFF = ["off", "0", "false", "no"];

/** Parses the address value for readings: on for `on`, `1`, `true`, `yes` or the bare key (`?readings`), off for `off`, `0`, `false` or `no` (any case, spaces around it ignored), and `undefined` for no key or any other value. The caller then uses the choice saved on the device, or off if there is none. */
export function parseReadings(value: string | null | undefined): boolean | undefined {
  if (value === null || value === undefined) return undefined;
  const word = value.trim().toLowerCase();
  return ON.includes(word) ? true : OFF.includes(word) ? false : undefined;
}

/** Where to read the choice from. A page that saves nothing passes neither. */
export interface RememberedReadings {
  /** A URL's search string such as `?readings=on`. */
  search?: string;
  /** A localStorage-like object. A store that throws is treated as empty. */
  storage?: Pick<Storage, "getItem">;
}

/** Whether readings start on: from the address, else from the setting saved on the device, else off. */
export function readReadings(from: RememberedReadings = {}): boolean {
  if (from.search !== undefined) {
    const asked = parseReadings(new URLSearchParams(from.search).get(READINGS_KEY));
    if (asked !== undefined) return asked;
  }
  if (from.storage !== undefined) {
    try {
      const kept = from.storage.getItem(READINGS_STORAGE_KEY);
      if (kept === READINGS_ON) return true;
    } catch {
      /* storage is unavailable */
    }
  }
  return false;
}

/** The address change for a choice, for `applyParams` or an address state's `setMany`: `{ readings: "on" }`, or `{ readings: null }` to take it off. */
export function readingsParams(on: boolean): { [READINGS_KEY]: string | null } {
  return { [READINGS_KEY]: on ? READINGS_ON : null };
}

/** Saves the user's setting of the switch on the device (`on` or `off`) for the next visit. Only the user's own presses are saved, not choices from a link. */
export function keepReadings(on: boolean): void {
  remember(READINGS_STORAGE_KEY, on ? READINGS_ON : "off");
}

/** This browser's localStorage, for `readReadings({ search, storage: readingsStorage() })`. */
export const readingsStorage = (): Storage | undefined => localStore();

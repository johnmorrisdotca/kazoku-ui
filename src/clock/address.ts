// A clock in the address: `?time=2026-11-10T12:00:00Z&speed=3600&play=off`. A time, speed or pause in a link is applied, so a shared link opens where the sender was. Pure.
import type { FamilyClock, FamilyClockOptions } from "./clock.ts";

/** The address keys for the time, the speed and playback. */
export const CLOCK_KEYS = { time: "time", speed: "speed", play: "play" } as const;

/** The farthest a `Date` reaches from 1970, either way, in ms. */
const MAX_DATE_MS = 8.64e15;

/**
 * Reads the clock settings from an address, as options for `createFamilyClock`. `time` is `now`, a number of milliseconds since 1970, or a date and time (`2026-11-10T12:00:00Z`);
 * `speed` is a number; `play` is `on` or `off` (`off` is a pause). Other values and missing keys are ignored, so the clock uses its default.
 *
 * @param search - The address's query string, with or without the `?`, or its `URLSearchParams`.
 * @returns The options found in the address.
 * @example
 * readClockAddress("?time=2026-11-10T12:00:00Z&speed=3600&play=off");
 * // { start: 1794312000000, speed: 3600, paused: true }
 */
export function readClockAddress(search: string | URLSearchParams): FamilyClockOptions {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const out: FamilyClockOptions = {};
  const time = params.get(CLOCK_KEYS.time)?.trim();
  if (time === "now") out.start = "now";
  else if (time) {
    const value = /^-?\d+$/.test(time) ? Number(time) : Date.parse(time);
    // Past the range of a Date there is no time to show.
    if (Math.abs(value) <= MAX_DATE_MS) out.start = value;
  }
  const speed = params.get(CLOCK_KEYS.speed)?.trim();
  if (speed && Number.isFinite(Number(speed))) out.speed = Number(speed);
  const play = params.get(CLOCK_KEYS.play)?.trim().toLowerCase();
  if (play === "on" || play === "true" || play === "1") out.paused = false;
  else if (play === "off" || play === "false" || play === "0") out.paused = true;
  return out;
}

/**
 * The clock's state as address parameters, for `applyParams` or an address writer: the time as a date and time, the speed, and `on` or `off`.
 *
 * @param clock - The clock.
 * @returns The address keys and values.
 * @example
 * clockAddress(createFamilyClock({ start: Date.UTC(2026, 0, 1), speed: 60 })); // { time: "2026-01-01T00:00:00.000Z", speed: "60", play: "on" }
 */
export function clockAddress(clock: Pick<FamilyClock, "time" | "speed" | "running">): Record<string, string> {
  return { [CLOCK_KEYS.time]: new Date(Math.max(-MAX_DATE_MS, Math.min(MAX_DATE_MS, clock.time))).toISOString(), [CLOCK_KEYS.speed]: String(clock.speed), [CLOCK_KEYS.play]: clock.running ? "on" : "off" };
}

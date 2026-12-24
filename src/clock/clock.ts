// The family's clock: the time a page shows, the speed it runs at and whether it is running. Moved from wakusei-planets' `GameClock` (src/space/clock.ts), whose rules are kept:
// it counts the real time between two updates, not a fixed step per frame; it has no limit of its own; a pause keeps the time. New here: pause and play, a speed
// that is kept while paused, an opening speed that follows the body in focus until the user sets the speed, a paused start for reduced motion, and
// `onChange`. Pure, no DOM: it reads `performance.now()` in a page, and a test passes its own time source.

/** A clock's time sources: the page's monotonic clock (`performance.now()`) and the wall clock (`Date.now()`), both in milliseconds. */
export interface ClockSource {
  /** The page's monotonic clock, used to measure elapsed time. */
  now(): number;
  /** The wall clock, used when the clock follows real time (`"now"` at speed 1). */
  wall(): number;
  /** True while the tab is hidden; no `"tick"` is sent then. Defaults to the document's `visibilityState`, if there is a document. */
  hidden?(): boolean;
}

/** Why a clock notified its listeners. */
export type ClockReason = "tick" | "set" | "speed" | "play" | "pause";

/** What a listener receives. */
export interface ClockChange {
  /** The clock's time, in milliseconds since 1970. */
  time: number;
  speed: number;
  running: boolean;
  reason: ClockReason;
}

/** The clock `createFamilyClock` returns. */
export interface FamilyClock {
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

/** The options for `createFamilyClock`. All are optional: by default the clock starts at the real time, running, at speed 1. */
export interface FamilyClockOptions {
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

const finite = (value: number | undefined, otherwise: number): number => (typeof value === "number" && Number.isFinite(value) ? value : otherwise);

/**
 * Whether the user asked their system for reduced motion. False where there is no `matchMedia` (a server or a test).
 * @returns True for `prefers-reduced-motion: reduce`.
 */
export function prefersReducedMotion(): boolean {
  try {
    return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/** The browser's clocks. */
export function browserSource(): ClockSource {
  return {
    now: () => globalThis.performance.now(),
    wall: () => Date.now(),
    hidden: () => (globalThis.document as Document | undefined)?.visibilityState === "hidden",
  };
}

/**
 * The family's clock. It advances by the real time between two updates, not by a fixed step per frame: at 86,400 times real time it moves a day for every real second on any machine,
 * however slowly it draws, so a view drawn five times a second shows the same time as one drawn sixty times. It has no limit of its own: a page that was out of sight jumps to where the speed
 * would have taken it. Time spent paused is not counted: `play` resumes from where the clock stopped.
 *
 * By default it starts at the real time, running, at speed 1. A page with a body in focus passes that body's opening speed to `openAt` (or `openingSpeed`).
 * A time, speed or pause from a link takes priority. For a user who asked for reduced motion it starts paused, with Play ready.
 *
 * @param options - The starting state.
 * @returns The clock.
 * @example
 * const clock = createFamilyClock({ start: Date.UTC(2026, 0, 1), speed: 3600 });
 * clock.advance();           // update the time: an hour of game time for each real second
 * clock.pause();             // time stops; the speed (3600) is kept
 * clock.play();              // resumes from where it stopped
 * const stop = clock.onChange(({ time, running, reason }) => console.log(reason, new Date(time).toISOString(), running));
 * stop();
 */
export function createFamilyClock(options: FamilyClockOptions = {}): FamilyClock {
  const source = options.source ?? browserSource();
  const tickMs = Math.max(0, finite(options.tickMs, 250));
  const opening = finite(options.openingSpeed, 1);
  const hidden = (): boolean => (source.hidden === undefined ? false : source.hidden());
  const listeners = new Set<(change: ClockChange) => void>();

  let mode: number | "now" = options.start ?? "now";
  let time = mode === "now" ? source.wall() : mode;
  let rate = finite(options.speed, opening);
  let touched = options.speed !== undefined && Number.isFinite(options.speed);
  let resumeRate = rate !== 0 ? rate : opening !== 0 ? opening : 1;
  let paused = options.paused ?? options.reducedMotion ?? prefersReducedMotion();
  let last = source.now();
  let toldAt = -Infinity;

  const running = (): boolean => !paused && rate !== 0;
  const tell = (reason: ClockReason): void => {
    const change: ClockChange = { time, speed: rate, running: running(), reason };
    for (const listener of [...listeners]) listener(change);
  };
  /** Advance the time to `now` at the current speed. */
  const bring = (now: number): void => {
    if (running()) {
      if (rate === 1 && mode === "now") time = source.wall();
      else time += Math.max(0, now - last) * rate;
    }
    last = Math.max(last, now);
  };
  /** From here on, use the stored time, not the wall clock. */
  const hold = (): void => {
    mode = time;
  };

  return {
    get time() {
      return time;
    },
    get speed() {
      return rate;
    },
    get running() {
      return running();
    },
    get touched() {
      return touched;
    },
    advance(now = source.now()) {
      bring(now);
      if (running() && !hidden() && now - toldAt >= tickMs && listeners.size > 0) {
        toldAt = now;
        tell("tick");
      }
      return time;
    },
    set(value, now = source.now()) {
      if (value !== "now" && !Number.isFinite(value)) return;
      mode = value;
      time = value === "now" ? source.wall() : value;
      last = now;
      tell("set");
    },
    setSpeed(value, now = source.now()) {
      bring(now);
      hold();
      rate = Number.isFinite(value) ? value : 1;
      if (rate !== 0) resumeRate = rate;
      touched = true;
      last = now;
      tell("speed");
    },
    play(now = source.now()) {
      bring(now);
      if (rate === 0) rate = resumeRate;
      paused = false;
      hold();
      last = now;
      tell("play");
    },
    pause(now = source.now()) {
      bring(now);
      hold();
      paused = true;
      last = now;
      tell("pause");
    },
    openAt(value, now = source.now()) {
      if (touched || !Number.isFinite(value)) return false;
      if (value === rate) return true;
      bring(now);
      hold();
      rate = value;
      if (rate !== 0) resumeRate = rate;
      last = now;
      tell("speed");
      return true;
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

// The stand-in clock that the demo and the tests use to drive the control bar.
//
// TODO: replace the stand-in with `createFamilyClock` from `@johnmorrisdotca/kazoku-ui/clock`. `BarClock` (clock.ts) is the
// part of `FamilyClock` that the bar uses, so the bar itself should not need to change. To finish: delete `createStandInClock`
// below, make `BarClock` an alias of `Pick<FamilyClock, ...>` imported from `../clock/index.ts`, and have the demo use `createFamilyClock`.
// Nothing outside the demo and the tests uses `createStandInClock`, and it is not exported from the package.
import type { BarClock, BarClockChange } from "./clock.ts";

/** A clock for the demo and the tests to drive the bar with: a moment, a speed, play and pause, and a count of the real time that has passed. */
export function createStandInClock(options: { time?: number | "now"; speed?: number; running?: boolean; now?: () => number } = {}): BarClock & { advance(): void } {
  const real = options.now ?? (() => Date.now());
  let time = options.time === undefined || options.time === "now" ? real() : options.time;
  let speed = options.speed ?? 1;
  // With reduced motion it starts paused, ready for Play (the family clock does the same).
  let running = options.running ?? globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches !== true;
  let last = real();
  const listeners = new Set<(change: BarClockChange) => void>();
  let timer: ReturnType<typeof setInterval> | undefined;
  // Like the family clock, this sends "tick" at most four times a second, and never while paused or in a hidden tab.
  const schedule = (): void => {
    const wanted = listeners.size > 0 && running && speed !== 0 && (globalThis.document === undefined || globalThis.document.visibilityState === "visible");
    if (wanted && timer === undefined) {
      timer = setInterval(() => {
        advance();
        tell("tick");
      }, 250);
    } else if (!wanted && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };
  const tell = (reason: BarClockChange["reason"]): void => {
    for (const listener of listeners) listener({ time, speed, running: running && speed !== 0, reason });
    schedule();
  };
  globalThis.document?.addEventListener("visibilitychange", () => {
    advance();
    schedule();
  });
  const advance = (): void => {
    const at = real();
    if (running) time += (at - last) * speed;
    last = at;
  };
  return {
    get time() {
      advance();
      return time;
    },
    get speed() {
      return speed;
    },
    get running() {
      return running && speed !== 0;
    },
    advance,
    set(next) {
      advance();
      time = next === "now" ? real() : next;
      tell("set");
    },
    setSpeed(next) {
      advance();
      speed = next;
      tell("speed");
    },
    play() {
      advance();
      running = true;
      tell("play");
    },
    pause() {
      advance();
      running = false;
      tell("pause");
    },
    onChange(fn) {
      listeners.add(fn);
      schedule();
      return () => {
        listeners.delete(fn);
        schedule();
      };
    },
  };
}

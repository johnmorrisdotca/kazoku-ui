// The clock a view follows. A view (a package's element) uses its own clock until a page gives it another. While it follows an outside clock it reads the time from that clock.
// When detached, it continues from the same time. Pure, no DOM, so every package's element works the same way.
import { createFamilyClock, type ClockChange, type FamilyClock, type FamilyClockOptions } from "./clock.ts";

/** What `createClockSlot` returns. */
export interface ClockSlot {
  /** The clock to read the time from: the outside clock if one is attached, else the view's own. */
  readonly clock: FamilyClock;
  /** True while an outside clock is attached. */
  readonly attached: boolean;
  /** Follows an outside clock. The view's own clock is dropped, and listeners now receive the outside clock's changes. */
  attach(outside: FamilyClock): void;
  /** Detaches the outside clock and returns a new clock of the view's own with the same time, speed and pause state. Does nothing if no clock is attached. */
  detach(): FamilyClock;
  /** Listens for changes of whichever clock is in use; one subscription lasts for the life of the slot. Returns a function that stops listening. */
  onChange(listener: (change: ClockChange) => void): () => void;
  /** Stops listening to the clock in use. */
  dispose(): void;
}

/**
 * Holds a view's clock. A view reads `slot.clock` at each draw and requests a redraw when `onChange` fires. To share one clock between views, a page calls `attach` on each.
 * While a clock is attached the view ignores its own `time` and `speed` attributes: writes to them go to the shared clock (`slot.clock.set`, `slot.clock.setSpeed`).
 *
 * @param options - The options for the view's own clock, as for `createFamilyClock`.
 * @returns The slot.
 * @example
 * const slot = createClockSlot({ start: Date.UTC(2026, 0, 1), speed: 60 });
 * const stop = slot.onChange(() => requestDraw());
 * slot.attach(sharedClock);      // the time now comes from sharedClock
 * slot.clock.time;               // sharedClock's time
 * slot.detach();                 // its own clock again, with the same time and speed
 * stop();
 */
export function createClockSlot(options: FamilyClockOptions = {}): ClockSlot {
  const listeners = new Set<(change: ClockChange) => void>();
  let current = createFamilyClock(options);
  let outside = false;
  let unhook: (() => void) | undefined;
  const hook = (): void => {
    unhook?.();
    unhook = current.onChange((change) => {
      for (const listener of [...listeners]) listener(change);
    });
  };
  hook();
  return {
    get clock() {
      return current;
    },
    get attached() {
      return outside;
    },
    attach(clock) {
      if (clock === current) return;
      current = clock;
      outside = true;
      hook();
    },
    detach() {
      if (!outside) return current;
      const gone = current;
      current = createFamilyClock({ ...options, start: gone.time, speed: gone.speed, paused: !gone.running });
      outside = false;
      hook();
      return current;
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      unhook?.();
      unhook = undefined;
      listeners.clear();
    },
  };
}

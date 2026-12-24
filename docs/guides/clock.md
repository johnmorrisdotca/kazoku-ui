---
title: The family clock
section: how-to
order: 24
description: "One time, speed and Play or Pause state for every view on a page. It counts real time, starts at the focused body's speed, waits for Play under reduced motion, and can be shared between views."
---

`@johnmorrisdotca/kazoku-ui/clock` is the family's shared clock. It has a **time** (milliseconds since 1970, UTC), a **speed** (game seconds per real second) and a **running** state. It was wakusei-planets' `GameClock`, moved here so that every package and the shared scene read the same time. It does not use the DOM, so it can be imported on a server.

```ts no-check
import { createFamilyClock } from "@johnmorrisdotca/kazoku-ui/clock";

const clock = createFamilyClock({ start: Date.UTC(2026, 0, 1), speed: 3600 });
clock.advance();      // updates the time: an hour of game time for each real second
clock.pause();        // holds the time; the speed (3600) is kept
clock.play();         // continues from the held time
clock.set("now");     // follow the real time again
const stop = clock.onChange(({ time, running, reason }) => console.log(reason, new Date(time).toISOString(), running));
stop();
```

## How it works

- **It counts real time, not frames.** `advance(now)` adds the real time since the last call, multiplied by the speed. At 86,400× it advances a day per real second on any machine, so a view drawn five times a second shows the same time (within 1%) as one drawn sixty times. It has no speed limit of its own: when a hidden page becomes visible again, the time is where the speed would have taken it.
- **Pausing holds the time.** `pause` keeps the time and speed, and `play` continues from there without counting the paused period. (A clock that was following real time does not jump back to it on Play.) A speed of 0 also holds the time, and `play` then restores the previous speed.
- **`running`** is true when the clock is neither paused nor at speed 0.
- **`onChange`** receives a `"tick"` at most four times a second (none while the clock is paused or the tab is hidden), and each `"set"`, `"speed"`, `"play"` and `"pause"` immediately. Ticks come from `advance`, so a page that draws no frames gets none.

## Starting state

With no options, `createFamilyClock()` starts at the real time, **running**, at speed 1. A page with a focused body passes that body's **opening speed** (the speed at which its motion becomes visible) to `openAt(speed)`; `composeScene` does this when the focus changes. `openAt` has an effect only until the user chooses a speed: `setSpeed` (the user's choice, from the speed buttons) or a `speed` in the link sets `touched`, and after that `openAt` does not change the speed. So moving the focus from the Earth to Mars changes the speed only if the user has not set one.

- **A link can set the clock.** `readClockAddress("?time=2026-11-10T12:00:00Z&speed=3600&play=off")` returns `{ start, speed, paused }` for `createFamilyClock`. `time` is `now`, a number of milliseconds or a date and time; `play` is `on` or `off`. `clockAddress(clock)` returns the keys for a clock's state (`time`, `speed`, `play`), for `applyParams` or an address writer, and `CLOCK_KEYS` lists their names.
- **With reduced motion, the clock starts paused.** If the user's system asks for reduced motion (read by default with `prefersReducedMotion()`; the `reducedMotion` option overrides it), the clock starts **paused** at its opening speed until Play is pressed. A `play=on` or `play=off` in the link takes precedence. The replay bar behaves the same way: under reduced motion its Play button stays enabled and only the user's press starts it (its `user-play` attribute is still accepted but changes nothing).

## Following a shared clock

A package's element keeps a `ClockSlot` from `createClockSlot(options)`. It reads `slot.clock` at each draw and requests a redraw when `slot.onChange` fires. To share one clock between views, call `slot.attach(sharedClock)` on each; the element then ignores its own `time` and `speed` attributes (setting either still changes `slot.clock`). `slot.detach()` creates and returns a new clock of the element's own, starting with the shared clock's time, speed and pause state.

```ts no-check
import { createClockSlot, createFamilyClock } from "@johnmorrisdotca/kazoku-ui/clock";

const shared = createFamilyClock();
const slot = createClockSlot({ start: Date.UTC(2026, 0, 1) });   // the view's own clock until another is attached
const stop = slot.onChange(() => requestDraw());
slot.attach(shared);
slot.clock.time;    // the shared clock's time
slot.detach();      // a clock of its own again, from that time and speed
stop();
```

## Testing

`createFamilyClock({ source })` accepts the page's two time sources as `{ now, wall, hidden? }`, so a test can simulate five frames a second or a hidden tab. The default is `browserSource()`.

## Imports

| Import | Contents |
| --- | --- |
| `clock` | `createFamilyClock`, `createClockSlot`, `readClockAddress`, `clockAddress`, `CLOCK_KEYS`, `prefersReducedMotion` and `browserSource`, with their types. No DOM. |

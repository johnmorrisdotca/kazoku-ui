---
title: Replay bar
section: how-to
order: 17
description: Play, pause, back to the start and repeat, with the family's speed buttons on the same row and the state in the address. The bar reports the pressed button, and the page moves the view.
---

Play, pause, back to the start and repeat, with the family's speed buttons on the same row. The bar reports the pressed button, and the page moves the view.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/replay-bar/define";
</script>

<kazoku-replay-bar address steps="1 60 600"></kazoku-replay-bar>
```

The `detail` of the `kazoku-replay` event is `{ action, playing, repeat, reason }`. `action` is `play`, `pause`, `start` or `repeat`. `playing` and `repeat` are attributes, and with `address` they are stored as `play=on` and `repeat=on`. `address-keys="play:p,repeat:r"` renames them.

`no-repeat` removes the Repeat button, and no repeat is reported. `back-label` is the label of the button that goes back to the start. The default is Start (最初へ in Japanese).

The speed buttons are the same `<kazoku-speed-buttons>`. `steps` is the list, and `speed` is the current speed. Their address key is `replay-speed`, or the value of `speed-key`, so it does not conflict with a view's `pace`. A change sends `kazoku-speedchange`.

`scrub` adds [the time scrubber](time-scrubber.md) on a line under the buttons: `range-from` and `range-to` are its range, `date` and `date-scale` its day and scale. It sends `kazoku-timechange` and does not play, pause or restart the replay.

With reduced motion, nothing starts by itself: `play=on` in the address, the `playing` attribute and the `playing` property have no effect until the user presses Play. This is the same rule as in [the family clock](clock.md). Up to 0.33 the button was disabled unless the element had `user-play`; that attribute is still accepted but has no effect.

```ts
import { flagOn, addressKeys } from "@johnmorrisdotca/kazoku-ui/replay-bar";

console.log(flagOn("on"), addressKeys("play:p").play);
```

## Imports

| Import | What it is |
| --- | --- |
| `replay-bar/define` | Runs `defineReplayBar()`, which registers `<kazoku-replay-bar>` if the tag is not already registered. |
| `replay-bar/element` | The class `ReplayBarElement`, to register it yourself. |
| `replay-bar` | The functions without DOM code: `flagOn`, `addressKeys`, and the address keys `PLAY_KEY` (`play`), `REPEAT_KEY` (`repeat`) and `SPEED_KEY` (`replay-speed`). |

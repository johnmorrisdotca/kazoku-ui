---
title: Replay bar
section: how-to
order: 17
description: Play, pause, restart and repeat buttons, with the family's speed buttons on the same row and the state in the address. Your page moves the view.
---

Play, pause, back to the start and repeat, with the family's speed buttons on the same row. The bar reports which button was pressed, and your page moves the view.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/replay-bar/define";
</script>

<kazoku-replay-bar address steps="1 60 600"></kazoku-replay-bar>
```

The `detail` of the `kazoku-replay` event is `{ action, playing, repeat, reason }`, where `action` is `play`, `pause`, `start` or `repeat`. `playing` and `repeat` are also attributes. With `address`, they are stored as `play=on` and `repeat=on`; rename the keys with `address-keys="play:p,repeat:r"`.

`no-repeat` removes the Repeat button, and the bar then never reports a repeat. `back-label` sets the label of the back-to-start button (Start by default, 最初へ in Japanese).

The speed buttons are a `<kazoku-speed-buttons>`. `steps` lists the speeds and `speed` is the current one. The address key is `replay-speed` (or the value of `speed-key`), so that it does not clash with a view's `pace`. Changing speed sends `kazoku-speedchange`.

`scrub` adds [the time scrubber](time-scrubber.md) on a line below the buttons. `range-from` and `range-to` set its range, and `date` and `date-scale` its day and scale. It sends `kazoku-timechange`, and does not play, pause or restart the replay.

With reduced motion, nothing starts by itself: `play=on` in the address, the `playing` attribute and the `playing` property have no effect until the user presses Play, as in [the family clock](clock.md). Up to 0.33, the button was disabled unless the element had `user-play`; the attribute is still accepted but has no effect.

```ts
import { flagOn, addressKeys } from "@johnmorrisdotca/kazoku-ui/replay-bar";

console.log(flagOn("on"), addressKeys("play:p").play);
```

## Imports

| Import | Contents |
| --- | --- |
| `replay-bar/define` | Runs `defineReplayBar()`, which registers `<kazoku-replay-bar>` unless the tag is already registered. |
| `replay-bar/element` | The class `ReplayBarElement`, to register it yourself. |
| `replay-bar` | The functions, with no DOM code: `flagOn`, `addressKeys`, and the address keys `PLAY_KEY` (`play`), `REPEAT_KEY` (`repeat`) and `SPEED_KEY` (`replay-speed`). |

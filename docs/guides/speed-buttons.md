---
title: Speed buttons
section: how-to
order: 15
description: One row of speed buttons for the whole family (0.5×, 1× and 2× by default, or your own steps), stored in an attribute and the address, for Auto-turn, a solar system's days per second or a replay bar.
---

`<kazoku-speed-buttons>` is a row with one button per speed. The family uses it wherever there is a speed: for Auto-turn in the view controls and, with other steps, for a solar system's days per second or a replay bar, so that speed controls look the same everywhere. Your page applies the chosen number.

![The speed buttons used three ways in the demo: 0.5×, 1× and 2×, a solar system's days per second, and a replay bar](../images/speed-buttons-light.webp)

## Use it

```html
<kazoku-speed-buttons id="speed" steps="0.5 1 2" value="1" address></kazoku-speed-buttons>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/speed-buttons/define";
  document.getElementById("speed").addEventListener("kazoku-speedchange", ({ detail }) => {
    console.log(detail.value, detail.reason);
  });
</script>
```

| Use | Steps | Buttons |
|---|---|---|
| The default | `0.5 1 2` | 0.5×, 1×, 2× |
| A solar system's time | `1 10 100`, `unit=""`, `label="Days a second"` | 1, 10, 100 |
| A replay bar | `0.25 0.5 1 2 4` | 0.25×, 0.5×, 1×, 2×, 4× |
| A clock that can stop or run back | `0 1 3600 86400 -3600` | 0×, 1×, 3600×, 86400×, −3600× |

## Attributes

| Attribute | Meaning |
|---|---|
| `steps` | The speeds, as a list of numbers separated by spaces or commas: `0.5 1 2` (the default). Any numbers work: 0 for Paused, a negative number for Back. |
| `value` | The current speed. The value it starts with counts as the default, and the attribute is updated when the user chooses another. A value that is not a step is replaced by the nearest one. |
| `unit` | The text after each number, `×` by default. An empty value shows the number alone. |
| `label` | The group's label, shown before the buttons and read by screen readers: "Speed" (速さ in Japanese) by default. `no-label` hides it visually only. |
| `address`, `address-key` | Store the choice in the page's address, under `speed` or your own key. The default speed is not stored, and other parameters are kept. |
| `lang`, `theme` | `en`, `ja` or `fr`; `light` or `dark`. |

`element.format = (value, language) => ({ text, label })` replaces the number and unit with your own text: `text` for the button and, optionally, `label` for screen readers. The view controls use it to show how long one rotation takes ("30 s", "The view turns once in 30 seconds"), so that nobody mistakes these speeds for the speed of time. Set it to `null` to show numbers again.

`element.value` gets and sets the speed, and `element.steps` the list. `element.step(1)` goes to the next speed and `element.step(-1)` to the previous one, wrapping around at the ends, so a single button can cycle through every speed. Style it with `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` and the parts `label`, `group` and `button`.

## The event

`kazoku-speedchange` bubbles and crosses shadow roots. Its `detail` has `value` (a step), `steps` and `reason`: `init` once at the start, `user` for a button or `step()`, and `set` for the property or attribute. Reduced motion does not affect the buttons; your page decides whether anything moves.

## In the view controls

`<kazoku-view-controls>` uses these buttons under More for the Auto-turn speed, labelled with the time for one turn. The `pace` attribute is a multiple of `speed` (1 by default), `paces` lists the buttons, and the user's choice is written to `pace` and stored in the address as `?pace=2`. See [View controls](view-controls.md). While the view is rotating and the controls are at the basic level, a small button beside Auto-turn shows the speed; pressing it goes to the next one.

## Without the element

```js
import { DEFAULT_STEPS, nearestStep, parseSpeed, parseSteps, speedText, startStep, stepFrom } from "@johnmorrisdotca/kazoku-ui/speed-buttons";

console.log(parseSteps("1, 10 100").join(" "), "|", DEFAULT_STEPS.join(" "));
console.log(speedText(0.5), speedText(-3600), speedText(10, " d/s"));
console.log(nearestStep(2.5, [1, 2, 4]), startStep([10, 100]), stepFrom(2, [0.5, 1, 2]));
console.log(parseSpeed("fast", [0.5, 1, 2]), parseSpeed("nope", [0.5, 1, 2]));
// 1 10 100 | 0.5 1 2
// 0.5× −3600× 10 d/s
// 2 10 0.5
// 2 undefined
```

`parseSteps(text, fallback?)` parses a list, and `speedText(value, unit?)` returns a button's text. `nearestStep(value, steps)` returns the step closest to a value (by ratio, for values above zero). `startStep(steps)` returns 1 if it is a step, and otherwise the first step. `stepFrom(value, steps, direction?)` returns the next step, wrapping around at the end. `parseSpeed(text, steps)` parses an address or attribute value, and still reads `slow`, `medium` and `fast` from the first view controls as 0.5, 1 and 2. `SPEED_ADDRESS_KEY`, `DEFAULT_UNIT`, `EVENT` and `TAG` are constants, and `WORDS` and `wordsFor` provide the labels. You can import this entry on a server.

## At a glance

`<kazoku-speed-buttons>` has one button per speed (0.5×, 1× and 2× by default). It is used for Auto-turn in the view controls, a solar system's days per second (`steps="1 10 100"`) and replay bars. The chosen speed is the `value` attribute; it can be stored in the address and is sent with `kazoku-speedchange`.

```html
<kazoku-speed-buttons steps="0.5 1 2" value="1" address></kazoku-speed-buttons>
<script type="module">import "@johnmorrisdotca/kazoku-ui/speed-buttons/define";</script>
```

See the sections above for the attributes, the event and the functions without the element.

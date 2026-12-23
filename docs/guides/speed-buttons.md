---
title: Speed buttons
section: how-to
order: 15
description: One row of speed buttons for the whole family (0.5×, 1×, 2× by default, or your own steps), stored in an attribute and the address, for Auto-turn, the days per second of a solar system or a replay bar.
---

`<kazoku-speed-buttons>` is a row with one button for each speed. The family uses it for every speed: for Auto-turn in the view controls and, with other steps, for the days per second of a solar system or the speeds of a replay bar, so that speeds look the same everywhere. The page applies the chosen number.

![The speed buttons three ways in the demo: Auto-turn's 0.5×, 1× and 2×, a solar system's days a second, and a replay bar](../images/speed-buttons-light.webp)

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
| Auto-turn | `0.5 1 2` (the default) | 0.5×, 1×, 2× |
| A solar system's time | `1 10 100`, `unit=""`, `label="Days a second"` | 1, 10, 100 |
| A replay bar | `0.25 0.5 1 2 4` | 0.25×, 0.5×, 1×, 2×, 4× |
| A clock that can stop or run back | `0 1 3600 86400 -3600` | 0×, 1×, 3600×, 86400×, −3600× |

## Attributes

| Attribute | |
|---|---|
| `steps` | The speeds, as numbers in a list (`0.5 1 2`, or with commas). Any numbers: zero for Paused, a negative one for Back. The default is `0.5 1 2`. |
| `value` | The current speed. The first value is the default, and the attribute changes with the user's choice. If the value is not a step, the nearest step is used. |
| `unit` | The text after each number: `×` by default. An empty value shows only the number. |
| `label` | The group's label, shown before the buttons and read by screen readers. "Speed" (速さ in Japanese) by default. `no-label` hides it on the screen only. |
| `address`, `address-key` | Store the choice in the page's address, with the key `speed` or your own key. The default speed is not stored, and other parameters stay. |
| `lang`, `theme` | `en` or `ja`; `light` or `dark`. |

`element.format = (value, language) => ({ text, label })` sets your own text for each step in place of its number and unit: `text` for the button and, optionally, `label` for screen readers. The view controls use it to show how long one turn of the view takes ("30 s", "The view turns once in 30 seconds"), so that the speeds are not mistaken for the speed of time. `null` restores the numbers.

`element.value` gets and sets the speed, and `element.steps` the steps. `element.step(1)` goes to the next speed and `element.step(-1)` to the previous one. After the last step comes the first, so one button can go through all speeds. The colours are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`; the parts are `label`, `group` and `button`.

## The event

`kazoku-speedchange` (bubbles, crosses shadow roots) has `detail.value` (a step), `detail.steps` and `detail.reason`: `init` once at the start, `user` for a button or `step()`, `set` for the property or the attribute. Reduced motion does not change the buttons. The page decides whether anything moves.

## In the view controls

`<kazoku-view-controls>` shows the same buttons under More as the Auto-turn speed. The attribute `pace` is the speed as a multiple of `speed` (1 by default), `paces` lists the buttons, and the user's choice is written to `pace` and stored in the address as `?pace=2`. See [View controls](view-controls.md). While the view turns and the controls are at their basic level, one small button beside Auto-turn shows the speed, and a press goes to the next one.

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

`parseSteps(text, fallback?)` parses a list. `speedText(value, unit?)` returns the text of a button. `nearestStep(value, steps)` returns the step nearest to a value (by ratio above zero). `startStep(steps)` returns 1 if it is a step, otherwise the first step. `stepFrom(value, steps, direction?)` returns the next step, and continues from the other end after the last. `parseSpeed(text, steps)` parses an address or attribute value; `slow`, `medium` and `fast` from the first view controls still mean 0.5, 1 and 2. `SPEED_ADDRESS_KEY`, `DEFAULT_UNIT`, `EVENT` and `TAG` are constants, and `WORDS` and `wordsFor` have the labels. The entry can be imported on a server.

## At a glance

`<kazoku-speed-buttons>` has one button for each speed (0.5×, 1×, 2× by default). It is used for Auto-turn in the view controls, the days per second of a solar system (`steps="1 10 100"`) and a replay bar. The chosen speed is the `value` attribute, can be stored in the address, and is sent with `kazoku-speedchange`.

```html
<kazoku-speed-buttons steps="0.5 1 2" value="1" address></kazoku-speed-buttons>
<script type="module">import "@johnmorrisdotca/kazoku-ui/speed-buttons/define";</script>
```

See the sections above for the attributes, the event and the functions without the element.

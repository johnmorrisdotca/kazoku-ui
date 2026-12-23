---
title: Theme switch
section: how-to
order: 5
description: Light, Dark and Auto as one row of buttons that sets data-theme on the page, stores the choice in the address and in localStorage, and sends one event.
---

`<kazoku-theme-switch>` is a row of buttons for Light, Dark and Auto. It sets the choice as `data-theme` on a target (the page's `<html>` by default) and sends an event. It can store the choice in the address and in `localStorage`. The colours of the page come from your CSS, which reads `data-theme`.

![The demo's header: the language picker and the theme switch](../images/switches-light.webp)

## Use it

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
</script>
```

Write your colours like the rest of the family: without `data-theme` the device's setting applies, and `light` and `dark` override it. **Auto removes the attribute.** This CSS is enough:

```css
:root { color-scheme: light dark; --bg: #fff; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #121317; } }
:root[data-theme="dark"] { --bg: #121317; color-scheme: dark; }
```

## Attributes

| Attribute | |
|---|---|
| `value` | `light`, `dark` or `auto`: the choice. Setting it later applies it. |
| `target` | A CSS selector for the element that gets `data-theme`. The page's `<html>` by default. Found in the switch's own tree first, so it works inside another element's shadow root. Or set `element.target = someElement`. |
| `modes` | The buttons to show: `light dark` omits Auto. All three by default. |
| `address` | Store the choice in the address (`?theme=dark`). Auto removes it. `address-key` renames the parameter. |
| `storage` | Also store it in `localStorage`. Without a value, the key is `kazoku-theme`; `storage="my-key"` sets another key. If the browser cannot store it, the switch still works. |
| `lang` | `en` or `ja`. By default the nearest `lang` above it, or English. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

The switch uses the first of these: the address, the stored choice, `value`, the target's current `data-theme`, and Auto. `element.value` gets and sets the choice; `element.scheme` is the current theme (`light` or `dark`; with Auto, the device's). `element.words = { auto: "System" }` replaces labels. The colours are the custom properties `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`; the parts are `group` and `button`.

## The event

`kazoku-themechange` is dispatched on the element and bubbles across shadow roots. `event.detail`:

| Field | Meaning |
|---|---|
| `choice` | `light`, `dark` or `auto`. |
| `scheme` | `light` or `dark`: the current theme. |
| `reason` | `init` (a moment after it connects), `user` (a button), `set` (the `value` property or attribute), `system` (the device changed while on Auto) or `external` (other code changed the target's `data-theme`: a page's own button, another switch). |
| `target` | The element that has the choice. |

If other code changes `data-theme` on the target, the switch changes too, so two switches on one page always match.

## Other family parts

If a part draws with the page's colours (a canvas, an SVG background), listen to the event and redraw it. The view controls follow the device's setting. To make them follow the choice of Light or Dark too, set their `theme`:

```html
<kazoku-theme-switch id="switch"></kazoku-theme-switch>
<kazoku-view-controls id="controls" for="scene"></kazoku-view-controls>
<div id="scene" tabindex="0">Your scene</div>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  document.getElementById("switch").addEventListener("kazoku-themechange", ({ detail }) => {
    const controls = document.getElementById("controls");
    if (detail.choice === "auto") controls.removeAttribute("theme");
    else controls.setAttribute("theme", detail.choice);
  });
</script>
```

## Without the element

The functions of the element can be imported on a server. To avoid a flash of the wrong colours, read the stored choice and apply it early, from a script in the head:

```js
import { THEMES, THEME_ADDRESS_KEY, THEME_ATTRIBUTE, THEME_STORAGE_KEY, applyTheme, parseModes, parseTheme, readTheme, resolveTheme, themeOf } from "@johnmorrisdotca/kazoku-ui/theme-switch";

console.log(THEMES.join(" "), THEME_ADDRESS_KEY, THEME_ATTRIBUTE, THEME_STORAGE_KEY);
console.log(readTheme({ search: "?theme=dark" }), readTheme({ search: "?x=1" }));
console.log(resolveTheme("auto", true), resolveTheme("light", true));
console.log(parseTheme("dark"), parseTheme("sepia"), parseModes("light dark"), parseModes("nonsense"));

const target = { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; }, removeAttribute(name) { delete this.attributes[name]; }, getAttribute(name) { return this.attributes[name] ?? null; } };
applyTheme(target, "dark");
console.log(JSON.stringify(target.attributes), themeOf(target));
applyTheme(target, "auto");
console.log(JSON.stringify(target.attributes), themeOf(target));
// light dark auto theme data-theme kazoku-theme
// dark undefined
// dark light
// dark undefined [ 'light', 'dark' ] [ 'light', 'dark', 'auto' ]
// {"data-theme":"dark"} dark
// {} auto
```

`readTheme({ search, addressKey, storage, storageKey })` reads the address first, then the storage (if it throws, it is treated as empty). `applyTheme(target, choice)` sets or removes `data-theme`. `resolveTheme(choice, prefersDark)` returns `light` or `dark`. `themeOf(target)` returns the choice of a target. `parseModes(text)` and `parseTheme(text)` parse attributes. `TAG` and `EVENT` are the names of the tag and the event, and `WORDS` and `wordsFor` have the labels.

## Strict policies

The styles are a constructable stylesheet, so a page with `style-src 'self'` needs no other setting: see [Frameworks and CSP](frameworks-and-csp.md).

## At a glance

`<kazoku-theme-switch>` is one row of buttons for Light, Dark and Auto. It sets `data-theme` on the page's `<html>` or another `target` (Auto removes it, so that the device's setting applies), stores the choice in the address (`address`) and optionally in `localStorage` (`storage`), and sends `kazoku-themechange`.

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

The attributes, the event, the functions for a server or a script in the head, and the CSS are in [docs/theme-switch.md](../theme-switch.md). The demo has one in its header.

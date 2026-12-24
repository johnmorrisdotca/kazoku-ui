---
title: Theme switch
section: how-to
order: 5
description: Light, Dark and Auto buttons in one row. The switch sets data-theme on the page, stores the choice in the address and localStorage, and sends an event.
---

`<kazoku-theme-switch>` is a row of buttons for Light, Dark and Auto. It sets `data-theme` on a target (the page's `<html>` by default) and sends an event, and it can store the choice in the address and in `localStorage`. Your CSS reads `data-theme` and sets the colours.

![The demo's header: the language picker and the theme switch](../images/switches-light.webp)

## Use it

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
</script>
```

Follow the family's convention: without `data-theme`, the device's setting applies, and `light` and `dark` override it. **Auto removes the attribute.** This CSS is enough:

```css
:root { color-scheme: light dark; --bg: #fff; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #121317; } }
:root[data-theme="dark"] { --bg: #121317; color-scheme: dark; }
```

## Attributes

| Attribute | Meaning |
|---|---|
| `value` | The choice: `light`, `dark` or `auto`. Changing it applies it. |
| `target` | A CSS selector for the element that gets `data-theme`: the page's `<html>` by default. The switch searches its own tree first, so it works inside another element's shadow root. You can also set `element.target = someElement`. |
| `modes` | The buttons to show, all three by default. `light dark` leaves out Auto. |
| `address` | Store the choice in the address (`?theme=dark`). Auto removes it. `address-key` renames the parameter. |
| `storage` | Also store it in `localStorage`, under `kazoku-theme`, or under your own key with `storage="my-key"`. If the browser cannot store it, the switch still works. |
| `lang` | `en`, `ja` or `fr`. By default the nearest `lang` above it, or English. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

The starting choice comes from the first of these: the address, the stored choice, `value`, the target's current `data-theme`, and Auto. `element.value` gets and sets the choice, and `element.scheme` is the theme in effect (`light` or `dark`; with Auto, the device's). `element.words = { auto: "System" }` replaces labels. Style it with `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` and the parts `group` and `button`.

## The event

`kazoku-themechange` is dispatched on the element and bubbles across shadow roots. `event.detail`:

| Field | Meaning |
|---|---|
| `choice` | `light`, `dark` or `auto`. |
| `scheme` | The theme in effect: `light` or `dark`. |
| `reason` | `init` (just after it connects), `user` (a button), `set` (the `value` property or attribute), `system` (the device's setting changed while on Auto) or `external` (other code, such as another switch or the page's own button, changed the target's `data-theme`). |
| `target` | The element that has the choice. |

The switch also follows other changes to `data-theme` on the target, so two switches on one page always agree.

## Other family parts

If a part draws with the page's colours (such as a canvas or an SVG background), redraw it when you receive the event. The view controls follow the device's setting; to make them follow the user's Light or Dark choice too, set their `theme`:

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

You can import the element's functions on a server. To avoid a flash of the wrong colours, read the stored choice and apply it early, from a script in the head:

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

`readTheme({ search, addressKey, storage, storageKey })` reads the address and then the storage (storage that throws is treated as empty). `applyTheme(target, choice)` sets or removes `data-theme`, and `themeOf(target)` returns a target's choice. `resolveTheme(choice, prefersDark)` returns `light` or `dark`. `parseModes(text)` and `parseTheme(text)` parse attribute values. `TAG` and `EVENT` are the names of the tag and event, and `WORDS` and `wordsFor` provide the labels.

## Strict policies

The styles are a constructable stylesheet, so a page with `style-src 'self'` needs no other setting. See [Frameworks and CSP](frameworks-and-csp.md).

## At a glance

`<kazoku-theme-switch>` is one row of Light, Dark and Auto buttons. It sets `data-theme` on the page's `<html>` or another `target` (Auto removes it, so that the device's setting applies), stores the choice in the address (`address`) and optionally in `localStorage` (`storage`), and sends `kazoku-themechange`.

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

[docs/theme-switch.md](../theme-switch.md) covers the attributes, the event, the functions for a server or a script in the head, and the CSS. The demo has a switch in its header.

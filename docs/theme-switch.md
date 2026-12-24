# Theme switch

`<kazoku-theme-switch>` is a row of Light, Dark and Auto buttons. It sets `data-theme` on a target (the page's `<html>` by default), stores the choice in the
address and optionally in `localStorage`, and sends an event. It does not style your page: your CSS reads `data-theme`.

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
</script>
```

```css
:root { color-scheme: light dark; --bg: #fff; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #121317; } }
:root[data-theme="dark"] { --bg: #121317; color-scheme: dark; }
```

This is the family's convention (see `family.css`): without `data-theme` the device's setting applies, and `light` and `dark` override it. **Auto removes the attribute**,
so a page written this way needs nothing else.

## Attributes

| Attribute | Meaning |
|---|---|
| `value` | The choice: `light`, `dark` or `auto`. Changing it applies it. |
| `target` | A CSS selector for the element that gets `data-theme`: the page's `<html>` by default. The switch searches its own tree first, so it works inside another element's shadow root. You can also set `element.target = someElement`. |
| `modes` | The buttons to show, all three by default. `light dark` leaves out Auto. |
| `address` | Store the choice in the address (`?theme=dark`). Auto removes the parameter. `address-key` renames it. |
| `storage` | Also store it in `localStorage`, under `kazoku-theme`, or under your own key with `storage="my-key"`. If the browser cannot store it, the switch still works. |
| `lang` | `en`, `ja` or `fr`: the nearest `lang` above it by default, or English. |
| `theme` | `light` or `dark` for this element only. By default the page's theme (see below). |

The starting choice comes from the first of these: the address, the stored choice, `value`, the target's current `data-theme`, and Auto.
`element.value` gets and sets it, and `element.scheme` is the theme in effect (`light` or `dark`; with Auto, the device's).
`element.words = { auto: "System" }` replaces labels. Style it with the custom properties `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` and the parts `group` and `button`.

## The event

`kazoku-themechange` is dispatched on the element (it bubbles and crosses shadow roots). `event.detail`:

| Field | Meaning |
|---|---|
| `choice` | `light`, `dark` or `auto`. |
| `scheme` | The theme in effect: `light` or `dark`. |
| `reason` | `init` (once, just after it connects), `user` (a button), `set` (the `value` property or attribute), `system` (the device's setting changed while on Auto) or `external` (other code, such as another switch or the page's own button, changed the target's `data-theme`). |
| `target` | The element that has the choice. |

The switch also follows other changes to `data-theme` on the target, so two switches on one page always agree.

## Other family parts

If a part draws with the page's colours (a canvas or an SVG background), redraw it when you receive the event. The view controls follow the device's setting; to make them
follow the user's Light or Dark choice too, pass it on:

```js
themeSwitch.addEventListener("kazoku-themechange", ({ detail }) => {
  if (detail.choice === "auto") controls.removeAttribute("theme");
  else controls.setAttribute("theme", detail.choice);
});
```

The switch and all the other parts take their colours from the page's `data-theme`, or else the device's setting, so they are dark on a page forced to dark on a light device.

## Without the element

```js
import { applyTheme, readTheme, resolveTheme } from "@johnmorrisdotca/kazoku-ui/theme-switch";

// As early as you can, to avoid a flash of the wrong colours: read the stored choice and apply it.
applyTheme(document.documentElement, readTheme({ search: location.search, storage: localStorage }) ?? "auto");
```

`readTheme({ search, addressKey, storage, storageKey })` reads the address and then the storage (storage that throws is treated as empty), and `applyTheme(target, choice)` sets or removes `data-theme`.
`resolveTheme(choice, prefersDark)` returns `light` or `dark`, `themeOf(target)` returns a target's choice, and `parseModes(text)` and `parseTheme(text)` parse attribute values. All can be imported on a server.

## Content-Security-Policy

The styles are a constructable stylesheet (see [csp.md](csp.md)). `demo/csp.html` and `demo/csp-nonce.html` show a theme switch under a strict `style-src`.

## The demo and the tests

Buttons are 44 px tall for touch and 36 px with a mouse. On a phone only the icons show, and screen readers still read the text. Labels are in English and Japanese ([labels.md](labels.md)). `pnpm test:demo` tests it in Chromium and WebKit
at phone and desktop widths (`e2e/theme-switch.demo.mjs`): each button, the page's colours changing, the event for each reason, the address, storage, a browser without storage,
other code changing `data-theme`, and a switch inside another element's shadow root.

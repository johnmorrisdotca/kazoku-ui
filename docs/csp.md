# Content-Security-Policy

Kazoku UI works on a page with a strict `style-src`: no `'unsafe-inline'`, no style hashes.

## What the elements do

Each element styles its shadow root with a constructable stylesheet, applied with `adoptedStyleSheets`. This is not inline markup, so
`style-src` does not block it and the page needs no extra allowance. Elements with the same styles share one sheet. Chrome, Edge, Firefox and Safari 16.4 or later support it.

In a browser without constructable stylesheets (older Safari), the element writes the same CSS into a `<style>` in its shadow root. A strict `style-src` blocks an inline
`<style>` unless it has the page's nonce, so the element copies its own `nonce` to that `<style>`. Give the element the nonce your server sends:

```html
<meta http-equiv="content-security-policy" content="style-src 'self' 'nonce-r4nd0m'">
<kazoku-view-controls for="scene" nonce="r4nd0m"></kazoku-view-controls>
```

A page that sets the nonce from a script should set `element.nonce = "r4nd0m"` before the element connects. Without a nonce, such a browser blocks the fallback, reports a
`securitypolicyviolation` and shows the controls unstyled.

## What a page needs

| Directive | Value | Why |
|---|---|---|
| `script-src` | `'self'` (or wherever you serve the package from) | the package is plain modules and never uses `eval` or inline scripts |
| `style-src` | `'self'`, plus `'nonce-...'` only for browsers without constructable stylesheets | the elements add no external stylesheet or inline style |
| `img-src` | `data:`, only to save an SVG or element as a PNG | the picture is drawn through an image with a `data:` URL ([save-image.md](save-image.md)); saving a canvas needs nothing |
| `connect-src`, `font-src` | nothing | the package loads nothing from the network |

No part sets a `style` attribute in markup. The controller sets `touch-action` on the view through the CSSOM (`element.style.touchAction`), which a strict `style-src` allows;
only `style="..."` in markup and `setAttribute("style", ...)` are blocked.

## The demo

`demo/csp.html` runs under `style-src 'self'` (a `<meta>` policy). `demo/csp-nonce.html` runs under `style-src 'self' 'nonce-kazoku'` with the nonce on the element.
Add `?fallback` to either to hide `CSSStyleSheet.prototype.replaceSync` and use the `<style>` fallback, which works with the nonce and is blocked without it.
`pnpm test:demo` tests all of this in Chromium and WebKit (`e2e/csp.demo.mjs`): the buttons are full height and no `securitypolicyviolation` event fires.

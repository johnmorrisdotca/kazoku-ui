---
title: Troubleshooting and FAQ
section: troubleshooting
order: 13
description: Fixes for controls that do nothing, an unknown tag, a flash of the wrong theme, turning that stops, an address that does not change and other common problems.
---

## The bar shows but nothing moves

The controls report the user's choices, and your page applies them. Listen for `kazoku-viewchange` on the element and apply `event.detail` (`yaw`, `tilt`, `zoom`, `panX`, `panY`) to your scene. If drawing is expensive, do it only when `final` is true.

## A drag or the keys do nothing on the view

The element named by `for` must exist when the controls are connected; you can also set `element.view = someElement`. For the keys to work, the view must be focusable, so give it a `tabindex`. By design, a press on a button, link or input inside the view does not start a drag (see `ignore`). Mark other children that should not start one with `data-kazoku-ignore`.

## The tag is unknown, or the element is not upgraded

The `define` file was not imported, or ran before the DOM existed. Import `@johnmorrisdotca/kazoku-ui/<part>/define` once, in browser code. If your page has already registered the tag, the `define` file leaves that registration in place.

## "HTMLElement is not defined"

You imported an `element` or `define` file on a server. Import them only in the browser. The pure paths (`/view-controls`, `/theme-switch`, `/language-picker`, `/save-image`, `/address-state`, `/renderer`, `/testing`) are safe anywhere. See [Frameworks and CSP](frameworks-and-csp.md#on-a-server).

## The controls are unstyled under a strict policy

In a browser without constructable stylesheets (an older Safari), the styles are written into a `<style>` element, which a strict `style-src` blocks unless it has the page's nonce. Set `nonce="..."` on the element, or set `element.nonce` before it connects.

## The page flashes the wrong colours

The theme switch applies the choice when its script runs, which is after the first paint. To avoid the flash, apply the stored theme from a script in the head: `applyTheme(document.documentElement, readTheme({ search: location.search, storage: localStorage }) ?? "auto")`. See [Theme switch](theme-switch.md#without-the-element).

## The theme switch does nothing to my page

The switch only sets `data-theme` on the target; your CSS must use it. Follow the family's convention (without `data-theme`, the device's setting applies; `light` and `dark` override it), or write your own selectors for `[data-theme="dark"]`. If your styles depend on another element, point `target` at it.

## The address does not change

With `address`, the address is updated with `replaceState` after a quarter of a second, so changes appear after a short delay; `flush()` writes immediately. A sandboxed frame cannot change its address, and fails silently. Default values are removed from the address by design.

## The language picker starts in the wrong language

The picker takes the starting language from the first of these: the address, the stored choice, `value`, the user's languages, the target's `lang` and the first code in `languages`. It never chooses a language that is not on the page's list. Check the `languages` attribute, any `?lang=` in the link and `kazoku-lang` in storage.

## Auto-turn stops by itself

With reduced motion, Auto-turn does not start by itself; it starts when the user presses it. Auto-turn also pauses while the view is off screen or the tab is hidden, then resumes. `autoplay-for` stops it after that many seconds, and `stop-turn` stops it when the user drags the view.

## A button in the view starts a drag

Add it to `ignore` (which already covers `button`, `a`, `input`, `select`, `textarea` and `label`) or mark it with `data-kazoku-ignore`. A button inside a closed shadow root cannot be detected, so mark the host.

## A saved image is blank or missing fonts

A canvas is saved as it is. An SVG or element is drawn as an image, with no access to the network or the page, so web fonts, `::before`, `::after` and cross-origin `<img>` elements are missing. Draw such content into a canvas and save that. Under a strict `img-src`, allow `data:`.

## Too many WebGL contexts, or growing GPU memory

Use the shared renderer and its freeze tests: one context for the page, shared assets, and still images for the other views. See [The shared renderer](renderer.md).

## Questions

**Do I need a framework?** No. **Does it draw my scene?** No. **Does it store anything?** The theme switch and language picker store the choice on the device only with `storage`; the view controls store whether More is open. **Is it on a CDN?** It is plain ES modules on npm, so any CDN that serves npm files works. **Has a native speaker reviewed the Japanese?** Not yet; see [Accessibility and labels](accessibility-and-labels.md).

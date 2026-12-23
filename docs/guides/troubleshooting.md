---
title: Troubleshooting and FAQ
section: troubleshooting
order: 13
description: Fixes for a bar that does nothing, an unknown tag, a theme that flashes, controls that stop the turn, a missing address and other common problems.
---

## The bar shows but nothing moves

The bar sends the user's choices to your page, and your page applies them. Listen for `kazoku-viewchange` on the element and apply `event.detail` (`yaw`, `tilt`, `zoom`, `panX`, `panY`) to your scene. If the page draws on every event, do the costly drawing only when `final` is true.

## A drag or the keys do nothing on the view

`for` must be the id of an element that exists when the bar is connected. You can also set `element.view = someElement`. For the keys, the view must be focusable: give it a `tabindex`. A press on a button, link or input inside the view does not start a drag, by design (`ignore`). Mark any other child that should not start a drag with `data-kazoku-ignore`.

## The tag is unknown, or the element is not upgraded

The `define` file was not imported, or ran before the DOM existed. Import `@johnmorrisdotca/kazoku-ui/<part>/define` once, in code that runs in the browser. If the page has already registered the tag, the `define` file does not register it again, and the first registration stays.

## "HTMLElement is not defined"

You imported an `element` or `define` file on a server. Import those only in the browser; the pure paths (`/view-controls`, `/theme-switch`, `/language-picker`, `/save-image`, `/address-state`, `/renderer`, `/testing`) are safe anywhere. See [Frameworks and CSP](frameworks-and-csp.md#on-a-server).

## The controls are unstyled under a strict policy

A browser without constructable stylesheets (an older Safari) writes the styles into a `<style>`, which a strict `style-src` blocks unless it has the page's nonce. Put `nonce="..."` on the element, or set `element.nonce` before it connects.

## The page flashes the wrong colours

The theme switch applies the choice when its script runs, which is after the first paint. To avoid the flash, apply the stored theme from a script in the head, before the body: `applyTheme(document.documentElement, readTheme({ search: location.search, storage: localStorage }) ?? "auto")`. See [Theme switch](theme-switch.md#without-the-element).

## The theme switch does nothing to my page

It writes `data-theme` on the target; your CSS must read it. Use the family's convention (without `data-theme`, the device's setting applies; `light` and `dark` override it) or your own selectors for `[data-theme="dark"]`. If your styles are on another element, name it with `target`.

## The address does not change

`address` writes with `replaceState` after a quarter of a second, so a change shows a moment later; `flush()` writes at once. A sandboxed frame cannot change its address, and nothing throws. A default value is removed from the address, by design.

## The language picker starts in the wrong language

The picker uses the first of these: the address, the stored choice, `value`, the user's languages, the target's `lang`, and the first code of `languages`. It never chooses a language that is not on the page's list. Check the `languages` attribute and any `?lang=` in the link or `kazoku-lang` in storage.

## Auto-turn stops by itself

With reduced motion there is no automatic turn. The turn also pauses while the view is off screen or the tab is hidden, and then continues. `autoplay-for` ends the turn after that number of seconds, and `stop-turn` stops it when the user drags the view.

## A button I put in the view is taken for a drag

Add the button to `ignore` (the default already covers `button`, `a`, `input`, `select`, `textarea` and `label`), or mark it `data-kazoku-ignore`. A button inside a closed shadow root cannot be detected: mark the host.

## Save image comes out blank or without fonts

A canvas is saved as it is. The browser draws an SVG or an element as an image, without access to the network or the page: web fonts, `::before`, `::after` and cross-origin `<img>` elements are missing. Draw that into a canvas and save the canvas. Under a strict `img-src`, allow `data:`.

## More than one WebGL context, or a growing GPU

Use the shared renderer and its freeze checks: one context for the page, shared assets, and still pictures for the other views. See [The shared renderer](renderer.md).

## Questions

**Does it need a framework?** No. **Does it draw my scene?** No. **Does it store anything?** The theme switch and the language picker store the choice only with `storage`. The view controls store the More level. **Is it on a CDN?** It is plain ES modules on npm; any CDN that serves npm files works. **Is the Japanese reviewed?** Not yet by a native speaker; see [Accessibility and labels](accessibility-and-labels.md).

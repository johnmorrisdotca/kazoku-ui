---
title: Getting started
section: tutorial
order: 1
description: Add the family's view controls, theme switch and language picker to a page in a few minutes, without a framework or an extra build step.
---

Kazoku UI 家族 is a single package of interface parts shared by a family of packages. Each part has its own subpath, so a page loads only what it uses. It requires nothing from anyone else's packages: the one dependency is Ludishtein, from the same family, and only a search loads it: the collection picker's when it finds nothing, and a documentation site's when a typed word is not in the results shown. The parts are standard custom elements, each with a module free of DOM code, so the package works in pages, frameworks and on servers.

![The demo: the header has the language picker and theme switch; below is the Space Shuttle, turned a little, with the view controls under it](../images/hero-light.webp)

## Install

```sh
npm install @johnmorrisdotca/kazoku-ui
```

Each part has its own subpath. The `define` file registers the tag, if it is not already registered:

| Part | Tag | Import to register it |
|---|---|---|
| View controls | `<kazoku-view-controls>` | `@johnmorrisdotca/kazoku-ui/view-controls/define` |
| Theme switch | `<kazoku-theme-switch>` | `@johnmorrisdotca/kazoku-ui/theme-switch/define` |
| Language picker | `<kazoku-language-picker>` | `@johnmorrisdotca/kazoku-ui/language-picker/define` |
| Save image | `<kazoku-save-image>` | `@johnmorrisdotca/kazoku-ui/save-image/define` |
| Speed buttons | `<kazoku-speed-buttons>` | `@johnmorrisdotca/kazoku-ui/speed-buttons/define` |
| Embed panel | `<kazoku-embed-panel>` | `@johnmorrisdotca/kazoku-ui/embed-panel/define` |

The shared renderer (`/renderer`), freeze tests (`/testing`) and address state (`/address-state`) have no custom element.

## Controls for a view

The view controls do not draw your scene. They send the user's changes to your page, and your canvas, WebGL, SVG or CSS 3D code applies them. Put the element next to the view, set `for` to the view's id and listen for one event:

```html
<div id="scene" style="height: 260px">Your scene</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY } = event.detail;
    scene.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
  });
</script>
```

The bar has an angle slider, Auto-turn, zoom out and in with a readout, Fit and a More button. A drag rotates the view, the wheel pans it, and a pinch, or the wheel with Ctrl, Command or Alt, zooms about the pointer. The arrow keys rotate it, and `address` stores the choices in the URL. For all the options, see [View controls](view-controls.md).

## A theme switch and a language picker

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<kazoku-language-picker languages="en ja" inline address storage></kazoku-language-picker>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-languagechange", ({ detail }) => console.log("language", detail.lang));
</script>
```

The theme switch sets `data-theme` on `<html>`, for your CSS. The language picker sets `lang` and fires an event, and your page translates its own text. See [Theme switch](theme-switch.md) and [Language picker](language-picker.md).

## Choices in the address, without an element

```js
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const where = { search: "", pathname: "/", hash: "", written: [] };
const host = {
  location: where,
  history: { state: null, replaceState(_state, _unused, url) { where.search = url.includes("?") ? url.slice(url.indexOf("?")) : ""; where.written.push(url); } },
};
const state = createAddressState({ defaults: { size: "m" }, delay: 0, host });
state.set("size", "l");
console.log(where.search, state.get("size"));
state.set("size", "m");
console.log(JSON.stringify(where.search), state.get("size"));
// ?size=l l
// "" m
```

A default value is removed from the address. The page's other parameters and `#hash` are kept, and a change adds no history entry. See [Address state](address-state.md).

## Next steps

- Save a canvas, SVG or element as an image: [Save image](save-image.md).
- A row of 0.5×, 1×, 2× (or your own steps) for any speed: [Speed buttons](speed-buttons.md).
- A "Put it in your page" panel for a package's demo: [The embed panel](embed-panel.md).
- Many 3D views with one WebGL context: [The shared renderer](renderer.md).
- React, Vue, Svelte, Angular and a strict Content Security Policy: [Frameworks and CSP](frameworks-and-csp.md).
- How the package is structured: [Architecture](architecture.md).
- Try the parts in the [demo](https://johnmorrisdotca.github.io/kazoku-ui/) and the [builder](https://johnmorrisdotca.github.io/kazoku-ui/builder.html).

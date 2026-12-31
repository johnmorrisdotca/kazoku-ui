---
title: Frameworks and CSP
section: how-to
order: 10
description: Use the parts in plain HTML, React, Vue, Svelte and Angular, render on a server, register a tag yourself and use a strict Content Security Policy.
---

Every part is a standard custom element, so it works in any framework that can render a custom tag. Get a reference to the element and listen for one event; the element draws its own buttons. The pure modules beside the elements (`view-controls`, `theme-switch`, `language-picker`, `save-image` and `address-state`) do not touch the DOM on import, so they work on a server.

## Plain HTML

An import map tells the browser where to find each subpath you import. Serve the package at the path in the map.

```html
<script type="importmap">
{ "imports": {
  "@johnmorrisdotca/kazoku-ui/view-controls/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js"
} }
</script>
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

Each `define` file imports its dependencies by relative path, so only the names used in your own code need a mapping. With a bundler, no mapping is needed.

```html
<script type="importmap">
{ "imports": {
  "@johnmorrisdotca/kazoku-ui/theme-switch/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/theme-switch/define.js"
} }
</script>
<kazoku-theme-switch address></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

The collection picker also loads `@johnmorrisdotca/ludishtein/small`, for “Did you mean”, when a search finds nothing. To have it, add `"@johnmorrisdotca/ludishtein/small": "/node_modules/@johnmorrisdotca/ludishtein/dist/small.js"` to the map. Without that line the picker works, with no suggestion. A CDN that rewrites imports, such as jsDelivr's `+esm` addresses, needs no line.

## jsDelivr

For a page without a local copy, import the file from a CDN. Both addresses load the latest release.

```html no-check
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene"></kazoku-view-controls>
<script type="module">
  import "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

## unpkg

```html no-check
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene"></kazoku-view-controls>
<script type="module">
  import "https://unpkg.com/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

## iframe

To show the demo badge on your page, embed the published demo in an iframe.

```html no-check
<iframe src="https://johnmorrisdotca.github.io/kazoku-ui/embed.html" title="Kazoku UI demo badge" width="400" height="400"></iframe>
```

## Vite

Save this as `index.html` in a Vite project with the package installed. Press Auto-turn to turn the scene.

```html
<!doctype html>
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene"></kazoku-view-controls>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

## webpack

For webpack and the examples below, put this `index.html` beside the built `bundle.js`.

```html no-check
<!doctype html>
<div id="app"></div>
<script type="module" src="./bundle.js"></script>
```

Save the entry as `main.js` and run `npx webpack --entry ./main.js --output-filename bundle.js --mode production`.

```js no-check
import "@johnmorrisdotca/kazoku-ui/view-controls/define";

const app = document.getElementById("app");
app.innerHTML = `
  <div id="scene" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls for="scene"></kazoku-view-controls>
`;
const scene = document.getElementById("scene");
app.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
  scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
});
```

## TypeScript

Use the element type for the control and the detail type for the event. Bundle `main.ts` as an ES module.

```ts no-check
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

const app = document.getElementById("app");
if (!app) throw new Error("Missing app");
app.innerHTML = `
  <div id="scene" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls for="scene"></kazoku-view-controls>
`;
const scene = document.getElementById("scene");
const bar = app.querySelector<ViewControlsElement>("kazoku-view-controls");
if (!scene || !bar) throw new Error("Missing view or controls");
bar.addEventListener("kazoku-viewchange", (event) => {
  const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
  scene.style.transform = `rotateY(${yaw}deg)`;
});
```

## React

In `main.tsx`, use `createElement` for the custom tag. Use `useEffect` to connect the control to the view and remove the listener when the component unmounts.

```tsx
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";
import { createElement, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

function Viewer() {
  const view = useRef<HTMLDivElement>(null);
  const controls = useRef<ViewControlsElement>(null);
  useEffect(() => {
    const bar = controls.current;
    const scene = view.current;
    if (!bar || !scene) return;
    scene.tabIndex = 0;
    bar.view = scene;
    const on = (event: Event) => {
      const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
      scene.style.transform = `rotateY(${yaw}deg)`;
    };
    bar.addEventListener("kazoku-viewchange", on);
    return () => bar.removeEventListener("kazoku-viewchange", on);
  }, []);
  return (
    <>
      <div id="scene" ref={view} style={{ height: 200 }}>Your scene</div>
      {createElement("kazoku-view-controls", { ref: controls, lang: "en" })}
    </>
  );
}

const app = document.getElementById("app");
if (app) createRoot(app).render(<Viewer />);
```

## Vue 3

Set the compiler option `isCustomElement` to `(tag) => tag.startsWith("kazoku-")`. Save the component as `App.vue`.

```vue
<script setup>
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { onMounted, ref } from "vue";

const view = ref(null);
const bar = ref(null);
onMounted(() => {
  bar.value.view = view.value;
  bar.value.addEventListener("kazoku-viewchange", (event) => {
    view.value.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
});
</script>
<template>
  <div id="scene" ref="view" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls ref="bar" />
</template>
```

Mount it from `main.js`.

```js no-check
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
```

## Svelte

In `App.svelte`, use the event to update the angle. Mount the component from `main.js`.

```svelte
<script>
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";
  import { onMount } from "svelte";

  let scene;
  let bar;
  onMount(() => {
    bar.addEventListener("kazoku-viewchange", (event) => {
      scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
    });
  });
</script>

<div id="scene" bind:this={scene} tabindex="0" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" bind:this={bar}></kazoku-view-controls>
```

```js no-check
import { mount } from "svelte";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
```

## Angular

In `main.ts`, allow custom elements and bind the event in the template.

```ts no-check
import "@angular/compiler";
import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

@Component({
  selector: "#app",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div id="scene" tabindex="0" style="height: 200px" [style.transform]="turn">Your scene</div>
    <kazoku-view-controls for="scene" (kazoku-viewchange)="draw($event)"></kazoku-view-controls>
  `,
})
class Viewer {
  turn = "";

  draw(event: Event) {
    const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
    this.turn = `rotateY(${yaw}deg)`;
  }
}

bootstrapApplication(Viewer);
```

## On a server

The element classes extend `HTMLElement` when their module is evaluated, so importing a `define` or `element` file on a server fails with "HTMLElement is not defined". Import those only in the browser (in React, inside an effect or with a dynamic import with server rendering off). The pure modules work anywhere:

Save this as `index.mjs` and run `node index.mjs`. The package exports ES modules.

```js
import { PARTS } from "@johnmorrisdotca/kazoku-ui";
import { startingLanguage } from "@johnmorrisdotca/kazoku-ui/language-picker";
import { applyTheme, themeOf } from "@johnmorrisdotca/kazoku-ui/theme-switch";
import { formatAddress } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(typeof document, typeof applyTheme, typeof themeOf);
console.log(startingLanguage({ list: ["en", "ja"], preferred: ["ja-JP", "en"] }));
console.log(formatAddress("", { yaw: 0, tilt: 0, zoom: 2 }));
console.log(PARTS.length > 5);
// undefined function function
// ja
// ?zoom=2
// true
```

`PARTS` lists the parts' subpaths in the order they were added. To render the right language and theme on the server, pass the request's address and cookies to `startingLanguage` and `readTheme`, and set `lang` and `data-theme` on `<html>` in the markup.

## Registering a tag yourself

`define` files register their tag only if it is not already registered (they call `customElements.get` first). The function that the import runs is also exported: `defineViewControls`, `defineThemeSwitch`, `defineLanguagePicker`, `defineSaveImage`, `defineSpeedButtons` and `defineEmbedPanel`. To register a tag yourself, or under another name, import the class from the `element` path:

```html
<script type="module">
  import { ThemeSwitchElement } from "/node_modules/@johnmorrisdotca/kazoku-ui/dist/theme-switch/element.js";

  class SiteTheme extends ThemeSwitchElement {}
  customElements.define("site-theme", SiteTheme);
</script>
<site-theme></site-theme>
```

## Content Security Policy

The package works on pages with a strict `style-src`, without `'unsafe-inline'` or style hashes. Each element's styles are in its shadow root as a constructable stylesheet in `adoptedStyleSheets`, which `style-src` does not block because it is not inline markup. Chrome, Edge, Firefox and Safari 16.4 or later support this.

In a browser without constructable stylesheets (older Safari), the element adds a `<style>` with the same styles to its shadow root, which a strict `style-src` blocks unless it has the page's nonce. The element copies its own `nonce` to the `<style>`, so give the element the nonce from your server.

```html no-check
<meta http-equiv="content-security-policy" content="style-src 'self' 'nonce-r4nd0m'">
<kazoku-view-controls for="scene" nonce="r4nd0m"></kazoku-view-controls>
<div id="scene">Your scene</div>
<script type="module">
  import "/node_modules/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

To set the nonce from a script, assign `element.nonce = "r4nd0m"` before the element is connected.

| Directive | Value | Why |
|---|---|---|
| `script-src` | `'self'` (or wherever you serve the package from) | the package consists of modules and uses no `eval` or inline scripts |
| `style-src` | `'self'`, plus `'nonce-...'` only for browsers without constructable stylesheets | the elements add no external stylesheet or inline styles |
| `img-src` | `data:`, only to save an SVG or element as PNG | the picture is drawn through an image with a `data:` URL; a canvas does not need this |
| `connect-src`, `font-src` | nothing | the package loads nothing from the network |

No part sets a `style` attribute in markup. The controller sets `touch-action` on the view through the CSSOM, which a strict `style-src` allows. The demo's `csp.html` runs under `style-src 'self'` and `csp-nonce.html` with a nonce; add `?fallback` to either to test the `<style>` fallback. `pnpm test:demo` tests both in Chromium and WebKit. See also the repository's [CSP notes](../csp.md).

## Summary

The styles are a constructable stylesheet (`adoptedStyleSheets`), so a page with `style-src 'self'` needs no `'unsafe-inline'` or hashes. A browser without support gets a `<style>` with the element's `nonce`. The full policy is in [docs/csp.md](../csp.md), and the demo's `csp.html` runs under a strict policy.

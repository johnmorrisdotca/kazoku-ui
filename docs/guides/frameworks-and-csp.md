---
title: Frameworks and CSP
section: how-to
order: 10
description: Use the parts in plain HTML, React, Vue, Svelte and Angular, render on a server, register a tag yourself and use a strict Content Security Policy.
---

Every part is a standard custom element, so it works in any framework that can render a custom tag. Get a reference to the element and listen for one event; the element draws its own buttons. The pure modules beside the elements (`view-controls`, `theme-switch`, `language-picker`, `save-image` and `address-state`) do not touch the DOM on import, so they work on a server.

## Plain HTML

```html
<div id="scene" tabindex="0" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    document.getElementById("scene").dataset.yaw = String(event.detail.yaw);
  });
</script>
```

Without a bundler, the browser needs an import map with the address of each subpath you import:

```html
<script type="importmap">
{ "imports": {
  "@johnmorrisdotca/kazoku-ui/view-controls/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js",
  "@johnmorrisdotca/kazoku-ui/theme-switch/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/theme-switch/define.js"
} }
</script>
<kazoku-theme-switch address></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

Each `define` file imports its dependencies by relative path, so only the names used in your own code need a mapping. With a bundler, no mapping is needed.

The collection picker also loads `@johnmorrisdotca/ludishtein/small`, for “Did you mean”, when a search finds nothing. To have it, add `"@johnmorrisdotca/ludishtein/small": "/node_modules/@johnmorrisdotca/ludishtein/dist/small.js"` to the map. Without that line the picker works, with no suggestion. A CDN that rewrites imports, such as jsDelivr's `+esm` addresses, needs no line.

## React

```jsx
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { useEffect, useRef } from "react";

export function Viewer({ draw }) {
  const view = useRef(null);
  const controls = useRef(null);
  useEffect(() => {
    const bar = controls.current;
    bar.view = view.current;
    const on = (event) => draw(event.detail);
    bar.addEventListener("kazoku-viewchange", on);
    return () => bar.removeEventListener("kazoku-viewchange", on);
  }, [draw]);
  return (
    <>
      <div ref={view} tabIndex={0} style={{ height: 320 }} />
      <kazoku-view-controls ref={controls} lang="en" />
    </>
  );
}
```

## Vue 3

Tell the compiler that `kazoku-` tags are custom elements (with `isCustomElement`), then use a ref and one listener:

```vue
<script setup>
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { onMounted, ref } from "vue";

const emit = defineEmits(["change"]);
const view = ref(null);
const bar = ref(null);
onMounted(() => {
  bar.value.view = view.value;
  bar.value.addEventListener("kazoku-viewchange", (event) => emit("change", event.detail));
});
</script>
<template>
  <div ref="view" tabindex="0" style="height: 320px" />
  <kazoku-view-controls ref="bar" />
</template>
```

## Svelte

```svelte
<script>
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
  import { onMount } from "svelte";
  let choice = "auto";
  let switcher;
  onMount(() => switcher.addEventListener("kazoku-themechange", (event) => (choice = event.detail.choice)));
</script>
<kazoku-theme-switch bind:this={switcher} address></kazoku-theme-switch>
<p>The choice is {choice}.</p>
```

## Angular

```ts no-check
import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, ViewChild, AfterViewInit } from "@angular/core";
import "@johnmorrisdotca/kazoku-ui/language-picker/define";

@Component({
  selector: "app-language",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<kazoku-language-picker #picker languages="en ja" address></kazoku-language-picker>`,
})
export class LanguageComponent implements AfterViewInit {
  @ViewChild("picker") picker!: ElementRef<HTMLElement>;
  ngAfterViewInit() {
    this.picker.nativeElement.addEventListener("kazoku-languagechange", (event) => console.log((event as CustomEvent).detail.lang));
  }
}
```

## On a server

The element classes extend `HTMLElement` when their module is evaluated, so importing a `define` or `element` file on a server fails with "HTMLElement is not defined". Import those only in the browser (in React, inside an effect or with a dynamic import with server rendering off). The pure modules work anywhere:

```js
import { applyTheme, themeOf } from "@johnmorrisdotca/kazoku-ui/theme-switch";
import { startingLanguage } from "@johnmorrisdotca/kazoku-ui/language-picker";
import { formatAddress } from "@johnmorrisdotca/kazoku-ui/view-controls";
import { PARTS } from "@johnmorrisdotca/kazoku-ui";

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
  import { ThemeSwitchElement } from "@johnmorrisdotca/kazoku-ui/theme-switch/element";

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
<div id="scene" tabindex="0">Your scene</div>
<script type="module">import "@johnmorrisdotca/kazoku-ui/view-controls/define";</script>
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

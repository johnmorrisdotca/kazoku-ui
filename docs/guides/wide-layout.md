---
title: Wide layout
section: how-to
order: 22
description: A Wide and Normal button (like YouTube's theatre mode) that gives the view the full width of the page and moves the side panel below it. The choice is stored in the address and on the device, and the T key changes it.
---

`<kazoku-wide-toggle>` is one button that switches a page between **Normal** and **Wide**. In Normal the side panel is a column beside the view. In Wide the view has the full width of the page, and the panel is below it, as a row of boxes. The button shows the layout that a press selects: "Wide" in Normal and "Normal" in Wide (ワイド and ふつう in Japanese), with an icon, 36 px tall with a mouse and 44 px for touch. The **T** key does the same, as on YouTube.

The element sets `data-wide="on"` on a target (the page's `<html>` by default) and sends a `kazoku-widechange` event. It can store the choice in the address (`?wide=on`) and in localStorage. The layout itself is CSS: `wideCss()` returns the rules for it.

## Use it

```html
<kazoku-wide-toggle address storage></kazoku-wide-toggle>
<div class="kazoku-stage">
  <div class="kazoku-view" style="height: 320px">The view</div>
  <aside class="kazoku-side"><section>One box</section><section>Another box</section></aside>
</div>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/wide-layout/define";
  import { wideCss } from "@johnmorrisdotca/kazoku-ui/wide-layout";

  const style = document.createElement("style");
  style.textContent = wideCss();
  document.head.append(style);
</script>
```

Under a strict Content-Security-Policy, give the style element the page's nonce, or copy the CSS into your own stylesheet: `wideCss()` returns a string.

## The rule

A `.kazoku-stage` contains a `.kazoku-view` and a `.kazoku-side`.

| | Normal | Wide (`data-wide="on"` on any ancestor) |
|---|---|---|
| The stage | Two columns: the view, then the panel (320 px, or `side`) | One column |
| The view | Your own height | The full width, 16:9, at most `maxHeight` tall (80vh). If that limit applies, the view keeps the full width and is wider than 16:9 |
| The panel | A column of boxes beside the view | A grid below the view: as many boxes in a row as fit 260 px each |
| On a phone (640 px and under) | One column; the button is hidden | The same: one column |

`wideCss({ side: "20rem", maxHeight: "70vh" })` changes the panel's width and the view's maximum height. The page's own container must not limit the width in Wide: if your page has `main { max-width: 760px }`, add `[data-wide="on"] main { max-width: none }`. A phone always has one column, so the button is hidden there.

## Redrawing the view

A view that draws at its own size (a canvas, WebGL, an SVG) must redraw when the layout changes. After each change, on the next frame, the element sends the window's `resize` event, so a page that already listens for `resize` needs no new code. A `ResizeObserver` also detects the change. `resize="off"` turns the event off. At the new size, stay within the renderer's limits of 4096 pixels a side and 6 million pixels (`pixelRatioFor` in [the renderer](renderer.md) calculates the ratio).

## Attributes and the event

| Attribute | |
|---|---|
| `value` | `on` or `off`: the first choice. |
| `target` | A CSS selector for the element that gets `data-wide`; the page's `<html>` by default. |
| `address` | Store the choice in `?wide=on`, or with the key in `address-key`. Normal removes the parameter. |
| `storage` | Also store it on this device, in localStorage. Without a value, the key is `kazoku-wide`. |
| `keys` | `keys="off"` turns the T key off. |
| `resize` | `resize="off"` stops the window's `resize` event. |
| `lang` | `en` or `ja`. By default the page's `lang`; the label changes when the page's `lang` changes. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

The first choice comes from the address, the stored choice, `value` or the target's current `data-wide`, in that order. In code, `toggle.wide` gets and sets the choice, `toggle.toggle()` changes it, `toggle.words = { wide: "Theatre" }` changes the labels, and `toggle.target` is the target element.

`kazoku-widechange` bubbles, and its `detail` is `{ wide, reason, target }`. `reason` is `init`, `user` (the button), `key` (the T key), `set` (the property or attribute) or `external` (other code changed the target's `data-wide`, and the button changed too).

Importing `wide-layout/define` registers the tag, if it is not already registered. `defineWideToggle(registry)` does the same for a registry you pass, and `WideToggleElement` (from `wide-layout/element`) is the class, to extend or to register under your own name. `WideChangeDetail` is the event's type.

## The T key

T changes the layout from anywhere on the page, as on YouTube. It has no effect while a text field, textarea, select or editable element has the focus, or with Ctrl, Command or Alt. Holding the key down changes the layout only once. `isTyping(target, event)` has these rules, for your own code.

## Without the element

`parseWide`, `wideOf`, `applyWide` and `readWide` parse the choice, read and set it on a target, and read the stored one. They can be imported on a server. `WIDE_ATTRIBUTE`, `WIDE_ADDRESS_KEY` and `WIDE_STORAGE_KEY` are the names of the attribute and the two keys, and `WIDE_MIN_WIDTH_PX` is the width above which the layout is not the phone's. `WORDS`, `wordsFor` and `languageOf` are for the labels. See the [labels](../labels.md).

## Tests

Unit tests cover the choice, the address, the storage and the key rules. The demo, `wide.html`, is tested in Chromium and WebKit: the position of the panel in Normal and Wide, the width and shape of the view, the stored choice, the T key and its exceptions, the redrawn view within the size limits, Japanese, and a phone, where the button is hidden and the page has one column.

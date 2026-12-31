---
title: Full screen
section: how-to
order: 23
description: A floating button that gives one part of the page the whole window, with its choices scrolling beside the view. The button or Escape goes back.
---

`<kazoku-full-screen>` is one button at the bottom right of the window. A press gives the part you name the whole window, and the browser's full screen where the browser allows it. The same button or **Escape** goes back. On a phone (900 px and under) the page is one column already, so the button is hidden.

## Use it

```html
<main>
  <div class="kazoku-stage">
    <div class="kazoku-view" style="height: 320px">The view</div>
    <aside class="kazoku-side">The choices</aside>
  </div>
</main>
<kazoku-full-screen target=".kazoku-stage"></kazoku-full-screen>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/full-screen/define";
</script>
```

Put the element straight in the `<body>`, or inside the part. The element adds its CSS to the page by itself, so there is nothing to copy. In a `.kazoku-stage`, the `.kazoku-view` takes the height of the window and the `.kazoku-side` scrolls beside it. A part with another layout gets the window and scrolls as one; lay it out with `[data-full-part] .your-class` in your own CSS.

While the part fills the window, `<html>` has `data-full`, the part has `data-full-part`, and the rest of the page is `inert`, so the keyboard does not go behind it. A part inside an element with a CSS `transform` or `filter` cannot fill the window, because the browser measures it from that element.

## Redrawing the view

On the frame after each change the element dispatches the window's `resize` event, so a page that already listens for `resize` needs no new code; a `ResizeObserver` also detects the change.

## Attributes and the event

| Attribute | Meaning |
|---|---|
| `target` | A CSS selector for the part. The page's `<main>` by default. |
| `browser` | `browser="off"` fills the window without asking for the browser's full screen. |
| `lang` | `en`, `ja` or `fr`: the page's `lang` by default, and the label follows changes to it. |
| `theme` | `light` or `dark` for this element only. By default the page's theme. |

In code, `button.full` gets and sets the state, `button.toggle()` flips it, and `button.words = { open: "Fill the window" }` changes the labels.

`kazoku-fullchange` bubbles, and its `detail` is `{ full, reason, target }`. `reason` is `user` (the button), `key` (Escape), `browser` (the browser left its full screen), `narrow` (the window became a phone's width) or `set` (your own code).

Importing `full-screen/define` registers the tag unless it is already registered. `defineFullScreen(registry)` does the same in a registry you pass, and `FullScreenElement` (from `full-screen/element`) is the class. `FullChangeDetail` is the event's type.

## Without the element

`fullCss({ side: "20rem" })` returns the CSS, with another width for the choices. `FULL_ATTRIBUTE`, `FULL_PART_ATTRIBUTE` and `FULL_MIN_WIDTH_PX` are the attributes and the smallest width with a button. `WORDS`, `wordsFor` and `languageOf` are for the labels; see [labels](../labels.md). They can be imported on a server.

## Full screen or Wide

[Wide](wide-layout.md) keeps the page and moves the panel below the view. Full screen keeps the choices beside the view and hides the rest of the page. A page needs only one of them.

---
title: Save image
section: how-to
order: 8
description: Save a canvas, an SVG or any element as a PNG or SVG, with one element or with functions that render the picture and download it.
---

`<kazoku-save-image>` shows Save PNG and Save SVG buttons for a canvas, an SVG or any element on the page. It captures the target as it looks now, downloads the picture and sends an event.

![The save-image buttons under a drawing in the demo](../images/save-image-light.webp)

## Use it

```html
<canvas id="art" width="360" height="200"></canvas>
<kazoku-save-image for="art" name="my-picture"></kazoku-save-image>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/save-image/define";
</script>
```

| Target | Buttons | Result |
|---|---|---|
| A `<canvas>` | Save PNG | The canvas's own pixels, at its own size. |
| An `<svg>` | Save PNG, Save SVG | A standalone SVG (with namespaces, size, `viewBox` and computed styles), or a PNG of it. |
| Any other element | Save PNG | The element drawn through an SVG `foreignObject` with all computed styles. A `<canvas>` inside it is included as an image. |

## Attributes

| Attribute | Meaning |
|---|---|
| `for` | The ID of the target, searched for in the button's own tree first. You can also set `element.target = someElement`. |
| `formats` | The buttons to show, in order: `png svg`. Formats the target does not support are left out. |
| `name` | The file name without its extension, `image` by default. Characters that are unsafe in a file name become `-`. |
| `scale` | PNG pixels per CSS pixel for an SVG or element, 2 by default. It is lowered if a side would exceed 8192 pixels or the image 36 million pixels. A canvas is saved at its own pixel size. |
| `background` | A CSS colour behind a PNG. Transparent by default. |
| `manual` | Create the picture and send the event without downloading, so that your page can use the blob. |
| `no-inline-styles` | Do not include the computed styles. |
| `lang`, `theme` | `en`, `ja` or `fr`; `light` or `dark`. |

`element.save(format?)` saves as the button does and resolves with the event's `detail`. `element.words = { png: "Download PNG" }` replaces labels. Style it with the custom properties `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` and the parts `group` and `button`.

## Events

After creating the picture, the element sends `kazoku-save`, which bubbles and crosses shadow roots. `event.detail` has `blob`, `format` (`png` or `svg`), `width` and `height` (pixels for a PNG, CSS pixels for an SVG), `filename` and `reason` (`user` or `api`). If saving fails, it sends `kazoku-saveerror` with `{ format, error, reason }`: there is no target, the target does not support the format, or the browser could not draw it. The group has a status line for screen readers.

## What a picture of an element leaves out

The browser draws the element as an SVG image, with no access to the network or the rest of the page. The picture therefore uses system fonts instead of web fonts, and has no `::before` or `::after` content. An `<img>` appears only if its source is a `data:` URL, so cross-origin images are missing, and `<use href="#id">` cannot refer to anything outside the element. In these cases, draw into a canvas and save that.

## Without the element

```js
import { FORMATS, MAX_PIXELS, MAX_SIDE, MIME, filenameFor, formatsFor, parseFormats, pixelSize } from "@johnmorrisdotca/kazoku-ui/save-image";

console.log(filenameFor("My Card/../x?", "png"), "|", filenameFor("jersey", "svg"));
console.log(JSON.stringify(pixelSize(2000, 1500, 2)), MAX_SIDE, MAX_PIXELS);
console.log(parseFormats("svg png").join(" "), parseFormats("gif").join(" "), FORMATS.join(" "));
console.log(formatsFor("canvas").join(" "), "|", formatsFor("svg").join(" "), "|", JSON.stringify(MIME));
// My Card-..-x.png | jersey.svg
// {"width":4000,"height":3000,"scale":2} 8192 36000000
// svg png png svg png svg
// png | png svg | {"png":"image/png","svg":"image/svg+xml"}
```

In a page, render and download in a few lines:

```js no-run
import { downloadBlob, filenameFor, renderImage, saveImage } from "@johnmorrisdotca/kazoku-ui/save-image";

const { blob, width, height } = await renderImage(document.getElementById("art"), { format: "png", scale: 2, background: "#fff" });
downloadBlob(blob, filenameFor("my picture", "png"));
await saveImage(document.getElementById("jersey"), { format: "svg", name: "jersey" }); // both in one
```

The other functions are:

- `kindOf(target)` returns the kind of target: a canvas, an SVG or another element.
- `sizeOf(target)` returns its size in CSS pixels.
- `serializeSvg(svg)` returns the text of a standalone SVG.
- `serializeElement(element)` returns any element as an SVG.
- `svgToPng(text, width, height, scale, background?)` makes a PNG from SVG text.

`ERROR_EVENT` and `EVENT` are the names of the two events and `TAG` the name of the tag. `WORDS` and `wordsFor` provide the labels. You can import this entry on a server.

## Strict policies

The button styles are a constructable stylesheet. Saving a canvas makes no request. An SVG or element is drawn through an image with a `data:` URL, so a policy that sets `img-src` must allow `data:` for these two. See [Frameworks and CSP](frameworks-and-csp.md).

## At a glance

`<kazoku-save-image for="art">` saves a canvas at its own pixel size, an SVG as a standalone SVG with its computed styles or as a PNG at `scale` (2 by default), and any other element as a PNG with its computed styles. `name` sets the file name and `background` the colour behind a PNG. With `manual`, it creates the picture and sends `kazoku-save` (`{ blob, format, width, height, filename, reason }`) without downloading. If saving fails, `kazoku-saveerror` gives the reason.

```html
<kazoku-save-image for="jersey" name="senshu-jersey"></kazoku-save-image>
<script type="module">import "@johnmorrisdotca/kazoku-ui/save-image/define";</script>
```

[docs/save-image.md](../save-image.md) covers what a picture of an element leaves out (web fonts, `::before`, cross-origin images), the functions `renderImage` and `saveImage`, and the `img-src data:` that a strict policy needs. The demo's `save-image.html` saves all three kinds.

---
title: Save image
section: how-to
order: 8
description: Save a canvas, an SVG or any element as a PNG or an SVG with one element, or with functions that render the picture and download it.
---

`<kazoku-save-image>` has Save PNG and Save SVG buttons for a canvas, an SVG or any element on the page. It saves the target as it looks now, downloads the picture, and sends an event.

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
| An `<svg>` | Save PNG, Save SVG | A stand-alone SVG (with namespaces, size, `viewBox` and the computed styles), or a PNG of it. |
| Any other element | Save PNG | Drawn through an SVG `foreignObject` with all computed styles. A `<canvas>` inside it is included as a picture. |

## Attributes

| Attribute | |
|---|---|
| `for` | The id of the target. It is searched in the button's own tree first. Or set `element.target = someElement`. |
| `formats` | `png svg`: the buttons to show, in order. Formats that the target does not support are omitted. |
| `name` | The file name without its extension: `image` by default. Anything unsafe in a file name becomes `-`. |
| `scale` | PNG pixels for each CSS pixel of an SVG or element: 2 by default, lowered if a side would exceed 8192 pixels or the picture 36 million pixels. A canvas is saved at its own pixel size. |
| `background` | A CSS colour behind a PNG. Transparent by default. |
| `manual` | Create the picture and send the event, but do not download it (the page uses the blob). |
| `no-inline-styles` | Do not include the computed styles. |
| `lang`, `theme` | `en` or `ja`; `light` or `dark`. |

`element.save(format?)` saves like the button and resolves with the event's `detail`. `element.words = { png: "Download PNG" }` replaces labels. The colours are `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`; the parts are `group` and `button`.

## Events

`kazoku-save` (bubbles, crosses shadow roots) is sent after the picture is created. `event.detail` has `blob`, `format` (`png` or `svg`), `width`, `height` (pixels for a PNG, CSS pixels for an SVG), `filename` and `reason` (`user` or `api`). If saving fails, `kazoku-saveerror` is sent with `{ format, error, reason }`: there is no target, the target does not support the format, or the browser could not draw it. The group has a status line for screen readers.

## Limits of a picture of an element

The browser draws the element as an SVG image, without access to the network or the page. The picture therefore uses system fonts instead of web fonts, and `::before` and `::after` are missing. An `<img>` is included only as a `data:` URL, so a cross-origin image is missing, and `<use href="#id">` cannot refer to something outside the element. For these cases, draw into a canvas and save the canvas.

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

The rest of the functions: `kindOf(target)` returns the kind of a target (a canvas, an SVG or another element), `sizeOf(target)` its size in CSS pixels, `serializeSvg(svg)` the text of a stand-alone SVG, `serializeElement(element)` any element as an SVG, and `svgToPng(text, width, height, scale, background?)` a PNG from SVG text. `ERROR_EVENT` and `EVENT` are the names of the two events, and `TAG` the name of the tag. `WORDS` and `wordsFor` have the labels. The entry can be imported on a server.

## Strict policies

The buttons' styles are a constructable stylesheet. A canvas is saved without a request. An SVG or element is drawn through an image with a `data:` URL, so a page that sets `img-src` must allow `data:` for those two: see [Frameworks and CSP](frameworks-and-csp.md).

## At a glance

`<kazoku-save-image for="art">` saves a canvas, an SVG or any element: a canvas at its own pixel size, an SVG as a stand-alone SVG with its computed styles or as a PNG at `scale` (2 by default), and any other element as a PNG with its computed styles. `name` is the file name and `background` the colour behind a PNG. `manual` creates the picture and sends `kazoku-save` (`{ blob, format, width, height, filename, reason }`) but does not download it. `kazoku-saveerror` has the reason if saving fails.

```html
<kazoku-save-image for="jersey" name="senshu-jersey"></kazoku-save-image>
<script type="module">import "@johnmorrisdotca/kazoku-ui/save-image/define";</script>
```

The limits of a picture of an element (web fonts, `::before`, cross-origin images), the functions `renderImage` and `saveImage`, and the `img-src data:` that a strict policy needs are in [docs/save-image.md](../save-image.md); the demo's `save-image.html` saves all three kinds.

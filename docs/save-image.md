# Save image

`<kazoku-save-image>` shows Save PNG and Save SVG buttons for a canvas, an SVG or any element on the page. It does not draw anything of its own: it captures what the target shows, downloads
the picture and sends an event.

```html
<canvas id="art" width="360" height="200"></canvas>
<kazoku-save-image for="art" name="my-picture"></kazoku-save-image>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/save-image/define";
</script>
```

| Target | Buttons | What is saved |
|---|---|---|
| A `<canvas>` | Save PNG | The canvas's own pixels, at its own size. |
| An `<svg>` | Save PNG, Save SVG | A complete SVG file (with namespaces, size, `viewBox` and computed styles), or a PNG of it. |
| Any other element | Save PNG | The element drawn through an SVG `foreignObject` with all computed styles: layout, colours, borders, radii, text and inline SVG. A `<canvas>` inside it is included as an image. |

## Attributes

| Attribute | Meaning |
|---|---|
| `for` | The ID of the target, searched for in the button's own tree first, so it works inside a shadow root. You can also set `element.target = someElement`. |
| `formats` | The buttons to show, in order: `png svg`. Formats the target does not support (SVG for a canvas) are left out. |
| `name` | The file name without its extension, `image` by default. Characters that are unsafe in a file name (`/ \ : * ? " < > |`, control characters) become `-`. |
| `scale` | PNG pixels per CSS pixel for an SVG or element, 2 by default. It is lowered if needed, so that no side exceeds 8192 pixels and the image has at most 36 million pixels. A canvas is saved at its own pixel size, so make it larger for a sharper picture. |
| `background` | A CSS colour behind a PNG. Transparent by default. |
| `manual` | Create the picture and send the event without downloading, so that your page can use the blob. |
| `no-inline-styles` | Do not include computed styles, for a smaller file when your SVG already has its own attributes. |
| `lang` | `en`, `ja` or `fr`: the nearest `lang` above it by default, or English. |
| `theme` | `light` or `dark` for this element only. By default the page's `data-theme` or the device's setting. |

`element.save(format?)` saves as a button does (in the first button's format by default) and resolves with the event's `detail`. `element.words = { png: "Download PNG" }` replaces labels.
Style it with the custom properties `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` and the parts `group` and `button`.

## Events

After creating the picture, the element sends `kazoku-save`, which bubbles and crosses shadow roots. `event.detail`:

| Field | Meaning |
|---|---|
| `blob` | The picture. |
| `format` | `png` or `svg`. |
| `width`, `height` | Pixels for a PNG, CSS pixels for an SVG. |
| `filename` | The download's file name, with its extension. |
| `reason` | `user` (a button) or `api` (`save()`). |

If the picture cannot be created (there is no target, the target does not support the format, or the browser cannot draw it), it sends `kazoku-saveerror` with `{ format, error, reason }`. The group also has a status line for screen readers (Saved, Could not save).

## What a picture of an element leaves out

The browser draws the element as an SVG image, with no access to the network or the rest of the page. So the picture uses system fonts instead of web fonts and has no `::before` or `::after`
content. An `<img>` appears only as a `data:` URL: an image whose pixels the page can read is converted, and a cross-origin one is left out. `<use href="#id">` cannot refer to anything outside the element.
To save any of these, draw it into a canvas and save the canvas.

## Content-Security-Policy

The button styles are a constructable stylesheet (see [csp.md](csp.md)). Saving a canvas makes no request. An SVG or element is drawn through an image with a `data:` URL, so a policy that sets `img-src`
must allow `data:` for these two. `demo/csp.html` runs with `img-src data:` and a strict `style-src`.

## Without the element

```js
import { renderImage, downloadBlob, saveImage, filenameFor } from "@johnmorrisdotca/kazoku-ui/save-image";

const { blob, width, height } = await renderImage(document.getElementById("art"), { format: "png", scale: 2, background: "#fff" });
downloadBlob(blob, filenameFor("my picture", "png")); // "my picture.png"
await saveImage(svgElement, { format: "svg", name: "jersey" }); // both in one
```

`serializeSvg(svg)`, `serializeElement(element)`, `svgToPng(text, width, height, scale, background?)`, `kindOf`, `sizeOf`, `parseFormats`, `formatsFor`, `pixelSize` and the labels are also exported. Nothing touches the DOM at import,
so you can import the entry on a server.

## The demo and the tests

Buttons are 44 px tall for touch and 36 px with a mouse. On a phone only the download icon shows, and screen readers still read the text. Labels are in English and Japanese ([labels.md](labels.md)). `demo/save-image.html` saves a canvas, an SVG and part of the page, and
shows the results. `pnpm test:demo` tests it in Chromium and WebKit at phone and desktop widths (`e2e/save-image.demo.mjs`): each file read from disk (the PNG header and size, pixels read back from the saved file, an SVG
drawn with none of the page's styles), the requested colour, the scale and its limits, `manual`, the error event, Japanese, a target inside a shadow root, and the same under a strict policy.

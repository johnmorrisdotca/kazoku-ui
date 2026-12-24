---
title: A name on the globe
section: how-to
order: 27
description: Write a body's name on its globe so that it turns with it, in Microma JP, painted at half strength by default. It has four looks, can appear once, twice or all the way round, and can sit at the equator or near a pole, or always face the reader.
---

`@johnmorrisdotca/kazoku-ui/body-label` writes a body's name on its own globe. The letters lie on the surface and turn with the body, and the surface shows through them. wakusei-planets' bodies and chikyu-earth's Earth both use it, so the look is the same across the family. You pass in three.js; nothing here imports it.

The family's default is **Microma JP, painted, at half strength, the name once, turning with the body, on the equator**.

```ts no-check
import * as THREE from "three";
import { createBodyLabel, loadBodyLabelFont } from "@johnmorrisdotca/kazoku-ui/body-label";

await loadBodyLabelFont();                       // fetches Microma JP (46 kB) once; skip it to use a font your page already has
const label = createBodyLabel(THREE, { text: "EARTH" });
globe.add(label.object);                         // a child of the TURNING globe (a radius-1 sphere), so it turns with it
label.ready.then(() => view.invalidate());       // redraw once the font has loaded

// in your frame, only when something moved: hides the label when small, turns it to the reader when `facing`
if (label.update(camera, radiusPx)) view.invalidate();

label.set({ look: "etched", repeat: "both" });   // the texture is redrawn
label.dispose();                                 // texture, material and geometry
```

## Settings

| Setting | Meaning | Default |
|---|---|---|
| `text` | The name as written. Use capitals for the family's look (`EARTH`); any language works (`地球`). | (required) |
| `font` | A CSS font family that the page has loaded. | `"Microma JP"` |
| `fallbackFont` | The family for characters that `font` lacks, such as Japanese (`"Noto Sans JP"`). | the page's sans |
| `look` | `painted` (pale letters over the surface), `etched` (the letters lighten the surface), `outline` (only the letter outlines), `burned` (darker letters). | `painted` |
| `strength` | How strongly the label shows, 0 to 1. | `0.5` |
| `repeat` | `once`, `both` (two, on opposite sides, so one is always visible) or `around` (as many as fit around the globe). | `once` |
| `latitude` | The band's latitude in degrees: 0 is the equator, 55 or -55 a band near a pole. At most 70 degrees from the equator (`BODY_LABEL_MAX_LATITUDE`). | `0` |
| `longitude` | Where the (first) name is centred, in degrees east in the body's own frame. | `0` |
| `size` | `small`, `medium` or `large`: letter heights of 9, 14 or 20 degrees of latitude (`BODY_LABEL_HEIGHTS`). A name too long for its share of the circle, or wider than 64 degrees (`BODY_LABEL_FACE_WIDTH`), is shrunk until the whole word stays on the facing side. | `medium` |
| `facing` | If true, the name keeps facing the reader while the body turns beneath it. | `false` |
| `radius` | The globe's radius in its mesh's units. | `1` |
| `minRadiusPx` | No label while the body's on-screen radius is below this, in CSS pixels. | `24` |

Longitude 0 is three.js's `+x`, the middle of a map on a `SphereGeometry`, and east runs toward `-z`, so on a globe with the usual map layout the names appear where the map says they should.

## How it is drawn

The label is a band of a sphere shell just above the surface (1.004 times the radius) with one canvas texture holding every copy of the name: one texture, material and geometry per label, all freed by `dispose`. A degree of longitude is shorter away from the equator, so the text is drawn wider by 1 / cos(latitude) to keep the letters' shape. The material is lit like the globe, so a name on the night side is dark too.

`update(camera, radiusPx)` costs nothing when nothing has changed: it allocates nothing, redraws no texture and returns false. It returns true when it has hidden or shown the label, or turned a facing one; redraw the view then. `set` redraws the texture only when the text, fonts, look, size, repeat or position change, not for strength alone.

The layout function is pure, so you can also use it on its own, for your own label or in a test:

```ts
import { bodyLabelFacing, bodyLabelLayout } from "@johnmorrisdotca/kazoku-ui/body-label";

const layout = bodyLabelLayout({ widthEm: 4.2, repeat: "both" });
console.log(layout.height, JSON.stringify(layout.spans.map((span) => span.centre)));
// with the camera along -z (90 degrees east), a name centred at 0 turns a quarter turn to face it
console.log(Math.round((bodyLabelFacing(0, -5, 0) * 180) / Math.PI));
// 14 [0,180]
// 90
```

## The font

Microma JP is Michroma by Vernon Adams ("Copyright 2011 The Michroma Project Authors"), unchanged, with hiragana, katakana and Japanese punctuation adapted from M PLUS 2 ("Copyright 2021 The M+ FONTS Project Authors"), both under the SIL Open Font License 1.1. The package includes it as `dist/body-label/fonts/MicromaJP-Regular.woff2` (`BODY_LABEL_FONT_BYTES`, 46,360 bytes) with both notices, `OFL-Michroma.txt` and `OFL-M-PLUS-2.txt`. It is fetched only when a page calls `loadBodyLabelFont()` (from a URL next to the module, loaded with `FontFace`). `BODY_LABEL_FONT` is its family name. It has Latin letters and kana but no kanji; kanji and other scripts are drawn in `fallbackFont`, or else the page's sans.

## Standard attribute names

A package that draws globes exposes the label as plain attributes, which a settings panel can set, and as one property with the same options. wakusei-planets and chikyu-earth use exactly these names:

| Attribute | Value |
|---|---|
| `body-label` | `painted`, `etched`, `outline` or `burned`: the look. Absent: no label. |
| `body-label-strength` | 0 to 1 |
| `body-label-repeat` | `once`, `both` or `around` |
| `body-label-latitude` | degrees, such as `0` or `55` |
| `body-label-facing` | present: always faces the reader |
| `body-label-font` | a CSS font family the page has loaded |
| `body-label-fallback-font` | the family for characters the font lacks |

The property is `bodyLabel`, an object with the same options as `createBodyLabel` (`{ look: "painted", strength: 0.5, repeat: "once", latitude: 0, facing: false, font: "Microma JP", fallbackFont: "" }`), or `null` for no label. The text is the body's name in the page's language.

## In the demo

[A name on the globe](https://johnmorrisdotca.github.io/kazoku-ui/body-label.html) shows one globe, with controls for the four looks, the repeat, the position, three names and Always facing you in one row, stored in the address. The globe turns from the start unless the reader prefers reduced motion, and nothing is drawn while it is at rest.

---
title: The shared scene
section: how-to
order: 25
description: Draw layers from several packages in one scene, with one camera and one clock, on the renderer's single WebGL context, using float64 kilometre coordinates, a floating origin and two depth slices.
---

With `@johnmorrisdotca/kazoku-ui/scene`, a page can draw layers from several packages (stars, an Earth, planets, a rocket) in **one scene, with one camera and one clock, on the shared renderer's single WebGL context**. Before it, views shared a context but each had its own scene and camera. Your page supplies three.js by passing in its copy of `three`; nothing here imports it. The module does not use the DOM and can be imported on a server.

The host owns the scene and camera. Each package provides a **layer**: bodies, an optional sky, and a way to position and orient them at a given moment.

```ts no-check
import { createFamilyClock } from "@johnmorrisdotca/kazoku-ui/clock";
import { createSharedRenderer } from "@johnmorrisdotca/kazoku-ui/renderer";
import { composeScene } from "@johnmorrisdotca/kazoku-ui/scene";

const three = await import("three");
const renderer = createSharedRenderer({ load: () => Promise.resolve(three) });
const clock = createFamilyClock();
const scene = composeScene(three, { layers: [stars, earth, planets], clock, focus: "earth" });

const view = renderer.view(host, scene);
scene.bind(view);                       // redraw when the clock or camera changes
await view.focus();

scene.camera.focusOn("moon");           // the origin moves to the Moon; the clock takes its opening speed unless the user has chosen one
controls.addEventListener("kazoku-viewchange", (event) => scene.camera.look(event.detail));
```

## Coordinates: the SPX frame, float64 kilometres

Every position passed between packages is a `Vec3Km`: three float64 numbers in **kilometres** in the SPX frame. This is the J2000 equatorial frame rotated so that y is up, as three.js expects: **x points to the vernal equinox, y to the north celestial pole, and z is minus the equatorial y** (for a star, x = cos dec cos ra, y = sin dec, z = minus cos dec sin ra). The origin is the Earth's centre, without aberration or light-time corrections. The frame is not ecliptic. Positions are never stored as float32 scene units.

**True scale only.** A body too small to see is not enlarged. Its layer draws a marker a few pixels across (`frame.camera.heightPx` gives the view's height in device pixels), and the geometry stays at its true size.

**Floating origin.** Float32 cannot represent both the distance to Neptune and a rivet on a rocket precisely. So on each frame the host gives every layer `focusKm` (the centre of the focused body, in float64) and `unitKm` (kilometres per scene unit; by default the focused body's radius). A layer sets `object.position = (placeKm - focusKm) / unitKm` and `object.scale = sizeKm / unitKm`, which `placeInFrame(object, placeKm, frame, sizeKm)` does for you. Layers never write absolute coordinates into geometry. The camera orbits the origin.

## Writing a layer

```ts no-check
import { placeInFrame, SKY_RADIUS, type SceneLayer } from "@johnmorrisdotca/kazoku-ui/scene";

const layer: SceneLayer = {
  id: "moon",
  bodies: [{
    id: "moon",
    root,                                   // the body's local axes (+y is its north pole), with its lights inside
    radiusKm: 1737.4,                       // bounding radius, including atmosphere
    openingSpeed: 86_400,                   // the clock speed at which its motion becomes visible
    placeKm: (ms) => moonAt(ms),            // pure: its centre at a moment, in the SPX frame
  }],
  update(frame) {                           // position and orient for this frame
    placeInFrame(root, frame.positionsKm.get("moon")!, frame, 1737.4);
    return false;                           // return true while it is still animating
    return false;                           // true while it still moves on its own
  },
  credits: () => [{ text: "Moon positions: ...", textJa: "月の位置: ..." }],
  dispose() { /* free what the layer made */ },
};
```

- `sky` (optional) is an object drawn first, at infinity, without depth testing: a star sphere with its points `SKY_RADIUS` (100) scene units from the origin. The host draws it with a camera at the origin that rotates with the view and never moves (`SKY_NEAR` 1, `SKY_FAR` 1000).
- `placeKm(ms)` belongs to the body, unlike in the design this module follows: the host needs the focused body's position **before** it can tell the layers where the origin is. It computes every body's position once per frame and passes them all in `frame.positionsKm`.
- Everything a body draws, including its lights, must be inside its `root`, because the host toggles `root.visible` for each depth slice and then restores the layer's own value.
- `frame.ms` is the clock time, the same for every layer within a draw. `frame.sunKm` is the Sun's position, for layers that need light. `composeScene` accepts a `sun(ms)` function (such as wakusei-planets' `frameAt` multiplied by the astronomical unit); the default is `lowPrecisionSun(ms)` (accurate to about 0.01 degrees, 1950 to 2050). Packages do not import each other: the host gets the Sun's position and passes it on.

## Two depth slices

The family's planet surfaces are custom shaders, which a logarithmic depth buffer would not support without editing each one. Instead, the host draws the sky without depth, clears the depth buffer, draws the **far** bodies, clears it again and draws the **near** bodies on top (`planSlices` plans this each frame). A body is in the near slice if its nearest surface is within 1000 times the distance of the closest surface of all. Each slice's near plane is at half the distance to its closest surface, and its far plane just beyond its farthest edge, so no body is clipped and the ratio stays within the precision of a 24-bit depth buffer. For example, 400 km above the Earth with the camera close to a rocket, the rocket is in the near slice and the Earth and Moon in the far one; at the Moon, the whole Earth is inside its slice. Each body is drawn entirely in one slice, so the near slice always covers the far one.

This needed a small, optional change to the renderer: `Scene3D` has an optional `render(gl)`, and `GLRenderer` has optional `autoClear` and `clearDepth()`, so a scene can draw its own passes. A renderer without `clearDepth` draws everything once over the full depth range. Whether two slices are enough is to be decided by the proof page. This module's demo, `scene.html`, draws a sphere the size of the Earth, one at the distance of the Moon, a satellite and the stars. Its freeze test (`pnpm test:freeze`) checks that there is one context, nothing is drawn at rest, at most 30 frames a second are drawn, the number of GPU objects does not grow over twenty focus changes, every body is entirely inside its slice and two frames at rest are identical.

## The camera and the clock

- **`scene.camera`** is stored outside any built scene, so it survives the renderer's rebuilds (a still image, or a view that is released and restored). It orbits the focused body:
  - `state` is `{ focus, distanceKm, yaw, tilt, fovDeg }`, and `set` changes any of them;
  - `focusOn(id)` moves the origin to a body, at a distance that fits it in view;
  - `look({ yaw, tilt, zoom })` accepts the view controls' state straight from `kazoku-viewchange` (zoom 1 fits the body, and the camera never goes inside it);
  - `fitKm(id)` returns the fitting distance, and `onChange` is called on every change.
- **One clock.** The clock is advanced once per frame and every layer gets the same `ms`. `focusOn` calls `clock.openAt(body.openingSpeed)`, so the clock takes the focused body's opening speed until the user chooses a speed (see [the clock](clock.md)).
- **Nothing is drawn at rest.** The scene requests redraws only while the clock runs or a layer is still animating. `scene.bind(view)` redraws when the clock is set, played, paused or changes speed and when the camera moves, but not on a tick. With the clock paused, the view is at rest and requests no frames. The renderer's limit of 30 frames a second applies.
- **Other members.** `scene.credits()` collects every layer's credits once, for the page's credit line. `scene.stats` counts frames and passes and reports the last frame's slices. `scene.dispose()` releases every layer: the renderer releases the scenes it built, and the page disposes the layers, once.

## Imports

| Import | Contents |
| --- | --- |
| `scene` | `composeScene`, `placeInFrame`, `planSlices`, `orbitOffsetKm`, `fitDistanceKm`, `lowPrecisionSun`, `subKm`, `lengthKm`, `AU_KM`, `SKY_RADIUS`, `SKY_NEAR`, `SKY_FAR` and the layer types. No DOM. |

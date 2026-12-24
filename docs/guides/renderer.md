---
title: The shared renderer
section: how-to
order: 9
description: One WebGL context for a whole page, used by the focused view, with still images for the others. Shared assets, on-demand drawing, a pixel budget and freeze tests.
---

`@johnmorrisdotca/kazoku-ui/renderer` gives a page a single WebGL context. The focused view uses it, and every other view shows a still image. It is for pages with many 3D views, such as a wall of cards, a binder or a list of devices. three.js remains your page's own dependency; this module never imports it.

![The renderer demo: thirty views on one renderer, one of them live](../images/renderer-light.webp)

## Why one context

A browser allows about 16 WebGL contexts and silently discards the oldest ones. With 40 live views, 24 are broken and the page makes 36,000 draws a second (measured with 40 cards in headless Chromium). Before this module, three packages each had their own solution, and between them they had three bugs: a draw loop that requested two frames for every frame it drew, GPU buffers that were never freed, and a canvas with no pixel limit (24 MP on a 5K screen at ratio 2).

## Use it

three.js is an optional **peer dependency**. A page of still images ships no 3D code, because three.js is loaded only when the first view goes live. Your page calls `import("three")`, so its bundler resolves its own copy and nothing is bundled twice.

```ts no-check
import { createSharedRenderer, type Item3D } from "@johnmorrisdotca/kazoku-ui/renderer";

const renderer = createSharedRenderer({ load: () => import("three") });   // nothing is loaded yet

// The package's adapter: what one kind of item looks like.
const cube = (colour: string): Item3D<typeof import("three")> => ({
  key: `cube:${colour}`,                       // items with the same key share one still
  build({ three, assets, width, height }) {
    const geometry = assets.acquire("geometry:cube", () => new three.BoxGeometry(1, 1, 1), (g) => g.dispose());
    const material = assets.acquire(`material:${colour}`, () => new three.MeshStandardMaterial({ color: colour }), (m) => m.dispose());
    const scene = new three.Scene();
    scene.add(new three.Mesh(geometry, material), new three.AmbientLight(0xffffff, 2));
    const camera = new three.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.z = 5;
    return { scene, camera, resize: (w, h) => { camera.aspect = w / h; camera.updateProjectionMatrix(); } };
  },
});

const view = renderer.view(hostElement, cube("#2457d6"));   // the host will show a still; no GL yet
view.showStill();                                           // render the still when the host scrolls into view
hostElement.addEventListener("focus", () => view.focus());  // your package decides which view gets focus
```

Call `view.invalidate()` whenever something moves the view, for example from `<kazoku-view-controls>`:

```ts no-check
controls.view = view.host;                                                      // attach the controls to the live host
controls.addEventListener("kazoku-viewchange", (e) => { view.scene.pose(e.detail); view.invalidate(); });
```

If your package imports `/renderer` in its own element, list this package as a dependency and `three` as a peer dependency (marked optional in `peerDependenciesMeta` if the package works without 3D). If it uses the renderer only in its demo, make both devDependencies.

## What it does

| Feature | Behaviour |
|---|---|
| One renderer | `view.focus()` moves the single canvas into that view's host and builds its scene. The view that had it goes back to its still image. The promise resolves to `true` when the view is live, and `false` if another view took focus in the meantime or WebGL is unavailable. |
| Shared assets | Load everything a scene needs with `assets.acquire(key, make, dispose)`. It is created on the first request, shared by key and reference-counted, and disposed `lingerMs` (1 s) after the last view releases it. `disposeDeep(model)` frees a loaded model's geometries, materials and textures. |
| Still images | `view.showStill()` renders the item once with the same renderer into a PNG blob and shows it in an `<img>` in the host. Items with the same `key` share an image. Images are kept in a least-recently-used cache with a size limit (`stillBytes`, 32 MB decoded). |
| On-demand drawing | One scheduler serves every view. A page at rest requests no animation frames and draws nothing. Only one frame is requested at a time, and each frame has a budget: at most 2 draws, and no new draw after 10 ms. The focused view goes first. |
| At most 30 frames a second | A view is drawn at most `MAX_FPS` (30) times a second, whatever the screen's refresh rate. If a view was drawn less than one interval ago (1000/30 ms, less 2 ms for timer jitter), it stays dirty, is skipped this frame and the next frame is requested. A 60 Hz screen therefore draws every second frame (30 a second), 120 Hz every fourth (30) and 144 Hz every fifth (28.8). A view that was at rest, or returns from a hidden tab, is drawn on the very next frame. `dt` is still the time since the view was last actually drawn, so motion keeps its speed. |
| Out of view | The renderer watches the live view's host and the tab's visibility. While the view is off screen or the tab is hidden, it requests no frames. After `releaseMs` (30 s) off screen, the context is released and the views keep their still images; it is created again when the view is visible. Likewise, `releaseMs` after `blur()` with no other view focused, the context is released, and it is created again at the next `focus()`. |
| Pixel budget | At most 6 million pixels, 4096 per side and a pixel ratio of 2. A 5K screen at ratio 2 is drawn at about 1.5 and scaled up with CSS instead of being drawn at 24 MP. All three limits are options. |
| Context loss | The renderer handles `webglcontextlost`: it stops drawing, shows the still image and calls `onContext("lost")`. When the context is restored, it draws the view again and calls `onContext("restored")`. If the browser does not restore it (as in iOS Safari under memory pressure), the renderer creates a new context after `restoreMs` (3 s) and calls `onContext("restored")`. It tries up to three times, then calls `onContext("unavailable")`. |

## API

- `createSharedRenderer({ load, maxPixels, maxSide, maxRatio, stillSize, stillBytes, lingerMs, releaseMs, restoreMs, antialias, onContext, clock, document, assets, scheduler })`.
- `renderer.view(host, item, { still })` returns a view with `focus()`, `blur()`, `invalidate()`, `showStill()`, `capture()`, `dispose()`, `live`, `scene`, `host` and `item`.
  - `blur({ freeze: true })` keeps the frame on screen as the view's still image. The frame is drawn once more and read from the canvas in the same task, so no other image appears in between and the scene is not rebuilt.
  - `capture()` returns the view as a PNG, drawn on demand whether or not the view is visible. A live view is drawn once more on its canvas, even if the renderer has paused it because it is off screen. A view that is not live is drawn in a temporary scene. It resolves to `undefined` if WebGL is unavailable.
- `renderer.focused`, `renderer.stats` (`contexts`, `draws`, `snapshots`, `live`, `lost`, `canvas`, `frames`, `assets`, `stills`), `renderer.assets`, `renderer.stills`, `renderer.scheduler` and `renderer.dispose()`.
- An item is `{ key, build({ three, assets, width, height }) }`, where `build` returns `{ scene, camera, update?, resize?, render?, dispose? }`.
  - `update(dt, now)` returns true while something is moving, and the view is then drawn again at the next frame the 30 a second limit allows.
  - `render(gl)`, if present, draws the view instead of the renderer's single `gl.render(scene, camera)`, for scenes drawn in several passes (a sky, then distant bodies, then near ones, clearing the depth buffer in between). It is called after `update` for every draw and for the still image. It may use `gl.autoClear` and `gl.clearDepth()` (both optional on `GLRenderer`), and the renderer restores `autoClear` afterwards. [The shared scene](scene.md) works this way.

The host needs a size set with CSS. If its position is static, it is given `position: relative`, and the canvas fills its padding box. Several live views visible at once are not supported, by design. A package that needs them renders to the one canvas and copies the result into a 2D canvas in each host.

## Using the parts on their own

The scheduler, asset cache, still cache and pixel calculations do not use the DOM and take their clocks as arguments, so you can use and test them on their own:

```js
import { MAX_PIXELS, MAX_RATIO, MAX_SIDE, STILL_BYTES, createAssetCache, createScheduler, createStillCache, pixelRatioFor } from "@johnmorrisdotca/kazoku-ui/renderer";

console.log(MAX_PIXELS, MAX_SIDE, MAX_RATIO, STILL_BYTES);
console.log(pixelRatioFor(800, 600, 2), pixelRatioFor(2560, 1440, 2).toFixed(3), pixelRatioFor(2560, 1440, 3, { maxRatio: 1 }));

const made = [];
const cache = createAssetCache({ lingerMs: 0, timers: { set: (callback) => { callback(); return 0; }, clear() {} } });
const a = cache.acquire("geometry", () => (made.push("make"), { id: 1 }), () => made.push("dispose"));
const b = cache.acquire("geometry", () => (made.push("make"), { id: 2 }));
console.log(a === b, JSON.stringify(cache.stats()));
cache.release("geometry");
cache.release("geometry");
console.log(made.join(" "));

const stills = createStillCache({ maxBytes: 100 });
stills.set("a", { url: "a", width: 1, height: 1, bytes: 60 });
stills.set("b", { url: "b", width: 1, height: 1, bytes: 60 });
console.log(stills.keys().join(" "), stills.bytes, stills.size);

let queued;
const clock = { request: (callback) => ((queued = callback), 1), cancel() {}, now: () => 0 };
const scheduler = createScheduler({ clock });
const drawn = [];
const job = { draw: (now, dt) => { drawn.push(dt); return false; } };
scheduler.invalidate(job);
scheduler.invalidate(job);
console.log(scheduler.pending, scheduler.stats.requests);
queued(16);
console.log(scheduler.pending, JSON.stringify(scheduler.stats), drawn.length);
// 6000000 4096 2 33554432
// 2 1.275 1
// true {"entries":1,"refs":2,"hits":1,"misses":1,"disposed":0}
// make dispose
// b 60 1
// true 1
// false {"requests":1,"frames":1,"draws":1,"deferred":0} 1
```

- `pixelRatioFor(width, height, deviceRatio, limits?)` returns the pixel ratio for a canvas: the device's ratio, at most `MAX_RATIO`, lowered until the canvas fits `MAX_PIXELS` and `MAX_SIDE`.
- `stillAskedFor(host)` returns the `data-still-size` requested for a view's host: its own, else the nearest ancestor's. The search continues out of shadow roots to their host elements, because a custom element sets the attribute on itself, not on the stage inside its shadow root. It returns `null` if none is set.
- `stillSideFor(asked, base, limits?)` returns the long side of a still image in pixels: the host's `data-still-size` if it is a number above 0 (at least 16, and at most `MAX_STILL_SIDE`, 2048, and the renderer's `maxSide`), otherwise the renderer's `stillSize`. A large view can then have a large still while small tiles use small ones.
- `stillKeyFor(key, side, base)` is the cache key for a still image: `key` at the renderer's default size and `key@side` at any other, so one item requested at two sizes has two images.
- `MAX_FPS` (30) is the maximum number of draws of one job per second. It is not an option, because the family's rule for live 3D is 30.
- `createScheduler({ clock, maxDraws, budgetMs })` returns `invalidate(job, priority?)`, `remove(job)`, `pause()`, `resume()` and the counts in `stats`. A `Job` is `{ draw(now, dt) }`. If `draw` returns true, the job is drawn again at the next frame the 30 a second limit allows. `browserClock()` is the real clock, and `FrameClock` is the type of a substitute.
- `createAssetCache({ lingerMs, timers })` returns `acquire(key, make, dispose?)`, `release(key)`, `scope()` (everything one view acquires, released with one `release()`), `clear()` and `stats()`.
- `createStillCache({ maxBytes, free, onEvict })` is the size-limited image cache: `get`, `set`, `delete`, `clear`, `bytes`, `size` and `keys()`.
- `disposeDeep(root)` frees a loaded model's resources, without importing three.js.

## The freeze tests

`@johnmorrisdotca/kazoku-ui/testing` provides the same assertions for the end-to-end tests of every 3D package. It does not depend on a test framework; it works with Playwright's `page`.

```js no-check
import { COUNT_SCRIPT, canvasSize, gpuObjects, readCounts, withinPixelBudget } from "@johnmorrisdotca/kazoku-ui/testing";

await page.addInitScript(COUNT_SCRIPT);           // before page.goto: counts contexts, GL objects, draws and animation frames
await page.goto(url);
const before = await readCounts(page);
// ... focus thirty views, fifty times ...
const after = await readCounts(page);
expect(after.contexts).toBe(1);                                  // one WebGL context
expect(gpuObjects(after)).toBe(gpuObjects(before));              // created minus deleted: flat over the run
expect(withinPixelBudget(await canvasSize(page))).toBe(true);    // at 5120x2880, ratio 2: within 6 MP and 4096 a side
// and at rest: wait, read again, and expect draws and rafRequests to be unchanged.
```

The block above is only an outline of a test, so it is not run. The pure parts of the kit are:

```js
import { GPU_KINDS, SOFTWARE_GL_ARGS, gpuObjects, withinPixelBudget } from "@johnmorrisdotca/kazoku-ui/testing";

console.log(GPU_KINDS.join(" "));
console.log(SOFTWARE_GL_ARGS.join(" "));
const zero = Object.fromEntries(GPU_KINDS.map((kind) => [kind, 0]));
console.log(gpuObjects({ contexts: 1, draws: 0, rafRequests: 0, rafCallbacks: 0, created: { ...zero, Buffer: 5, Texture: 2 }, deleted: { ...zero, Buffer: 4 } }));
console.log(withinPixelBudget({ pixels: 5_000_000, side: 4000, count: 1 }), withinPixelBudget({ pixels: 7_000_000, side: 4000, count: 1 }), withinPixelBudget({ pixels: 1_000_000, side: 5000, count: 1 }));
// Buffer Texture VertexArray Program Framebuffer Renderbuffer
// --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --disable-gpu-rasterization
// 3
// true false false
```

`COUNT_SCRIPT` installs counters in a page, and `readCounts(page)` reads them as `GlCounts`. `canvasSize(page)` returns the largest canvas in device pixels, and `gpuObjects(counts)` is objects created minus objects deleted, across all kinds. `SOFTWARE_GL_ARGS` makes headless Chromium render WebGL in software (ANGLE on SwiftShader) instead of on the graphics card, and draw the page's own images on the CPU. `drainGpu` and `untilStill` are described below.

### Render in software and drain the GPU queue

`SOFTWARE_GL_ARGS` also includes `--disable-gpu-rasterization`. Without it, Chromium rasterizes the page's own images (SVG, text, maps) on the emulated GPU along with WebGL. One world map SVG kept that GPU busy for 5 to 10 seconds, during which the page drew no frames and responded to no clicks. With the flag, those images are drawn by the CPU, and WebGL is still rendered in software. The flag made no difference to the one project that measured it (the realistic Earth's WebGL tests), but check before adding it to a project that measures WebGL timing.

`drainGpu(page)` waits until the GPU has finished all the drawing the page requested, and returns the wait in milliseconds. Software rendering (SwiftShader) is much slower than the 30 frames a second a view requests, so a test that draws for a few seconds can end with the GPU tens of seconds behind (33 seconds after a 14-second run of frame-rate measurements in chikyu-earth's CI). Chromium then makes the next test wait for that backlog while its timeout is running. **Call `drainGpu` at the end of any test that draws for seconds**, so that each test pays for its own drawing. It reads one pixel from every WebGL canvas on the page, including those in shadow roots, and that synchronous read waits for all earlier commands (`gl.finish()` does not, because Chromium turns it into a flush). It requests a WebGL context from each canvas, which creates one on a canvas that has none, so use it only on pages whose canvases are all WebGL.

`untilStill(page, read, { quietMs, timeoutMs })` waits until the value returned by `read` has not changed for `quietMs` (default 1000), and throws if it is still changing after `timeoutMs` (20000), which is the bug it is meant to catch. `read` returns a number or a list of numbers; `drawCounts` is a built-in one that returns the draw and animation frame request counts. After you pause the clock or stop a turn, one last frame is still queued, and it is correct to draw it; with software rendering it can arrive more than a second later. A test that checks that nothing is drawn while paused should take its first reading after `untilStill`, so that it does not count that frame.

```js no-check
import { COUNT_SCRIPT, drainGpu, drawCounts, readCounts, untilStill } from "@johnmorrisdotca/kazoku-ui/testing";

await page.addInitScript(COUNT_SCRIPT);
await page.goto(url);
await page.evaluate(() => view.pause());
await untilStill(page, drawCounts);                 // the last queued frame has been drawn
const held = await readCounts(page);
await page.waitForTimeout(1000);
expect((await readCounts(page)).draws).toBe(held.draws);   // nothing drawn while held
// ... and a test that drew for seconds ends with:
await drainGpu(page);                                // finish this test's drawing before the next test starts
```

## The rule: no 3D release without a freeze test

Every package and app with live 3D (WebGL) must have both of the following before a release:

1. **A freeze test** in the release process: a `test:freeze` script that runs the page in headless Chromium. It fails if more than one animation frame is requested at a time, if anything is drawn while nothing moves or the view is off screen, if the number of WebGL contexts or GPU objects grows over a series of changes, or if a canvas exceeds 6 million pixels or 4096 per side.
2. **Software rendering in tests**, never the machine's graphics card. Every Chromium project in the Playwright config has `launchOptions: { args: [...SOFTWARE_GL_ARGS] }`, and a test that draws for seconds ends with `drainGpu`. WebKit has no software rendering switch, so outside CI its projects skip the pages that use WebGL.

Run only one headless browser at a time on a developer machine; [the browser lock](browser-lock.md) makes a second run wait. A package without WebGL (CSS 3D transforms and SVG are not WebGL) needs neither of these.

## Not included

Each package decides which view is live, and defines each item's scene and the framing of its still image. Load models in the package's `build` and cache them with `assets.acquire(key, () => loader.loadAsync(url), (p) => p.then(disposeDeep))`.

## At a glance

A page with many 3D views gets one WebGL context, used by the focused view. The other views show still images, rendered once with the same renderer and kept in a size-limited cache. Shared geometries, materials, textures and models are reference-counted and freed when the last view releases them. Nothing is drawn while the page is at rest or the view is off screen, only one animation frame is requested at a time, and a canvas never exceeds 6 million pixels or 4096 per side. Context loss is handled in one place. **three.js is a peer dependency and is never bundled:** your page passes `load: () => import("three")`, so it is loaded only when the first view goes live. For how a package uses it, the API and the freeze tests, see [docs/renderer.md](../renderer.md). Demo: `renderer.html`.

```ts no-check
import { createSharedRenderer } from "@johnmorrisdotca/kazoku-ui/renderer";
const renderer = createSharedRenderer({ load: () => import("three") });
const view = renderer.view(host, item);   // item: { key, build({ three, assets, width, height }) => { scene, camera } }
host.addEventListener("focus", () => view.focus());
```

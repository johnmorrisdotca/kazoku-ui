# Shared 3D renderer

`@johnmorrisdotca/kazoku-ui/renderer` gives a page a single WebGL context. The focused view uses it, and every other view shows a still image. It is for pages with many 3D views, such as a wall of cards, a binder or a list of devices. three.js remains the page's own dependency; this module never imports it.

Why one context? A browser allows about 16 WebGL contexts and silently discards the oldest ones. With 40 live views, 24 are broken and the page makes 36,000 draws a second (measured with 40 cards in headless Chromium). Before this module, three packages each had their own solution, and between them they had three bugs: a draw loop that requested two frames for every frame it drew, GPU buffers that were never freed, and a canvas with no pixel limit (24 MP on a 5K screen at ratio 2).

## How a package uses it

three.js is an optional **peer dependency**: a page of still images ships no 3D code, because three.js is loaded only when the first view goes live. Your page, not this module, calls `import("three")`, so its bundler resolves its own copy and nothing is bundled twice:

```ts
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

A package that imports `/renderer` in its own element lists `@johnmorrisdotca/kazoku-ui` as a dependency and `three` as a `peerDependency` (marked optional in `peerDependenciesMeta` if the package works without 3D). A package that uses it only in its demo makes both devDependencies. State which you chose in the pull request.

`view.invalidate()` draws the view at the next frame. Nothing is drawn without it, so call it whenever something moves the view, for example from `<kazoku-view-controls>`:

```ts
controls.view = view.host;                                                      // attach the controls to the live host
controls.addEventListener("kazoku-viewchange", (e) => { view.scene.pose(e.detail); view.invalidate(); });
```

## What it does

| Feature | Behaviour |
|---|---|
| One renderer | `view.focus()` moves the single canvas into that view's host and builds its scene. The view that had it goes back to its still image. The promise resolves to `true` when the view is live, and `false` if another view took focus in the meantime or WebGL is unavailable. |
| Shared assets | Load everything a scene needs with `assets.acquire(key, make, dispose)`. It is created on the first request, shared by key, reference-counted and disposed `lingerMs` (1 s) after the last view releases it, so a shape that the next view needs right away is not rebuilt. `disposeDeep(model)` frees a loaded model's geometries, materials and textures. |
| Still images | `view.showStill()` renders the item once with the same renderer (one at a time, at `stillSize` pixels) into a PNG blob and shows it in an `<img>` that it creates in the host (or in the one you pass as `still`). Items with the same `key` share an image. Images are kept in a least-recently-used cache with a size limit (`stillBytes`, 32 MB decoded). An evicted image is rendered again the next time its view needs it. |
| On-demand drawing | One scheduler serves every view. A page at rest requests no animation frames and draws nothing. Only one frame is requested at a time, however many callers ask and even from inside a draw. Each frame has a budget: at most 2 draws, and no new draw after 10 ms. The focused view goes first. |
| At most 30 frames a second | A view is drawn at most `MAX_FPS` (30) times a second at any refresh rate (60 Hz draws every second frame, 120 Hz every fourth, 144 Hz about 28.8 a second). A view drawn less than 1000/30 ms ago (less 2 ms of timing slack) stays dirty and is skipped this frame, and the next frame is requested. The first frame after rest or a pause is never delayed. `dt` is the time since the view was last actually drawn. |
| Out of view | The renderer watches the live view's host (`IntersectionObserver`) and the tab's visibility. While the view is off screen or the tab is hidden, it requests no frames. After `releaseMs` (30 s) off screen, the context is released (`forceContextLoss`) to free GPU memory; the views keep their still images, and the context is created again when the view is visible. Likewise, `releaseMs` after `blur()` with no other view focused, the context is released, and it is created again at the next `focus()`. |
| Pixel budget | `pixelRatioFor(width, height, deviceRatio)`: at most 6 million pixels, 4096 per side and ratio 2. A 5K screen at ratio 2 is drawn at about 1.5 and scaled up with CSS instead of being drawn at 24 MP. All three limits are options. |
| Context loss | The renderer prevents the default for `webglcontextlost` (so the browser can restore the context), stops drawing, shows the still image and calls `onContext("lost")`. On `webglcontextrestored` it draws the view again and calls `onContext("restored")`. Calling `view.focus()` on a view whose context never came back creates a new one. Some browsers never restore the context (iOS Safari under memory pressure), which would leave the view black, so after `restoreMs` (3 s) the renderer creates a new context itself, rebuilds the focused view's scene and calls `onContext("restored")`. If no context can be created, it tries again after twice as long, up to three times, then calls `onContext("unavailable")`. |

## API

- `createSharedRenderer({ load, maxPixels, maxSide, maxRatio, stillSize, stillBytes, lingerMs, releaseMs, restoreMs, antialias, onContext, clock, document, assets, scheduler })`.
- `renderer.view(host, item, { still })` returns a view with `focus()`, `blur()`, `invalidate()`, `showStill()`, `capture()`, `dispose()`, `live`, `scene`, `host` and `item`.
  - `blur({ freeze: true })` keeps the frame on screen as the view's still image. The frame is drawn once more and read from the canvas in the same task, so no other image appears in between and the scene is not rebuilt.
  - `capture()` returns the view as a PNG, drawn on demand whether or not the view is visible. A live view is drawn once more on its canvas, even if the renderer has paused it because it is off screen. A view that is not live is drawn in a temporary scene. It resolves to `undefined` if WebGL is unavailable.
- `renderer.focused`, `renderer.stats` (`contexts`, `draws`, `snapshots`, `live`, `lost`, `canvas`, `frames`, `assets`, `stills`), `renderer.assets`, `renderer.stills`, `renderer.scheduler` and `renderer.dispose()`.
- An item is `{ key, build({ three, assets, width, height }) }`, where `build` returns `{ scene, camera, update?, resize?, dispose? }`. `update(dt, now)` returns true while something is moving, and the view is then drawn again at the next frame the 30 a second limit allows.
- These parts work on their own, without the DOM: `createScheduler`, `createAssetCache`, `createStillCache`, `pixelRatioFor` and `disposeDeep`.

The host needs a size set with CSS. If its position is static, it is given `position: relative`, and the canvas fills its padding box. Several live views visible at once are not supported, by design. A package that needs them renders to the one canvas and copies the result into a 2D canvas in each host.

## The freeze tests (`@johnmorrisdotca/kazoku-ui/testing`)

These are the assertions shared by the end-to-end tests of every 3D package. The kit does not depend on a test framework; it works with Playwright's `page`.

```js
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

This repository's own test is `e2e/renderer.demo.mjs`, on `demo/renderer.html` (thirty views on one renderer). It checks:

- over fifty focus changes, one context and at most one canvas in the page;
- at rest, no draws and no frame requests;
- over fifty more changes, no growth in GPU objects, the cache or the still images (and in Chromium the JS heap stays within 3 MB);
- the canvas stays within budget when the focused view fills a 5K screen at ratio 2;
- while off screen, no frames are requested, and the context is released after `releaseMs`;
- a lost context is restored;
- the still images stay within their size limit;
- while turning, only one frame request at a time and no more than 30 draws a second.

## The rule: no 3D release without a freeze test

Decided on 2026-11-02, after a test run caused a kernel panic in a Mac's graphics driver: every package and app with live 3D (WebGL) must have both of the following before a release.

1. **A freeze test** in the release process: `e2e/freeze.demo.*` and a `test:freeze` script. It runs the page in headless Chromium and fails if:
   - more than one animation frame is requested at a time;
   - anything is drawn while nothing moves or the view is off screen;
   - the number of live WebGL contexts or GPU objects (buffers, vertex arrays, textures, programs) grows over a series of changes (count live contexts, not contexts ever created, because releasing a context frees everything in it);
   - a canvas exceeds 6 million pixels or 4096 per side on a 5K screen at ratio 2.

   Examples to copy: `e2e/freeze.demo.ts` in uchusen-rockets and hako-devices, `e2e/freeze.demo.mjs` in senshu-jerseys, and `e2e/renderer.demo.mjs` here. The release workflow runs the test before publishing when the repo's `release.yml` passes `freeze-command: pnpm test:freeze` to `reusable-release.yml`.
2. **Software rendering in tests**, never the machine's graphics card. Every Chromium project in `playwright.config` has `launchOptions: { args: [...SOFTWARE_GL_ARGS] }` (exported by this kit; it renders WebGL in software and draws the page's own images on the CPU), and a test that draws for seconds ends with `drainGpu`. WebKit has no software rendering switch, so outside CI its projects use `testIgnore` for pages that use WebGL, and CI tests them. Run one browser at a time on a developer machine and close it when finished: a package takes the browser lock (`globalSetup: "@johnmorrisdotca/kazoku-ui/testing/global-setup"` in `playwright.config`, or `withBrowserLock` in a script that launches Chromium; see the guide `docs/guides/browser-lock.md`).

A package with no WebGL (CSS 3D transforms and SVG are not WebGL) needs neither.

## Not included

Each package decides which view is live (one focused card, or none when many are on screen) and defines each item's scene and the framing of its still image. Models (GLB) are loaded in the package's `build` and cached with `assets.acquire(key, () => loader.loadAsync(url), (p) => p.then(disposeDeep))`.

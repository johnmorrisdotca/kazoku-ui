# The drag rule: the surface follows the pointer

In every 3D or turnable view of the family (a globe, a garment, a rocket, a card, a device), **the surface under the pointer follows the pointer**:

- Drag right and the surface under the pointer moves right. Drag up and it moves up.
- The arrow keys do the same: Arrow Right moves the surface right and Arrow Up moves it up, as a drag up does (`key-tilt="wheel"` swaps only the Up and Down keys).
- Shift with Left or Right rolls the view, clockwise to the right.
- The wheel pans the view and never tilts it, and Shift with the wheel pans sideways.
- Ctrl, Command or Alt with the wheel zooms about the pointer.
- Space with a drag, or a middle-button drag, pans.
- A plain left drag still rotates. A Shift left drag rolls, and the surface above the middle moves with the pointer.
- Auto-turn follows the object's real motion: a globe turns west to east, so its surface moves left to right.
- On a globe, or any piece with a known on-screen radius, the point you touch **stays under the pointer**: a drag of 40 pixels moves the ground at the middle of the globe by 40 pixels. That is *exact grab*.

The shared controls' numbers (`yaw` goes up as the pointer goes right, `tilt` goes up as the pointer goes up) are the same in every package; the package decides what they mean in its scene. A package whose scene moves the other way when `yaw` goes up has the drawing's sign wrong, not the controls: change the drawing, never the key or the drag.

**Centre** brings back a view that has been dragged away (`element.centre()`, and the key Home): the object in the middle at Fit and the default angle.

## Exact grab

By default a drag turns the view by a fixed angle across its size: a half turn (180 degrees) across the width and 60 degrees down the height. On a round object that does not match the pointer: in a view 300 pixels wide the ground of a globe moves about 1.5 pixels for each pixel of drag sideways and half a pixel up and down, and in a wide view much less. Give the controls the object's radius and the angle comes from it instead:

```html
<kazoku-view-controls for="globe" grab-radius="120"></kazoku-view-controls>
<kazoku-view-controls for="globe" grab-radius="fit"></kazoku-view-controls>
```

- `grab-radius` is the on-screen radius of the globe, in CSS pixels, at Fit (zoom 1). `fit` takes half the smaller side of the view, for a globe that fills it.
- A drag of *d* pixels then turns the view by *d / radius* radians on both axes, the angle that carries a point at the middle of the face by *d* pixels. At a zoom of *z* the radius is *z* times larger, so the same pixels turn it less.
- Left out (the default), nothing changes: the fixed angle across the view, as before.
- In code: `createViewController({ grabRadius: 120 })` and `view.grabRadius = "fit"` (which you can change at any time), and the functions `dragTurn(..., grabRadius)` and `degreesPerPixel(radius)`.
- A finger still does not tilt (a vertical drag scrolls the page), and the tilt limit still applies.

The exact angle is exact at the middle of the face; near the edge of a sphere the surface moves less than the pointer (the sphere is turning away), which is how a real ball under a finger behaves.

The demo's `grab.html` draws a globe and turns it this way; `?grab=off` shows the fixed angle beside it.

## The shared browser check

`templates/e2e-ground.mjs` is a Playwright helper, copied unchanged into a package's `e2e/` folder as `ground.mjs` (with `e2e-ground.d.mts` as `ground.d.mts` where the tests are TypeScript). It moves a real pointer and real keys, takes a picture of the view before and after, and finds how far the ground moved by sliding the middle of the first picture over the second.

```js
import { checkExactGrab, checkFollowsTheHand } from "./ground.mjs";

test("the globe follows the hand", async ({ page }) => {
  await page.goto("/?look=thick&speed=0");
  await checkFollowsTheHand(page, { view: "#globe", controls: "kazoku-view-controls", autoTurn: "right" });
  await checkExactGrab(page, { view: "#globe", radius: 120 });
});
```

| Function | What it does |
|---|---|
| `checkFollowsTheHand(page, { view, picture, window, controls, min, settle, keys, autoTurn, distance })` | A drag right moves the ground right and not up or down, a drag up moves it up and not sideways, Arrow Right and Arrow Up agree, and with `autoTurn: "right"` (or `"left"`) Auto-turn moves the ground that way. The view is put back after each step. |
| `checkExactGrab(page, { view, picture, radius, tolerance, aim, span, window })` | A drag of a few pixels, started on the aim point (the middle of the picture), moves the ground there by as many pixels, sideways and up, within `tolerance` (0.2) of the drag. |
| `movedBy(page, view, act)`, `groundShift(page, before, after)`, `dragBy(page, target, dx, dy, at)` | The parts, for a check of your own: how far the ground moved while `act` ran; the best shift between two PNGs; a real drag from the middle of an element (or from `at`, shares of its width and height). |
| `partMovedBy(page, part, act, { ready, timeout })` | How far a named part of the page moved on the screen while `act` ran: the middle of its box, `{ x, y }` in CSS pixels, once it has stopped moving. For a view that turns about its own middle (see below). |
| `settledPicture(page, view, { before, ready, settle, timeout })`, `windowAround(aim, span)`, `frames(page, count)` | A picture of the view once it has stopped changing; the patch of a picture around a point; a wait for the page's frames. |
| `bestShift(before, after, w, h, reach)` | The finder itself, on grey values; it runs in Node and has its own unit test. |

`view` is the bound element and `picture` is the element that is photographed (the view unless you name another): when the view is much wider than the globe, name the globe's own canvas so that the middle of the picture is ground. `window` is the part of the picture that is followed, `[left, right, top, bottom]` as shares (the middle 40% by default): for a thin object such as a rocket, give the part that holds it. Use a picture with texture in the middle: a plain colour has no ground to follow, and the check says it could not find one. The pictures are taken at CSS pixel scale, so a screen with a pixel ratio of 2 gives the same numbers.

### When the picture is taken

The second picture is taken when the view has **stopped changing**, not after a fixed time. After each act the helper waits two frames of the page, takes a picture, and takes another after two more frames; when two in a row are the same, and the first of them differs from the one before the act (a view that has not drawn the change yet looks like the one before), that is the picture. It gives up at `timeout` (5000 ms) and uses the last one, so a view that never moves fails with "moved 0,0" instead of hanging. A view that cannot rest (Auto-turn left running, a clock that ticks) never settles: stop it first. The view is put back after each step the same way, so the next picture starts from rest. Before 0.23 the helper waited a fixed 600 ms, and a view whose frame took longer (software drawing on a busy machine) was photographed half drawn.

Two options for a package that needs them, on both checks: `ready`, a function returning a promise that the package gives (for example, wait for its own frame counter or a `kazoku-viewchange` it has drawn), awaited before each picture; and `settle`, now a least wait in milliseconds before looking (none by default, where it was 600 ms).

### Which views the picture check fits

The picture check follows the ground at the middle of the picture, so it fits a view whose ground moves there during a drag: a globe, a flat map, a WebGL canvas with texture in the middle. It does not fit a view that turns about its own middle, such as a turntable or a floor drawn with a CSS `matrix3d`: the ground at the middle does not travel, and the finder answers 0,0 or noise whatever `window` is given. Check such a view by a part that is not on the axis: name an element that stays at a fixed place on the object (a marker, the nearest corner) and read where it went.

```js
import { dragBy, partMovedBy } from "./ground.mjs";

const moved = await partMovedBy(page, page.locator("#nearest-corner"), () => dragBy(page, page.locator("#stadium"), 60, 0));
expect(moved.x).toBeGreaterThan(8); // a drag right takes the part right
expect(Math.abs(moved.y)).toBeLessThan(4);
```

### Aim

`checkExactGrab` follows a small patch of the picture and starts its drag on it. `aim` is the point, as shares of the picture's width and height (`[0.5, 0.5]`, the middle, by default; the middle of the globe when the globe sits elsewhere in its picture) and `span` the width and height of the patch as a share of the picture (0.2; it was a fixed 0.4 before 0.23, which averages the ground's move over a wide patch). `window: [left, right, top, bottom]` names the patch outright. Exact grab is about the point under the pointer, so a narrow patch measures that point and not its neighbours; away from the middle of a sphere the ground moves a little less than the pointer, so aim near the middle.

```js
await checkExactGrab(page, { view: "#scene", picture: "#globe", radius: 120, aim: [0.5, 0.5], span: 0.1 });
```

The finder (`bestShift`) tries the nearest shifts first and drops a shift as soon as it cannot beat the best so far, which gives the same answer as trying every shift, several times faster.

Hold the scene still before the first picture (stop Auto-turn, fix the clock), and draw in software (`SOFTWARE_GL_ARGS`) when the view is WebGL.

Run it in every package with a turnable view. A package that fails files a ticket on its board saying which of the checks fails, and fixes the sign in its drawing, never in the controls.

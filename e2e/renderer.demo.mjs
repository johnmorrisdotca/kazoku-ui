import { expect, test } from "@playwright/test";
import { expectAtMost30, readStamps, stampDraws, untilDrawn } from "./draw-stamps.mjs";
import { canvasSize, COUNT_SCRIPT, drainGpu, gpuObjects, readCounts, withinPixelBudget } from "../dist/testing/index.js";

// The shared 3D renderer on demo/renderer.html: thirty views, one WebGL context. The budgets every 3D package asserts: contexts = 1, draws and frames at rest = 0,
// the GPU objects flat over a run of changes, and the canvas within budget at 5K.
// Software drawing on a hosted runner makes a still, or a frame, slow: a test here is given room for it, and waits on the renderer's counts, not on a clock.
test.describe.configure({ timeout: 90_000 });
const demo = (page) => page.evaluate(() => window.kazokuDemo.renderer.stats);
const live = (page, i) => page.evaluate((n) => window.kazokuDemo.views[n].live, i);
const switchTo = async (page, i) => {
  await page.evaluate((n) => window.kazokuDemo.focusView(window.kazokuDemo.views[n]), i);
  await expect.poll(() => live(page, i)).toBe(true);
};
const canvases = (page) => page.evaluate(() => document.querySelectorAll(".host canvas").length);
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.addInitScript(COUNT_SCRIPT);
  await page.goto(`/renderer.html${query}`);
  // A probe context is not the page's: it is let go at once and not counted.
  const gl = await page.evaluate(() => {
    const c = window.__kazokuCount.contexts;
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    window.__kazokuCount.contexts = c;
    return Boolean(context);
  });
  test.skip(!gl, "this browser has no WebGL here");
  await expect.poll(() => live(page, 0)).toBe(true);
  return errors;
};
/** Wait until the stills for the views in sight are made (no new one for a moment). */
const quiet = async (page) => {
  let last = -1;
  for (let i = 0; i < 40; i += 1) {
    const now = (await demo(page)).snapshots;
    if (now === last && now > 0) return;
    last = now;
    await page.waitForTimeout(400);
  }
};
/** The page's own JS heap in bytes after a collection (Chromium only). */
const heap = async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("HeapProfiler.collectGarbage");
  const { metrics } = await cdp.send("Performance.getMetrics");
  await cdp.detach();
  return metrics.find((m) => m.name === "JSHeapUsedSize").value;
};

test("thirty views and fifty changes of focus make one WebGL context and keep one canvas", async ({ page }) => {
  const errors = await ready(page);
  for (let step = 0; step < 50; step += 1) {
    await switchTo(page, (step * 7) % 30);
    expect(await canvases(page)).toBeLessThanOrEqual(1);
  }
  const counts = await readCounts(page);
  expect(counts.contexts).toBe(1);
  expect((await demo(page)).contexts).toBe(1);
  expect(await page.evaluate(() => document.querySelectorAll("canvas").length)).toBe(1);
  expect(errors).toEqual([]);
});

test("the views that are not live show a still, and a view that is live hides its own", async ({ page }) => {
  await ready(page);
  await quiet(page);
  const shown = await page.evaluate(() => [...document.querySelectorAll(".host")].map((h) => { const img = h.querySelector("img.kazoku-still"); const r = h.getBoundingClientRect(); return { inSight: r.top >= 0 && r.bottom <= window.innerHeight, live: Boolean(h.querySelector("canvas")), src: img?.getAttribute("src")?.startsWith("blob:") === true, visible: img ? getComputedStyle(img).visibility !== "hidden" : false }; }));
  expect(shown[0]).toEqual({ inSight: true, live: true, src: true, visible: false });
  const others = shown.slice(1).filter((h) => h.inSight);
  expect(others.length).toBeGreaterThan(1);
  expect(others.every((h) => !h.live && h.src && h.visible)).toBe(true);
});

test("at rest nothing is drawn and no frame is asked for", async ({ page }) => {
  await ready(page);
  await switchTo(page, 4);
  await quiet(page);
  await page.waitForTimeout(600);
  const before = { counts: await readCounts(page), stats: await demo(page) };
  await page.waitForTimeout(1500);
  const after = { counts: await readCounts(page), stats: await demo(page) };
  expect(after.counts.draws - before.counts.draws).toBe(0);
  expect(after.counts.rafRequests - before.counts.rafRequests).toBe(0);
  expect(after.stats.draws - before.stats.draws).toBe(0);
  expect(after.stats.frames.requests - before.stats.frames.requests).toBe(0);
});

test("turning draws once a frame, asks for one frame at a time, and stops when the turn does", async ({ page }) => {
  await ready(page);
  // The stills of the views in sight are drawn on the same context: let them finish, or their draws are counted as the turn's.
  await quiet(page);
  const start = await demo(page);
  await page.evaluate(() => window.kazokuDemo.controls.play());
  // A slow software frame holds the turn back: wait until it is drawing, not for a fixed time.
  await expect.poll(async () => (await demo(page)).draws - start.draws, { timeout: 15_000 }).toBeGreaterThan(5);
  const running = await demo(page);
  expect(running.frames.draws).toBeLessThanOrEqual(running.frames.frames);
  expect(running.frames.requests - running.frames.frames).toBeLessThanOrEqual(1);
  await page.evaluate(() => window.kazokuDemo.controls.pause());
  // The frame already asked for is the last: wait for it, then nothing more may be drawn or asked for.
  await expect.poll(async () => { const { frames } = await demo(page); return frames.requests - frames.frames; }).toBe(0);
  const paused = await readCounts(page);
  await page.waitForTimeout(1000);
  const later = await readCounts(page);
  expect(later.draws - paused.draws).toBe(0);
  expect(later.rafRequests - paused.rafRequests).toBe(0);
  // Seconds of software drawing leave the GPU behind the page: this test pays for it, not the next one.
  await drainGpu(page);
});

test("a turning view is drawn at most 30 times a second, whatever the screen's rate", async ({ page }) => {
  await ready(page);
  await quiet(page);
  // The page records the timestamp of every frame and every draw; the rule is asserted on those, not on a wait in this process.
  await stampDraws(page);
  await page.evaluate(() => window.kazokuDemo.controls.play());
  // A slow software frame holds the turn back: wait for two seconds' worth of draws, however long they take.
  await untilDrawn(page, 61);
  await page.evaluate(() => window.kazokuDemo.controls.pause());
  expectAtMost30(await readStamps(page));
  // Seconds of drawing leave the software GPU behind the page; pay for it here, not in the next test's clock.
  await drainGpu(page);
});

test("memory is steady over fifty changes of focus: the GPU objects, the cache and the heap are flat", async ({ page, browserName }) => {
  await ready(page, "?linger=150");
  // Warm up: every view live once, so every still and shared asset exists.
  for (let i = 0; i < 30; i += 1) await switchTo(page, i);
  await switchTo(page, 0);
  await quiet(page);
  await page.waitForTimeout(700);
  const a = { counts: await readCounts(page), stats: await demo(page), heap: browserName === "chromium" ? await heap(page) : 0 };
  for (let step = 0; step < 50; step += 1) await switchTo(page, (step * 11 + 3) % 30);
  await switchTo(page, 0);
  await quiet(page);
  await page.waitForTimeout(700);
  const b = { counts: await readCounts(page), stats: await demo(page), heap: browserName === "chromium" ? await heap(page) : 0 };
  expect(b.counts.contexts).toBe(1);
  expect(gpuObjects(b.counts)).toBe(gpuObjects(a.counts));
  expect(b.stats.assets.entries).toBe(a.stats.assets.entries);
  expect(b.stats.stills.count).toBe(a.stats.stills.count);
  expect(b.stats.stills.bytes).toBe(a.stats.stills.bytes);
  if (browserName === "chromium") expect(b.heap - a.heap).toBeLessThan(3 * 1024 * 1024);
  // Eighty changes of focus drew a great deal in software: settle the GPU before the next test's clock starts.
  await drainGpu(page);
});

test("a second view of the same shape takes the shared geometry from the cache", async ({ page }) => {
  await ready(page);
  await quiet(page);
  await switchTo(page, 0);
  const before = (await demo(page)).assets;
  // View 3 is a cube of another colour: its geometry is the cube's, still held, and at most its material is new.
  await switchTo(page, 3);
  const after = (await demo(page)).assets;
  expect(after.hits - before.hits).toBeGreaterThanOrEqual(1);
  expect(after.misses - before.misses).toBeLessThanOrEqual(1);
});

test("the canvas stays within budget when the view fills a 5K screen at pixel ratio 2", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 5120, height: 2880 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await ready(page);
  await page.locator('[data-testid="fill"]').click();
  await expect.poll(async () => (await demo(page)).canvas.pixels).toBeGreaterThan(3_000_000);
  const size = await canvasSize(page);
  expect(size.count).toBe(1);
  expect(withinPixelBudget(size)).toBe(true);
  const css = await page.evaluate(() => { const r = document.querySelector(".host canvas").getBoundingClientRect(); return { w: r.width, h: r.height }; });
  expect(css).toEqual({ w: 5120, h: 2880 });
  await context.close();
});

test("a canvas at a desk's size is drawn at the device's ratio, up to 2", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 3 });
  const page = await context.newPage();
  await ready(page);
  const host = await page.evaluate(() => { const h = document.querySelector(".host canvas").parentElement; return { w: h.clientWidth, h: h.clientHeight }; });
  const stats = await demo(page);
  expect(stats.canvas).toMatchObject({ width: host.w * 2, height: host.h * 2 });
  await context.close();
});

test("a lost context shows the still, a restored one draws again, and it is still one context", async ({ page }) => {
  await ready(page, "?restore=60000");
  const count = (await readCounts(page)).contexts;
  // A lost context gives no extensions, so the page keeps the one it asked for before.
  await page.evaluate(() => { window.__lose = document.querySelector(".host canvas").getContext("webgl2").getExtension("WEBGL_lose_context"); window.__lose.loseContext(); });
  await expect.poll(async () => (await demo(page)).lost).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="host-0"] img')).visibility)).toBe("visible");
  // onContext is told of both: "lost" now, and (KAZOKU-UI-15) "restored" once the context comes back.
  expect(await page.evaluate(() => window.kazokuDemo.contextEvents)).toEqual(["lost"]);
  await page.evaluate(() => window.__lose.restoreContext());
  await expect.poll(async () => (await demo(page)).lost).toBe(false);
  expect(await page.evaluate(() => window.kazokuDemo.contextEvents)).toEqual(["lost", "restored"]);
  const before = (await demo(page)).draws;
  await page.evaluate(() => window.kazokuDemo.renderer.focused.invalidate());
  await expect.poll(async () => (await demo(page)).draws).toBeGreaterThan(before);
  expect((await readCounts(page)).contexts).toBe(count);
  await drainGpu(page);
});

test("a context the browser never gives back is made again, and the view draws on a new canvas", async ({ page }) => {
  await ready(page, "?restore=400");
  const count = (await readCounts(page)).contexts;
  await page.evaluate(() => {
    window.__first = document.querySelector(".host canvas");
    window.__first.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext();
  });
  // No restoreContext: after restoreMs the renderer makes a new context and the focused view is live on it. The state "lost" lasts only restoreMs, and WebKit tells of a loss
  // a few hundred ms late, so a poll can miss it; the page's own list of events keeps it.
  await expect.poll(() => page.evaluate(() => window.kazokuDemo.contextEvents)).toEqual(["lost", "restored"]);
  expect((await demo(page)).lost).toBe(false);
  await expect.poll(() => live(page, 0)).toBe(true);
  expect(await page.evaluate(() => { const c = document.querySelector(".host canvas"); return c !== null && c !== window.__first && !c.getContext("webgl2").isContextLost() && c.style.visibility !== "hidden"; })).toBe(true);
  expect((await readCounts(page)).contexts).toBe(count + 1);
  expect(await canvases(page)).toBe(1);
  const before = (await demo(page)).draws;
  await page.evaluate(() => window.kazokuDemo.renderer.focused.invalidate());
  await expect.poll(async () => (await demo(page)).draws).toBeGreaterThan(before);
  await drainGpu(page);
});

test("a lost context that cannot be made again is tried three times and then the page is told it is unavailable", async ({ page }) => {
  await ready(page, "?restore=100");
  await page.evaluate(() => {
    const first = document.querySelector(".host canvas");
    const make = window.HTMLCanvasElement.prototype.getContext;
    window.__tries = 0;
    window.HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (this !== first && /webgl/.test(type)) { window.__tries += 1; return null; }
      return make.call(this, type, ...rest);
    };
    first.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext();
  });
  await expect.poll(() => page.evaluate(() => window.kazokuDemo.contextEvents)).toEqual(["lost", "unavailable"]);
  expect(await page.evaluate(() => window.__tries), "three tries, each a getContext call").toBeGreaterThanOrEqual(3);
  expect(await live(page, 0)).toBe(false);
});

test("blur with freeze keeps the live frame as the view's picture in the same task, with no new scene, and a focus takes it away again", async ({ page }) => {
  await ready(page);
  await quiet(page);
  await page.evaluate(() => window.kazokuDemo.controls.play());
  await page.waitForTimeout(400);
  const stillsBefore = (await demo(page)).stills.count;
  const frozen = await page.evaluate(() => {
    const { renderer, views } = window.kazokuDemo;
    const before = renderer.stats;
    const img = views[0].host.querySelector("img.kazoku-still");
    views[0].blur({ freeze: true });
    const after = renderer.stats;
    return { src: img.getAttribute("src").slice(0, 22), bytes: img.getAttribute("src").length, shown: img.style.visibility, snapshots: after.snapshots - before.snapshots, stills: after.stills.count - before.stills.count, live: views[0].live };
  });
  expect(frozen.src, "the picture is the canvas's own frame, there at once").toBe("data:image/png;base64,");
  expect(frozen.bytes, "and it has the drawing in it, not a blank frame").toBeGreaterThan(1500);
  expect(frozen.shown).toBe("");
  expect(frozen.live).toBe(false);
  expect(frozen.snapshots, "no still was shot from a new scene").toBe(0);
  expect(frozen.stills).toBe(1);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.kazokuDemo.views[0].host.querySelector("img.kazoku-still").getAttribute("src").slice(0, 5)), "nothing replaced it").toBe("data:");
  await page.evaluate(() => window.kazokuDemo.views[0].focus());
  await expect.poll(() => live(page, 0)).toBe(true);
  expect((await demo(page)).stills.count, "the frozen picture is let go when the view is live again").toBe(stillsBefore);
});

test("a capture draws the view on demand, scrolled out of sight or not live, and leaves the renderer as it was", async ({ page }) => {
  await ready(page);
  await quiet(page);
  await page.evaluate(() => window.scrollTo(0, 3500));
  await page.waitForTimeout(300);
  await quiet(page);
  const before = await demo(page);
  const picture = (index) => page.evaluate(async (n) => {
    const { views } = window.kazokuDemo;
    const blob = await views[n].capture();
    if (blob === undefined) return undefined;
    const head = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
    return { type: blob.type, size: blob.size, png: [...head].join(",") };
  }, index);
  const png = "137,80,78,71,13,10,26,10";
  const liveOne = await picture(0);
  expect(liveOne?.png, "a live view, out of sight, is a PNG").toBe(png);
  expect(liveOne?.size, "with its drawing in it, not a blank frame").toBeGreaterThan(1500);
  const after = await demo(page);
  expect(after.contexts, "no second context").toBe(before.contexts);
  expect(after.snapshots, "a live view is read from its own canvas, no scene is built").toBe(before.snapshots);
  const other = await picture(5);
  expect(other?.png, "a view that is not live is a PNG too").toBe(png);
  expect(other?.size).toBeGreaterThan(1500);
  expect((await demo(page)).contexts).toBe(before.contexts);
  expect(await live(page, 0), "the view that was live still is").toBe(true);
});

test("after blur with no view live the context is let go after a while, a focus in time keeps it, and a later focus makes it again", async ({ page }) => {
  await ready(page, "?release=700");
  await quiet(page);
  expect(await live(page, 0)).toBe(true);
  expect((await demo(page)).contexts).toBe(1);
  await page.evaluate(() => window.kazokuDemo.views[0].blur());
  await page.waitForTimeout(300);
  await page.evaluate(() => window.kazokuDemo.views[0].focus());
  await expect.poll(() => live(page, 0)).toBe(true);
  await page.waitForTimeout(900);
  expect(await live(page, 0), "a focus within the time keeps the view live").toBe(true);
  expect((await demo(page)).contexts, "and the same context").toBe(1);
  await page.evaluate(() => window.kazokuDemo.views[0].blur());
  expect(await live(page, 0)).toBe(false);
  expect((await demo(page)).canvas.pixels, "the context is still held at once").toBeGreaterThan(0);
  await expect.poll(async () => (await demo(page)).canvas.pixels, "and let go after the time").toBe(0);
  await page.evaluate(() => window.kazokuDemo.views[0].focus());
  await expect.poll(() => live(page, 0)).toBe(true);
  expect((await demo(page)).contexts).toBe(2);
});

test("out of sight no frame is asked for, and after a while the context is let go; back in sight it is made again", async ({ page }) => {
  await ready(page, "?release=700");
  await quiet(page);
  await page.evaluate(() => { document.body.style.paddingBottom = "4000px"; window.kazokuDemo.controls.play(); });
  await page.waitForTimeout(400);
  expect((await demo(page)).draws).toBeGreaterThan(3);
  await page.evaluate(() => window.scrollTo(0, 3500));
  await page.waitForTimeout(300);
  const away = await readCounts(page);
  const drawn = (await demo(page)).draws;
  await page.waitForTimeout(400);
  expect((await readCounts(page)).rafRequests).toBe(away.rafRequests);
  expect((await demo(page)).draws).toBe(drawn);
  await expect.poll(async () => (await demo(page)).live).toBe(false);
  expect(await page.evaluate(() => document.querySelectorAll("canvas").length)).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => live(page, 0)).toBe(true);
  expect((await demo(page)).contexts).toBe(2);
  expect(await page.evaluate(() => document.querySelectorAll("canvas").length)).toBe(1);
  await drainGpu(page);
});

// What a still costs is not what the encoder makes of it: `bytes` is its decoded size, width x height x 4, so it is the same in every browser. What can differ is
// how long thirty-odd pictures take one at a time on a hosted runner drawing in software. So the test starts them all, waits on the renderer's own count of pictures
// made (with a limit of its own, and the count in the message if it is hit), and gives the whole test room for that wait.
const STILL_SIDE = 320;
const STILL_BUDGET = 1_500_000;
test("the stills stay within their byte budget, and a view whose still was let go makes it again", async ({ page }) => {
  test.setTimeout(150_000);
  await ready(page, `?stills=${STILL_BUDGET}`);
  const wanted = await page.evaluate(() => {
    window.kazokuDemoShots = Promise.allSettled(window.kazokuDemo.views.map((view) => view.showStill()));
    return window.kazokuDemo.views.length;
  });
  await expect.poll(async () => (await demo(page)).snapshots, { timeout: 100_000, message: "pictures made so far" }).toBeGreaterThanOrEqual(wanted);
  await page.evaluate(() => window.kazokuDemoShots);
  const made = await page.evaluate(() => {
    const renderer = window.kazokuDemo.renderer;
    const kept = renderer.stills.keys().map((key) => renderer.stills.get(key)).map(({ width, height, bytes }) => ({ width, height, bytes }));
    return { stats: renderer.stats, kept };
  });
  // The list stays within its budget, and what it counts is the pictures' own size: none is bigger than the side asked for, and each costs width x height x 4.
  expect(made.stats.stills.bytes).toBeLessThanOrEqual(STILL_BUDGET);
  expect(made.kept.length).toBe(made.stats.stills.count);
  expect(made.kept.length).toBeGreaterThanOrEqual(2);
  expect(made.kept.length).toBeLessThan(10);
  for (const still of made.kept) {
    expect(Math.max(still.width, still.height)).toBeLessThanOrEqual(STILL_SIDE);
    expect(still.bytes).toBe(still.width * still.height * 4);
  }
  expect(made.kept.reduce((sum, still) => sum + still.bytes, 0)).toBe(made.stats.stills.bytes);
  expect(made.stats.snapshots).toBeGreaterThanOrEqual(wanted);
  const again = await page.evaluate(async () => {
    const view = window.kazokuDemo.views[1];
    const had = window.kazokuDemo.renderer.stills.get(view.item.key) !== undefined;
    await view.showStill();
    return { had, src: view.host.querySelector("img").getAttribute("src")?.startsWith("blob:") === true };
  });
  expect(again.src).toBe(true);
  expect(again.had).toBe(false);
});

test("evicting a shared still restores the page's poster and leaves a newer picture alone", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { renderer, views } = window.kazokuDemo;
    const item = { ...views[0].item, key: "shared-poster" };
    const poster = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
    const images = [new Image(), new Image(), new Image()];
    const supplied = [];
    for (const img of images) {
      img.src = poster;
      const view = renderer.view(document.createElement("div"), item, { still: img });
      supplied.push(view);
      await view.showStill();
    }
    const own = renderer.view(document.createElement("div"), item);
    const still = await own.showStill();
    const generated = own.host.querySelector("img");
    const shared = [...images, generated].every((img) => img.getAttribute("src") === still.url);
    images[1].src = `${poster}#new`;
    const focused = await supplied[2].focus();
    renderer.stills.delete(item.key);
    supplied[2].host.querySelector("canvas").dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    return {
      shared,
      restored: images[0].getAttribute("src") === poster,
      changed: images[1].getAttribute("src") === `${poster}#new`,
      cleared: !generated.hasAttribute("src"),
      fallback: focused && renderer.stats.lost && images[2].style.visibility === "" && images[2].getAttribute("src") === poster,
    };
  });
  expect(result).toEqual({ shared: true, restored: true, changed: true, cleared: true, fallback: true });
});

test("refocusing one view keeps another view's identical frozen frame", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { renderer, views } = window.kazokuDemo;
    const item = { ...views[0].item, key: "same-frame" };
    const first = renderer.view(document.createElement("div"), item);
    const second = renderer.view(document.createElement("div"), item);
    await first.focus();
    first.blur({ freeze: true });
    const frozen = await first.showStill();
    const frame = frozen.url;
    const firstImg = first.host.querySelector("img");
    const img = second.host.querySelector("img");
    renderer.stills.set(item.key, frozen);
    await second.showStill();
    await second.focus();
    // Keep the bytes identical across browsers and across the change of cache key.
    second.host.querySelector("canvas").toDataURL = () => frame;
    second.blur({ freeze: true });
    renderer.stills.delete(item.key);
    const keptAfterDelete = firstImg.getAttribute("src") === frame && img.getAttribute("src") === frame;
    await first.focus();
    return {
      frozen: frame.startsWith("data:image/png"),
      keptAfterDelete,
      firstCleared: first.live && !firstImg.hasAttribute("src"),
      secondKept: img.getAttribute("src") === frame,
    };
  });
  expect(result).toEqual({ frozen: true, keptAfterDelete: true, firstCleared: true, secondKept: true });
});

test("a click on a view takes the renderer, and the view controls then move that view", async ({ page }) => {
  await ready(page);
  await quiet(page);
  await page.locator('[data-testid="host-9"]').scrollIntoViewIfNeeded();
  await page.locator('[data-testid="host-9"]').click();
  await expect.poll(() => live(page, 9)).toBe(true);
  await page.waitForTimeout(500);
  expect(await live(page, 0)).toBe(false);
  expect(await page.evaluate(() => window.kazokuDemo.controls.view === document.querySelector('[data-testid="host-9"]'))).toBe(true);
  const before = (await demo(page)).draws;
  await page.evaluate(() => window.kazokuDemo.controls.set({ yaw: 40 }));
  await expect.poll(async () => (await demo(page)).draws).toBeGreaterThan(before);
  const settled = (await demo(page)).draws;
  await page.waitForTimeout(500);
  expect((await demo(page)).draws).toBe(settled);
  await drainGpu(page);
});

test("three.js is not fetched until a view first goes live, and then only once", async ({ page }) => {
  const asked = [];
  page.on("request", (request) => /three\.(module|core)\.js/.test(request.url()) && asked.push(request.url()));
  await page.goto("/renderer-lazy.html");
  await expect(page.locator('[data-testid="go"]')).toBeVisible();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await page.locator('[data-testid="go"]').click();
  await expect.poll(() => page.evaluate(() => window.kazokuDemo.view.live)).toBe(true);
  expect(asked.some((url) => url.includes("three.module.js"))).toBe(true);
  const once = new Set(asked).size;
  expect(asked.length).toBe(once);
});

test("a view focused out of sight draws nothing until it is scrolled into view", async ({ page }) => {
  await ready(page);
  await quiet(page);
  const before = { stats: (await demo(page)).draws, gl: (await readCounts(page)).draws };
  await page.evaluate(() => {
    const host = document.querySelector('[data-testid="host-20"]');
    host.style.marginTop = "4000px";
    window.scrollTo(0, 0);
  });
  await page.evaluate(() => window.kazokuDemo.focusView(window.kazokuDemo.views[20]));
  await page.evaluate(() => new Promise((done) => window.requestAnimationFrame(() => window.requestAnimationFrame(done))));
  expect({ stats: (await demo(page)).draws, gl: (await readCounts(page)).draws }).toEqual(before);
  await page.locator('[data-testid="host-20"]').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await demo(page)).draws, { timeout: 30_000 }).toBeGreaterThan(before.stats);
  await expect.poll(() => live(page, 20)).toBe(true);
});

test("a host's data-still-size makes its still that many pixels on the long side, and asking again at another size makes another picture", async ({ page }) => {
  test.setTimeout(150_000);
  await ready(page);
  const made = await page.evaluate(async () => {
    const renderer = window.kazokuDemo.renderer;
    const view = window.kazokuDemo.views[3];
    const side = (still) => Math.max(still.width, still.height);
    const key = (suffix) => (suffix === "" ? view.item.key : `${view.item.key}${suffix}`);
    view.host.setAttribute("data-still-size", "640");
    const big = await view.showStill();
    view.host.setAttribute("data-still-size", "800");
    const bigger = await view.showStill();
    view.host.removeAttribute("data-still-size");
    const small = await view.showStill();
    return { big: side(big), bigger: side(bigger), small: side(small), keys: [renderer.stills.get(key("@640")) !== undefined, renderer.stills.get(key("@800")) !== undefined, renderer.stills.get(key("")) !== undefined] };
  });
  expect(made.big).toBe(640);
  expect(made.bigger).toBe(800);
  expect(made.small).toBe(STILL_SIDE);
  expect(made.keys).toEqual([true, true, true]);
});

test("a host inside a shadow root takes data-still-size from the element round it, as a custom element's stage does", async ({ page }) => {
  test.setTimeout(150_000);
  await ready(page);
  const made = await page.evaluate(async () => {
    const renderer = window.kazokuDemo.renderer;
    const item = window.kazokuDemo.views[4].item;
    const outer = document.createElement("div");
    outer.style.cssText = "position:fixed;left:0;top:0;width:200px;height:150px";
    const stage = document.createElement("div");
    stage.style.cssText = "position:relative;width:200px;height:150px";
    outer.attachShadow({ mode: "open" }).append(stage);
    document.body.append(outer);
    const view = renderer.view(stage, item);
    outer.setAttribute("data-still-size", "512");
    const still = await view.showStill();
    const kept = renderer.stills.get(`${item.key}@512`) !== undefined;
    view.dispose();
    outer.remove();
    return { side: Math.max(still.width, still.height), kept };
  });
  expect(made.side).toBe(512);
  expect(made.kept).toBe(true);
});

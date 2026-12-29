import assert from "node:assert/strict";
import { test } from "vitest";

import { type Clock, createViewController, type ViewState } from "../src/view-controls/controller.ts";
import { WORDS, languageOf, wordsFor } from "../src/view-controls/words.ts";

/** A clock the test turns by hand. */
function fakeClock() {
  let callback: ((now: number) => void) | undefined;
  let now = 0;
  const clock: Clock = { request: (cb) => { callback = cb; return 1; }, cancel: () => { callback = undefined; } };
  return { clock, step: (ms: number) => { now += ms; const run = callback; callback = undefined; run?.(now); }, pending: () => callback !== undefined };
}

const make = (extra: Parameters<typeof createViewController>[0] = {}) => {
  const clock = fakeClock();
  const seen: { state: ViewState; final: boolean; reason: string }[] = [];
  const view = createViewController({ clock: clock.clock, size: () => ({ width: 400, height: 300 }), onChange: (state, info) => seen.push({ state, ...info }), ...extra });
  return { view, clock, seen };
};

test("it turns by itself at its speed, and a hundred milliseconds is the most one frame advances", () => {
  const { view, clock } = make({ speed: 30 });
  view.play();
  clock.step(1000);
  clock.step(1000);
  assert.equal(view.state.yaw, 3);
  clock.step(5000);
  assert.equal(view.state.yaw, 6);
  view.pause();
  assert.equal(clock.pending(), false);
});

test("a control never stops or resets the turn", () => {
  const { view, clock } = make();
  view.play();
  clock.step(16);
  clock.step(1000);
  const turning = (): boolean => view.state.turning;
  const yawBefore = view.state.yaw;
  view.set({ tilt: 10 });
  view.set({ yaw: 50 }, false, "slider");
  view.zoomBy(1.4);
  view.zoomAt(2);
  view.panBy(1, 0);
  view.fit();
  assert.equal(turning(), true);
  assert.equal(view.state.yaw, 50);
  clock.step(1000);
  assert.ok(view.state.yaw > 50, "the turn carries on from where the slider left it");
  assert.notEqual(yawBefore, view.state.yaw);
  view.front();
  assert.deepEqual([view.state.yaw, view.state.tilt, turning()], [0, 0, true]);
  clock.step(1000);
  assert.ok(view.state.yaw > 0);
});

test("a held turn waits and carries on from where the hand left it", () => {
  const { view, clock } = make({ speed: 30 });
  view.play();
  clock.step(16);
  view.holdTurn();
  clock.step(1000);
  clock.step(1000);
  assert.equal(view.state.yaw, 0);
  view.set({ yaw: 90 }, false, "slider");
  view.releaseTurn();
  clock.step(100);
  clock.step(100);
  assert.equal(view.state.yaw, 93);
});

test("zoom about the pointer keeps the point; the buttons zoom about the middle", () => {
  const { view } = make();
  view.zoomAt(2);
  assert.deepEqual([view.state.zoom, view.state.panX, view.state.panY], [2, 0, 0]);
  view.fit();
  // With no view bound the middle is 0, 0 and `at` is read from it too.
  view.zoomAt(2, { x: 100, y: 0 });
  assert.equal(view.state.panX, -100);
  assert.equal(view.state.zoom, 2);
});

test("the pan pad moves a quarter of the view and is held inside the zoom's room", () => {
  const { view } = make();
  view.zoomAt(2);
  view.panBy(1, 0);
  assert.equal(view.state.panX, 100);
  view.panBy(1, 0);
  view.panBy(1, 0);
  assert.equal(view.state.panX, 200, "held: at 2x the picture may move half the width");
  view.panBy(0, -1);
  assert.equal(view.state.panY, -75);
  view.fit();
  assert.deepEqual([view.state.zoom, view.state.panX, view.state.panY], [1, 0, 0]);
});

test("front sets the angle and tilt to zero and the limits hold", () => {
  const { view } = make({ limits: { zoomMin: 1, zoomMax: 5 } });
  view.set({ yaw: 200, tilt: 99, zoom: 99 });
  assert.deepEqual([view.state.yaw, view.state.tilt, view.state.zoom], [-160, 30, 5]);
  view.front();
  assert.deepEqual([view.state.yaw, view.state.tilt, view.state.zoom], [0, 0, 5]);
});

test("a flat view cannot turn", () => {
  const { view, clock } = make({ turnable: false });
  view.set({ yaw: 40, tilt: 10 });
  assert.deepEqual([view.state.yaw, view.state.tilt], [0, 0]);
  view.play();
  assert.equal(view.state.turning, false);
  assert.equal(clock.pending(), false);
});

test("every change reports the whole state, and a frame of the automatic turn is not final", () => {
  const { view, clock, seen } = make();
  view.play();
  clock.step(16);
  clock.step(500);
  view.zoomBy(2);
  const auto = seen.find((s) => s.reason === "auto");
  assert.equal(auto?.final, false);
  const last = seen.at(-1);
  assert.equal(last?.reason, "zoom");
  assert.equal(last?.final, true);
  assert.deepEqual(Object.keys(last?.state ?? {}).sort(), ["orientation", "panX", "panY", "roll", "tilt", "turning", "yaw", "zoom"]);
  assert.equal(last?.state.turning, true);
});

test("the labels are complete in both languages", () => {
  assert.deepEqual(Object.keys(WORDS.ja).sort(), Object.keys(WORDS.en).sort());
  assert.deepEqual(Object.keys(WORDS.fr).sort(), Object.keys(WORDS.en).sort());
  for (const language of ["en", "ja", "fr"] as const) for (const [key, text] of Object.entries(WORDS[language])) assert.ok(text.length > 0, `${language}.${key}`);
  assert.equal(languageOf("ja-JP"), "ja");
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf("en-CA"), "en");
  assert.equal(languageOf(""), "en");
  assert.equal(wordsFor("en", { front: "Home" }).front, "Home");
});

test("it opens at Fit by default, and a number is a scale over the page's fit scale", () => {
  assert.equal(make().view.state.zoom, 1);
  assert.equal(make({ zoom: "fit", fitScale: 0.4 }).view.state.zoom, 1);
  assert.equal(make({ zoom: 2 }).view.state.zoom, 2);
  const { view } = make({ zoom: 1, fitScale: 0.4 });
  assert.equal(view.state.zoom, 2.5);
  assert.equal(view.startZoom, 2.5);
  assert.equal(make({ initial: { zoom: 3 } }).view.state.zoom, 3);
  assert.equal(make({ zoom: 1, fitScale: 0.01 }).view.state.zoom, 50, "held to the zoom limit");
});

test("the page can tell it what zoom 1 means later, until the reader has zoomed", () => {
  const { view, seen } = make({ zoom: 1 });
  assert.equal(view.state.zoom, 1);
  view.setFitScale(0.5);
  assert.deepEqual([view.fitScale, view.state.zoom, seen.at(-1)?.reason], [0.5, 2, "fit-scale"]);
  view.setFitScale(0.25);
  assert.equal(view.state.zoom, 4);
  view.zoomBy(0.5);
  view.setFitScale(0.5);
  assert.equal(view.state.zoom, 2, "the reader's zoom stays");
  view.fit();
  assert.equal(view.state.zoom, 1, "Fit still means 1");
  view.setFitScale(0.1);
  assert.equal(view.state.zoom, 1);
  view.setStartZoom("fit");
  assert.deepEqual([view.state.zoom, view.startZoom], [1, 1]);
  view.setFitScale(Number.NaN);
  view.setFitScale(-2);
  assert.equal(view.fitScale, 0.1);
});

test("a press on what is inside the view is left alone, a press on the view itself is taken", () => {
  const listeners = new Map<string, (e: unknown) => void>();
  const inside = new Set<unknown>();
  let captured = 0;
  const fakeView = {
    style: {},
    dataset: {} as Record<string, string>,
    addEventListener: (type: string, fn: (e: unknown) => void) => listeners.set(type, fn),
    removeEventListener: () => undefined,
    setPointerCapture: () => { captured += 1; },
    contains: (node: unknown) => inside.has(node),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 300 }),
    ownerDocument: {},
  };
  const child = (selector: string | undefined) => {
    const node = { closest: (sel: string) => (selector !== undefined && sel.split(",").map((s) => s.trim()).includes(selector) ? node : null) };
    inside.add(node);
    return node;
  };
  const press = (target: unknown, composedPath?: () => unknown[]) => listeners.get("pointerdown")?.({ target, composedPath, pointerId: 1, pointerType: "mouse", button: 0, clientX: 5, clientY: 5, shiftKey: false });
  const { view } = make();
  view.bind(fakeView as unknown as HTMLElement);
  press(child("button"));
  assert.equal(captured, 0, "a button inside is not captured");
  press(child("[data-kazoku-ignore]"));
  assert.equal(captured, 0);
  press(child(undefined));
  assert.equal(captured, 1, "other children turn the view");
  listeners.get("pointercancel")?.({ pointerId: 1, type: "pointercancel" });
  const host = child(undefined);
  const inner = { matches: (sel: string) => sel.split(",").map((s) => s.trim()).includes("button") };
  press(host, () => [inner, host, fakeView]);
  assert.equal(captured, 1, "a button inside a shadow root is not captured");
  press(host, () => [{ matches: () => false }, host, fakeView]);
  assert.equal(captured, 2, "a shadow root without a match turns the view");
  listeners.get("pointercancel")?.({ pointerId: 1, type: "pointercancel" });
  press(host, () => [host, fakeView, inner]);
  assert.equal(captured, 3, "the path is not read past the view");
  listeners.get("pointercancel")?.({ pointerId: 1, type: "pointercancel" });
  view.ignore = "";
  press(child("button"));
  assert.equal(captured, 4, "an empty selector leaves nothing alone");
  listeners.get("pointercancel")?.({ pointerId: 1, type: "pointercancel" });
  view.ignore = "((";
  press(child("button"));
  assert.equal(captured, 5, "a bad selector leaves nothing alone");
});

const fakeBound = () => {
  let focused = false;
  let hovered = false;
  const listeners = new Map<string, (e: unknown) => void>();
  const docListeners = new Map<string, (e: unknown) => void>();
  const fakeView = {
    style: {} as { cursor?: string },
    dataset: {} as Record<string, string>,
    addEventListener: (type: string, fn: (e: unknown) => void) => listeners.set(type, fn),
    removeEventListener: () => undefined,
    setPointerCapture: () => undefined,
    contains: () => false,
    matches: (selector: string) => (selector === ":hover" ? hovered : focused),
    dispatchEvent: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 300 }),
    ownerDocument: {
      addEventListener: (type: string, fn: (e: unknown) => void) => docListeners.set(type, fn),
      removeEventListener: (type: string) => docListeners.delete(type),
    },
  };
  const key = (k: string, extra: Record<string, unknown> = {}) => { let stopped = false; listeners.get("keydown")?.({ key: k, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, preventDefault: () => { stopped = true; }, ...extra }); return stopped; };
  const wheel = (init: object) => listeners.get("wheel")?.({ ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, deltaX: 0, deltaY: 0, deltaMode: 0, clientX: 200, clientY: 150, preventDefault: () => undefined, ...init });
  const press = (x: number, y: number, button = 0, extra: Record<string, unknown> = {}) => listeners.get("pointerdown")?.({ target: {}, composedPath: () => [], pointerId: 1, pointerType: "mouse", clientX: x, clientY: y, shiftKey: false, button, ...extra });
  const move = (x: number, y: number) => listeners.get("pointermove")?.({ pointerId: 1, pointerType: "mouse", clientX: x, clientY: y });
  const pointer = (type: string, id: number, x: number, y: number) => listeners.get(type)?.({ pointerId: id, pointerType: "touch", button: 0, clientX: x, clientY: y, shiftKey: false, target: {}, composedPath: () => [], type });
  const release = (extra: Record<string, unknown> = {}) => listeners.get("pointerup")?.({ pointerId: 1, type: "pointerup", pointerType: "mouse", clientX: 0, clientY: 0, timeStamp: 1e9, ...extra });
  const enter = () => listeners.get("pointerenter")?.({});
  const hover = (on: boolean) => { hovered = on; };
  const holdSpace = (path: unknown[] = []) => {
    let stopped = false;
    docListeners.get("keydown")?.({ key: " ", type: "keydown", target: {}, composedPath: () => path, preventDefault: () => { stopped = true; } });
    return stopped;
  };
  const menu = (timeStamp = 0) => { let stopped = false; listeners.get("contextmenu")?.({ timeStamp, preventDefault: () => { stopped = true; } }); return stopped; };
  const focus = (on: boolean) => { focused = on; };
  return { fakeView: fakeView as unknown as HTMLElement, focus, key, wheel, press, move, release, enter, hover, holdSpace, pointer, menu };
};

test("the buttons and keys zoom about the anchor, which stays where it is on screen", () => {
  const { view } = make();
  const screen = (): { x: number; y: number } => ({ x: view.state.panX + view.state.zoom * 60, y: view.state.panY + view.state.zoom * -30 });
  view.anchor = { x: 60, y: -30 };
  const before = screen();
  view.zoomBy(1.4);
  assert.ok(Math.abs(screen().x - before.x) < 1 && Math.abs(screen().y - before.y) < 1, "plus keeps the anchor");
  assert.ok(view.state.zoom > 1.39);
  view.zoomBy(1.25);
  const mid = screen();
  view.zoomBy(1 / 1.25);
  view.zoomBy(1 / 1.4);
  assert.ok(Math.abs(mid.x - before.x) < 1 && Math.abs(screen().x - before.x) < 1 && Math.abs(screen().y - before.y) < 1, "plus then minus leaves it fixed");
  assert.ok(Math.abs(view.state.zoom - 1) < 1e-9);
  view.zoomAt(2);
  assert.ok(Math.abs(screen().x - 60) < 1, "zoomAt with no point uses it too");
  view.fit();
  view.anchor = undefined;
  view.zoomBy(2);
  assert.deepEqual([view.state.panX, view.state.panY], [0, 0], "no anchor: about the middle, as before");
});

test("the anchor moves with the picture when the view is moved", () => {
  const { view } = make({ anchor: { x: 40, y: 0 } });
  view.zoomAt(2);
  view.panBy(-1, 0);
  const x = view.state.panX + view.state.zoom * 40;
  view.zoomBy(1.25);
  assert.ok(Math.abs(view.state.panX + view.state.zoom * 40 - x) < 1);
});

test("the wheel and a pinch still zoom about the pointer, whatever the anchor", () => {
  const { view } = make({ anchor: { x: 60, y: 0 } });
  const hands = fakeBound();
  view.bind(hands.fakeView);
  hands.wheel({ ctrlKey: true, deltaY: -50, clientX: 300, clientY: 150 });
  const k = view.state.zoom;
  assert.ok(k > 1);
  assert.ok(Math.abs(view.state.panX - (100 - 100 * k)) < 1e-6, "about the pointer's place, 100 right of the middle");
});

test("Arrow Up tips like a drag up by default and the other way with keyTilt wheel", () => {
  const drag = make();
  const a = fakeBound();
  drag.view.bind(a.fakeView);
  a.key("ArrowUp");
  assert.equal(drag.view.state.tilt, 5);
  a.key("ArrowDown");
  a.key("ArrowDown");
  assert.equal(drag.view.state.tilt, -5);
  const wheel = make({ keyTilt: "wheel" });
  const b = fakeBound();
  wheel.view.bind(b.fakeView);
  b.key("ArrowUp");
  assert.equal(wheel.view.state.tilt, -5);
  b.key("ArrowDown");
  b.key("ArrowDown");
  assert.equal(wheel.view.state.tilt, 5);
});

test("a second double press puts a moved view back at Fit, in the centre", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  view.freePan = 1;
  const twice = (t: number) => {
    for (const at of [t, t + 100]) {
      hands.press(200, 150);
      hands.release({ clientX: 200, clientY: 150, timeStamp: at });
    }
  };
  twice(1000);
  view.set({ panX: 60, panY: -40 });
  assert.deepEqual([view.state.zoom, view.state.panX, view.state.panY], [2, 60, -40]);
  twice(3000);
  assert.deepEqual([view.state.zoom, view.state.panX, view.state.panY], [1, 0, 0]);
});

test("a double press zooms to 2 once, off leaves it, and a cancelled event does not zoom", () => {
  const { view } = make();
  const hands = fakeBound();
  const fired: number[] = [];
  (hands.fakeView as unknown as { dispatchEvent: (event: CustomEvent<{ next: number }>) => boolean }).dispatchEvent = (event) => {
    fired.push(event.detail.next);
    return !event.defaultPrevented;
  };
  view.bind(hands.fakeView);
  const tap = (t: number) => {
    hands.press(200, 150);
    hands.release({ clientX: 200, clientY: 150, timeStamp: t });
  };
  tap(1000);
  tap(1100);
  assert.equal(view.state.zoom, 2);
  assert.deepEqual(fired, [2]);
  view.doublePress = false;
  tap(2000);
  tap(2100);
  assert.equal(view.state.zoom, 2, "off leaves the zoom");
  assert.deepEqual(fired, [2], "off fires nothing");
  view.doublePress = true;
  (hands.fakeView as unknown as { dispatchEvent: (event: CustomEvent<{ next: number }>) => boolean }).dispatchEvent = (event) => {
    fired.push(event.detail.next);
    event.preventDefault();
    return false;
  };
  tap(3000);
  tap(3100);
  assert.equal(view.state.zoom, 2, "a cancelled press does not zoom");
  assert.deepEqual(fired, [2, 1]);
});

test("a plain wheel moves a zoomed view and leaves Fit to the page; it never turns the view", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  let stopped = false;
  hands.wheel({ deltaY: 100, timeStamp: 1000, preventDefault: () => { stopped = true; } });
  assert.equal(stopped, false, "at Fit there is nothing to move, so the page scrolls");
  assert.equal(view.state.zoom, 1);
  assert.equal(view.state.panY, 0);
  view.zoomAt(2);
  hands.wheel({ deltaY: 100, timeStamp: 2000, preventDefault: () => { stopped = true; } });
  assert.ok(stopped, "zoomed in, the view takes the wheel");
  assert.equal(view.state.zoom, 2, "a plain wheel does not zoom");
  assert.equal(view.state.panY, -100, "a wheel down moves the picture up");
  assert.equal(view.state.yaw, 0, "and does not turn");
  assert.equal(view.state.tilt, 0, "nor tip");
  hands.wheel({ shiftKey: true, deltaY: 40, timeStamp: 2100 });
  assert.equal(view.state.panX, -40, "Shift and the wheel moves sideways");
  assert.equal(view.state.panY, -100);
  hands.wheel({ deltaX: -30, deltaY: 0, timeStamp: 2200 });
  assert.equal(view.state.panX, -10, "a sideways swipe moves");
  assert.equal(view.state.yaw, 0);
});

test("immersive ignores a sideways wheel that has no deltaY", () => {
  const { view } = make({ immersive: true });
  const hands = fakeBound();
  view.bind(hands.fakeView);
  let stopped = false;
  hands.wheel({ deltaX: -40, deltaY: 0, timeStamp: 1000, preventDefault: () => { stopped = true; } });
  assert.equal(stopped, false, "a sideways-only wheel is not taken");
  assert.equal(view.state.zoom, 1, "it is not a zoom");
  assert.equal(view.state.panX, 0, "and it is not a move");
});

test("immersive: a plain wheel zooms about the pointer, a finger drag tips, and Shift and the wheel still moves", () => {
  const { view } = make({ immersive: true });
  const hands = fakeBound();
  const style = (hands.fakeView as unknown as { style: { touchAction?: string } }).style;
  view.bind(hands.fakeView);
  assert.equal(style.touchAction, "none", "a finger drag is the view's, at Fit too");
  let stopped = false;
  hands.wheel({ deltaY: -100, clientX: 300, clientY: 150, timeStamp: 1000, preventDefault: () => { stopped = true; } });
  assert.equal(stopped, true, "the plain wheel is the view's");
  assert.ok(view.state.zoom > 1.15 && view.state.zoom < 1.3, `one notch zooms about 1.2 times (${view.state.zoom})`);
  assert.equal(view.state.panY, 0, "it zooms, it does not move");
  view.set({ zoom: 2, panX: 0, panY: 0 }, true);
  hands.wheel({ shiftKey: true, deltaY: 40, timeStamp: 2000 });
  assert.equal(view.state.zoom, 2, "Shift and the wheel does not zoom");
  assert.equal(view.state.panX, -40, "Shift and the wheel still moves sideways");
  view.set({ zoom: 1, panX: 0, panY: 0, yaw: 0, tilt: 0 }, true);
  hands.pointer("pointerdown", 1, 200, 150);
  hands.pointer("pointermove", 1, 200, 70);
  assert.notEqual(view.state.tilt, 0, "a finger drag tips");
  assert.equal(view.state.panX, 0, "and does not move the view");
  view.immersive = false;
  assert.equal(style.touchAction, "pan-y", "turned off, Fit scrolls again");
});

test("Ctrl, Command or Alt and the wheel zoom about the pointer", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  let stopped = false;
  hands.wheel({ altKey: true, deltaY: -100, clientX: 300, clientY: 150, timeStamp: 1000, preventDefault: () => { stopped = true; } });
  const k = view.state.zoom;
  assert.ok(stopped);
  assert.ok(k > 1.15 && k < 1.3, `one notch zooms about 1.2 times (${k})`);
  assert.ok(Math.abs(view.state.panX - (100 - 100 * k)) < 1e-6, "about the pointer's place, 100 right of the middle");
  view.fit();
  hands.wheel({ metaKey: true, deltaY: -50, clientX: 300, clientY: 150, timeStamp: 2000 });
  assert.ok(view.state.zoom > 1, "Command and the wheel zooms");
  view.fit();
  hands.wheel({ ctrlKey: true, deltaY: -3, deltaMode: 1, clientX: 200, clientY: 150, timeStamp: 3000 });
  assert.ok(view.state.zoom > 1, "a pinch's lines zoom too");
});

test("Space and a drag, or the middle button, moves a zoomed view, and a left drag still turns it", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  view.zoomAt(2);
  hands.enter();
  assert.equal(hands.holdSpace(), true, "Space over the view is the hand, not the page");
  assert.equal((hands.fakeView as unknown as { style: { cursor?: string } }).style.cursor, "grab");
  hands.press(10, 10);
  hands.move(10, 50);
  assert.equal(view.state.panY, 40, "Space and a drag moves");
  assert.equal(view.state.yaw, 0, "and does not turn");
  assert.equal((hands.fakeView as unknown as { style: { cursor?: string } }).style.cursor, "grabbing");
  hands.release();
  hands.press(10, 10, 1);
  hands.move(50, 10);
  assert.equal(view.state.panX, 40, "the middle button moves");
  assert.equal(view.state.tilt, 0);
  hands.release();
  const plain = fakeBound();
  const turned = make();
  turned.view.bind(plain.fakeView);
  plain.press(0, 0);
  plain.move(40, 0);
  assert.ok(turned.view.state.yaw !== 0, "a left drag still turns");
  assert.equal(turned.view.state.panX, 0);
});

test("a plain left drag turns at every zoom and never moves the view; a flat view moves instead", () => {
  for (const zoom of [1, 1.04, 1.06, 1.8, 2, 5, 20]) {
    const { view } = make();
    const hands = fakeBound();
    view.bind(hands.fakeView);
    if (zoom !== 1) view.zoomAt(zoom);
    const [panX, panY] = [view.state.panX, view.state.panY];
    hands.press(100, 100);
    hands.move(160, 70);
    hands.release();
    assert.ok(view.state.yaw !== 0 && view.state.tilt !== 0, `at ${zoom}x a plain drag turns`);
    assert.deepEqual([view.state.panX, view.state.panY], [panX, panY], `at ${zoom}x it does not move the view`);
  }
  const flat = make({ turnable: false });
  const flatHands = fakeBound();
  flat.view.bind(flatHands.fakeView);
  flat.view.zoomAt(2);
  flatHands.press(100, 100);
  flatHands.move(130, 120);
  flatHands.release();
  assert.deepEqual([flat.view.state.yaw, flat.view.state.tilt], [0, 0], "a flat view never turns");
  assert.ok(flat.view.state.panX !== 0 || flat.view.state.panY !== 0, "a flat view moves on a drag when zoomed");
});

test("one finger turns a zoomed view and does not move it; the page keeps the vertical drag only at Fit", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  const touchAction = (): string | undefined => (hands.fakeView as unknown as { style: { touchAction?: string } }).style.touchAction;
  assert.equal(touchAction(), "pan-y", "at Fit the page can scroll");
  view.zoomAt(2);
  assert.equal(touchAction(), "none", "zoomed, the view takes every touch");
  hands.pointer("pointerdown", 1, 100, 140);
  hands.pointer("pointermove", 1, 160, 140);
  hands.pointer("pointerup", 1, 160, 140);
  assert.ok(view.state.yaw !== 0, "one finger turns");
  assert.equal(view.state.tilt, 0, "a finger does not tilt");
  assert.deepEqual([view.state.panX, view.state.panY], [0, 0]);
});

test("Space presses a button in a shadow root in the view, and is the hand anywhere else in it", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  hands.enter();
  const node = (tag: string) => ({ matches: (sel: string) => sel.split(",").map((s) => s.trim()).includes(tag), closest: () => null });
  const [button, host, plain] = [node("button"), node("x-host"), node("div")];
  assert.equal(hands.holdSpace([button, host, hands.fakeView]), false, "the button gets the key");
  assert.equal(hands.holdSpace([plain, host, hands.fakeView]), true, "no button on the way to the view");
  assert.equal(hands.holdSpace([host, hands.fakeView, button]), true, "a button around the view does not count");
  const field = { ...plain, closest: (sel: string) => (sel.includes("input") ? plain : null) };
  assert.equal(hands.holdSpace([field, host]), false, "a text field in a shadow root outside the view keeps its spaces");
});

test("Space and a drag moves a view the pointer was already over when it was bound", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  view.zoomAt(2);
  assert.equal(hands.holdSpace(), false, "with the pointer elsewhere Space is the page's");
  hands.hover(true);
  assert.equal(hands.holdSpace(), true, "no pointerenter came, and Space is the hand all the same");
  hands.press(10, 10);
  hands.move(10, 50);
  assert.deepEqual([view.state.panY, view.state.yaw, view.state.tilt], [40, 0, 0]);
});

test("the middle and right buttons, Ctrl or Command and a drag, and Space move a zoomed view and never turn it", () => {
  for (const press of [{ button: 1 }, { button: 2 }, { button: 0, ctrlKey: true }, { button: 0, metaKey: true }]) {
    const { view } = make();
    const hands = fakeBound();
    view.bind(hands.fakeView);
    view.zoomAt(2);
    hands.press(10, 10, press.button, press);
    hands.move(60, 40);
    hands.release();
    assert.deepEqual([view.state.panX, view.state.panY], [50, 30], `${JSON.stringify(press)} moves`);
    assert.deepEqual([view.state.yaw, view.state.tilt], [0, 0], `${JSON.stringify(press)} does not turn`);
  }
});

test("Ctrl or Command and a left drag moves a zoomed view, Shift and a drag still rolls, and the context menu is held back only during a move", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  view.zoomAt(2);
  for (const mod of [{ ctrlKey: true }, { metaKey: true }]) {
    view.set({ panX: 0, panY: 0 });
    hands.press(10, 10, 0, mod);
    assert.equal(hands.menu(), true, "a Ctrl-click's menu is held back while the press is down");
    hands.move(60, 40);
    assert.deepEqual([view.state.panX, view.state.panY], [50, 30], "the drag moves");
    assert.deepEqual([view.state.yaw, view.state.tilt, view.state.roll], [0, 0, 0], "and does not turn or roll");
    hands.release();
    assert.equal(hands.menu(1e9 + 100), true, "and just after a move, where release opens it");
    assert.equal(hands.menu(1e9 + 1000), false, "then the menu is the browser's again");
  }
  hands.press(10, 10, 2);
  hands.release();
  assert.equal(hands.menu(1e9 + 5000), false, "a right click that moved nothing keeps the menu");
  view.set({ panX: 0, panY: 0 });
  hands.press(10, 10, 0, { shiftKey: true });
  hands.move(70, 10);
  assert.ok(view.state.roll !== 0, "Shift and a drag still rolls");
  assert.equal(view.state.panX, 0);
  hands.release();
  assert.equal(hands.menu(1e9 + 6000), false, "a roll holds nothing back");
  const flat = make();
  const plain = fakeBound();
  flat.view.bind(plain.fakeView);
  plain.press(0, 0, 0, { ctrlKey: true });
  plain.move(40, 0);
  assert.equal(flat.view.state.panX, 0, "at Fit there is nothing to move");
  assert.equal(flat.view.state.yaw, 0, "and Ctrl does not turn it");
});

test("the page scrolls at Fit and at the edge of a move, and a wheel that reaches the edge part-way through does not fling it", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  let taken = 0;
  const spin = (deltaY: number, timeStamp: number, init: object = {}) => {
    let stopped = false;
    hands.wheel({ deltaY, timeStamp, preventDefault: () => { stopped = true; }, ...init });
    if (stopped) taken += 1;
    return stopped;
  };
  assert.equal(spin(100, 1000), false, "at Fit the wheel scrolls the page");
  assert.equal(spin(100, 1100), false, "and keeps scrolling it");
  view.zoomAt(2);
  assert.equal(spin(100, 2000), true, "zoomed in, the wheel moves the view");
  assert.equal(view.state.panY, -100);
  view.panBy(0, -2);
  assert.equal(view.state.panY, -150, "the edge of a 300px view at 2x");
  assert.equal(spin(40, 3000), false, "a new turn already at that edge scrolls the page");
  assert.equal(spin(-40, 4000), true, "a turn back from the edge is the view's");
  const before = view.state.panY;
  assert.equal(spin(-1000, 4100), true, "reaching the other edge part-way through stays with the view");
  assert.equal(view.state.panY, 150);
  assert.equal(spin(-40, 4200), true, "the rest of that turn does not fling the page");
  assert.equal(view.state.panY, 150);
  assert.ok(view.state.panY !== before);
  view.fit();
  assert.equal(spin(-100, 5000, { altKey: true }), true, "Alt and the wheel at Fit still zooms");
  assert.ok(view.state.zoom > 1);
  view.zoomAt(50);
  assert.equal(spin(-100, 6000, { altKey: true }), false, "Alt and the wheel at the most zoom scrolls the page");
  view.fit();
  assert.equal(spin(50, 7000, { ctrlKey: true }), true, "Ctrl and the wheel is always the view's");
  assert.equal(taken, 6);
});

test("a press, the wheel or a key stops the automatic turn only when asked; a control never does", () => {
  for (const stopTurn of [false, true]) {
    for (const hand of ["press", "wheel", "key", "ctrl-wheel"] as const) {
      const { view, clock } = make({ stopTurn });
      const hands = fakeBound();
      (hands.fakeView as unknown as { ownerDocument: { activeElement: unknown } }).ownerDocument.activeElement = hands.fakeView;
      view.bind(hands.fakeView);
      view.play();
      clock.step(16);
      if (hand === "press") hands.press(10, 10);
      else if (hand === "wheel") { view.zoomAt(2); hands.wheel({ deltaY: -40, timeStamp: 100 }); }
      else if (hand === "ctrl-wheel") hands.wheel({ ctrlKey: true, deltaY: -40 });
      else hands.key("ArrowLeft");
      assert.equal(view.state.turning, !stopTurn, `${hand}, stopTurn ${stopTurn}`);
    }
  }
  const { view } = make({ stopTurn: true });
  view.play();
  view.zoomBy(1.4);
  view.set({ tilt: 4 });
  view.front();
  assert.equal(view.state.turning, true);
  const idle = make({ stopTurn: true });
  const hands = fakeBound();
  idle.view.bind(hands.fakeView);
  assert.equal(hands.key("q"), false, "a key it does not handle is left alone");
});

test("tiltStep rounds the tilt of a drag, and 0 leaves it as it is", () => {
  for (const [tiltStep, expected] of [[0, 3.4], [1, 3], [5, 5]] as const) {
    const { view } = make({ tiltStep });
    const hands = fakeBound();
    view.bind(hands.fakeView);
    hands.press(100, 100);
    hands.move(100, 83);
    assert.ok(Math.abs(view.state.tilt - expected) < 1e-9, `step ${tiltStep}`);
    hands.release();
  }
});

test("Shift and a drag rolls, a twist rolls, and a plain drag leaves roll alone", () => {
  const { view } = make();
  const hands = fakeBound();
  view.bind(hands.fakeView);
  hands.press(100, 100, 0, { shiftKey: true });
  hands.move(160, 130);
  hands.release();
  assert.equal(view.state.roll, 27, "60 px across a 400 px view is 27 degrees, clockwise");
  assert.equal(view.state.yaw, 0);
  assert.equal(view.state.tilt, 0);
  hands.key("ArrowRight", { shiftKey: true });
  assert.equal(view.state.roll, 42);
  assert.equal(view.state.yaw, 0, "Shift and Right rolls, it does not turn");
  hands.press(100, 100);
  hands.move(180, 100);
  hands.release();
  assert.equal(view.state.yaw, 36);
  assert.equal(view.state.roll, 42, "a plain drag leaves roll alone");
  const twist = make();
  const touch = fakeBound();
  twist.view.bind(touch.fakeView);
  touch.pointer("pointerdown", 1, 100, 140);
  touch.pointer("pointerdown", 2, 180, 140);
  touch.pointer("pointermove", 1, 140, 100);
  touch.pointer("pointermove", 2, 140, 180);
  assert.ok(Math.abs((twist.view.state.roll ?? 0) - 90) < 1e-6, "a quarter twist rolls a quarter turn");
  assert.equal(twist.view.state.yaw, 0);
  assert.equal(twist.view.state.tilt, 0);
  assert.equal(twist.view.state.zoom, 1, "the fingers stayed the same distance apart");
});

test("grabRadius keeps the touched point under the pointer: the same degrees for a pixel on both axes, a bigger piece turns less, a zoomed one too, and off it is the fixed angle", () => {
  const radian = 180 / Math.PI;
  const drag = (extra: Parameters<typeof createViewController>[0], dx: number, dy: number, zoomFirst = 1) => {
    const { view } = make(extra);
    const hands = fakeBound();
    view.bind(hands.fakeView);
    if (zoomFirst !== 1) view.zoomAt(zoomFirst);
    hands.press(100, 100);
    hands.move(100 + dx, 100 + dy);
    hands.release();
    return view.state;
  };
  assert.ok(Math.abs(drag({ grabRadius: 100 }, 100, 0).yaw - radian) < 1e-9);
  assert.ok(Math.abs(drag({ grabRadius: 100 }, 0, -40).tilt - 0.4 * radian) < 1e-9);
  assert.ok(Math.abs(drag({ grabRadius: 200 }, 100, 0).yaw - radian / 2) < 1e-9, "a bigger piece turns less");
  // "fit" is half the smaller side of the view: 150 here (400 by 300).
  assert.ok(Math.abs(drag({ grabRadius: "fit" }, 150, 0).yaw - radian) < 1e-9);
  const zoomed = drag({ grabRadius: 100 }, 100, 0, 2);
  assert.ok(Math.abs(zoomed.yaw - radian / 2) < 1e-9, "at 2x the piece is twice as big, so the same pixels turn it half as far");
  assert.equal(drag({}, 100, 0).yaw, 45, "unset it is a half turn across the view");
  const { view } = make();
  assert.equal(view.grabRadius, 0);
  view.grabRadius = 100;
  const hands = fakeBound();
  view.bind(hands.fakeView);
  hands.press(0, 0);
  hands.move(100, 0);
  assert.ok(Math.abs(view.state.yaw - radian) < 1e-9, "it can be changed at any time");
});

test("centre puts the object back in the middle at Fit and the default angle, in a quarter of a second, and says so when it is there", () => {
  const { view, clock, seen } = make();
  view.set({ yaw: 120, tilt: 20, zoom: 3, panX: 80, panY: -40 }, true);
  seen.length = 0;
  view.centre();
  assert.equal(clock.pending(), true, "it moves over frames");
  clock.step(0);
  clock.step(100);
  assert.ok(view.state.zoom < 3 && view.state.zoom > 1 && view.state.yaw < 120 && view.state.yaw > 0, "on the way");
  assert.ok(seen.every((one) => one.reason === "centre" && !one.final), "the steps are not final");
  clock.step(200);
  assert.deepEqual({ yaw: view.state.yaw, tilt: view.state.tilt, zoom: view.state.zoom, panX: view.state.panX, panY: view.state.panY }, { yaw: 0, tilt: 0, zoom: 1, panX: 0, panY: 0 });
  assert.equal(seen[seen.length - 1]?.final, true);
  assert.equal(clock.pending(), false, "and the loop is done");
});

test("centre moves over frames when only the roll was changed, and a view already at the start says so at once", () => {
  const rolled = make();
  rolled.view.set({ roll: 60 }, true);
  rolled.seen.length = 0;
  rolled.view.centre();
  assert.equal(rolled.clock.pending(), true, "it moves over frames");
  rolled.clock.step(0);
  rolled.clock.step(100);
  const roll = rolled.view.state.roll ?? 0;
  assert.ok(roll > 0 && roll < 60, "on the way");
  assert.ok(rolled.seen.length > 1 && rolled.seen.every((one) => !one.final), "the steps are not final");
  rolled.clock.step(200);
  assert.equal(rolled.view.state.roll, 0);
  assert.equal(rolled.seen[rolled.seen.length - 1]?.final, true);
  const still = make();
  still.view.centre();
  assert.equal(still.clock.pending(), false, "nothing to move");
  assert.deepEqual(still.seen.map((one) => [one.reason, one.final]), [["centre", true]]);
});

test("centre with animate false, or for a reader who prefers reduced motion, goes at once; a hand on the view stops it where it is", () => {
  const instant = make();
  instant.view.set({ yaw: 120, zoom: 3, panX: 80 }, true);
  instant.view.centre(false);
  assert.equal(instant.view.state.zoom, 1);
  assert.equal(instant.view.state.yaw, 0);
  assert.equal(instant.clock.pending(), false);
  const reduced = make();
  reduced.view.set({ yaw: 120, zoom: 3, panX: 80 }, true);
  const was = (globalThis as { matchMedia?: unknown }).matchMedia;
  (globalThis as { matchMedia?: unknown }).matchMedia = () => ({ matches: true });
  try {
    reduced.view.centre();
  } finally {
    (globalThis as { matchMedia?: unknown }).matchMedia = was;
  }
  assert.equal(reduced.view.state.zoom, 1, "reduced motion: at once");
  const held = make();
  held.view.set({ yaw: 120, zoom: 3, panX: 80 }, true);
  held.view.centre();
  held.clock.step(0);
  held.clock.step(80);
  const hands = fakeBound();
  held.view.bind(hands.fakeView);
  hands.press(100, 100);
  const stopped = held.view.state.zoom;
  assert.equal(held.clock.pending(), false, "a press stops the move");
  held.clock.step(500);
  assert.equal(held.view.state.zoom, stopped);
  hands.release();
});

test("an object smaller than the view cannot be panned out of it", () => {
  const { view } = make({ objectSize: { width: 100, height: 80 } });
  view.set({ zoom: 2 }, true);
  view.panBy(40, 0);
  assert.equal(view.state.panX, 250, "a quarter of the object (50 of 200) is left in the view");
  view.panBy(-80, 0);
  assert.equal(view.state.panX, -250);
});

test("a suspended turn asks for no frames and sends no change, and goes on when resumed", () => {
  const { view, clock, seen } = make({ speed: 30 });
  view.play();
  clock.step(16);
  clock.step(1000);
  const sent = seen.length;
  view.suspendTurn();
  assert.equal(clock.pending(), false);
  assert.equal(view.state.turning, true);
  clock.step(1000);
  clock.step(1000);
  assert.equal(seen.length, sent);
  view.resumeTurn();
  assert.equal(clock.pending(), true);
  const yaw = view.state.yaw;
  clock.step(5000);
  assert.equal(view.state.yaw, yaw, "the first frame back only starts the clock");
  clock.step(1000);
  assert.equal(view.state.yaw, yaw + 3, "a frame advances at most a tenth of a second");
});

test("suspends nest, and playing while suspended waits for the resume", () => {
  const { view, clock } = make();
  view.suspendTurn();
  view.suspendTurn();
  view.play();
  assert.equal(clock.pending(), false);
  view.resumeTurn();
  assert.equal(clock.pending(), false);
  view.resumeTurn();
  assert.equal(clock.pending(), true);
  view.resumeTurn();
  view.pause();
  view.suspendTurn();
  view.resumeTurn();
  assert.equal(clock.pending(), false, "a paused view has no loop to resume");
});

test("play with seconds stops by itself after that many seconds of turning, and a plain play has no limit", () => {
  const { view, clock, seen } = make({ speed: 30 });
  view.play(1);
  clock.step(16);
  clock.step(100);
  view.suspendTurn();
  clock.step(60_000);
  view.resumeTurn();
  clock.step(16);
  for (let i = 0; i < 9; i += 1) clock.step(100);
  assert.equal(view.state.turning, true, "the time off screen does not count");
  clock.step(100);
  clock.step(100);
  assert.equal(view.state.turning, false);
  assert.equal(clock.pending(), false);
  assert.equal(seen.at(-1)?.reason, "pause");
  view.play();
  for (let i = 0; i < 30; i += 1) clock.step(100);
  assert.equal(view.state.turning, true);
});

/** A view for `bind`, with an IntersectionObserver and a tab the test moves by hand. */
function sightRig() {
  const answers: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
  const observed: unknown[] = [];
  const before = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { answers.push(callback); }
    observe(target: unknown) { observed.push(target); }
    disconnect() { answers.length = 0; }
  } as unknown as typeof IntersectionObserver;
  const listeners = new Set<() => void>();
  const doc = {
    visibilityState: "visible",
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  const view = { style: {}, dataset: {}, addEventListener: () => undefined, removeEventListener: () => undefined, ownerDocument: doc } as unknown as HTMLElement;
  return {
    view,
    observed,
    onScreen: (value: boolean) => { for (const answer of [...answers]) answer([{ isIntersecting: value }]); },
    tab: (state: string) => { doc.visibilityState = state; for (const fn of [...listeners]) fn(); },
    watching: () => answers.length > 0 || listeners.size > 0,
    done: () => { globalThis.IntersectionObserver = before; },
  };
}

test("a bound view that cannot be seen asks for no frame, from the start, off screen or in a hidden tab, and goes on where it was", () => {
  const rig = sightRig();
  try {
    const { view, clock, seen } = make({ speed: 30 });
    view.bind(rig.view);
    assert.deepEqual(rig.observed, [rig.view]);
    view.play();
    assert.equal(clock.pending(), false, "not asked for before the observer has answered");
    rig.onScreen(true);
    assert.equal(clock.pending(), true);
    clock.step(16);
    clock.step(100);
    const yaw = view.state.yaw;
    assert.ok(yaw > 0);
    rig.onScreen(false);
    assert.equal(clock.pending(), false);
    const sent = seen.length;
    clock.step(5000);
    assert.equal(seen.length, sent, "nothing sent while off screen");
    rig.onScreen(true);
    rig.tab("hidden");
    assert.equal(clock.pending(), false);
    rig.onScreen(false);
    rig.tab("visible");
    assert.equal(clock.pending(), false, "both have to be undone");
    assert.equal(view.state.turning, true);
    rig.onScreen(true);
    assert.equal(clock.pending(), true);
    clock.step(5000);
    assert.equal(view.state.yaw, yaw, "the first frame back only starts the clock");
    clock.step(100);
    assert.ok(view.state.yaw - yaw <= 3.0001, "no jump for the time away");
  } finally {
    rig.done();
  }
});

test("unbinding stops watching and takes its hold off, and the page's own suspend still counts", () => {
  const rig = sightRig();
  try {
    const { view, clock } = make();
    const off = view.bind(rig.view);
    view.play();
    assert.equal(clock.pending(), false);
    view.suspendTurn();
    off();
    assert.equal(rig.watching(), false);
    assert.equal(clock.pending(), false, "the page's suspend is still on");
    view.resumeTurn();
    assert.equal(clock.pending(), true);
  } finally {
    rig.done();
  }
});

test("a destroyed controller never turns again, whatever still holds it", () => {
  const { view, clock, seen } = make();
  view.destroy();
  const sent = seen.length;
  view.play();
  view.toggle();
  view.set({ turning: true });
  assert.equal(view.state.turning, false);
  assert.equal(clock.pending(), false);
  view.resumeTurn();
  assert.equal(clock.pending(), false);
  assert.ok(seen.slice(sent).every((change) => !change.state.turning));
});

test("one frame is asked for at a time, whatever is pressed during a frame", () => {
  // A clock that remembers every request, so a second loop cannot hide behind the one before it.
  const waiting = new Map<number, (now: number) => void>();
  let id = 0;
  let most = 0;
  const clock: Clock = {
    request: (cb) => { id += 1; waiting.set(id, cb); most = Math.max(most, waiting.size); return id; },
    cancel: (which) => { waiting.delete(which); },
  };
  let now = 0;
  const frame = (): void => {
    now += 16;
    const run = [...waiting.values()];
    waiting.clear();
    for (const cb of run) cb(now);
  };
  let during: (() => void) | undefined;
  const view = createViewController({ clock, onChange: () => { const act = during; during = undefined; act?.(); } });
  view.play();
  frame();
  const acts: (() => void)[] = [
    () => { view.pause(); view.play(); },
    () => { view.toggle(); view.toggle(); },
    () => { view.suspendTurn(); view.resumeTurn(); },
    () => { view.suspendTurn(); view.suspendTurn(); view.resumeTurn(); view.resumeTurn(); },
    () => { view.holdTurn(); view.releaseTurn(); },
    () => { view.play(); view.play(); },
    () => view.set({ turning: true }),
  ];
  for (const act of acts) {
    during = act;
    frame();
    frame();
    act();
    frame();
    assert.equal(waiting.size, 1, act.toString());
  }
  assert.equal(most, 1);
});

test("the turn is gentle unless a page asks: 12 degrees a second, one turn in 30 seconds", () => {
  const { view, clock } = make();
  view.play();
  clock.step(16);
  for (let i = 0; i < 10; i++) clock.step(100);
  assert.ok(Math.abs(view.state.yaw - 12) < 0.5, String(view.state.yaw));
});

test("with freePan a middle-button drag moves the view zoomed out as well as zoomed in, and the pan pad is not needed to get there", () => {
  for (const zoom of [0.0051, 0.23, 2]) {
    const { view } = make({ freePan: 0.5, limits: { zoomMin: 0.0001 } });
    const hands = fakeBound();
    view.bind(hands.fakeView);
    view.set({ zoom });
    hands.press(10, 10, 1);
    hands.move(60, 40);
    hands.release();
    assert.deepEqual([view.state.panX, view.state.panY], [50, 30], `at ${zoom}x the drag moves the view`);
    assert.deepEqual([view.state.yaw, view.state.tilt], [0, 0], "and does not turn it");
  }
  const { view } = make({ limits: { zoomMin: 0.0001 } });
  const hands = fakeBound();
  view.bind(hands.fakeView);
  view.set({ zoom: 0.23 });
  hands.press(10, 10, 1);
  hands.move(60, 40);
  hands.release();
  assert.deepEqual([view.state.panX, view.state.panY], [0, 0], "without freePan a zoomed-out view stays in the middle, as before");
});

test("with freePan the wheel, a pinch and the zoom keys move a zoomed-out view, every touch is the view's, and a middle press starts no autoscroll", () => {
  const zoomedOut = (freePan?: number) => {
    const { view } = make({ ...(freePan === undefined ? {} : { freePan }), limits: { zoomMin: 0.0001 } });
    const hands = fakeBound();
    view.bind(hands.fakeView);
    view.set({ zoom: 0.23 });
    return { view, hands, style: (hands.fakeView as unknown as { style: { touchAction?: string } }).style };
  };
  // the plain wheel moves it, where without freePan it leaves a zoomed-out view (and the page scrolls)
  const wheel = zoomedOut(0.5);
  wheel.hands.wheel({ deltaY: 40 });
  assert.notEqual(wheel.view.state.panY, 0, "the wheel moves a zoomed-out view");
  const still = zoomedOut();
  still.hands.wheel({ deltaY: 40 });
  assert.equal(still.view.state.panY, 0, "without freePan it stays");
  // two fingers moving together carry the view zoomed out
  const pinch = zoomedOut(0.5);
  pinch.hands.pointer("pointerdown", 1, 100, 100);
  pinch.hands.pointer("pointerdown", 2, 200, 100);
  pinch.hands.pointer("pointermove", 1, 130, 120);
  pinch.hands.pointer("pointermove", 2, 230, 120);
  pinch.hands.pointer("pointerup", 1, 130, 120);
  pinch.hands.pointer("pointerup", 2, 230, 120);
  assert.deepEqual([Math.round(pinch.view.state.panX), Math.round(pinch.view.state.panY)], [30, 20], "two fingers move it");
  // the zoom keys keep the place: the view zooms about its middle and the pan scales with it, not back to the middle
  const keys = zoomedOut(0.5);
  keys.view.set({ panX: 40, panY: 0 });
  keys.hands.key("-");
  assert.ok(keys.view.state.zoom < 0.23 && keys.view.state.panX > 0, `- zooms out and keeps the place (${keys.view.state.panX})`);
  const keysStill = zoomedOut();
  keysStill.view.set({ panX: 40 });
  keysStill.hands.key("-");
  assert.equal(keysStill.view.state.panX, 0, "without freePan the view goes back to the middle");
  // a full-view explorer takes every touch, zoomed out too, so a two-finger move is never a page scroll
  assert.equal(zoomedOut(0.5).style.touchAction, "none");
  assert.equal(zoomedOut().style.touchAction, "pan-y");
  // a middle press is the view's: the browser's autoscroll is not started
  const middle = zoomedOut(0.5);
  let prevented = false;
  middle.hands.press(10, 10, 1, { preventDefault: () => (prevented = true) });
  assert.equal(prevented, true);
  // freePan 0, NaN or Infinity set from code is no free pan at all
  for (const share of [0, Number.NaN, Number.POSITIVE_INFINITY]) {
    const bad = zoomedOut(share);
    bad.hands.press(10, 10, 1, { preventDefault: () => undefined });
    bad.hands.move(60, 40);
    bad.hands.release();
    assert.deepEqual([bad.view.state.panX, bad.view.state.panY], [0, 0], `freePan ${share} does not move a zoomed-out view`);
  }
});

test("All uses each axis's own speed and direction, with the same drift as a shared speed", () => {
  const run = (tiltSpeed: number, rollSpeed: number) => {
    const { view, clock } = make({ turnAxis: "all", speed: 12, tiltSpeed, rollSpeed });
    view.tiltSign = -1;
    view.play();
    clock.step(16);
    clock.step(100);
    return view.state;
  };
  const same = run(12, 12);
  const mixed = run(6, 24);
  assert.equal(mixed.yaw, same.yaw);
  assert.ok(mixed.tilt < 0 && mixed.tilt > same.tilt);
  assert.ok(Math.abs((mixed.roll ?? 0) - 2 * (same.roll ?? 0)) < 1e-9);
  assert.ok(Object.values(mixed.orientation).every(Number.isFinite));
});

test("a limited tilt starts where the view already is and a zoom keeps the swing going", () => {
  const { view, clock } = make({ turnAxis: "tilt", speed: 90, initial: { tilt: 24 } });
  view.play();
  clock.step(16);
  clock.step(100);
  assert.ok(view.state.tilt > 24);
  for (let step = 0; step < 4; step += 1) clock.step(100);
  const before = view.state.tilt;
  view.zoomBy(2);
  clock.step(100);
  assert.ok(view.state.tilt < before);
});

test("a new tilt limit keeps the current angle and the direction of the swing", () => {
  const { view, clock } = make({ turnAxis: "tilt", speed: 10, initial: { tilt: 15 } });
  view.play();
  clock.step(16);
  clock.step(100);
  const before = view.state.tilt;
  view.limits.tiltMax = 60;
  view.set({});
  clock.step(100);
  assert.ok(view.state.tilt > before && view.state.tilt < before + 1.1);

  view.speed = 90;
  for (let step = 0; step < 10; step += 1) clock.step(100);
  const returning = view.state.tilt;
  view.limits.tiltMax = 70;
  clock.step(100);
  assert.ok(view.state.tilt < returning && view.state.tilt > returning - 11);
});

test("All keeps the roll within its limit during a swing", () => {
  const { view, clock } = make({ turnAxis: "all", speed: 12, limits: { rollMax: 10 }, initial: { roll: 9 } });
  view.rollSpeed = 60;
  view.play();
  clock.step(16);
  clock.step(100);
  assert.equal(view.state.roll, 10);
  view.rollSign = -1;
  clock.step(100);
  assert.ok((view.state.roll ?? 0) < 10);
});

test("an upright view turns Tilt back before the pole, rolls only when Roll is chosen, and keeps All to the angle", () => {
  const run = (extra: Parameters<typeof make>[0], seconds: number) => {
    const { view, clock } = make({ speed: 60, limits: { tiltMax: 90 }, initial: { yaw: 2, tilt: 75, roll: 0 }, ...extra });
    view.play();
    clock.step(16);
    let highest = 0;
    for (let i = 0; i < seconds * 10; i += 1) {
      clock.step(100);
      highest = Math.max(highest, Math.abs(view.state.tilt));
    }
    return { view, highest };
  };
  const tilting = run({ turnAxis: "tilt", upright: true }, 12);
  assert.ok(tilting.highest <= 80 + 1e-9, `tilt stayed 10 degrees from the pole (${tilting.highest})`);
  assert.ok(tilting.highest > 75);
  assert.equal(tilting.view.state.roll, 0);
  assert.equal(tilting.view.state.yaw, 2);
  const tumbling = run({ turnAxis: "all", upright: true }, 5);
  assert.equal(tumbling.view.state.roll, 0);
  assert.equal(tumbling.view.state.tilt, 75);
  assert.notEqual(tumbling.view.state.yaw, 2);
  const rolling = run({ turnAxis: "roll", upright: true }, 2);
  assert.notEqual(rolling.view.state.roll, 0);
  assert.equal(rolling.view.state.tilt, 75);
  const angle = run({ upright: true }, 5);
  assert.equal(angle.view.state.roll, 0);
  assert.equal(angle.view.state.tilt, 75);
});

test("without upright, Tilt still rolls over the pole as it did", () => {
  const { view, clock } = make({ speed: 60, turnAxis: "tilt", limits: { tiltMax: 90 }, initial: { yaw: 2, tilt: 75, roll: 0 } });
  view.play();
  clock.step(16);
  for (let i = 0; i < 10; i += 1) clock.step(100);
  assert.ok(Math.abs(view.state.roll ?? 0) > 179);
});

test("zooming: always zooms by hand, buttons leaves the wheel and the pinch to the page, none zooms by no hand, focus waits for the focus", () => {
  const ways = (zooming: "always" | "focus" | "buttons" | "none", focused = false) => {
    const { view } = make({ zooming });
    const hands = fakeBound();
    hands.focus(focused);
    view.bind(hands.fakeView);
    const taken: boolean[] = [];
    const wheel = (init: object) => { let stopped = false; hands.wheel({ timeStamp: 1000 + taken.length * 1000, preventDefault: () => { stopped = true; }, ...init }); taken.push(stopped); return stopped; };
    const ctrl = wheel({ ctrlKey: true, deltaY: -100 });
    const zoomAfterWheel = view.state.zoom;
    view.set({ zoom: 1 });
    hands.pointer("pointerdown", 1, 100, 150);
    hands.pointer("pointerdown", 2, 200, 150);
    hands.pointer("pointermove", 2, 300, 150);
    const zoomAfterPinch = view.state.zoom;
    hands.pointer("pointerup", 2, 300, 150);
    hands.pointer("pointerup", 1, 100, 150);
    view.set({ zoom: 1 });
    hands.key("+");
    const zoomAfterKey = view.state.zoom;
    return { ctrl, zoomAfterWheel, zoomAfterPinch, zoomAfterKey };
  };
  const always = ways("always");
  assert.equal(always.ctrl, true);
  assert.ok(always.zoomAfterWheel > 1 && always.zoomAfterPinch > 1 && always.zoomAfterKey > 1);
  const buttons = ways("buttons");
  assert.equal(buttons.ctrl, false, "the wheel is the page's");
  assert.equal(buttons.zoomAfterWheel, 1);
  assert.equal(buttons.zoomAfterPinch, 1, "two fingers do not pinch");
  assert.ok(buttons.zoomAfterKey > 1, "the keys still zoom");
  const none = ways("none");
  assert.deepEqual([none.ctrl, none.zoomAfterWheel, none.zoomAfterPinch, none.zoomAfterKey], [false, 1, 1, 1]);
  const waiting = ways("focus");
  assert.deepEqual([waiting.ctrl, waiting.zoomAfterWheel], [false, 1], "no focus yet: the wheel is the page's");
  assert.ok(waiting.zoomAfterPinch > 1, "two fingers still pinch");
  const focused = ways("focus", true);
  assert.equal(focused.ctrl, true);
  assert.ok(focused.zoomAfterWheel > 1 && focused.zoomAfterKey > 1);
});

test("zooming none leaves a double press, the page's own zoom and Fit alone, and zooming can change at any time", () => {
  const { view } = make({ zooming: "none" });
  const hands = fakeBound();
  view.bind(hands.fakeView);
  const tap = (at: number) => { hands.press(100, 100); hands.release({ clientX: 100, clientY: 100, timeStamp: at }); };
  tap(1e9);
  tap(1e9 + 100);
  assert.equal(view.state.zoom, 1, "a double press does not zoom");
  view.zoomAt(3);
  assert.equal(view.state.zoom, 3, "the page's own call still zooms");
  hands.key("0");
  assert.equal(view.state.zoom, 1, "Fit still works");
  view.zooming = "always";
  tap(2e9);
  tap(2e9 + 100);
  assert.equal(view.state.zoom, 2);
});

test("a number that is not one leaves that part of the view as it was", () => {
  const view = createViewController({ clock: fakeClock().clock, size: () => ({ width: 400, height: 300 }) });
  view.set({ yaw: 30, tilt: 10, zoom: 2, panX: 5, panY: 6 });
  const read = () => { const { yaw, tilt, roll, zoom, panX, panY } = view.state; return { yaw, tilt, roll, zoom, panX, panY }; };
  const kept = read();
  view.set({ yaw: Number.NaN, tilt: Number.NaN, roll: Number.NaN, zoom: undefined, panX: Number.NaN, panY: undefined });
  view.zoomAt(Number.NaN, { x: 0, y: 0 });
  view.zoomBy(Number.NaN);
  assert.deepEqual(read(), kept);
});

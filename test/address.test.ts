import assert from "node:assert/strict";
import { test } from "vitest";

import { type AddressChoices, formatAddress, parseAddress, parseKeys } from "../src/view-controls/address.ts";

const plain: AddressChoices = { yaw: 0, tilt: 0, zoom: 1 };

test("a view at its starting values keeps the address plain", () => {
  assert.equal(formatAddress("", plain), "");
  assert.equal(formatAddress("?a=1", plain), "?a=1");
});

test("the choices round-trip through the address", () => {
  for (const choices of [{ yaw: 40, tilt: -12, zoom: 2.5 }, { yaw: -170, tilt: 30, zoom: 5 }, { yaw: 1, tilt: 0, zoom: 1.25 }] as AddressChoices[]) {
    const search = formatAddress("", choices);
    assert.deepEqual({ ...plain, ...parseAddress(search) }, choices);
  }
});

test("other parameters are kept and a choice back at its start leaves the address", () => {
  const first = formatAddress("?colour=blue&yaw=40", { ...plain, yaw: 40, zoom: 2 });
  assert.equal(first, "?colour=blue&yaw=40&zoom=2");
  assert.equal(formatAddress(first, plain), "?colour=blue");
});

test("while it turns by itself the angle is left as it was", () => {
  assert.equal(formatAddress("?yaw=12", { ...plain, yaw: 99, zoom: 2 }, undefined, true), "?yaw=12&zoom=2");
});

test("keys are configurable", () => {
  const keys = parseKeys("yaw:a, zoom:z,bogus:x,tilt:");
  assert.deepEqual(keys, { yaw: "a", tilt: "tilt", zoom: "z", speed: "pace", direction: "direction", roll: "roll", axis: "axis", tiltDirection: "tiltDirection", rollDirection: "rollDirection", tiltPace: "tiltPace", rollPace: "rollPace" });
  const search = formatAddress("", { yaw: 30, tilt: 5, zoom: 2 }, keys);
  assert.equal(search, "?a=30&tilt=5&z=2");
  assert.deepEqual(parseAddress(search, keys), { yaw: 30, tilt: 5, zoom: 2 });
});

test("each axis keeps its pace, even while the view turns", () => {
  const keys = parseKeys("tiltPace:t,rollPace:r");
  const choices = { ...plain, axis: "all", pace: 0.5, tiltPace: 1, rollPace: 2, rollDirection: "left" } as const;
  const search = formatAddress("?roll=10&speed=3600", choices, keys, true);
  assert.deepEqual(parseAddress(search, keys), { roll: 10, axis: "all", pace: 0.5, tiltPace: 1, rollPace: 2, rollDirection: "left" });
  assert.equal(new URLSearchParams(search).get("speed"), "3600");
  assert.equal(formatAddress(search, plain, keys, true), search);
  assert.equal(formatAddress(search, { ...choices, tiltPace: null, rollPace: null }, keys, true), "?roll=10&speed=3600&pace=0.5&axis=all&rollDirection=left");
  assert.deepEqual(parseAddress("?tiltPace=Infinity&rollPace="), {});
});

test("a new speed key leaves an older mapping alone on reading and writing", () => {
  const keys = parseKeys("yaw:tiltPace,zoom:rollPace");
  const search = formatAddress("", { ...plain, yaw: 40, zoom: 2, tiltPace: null, rollPace: 0.5 }, keys);
  assert.equal(search, "?tiltPace=40&rollPace=2");
  assert.deepEqual(parseAddress(search, keys), { yaw: 40, zoom: 2 });
  const renamed = parseKeys("yaw:tiltPace,tiltPace:tip");
  assert.deepEqual(parseAddress("?tiltPace=40&tip=0.5", renamed), { yaw: 40, tiltPace: 0.5 });
});

test("small steps stay distinct from zero and from the starting pace", () => {
  const choices = { ...plain, pace: 0.0004, tiltPace: 0.0004, rollPace: 0.00001 };
  const search = formatAddress("", choices, undefined, false, 1, 0);
  assert.deepEqual(parseAddress(search), { pace: 0.0004, tiltPace: 0.0004, rollPace: 0.00001 });
});

test("the page can start on a different axis and direction", () => {
  const starts = { axis: "tilt", tiltDirection: "left", rollDirection: "left" } as const;
  const choices = { ...plain, axis: "angle", tiltDirection: "right", rollDirection: "right" } as const;
  const search = formatAddress("", choices, undefined, false, 1, 1, starts);
  assert.deepEqual(parseAddress(search), { axis: "angle", tiltDirection: "right", rollDirection: "right" });
  assert.equal(formatAddress(search, { ...plain, ...starts }, undefined, false, 1, 1, starts), "");
});

test("an old drag=turn is ignored on reading and leaves the address when it is written", () => {
  assert.deepEqual(parseAddress("?yaw=5&drag=turn"), { yaw: 5 });
  assert.equal(formatAddress("?yaw=5&drag=turn&colour=blue", { ...plain, yaw: 5 }), "?yaw=5&colour=blue");
});

test("a bad or out-of-range value is dropped or held to its limit", () => {
  assert.deepEqual(parseAddress("?yaw=abc&tilt=&zoom=nope"), {});
  assert.deepEqual(parseAddress("?tilt=99&zoom=99&yaw=190"), { tilt: 30, zoom: 50, yaw: -170 });
  assert.deepEqual(parseAddress("yaw=5"), { yaw: 5 });
  assert.deepEqual(parseAddress("?zoom=0"), { zoom: 0.1 });
});

test("a zoom at the page's own start leaves the address, and Fit is then written", () => {
  assert.equal(formatAddress("", { ...plain, zoom: 2.5 }, undefined, false, 2.5), "");
  assert.equal(formatAddress("", { ...plain, zoom: 1 }, undefined, false, 2.5), "?zoom=1");
});

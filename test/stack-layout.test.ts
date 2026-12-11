import assert from "node:assert/strict";
import { test } from "vitest";

import { seededRandom, stackLayout } from "../src/stack-layout/index.ts";

// The first numbers of the two stacks this part replaced (toranpu's pileLayout and fuda-cards' stackLayout), pinned as they came out of each.
test("with a real thickness it lays the cards under the top one as fuda-cards' stack did", () => {
  assert.deepEqual(stackLayout(5, { seed: 3 }), [
    { x: -0.013, y: -0.004, rotate: -0.217 },
    { x: 0.008, y: 0.014, rotate: -0.429 },
    { x: 0.018, y: -0.009, rotate: -0.965 },
    { x: 0.013, y: 0.005, rotate: -1.976 },
  ]);
  assert.deepEqual(stackLayout(52, { seed: 7, messiness: 0.8, depth: 2 }), [
    { x: 0.057, y: 0.04, rotate: 6.597 },
    { x: 0.041, y: -0.055, rotate: -1.367 },
  ]);
  assert.deepEqual(stackLayout(1), []);
  assert.deepEqual(stackLayout(0), []);
});

test("with the top card and an edge it lays a pile as toranpu's did", () => {
  const pile = { top: true, edge: 0.012 };
  assert.deepEqual(stackLayout(3, { seed: 42, messiness: 0.5, ...pile }), [
    { x: 0.001, y: 0.02, rotate: 5.071 },
    { x: 0.029, y: -0.004, rotate: -1.936 },
    { x: 0.026, y: -0.006, rotate: 3.17 },
  ]);
  assert.deepEqual(stackLayout(12, { depth: 3, ...pile }), [
    { x: 0.017, y: 0.037, rotate: -0.756 },
    { x: 0.03, y: 0.015, rotate: -1.122 },
    { x: -0.003, y: 0.01, rotate: -2.209 },
    { x: -0.011, y: -0.017, rotate: -2.648 },
  ]);
  assert.deepEqual(stackLayout(1, pile), [{ x: 0.003, y: -0.002, rotate: -1.481 }]);
  assert.deepEqual(stackLayout(0, { messiness: 0, ...pile }), []);
  assert.deepEqual(stackLayout(5, { messiness: 0, ...pile }), [
    { x: 0.029, y: 0.048, rotate: 0 },
    { x: 0.022, y: 0.036, rotate: 0 },
    { x: 0.014, y: 0.024, rotate: 0 },
    { x: 0.007, y: 0.012, rotate: 0 },
    { x: 0, y: 0, rotate: 0 },
  ]);
});

test("a card put on top moves none of those under it, and only depth cards are laid out", () => {
  const before = stackLayout(20, { seed: 5, top: true });
  const after = stackLayout(21, { seed: 5, top: true });
  assert.deepEqual(after.slice(-before.length, -1), before.slice(1));
  assert.equal(stackLayout(1000, { depth: 4 }).length, 4);
  assert.equal(stackLayout(1000, { depth: 4, top: true }).length, 5);
});

test("it is the same every time for a seed, differs between seeds, and takes odd numbers as the defaults", () => {
  assert.deepEqual(stackLayout(9, { seed: 11 }), stackLayout(9, { seed: 11 }));
  assert.notDeepEqual(stackLayout(9, { seed: 11 }), stackLayout(9, { seed: 12 }));
  assert.deepEqual(stackLayout(Number.NaN), []);
  assert.deepEqual(stackLayout(4, { seed: Number.NaN }), stackLayout(4, { seed: 1 }));
  assert.ok(stackLayout(4, { messiness: Number.POSITIVE_INFINITY }).every((place) => Math.abs(place.rotate) <= 14));
  const random = seededRandom(1);
  const first = [random(), random()];
  assert.ok(first.every((n) => n >= 0 && n < 1));
  assert.deepEqual(first, [seededRandom(1)(), (() => { const r = seededRandom(1); r(); return r(); })()]);
});

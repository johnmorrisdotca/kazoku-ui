import assert from "node:assert/strict";
import { resolveObjectURL } from "node:buffer";
import { afterEach, test, vi } from "vitest";
import { renderImage, saveImage, sizeOf } from "../src/save-image/index.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("saving a canvas gives the download its name and releases its blob URL", async () => {
  vi.useFakeTimers();
  const anchor = { href: "", download: "", rel: "", click: vi.fn(), remove: vi.fn() };
  const createElement = vi.fn(() => anchor);
  const append = vi.fn();
  vi.stubGlobal("document", { createElement, body: { append } });
  const png = new Blob(["picture"], { type: "image/png" });
  const toBlob = vi.fn((callback: BlobCallback) => callback(png));
  const canvas = { localName: "canvas", width: 320, height: 180, toBlob } as unknown as HTMLCanvasElement;

  const picture = await saveImage(canvas, { format: "png", scale: 3, name: "a/b.PNG" });

  assert.deepEqual(picture, { blob: png, format: "png", width: 320, height: 180, filename: "a-b.png" });
  assert.equal(toBlob.mock.calls.length, 1);
  assert.deepEqual(createElement.mock.calls, [["a"]]);
  assert.deepEqual(append.mock.calls, [[anchor]]);
  assert.equal(anchor.download, picture.filename);
  assert.equal(anchor.rel, "noopener");
  assert.equal(anchor.click.mock.calls.length, 1);
  assert.equal(anchor.remove.mock.calls.length, 1);
  assert.equal(await resolveObjectURL(anchor.href)?.text(), "picture");

  vi.advanceTimersToNextTimer();
  assert.equal(resolveObjectURL(anchor.href), undefined);
});

test("a failed canvas encoding propagates to the caller without starting a download", async () => {
  const createElement = vi.fn();
  vi.stubGlobal("document", { createElement });
  const toBlob = vi.fn((callback: BlobCallback) => callback(null));
  const canvas = { localName: "canvas", width: 320, height: 180, toBlob } as unknown as HTMLCanvasElement;

  await assert.rejects(saveImage(canvas, { format: "png" }), /the picture could not be made/);
  await assert.rejects(renderImage(canvas, { format: "svg" }), /only an SVG can be saved as SVG/);
  assert.equal(toBlob.mock.calls.length, 1);
  assert.equal(createElement.mock.calls.length, 0);
});

test("a hidden SVG uses a valid viewBox, then its size attributes, then the defaults", () => {
  const attributes = new Map([["viewBox", "-10,-20,64,32"], ["width", "120.5"]]);
  const svg = {
    localName: "svg",
    getBoundingClientRect: () => ({ width: 0, height: 0 }),
    getAttribute: (name: string) => attributes.get(name) ?? null,
  } as unknown as SVGElement;

  assert.deepEqual(sizeOf(svg), { width: 64, height: 32 });
  attributes.set("viewBox", "0 0 -64 32");
  assert.deepEqual(sizeOf(svg), { width: 121, height: 150 });
  attributes.clear();
  assert.deepEqual(sizeOf(svg), { width: 300, height: 150 });
});

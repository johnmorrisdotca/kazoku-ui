// The pixel limit for canvases. On a large screen at a high pixel ratio a canvas can be tens of millions of pixels (one package requested
// 24 MP on a 5K screen at ratio 2), and a canvas that large stalls the page. Pure, so a server or a test can use it.

/** Maximum pixels in a canvas. */
export const MAX_PIXELS = 6_000_000;
/** Maximum pixels along one side (a common GPU texture limit). */
export const MAX_SIDE = 4096;
/** Maximum device pixels per CSS pixel; a ratio of 3 or 4 adds no visible detail to a moving 3D view. */
export const MAX_RATIO = 2;

export interface PixelLimits {
  maxPixels?: number;
  maxSide?: number;
  maxRatio?: number;
}

/**
 * The pixel ratio for a canvas of `width` by `height` CSS pixels: the device's ratio, at most `maxRatio`, reduced until the canvas fits within `maxPixels` and
 * `maxSide`. It is rounded down, so `floor(width * ratio)` never exceeds a limit. A view larger than the limits gets a ratio below 1, and CSS scales it up.
 */
export function pixelRatioFor(width: number, height: number, deviceRatio: number, limits: PixelLimits = {}): number {
  const { maxPixels = MAX_PIXELS, maxSide = MAX_SIDE, maxRatio = MAX_RATIO } = limits;
  if (!(width > 0) || !(height > 0)) return 1;
  let ratio = Math.min(Number.isFinite(deviceRatio) && deviceRatio > 0 ? deviceRatio : 1, maxRatio);
  ratio = Math.min(ratio, maxSide / Math.max(width, height), Math.sqrt(maxPixels / (width * height)));
  const floored = Math.floor(ratio * 1000) / 1000;
  // Floating point can leave the product one pixel over a limit, so step down until it fits.
  let r = Math.max(floored, 0.001);
  while (r > 0.001 && (Math.floor(width * r) * Math.floor(height * r) > maxPixels || Math.max(Math.floor(width * r), Math.floor(height * r)) > maxSide)) r = Math.floor((r - 0.001) * 1000) / 1000;
  return r;
}

/** Maximum long side of a still that a host may request with `data-still-size` (2048 by 2048 is 4.2 million pixels, inside `MAX_PIXELS`). */
export const MAX_STILL_SIDE = 2048;

/**
 * The long side of a still, in pixels: the host's `data-still-size` (`stillAskedFor`) if it is a number above 0 (rounded and kept between 16 and `MAX_STILL_SIDE` and the renderer's side
 * limit), else the renderer's `base`. A large body drawn 1,600 CSS pixels wide can request a size near that; a small tile uses the renderer's default.
 */
export function stillSideFor(asked: string | null | undefined, base: number, limits: PixelLimits = {}): number {
  const wanted = Number(asked);
  if (asked === null || asked === undefined || asked.trim() === "" || !Number.isFinite(wanted) || wanted <= 0) return base;
  return Math.round(Math.max(16, Math.min(wanted, MAX_STILL_SIDE, limits.maxSide ?? MAX_SIDE)));
}

/** The still cache key for an item at a size: the item's key at the renderer's default size, and `key@side` at any other, so each size is cached separately. */
export function stillKeyFor(key: string, side: number, base: number): string {
  return side === base ? key : `${key}@${side}`;
}

/** The parts of a node that `stillAskedFor` uses: attributes, a parent and its shadow root (whose `host` is the next node up). Duck-typed, so tests need no DOM. */
export interface StillNode {
  getAttribute?(name: string): string | null;
  parentElement?: StillNode | null;
  getRootNode?(): object | null | undefined;
}

/**
 * The `data-still-size` for a view: the host's own, else the nearest ancestor's, going up through shadow roots to their host elements (a custom element
 * with a stage in its shadow root has the attribute on itself, not on the stage). The first value above 0 wins, so a page may set it on
 * its own element. Returns `null` if none has it.
 */
export function stillAskedFor(host: StillNode | null | undefined): string | null {
  const seen = new Set<StillNode>();
  let node = host ?? null;
  while (node && !seen.has(node)) {
    seen.add(node);
    const asked = node.getAttribute?.("data-still-size") ?? null;
    if (asked !== null && asked.trim() !== "" && Number.isFinite(Number(asked)) && Number(asked) > 0) return asked;
    const root = node.getRootNode?.();
    node = node.parentElement ?? (root as { host?: StillNode | null } | null | undefined)?.host ?? null;
  }
  return null;
}

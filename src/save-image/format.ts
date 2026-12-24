// The parts of saving that do not need the DOM: formats, file names and picture size. Nothing here touches the DOM.

export const FORMATS = ["png", "svg"] as const;
export type Format = (typeof FORMATS)[number];
/** The kind of target: a canvas, an SVG, or any other element (drawn through an SVG `foreignObject`). */
export type TargetKind = "canvas" | "svg" | "element";

export const MIME: Record<Format, string> = { png: "image/png", svg: "image/svg+xml" };
/** The maximum side length and total pixels of a picture. Larger canvases fail in some browsers, so the scale is reduced instead. */
export const MAX_SIDE = 8192;
export const MAX_PIXELS = 36_000_000;

/** The formats of `formats="png svg"`: the known formats, without duplicates, in the order given. Defaults to `png` and `svg`. */
export function parseFormats(value: string | null | undefined): Format[] {
  const found: Format[] = [];
  for (const word of (value ?? "").toLowerCase().split(/[\s,]+/)) if ((FORMATS as readonly string[]).includes(word) && !found.includes(word as Format)) found.push(word as Format);
  return found.length > 0 ? found : [...FORMATS];
}

/** The formats each kind of target supports: an SVG can be saved as PNG or SVG, and a canvas or other element only as PNG. */
export const formatsFor = (kind: TargetKind): readonly Format[] => (kind === "svg" ? FORMATS : ["png"]);

/** A file name safe on any system, with the format's extension: no path, control characters or reserved characters, and at most 80 characters before the extension. */
export function filenameFor(name: string | null | undefined, format: Format): string {
  const base = (name ?? "")
    .normalize("NFC")
    .replace(/\.(png|svg)$/i, "")
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\p{Cc}+/gu, "-")
    .replace(/\s+/g, " ")
    .replace(/^[\s.-]+|[\s.-]+$/g, "")
    .slice(0, 80)
    .trim();
  return `${base === "" ? "image" : base}.${format}`;
}

/** The pixels of a PNG of a target `width` by `height` CSS pixels at `scale`: in whole pixels, with the scale reduced so that no side exceeds MAX_SIDE and the total stays within MAX_PIXELS. */
export function pixelSize(width: number, height: number, scale: number): { width: number; height: number; scale: number } {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  let s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  s = Math.min(s, MAX_SIDE / w, MAX_SIDE / h, Math.sqrt(MAX_PIXELS / (w * h)));
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)), scale: s };
}

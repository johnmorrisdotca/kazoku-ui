// Positions the cards of a stack, from neat to messy. The same seed gives the same result. Pure: numbers in, numbers out, no DOM.
// A card's offset and rotation depend only on its index from the bottom, so adding a card on top does not move those below.

/** One card's position. */
export interface StackPlace {
  /** Horizontal offset in card widths from the squared position. */
  x: number;
  /** Vertical offset, in card widths. */
  y: number;
  /** Rotation in degrees. */
  rotate: number;
}

export interface StackLayoutOptions {
  /** From 0 (squared up) to 1 (very messy). Default 0.3. */
  messiness?: number;
  /** The random seed: the same seed gives the same layout. Default 1. */
  seed?: number;
  /** The maximum number of cards laid out below the top one, so a stack of 52 costs no more than one of 11. Default 10. */
  depth?: number;
  /** Whether to include the top card at the end. False (the default) lists only the cards below, for an interactive top card that lies square. */
  top?: boolean;
  /** For a stack drawn without thickness: the extra downward offset of each card below the top, in card widths (plus 0.6 of that across), so a neat stack still shows an edge. Default 0. */
  edge?: number;
}

/** A seeded random number generator returning values in [0, 1) (mulberry32). */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (value: number): number => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1);
const round = (value: number): number => {
  const kept = Math.round(value * 1000) / 1000;
  return Object.is(kept, -0) ? 0 : kept;
};

/**
 * The positions of the cards in a stack of `count`, bottom first: the cards below the top one (at most `depth`), then the top card if `top` is set.
 * A card's position depends on its index from the bottom, so the same seed gives the same layout and adding a card on top does not move those below.
 * With zero or one card there is nothing below the top.
 */
export function stackLayout(count: number, options: StackLayoutOptions = {}): StackPlace[] {
  const whole = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  const mess = clamp01(options.messiness ?? 0.3);
  const depth = Math.max(0, Math.floor(options.depth ?? 10));
  const seed = Number.isFinite(options.seed) ? (options.seed as number) : 1;
  const edge = Number.isFinite(options.edge) ? Math.max(0, options.edge as number) : 0;
  const under = Math.max(0, Math.min(whole - 1, depth));
  const shown = under + (options.top === true && whole > 0 ? 1 : 0);
  const places: StackPlace[] = [];
  for (let at = 0; at < shown; at++) {
    const index = whole - 1 - under + at;
    const random = seededRandom((seed * 2654435761 + index * 40503) >>> 0);
    const below = shown - 1 - at;
    const slope = edge * below;
    const nudge = 0.09 * mess;
    const x = slope * 0.6 + (random() * 2 - 1) * nudge;
    const y = slope + (random() * 2 - 1) * nudge * 0.8;
    const rotate = (random() * 2 - 1) * 14 * mess ** 1.3;
    places.push({ x: round(x), y: round(y), rotate: round(rotate) });
  }
  return places;
}

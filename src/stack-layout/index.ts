// Where the cards of a stack lie, from neat to messy, the same every time for the same seed. Pure: numbers in, numbers out, no DOM.
// The nudge and the turn of a card depend only on its number from the bottom, so a card put on top moves none of those under it.

/** Where one card lies. */
export interface StackPlace {
  /** Across, in card widths from where a square card lies. */
  x: number;
  /** Down, in card widths. */
  y: number;
  /** Turn in degrees. */
  rotate: number;
}

export interface StackLayoutOptions {
  /** From 0 (squared up) to 1 (very messy). 0.3 unless said. */
  messiness?: number;
  /** The stack's own seed: the same seed lays the same stack the same way. 1 unless said. */
  seed?: number;
  /** How many cards under the top one are laid out at most, so a stack of 52 costs no more than one of 11. 10 unless said. */
  depth?: number;
  /** Whether the list ends with the top card's own place. False (the default) lists only the cards under it, for a top card that is live and lies square. */
  top?: boolean;
  /** For a stack drawn without a real thickness: how many card widths each card below the top sits further down (and 0.6 of that across), so a neat stack still shows its edge. 0 (the default) adds nothing. */
  edge?: number;
}

/** A stream of numbers in [0, 1) fixed by a seed (mulberry32). */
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
 * The places of the cards of a stack of `count`, bottom first: the cards under the top one (at most `depth` of them), and the top card's own place last when `top` is set.
 * A card's place depends on its number from the bottom, so the same seed lays the same stack the same way and a card put on top moves none of those under it.
 * With none or one card there is nothing under the top.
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

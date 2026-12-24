// The object card's data and its rules, with no DOM: one layout for a star, planet, moon, galaxy, black hole or rocket, so a package supplies the data instead of drawing its own card.
import type { Bilingual } from "../shared/door.ts";
import type { Language } from "../shared/language.ts";

export type { Bilingual };

/** The source of a number. */
export interface SourceLink {
  /** What the link says, such as "NASA Planetary Fact Sheet". */
  label: string | Bilingual;
  href: string;
}

/** One number on the card: a label over a value. */
export interface CardStat {
  id: string;
  label: Bilingual;
  /** The value. Numbers are formatted with `formatValue`; text is shown as given. */
  value: string | number | null | undefined;
  /** The unit, shown after the value in the same mono type: "km", "K", "AU". */
  unit?: string;
  /** True when the page calculates it for the time shown (a distance now, a phase). Such a value is never blank. */
  computed?: boolean;
  /** Where the number comes from. Every number has one. */
  source: SourceLink | undefined;
}

/** A button on the card, which is a link. The first is filled ("Open page") and the second is outlined. */
export interface CardAction {
  label: Bilingual;
  href: string;
}

/** Everything the card shows. */
export interface ObjectCardData {
  /** The label line: the kind, such as "Planet · gas giant". */
  kind: Bilingual;
  /** The name in English and Japanese, shown side by side: "Mars 火星". */
  name: Bilingual;
  stats: readonly CardStat[];
  primary?: CardAction;
  secondary?: CardAction;
}

/** `text` in the language, or the English when the text for that language is empty. */
export const say = (text: string | Bilingual, language: Language): string => (typeof text === "string" ? text : text[language] || text.en);

const SUPERSCRIPT: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };

/** An exponent as superscript characters: 27 is "²⁷", -5 is "⁻⁵". */
export const superscript = (exponent: number): string => [...String(exponent)].map((char) => SUPERSCRIPT[char] ?? char).join("");

/** A number split into mantissa and exponent, for a part that draws the exponent as a real superscript: `1.898 × 10` and `27`. */
export interface ScientificParts {
  mantissa: string;
  exponent: number;
}

/**
 * The two parts of a very large or very small number (a size of a billion or more, or under a thousandth): "1.898" and 27 for 1.898e27. Returns `undefined` for text and for any number that is written in full.
 * @example
 * scientificParts(1.8982e27); // { mantissa: "1.898", exponent: 27 }
 */
export function scientificParts(value: string | number | null | undefined): ScientificParts | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  const size = Math.abs(value);
  if (size === 0 || (size < 1e9 && size >= 1e-3)) return undefined;
  const [mantissa, exponent] = Number(value.toPrecision(4)).toExponential().split("e") as [string, string];
  return { mantissa, exponent: Number(exponent) };
}

/**
 * Formats a number as the card shows it: up to six significant figures with thousands separators. Very large and very small numbers use a power of ten with a real superscript ("1.898 × 10²⁷", never "1.898e27").
 * Text is returned unchanged and a missing value is "—". This is the plain-text form. A part that can draw markup uses `scientificParts` and puts the exponent in `<sup>`.
 * @example
 * formatValue(142984); // "142,984"
 * formatValue(1.898e27); // "1.898 × 10²⁷"
 * formatValue(0.00001234); // "1.234 × 10⁻⁵"
 */
export function formatValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value.trim() === "" ? "—" : value;
  if (!Number.isFinite(value)) return "—";
  const parts = scientificParts(value);
  if (parts !== undefined) return `${parts.mantissa} × 10${superscript(parts.exponent)}`;
  return Number(value.toPrecision(6)).toLocaleString("en-US", { maximumFractionDigits: 6 });
}

/** Whether a stat has a value to show. */
export const hasValue = (stat: CardStat): boolean => formatValue(stat.value) !== "—";

/**
 * Lists the problems with a card as text, for a test or a page's own check: a number with no source, a computed number with no value, no name, kind or stats, or a second button without a first.
 * Returns an empty list when there are no problems.
 */
export function cardProblems(data: ObjectCardData): string[] {
  const problems: string[] = [];
  if (data.name.en.trim() === "") problems.push("the card has no name");
  if (data.kind.en.trim() === "") problems.push("the card has no kind");
  if (data.stats.length === 0) problems.push("the card has no numbers");
  const seen = new Set<string>();
  for (const stat of data.stats) {
    if (seen.has(stat.id)) problems.push(`two numbers have the id ${stat.id}`);
    seen.add(stat.id);
    if (stat.source === undefined || stat.source.href.trim() === "") problems.push(`${stat.id} has no source link`);
    if (stat.computed === true && !hasValue(stat)) problems.push(`${stat.id} is computed and shows no value`);
  }
  if (data.secondary !== undefined && data.primary === undefined) problems.push("there is a second button and no first");
  return problems;
}

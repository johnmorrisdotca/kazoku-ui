// The choice buttons' logic, pure so that a server or a test can use it. A choice is a text value with an English label, an optional Japanese label
// and an optional picture from the page's markup. There is one button for each option the page passed, and exactly one is on.
import type { Language } from "../shared/language.ts";

/** The element's event name and tag name. */
export const EVENT = "kazoku-choicechange";
export const TAG = "kazoku-choice-buttons";

/** One button: its value and its label. */
export interface ChoiceOption {
  /** The value sent in the event and stored in the address. Never empty. */
  value: string;
  /** The English label (and the fallback for any other language). */
  label: string;
  /** The Japanese label; the English one is used where this is missing. */
  labelJa?: string;
  /** An SVG fragment drawn over or beside the label. The page owns this markup; see the guide. */
  icon?: string;
}

/** The address key for the buttons' choice, unless `address-key` (or the element's `name`) names another. */
export const CHOICE_ADDRESS_KEY = "choice";

/** The two layouts: the picture beside the label (`row`, the default) or over it (`tiles`). */
export const LAYOUTS = ["row", "tiles"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** Returns `tiles` if the text is `tiles`, else `row`. */
export const parseLayout = (text: string | null | undefined): Layout => (text?.trim().toLowerCase() === "tiles" ? "tiles" : "row");

/** Reads the options in a list. Each needs a non-empty text value. The label defaults to the value. Duplicate values and other entries are ignored. */
export function parseOptions(list: readonly unknown[] | null | undefined): ChoiceOption[] {
  const found: ChoiceOption[] = [];
  for (const raw of list ?? []) {
    if (typeof raw !== "object" || raw === null) continue;
    const item = raw as Record<string, unknown>;
    const value = typeof item["value"] === "string" ? item["value"] : typeof item["value"] === "number" ? String(item["value"]) : "";
    if (value === "" || found.some((option) => option.value === value)) continue;
    const label = typeof item["label"] === "string" && item["label"].trim() !== "" ? item["label"].trim() : value;
    const option: ChoiceOption = { value, label };
    if (typeof item["labelJa"] === "string" && item["labelJa"].trim() !== "") option.labelJa = item["labelJa"].trim();
    if (typeof item["icon"] === "string" && item["icon"].trim() !== "") option.icon = item["icon"];
    found.push(option);
  }
  return found;
}

/** A button's label in a language: the Japanese label for `ja` if there is one, else the English. */
export const labelOf = (option: ChoiceOption, language: Language): string => (language === "ja" && option.labelJa !== undefined ? option.labelJa : option.label);

/** The value from an address or attribute if it is one of the options, else `undefined`. */
export const pickValue = (text: string | null | undefined, options: readonly ChoiceOption[]): string | undefined => (text === null || text === undefined ? undefined : options.find((option) => option.value === text)?.value);

/** The buttons' starting value: `text` if it is an option, else the first option's value. An empty string if there are no options. */
export const startValue = (text: string | null | undefined, options: readonly ChoiceOption[]): string => pickValue(text, options) ?? options[0]?.value ?? "";

/**
 * The value a key moves to, as in a group of radio buttons: Arrow Right and Arrow Down go to the next, Arrow Left and Arrow Up to the previous (both wrap around at the
 * ends), Home to the first and End to the last. Returns `undefined` for any other key, or if there is nothing to move to.
 */
export function moveChoice(key: string, values: readonly string[], current: string): string | undefined {
  if (values.length === 0) return undefined;
  const at = Math.max(values.indexOf(current), 0);
  const to = key === "ArrowRight" || key === "ArrowDown" ? at + 1 : key === "ArrowLeft" || key === "ArrowUp" ? at - 1 : key === "Home" ? 0 : key === "End" ? values.length - 1 : undefined;
  return to === undefined ? undefined : values[(to + values.length) % values.length];
}

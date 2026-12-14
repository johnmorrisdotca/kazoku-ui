// The choice buttons' arithmetic: pure, so a server or a test can use it. A choice is a value (text) with a label in English and, if the page has one, in Japanese,
// and a picture if the page gives it markup. The buttons are the options the page named; exactly one is on.
import type { Language } from "../shared/language.ts";

/** What the element's event is called, and its tag. */
export const EVENT = "kazoku-choicechange";
export const TAG = "kazoku-choice-buttons";

/** One button: what it stands for and what it says. */
export interface ChoiceOption {
  /** What the page hears and the address keeps. Never empty. */
  value: string;
  /** The English label (and the fallback for any other language). */
  label: string;
  /** The Japanese label; the English one is used where this is missing. */
  labelJa?: string;
  /** An SVG fragment drawn over or beside the label. The page owns this markup; see the guide. */
  icon?: string;
}

/** The address key the buttons keep their choice under, unless `address-key` (or the element's `name`) names another. */
export const CHOICE_ADDRESS_KEY = "choice";

/** The two layouts: the picture beside the label (`row`, the default) or over it (`tiles`). */
export const LAYOUTS = ["row", "tiles"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** `tiles` where the text says so, else `row`. */
export const parseLayout = (text: string | null | undefined): Layout => (text?.trim().toLowerCase() === "tiles" ? "tiles" : "row");

/** The options in a list: each needs a value that is text and not empty, and a label (the value when there is none). A value that came before is skipped. Anything else in the list is ignored. */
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

/** What a button says in a language: the Japanese label for `ja` where there is one, else the English. */
export const labelOf = (option: ChoiceOption, language: Language): string => (language === "ja" && option.labelJa !== undefined ? option.labelJa : option.label);

/** The value an address or attribute says, if it is one of the options; `undefined` when it is not (or there is none). */
export const pickValue = (text: string | null | undefined, options: readonly ChoiceOption[]): string | undefined => (text === null || text === undefined ? undefined : options.find((option) => option.value === text)?.value);

/** The value the buttons start on: the one `text` names if it is an option, else the first option's. Empty text when there are no options. */
export const startValue = (text: string | null | undefined, options: readonly ChoiceOption[]): string => pickValue(text, options) ?? options[0]?.value ?? "";

/**
 * The value a key moves the choice to, as a group of radio buttons does: Arrow Right and Arrow Down the next, Arrow Left and Arrow Up the one before (both going round at the
 * ends), Home the first and End the last. `undefined` for any other key, or when there is nothing to move to.
 */
export function moveChoice(key: string, values: readonly string[], current: string): string | undefined {
  if (values.length === 0) return undefined;
  const at = Math.max(values.indexOf(current), 0);
  const to = key === "ArrowRight" || key === "ArrowDown" ? at + 1 : key === "ArrowLeft" || key === "ArrowUp" ? at - 1 : key === "Home" ? 0 : key === "End" ? values.length - 1 : undefined;
  return to === undefined ? undefined : values[(to + values.length) % values.length];
}

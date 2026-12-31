// The filter bar's logic, pure so that a server or a test can use it. A group is a named list of options. The value is each group's chosen options, in the order they are listed.
import { applyParams, readParam } from "../address-state/address.ts";
import { type Language, WORDS } from "./words.ts";

/** One choice in a group. `value` goes in the address and the event (no commas). `label` is shown to the user, and `labelJa` in Japanese. */
export interface FilterOption {
  value: string;
  label: string;
  labelJa?: string;
}

/** From and to number boxes for a group, in the panel layout: years, metres, a count. The numbers are 0 or more. `min`, `max` and the placeholders are hints on the boxes, and without a placeholder a box shows `min` or `max`. `unit` follows the boxes and the chip, and `unitJa` in Japanese. */
export interface FilterRange {
  min?: number;
  max?: number;
  fromPlaceholder?: string;
  toPlaceholder?: string;
  unit?: string;
  unitJa?: string;
  /** The digits a whole number has, such as 4 for a year. A shorter number is still being typed and is not used. */
  digits?: number;
}

/** What is wrong with a range's boxes: the first is above the second, one holds no number of 0 or more, or one has too few digits. */
export type RangeProblem = "order" | "number" | "digits";

/** A chip for something the page holds itself, such as its search text, shown with the panel layout's chips. */
export interface FilterChip {
  id: string;
  label: string;
  labelJa?: string;
}

/** The panel layout's number on each option, by group id and then option value. In a group that is here, an option that is not listed counts as 0. A group that is not here shows no numbers. */
export type FilterCounts = Readonly<Record<string, Readonly<Record<string, number>> | undefined>>;

/** One filter. `id` is its key in the value and in the address. A group takes one choice unless `multiple` is true. `chipLabel` and `chipLabelJa` are a shorter name for the desktop chip, where the full `label` is too wide. The phone sheet and the menu use the full name. A group with `range` takes one value, which is one of its options or a range such as `1980-1999`, `1980-` or `-1999`. `limit` is how many options the panel layout shows before its More button (10). */
export interface FilterGroup {
  id: string;
  label: string;
  labelJa?: string;
  chipLabel?: string;
  chipLabelJa?: string;
  options: readonly FilterOption[];
  multiple?: boolean;
  limit?: number;
  range?: FilterRange;
  /** Panel layout: a group with more options than its limit has a box that finds an option by name. */
  find?: boolean;
  /** Panel layout: the group is a button in a last row, and opens one at a time. */
  folded?: boolean;
  /** Panel layout: `count` lists the options with the highest counts first. */
  sort?: "count";
}

/** The chosen values by group id. A group with nothing chosen may be omitted. */
export type FilterValue = Record<string, string[]>;

/** The group's name in the user's language: Japanese if there is one, else English. */
export const groupLabel = (group: FilterGroup, language: Language): string => (language === "ja" ? group.labelJa || group.label : group.label);

/** The group's chip label in the user's language: the short name if there is one, else the group's name. */
export const chipLabel = (group: FilterGroup, language: Language): string => (language === "ja" ? group.chipLabelJa || groupLabel(group, language) : group.chipLabel || group.label);

/** The option's name in the user's language: Japanese if there is one, else English. */
export const optionLabel = (option: FilterOption, language: Language): string => (language === "ja" ? option.labelJa || option.label : option.label);

/** Replaces `{n}` in a label. */
export const fill = (template: string, n: number): string => template.replace("{n}", String(n));

/** The two halves of text shaped like a range (`5-9`, `5-` or `-9`), or `null`. It does not check their order. */
export function splitRange(text: string): [from: string, to: string] | null {
  const found = /^(\d+(?:\.\d+)?)?-(\d+(?:\.\d+)?)?$/.exec(text);
  return found !== null && (found[1] !== undefined || found[2] !== undefined) ? [found[1] ?? "", found[2] ?? ""] : null;
}

/** The numbers of a range value such as `100-300`, `100-` or `-300`. `null` for other text, and for a range whose start is above its end. */
export function readRange(value: string): { from?: number; to?: number } | null {
  const parts = splitRange(value);
  if (parts === null) return null;
  const [from, to] = parts.map((part) => (part === "" ? undefined : Number(part)));
  if (from !== undefined && to !== undefined && from > to) return null;
  return { ...(from === undefined ? {} : { from }), ...(to === undefined ? {} : { to }) };
}

/** The range value for what the two boxes hold, `""` when both are empty. `order` when the first is above the second, `number` when a box holds something that is not a number of 0 or more, `digits` when a number is shorter than `digits`. */
export function joinRange(from: string, to: string, digits = 0): { value: string } | { problem: RangeProblem } {
  const [a, b] = [from, to].map((text) => (text.trim() === "" ? undefined : Number(text)));
  if ([a, b].some((n) => n !== undefined && !(Number.isFinite(n) && n >= 0))) return { problem: "number" };
  if ([from, to].some((text) => text.trim() !== "" && text.trim().length < digits)) return { problem: "digits" };
  if (a !== undefined && b !== undefined && a > b) return { problem: "order" };
  return { value: a === undefined && b === undefined ? "" : `${a ?? ""}-${b ?? ""}` };
}

/** The values in `list` that are options of the group, without duplicates, in option order. A group that is not `multiple` keeps only the first. A group with `range` keeps the first that is an option or a range. */
export function cleanValues(group: FilterGroup, list: readonly string[] | null | undefined): string[] {
  if (group.range !== undefined) {
    for (const value of list ?? []) {
      if (group.options.some((option) => option.value === value)) return [value];
      const range = readRange(value);
      if (range !== null) return [`${range.from ?? ""}-${range.to ?? ""}`];
    }
    return [];
  }
  const asked = new Set(list ?? []);
  const found = group.options.map((option) => option.value).filter((value, at, all) => asked.has(value) && all.indexOf(value) === at);
  if (group.multiple === true) return found;
  const first = (list ?? []).find((value) => found.includes(value));
  return first === undefined ? [] : [first];
}

/** A new value object with every group present, unknown groups and values removed, and at most one value in a group that is not `multiple`. */
export function cleanValue(groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>> | null | undefined): FilterValue {
  const clean: FilterValue = {};
  for (const group of groups) clean[group.id] = cleanValues(group, value && Object.hasOwn(value, group.id) ? value[group.id] : undefined);
  return clean;
}

/** The group's values after the user toggles `option`. It is added, or removed if already chosen. In a group that is not `multiple` it replaces the choice, and toggling it again clears it. */
export function toggleValue(group: FilterGroup, chosen: readonly string[], option: string): string[] {
  if (chosen.includes(option)) return chosen.filter((value) => value !== option);
  return cleanValues(group, group.multiple === true && group.range === undefined ? [...chosen, option] : [option]);
}

/** The number of groups with a choice, shown on the phone's button. */
export const countActive = (groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>): number => groups.filter((group) => (value[group.id]?.length ?? 0) > 0).length;

/** Whether two values have the same choices in every group. */
export function sameValue(groups: readonly FilterGroup[], a: Readonly<Record<string, readonly string[] | undefined>>, b: Readonly<Record<string, readonly string[] | undefined>>): boolean {
  return groups.every((group) => (a[group.id] ?? []).join(",") === (b[group.id] ?? []).join(","));
}

/** A chip's text: the chosen option, `words.chosen` with the count if several, or `any`. */
export function chipText(group: FilterGroup, chosen: readonly string[], language: Language, words: { any: string; chosen: string }): string {
  if (chosen.length === 0) return words.any;
  if (chosen.length > 1) return fill(words.chosen, chosen.length);
  return valueLabel(group, chosen[0] ?? "", language) ?? words.any;
}

/** A range in words, with the group's unit: "100–300 m", "≥ 100 m", or in Japanese "100m〜". */
export function rangeText(group: FilterGroup, value: string, language: Language, words: { between: string; atLeast: string; atMost: string }): string {
  const range = readRange(value);
  if (range === null) return "";
  const unit = (language === "ja" ? group.range?.unitJa : undefined) ?? group.range?.unit;
  const number = (n: number): string => (unit ? `${n}${language === "ja" ? "" : " "}${unit}` : String(n));
  if (range.from !== undefined && range.to !== undefined) return words.between.replace("{from}", String(range.from)).replace("{to}", number(range.to));
  return range.from !== undefined ? words.atLeast.replace("{from}", number(range.from)) : words.atMost.replace("{to}", number(range.to ?? 0));
}

/** The name of one chosen value: the option's, or the range in words. `undefined` when the group has neither. */
function valueLabel(group: FilterGroup, value: string, language: Language): string | undefined {
  const option = group.options.find((one) => one.value === value);
  if (option !== undefined) return optionLabel(option, language);
  return group.range === undefined ? undefined : rangeText(group, value, language, WORDS[language]) || undefined;
}

/** The names of a group's chosen values, joined for the language. Empty when nothing is chosen. */
export const chosenText = (group: FilterGroup, chosen: readonly string[], language: Language): string => chosen.map((value) => valueLabel(group, value, language) ?? value).join(language === "ja" ? "、" : ", ");

/** Whether an option's English or Japanese name, or its value, contains the text. Case and the spaces around the text do not matter. */
export function optionMatches(option: FilterOption, text: string): boolean {
  const wanted = text.trim().toLowerCase();
  return [option.label, option.labelJa ?? "", option.value].some((name) => name.toLowerCase().includes(wanted));
}

/** The option values in the order the panel shows them: as listed, or the highest count first with `sort: "count"`. Equal counts keep the listed order. */
export function optionOrder(group: FilterGroup, counts: Readonly<Record<string, number>> | undefined): string[] {
  const values = group.options.map((option) => option.value);
  return group.sort === "count" && counts !== undefined ? values.sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0)) : values;
}

/** The panel layout's chips: each chosen value that the page did not open with, as "Group: Option". */
export function activeChips(groups: readonly FilterGroup[], value: Readonly<FilterValue>, start: Readonly<FilterValue>, language: Language): { group: FilterGroup; value: string; text: string }[] {
  return groups.flatMap((group) =>
    (value[group.id] ?? [])
      .filter((chosen) => !(start[group.id] ?? []).includes(chosen))
      .map((chosen) => ({ group, value: chosen, text: `${chipLabel(group, language)}: ${valueLabel(group, chosen, language) ?? chosen}` })),
  );
}

/** The group's values after a press in the panel layout: like `toggleValue`, except that a group of one choice that the page opened with goes back to that choice instead of to nothing. */
export function panelToggle(group: FilterGroup, chosen: readonly string[], option: string, start: readonly string[] = []): string[] {
  const next = toggleValue(group, chosen, option);
  return next.length === 0 && (group.multiple !== true || group.range !== undefined) ? [...start] : next;
}

/** The count of matches: "12 of 340", or "Matches: 12" without a total, or nothing without a count. */
export function countText(count: number | undefined, total: number | undefined, words: { of: string; results: string }): string {
  if (count === undefined) return "";
  return total === undefined ? fill(words.results, count) : fill(words.of, count).replace("{total}", String(total));
}

/** Parses a group's address value, such as `jan,feb`, and cleans it with `cleanValues`. */
export const parseAddressValues = (group: FilterGroup, text: string | null | undefined): string[] => cleanValues(group, (text ?? "").split(","));

/** The values of the groups that appear in the address. A key with no value means an empty choice. */
export function readAddress(groups: readonly FilterGroup[], search: string): FilterValue {
  const found: FilterValue = {};
  for (const group of groups) {
    const text = readParam(group.id, search);
    if (text !== null) found[group.id] = parseAddressValues(group, text);
  }
  return found;
}

/**
 * Writes the value into a search string: one key per group id, values joined with commas, other parameters kept. A group still at its starting value (`start`, the choice the page opened with)
 * is left out. A group that started with a choice and is now empty is written as `id=`, so a reload does not restore the starting choice.
 */
export function writeAddress(search: string, groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>, start: Readonly<Record<string, readonly string[] | undefined>> = {}): string {
  const changes: Record<string, string> = {};
  const defaults: Record<string, string> = {};
  for (const group of groups) {
    changes[group.id] = cleanValues(group, value[group.id]).join(",");
    defaults[group.id] = cleanValues(group, start[group.id]).join(",");
  }
  return applyParams(search, changes, defaults);
}

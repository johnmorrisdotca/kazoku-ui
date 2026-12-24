// The filter bar's arithmetic: pure, so a server or a test can use it. A group is a named list of options; the value is what is chosen in each group, in the order the options are listed.
import { applyParams, readParam } from "../address-state/address.ts";
import type { Language } from "./words.ts";

/** One choice in a group. `value` is what the address and the event carry (no comma); `label` is what the reader sees, `labelJa` in Japanese. */
export interface FilterOption {
  value: string;
  label: string;
  labelJa?: string;
}

/** One filter. `id` is its key in the value and in the address. A group takes one choice unless `multiple` is true. `chipLabel` and `chipLabelJa` are a shorter name for the chip on a desk, where the full `label` is too wide; the phone's sheet and the menu keep the full one. */
export interface FilterGroup {
  id: string;
  label: string;
  labelJa?: string;
  chipLabel?: string;
  chipLabelJa?: string;
  options: readonly FilterOption[];
  multiple?: boolean;
}

/** What is chosen: the chosen values of each group, by group id. A group with nothing chosen may be left out. */
export type FilterValue = Record<string, string[]>;

/** The group's name in the reader's language: the Japanese one where there is one, else the English. */
export const groupLabel = (group: FilterGroup, language: Language): string => (language === "ja" ? group.labelJa || group.label : group.label);

/** The name on the group's chip in the reader's language: its short one where it has one, else the group's name. */
export const chipLabel = (group: FilterGroup, language: Language): string => (language === "ja" ? group.chipLabelJa || groupLabel(group, language) : group.chipLabel || group.label);

/** The option's name in the reader's language: the Japanese one where there is one, else the English. */
export const optionLabel = (option: FilterOption, language: Language): string => (language === "ja" ? option.labelJa || option.label : option.label);

/** Fills the `{n}` of a label. */
export const fill = (template: string, n: number): string => template.replace("{n}", String(n));

/** The values of `list` that are options of the group, once each, in the order of the options; one only (the first listed) for a group that is not `multiple`. */
export function cleanValues(group: FilterGroup, list: readonly string[] | null | undefined): string[] {
  const asked = new Set(list ?? []);
  const found = group.options.map((option) => option.value).filter((value, at, all) => asked.has(value) && all.indexOf(value) === at);
  if (group.multiple === true) return found;
  const first = (list ?? []).find((value) => found.includes(value));
  return first === undefined ? [] : [first];
}

/** The value with every group present, without unknown groups and values, and with at most one value in a group that is not `multiple`. Always a new object. */
export function cleanValue(groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>> | null | undefined): FilterValue {
  const clean: FilterValue = {};
  for (const group of groups) clean[group.id] = cleanValues(group, value?.[group.id]);
  return clean;
}

/** The group's values after the reader ticks `option`: added, or taken off if it was on; for a group that is not `multiple` it replaces the choice, and ticking it again leaves none. */
export function toggleValue(group: FilterGroup, chosen: readonly string[], option: string): string[] {
  if (chosen.includes(option)) return chosen.filter((value) => value !== option);
  return cleanValues(group, group.multiple === true ? [...chosen, option] : [option]);
}

/** How many groups have a choice: the number on the phone's button. */
export const countActive = (groups: readonly FilterGroup[], value: Readonly<Record<string, readonly string[] | undefined>>): number => groups.filter((group) => (value[group.id]?.length ?? 0) > 0).length;

/** Whether two values choose the same things in every group. */
export function sameValue(groups: readonly FilterGroup[], a: Readonly<Record<string, readonly string[] | undefined>>, b: Readonly<Record<string, readonly string[] | undefined>>): boolean {
  return groups.every((group) => (a[group.id] ?? []).join(",") === (b[group.id] ?? []).join(","));
}

/** What a chip says of its choice: the one chosen, `words.chosen` with the count for several, or `any`. */
export function chipText(group: FilterGroup, chosen: readonly string[], language: Language, words: { any: string; chosen: string }): string {
  if (chosen.length === 0) return words.any;
  if (chosen.length > 1) return fill(words.chosen, chosen.length);
  const option = group.options.find((one) => one.value === chosen[0]);
  return option === undefined ? words.any : optionLabel(option, language);
}

/** The values an address text says for a group: `jan,feb`, read as `cleanValues` does. */
export const parseAddressValues = (group: FilterGroup, text: string | null | undefined): string[] => cleanValues(group, (text ?? "").split(","));

/** The groups whose key the address holds (a key with nothing after it holds an empty choice), and what it says of each. */
export function readAddress(groups: readonly FilterGroup[], search: string): FilterValue {
  const found: FilterValue = {};
  for (const group of groups) {
    const text = readParam(group.id, search);
    if (text !== null) found[group.id] = parseAddressValues(group, text);
  }
  return found;
}

/**
 * A search string with the value in it: one key for each group id, the values joined with commas, other parameters kept. A group at its start (`start`, the choice the page opened with)
 * leaves its key off, and a group emptied that started with a choice is written as `id=` so a reload does not bring the start back.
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

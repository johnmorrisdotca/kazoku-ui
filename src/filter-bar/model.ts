// The filter bar's logic, pure so that a server or a test can use it. A group is a named list of options. The value is each group's chosen options, in the order they are listed.
import { applyParams, readParam } from "../address-state/address.ts";
import type { Language } from "./words.ts";

/** One choice in a group. `value` goes in the address and the event (no commas). `label` is shown to the user, and `labelJa` in Japanese. */
export interface FilterOption {
  value: string;
  label: string;
  labelJa?: string;
}

/** One filter. `id` is its key in the value and in the address. A group takes one choice unless `multiple` is true. `chipLabel` and `chipLabelJa` are a shorter name for the desktop chip, where the full `label` is too wide. The phone sheet and the menu use the full name. */
export interface FilterGroup {
  id: string;
  label: string;
  labelJa?: string;
  chipLabel?: string;
  chipLabelJa?: string;
  options: readonly FilterOption[];
  multiple?: boolean;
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

/** The values in `list` that are options of the group, without duplicates, in option order. A group that is not `multiple` keeps only the first. */
export function cleanValues(group: FilterGroup, list: readonly string[] | null | undefined): string[] {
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
  return cleanValues(group, group.multiple === true ? [...chosen, option] : [option]);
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
  const option = group.options.find((one) => one.value === chosen[0]);
  return option === undefined ? words.any : optionLabel(option, language);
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

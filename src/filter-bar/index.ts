// The filter bar without the element: groups, choices, the address and labels. Nothing here touches the DOM, so it imports on a server.
export { chipLabel, chipText, cleanValue, countActive, groupLabel, optionLabel, readAddress, readRange, toggleValue, writeAddress, type FilterChip, type FilterCounts, type FilterGroup, type FilterOption, type FilterRange, type FilterValue } from "./model.ts";
export { languageOf, WORDS, wordsFor, type FilterWords, type Language } from "./words.ts";
export const EVENT = "kazoku-filterchange";
export const TAG = "kazoku-filter-bar";

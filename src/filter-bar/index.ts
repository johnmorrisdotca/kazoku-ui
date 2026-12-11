// The filter bar without the element: groups, choices, the address and the words. Nothing here touches the DOM, so it imports on a server.
export { chipLabel, chipText, cleanValue, countActive, groupLabel, optionLabel, readAddress, toggleValue, writeAddress, type FilterGroup, type FilterOption, type FilterValue } from "./model.ts";
export { languageOf, WORDS, wordsFor, type FilterWords, type Language } from "./words.ts";
export const EVENT = "kazoku-filterchange";
export const TAG = "kazoku-filter-bar";

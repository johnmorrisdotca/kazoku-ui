// The choice buttons without the element: the options, keyboard movement, the labels and `choiceFromSelect`. That function touches the DOM only when called, so this entry imports on a server.
export { CHOICE_ADDRESS_KEY, EVENT, labelOf, LAYOUTS, moveChoice, parseLayout, parseOptions, pickValue, startValue, TAG, type ChoiceOption, type Layout } from "./choices.ts";
export { choiceFromSelect, type ChoiceFromSelectOptions } from "./select.ts";
export { languageOf, WORDS, wordsFor, type ChoiceWords, type Language } from "./words.ts";

// The choice buttons without the element: the options, how a key moves the choice, the labels, and `choiceFromSelect`, which touches the DOM only when it is called, so the entry imports on a server.
export { CHOICE_ADDRESS_KEY, EVENT, labelOf, LAYOUTS, moveChoice, parseLayout, parseOptions, pickValue, startValue, TAG, type ChoiceOption, type Layout } from "./choices.ts";
export { choiceFromSelect, type ChoiceFromSelectOptions } from "./select.ts";
export { languageOf, WORDS, wordsFor, type ChoiceWords, type Language } from "./words.ts";

// The time scrubber without the element: dates, scales and keys. Nothing here touches the DOM, so it imports on a server.
export { applyMove, clamp, clockText, coarserOf, DATE_KEY, DAY_MS, dayStart, DEFAULT_FROM, DEFAULT_TO, daysIn, fieldText, fractionOf, hasTime, HOUR_MS, INSTANT_SCALES, isoDate, isoInstant, keyMove, MINUTE_MS, momentAt, parseDate, parseInstant, partsOf, SCALES, SHORT_RANGE_MS, scaleOf, stepBy, ticksFor, utc, valueText, windowFor, type KeyMove, type Scale } from "./scale.ts";
export { languageOf, WORDS, wordsFor, type Language, type ScrubberWords } from "./words.ts";
export const EVENT = "kazoku-timechange";
export const TAG = "kazoku-time-scrubber";

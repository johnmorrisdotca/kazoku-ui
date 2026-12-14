import assert from "node:assert/strict";
import { test } from "vitest";

import { applyMove, clockText, fieldText, fractionOf, hasTime, HOUR_MS, isoDate, isoInstant, keyMove, MINUTE_MS, momentAt, parseDate, parseInstant, scaleOf, stepBy, ticksFor, utc, valueText, windowFor } from "../src/time-scrubber/scale.ts";
import { WORDS, languageOf, wordsFor } from "../src/time-scrubber/words.ts";

const d = (text: string): number => parseDate(text)!;

test("a typed date is read in the ways a reader writes it, and a date that does not exist is refused", () => {
  assert.equal(isoDate(d("2026-11-17")), "2026-11-17");
  assert.equal(isoDate(d("2026/11/17")), "2026-11-17");
  assert.equal(isoDate(d("2026年11月17日")), "2026-11-17");
  assert.equal(isoDate(d("２０２６-１１-１７")), "2026-11-17");
  assert.equal(isoDate(d("2026-11")), "2026-11-01");
  assert.equal(isoDate(d("1957")), "1957-01-01");
  assert.equal(parseDate("2026-02-30"), null);
  assert.equal(parseDate("2025-02-29"), null);
  assert.equal(isoDate(d("2024-02-29")), "2024-02-29");
  assert.equal(parseDate("2026-13-01"), null);
  assert.equal(parseDate("soon"), null);
  assert.equal(parseDate(""), null);
  assert.equal(parseDate(null), null);
});

test("years before 100 stay themselves, and the field and the spoken value are written in the reader's language", () => {
  assert.equal(partsYear(utc(33, 4, 3)), 33);
  assert.equal(fieldText(d("2026-11-17"), "en"), "2026-11-17");
  assert.equal(fieldText(d("2026-11-07"), "ja"), "2026年11月7日");
  assert.equal(valueText(d("2026-11-17"), "year", "en"), "2026");
  assert.equal(valueText(d("2026-11-17"), "month", "en"), "November 2026");
  assert.equal(valueText(d("2026-11-17"), "day", "en"), "17 November 2026");
  assert.equal(valueText(d("2026-11-17"), "day", "ja"), "2026年11月17日");
  assert.equal(valueText(d("2026-11-17"), "month", "ja"), "2026年11月");
  assert.equal(fieldText(d("2026-11-07"), "fr"), "2026-11-07");
  assert.equal(valueText(d("2026-11-17"), "year", "fr"), "2026");
  assert.equal(valueText(d("2026-11-17"), "month", "fr"), "novembre 2026");
  assert.equal(valueText(d("2026-11-17"), "day", "fr"), "17 novembre 2026");
  assert.equal(valueText(d("2026-12-01"), "day", "fr"), "1er décembre 2026");
  assert.equal(valueText(d("2026-11-17") + 9.5 * HOUR_MS, "day", "fr", true), "17 novembre 2026, 09:30 UTC");
});
function partsYear(ms: number): number {
  return new Date(ms).getUTCFullYear();
}

test("a step of a month or a year keeps the month and takes its last day when the day does not exist", () => {
  assert.equal(isoDate(stepBy(d("2026-01-31"), "month", 1)), "2026-02-28");
  assert.equal(isoDate(stepBy(d("2024-02-29"), "year", 1)), "2025-02-28");
  assert.equal(isoDate(stepBy(d("2026-01-15"), "month", -1)), "2025-12-15");
  assert.equal(isoDate(stepBy(d("2026-12-15"), "month", 1)), "2027-01-15");
  assert.equal(isoDate(stepBy(d("2026-03-01"), "day", -1)), "2026-02-28");
  assert.equal(isoDate(stepBy(d("2026-03-01"), "month", -26)), "2024-01-01");
});

test("the arrows step one of the scale and the page keys one of the next coarser scale", () => {
  const from = d("1900-01-01");
  const to = d("2100-12-31");
  const at = (key: string, scale: "year" | "month" | "day", start: string): string => isoDate(applyMove(d(start), keyMove(key, scale)!, from, to));
  assert.equal(at("ArrowRight", "day", "2026-11-17"), "2026-11-18");
  assert.equal(at("ArrowLeft", "day", "2026-11-17"), "2026-11-16");
  assert.equal(at("ArrowUp", "month", "2026-11-17"), "2026-12-17");
  assert.equal(at("ArrowDown", "year", "2026-11-17"), "2025-11-17");
  assert.equal(at("PageUp", "day", "2026-11-17"), "2026-12-17");
  assert.equal(at("PageDown", "month", "2026-11-17"), "2025-11-17");
  assert.equal(at("PageUp", "year", "2026-11-17"), "2036-11-17");
  assert.equal(at("Home", "day", "2026-11-17"), "1900-01-01");
  assert.equal(at("End", "month", "2026-11-17"), "2100-12-31");
  assert.equal(at("ArrowRight", "year", "2100-06-01"), "2100-12-31");
  assert.equal(keyMove("a", "day"), null);
});

test("the track shows the whole range, then the year, then the month, and a point on it means a year, a month or a day", () => {
  const from = d("1957-01-01");
  const to = d("2030-12-31");
  const now = d("2026-11-17");
  assert.deepEqual(windowFor(now, "year", from, to), { start: from, end: to });
  assert.equal(isoDate(windowFor(now, "month", from, to).start), "2026-01-01");
  assert.equal(isoDate(windowFor(now, "month", from, to).end), "2027-01-01");
  assert.equal(isoDate(windowFor(now, "day", from, to).end), "2026-12-01");
  assert.equal(isoDate(momentAt(0, "year", now, from, to)), "1957-11-17");
  assert.equal(isoDate(momentAt(1, "year", now, from, to)), "2030-11-17");
  assert.equal(isoDate(momentAt(0.5, "month", now, from, to)), "2026-07-17");
  assert.equal(isoDate(momentAt(0, "day", now, from, to)), "2026-11-01");
  assert.equal(isoDate(momentAt(0.999, "day", now, from, to)), "2026-11-30");
  assert.equal(isoDate(momentAt(-3, "day", now, from, to)), "2026-11-01");
  assert.equal(fractionOf(now, windowFor(now, "day", from, to)).toFixed(3), (16 / 30).toFixed(3));
  assert.equal(fractionOf(from - 1, { start: from, end: to }), 0);
});

test("the ticks stay few, whatever the range", () => {
  const long = ticksFor({ start: d("1900-01-01"), end: d("2100-12-31") }, "year", "en");
  assert.ok(long.length >= 3 && long.length <= 14, String(long.length));
  assert.equal(ticksFor({ start: d("2026-01-01"), end: d("2027-01-01") }, "month", "ja")[0]?.label, "1月");
  assert.equal(ticksFor({ start: d("2026-01-01"), end: d("2027-01-01") }, "month", "fr")[1]?.label, "févr.");
  assert.equal(ticksFor({ start: d("2026-11-17"), end: d("2026-11-18") }, "day", "fr", true).map((t) => t.label).join(" "), "17 nov. 06:00 12:00 18:00 18 nov.");
  assert.equal(ticksFor({ start: d("2026-02-01"), end: d("2026-03-01") }, "day", "en").map((t) => t.label).join(" "), "1 8 15 22");
  assert.equal(scaleOf("day"), "day");
  assert.equal(scaleOf("week"), "year");
});

test("the labels are in both languages, and a page can cover one", () => {
  assert.deepEqual(Object.keys(WORDS.en).sort(), Object.keys(WORDS.ja).sort());
  assert.deepEqual(Object.keys(WORDS.fr).sort(), Object.keys(WORDS.en).sort());
  for (const language of ["en", "ja", "fr"] as const) for (const [key, text] of Object.entries(WORDS[language])) assert.ok(text.length > 0, `${language}.${key}`);
  assert.equal(WORDS.ja.year, "年");
  assert.equal(languageOf("ja-JP"), "ja");
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf("en-CA"), "en");
  assert.equal(wordsFor("en", { field: "Jump" }).field, "Jump");
  assert.equal(wordsFor("en", { field: "Jump" }).slider, "Date slider");
});

const t = (text: string): number => parseInstant(text)!;

test("an instant is read with or without a time, in UTC unless an offset says otherwise, and a time that does not exist is refused", () => {
  assert.equal(isoInstant(t("2026-11-17")), "2026-11-17T00:00:00Z");
  assert.equal(isoInstant(t("2026-11-17T09:30")), "2026-11-17T09:30:00Z");
  assert.equal(isoInstant(t("2026-11-17T09:30:15Z")), "2026-11-17T09:30:15Z");
  assert.equal(isoInstant(t("2026-11-17 09:30 UTC")), "2026-11-17T09:30:00Z");
  assert.equal(isoInstant(t("2026-11-17T18:30+09:00")), "2026-11-17T09:30:00Z");
  assert.equal(isoInstant(t("2026-11-17T04:30-0500")), "2026-11-17T09:30:00Z");
  assert.equal(isoInstant(t("2026年11月17日 9:30")), "2026-11-17T09:30:00Z");
  assert.equal(isoInstant(t("２０２６-１１-１７ ０９：３０")), "2026-11-17T09:30:00Z");
  assert.equal(isoInstant(t("2011-07-08T15:29:00.5Z")), "2011-07-08T15:29:00Z");
  assert.equal(parseInstant("2026-11-17T24:00"), null);
  assert.equal(parseInstant("2026-11-17T09:60"), null);
  assert.equal(parseInstant("2026-02-30T09:30"), null);
  assert.equal(parseInstant("soon"), null);
  assert.equal(parseInstant(null), null);
  assert.equal(hasTime("2026-11-17T09:30:00Z"), true);
  assert.equal(hasTime("2026-11-17"), false);
  assert.equal(hasTime(null), false);
});

test("a day-only range reads, steps and shows exactly as before", () => {
  assert.equal(parseDate("2026-11-17T09:30"), null);
  assert.equal(scaleOf("hour"), "year");
  assert.equal(scaleOf("minute"), "year");
  assert.equal(fieldText(d("2026-11-17"), "en"), "2026-11-17");
  assert.equal(valueText(d("2026-11-17"), "day", "en"), "17 November 2026");
  assert.equal(stepBy(d("2026-01-31") + 5 * HOUR_MS, "month", 1), d("2026-02-28"));
  assert.equal(momentAt(0.5, "day", d("2026-11-17") + 5 * HOUR_MS, d("1957-01-01"), d("2030-12-31")), d("2026-11-16"));
  assert.deepEqual(windowFor(d("2026-11-17"), "day", d("2026-11-10"), d("2026-11-20")), { start: d("2026-11-01"), end: d("2026-12-01") });
});

test("an instant range has an hour and a minute scale, and they step and page as the day ones do", () => {
  assert.equal(scaleOf("hour", true), "hour");
  assert.equal(scaleOf("minute", true), "minute");
  assert.equal(scaleOf("week", true), "year");
  const from = t("2011-07-08T15:29:00Z");
  const to = t("2011-07-21T09:57:00Z");
  const at = t("2011-07-08T15:29:00Z");
  assert.equal(isoInstant(applyMove(at, keyMove("ArrowRight", "minute")!, from, to, true)), "2011-07-08T15:30:00Z");
  assert.equal(isoInstant(applyMove(at, keyMove("PageUp", "minute")!, from, to, true)), "2011-07-08T16:29:00Z");
  assert.equal(isoInstant(applyMove(at, keyMove("ArrowRight", "hour")!, from, to, true)), "2011-07-08T16:29:00Z");
  assert.equal(isoInstant(applyMove(at, keyMove("PageUp", "hour")!, from, to, true)), "2011-07-09T15:29:00Z");
  assert.equal(isoInstant(applyMove(at, keyMove("ArrowLeft", "minute")!, from, to, true)), "2011-07-08T15:29:00Z");
  assert.equal(isoInstant(applyMove(at, keyMove("End", "day")!, from, to, true)), "2011-07-21T09:57:00Z");
  assert.equal(stepBy(t("2026-01-31T09:30"), "month", 1, true), t("2026-02-28T09:30"));
  assert.equal(stepBy(t("2024-02-29T23:59"), "year", 1, true), t("2025-02-28T23:59"));
  assert.equal(stepBy(t("2026-03-01T09:30"), "day", -1, true), t("2026-02-28T09:30"));
});

test("an instant range shows only what it holds at each scale, and a point on the track keeps the finer parts", () => {
  const from = t("2011-07-08T15:29:00Z");
  const to = t("2011-07-21T09:57:00Z");
  const now = t("2011-07-12T06:41:20Z");
  assert.deepEqual(windowFor(now, "day", from, to, true), { start: from, end: to });
  assert.deepEqual(windowFor(now, "hour", from, to, true), { start: t("2011-07-12"), end: t("2011-07-13") });
  assert.deepEqual(windowFor(now, "minute", from, to, true), { start: t("2011-07-12T06:00"), end: t("2011-07-12T07:00") });
  assert.deepEqual(windowFor(t("2011-07-08T15:40"), "hour", from, to, true), { start: from, end: t("2011-07-09") });
  assert.equal(isoInstant(momentAt(0.5, "hour", now, from, to, true)), "2011-07-12T12:41:20Z");
  assert.equal(isoInstant(momentAt(0.25, "minute", now, from, to, true)), "2011-07-12T06:15:20Z");
  assert.equal(isoInstant(momentAt(0.5, "day", now, from, to, true)), "2011-07-15T06:41:20Z");
  assert.equal(momentAt(0, "day", now, from, to, true), from);
  assert.equal(isoInstant(momentAt(1, "day", now, from, to, true)), "2011-07-21T06:41:20Z");
});

test("the time of day shows in the field and is spoken, and the ticks of a short stretch sit on round times", () => {
  const at = t("2026-11-17T09:05:00Z");
  assert.equal(clockText(at), "09:05");
  assert.equal(clockText(t("2026-11-17T09:05:07Z")), "09:05:07");
  assert.equal(fieldText(at, "en", true), "2026-11-17 09:05 UTC");
  assert.equal(fieldText(at, "ja", true), "2026年11月17日 9:05 UTC");
  assert.equal(parseInstant(fieldText(at, "en", true)), at);
  assert.equal(parseInstant(fieldText(at, "ja", true)), at);
  assert.equal(valueText(at, "minute", "en", true), "17 November 2026, 09:05 UTC");
  assert.equal(valueText(at, "year", "en", true), "17 November 2026, 09:05 UTC");
  assert.equal(valueText(at, "hour", "ja", true), "2026年11月17日 9:05 UTC");
  const hours = ticksFor({ start: t("2026-11-17T00:00"), end: t("2026-11-18T00:00") }, "hour", "en", true);
  assert.equal(hours.map((tick) => tick.label).join(" "), "17 Nov 06:00 12:00 18:00 18 Nov");
  const minutes = ticksFor({ start: t("2026-11-17T09:00"), end: t("2026-11-17T10:00") }, "minute", "ja", true);
  assert.equal(minutes.map((tick) => tick.label).join(" "), "09:00 09:10 09:20 09:30 09:40 09:50 10:00");
  const week = ticksFor({ start: t("2026-11-01"), end: t("2026-12-01") }, "day", "en", true);
  assert.equal(week.map((tick) => tick.label).join(" "), "1 8 15 22 29");
  for (const [start, end] of [["2026-11-17T09:00:00Z", "2026-11-17T09:00:30Z"], ["2026-11-17", "2026-11-19T20:00"], ["2026-11-17T00:00", "2026-11-17T00:01"]]) {
    const ticks = ticksFor({ start: t(start!), end: t(end!) }, "year", "en", true);
    assert.ok(ticks.length >= 1 && ticks.length <= 8, `${start} ${ticks.length}`);
  }
  assert.ok(MINUTE_MS === 60_000);
});

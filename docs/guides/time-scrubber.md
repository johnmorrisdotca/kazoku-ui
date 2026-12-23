---
title: Time scrubber
section: how-to
order: 31
description: A date slider that goes from years down to days, or to a minute for a range of instants, with a date field, for a replay bar or any view that moves through time; arrow keys, Page keys, a mouse, a finger, English and Japanese.
---

`<kazoku-time-scrubber>` is a slider over a range of dates and a field to type one. It moves nothing itself: the page listens for `kazoku-timechange` and shows that day.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/time-scrubber/define";
</script>

<kazoku-time-scrubber from="1957-10-04" to="2030-12-31" value="2026-11-17" address></kazoku-time-scrubber>
```

## From years down to days

A range of seventy years cannot be dragged to a single day on a phone, so the slider has three scales, and the Year, Month and Day buttons choose one.

| Scale | The track shows | One arrow key | Page Up and Page Down |
| --- | --- | --- | --- |
| Year | the whole range | one year | ten years |
| Month | the current year | one month | one year |
| Day | the current month | one day | one month |

A press or a drag on the track picks the year, month or day under the pointer and does not change the smaller units (a drag at the Month scale does not change the day). Home and End go to the first and last day of the range. A step that lands past the end of a month (31 January plus a month) takes the month's last day. Nothing needs hover, and a drag works with a mouse, a finger or a pen.

## The date field

The field accepts `2026-11-17`, `2026/11/17`, `2026年11月17日`, `2026-11` (the 1st) and `2026` (1 January), full-width digits too. Enter, or leaving the field, applies it. A date that does not exist (`2026-02-30`) is rejected with a message, and the text stays in the field; Escape restores the date. A date outside the range is moved to the nearest end of the range. `no-field` leaves the field out.

## Instants, down to a minute

A range that has a time of day in `from` or `to` is a range of instants: `<kazoku-time-scrubber from="2011-07-08T15:29:00Z" to="2011-07-21T09:57:00Z" scale="hour" address address-key="moment">`. The `instant` attribute turns it on for a range of whole days too. A range without either behaves exactly as before.

- `value`, the field and the address take a time too: `2011-07-08T15:29:00Z`, `2011-07-08 15:29`, `2011-07-08T18:29+03:00`. A time with no offset is UTC. The time of day is always shown in UTC.
- There are two more scales, Hour and Minute. An arrow key steps one hour or one minute, and Page Up and Page Down one day or one hour. At the Hour scale the track shows the day, and at the Minute scale the hour, so a finger can reach a minute.
- The track shows only the range, at every scale: a mission of eight days fills it at the Day scale.
- The field always shows the time of day (`2026-11-17 09:30 UTC`). The spoken value does too (`17 November 2026, 09:30 UTC`) at the Hour and Minute scales, and at every scale when the range is shorter than three days. The ticks are then round times of day (every 6 hours, every 10 minutes), and midnight is named by its date.
- `kazoku-timechange` has `instant` (`2011-07-08T15:29:00Z`) beside `value`, which is the instant in milliseconds. With `address`, the instant is written as `moment=2011-07-08T15:29:00Z` (the colons are percent-encoded in the address).

The Year, Month and Day scales keep the time of day when they move, so a press on the track at the Day scale changes the day and nothing else.

## Attributes and events

`from` and `to` are the range (1900-01-01 to 2100-12-31 if left out). `value` is the day and `scale` is `year`, `month` or `day`. `address` writes the day as `date=2026-11-17` and the scale as `date-scale=day` (`address-key` renames the first; the scale follows it as `<key>-scale`). `label` names the whole control. The element also has the properties `value` (milliseconds, UTC midnight) and `scale`, and `words` for your own labels.

The `detail` of `kazoku-timechange` is `{ value, date, instant, scale, reason }`. `reason` is `init`, `user` or `set`. It bubbles and crosses shadow roots.

The slider is `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow` in milliseconds and an `aria-valuetext` with the date at the current scale (`2026`, `November 2026`, `17 November 2026`; `2026年11月17日` in Japanese).

## In the replay bar

Add `scrub` to `<kazoku-replay-bar>` and the slider appears on a line under the buttons: `range-from` and `range-to` are the range, `date` the day, `date-scale` the scale. Moving it never plays, pauses or restarts the replay, and the page gets the same `kazoku-timechange`.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/replay-bar/define";
</script>

<kazoku-replay-bar scrub range-from="1957-10-04" range-to="2030-12-31" date="2026-11-17" address></kazoku-replay-bar>
```

## Imports

| Import | What it is |
| --- | --- |
| `time-scrubber/define` | Runs `defineTimeScrubber()`, which registers `<kazoku-time-scrubber>` only when the name is free. |
| `time-scrubber/element` | The class `TimeScrubberElement`, to register it yourself. |
| `time-scrubber` | Pure functions, with no DOM: reading and writing a date (`parseDate`, `isoDate`, `fieldText`, `valueText`, `partsOf`, `daysIn`) or an instant (`parseInstant`, `isoInstant`, `clockText`, `hasTime`, `dayStart`), stepping it (`stepBy`, `keyMove`, `applyMove`, `coarserOf`), the track (`windowFor`, `fractionOf`, `momentAt`, `ticksFor`), the scales (`SCALES`, `INSTANT_SCALES`, `scaleOf`), the defaults (`DATE_KEY` is `date`, `DEFAULT_FROM`, `DEFAULT_TO`, `DAY_MS`, `HOUR_MS`, `MINUTE_MS`, `SHORT_RANGE_MS`, the length under which an instant range shows the time of day everywhere) and the words. |

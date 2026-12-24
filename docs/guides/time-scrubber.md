---
title: Time scrubber
section: how-to
order: 31
description: A date slider that zooms from years to days, or to minutes for a range of instants, with a date field. For a replay bar or any view that moves through time; works with keys, mouse and touch, in English and Japanese.
---

`<kazoku-time-scrubber>` is a slider over a range of dates, with a field for typing one. It does not move anything itself: your page listens for `kazoku-timechange` and shows that day.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/time-scrubber/define";
</script>

<kazoku-time-scrubber from="1957-10-04" to="2030-12-31" value="2026-11-17" address></kazoku-time-scrubber>
```

## From years down to days

Nobody can drag to one day in a range of seventy years on a phone, so the slider has three scales, chosen with the Year, Month and Day buttons.

| Scale | The track shows | One arrow key | Page Up and Page Down |
| --- | --- | --- | --- |
| Year | the whole range | one year | ten years |
| Month | the current year | one month | one year |
| Day | the current month | one day | one month |

Pressing or dragging on the track picks the year, month or day under the pointer and keeps the smaller units (dragging at the Month scale does not change the day). Home and End go to the first and last day of the range. A step past the end of a month (31 January plus a month) lands on the month's last day. Nothing depends on hover, and dragging works with a mouse, finger or pen.

## The date field

The field accepts `2026-11-17`, `2026/11/17`, `2026年11月17日`, `2026-11` (the 1st) and `2026` (1 January), including full-width digits. Press Enter or leave the field to apply. A date that does not exist (`2026-02-30`) shows a message and stays in the field; Escape restores the current date. A date outside the range is moved to the nearer end. `no-field` removes the field.

## Instants, down to a minute

If `from` or `to` includes a time of day, the range is a range of instants: `<kazoku-time-scrubber from="2011-07-08T15:29:00Z" to="2011-07-21T09:57:00Z" scale="hour" address address-key="moment">`. The `instant` attribute also turns on instants when `from` and `to` are plain dates. Without either, the scrubber works in whole days as before.

- `value`, the field and the address also accept a time: `2011-07-08T15:29:00Z`, `2011-07-08 15:29`, `2011-07-08T18:29+03:00`. A time without an offset is UTC, and times are always shown in UTC.
- There are two more scales, Hour and Minute. An arrow key steps one hour or one minute, and Page Up and Page Down one day or one hour. The track shows a day at the Hour scale and an hour at the Minute scale, so that a finger can pick a single minute.
- At every scale the track stops at `from` and `to`, so an eight-day mission fills it at the Day scale.
- The field always shows the time of day (`2026-11-17 09:30 UTC`). The spoken value includes it (`17 November 2026, 09:30 UTC`) at the Hour and Minute scales, and at every scale if the range is shorter than three days. In that case the ticks mark round times (every 6 hours or every 10 minutes), and midnight is labelled with its date.
- `kazoku-timechange` includes `instant` (`2011-07-08T15:29:00Z`) as well as `value`, the same instant in milliseconds. With `address`, the instant is written as `moment=2011-07-08T15:29:00Z` (the colons are percent-encoded in the address).

At the Year, Month and Day scales the time of day is kept, so pressing the track at the Day scale changes only the day.

## Attributes and events

`from` and `to` set the range (1900-01-01 to 2100-12-31 by default). `value` is the day, and `scale` is `year`, `month` or `day`. `address` stores them as `date=2026-11-17` and `date-scale=day`; `address-key` renames the first, and the scale's key is then `<key>-scale`. `label` names the whole control. The element also has the properties `value` (milliseconds at UTC midnight) and `scale`, and `words` for your own labels.

The `detail` of `kazoku-timechange` is `{ value, date, instant, scale, reason }`. `reason` is `init`, `user` or `set`. It bubbles and crosses shadow roots.

The slider is `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow` in milliseconds and an `aria-valuetext` with the date at the current scale (`2026`, `November 2026`, `17 November 2026`; `2026年11月17日` in Japanese).

## In the replay bar

Add `scrub` to `<kazoku-replay-bar>` to show the slider on a line below the buttons. `range-from` and `range-to` set the range, `date` the day and `date-scale` the scale. Moving the slider never plays, pauses or restarts the replay, and your page receives the same `kazoku-timechange`.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/replay-bar/define";
</script>

<kazoku-replay-bar scrub range-from="1957-10-04" range-to="2030-12-31" date="2026-11-17" address></kazoku-replay-bar>
```

## Imports

| Import | Contents |
| --- | --- |
| `time-scrubber/define` | Runs `defineTimeScrubber()`, which registers `<kazoku-time-scrubber>` unless the name is already registered. |
| `time-scrubber/element` | The class `TimeScrubberElement`, to register it yourself. |
| `time-scrubber` | Pure functions with no DOM code, for dates (`parseDate`, `isoDate`, `fieldText`, `valueText`, `partsOf`, `daysIn`), instants (`parseInstant`, `isoInstant`, `clockText`, `hasTime`, `dayStart`), stepping (`stepBy`, `keyMove`, `applyMove`, `coarserOf`), the track (`windowFor`, `fractionOf`, `momentAt`, `ticksFor`) and the scales (`SCALES`, `INSTANT_SCALES`, `scaleOf`). Also the defaults (`DATE_KEY` is `date`, `DEFAULT_FROM`, `DEFAULT_TO`, `DAY_MS`, `HOUR_MS`, `MINUTE_MS` and `SHORT_RANGE_MS`, below which an instant range shows the time of day everywhere) and the labels. |

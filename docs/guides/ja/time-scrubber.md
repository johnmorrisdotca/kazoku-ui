---
title: 時間スクラバー
section: how-to
order: 31
description: 年から日まで（時刻つきの範囲では分まで）動かせる日付スライダーと、日付の入力欄です。リプレイバーや、時間とともに動くビューに使えます。矢印キー、Page Up / Page Down、マウス、指で操作でき、英語と日本語に対応します。
---

[English](../time-scrubber.md)

`<kazoku-time-scrubber>`は、範囲の中から日付を選ぶスライダーと、日付の入力欄です。要素自身は何も動かしません。ページが`kazoku-timechange`イベントを受け取り、その日を表示します。

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/time-scrubber/define";
</script>

<kazoku-time-scrubber from="1957-10-04" to="2030-12-31" value="2026-11-17" address></kazoku-time-scrubber>
```

## 年から日まで

70年にわたる範囲を、スマートフォンで1日単位までドラッグして合わせるのは無理があります。そこでスライダーには3つの刻みがあり、「年」「月」「日」のボタンで選びます。

| 刻み | トラックに表示される範囲 | 矢印キー1回 | Page Up / Page Down |
| --- | --- | --- | --- |
| 年 | 範囲全体 | 1年 | 10年 |
| 月 | 選んだ日付の年 | 1か月 | 1年 |
| 日 | 選んだ日付の月 | 1日 | 1か月 |

トラックを押すかドラッグすると、ポインターの位置にある年、月、または日が選ばれ、それより細かい部分は保たれます（「月」の刻みでドラッグしても日は変わりません）。HomeとEndで、範囲の最初の日と最後の日へ移ります。月末を越える移動は、移動先の月の最終日になります（1月31日の1か月後は2月の最終日）。ホバーが必要な操作はなく、ドラッグはマウス、指、ペンのどれでもできます。

## 日付の入力欄

`2026-11-17`、`2026/11/17`、`2026年11月17日`、`2026-11`（1日として）、`2026`（1月1日として）を読み取ります。全角の数字も使えます。Enterを押すか欄を離れると反映されます。存在しない日付（`2026-02-30`）は、メッセージを出して受け付けず、入力した文字はそのまま残ります。Escapeで元の日付に戻ります。範囲の外の日付は、いちばん近い端に寄せられます。`no-field`で入力欄を省けます。

## 分まで：時刻つきの範囲

`from`か`to`に時刻が入っていると、範囲は日ではなく時刻（瞬間）の範囲になります：`<kazoku-time-scrubber from="2011-07-08T15:29:00Z" to="2011-07-21T09:57:00Z" scale="hour" address address-key="moment">`。日単位の範囲でも、`instant`属性を付ければ同じ扱いになります。どちらもない範囲は、これまでとまったく同じに動きます。

- `value`、入力欄、アドレスも時刻を受け付けます：`2011-07-08T15:29:00Z`、`2011-07-08 15:29`、`2011-07-08T18:29+03:00`。オフセットのない時刻はUTCとして読みます。表示する時刻はいつもUTCです。
- 「年」「月」「日」に、「時」と「分」が加わります。矢印キー1回で1時間または1分、Page Up / Page Downで1日または1時間動きます。「時」の刻みではトラックが1日、「分」の刻みでは1時間を表すので、指でも1分まで合わせられます。
- トラックは、どの刻みでも範囲に含まれる部分だけを表示します。8日間のミッションなら、「日」の刻みでトラックいっぱいに広がります。
- 入力欄にはいつも時刻が表示されます（`2026年11月17日 9:30 UTC`）。読み上げにも、「時」「分」の刻みでは時刻が付き、範囲が3日より短いときはどの刻みでも付きます。このとき目盛りは区切りのよい時刻（6時間ごと、10分ごとなど）になり、0時には日付が表示されます。
- `kazoku-timechange`は、瞬間をミリ秒で表した`value`のほかに、`instant`（`2011-07-08T15:29:00Z`）も持ちます。`address`を付けると、瞬間は`moment=2011-07-08T15:29:00Z`のようにアドレスに残ります（コロンはアドレス上ではパーセントエンコードされます）。

「年」「月」「日」の刻みは、動いても時刻を保ちます。「日」の刻みでトラックを押すと、日だけが変わります。

## 属性とイベント

`from`と`to`が範囲です（省くと1900-01-01から2100-12-31）。`value`がその日、`scale`は`year`、`month`、`day`のどれかです。`address`を付けると、日が`date=2026-11-17`、刻みが`date-scale=day`としてアドレスに残ります（`address-key`で前者の名前を変えられ、刻みは`<キー>-scale`になります）。`label`は全体の名前です。プロパティの`value`（ミリ秒、UTCの0時）と`scale`、自分のラベルを渡す`words`もあります。

`kazoku-timechange`イベントは`{ value, date, instant, scale, reason }`を持ちます。`reason`は`init`、`user`、`set`のどれかです。イベントはバブリングし、シャドウルートも越えます。

スライダーは`role="slider"`で、`aria-valuemin`、`aria-valuemax`、`aria-valuenow`はミリ秒です。`aria-valuetext`は選択中の刻みに合わせた日付を読み上げます（`2026年`、`2026年11月`、`2026年11月17日`）。

## リプレイバーの中で

`<kazoku-replay-bar>`に`scrub`を付けると、ボタンの下の行にスライダーが入ります。`range-from`と`range-to`が範囲、`date`がその日、`date-scale`が刻みです。動かしても、再生も一時停止も最初に戻ることも起こらず、ページは同じ`kazoku-timechange`を受け取ります。

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/replay-bar/define";
</script>

<kazoku-replay-bar scrub range-from="1957-10-04" range-to="2030-12-31" date="2026-11-17" address></kazoku-replay-bar>
```

## 部品

| インポート | 中身 |
| --- | --- |
| `time-scrubber/define` | `defineTimeScrubber()`を実行します。名前が空いているときだけ`<kazoku-time-scrubber>`を登録します。 |
| `time-scrubber/element` | クラス`TimeScrubberElement`。自分で登録したいときに使います。 |
| `time-scrubber` | DOMを使わない部分：日付の読み書き（`parseDate`、`isoDate`、`fieldText`、`valueText`、`partsOf`、`daysIn`）と時刻の読み書き（`parseInstant`、`isoInstant`、`clockText`、`hasTime`、`dayStart`）、日付の移動（`stepBy`、`keyMove`、`applyMove`、`coarserOf`）、トラック（`windowFor`、`fractionOf`、`momentAt`、`ticksFor`）、刻み（`SCALES`、`INSTANT_SCALES`、`scaleOf`）、既定値（`DATE_KEY`は`date`、`DEFAULT_FROM`、`DEFAULT_TO`、`DAY_MS`、`HOUR_MS`、`MINUTE_MS`、`SHORT_RANGE_MS`：これより短い時刻つきの範囲では、どの刻みでも時刻を表示する長さ）と、ラベル。 |

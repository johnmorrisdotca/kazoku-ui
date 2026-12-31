---
title: 絞り込みバー
section: how-to
order: 33
description: 一覧の絞り込みです。パソコンでは項目ごとのチップ、スマートフォンでは「絞り込み」ボタンと下から出るシートで選べます。選択はアドレスに残り、英語と日本語に対応します。
---

[English](../filter-bar.md)

`<kazoku-filter-bar>`は、一覧の上に並ぶ絞り込みの列です。要素自身は何も絞り込みません。ページが項目（グループ）を渡し、`kazoku-filterchange`イベントを受け取って、一致するものを表示します。

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/filter-bar/define";
</script>

<kazoku-filter-bar id="bar" address></kazoku-filter-bar>

<script type="module">
  const bar = document.getElementById("bar");
  const showMatches = (chosen) => document.querySelectorAll("li").length; // your page draws its list and says how many match
  bar.groups = [
    { id: "month", label: "Month", labelJa: "月", multiple: true, options: [{ value: "jan", label: "Jan", labelJa: "1月" }, { value: "feb", label: "Feb", labelJa: "2月" }] },
    { id: "kind", label: "Kind", labelJa: "種類", options: [{ value: "animal", label: "Animal", labelJa: "動物" }, { value: "person", label: "Person", labelJa: "人" }] },
  ];
  bar.addEventListener("kazoku-filterchange", (event) => {
    const { value } = event.detail; // { month: ["jan"], kind: [] }
    bar.resultCount = showMatches(value); // the number on the phone's "Show N" button
  });
</script>
```

## パソコンの場合

項目ごとに小さなチップが並び、選んだ内容が表示されます。「月: 指定なし」「月: 1月」「月: 2件選択中」のように読めます。チップを押すと、チェックを付けられる選択肢のメニューが開きます。メニューボタンの一般的なパターンに従います。

| キー | 動作 |
| --- | --- |
| チップで↓または↑ | メニューを開き、最初または最後の選択肢に移動 |
| メニュー内の矢印キー、Home、End | 選択肢の間を移動 |
| 選択肢でSpaceまたはEnter | チェックを付ける、または外す。メニューは開いたままなので、選択を重ねられます |
| Escape | メニューを閉じて、フォーカスをチップに戻す |
| Tab、またはメニューの外をクリック | メニューを閉じる |

メニューが画面の右端からはみ出す場合は、チップから左向きに開きます。選択肢が6つを超える項目は、メニューが格子状になります。チップの高さは、指で使うときは44px、マウスのときは36pxです。

## スマートフォンの場合

幅が700px以下になると、チップの代わりに「絞り込み」ボタンが1つだけ表示されます。ボタンには、選択中の項目の数がバッジで付きます。押すと下からシートが開きます（`role="dialog"`のモーダルで、フォーカスはシートの中に留まり、閉じるとボタンに戻ります）。シートには、項目ごとに切り替えボタンの列が並びます。下には「すべて解除」「閉じる」と、「N件を表示」ボタンがあります。Nはページが渡す`resultCount`の数です。Escape、「閉じる」、「N件を表示」、暗い背景の部分を押すと、シートが閉じます。チップとシートは、同じ選択を共有します。

## グループと値

グループは`{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple?, limit?, find?, sort?, folded?, range? }`です。`limit`、`find`、`sort`、`folded`と範囲の数値欄は、パネル表示で使います。`chipLabel`と`chipLabelJa`は、パソコンの表示でチップにだけ使う短い名前です。名前が長くて、チップの幅に収まらないグループに付けます（たとえば、シートでは`Best month`、チップでは`Month`）。スマートフォンのシートと、チップから開くメニューの名前は、`label`のままです。付けないグループでは、チップにも`label`が表示されます。`multiple`がtrueでなければ、選べるのは1つだけです。1つだけ選ぶグループで選択済みの選択肢をもう一度押すと、選択が外れます。選択肢の`value`はイベントとアドレスに入る値なので、カンマを含めないでください。日本語名のないグループは、英語名を表示します。

`value`は、グループごとに選ばれた値を入れたオブジェクトです。たとえば`{ month: ["jan", "feb"], kind: [] }`のようになり、値は常に選択肢の並び順です。`value`（または`groups`）を設定すると、グループが認める値だけが残り、バーが描き直されて、変更が通知されます。最初から選択済みにしたいページは、`groups`より先に`value`を設定します。

## アドレスに残す

`address`属性を付けると、選択はグループのidごとに1つのキーで、値をカンマでつないで残ります。たとえば`?month=jan,feb&kind=animal`です。アドレスはバーの起動時に読まれ、ほかのパラメーターはそのまま残り、選択のないグループはキーが消えます。ページが選択済みで開いたグループをユーザーが解除した場合は、再読み込みで最初の選択に戻らないよう、`kind=`のようにキーだけが残ります。

## パネル表示

`layout="panel"`を指定すると、どの幅でも同じ形になります。

- 1行目に、ページの検索欄、「絞り込み」ボタン（チップの数がバッジで付きます）、件数（「340件中12件」）、「すべて解除」が並びます。「すべて解除」は、何か指定しているときだけ表示されます。
- 選んだ条件は、その下にチップで並びます。チップを押すと、その条件が外れます。
- 「絞り込み」で開くパネルが1つあります。グループごとに1行で、名前の横に、件数の付いた切り替えボタンが並びます。件数が0で選んでいない選択肢は押せません。Escapeでパネルを閉じ、「絞り込み」ボタンに戻ります。

レイアウトは、画面ではなく部品そのものの幅に合わせて変わります。幅のせまいサイドの列に置くと、グループの名前は選択肢の上に移ります。

```html
<kazoku-filter-bar id="bar" layout="panel" address>
  <input type="search" slot="search" aria-label="Search" placeholder="Search" />
</kazoku-filter-bar>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/filter-bar/define";
  import { readRange } from "@johnmorrisdotca/kazoku-ui/filter-bar";

  const bar = document.querySelector("#bar");
  const search = bar.querySelector("input");
  const things = [{ name: "Old tower", type: "tower", height: 80 }, { name: "New bridge", type: "bridge", height: 210 }];
  const types = ["tower", "bridge"];

  function show() {
    const { type, height } = bar.value;
    const { from = 0, to = Infinity } = readRange(height[0] ?? "") ?? {};
    const named = things.filter((thing) => thing.name.toLowerCase().includes(search.value.toLowerCase()));
    const tall = named.filter((thing) => thing.height >= from && thing.height <= to);
    const found = tall.filter((thing) => type.length === 0 || type.includes(thing.type));
    bar.resultCount = found.length;
    bar.totalCount = things.length;
    bar.counts = { type: Object.fromEntries(types.map((one) => [one, tall.filter((thing) => thing.type === one).length])) };
    bar.extraChips = search.value ? [{ id: "search", label: `Search: ${search.value}` }] : [];
  }

  bar.groups = [
    { id: "type", label: "Type", multiple: true, options: types.map((value) => ({ value, label: value })) },
    { id: "height", label: "Height", range: { min: 0, max: 900, unit: "m" }, options: [] },
  ];
  bar.addEventListener("kazoku-filterchange", (event) => {
    if (event.detail.cleared || event.detail.removed === "search") search.value = "";
    show();
  });
  search.addEventListener("input", show);
  show();
</script>
```

一覧を絞り込むのも、件数を数えるのもページです。あるグループの件数は、ほかの条件をすべて使い、そのグループの選択だけを外して数えます。そうすると、同じグループのほかの選択肢も選べるままになります。

### 範囲

`range`のあるグループには、「下限」と「上限」の2つの数値欄が付きます。`options`はよく使う選択肢で、`[]`でもかまいません。

```js
const year = {
  id: "year", label: "Built", labelJa: "完成",
  range: { min: 1900, max: 2030, unitJa: "年" },
  options: [{ value: "-1979", label: "Before 1980" }, { value: "1980-1999", label: "1980 to 1999" }],
};
```

| 項目 | 動作 |
| --- | --- |
| `min`、`max` | 数値欄に設定し、空欄の見本としても表示します。目安なので、範囲の外の数もそのまま使います |
| `digits` | 数の桁数。年なら4です。桁が足りない間は使わず、欄を離れたときにそのことを表示します |
| `fromPlaceholder`、`toPlaceholder` | 空欄に表示する別の文字 |
| `unit`、`unitJa` | 数値欄の後ろとチップに付ける単位（`m`など）。日本語では`unitJa`を使います |

このグループの値は1つだけです。選択肢の`value`か、`from-to`、`from-`、`-to`の形の範囲で、アドレスでは`height=100-300`のようになります。`multiple`は使いません。`value`が範囲の形の選択肢を押すと、その範囲が数値欄に入ります。同じ数を入力すると、その選択肢が選ばれます。数値欄は入力するたびに反映されます。数は0以上です。`readRange("100-")`は`{ from: 100 }`を返します。

Enterを押すか欄を離れたときに下限が上限より大きいと、欄の下に理由を表示し、そのグループの範囲は使いません。数を入れ替えることはありません。アドレスにそのような範囲があるときも使いません。数値欄にはその数が入り、理由も表示されます。

### 多い選択肢と、ページ独自の行

グループは、最初の10個（または`limit`の数）と、それより後ろで選んでいるものを表示し、残りは「もっと見る」ボタンで開きます。選択肢が多いときは、次の3つも使えます。

| 項目 | 動作 |
| --- | --- |
| `find: true` | 選択肢の数が表示の上限（`limit`）より多いグループに、検索欄を付けます。「もっと見る」で隠れているものも含めて、英語名、日本語名、`value`から探します |
| `sort: "count"` | `counts`の件数が多い選択肢から順に並べます。件数が同じものは、元の順番のままです |
| `folded: true` | グループを、最後の行「その他の条件」のボタンにします。ボタンを押すと、そのグループの行が開閉します。開くのは一度に1つだけです。選んだものは「屋根: 瓦」のようにボタンに表示します |

```js
const city = {
  id: "city", label: "City", labelJa: "都市", multiple: true,
  limit: 2, find: true, sort: "count",
  options: [{ value: "tokyo", label: "Tokyo", labelJa: "東京" }, { value: "osaka", label: "Osaka", labelJa: "大阪" }, { value: "nara", label: "Nara", labelJa: "奈良" }],
};
const roof = { id: "roof", label: "Roof", labelJa: "屋根", folded: true, options: [{ value: "tile", label: "Tile", labelJa: "瓦" }] };
```

並べ替えのボタンなど、ページ独自の操作は`slot="panel"`でパネルの最後に置けます。

### 最初から選んであるグループ

`groups`より先に`value`を設定します（例：`{ status: ["standing"] }`）。この選択はチップになりません。「すべて解除」はこの状態に戻します。1つだけ選ぶグループでは、選択中の選択肢を押したときや、別の選択のチップを外したときも、この選択に戻ります。

## 属性、プロパティ、イベント

| 名前 | 動作 |
| --- | --- |
| `groups` | 上で説明した項目の一覧。プロパティのみ |
| `value` | グループのidごとの選択。プロパティのみ。読むとコピーが返ります |
| `resultCount` | 一致した件数。シートの「N件を表示」ボタンと、パネル表示の1行目に出ます。ないときは、ボタンが「結果を表示」になり、件数は出ません。プロパティのみ |
| `layout` | `panel`でパネル表示。省略すると、チップとシートになります |
| `totalCount` | パネル表示の全体の件数（「340件中」の部分）。プロパティのみ |
| `counts` | パネル表示の選択肢ごとの件数。`{ groupId: { value: n } }`の形です。載っているグループでは、載っていない選択肢は0件になります。プロパティのみ |
| `extraChips` | パネル表示で、ページが持つ条件を示すチップ。`[{ id, label, labelJa? }]`の形です。プロパティのみ |
| `open` | パネル表示で、パネルが開いている状態 |
| `slot="search"`、`slot="panel"` | パネル表示の、ページの検索欄と、パネルの最後に置くページ独自の行 |
| `words` | 言語ごとのラベルを置き換える、ページ独自の文言。たとえば`{ clear: "Reset" }`。プロパティのみ |
| `address` | 選択をアドレスに残す |
| `label` | バー、スマートフォンのボタン、シートの名前。既定は「絞り込み」 |
| `lang`、`theme` | `en`、`ja`、`fr`のいずれか、`light`または`dark`。省略するとページに合わせます |

`kazoku-filterchange`は`{ value }`を持ちます。すべてのグループを含む値全体です。パネル表示では、「すべて解除」を押したときは`cleared: true`が加わり、ページのチップを外したときは`removed`にその`id`が入ります。バーの起動時（アドレスにあった選択を含む）に1回、選択のたびに、そしてページが`value`や`groups`を設定したときに送られます。イベントはバブリングし、シャドウルートを越えます。

## 見た目とラベル

色は`--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent`から取り、ライトとダークに対応します。パーツ名は`bar`、`chips`、`chip`、`chip-button`、`menu`、`item`、`opener`、`sheet`、`choice`、`clear`、`show`、`close`です。パネル表示では、`line`、`opener`、`badge`、`count`、`clear`、`chips`、`chip`、`panel`、`row`、`choice`、`more`、`range`、`error`です。スタイルは構築可能スタイルシートとして取り込まれるので、厳格な`style-src`でも許可は要りません。ページから渡された文字列は、HTMLではなく常にテキストとして設定されます。動きを減らす設定では、シートが上がる動きがなくなります。ラベルは[ラベル一覧](../../labels.md)にあり、英語と日本語です。

## 部品

| インポート | 内容 |
| --- | --- |
| `filter-bar/define` | `defineFilterBar()`を実行し、名前が空いているときだけ`<kazoku-filter-bar>`を登録します。 |
| `filter-bar/element` | クラス`FilterBarElement`。自分で登録したいときに使います。 |
| `filter-bar` | 画面に依存しない部分です。`cleanValue`、`toggleValue`、`countActive`、`chipText`、`groupLabel`、`optionLabel`、`readRange`、`readAddress`、`writeAddress`、`WORDS`、`wordsFor`、`languageOf`、タグ名`TAG`、イベント名`EVENT`を公開します。 |

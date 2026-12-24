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

グループは`{ id, label, labelJa?, chipLabel?, chipLabelJa?, options: [{ value, label, labelJa? }], multiple? }`です。`chipLabel`と`chipLabelJa`は、パソコンの表示でチップにだけ使う短い名前です。名前が長くて、チップの幅に収まらないグループに付けます（たとえば、シートでは`Best month`、チップでは`Month`）。スマートフォンのシートと、チップから開くメニューの名前は、`label`のままです。付けないグループでは、チップにも`label`が表示されます。`multiple`がtrueでなければ、選べるのは1つだけです。1つだけ選ぶグループで選択済みの選択肢をもう一度押すと、選択が外れます。選択肢の`value`はイベントとアドレスに入る値なので、カンマを含めないでください。日本語名のないグループは、英語名を表示します。

`value`は、グループごとに選ばれた値を入れたオブジェクトです。たとえば`{ month: ["jan", "feb"], kind: [] }`のようになり、値は常に選択肢の並び順です。`value`（または`groups`）を設定すると、グループが認める値だけが残り、バーが描き直されて、変更が通知されます。最初から選択済みにしたいページは、`groups`より先に`value`を設定します。

## アドレスに残す

`address`属性を付けると、選択はグループのidごとに1つのキーで、値をカンマでつないで残ります。たとえば`?month=jan,feb&kind=animal`です。アドレスはバーの起動時に読まれ、ほかのパラメーターはそのまま残り、選択のないグループはキーが消えます。ページが選択済みで開いたグループをユーザーが解除した場合は、再読み込みで最初の選択に戻らないよう、`kind=`のようにキーだけが残ります。

## 属性、プロパティ、イベント

| 名前 | 動作 |
| --- | --- |
| `groups` | 上で説明した項目の一覧。プロパティのみ |
| `value` | グループのidごとの選択。プロパティのみ。読むとコピーが返ります |
| `resultCount` | シートの「N件を表示」ボタンの数。ないときは、ボタンが「結果を表示」になります。プロパティのみ |
| `words` | 言語ごとのラベルを置き換える、ページ独自の文言。たとえば`{ clear: "Reset" }`。プロパティのみ |
| `address` | 選択をアドレスに残す |
| `label` | バー、スマートフォンのボタン、シートの名前。既定は「絞り込み」 |
| `lang`、`theme` | `en`、`ja`、`fr`のいずれか、`light`または`dark`。省略するとページに合わせます |

`kazoku-filterchange`は`{ value }`を持ちます。すべてのグループを含む値全体です。バーの起動時（アドレスにあった選択を含む）に1回、選択のたびに、そしてページが`value`や`groups`を設定したときに送られます。イベントはバブリングし、シャドウルートを越えます。

## 見た目とラベル

色は`--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent`から取り、ライトとダークに対応します。パーツ名は`bar`、`chips`、`chip`、`chip-button`、`menu`、`item`、`opener`、`sheet`、`choice`、`clear`、`show`、`close`です。スタイルは構築可能スタイルシートとして取り込まれるので、厳格な`style-src`でも許可は要りません。ページから渡された文字列は、HTMLではなく常にテキストとして設定されます。動きを減らす設定では、シートが上がる動きがなくなります。ラベルは[ラベル一覧](../../labels.md)にあり、英語と日本語です。

## 部品

| インポート | 内容 |
| --- | --- |
| `filter-bar/define` | `defineFilterBar()`を実行し、名前が空いているときだけ`<kazoku-filter-bar>`を登録します。 |
| `filter-bar/element` | クラス`FilterBarElement`。自分で登録したいときに使います。 |
| `filter-bar` | 画面に依存しない部分です。`cleanValue`、`toggleValue`、`countActive`、`chipText`、`groupLabel`、`optionLabel`、`readAddress`、`writeAddress`、`WORDS`、`wordsFor`、`languageOf`、タグ名`TAG`、イベント名`EVENT`を公開します。 |

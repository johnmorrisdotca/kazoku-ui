---
title: 選択ボタン
section: how-to
order: 33
description: ドロップダウンの代わりに使うボタンの組です。選択肢がすべて画面に出て、小さな絵もつけられます。選んだ状態は属性とアドレスに残ります。2Dと3Dの切り替えは、selectではなく必ずボタンにします。
---

[English](../choice-buttons.md)

2つか3つから選ぶもの（たとえば2D表示と3D表示の切り替え）は、selectではなく必ずボタンにします。ボタンなら選択肢がすべて見えて、1回押すだけで選べます。selectだと、選択肢が隠れているので、もう1回タップしないと選べません。`<kazoku-choice-buttons>`は、そのためのファミリー共通のボタンの組です。要素自身は何も動かしません。伝えられた値を、ページが使います。

## 使い方

2Dと3Dの表示を選ぶ例です。`?view=`がアドレスに残ります（開始値の2Dのときはアドレスに何も付かず、再読み込みしても選んだ状態に戻ります）。

```html
<kazoku-choice-buttons name="view" label="表示" address layout="tiles">
  <option value="2d" data-label-ja="2D">2D</option>
  <option value="3d" data-label-ja="3D">3D</option>
</kazoku-choice-buttons>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/choice-buttons/define";
  document.querySelector("kazoku-choice-buttons").addEventListener("kazoku-choicechange", ({ detail }) => {
    console.log(detail.value, detail.reason);
  });
</script>
```

この組は1つのラジオグループです。`role="radiogroup"`で、名前は`label`から付き、各ボタンは`role="radio"`と`aria-checked`を持ちます。Tabで止まる場所は1つ（選ばれているボタン）です。矢印キーで、選択とフォーカスが一緒に動き、端まで来ると反対の端へ回ります。Homeで最初、Endで最後に移ります。どのボタンも、高さは指で使うときは44px以上、マウスのときは36px以上で、組は枠の幅いっぱいに広がり、収まらないときは次の行に折り返すので、スマートフォンでも横にスクロールしません。

## 選択肢

選択肢は、子の`<option>`要素です。`value`はページに伝わり、アドレスに残る値で、中の文字が英語のラベル、`data-label-ja`が日本語のラベルです（日本語がなければ英語を使います）。`element.options`に`[{ value, label, labelJa?, icon? }]`を入れると、子の`<option>`の代わりになります。`null`を入れると、子の`<option>`に戻ります。選ばれていた値が残っていればそのまま、なくなっていれば最初の選択肢になります。

各ラベルの上か横に、小さな絵をつけられます。絵は飾りなので（`aria-hidden`）、スクリーンリーダーはラベルを読みます。絵はページが用意するSVGで、選択肢の`icon`か、`element.icons`に値ごとに渡します。

```js no-run
const view = document.querySelector("kazoku-choice-buttons");
view.icons = {
  "2d": '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  "3d": '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};
```

渡した文字列はSVGの断片として解析され、そのノードが取り込まれます（`innerHTML`は使いません）。スクリプト、`foreignObject`、イベントハンドラー、`javascript:`のリンクは取り除かれ、SVGでない文字列は何も描かれません。それでも、中身の責任はページにあります。自分で書いたSVGだけを渡し、ユーザーが入力した文字列は渡さないでください。ライトとダークに合わせるため、色は`currentColor`で描きます。いちばん外の`svg`は既定で`currentColor`で塗られるので、輪郭だけにしたい図形には`fill="none"`を付けてください。厳しいContent-Security-Policyのもとでは、`style`属性ではなく、プレゼンテーション属性を使います。

## 属性

| 属性 | |
|---|---|
| `value` | 押されている選択肢です。開始値であり、ユーザーの選択に合わせて変わるので、属性はいつも今の値を表します。選択肢にない値は無視され、指定がなければ最初の選択肢が押された状態になります。 |
| `label` | ボタンの上に表示され、スクリーンリーダーが読む、グループの名前です。既定は日本語で「選択」（英語では"Choice"）。`no-label`で、見た目からだけ隠せます（スクリーンリーダーには残ります）。 |
| `layout` | `row`（既定）は、絵をラベルの横に置きます。`tiles`は、絵をラベルの上に置きます。 |
| `address`, `address-key` | 選んだ値を、ページのアドレスに残します。キーは`address-key`で決め、なければ要素の`name`、それもなければ`choice`です。開始値のときはアドレスから外し、ほかのパラメーターは残します。 |
| `lang`, `theme` | `en`、`ja`、`fr`のいずれか（なければページの`lang`）。`light`か`dark`（なければページの設定）。 |

`element.value`で、選択を読み書きできます。`element.options`、`element.icons`、`element.words`（言語のラベルより優先される自分のラベル、`{ group }`）はスクリプトから設定します。色は`--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent`、角の丸みは`--kui-radius-control`（8px）で、パーツ名は`label`、`group`、`button`、`icon`、`text`です。動きを減らす設定を尊重し、その設定のときは何もアニメーションしません。

## イベント

`kazoku-choicechange`（バブリングし、シャドウルートを越えます）は、`detail.value`と`detail.reason`を持ちます。`reason`は、`init`（起動したときに1回だけ）、`user`（ボタンを押したり、キーを使ったりしたとき）、`set`（プロパティ、属性、または選択肢の入れ替えで選択が変わったとき）のどれかです。

## selectの置き換え

`choiceFromSelect(select, options?)`は、`<select>`のあった場所にボタンを置き、その要素を返します。各`<option>`が1つのボタンになります。値のない選択肢（「選んでください…」のような案内）と、無効または非表示の選択肢は、ボタンになりません。selectはページに残して隠すので、フォームの送信も、ページ側のコードからの読み取りも、これまでどおり使えます。selectの値はボタンと同じに保たれ、ユーザーが選ぶと`input`と`change`のイベントが届きます。スクリプトからボタンを動かすには、`element.value`を設定するか、selectで`change`を発火させます。`options`には、`icons`、`layout`、`address`（`true`ならselectの`name`、文字ならそのキー）、`label`、`lang`が使えます。名前の既定は、selectの`aria-label`、なければ`<label>`の文字で、`<label>`は画面にそのまま残ります。先に`define`を読み込んでください。タグが登録されていないと、この関数は例外を投げます。

```js no-run
import "@johnmorrisdotca/kazoku-ui/choice-buttons/define";
import { choiceFromSelect } from "@johnmorrisdotca/kazoku-ui/choice-buttons";

const buttons = choiceFromSelect(document.querySelector("#era"), { address: true, layout: "row" });
buttons.addEventListener("kazoku-choicechange", ({ detail }) => console.log(detail.value));
```

## 部品

| インポート | 内容 |
| --- | --- |
| `choice-buttons/define` | `defineChoiceButtons()`を実行し、名前が空いているときだけ`<kazoku-choice-buttons>`を登録します。 |
| `choice-buttons/element` | `ChoiceButtonsElement`クラスです。自分で登録したいときに使います。 |
| `choice-buttons` | `choiceFromSelect`と、読み込み時にDOMを使わない純粋な部分です。`parseOptions`（リストから選択肢を作る）、`pickValue`と`startValue`（選択肢にある値と、開始値）、`moveChoice`（キーの動き）、`labelOf`（言語ごとのラベル）、`parseLayout`と`LAYOUTS`、名前（`CHOICE_ADDRESS_KEY`は`choice`、`TAG`、`EVENT`）、ラベル（`WORDS`、`wordsFor`、`languageOf`）があります。 |

```js
import { moveChoice, parseOptions, startValue } from "@johnmorrisdotca/kazoku-ui/choice-buttons";

const view = parseOptions([{ value: "2d", label: "2D" }, { value: "3d", label: "3D" }]);
console.log(startValue("3d", view), moveChoice("ArrowRight", ["2d", "3d"], "3d"), moveChoice("End", ["2d", "3d"], "2d"));
// 3d 2d 3d
```

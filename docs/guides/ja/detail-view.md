---
title: 詳細ビュー
section: how-to
order: 23
description: 一つのものを画面いっぱいに見せるビューです。絵を画面が許す限り大きくして、スクロールで消えないようにし、その下に操作、横か下に名前とタブを置きます。次へ・タブ・閉じるのキーにも対応します。
---

[English](../detail-view.md)

`<kazoku-detail-view>`は、一つのもの（家紋、旗、惑星、ことばなど）を画面いっぱいに見せるビューです。ポップアップではなく、ページをおおいます。開いているあいだ、後ろのページにはさわれません。「閉じる」かEscで、一覧にもどります。いちばんの目的は主役の絵です。絵が最初で、いちばん大きく、ノートパソコン（1280×800）でもスマホ（390×844）でも、まるごと見えます。ほかのものは、その後に置きます。

- **広い画面（800pxより広い）は、二つの欄です。** 左に、高さの許すかぎり大きい絵と、その下に細い操作列を置きます。右には、バー（前へ、次へ、閉じる）、見出し（名前、その下の一行、小さな印）、タブ、そして自分でスクロールするパネルを置きます。絵はスクロールで消えません。
- **スマホ（800px以下）は、一列です。** 一番上に、ページの幅いっぱいの絵、続けて操作列、見出し、タブを置きます。スクロールすると、絵は消えずに、小さな固定ヘッダー（72px）に縮み、その下にタブが続きます。

要素は、配置とキーを受け持ちます。ものの絵は描かず、アドレスにもふれません。`?open=<id>`をアドレスに残すのは、ページの仕事です。ページがイベントに答えます。

## 使いかた

```html
<kazoku-detail-view id="detail" has-prev has-next>
  <svg slot="subject" id="drawing" viewBox="0 0 100 100"></svg>
  <div slot="player"><button type="button">再生</button></div>
  <h2 slot="title">三角</h2>
  <p slot="subtitle"><ruby>三角<rt>さんかく</rt></ruby></p>
  <span slot="badge">例</span>
  <section slot="tab" data-tab="about" data-label="About" data-label-ja="概要">…</section>
  <section slot="tab" data-tab="draw" data-label="Draw" data-label-ja="描く">…</section>
</kazoku-detail-view>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/detail-view/define";
  document.getElementById("detail").open = true;
</script>
```

スロットに入れた子要素は、ページの中にあるままです。ページのid、CSS、スクリプトは、そのまま使えます。

## 絵の大きさ

要素は、主役の絵が使える広さから、ピクセル単位のカスタムプロパティを三つ、自分に設定します。ウィンドウが変わったとき、スマホでスクロールしたときにも、設定しなおします。`--kazoku-subject-width`、`--kazoku-subject-height`、そしてその広さに入る最大の正方形の一辺、`--kazoku-subject-size`です。絵の大きさは、これで決めてください。

```css
#drawing { width: var(--kazoku-subject-size); height: var(--kazoku-subject-size); }
```

正方形でない絵は、幅と高さを使います。色は、ほかの部品と同じく、`--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent`から取ります。ページのトークンから設定してください。`--kazoku-detail-z`で重なりの順を決めます（初期値は1000）。

## タブ

`slot="tab"`をつけた子要素が、一つの項目で、一つのタブです。`data-tab`がid（なければ`id`）、`data-label`が名前、`data-label-ja`が日本語の名前です。`data-off`をつけると、タブの列から外れます（ばりえーしょんのない紋の「バリエーション」タブなど）。選んだ項目だけが見え、ほかには`hidden`がつきます。タブは、タブリストです。←と→で移り（端でもどります）、HomeとEndで最初と最後へ行きます。タブが一つだけのときは、列を出しません。名前を変えても、項目を足しても、外しても、要素は追いかけます。

要素の`tab="draw"`、または`element.tab = "draw"`で、タブを選べます。

## キー

| キー | |
|---|---|
| ←と→ | 前のものと次のもの。ページに用意があるときだけです（`has-prev`、`has-next`。バーのボタンも使えるようになります）。要素は`kazoku-detailstep`を送り、ページが別のものを表示します。入力欄、スライダー、タブにフォーカスがあるときは使いません。 |
| Esc | 閉じます。 |
| タブ上の←、→、Home、End | タブ間を移ります。 |

## 属性、プロパティ、イベント

| | |
|---|---|
| `open` | 表示します。`open`プロパティでも同じです。開いているあいだ、ページのほかの部分は操作できず、後ろのページはスクロールしません。閉じると、フォーカスは元の場所にもどります。 |
| `tab` | 表示するタブです。 |
| `has-prev`、`has-next` | このものの前、または後ろに、ページが用意したものがあります。 |
| `label` | 見出しがないときの、スクリーンリーダー向けの名前です。 |
| `lang` | `en`、`ja`、`fr`のいずれかです。なければページの`lang`で、変わればラベルも変わります。 |
| `theme` | `light`か`dark`です。なければページの色に合わせます。 |
| `words`（プロパティ） | 言語の言葉の上に重ねる、自分のラベルです。`{ close, previous, next, tabs }`。 |

| イベント | `detail` |
|---|---|
| `kazoku-detailclose` | `{ reason: "button" \| "key" }`。止められます。先にすることがあるページ（履歴をもどすなど）は、`preventDefault()`して、自分でビューを閉じます。 |
| `kazoku-detailstep` | `{ step: -1 \| 1, reason }`。となりのものを表示します。 |
| `kazoku-detailtab` | `{ tab, reason: "user" \| "key" \| "set" }`。 |
| `kazoku-detailchange` | `{ open }`。 |

## アドレスと「戻る」

ものを開いたとき、次のものを表示したときに、`history.pushState`で、開いているものをアドレス（`?open=<id>`）に残します。`popstate`には、そのものを表示して答え、なければビューを閉じます。そうすると、「戻る」でものを順にさかのぼれて、←、→、ビューの中のリンクも、読む人の思うとおりに動きます。[デモ](../../../demo/detail.html)は、三十行ほどでこれをしています。

## 部品と関数

`@johnmorrisdotca/kazoku-ui/detail-view`は、サーバーでも読みこめます。`tabsOf`、`chooseTab`、`nextTab`、`stepOf`、`keepsKey`、`subjectSize`、`squareIn`、イベント名（`EVENT_CLOSE`、`EVENT_STEP`、`EVENT_TAB`、`EVENT_CHANGE`）、三つのプロパティ名（`SUBJECT_PROPERTIES`）、スマホの幅（`PHONE_MAX_WIDTH_PX`、800）、小さくなった絵の大きさ（`COLLAPSED_PX`、72）、ラベルが入っています。`/element`に`DetailViewElement`クラス、`/define`に`defineDetailView()`によるタグの登録（空いているときだけ）があります。自分のスタイルで使えるシャドウパーツは、`shell`、`bar`、`previous`、`next`、`close`、`stage`、`subject`、`player`、`head`、`badge`、`tabs`、`tab`、`panel`です。

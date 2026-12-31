---
title: 全画面表示
section: how-to
order: 23
description: ページの一部を画面いっぱいに広げるボタンです。選択肢はビューの横に並び、その中だけスクロールします。同じボタンか Esc キーで元に戻ります。
---

[English](../full-screen.md)

`<kazoku-full-screen>`は、画面の右下に出るボタンです。押すと、指定した部分がウィンドウいっぱいに広がります。ブラウザーが許せば、ブラウザーの全画面表示も使います。同じボタンか **Esc** キーで元に戻ります。スマホ（幅900px以下）では、ページがもともと1列なので、ボタンは出ません。

## 使いかた

```html
<main>
  <div class="kazoku-stage">
    <div class="kazoku-view" style="height: 320px">The view</div>
    <aside class="kazoku-side">The choices</aside>
  </div>
</main>
<kazoku-full-screen target=".kazoku-stage"></kazoku-full-screen>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/full-screen/define";
</script>
```

要素は`<body>`のすぐ下か、広げる部分の中に置きます。必要なCSSは要素がページに加えるので、写す必要はありません。`.kazoku-stage`の中では、`.kazoku-view`がウィンドウの高さいっぱいになり、`.kazoku-side`がその横でスクロールします。別の配置の部分は、そのままウィンドウいっぱいに広がり、全体をまとめてスクロールします。広げたときの配置は、自分のCSSで`[data-full-part] .your-class`に指定します。

広げているあいだは、`<html>`に`data-full`、その部分に`data-full-part`が付きます。ページの残りは`inert`になるので、キーボードで後ろのページに移ることはありません。CSSの`transform`や`filter`が付いた要素の中にある部分は、ウィンドウいっぱいには広がりません。ブラウザーが、その要素を基準に位置と大きさを決めるためです。

## ビューを描きなおす

要素は、切りかわるたびに、次のフレームでウィンドウの`resize`イベントを送ります。すでに`resize`を聞いているページは、何も足さなくてかまいません。`ResizeObserver`でも大きさの変化がわかります。

## 属性とイベント

| 属性 | 意味 |
|---|---|
| `target` | 広げる部分のCSSセレクターです。書かなければ、ページの`<main>`です。 |
| `browser` | `browser="off"`で、ブラウザーの全画面表示を使わずに、ウィンドウの中だけで広げます。 |
| `lang` | `en`、`ja`、`fr`のいずれか。書かなければページの`lang`です。ページの`lang`が変わると、ボタンの言葉も変わります。 |
| `theme` | `light`か`dark`。この要素だけの見た目です。書かなければページに合わせます。 |

コードでは、`button.full`で今の状態を読んだり変えたりできます。`button.toggle()`で切りかえ、`button.words = { open: "Fill the window" }`でラベルを変えます。

`kazoku-fullchange`はバブリングし、`detail`は`{ full, reason, target }`です。`reason`は、`user`（ボタン）、`key`（Escキー）、`browser`（ブラウザーの全画面表示が終わった）、`narrow`（ウィンドウがスマホの幅になった）、`set`（自分のコード）のどれかです。

`full-screen/define`を読み込むと、タグが登録されます。すでに使われているタグは、そのままにします。渡したレジストリに登録したいときは`defineFullScreen(registry)`を使います。`FullScreenElement`（`full-screen/element`から）はクラスで、`FullChangeDetail`はイベントの型です。

## 要素なしで使う部分

`fullCss({ side: "20rem" })`は、選択肢の幅を変えたCSSを返します。`FULL_ATTRIBUTE`、`FULL_PART_ATTRIBUTE`、`FULL_MIN_WIDTH_PX`は、属性の名前と、ボタンが出るいちばん小さい幅です。`WORDS`、`wordsFor`、`languageOf`はラベルです。[ラベル](../../labels.md)を見てください。どれもサーバーで読み込めます。

## 全画面表示とワイド表示

[ワイド表示](wide-layout.md)は、ページをそのままにして、パネルをビューの下に移します。全画面表示は、選択肢をビューの横に残し、ページの残りを隠します。1つのページには、どちらか一方で足ります。

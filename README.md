<p align="center"><a href="https://johnmorrisdotca.github.io/kazoku-ui/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/thumbnail.png" alt="Kazoku UI: a card with a blue circle and a black triangle, turned and tipped in 3D, over the view controls that turn it." width="1200"></picture></a></p>

# Kazoku UI 家族

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/hero-dark.webp">
<img alt="The demo: in its header the English and 日本語 choice and the Light, Dark and Auto switch; below, a white card with a blue circle and a black triangle, turned a little and tipped, in a frame with a dotted floor. Under it the view controls: an Angle slider, an Auto-turn button, zoom out, the zoom readout, zoom in and Fit, and a small More button." src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/hero-light.webp" width="720">
</picture>

The family's shared interface parts, as their own versioned package: one part per subpath, so a page loads only what it uses. No runtime dependencies, MIT.
The first part is the **view controls** for any 3D or zoomable view. They never draw the scene: they tell your page what the reader chose, and your canvas, WebGL,
SVG or CSS 3D applies it.

ファミリー共通のインターフェース部品を、独自のバージョンを持つパッケージにまとめました。部品ごとにサブパスがあり、ページは使うものだけを読み込みます。実行時の依存関係はなく、MIT ライセンスです。最初の部品は、3D やズームできるビューの**表示の操作**です。シーンの描画は行わず、ユーザーの選択をページに知らせます。ページ側のキャンバス、WebGL、SVG、CSS 3D がそれを反映します。

[Demo](https://johnmorrisdotca.github.io/kazoku-ui/) · [Layouts demo](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html) · [Strict-CSP demo](https://johnmorrisdotca.github.io/kazoku-ui/csp.html) · [Theme switch](docs/theme-switch.md) · [Language picker](docs/language-picker.md) · [Address state](docs/address-state.md) · [Save image](docs/save-image.md) · [Speed buttons](docs/guides/speed-buttons.md) · [Options window](docs/guides/options-window.md) · [Wide layout](docs/guides/wide-layout.md) · [Page header and credits](docs/guides/page-frame.md) · [The interface parts](docs/guides/interface.md) · [The data door](docs/guides/data-door.md) · [Embed panel](docs/guides/embed-panel.md) · [Print layout](docs/guides/print.md) · [Collection picker](docs/guides/collection-picker.md) · [Search box](docs/guides/search-box.md) · [Shared 3D renderer](docs/renderer.md) · [The drag rule](docs/drag-rule.md) · [Content-Security-Policy](docs/csp.md) · [Labels, English and 日本語](docs/labels.md) · [Changelog](CHANGELOG.md) · [Builder](https://johnmorrisdotca.github.io/kazoku-ui/builder.html) · [API reference](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md) · [Guides](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides) · [Family clock](docs/guides/clock.md) · [Flat pan and zoom](docs/guides/pan-zoom.md) · [Shared scene](docs/guides/scene.md)
## In 30 seconds / 30秒で始める

```sh
npm install @johnmorrisdotca/kazoku-ui
```

```html
<div id="scene" tabindex="0" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY } = event.detail;
    document.getElementById("scene").style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
  });
</script>
```

And the pure functions, with no page at all:

ページを使わず、純粋関数だけでも使えます。

```js
import { formatAddress, parseAddress, zoomMarks, zoomText } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(formatAddress("?x=1", { yaw: 40, tilt: 10, zoom: 2 })); // ?x=1&yaw=40&tilt=10&zoom=2
console.log(JSON.stringify(parseAddress("?yaw=40&zoom=2"))); // {"yaw":40,"zoom":2}
console.log(zoomMarks(1, 5).map((mark) => mark.zoom).join(" ")); // 1 2 3 5
console.log(zoomText(2.44)); // 2.4×
```

## Who it is for / こんなときに

- A page or a package that shows a 3D or zoomable view (a card, a globe, a rocket, a map) and wants the reader to turn, tip, zoom and move it, without writing the controls again.
  カードや地球儀、ロケット、地図など、3D やズームできるビューを表示するページやパッケージ向けです。操作を一から作らずに、回転、傾き、ズーム、移動ができます。
- A site with a language choice and a Light, Dark or Auto switch that should look and behave the same across every page and every package of a family.
  言語の選択とライト・ダーク・自動の切り替えを、ファミリーの全ページ、全パッケージで同じ見た目と動きにしたいサイト向けです。
- A page that wants Save PNG and Save SVG for a canvas, an SVG or a piece of the page.
  キャンバス、SVG、ページの一部を PNG や SVG として保存できるようにしたいページ向けです。
- A page of many 3D views that must stay inside one WebGL context and a pixel budget.
  複数の 3D ビューを一つの WebGL コンテキストとピクセル数の上限内で扱いたいページ向けです。
- A framework app: the parts are plain custom elements with plain modules beside them.
  フレームワークを使うアプリにも使えます。部品は標準のカスタム要素で、通常のモジュールも付いています。

## Features / 特長

- **No runtime dependencies, one part to a subpath.** A page loads only what it uses.
  **実行時の依存関係はなく、部品ごとにサブパスがあります。** ページは使うものだけを読み込みます。
- **View controls** in four layouts, with a zoom slider, a readout, Auto-turn, Centre, keys, touch and the address.
  **表示の操作**は4種類のレイアウトで使えます。ズームスライダー、倍率表示、自動回転、中央、キーとタッチによる操作、アドレスへの保存に対応します。
- **Theme switch** (Light, Dark, Auto) and **language picker** (each language in its own name) that write `data-theme` and `lang` and tell the page.
  **テーマの切り替え**（ライト・ダーク・自動）と**言語の選択**（各言語をその言語の名前で表示）は、`data-theme` と `lang` を書き込んでページに知らせます。
- **Save image** for a canvas, an SVG or any element, as PNG or SVG.
  **画像の保存**でキャンバス、SVG、任意の要素を PNG または SVG として保存できます。
- **Time scrubber**: a date slider from years down to days, with a date field, for a replay bar or any view that moves through time (`<kazoku-time-scrubber>`, or `scrub` on the replay bar).
  **時間スクラバー**は、年から日まで刻みを変えられる日付スライダーで、日付欄も付いています。リプレイバーや時間とともに変わるビューに使えます（`<kazoku-time-scrubber>`、またはリプレイバーの `scrub`）。
- **Choice buttons**: one group of buttons in place of a drop-down, every option on screen at once with an optional picture, kept in an attribute and the address, and `choiceFromSelect` to swap a `<select>` for them. [Guide](docs/guides/choice-buttons.md)
  **選択ボタン**は、ドロップダウンの代わりに一組のボタンですべての選択肢を同時に表示します。画像も添えられ、選択を属性とアドレスに保存できます。`choiceFromSelect` で `<select>` を置き換えられます。[ガイド](docs/guides/choice-buttons.md)
- **Speed buttons**: one row of 0.5×, 1×, 2× (or the steps you name: a solar system's days a second, a replay's speeds) for the whole family, kept in an attribute and the address.
  **速さのボタン**はファミリー共通の一列のボタンです。0.5×、1×、2×、または指定した段階（太陽系なら1秒あたりの日数、リプレイなら再生速度）から選べます。選択は属性とアドレスに保存されます。
- **Embed panel**: the family's one "Put it in your page" panel: a compact picker, a size, a tab for HTML, ES module, React, Vue, Angular, Svelte and iframe (and your own, such as an image), a live picture that always fits its box, Copy, the embed page, the docs and the credit line.
  **埋め込みパネル**は、ファミリー共通の「自分のページに入れる」パネルです。小さな選択欄、サイズ、HTML、ES module、React、Vue、Angular、Svelte、iframe のタブ（画像など独自のタブも可）、枠に収まるプレビュー、「コードをコピー」、埋め込みページ、ドキュメント、クレジットがそろっています。
- **Print layout**: printable sheets for any package on A4, US Letter, A3 or Tabloid, with safe margins, a header, an info box, a footer with a QR code, a poster tiled over pages with cut marks, large type for children, and a Print / save PDF button. No element, no PDF library.
  **印刷レイアウト**は、どのパッケージでも A4、US Letter、A3、Tabloid の印刷用紙面を作れます。余白、見出し、情報欄、QR コード付きのフッター、切り取り線付きで複数ページに分けたポスター、子ども向けの大きな文字、「いんさつ / PDFで ほぞん」ボタンが使えます。要素や PDF ライブラリは使いません。
- **Address state**, with no element: choices kept in the link with `replaceState`.
  **アドレスの状態**は、要素を使わず `replaceState` で選択をリンクに残します。
- **Filter bar** for a list: a chip for each filter on a desk, one Filters button and a bottom sheet on a phone, the choices kept in the address. [Guide](docs/guides/filter-bar.md)
  一覧の**絞り込みバー**は、パソコンでは条件ごとのチップ、スマートフォンでは一つの絞り込みボタンと下から開くパネルを表示します。選択はアドレスに保存されます。[ガイド](docs/guides/filter-bar.md)
- **Favourites**: a heart button for anything and a My favourites panel, grouped by kind, searchable, with notes, kept on the device first, exported and imported as JSON, with a place for the page to sync to an account. [Guide](docs/guides/favourites.md)
  **お気に入り**は、何にでも付けられるハートボタンと「お気に入り」パネルです。種類ごとにまとまり、検索やメモが使えます。まず端末に保存し、JSON で書き出しや読み込みができ、ページからアカウントに同期するための仕組みも用意されています。[ガイド](docs/guides/favourites.md)
- **Recent searches** under an existing search input, with local history, keyboard replay and individual removal. [Guide](docs/guides/recent-searches.md)
  既存の検索欄の下に**最近の検索**を表示します。履歴は端末に保存し、キーで検索し直したり、1件ずつ削除したりできます。[ガイド](docs/guides/recent-searches.md)
- **A shared 3D renderer** and its **freeze checks**: one WebGL context, shared assets, stills, a pixel budget.
  **共有3Dレンダラー**とその**フリーズテスト**では、一つの WebGL コンテキスト、共有素材、静止画、ピクセル数の上限を扱います。
- **A family clock** and **a shared scene**: one moment, speed and play for every view, and one scene, camera and clock from many packages' layers on the one context.
  **ファミリーの時計**と**共有シーン**を使うと、すべてのビューで時刻、速さ、再生状態を共有できます。複数のパッケージのレイヤーを、一つのコンテキストで同じシーン、カメラ、時計にまとめられます。
- **Labels in English and Japanese**, light and dark, 48 px touch targets, reduced motion respected.
  **ラベルは英語と日本語**です。ライトとダーク、48 px のタッチ領域、動きを減らす設定に対応します。
- **A strict Content-Security-Policy is fine:** styles are adopted as constructable stylesheets.
  **厳格な Content-Security-Policy にも対応します。** スタイルは構築可能なスタイルシートとして適用します。

## Install / インストール

```sh
npm install @johnmorrisdotca/kazoku-ui
```

```sh
pnpm add @johnmorrisdotca/kazoku-ui
```

Node 22 or later builds and tests it; the parts run in any current browser. Each part is its own subpath, and the `define` file of an element registers its tag, once, and only if the tag is free.

ビルドとテストには Node 22 以降を使います。部品は現行のブラウザーで動きます。部品ごとにサブパスがあり、要素の `define` ファイルは、そのタグが空いているときだけ一度登録します。

## Use it in your project / プロジェクトで使う

In a bundler or a framework, import the `define` file of each element you use once, in code that runs in the browser, and import the pure modules wherever you like:

バンドラーやフレームワークを使う場合は、使う要素ごとに `define` ファイルをブラウザーで動くコードから一度読み込みます。純粋なモジュールはどこからでも読み込めます。

```ts no-run
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";
import type { ViewChangeDetail } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

export const state = createAddressState({ defaults: { size: "m" } });
export const draw = (detail: ViewChangeDetail) => console.log(detail.yaw, detail.zoom);
```

## Use it anywhere / どこでも使う

On a page with no bundler, an import map tells the browser where each subpath lives, and the `dist` folder is served as it is:

バンドラーを使わないページでは、インポートマップで各サブパスの場所をブラウザーに伝え、`dist` フォルダーをそのまま配信します。

```html
<script type="importmap">
{ "imports": {
  "@johnmorrisdotca/kazoku-ui/theme-switch/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/theme-switch/define.js"
} }
</script>
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

## Examples / 使用例

A theme switch and a language picker side by side, with the page answering their events:

テーマの切り替えと言語の選択を並べ、ページで両方のイベントを受け取ります。

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<kazoku-language-picker languages="en ja" address storage></kazoku-language-picker>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-themechange", ({ detail }) => console.log(detail.choice, detail.scheme));
  document.addEventListener("kazoku-languagechange", ({ detail }) => console.log(detail.lang));
</script>
```

Save a canvas as a PNG:

キャンバスを PNG として保存します。

```html
<canvas id="art" width="360" height="200"></canvas>
<kazoku-save-image for="art" name="my-picture"></kazoku-save-image>
<script type="module">import "@johnmorrisdotca/kazoku-ui/save-image/define";</script>
```

The same idea in code, with the address and the theme as plain functions:

アドレスとテーマを通常の関数で扱うと、同じことをコードでもできます。

```js
import { applyParams } from "@johnmorrisdotca/kazoku-ui/address-state";
import { resolveTheme } from "@johnmorrisdotca/kazoku-ui/theme-switch";
import { filenameFor } from "@johnmorrisdotca/kazoku-ui/save-image";

console.log(applyParams("?a=1&size=m", { size: "l", a: null }, { size: "m" })); // ?size=l
console.log(resolveTheme("auto", true)); // dark
console.log(filenameFor("My Card/x", "png")); // My Card-x.png
```

## Parts / 部品

Each its own subpath; later ones: picture-tile pickers, Help, GitHub and npm pills, the family's backgrounds.

部品ごとにサブパスがあります。今後は画像タイルで選ぶ部品、ヘルプ、GitHub と npm のピル型ボタン、ファミリー共通の背景を追加します。

| Subpath / サブパス | What it is / 内容 |
|---|---|
| `@johnmorrisdotca/kazoku-ui/view-controls` | The controller, the arithmetic, the address and the labels. Imports on a server.<br>コントローラー、計算、アドレス、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/view-controls/element` | The `ViewControlsElement` class (needs a browser).<br>`ViewControlsElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/view-controls/define` | Registers `<kazoku-view-controls>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-view-controls>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch` | The theme choices, how one is applied and remembered. Imports on a server.<br>テーマの選択肢、適用と保存の方法です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch/element` | The `ThemeSwitchElement` class (needs a browser).<br>`ThemeSwitchElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch/define` | Registers `<kazoku-theme-switch>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-theme-switch>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/language-picker` | The language codes, each language's own name, which one to start in, how one is applied. Imports on a server.<br>言語コード、各言語での名前、最初に使う言語の決め方と適用方法です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/language-picker/element` | The `LanguagePickerElement` class (needs a browser).<br>`LanguagePickerElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/language-picker/define` | Registers `<kazoku-language-picker>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-language-picker>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/ruby` | Writes escaped HTML with furigana from a supplied reading or split. Imports on a server.<br>指定した読みや区切りをもとに、ふりがな付きのエスケープ済み HTML を作ります。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/ruby/element` | The `RubyElement` class (needs a browser).<br>`RubyElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/ruby/define` | Registers `<kazoku-ruby>` when the tag is free.<br>タグが空いていれば `<kazoku-ruby>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar` | Groups, choices, the address and labels of the filter bar. Imports on a server.<br>絞り込みバーのグループ、選択肢、アドレス、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar/element` | The `FilterBarElement` class (needs a browser).<br>`FilterBarElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar/define` | Registers `<kazoku-filter-bar>` when the tag is free.<br>タグが空いていれば `<kazoku-filter-bar>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/favourites` | The store, ids, merging, filtering and labels. Imports on a server.<br>保存先、ID、結合、絞り込み、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/favourites/element` | The `FavouriteButtonElement` and `FavouritesElement` classes (need a browser).<br>`FavouriteButtonElement` と `FavouritesElement` のクラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/favourites/define` | Registers `<kazoku-favourite-button>` and `<kazoku-favourites>` when their tags are free.<br>タグが空いていれば `<kazoku-favourite-button>` と `<kazoku-favourites>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/save-image` | The formats, the file name, the size and the functions that render and download a canvas, an SVG or an element as PNG or SVG. Imports on a server.<br>形式、ファイル名、サイズと、キャンバス、SVG、要素を PNG や SVG に描画してダウンロードする関数です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/save-image/element` | The `SaveImageElement` class (needs a browser).<br>`SaveImageElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/save-image/define` | Registers `<kazoku-save-image>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-save-image>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons` | The steps, how a speed reads, the nearest step and the address key of the speed buttons. Imports on a server.<br>速さのボタンの段階、速さの表記、最も近い段階、アドレスのキーです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/element` | The `SpeedButtonsElement` class (needs a browser).<br>`SpeedButtonsElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/define` | Registers `<kazoku-speed-buttons>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-speed-buttons>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel` | The seven ways a page is made and their text (`embedSnippet`), the sizes, the picker's search and the labels of the embed panel. Imports on a server.<br>ページの作り方7種類とそれぞれのコード（`embedSnippet`）、サイズ、選択欄の検索、埋め込みパネルのラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel/element` | The `EmbedPanelElement` class (needs a browser).<br>`EmbedPanelElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel/define` | Registers `<kazoku-embed-panel>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-embed-panel>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/detail-view` | The tabs, the keys, the subject's size and the labels of the full-screen detail view. Imports on a server.<br>全画面の詳細ビューのタブ、キー、対象の大きさ、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/detail-view/element` | The `DetailViewElement` class (needs a browser).<br>`DetailViewElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/detail-view/define` | Registers `<kazoku-detail-view>` (once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-detail-view>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/page-frame` | The words of a page and what is made from them: the `<title>` and description a build writes (`pageHeadHtml`), the header and credit line as HTML (`pageHeaderHtml`, `pageCreditsHtml`) and `pageProblems`, a check of a built page. Imports on a server.<br>ページに使う文言と、それをもとにビルドで作る `<title>` と説明（`pageHeadHtml`）、見出しとクレジットの HTML（`pageHeaderHtml`、`pageCreditsHtml`）、ビルド済みページを調べる `pageProblems` です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/page-frame/element` | The `PageHeaderElement` and `PageCreditsElement` classes (need a browser).<br>`PageHeaderElement` と `PageCreditsElement` のクラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/page-frame/define` | Registers `<kazoku-page-header>`, `<kazoku-page-credits>` and `<kazoku-page-footer>` (each once, and only if the tag is free).<br>タグが空いているときだけ `<kazoku-page-header>`、`<kazoku-page-credits>`、`<kazoku-page-footer>` をそれぞれ一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/interface` | The tokens, the words, the icons and the rules of the interface parts: the control bar, scale switch, object card, layers panel, segmented switch, buttons, top bar and reading page. Imports on a server.<br>操作バー、縮尺の切り替え、対象カード、レイヤーパネル、区切りのある切り替え、ボタン、上部バー、読み物ページのトークン、文言、アイコン、ルールです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/interface/element` | The interface parts' element classes (need a browser).<br>インターフェース部品の要素クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/interface/define` | Registers the nine interface tags and puts the tokens on the page.<br>9個のインターフェース用タグを登録し、トークンをページに設定します。 |
| `@johnmorrisdotca/kazoku-ui/print` | Page sizes and margins, the header, info box and footer of a printable sheet, a poster tiled over pages with cut marks, kid and normal type, a QR code encoder (byte mode, level M, versions 1 to 20, no dependency) and the Print / save PDF helper. No element; imports on a server.<br>印刷用紙面のサイズ、余白、見出し、情報欄、フッター、切り取り線付きで複数ページに分けたポスター、子ども向けと通常の文字、QR コードのエンコーダー（バイトモード、レベル M、バージョン 1〜20、依存関係なし）、「いんさつ / PDFで ほぞん」の補助関数です。要素はなく、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/renderer` | The shared 3D renderer: one WebGL context for the focused view, shared assets, stills, drawing on demand, a pixel budget. three.js is an optional peer, loaded by your `import("three")`. Imports on a server.<br>共有3Dレンダラーです。フォーカス中のビューに使う一つの WebGL コンテキスト、共有素材、静止画、必要なときだけの描画、ピクセル数の上限を扱います。three.js は任意のピア依存関係で、ページの `import("three")` で読み込みます。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/clock` | The family's clock: a moment, a speed and running or paused (`createFamilyClock`), one that opens moving at the focused body's speed and waits for Play under reduced motion, the clock a view follows from outside (`createClockSlot`) and the clock in the address (`readClockAddress`, `clockAddress`). No DOM; imports on a server.<br>時刻、速さ、再生・一時停止を管理するファミリーの時計（`createFamilyClock`）です。起動時はフォーカス中の天体の速さで動き、動きを減らす設定では再生を待ちます。ビューが外から受け取る時計（`createClockSlot`）と、アドレスに時計を残す関数（`readClockAddress`、`clockAddress`）もあります。DOM は使わず、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/pan-zoom` | A flat pan and zoom for a chart or a map (`createPanZoomController`): a view `{ x, y, zoom }` moved by one-finger drag, two-finger pinch, the wheel about the pointer and the keys, with limits of your own. Draws nothing.<br>グラフや地図の平面のパン／ズーム（`createPanZoomController`）です。1本指のドラッグ、2本指のピンチ、ポインターを基準にしたホイール操作、キーでビュー `{ x, y, zoom }` を操作でき、範囲も指定できます。描画は行いません。 |
| `@johnmorrisdotca/kazoku-ui/stack-layout` | Where the cards of a stack lie, from neat to messy (`stackLayout`): seeded, so the same seed lays the same stack, and a card put on top moves none of those under it. Draws nothing.<br>カードの山を整然とした状態から雑に重ねた状態まで配置します（`stackLayout`）。同じシード値なら同じ配置になり、上にカードを置いても下のカードは動きません。描画は行いません。 |
| `@johnmorrisdotca/kazoku-ui/scene` | One scene, one camera and one clock from the layers of many packages (`composeScene`), on the renderer's one WebGL context: the SPX frame in float64 kilometres, a floating origin (`placeInFrame`), two depth slices (`planSlices`). three.js is the page's own. No DOM; imports on a server.<br>複数のパッケージのレイヤーを、レンダラーの一つの WebGL コンテキストで、同じシーン、カメラ、時計にまとめます（`composeScene`）。SPX の座標系は float64 のキロメートル単位で、移動する原点（`placeInFrame`）と二つの奥行き区間（`planSlices`）を使います。three.js はページ側で用意します。DOM は使わず、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/testing` | The gesture check (`checkGestures`: every gesture of the view controls, on any view) and the freeze checks for a 3D package's e2e: count contexts, GPU objects, draws and frames; the canvas size against the budget; and the browser lock (`withBrowserLock`, `acquireBrowserLock`, a Playwright `globalSetup`, `kazoku-browser-lock status`) so one headless browser runs at a time on a machine, with `kazoku-ci-image` for runs in CI's own Playwright image, several at once. No test framework named.<br>ジェスチャーのチェック（`checkGestures`）はどのビューでも表示の操作の全ジェスチャーを調べます。3D パッケージの E2E テストでは、停止時のコンテキスト、GPU オブジェクト、描画、フレーム数や、キャンバスのサイズが上限内かも調べます。ブラウザーロック（`withBrowserLock`、`acquireBrowserLock`、Playwright の `globalSetup`、`kazoku-browser-lock status`）で、1台につき一度に一つのヘッドレスブラウザーを動かします。`kazoku-ci-image` は CI と同じ Playwright イメージで複数の実行を並行させます。テストフレームワークの指定はありません。 |
| `@johnmorrisdotca/kazoku-ui/address-state` | Choices kept in the address: read, write and subscribe to URL parameters with `replaceState`. No element; imports on a server.<br>`replaceState` を使い、選択をアドレスに保存します。URL パラメーターの読み書きと変更の購読ができます。要素はなく、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches` | History parsing, filtering, deduplication and labels. Imports on a server.<br>履歴の読み取り、絞り込み、重複の除去、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches/element` | The `RecentSearchesElement` class.<br>`RecentSearchesElement` クラスです。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches/define` | Registers `<kazoku-recent-searches>` when the tag is free.<br>タグが空いていれば `<kazoku-recent-searches>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons` | The options, how a key moves the choice, the labels and `choiceFromSelect`, which swaps a `<select>` for the buttons. Imports on a server.<br>選択肢、キーでの選択の移動、ラベル、`<select>` をボタンに置き換える `choiceFromSelect` です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/element` | The `ChoiceButtonsElement` class (needs a browser).<br>`ChoiceButtonsElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/define` | Registers `<kazoku-choice-buttons>` when the tag is free.<br>タグが空いていれば `<kazoku-choice-buttons>` を登録します。 |

## View controls / 表示の操作

`<kazoku-view-controls>` turns, tilts, zooms and moves a view your page draws: it reports the view, and the page draws it. The [view controls guide](docs/guides/view-controls.md) has every attribute, the event, the address and the gesture check.

`<kazoku-view-controls>` で、ページが描くビューの回転、傾き、ズーム、移動を操作できます。要素はビューの状態を知らせ、描画はページが行います。[表示の操作のガイド](docs/guides/view-controls.md)では、全属性、イベント、アドレス、ジェスチャーのチェックを説明しています。

- **Two levels, so the bar stays simple.** `controls="basic"` (the default) shows the angle slider, Auto-turn, zoom out and in with a **zoom readout** (`2.4×`; tap it for Fit), Fit and More. More, or `controls="advanced"`, adds the tilt slider, the turn speeds, Left and Right, Front and, once zoomed in, the pan pad. The reader's choice with More is remembered and beats the attribute.
  **バーをシンプルに保つ2段階の表示です。** 既定の `controls="basic"` では角度スライダー、自動回転、縮小と拡大、**ズーム倍率**（`2.4×` など。タップで全体表示）、全体表示、「詳細」が出ます。「詳細」または `controls="advanced"` では、傾きスライダー、回転速度、左・右・正面、拡大時の移動パッドが加わります。「詳細」での選択が保存され、属性より優先されます。
- **Auto-turn** says how long one turn takes (4 min to 30 s). Its speed (`pace`) and its way (`direction`) are the reader's choices, kept in the attributes and the address. A control never stops or resets the turn: only the Auto-turn button pauses it. Nothing is drawn while the view is out of sight or the tab is hidden.
  **自動回転**には一周する時間（4分〜30秒）が表示されます。ユーザーが選んだ速さ（`pace`）と向き（`direction`）は、属性とアドレスに残ります。ほかの操作で回転が止まったりリセットされたりすることはなく、自動回転ボタンだけが一時停止します。ビューが画面外にある間やタブが非表示の間は描画しません。
- **The wheel moves the view** once it is zoomed in; at Fit it scrolls the page.
  **ホイールでビューを移動**できるのは拡大時です。全体表示ではページがスクロールします。

  | Gesture / ジェスチャー | How / 操作方法 |
  |---|---|
  | Turn<br>回転 | Drag<br>ドラッグします。 |
  | Tilt<br>傾き | Drag up or down<br>上下にドラッグします。 |
  | Roll<br>ロール | Shift and a drag, or a two-finger twist<br>Shift を押しながらドラッグするか、2本指でひねります。 |
  | Move<br>移動 | The wheel, Shift and the wheel, Ctrl or Command and a drag, Space and a drag, the middle or right button and a drag, or two fingers dragging together<br>ホイール、Shift とホイール、Ctrl または Command とドラッグ、Space とドラッグ、中ボタンまたは右ボタンとドラッグ、あるいは2本指で一緒にドラッグします。 |
  | Zoom<br>ズーム | Ctrl, Command or Alt with the wheel, or a pinch<br>Ctrl、Command、Alt のいずれかとホイールを使うか、ピンチします。 |
  | Keys<br>キー | The arrows turn and tip, `+` and `-` zoom<br>矢印キーで回転と傾き、`+` と `-` でズームを操作します。 |
  | Fit<br>全体表示 | A double-click when zoomed in, or Home or 0<br>拡大中にダブルクリックするか、Home または 0 を押します。 |

  Every page that binds the controls answers every row the same way; a package proves it with `await checkGestures(page, "#view")` from `@johnmorrisdotca/kazoku-ui/testing` ([the check](docs/guides/view-controls.md#gestures-and-the-check-every-package-runs)).

  操作を組み込むページは、表のすべての操作に同じように応えます。パッケージでは `@johnmorrisdotca/kazoku-ui/testing` の `await checkGestures(page, "#view")` で[チェック](docs/guides/view-controls.md#gestures-and-the-check-every-package-runs)します。
- **Four layouts** (`layout`: classic, horizontal, vertical, compact) and a **zoom slider** with marks: see [Layouts and the zoom slider](docs/guides/layouts-and-zoom.md) and the [layouts demo](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html).
  **4種類のレイアウト**（`layout`: classic、horizontal、vertical、compact）と目盛り付きの**ズームスライダー**があります。[レイアウトとズームスライダー](docs/guides/layouts-and-zoom.md)と[レイアウトのデモ](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html)をご覧ください。
- Labels in English and Japanese; light and dark; 48 px touch targets; a compact bar on a phone; no automatic turn for a reader who prefers reduced motion.
  英語と日本語のラベル、ライトとダーク、48 px のタッチ領域、スマートフォン用の短いバーに対応します。動きを減らす設定では自動回転を始めません。

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/layouts-dark.webp">
<img alt="The four layouts side by side, each under a turned card. Horizontal: an Angle slider with Auto-turn and More on one row, and under it a Zoom slider marked 0.1×, 1×, 10× and 50× with zoom out, the readout 1.6×, zoom in and Fit. Vertical: a column beside the view with Auto-turn and More at the top, then the Angle slider, the Zoom slider with its marks, and zoom out, 1.6×, zoom in and Fit. Compact: one short row of Auto-turn, zoom out, 1.6×, zoom in and More, here opened to show the zoom slider and Fit, the angle and tilt, the three speeds, Front and the pan pad. Classic: the bar as before. Each has its code and a Copy button." src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/layouts-light.webp" width="720">
</picture>

### In plain HTML / HTML だけで使う

```html
<div id="scene" tabindex="0" style="height: 320px">...your scene...</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY } = event.detail;
    scene.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
  });
</script>
```

Put the element on the view or beside it. `for` names the element the hands bind to (pointer, pinch, wheel and keys): give it a `tabindex` for the keys, and size it to the view. With `overlay` the bar sits over the bottom of its positioned parent.

要素はビューの上か横に置きます。`for` はポインター、ピンチ、ホイール、キーで操作する要素を指定します。キー操作用に `tabindex` を付け、ビューに合わせてサイズを設定します。`overlay` を使うと、位置を指定した親要素の下端にバーが重なります。

More in the guides: [in a framework](docs/guides/frameworks-and-csp.md) (a ref and one listener); [without the element](docs/guides/view-controller.md) (`createViewController`: the same hands with no markup, buttons inside the view, zooming about a point of your own, Centre, keys and the wheel); [an element that carries the controls itself](docs/guides/element-controls.md) (`carryControls`); [the drag rule and exact grab](docs/drag-rule.md); [opening at the scene's natural size](docs/guides/view-controls.md#opening-at-the-scenes-natural-size).

ガイドには、[フレームワークでの使い方](docs/guides/frameworks-and-csp.md)（ref とリスナー一つ）、[要素なしの使い方](docs/guides/view-controller.md)（`createViewController` でマークアップなしの操作、ビュー内のボタン、任意の点を基準にしたズーム、中央、キーとホイール）、[要素自体に操作を持たせる方法](docs/guides/element-controls.md)（`carryControls`）、[ドラッグのルールとつかんだ点の追従](docs/drag-rule.md)、[シーン本来の大きさで開く方法](docs/guides/view-controls.md#opening-at-the-scenes-natural-size)もあります。

## The event API / イベント API

`kazoku-viewchange` is dispatched on the element (it bubbles and crosses shadow roots). `event.detail`, and the first argument of `onChange`, is:

要素は `kazoku-viewchange` を送ります。イベントはバブリングしてシャドウルートも越えます。`event.detail` と `onChange` の第1引数の内容は次のとおりです。

| Field / フィールド | Meaning / 意味 |
|---|---|
| `yaw` | Degrees, -180 up to 180: the turn about the vertical. Dragging right makes it larger.<br>垂直軸まわりの回転を表す -180〜180 度です。右にドラッグすると増えます。 |
| `tilt` | Degrees, held to plus or minus `tilt-max` (30): the top tips away as it gets larger (dragging up).<br>傾きは度で表し、±`tilt-max`（30）に収まります。上にドラッグして値を増やすと、上端が奥に傾きます。 |
| `zoom` | 0.1 to 50 (`zoom-min`, `zoom-max`): 1 is Fit. The scene is drawn at `zoom * fitScale`.<br>0.1〜50（`zoom-min`、`zoom-max`）で、1 が全体表示です。描画には `zoom * fitScale` を使います。 |
| `panX`, `panY` | CSS pixels the zoomed picture is moved from the middle of the view; 0 at 1x.<br>拡大した画像がビューの中央からずれる距離を CSS ピクセルで表します。1倍では 0 です。 |
| `turning` | True while Auto-turn is running.<br>自動回転中は true です。 |
| `final` | False for the steps of a drag, a pinch, a slider and the automatic turn; true when something settled. Do the costly drawing on `final`, the cheap transform on every event.<br>ドラッグ、ピンチ、スライダー、自動回転の途中では false、操作が落ち着くと true です。負荷の高い描画は `final` で、軽い変形はイベントごとに行います。 |
| `reason` | What changed it: `init`, `auto`, `drag`, `pinch`, `wheel`, `key`, `slider`, `zoom`, `pan`, `front`, `fit`, `centre`, `fit-scale`, `play`, `pause` or `set`.<br>変更の理由です。値は上のいずれかです。 |

An `init` event is sent once, a moment after the element connects, with the starting view (from the attributes and the address). `element.state` is the current view at any time.

要素が接続された直後に、属性とアドレスから得た開始時のビューを含む `init` イベントを一度送ります。`element.state` で現在のビューをいつでも取得できます。

### Attributes / 属性

The essentials; the [guide](docs/guides/view-controls.md#attributes) has them all (`ignore`, `anchor`, `key-tilt`, `stop-turn`, `tilt-step`, `object-size`, `grab-radius`, `autoplay-for`, `storage` and the rest), the methods, the colours and the parts.

表は主な属性です。[ガイド](docs/guides/view-controls.md#attributes)では `ignore`、`anchor`、`key-tilt`、`stop-turn`、`tilt-step`、`object-size`、`grab-radius`、`autoplay-for`、`storage` などの全属性、メソッド、色、パーツを説明しています。

| Attribute / 属性 | |
|---|---|
| `for` | The id of the view the hands bind to. Or set `element.view = someElement`.<br>操作対象のビューの ID です。`element.view = someElement` でも指定できます。 |
| `lang` | `en` or `ja`. Otherwise the nearest `lang` above it, else English.<br>`en` または `ja` です。未指定なら最も近い祖先の `lang` を使い、それもなければ英語です。 |
| `yaw`, `tilt`, `zoom` | Where it starts: the angle, the tilt and the zoom (`fit`, the default, or a number where 1 is the scene's natural size, with `fit-scale`).<br>開始時の角度、傾き、ズームです。ズームは既定の `fit`、または `fit-scale` とともに、1 をシーン本来の大きさとする数値で指定します。 |
| `speed` | Degrees a second at a pace of 1 (12). A negative number starts the turn to the left.<br>ペースが 1 のときの1秒あたりの角度です（12 度）。負の値では左回りで始まります。 |
| `direction`, `pace` | Which way Auto-turn goes (`left` or `right`) and its speed as a multiple of `speed` (1). The reader's choice, from the buttons or from the address the page opened with, is written here and kept in the address; it is never taken for the page's own start.<br>自動回転の向き（`left` または `right`）と `speed` に対する倍率（1）です。ボタンでの選択やページを開いたときのアドレスの指定をここに書き込み、アドレスにも残します。ページ自体の初期設定としては扱いません。 |
| `paces` | The speeds the buttons stand for, `0.125 0.25 0.5 1` by default.<br>ボタンに割り当てる速さです。既定は `0.125 0.25 0.5 1` です。 |
| `controls`, `layout` | `basic` or `advanced`; `classic`, `horizontal`, `vertical` or `compact`. |
| `autoplay` | Turn by itself from the start, unless the reader prefers reduced motion.<br>動きを減らす設定でなければ、最初から自動的に回転します。 |
| `flat` | The view cannot turn: a drag moves it.<br>ビューは回転せず、ドラッグで移動します。 |
| `tilt-max`, `zoom-min`, `zoom-max` | The limits (30, 0.1, 50).<br>傾きとズームの上限・下限です（30、0.1、50）。 |
| `address`, `address-keys` | Keep the reader's choices in the page's address (`?yaw=40&zoom=2&pace=0.5&direction=left`), under other keys if you like (`yaw:a,zoom:z`). Only what the reader chose is kept: [the address](docs/guides/view-controls.md#the-address).<br>ユーザーの選択をページのアドレスに残します（`?yaw=40&zoom=2&pace=0.5&direction=left`）。別のキー（`yaw:a,zoom:z`）も指定できます。保存するのはユーザーが選んだ値だけです。[アドレスの説明](docs/guides/view-controls.md#the-address) |
| `theme`, `overlay` | `light` or `dark`; sit over the bottom of a positioned parent.<br>`light` または `dark` を指定し、位置を指定した親要素の下端に重ねて表示できます。 |

`define` registers the tag only when it is free, so two copies of the package on one page never throw: [why](docs/guides/view-controls.md#why-the-tag-is-only-defined-when-it-is-free).

`define` が登録するのはタグが空いているときだけなので、同じページにパッケージが二つあっても例外は出ません。[理由](docs/guides/view-controls.md#why-the-tag-is-only-defined-when-it-is-free)

## Theme switch / テーマの切り替え

`<kazoku-theme-switch>` is Light, Dark and Auto as one row of 48 px buttons. It writes `data-theme` on the page's `<html>` (or a `target` you name; Auto takes it off, so the device decides), keeps the choice in the address (`address`) and optionally in `localStorage` (`storage`), and sends `kazoku-themechange`.

`<kazoku-theme-switch>` はライト・ダーク・自動を選ぶ48 px のボタンを一列に並べます。ページの `<html>` または指定した `target` に `data-theme` を書き込みます。自動では属性を外して端末の設定に従います。選択をアドレス（`address`）と、指定すれば `localStorage`（`storage`）に保存し、`kazoku-themechange` を送ります。

```html
<kazoku-theme-switch address storage></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

The attributes, the event, the early-apply function for a server or a head script and the CSS to write are in [docs/theme-switch.md](docs/theme-switch.md). The demo has one in its header.

属性、イベント、サーバーや head 内のスクリプトで早めに適用する関数、指定する CSS は [docs/theme-switch.md](docs/theme-switch.md) にあります。デモではヘッダーに切り替えが付いています。

## Language picker / 言語の選択

`<kazoku-language-picker languages="en ja">` is a button for each language the page lists, each in its own name (English, 日本語). It writes `lang` on the page's `<html>` (or a `target`), keeps the choice in the address (`address`, `?lang=ja`) and optionally in `localStorage` (`storage`), and sends `kazoku-languagechange` with `{ lang, previous, reason, target }`. It starts in the address' language, then the remembered one, then the page's `value`, then the reader's browser languages, then the first code. It translates nothing; the page answers the event.

`<kazoku-language-picker languages="en ja">` はページが指定した言語ごとに、その言語の名前（English、日本語）でボタンを表示します。ページの `<html>` または `target` に `lang` を書き込み、アドレス（`address`、`?lang=ja`）と、指定すれば `localStorage`（`storage`）に選択を保存します。`kazoku-languagechange` で `{ lang, previous, reason, target }` を送ります。初期言語は、アドレス、保存した言語、ページの `value`、ブラウザーの言語、先頭のコードの順に決めます。翻訳は行わず、イベントに応じた処理はページ側で行います。

```html
<kazoku-language-picker languages="en ja" address storage></kazoku-language-picker>
<script type="module">import "@johnmorrisdotca/kazoku-ui/language-picker/define";</script>
```

See [docs/language-picker.md](docs/language-picker.md). The demo's own English and 日本語 choice is one.

[docs/language-picker.md](docs/language-picker.md) をご覧ください。デモで English と日本語を選ぶボタンが使用例です。

## Address state / アドレスの状態

Choices kept in the address, without an element: `createAddressState({ defaults })` with `get`, `set`, `remove`, `subscribe` and `flush`, writing with `replaceState` (no history entry, one write for the changes of a quarter of a second, a value at its default leaves the address, other parameters and the hash kept), and hearing back and forward. The theme switch, the language picker and the view controls keep their choices through it.

`createAddressState({ defaults })` を使うと、要素なしで選択をアドレスに残せます。`get`、`set`、`remove`、`subscribe`、`flush` があり、書き込みには `replaceState` を使います。履歴は増やさず、0.25秒内の変更を一度に書き込み、既定値に戻った項目はアドレスから外します。ほかのパラメーターとハッシュはそのままで、「戻る」「進む」にも対応します。テーマの切り替え、言語の選択、表示の操作はこの仕組みで選択を残します。

```js no-run
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const state = createAddressState({ defaults: { size: "m" } });
state.set("size", "l"); // ?size=l
state.subscribe(({ key, value }) => redraw(key, value));
```

See [docs/address-state.md](docs/address-state.md); the demo's `address.html` shows it.

[docs/address-state.md](docs/address-state.md) をご覧ください。デモの `address.html` でも試せます。

## Save image / 画像の保存

`<kazoku-save-image for="art">` is Save PNG and Save SVG for a canvas, an SVG or any element: a canvas at its own pixel size; an SVG as a stand-alone SVG (the styles it is drawn in written into it) or a PNG at `scale` (2 by default); any other element as a PNG, drawn with its computed styles. `name` is the file name, `background` the colour behind a PNG, `manual` makes the picture and the `kazoku-save` event (`{ blob, format, width, height, filename, reason }`) but downloads nothing. `kazoku-saveerror` says why it could not.

`<kazoku-save-image for="art">` はキャンバス、SVG、任意の要素を画像に保存します。キャンバスは元のピクセル寸法、SVG はスタイルを書き込んだ単独の SVG または `scale`（既定は 2）の PNG、そのほかの要素は計算済みスタイルで描画した PNG になります。`name` はファイル名、`background` は PNG の背景色です。`manual` は画像を作って `kazoku-save`（`{ blob, format, width, height, filename, reason }`）を送りますが、ダウンロードは行いません。失敗の理由は `kazoku-saveerror` で知らせます。

```html
<kazoku-save-image for="jersey" name="senshu-jersey"></kazoku-save-image>
<script type="module">import "@johnmorrisdotca/kazoku-ui/save-image/define";</script>
```

What a picture of an element cannot carry (web fonts, `::before`, cross-origin images), the element-free `renderImage` and `saveImage`, and the one `img-src data:` a strict policy needs are in [docs/save-image.md](docs/save-image.md); the demo's `save-image.html` saves all three kinds.

要素の画像に含められないもの（ウェブフォント、`::before`、別オリジンの画像）、要素なしで使う `renderImage` と `saveImage`、厳格なポリシーに必要な `img-src data:` は [docs/save-image.md](docs/save-image.md) にあります。デモの `save-image.html` で3種類とも保存できます。

## Speed buttons / 速さのボタン

`<kazoku-speed-buttons>` is one button for each speed (0.5×, 1×, 2× by default, no menu): the same element for Auto-turn in the view controls, a solar system's days a second (`steps="1 10 100"`) and a replay bar. The chosen speed is the `value` attribute, can be kept in the address, and is announced as `kazoku-speedchange`.

`<kazoku-speed-buttons>` は速さごとのボタンです（既定は 0.5×、1×、2×、メニューなし）。表示の操作の自動回転、太陽系の1秒あたりの日数（`steps="1 10 100"`）、リプレイバーで同じ要素を使えます。選んだ速さは `value` 属性に入り、アドレスにも保存でき、`kazoku-speedchange` で通知します。

```html
<kazoku-speed-buttons steps="0.5 1 2" value="1" address></kazoku-speed-buttons>
<script type="module">import "@johnmorrisdotca/kazoku-ui/speed-buttons/define";</script>
```

See [the guide](docs/guides/speed-buttons.md) for the attributes, the event and the functions without the element.

属性、イベント、要素なしで使える関数は[ガイド](docs/guides/speed-buttons.md)をご覧ください。

## Embed panel / 埋め込みパネル

`<kazoku-embed-panel>` is the "Put it in your page" panel every package of the family shares: a compact picker for the thing being embedded, a size, a tab for each way a page is made, the picture the code makes (scaled to fit its box), Copy with its name on it, Open the embed page, Read the docs and the credit line. The package gives it `generate` (the code of a tab) and `preview` (the picture); `embedSnippet` writes all seven tabs from one description of the element.

`<kazoku-embed-panel>` はファミリー共通の「自分のページに入れる」パネルです。埋め込む対象を選ぶ小さな欄、サイズ、ページの作り方ごとのタブ、枠に収まる生成画像、名前付きの「コードをコピー」ボタン、「埋め込みページを開く」「ドキュメントを読む」、クレジットが並びます。パッケージは `generate`（タブのコード）と `preview`（画像）を渡します。`embedSnippet` は一つの要素の説明から7タブのコードを書きます。

```html
<kazoku-embed-panel id="panel" kinds="html module react vue angular svelte iframe" docs-href="docs/"></kazoku-embed-panel>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
  import { embedSnippet } from "@johnmorrisdotca/kazoku-ui/embed-panel";
  document.getElementById("panel").generate = ({ kind, size }) =>
    embedSnippet(kind, { package: "@scope/dial", cdn: "https://cdn.jsdelivr.net/npm/@scope/dial@1.0.0", tag: "scope-dial", element: "element", entries: [], attrs: [["size", String(size)]], name: "dial", iframe: { src: "https://example.com/embed.html", title: "Dial", width: size, height: size } });
</script>
```

See [the guide](docs/guides/embed-panel.md) for the slots (a package's own choices and buttons), the picker, the events and a package that draws nothing, and [the survey](docs/embed-panel-survey.md) for which package's panel does each part best.

スロット（パッケージ独自の選択肢やボタン）、選択欄、イベント、描画を行わないパッケージについては[ガイド](docs/guides/embed-panel.md)、各機能の参考になるパネルは[調査](docs/embed-panel-survey.md)をご覧ください。

## Print layout / 印刷レイアウト

`buildSheet` makes a printable sheet: pages exactly the paper's size (`a4`, `letter`, `a3`, `tabloid`, tall or wide) with margins a home printer will not clip (12.7 mm), a header (the brand text you pass in, the package, the title, a "Name:" label and underline), an info box (region, flag, latitude band, season, level, language), a footer (credits, version, date, the address as a QR code and as text, the page number), type for children (names at 28 pt, lines 1.2 mm thick) or normal type, and a poster tiled over several pages with cut marks and glue strips. `printSheet` prints a print-only copy through the browser's own dialog, which saves a PDF too. The QR code is encoded by a small encoder in the package (byte mode, level M, versions 1 to 20), held by known answers and a decoder in the tests.

`buildSheet` は、実際の用紙と同じ寸法（`a4`、`letter`、`a3`、`tabloid`、縦・横）の印刷用紙面を作ります。家庭用プリンターで切れない12.7 mm の余白、見出し（渡したブランド表記、パッケージ、タイトル、「なまえ：」と下線）、情報欄（地域、旗、緯度帯、季節、レベル、言語）、フッター（クレジット、バージョン、日付、QR コードと文字で示すアドレス、ページ番号）を付けられます。子ども向け（名前は28 pt、線は1.2 mm）と通常の文字を選べ、切り取り線とのりしろ付きでポスターを複数ページに分けられます。`printSheet` は印刷専用のコピーをブラウザーの印刷画面で開き、PDF としても保存できます。QR コードはパッケージ内の小さなエンコーダー（バイトモード、レベル M、バージョン 1〜20）が作り、既知の出力とデコーダーでテストしています。

```js no-check
import { buildSheet, printCss, printSheet, tilePoster } from "@johnmorrisdotca/kazoku-ui/print";

document.head.append(Object.assign(document.createElement("style"), { textContent: printCss({ page: "a4", type: "kid" }) }));
const sheet = buildSheet({ page: "a4", type: "kid", language: "en", brand: "Space Program X", packageName: "My planets", title: "The planets", address: "https://example.com/planets/", pages: [picture] });
document.querySelector("#preview").append(sheet);
document.querySelector("#print").addEventListener("click", () => printSheet(sheet));
console.log(tilePoster({ widthMm: 400, heightMm: 300, page: "a4" }).pages); // 6
```

See [the guide](docs/guides/print.md) for every option and the demo's `print.html` for a sample sheet and a poster.

全オプションは[ガイド](docs/guides/print.md)、紙面とポスターの例はデモの `print.html` をご覧ください。

## Page header and credits / ページの見出しとクレジット

A visitor can land on any page of a demo, from a search, a shared link or a README. `<kazoku-page-header>` is one line in the page's top bar saying what the page is (the package's name, then what this page shows), with a Home link and a link to the printable sheets; `<kazoku-page-credits>` is the page's data credits, or one "Data and credits" link, above the footer, with a small form for a page that sits inside someone else's site. `pageHeadHtml` writes the `<title>` and description from the same words, and `pageProblems` checks a built page for all of it. English and Japanese, light and dark, 390 px wide, nothing to open. See [the guide](docs/guides/page-frame.md) and the demo's `page-frame.html`.

デモのどのページにも、検索や共有リンク、README から直接来る人がいます。`<kazoku-page-header>` は上部バーの一行にパッケージ名とそのページの内容、トップと印刷用紙面へのリンクを表示します。`<kazoku-page-credits>` はフッターの上にデータのクレジット、または「データとクレジット」へのリンクを一つ表示し、他のサイトへの埋め込みには簡潔な表示を用意しています。`pageHeadHtml` は同じ文言で `<title>` と説明を書き、`pageProblems` はビルド後のページでこれらをチェックします。英語と日本語、ライトとダーク、390 px 幅に対応し、別途開く操作はいりません。[ガイド](docs/guides/page-frame.md)とデモの `page-frame.html` をご覧ください。

## Shared 3D renderer / 共有3Dレンダラー

A page with many 3D views gets one WebGL context, handed to the focused view; the others are stills made once from the same renderer, kept in a budgeted list. Shared geometries,
materials, textures and models are counted and freed when the last view lets go. Nothing is drawn while the page rests or the view is out of sight, one animation frame is
requested at a time, and a canvas never passes 6 million pixels or 4096 a side. Context loss is handled in one place. **three.js is a peer dependency and is never bundled**:
your page passes `load: () => import("three")`, so it loads only when the first view goes live. How a package uses it, the API and the freeze checks: [docs/renderer.md](docs/renderer.md). Demo: `renderer.html`.

複数の 3D ビューがあるページでは、一つの WebGL コンテキストをフォーカス中のビューに渡します。ほかのビューには、同じレンダラーで一度だけ作った静止画を上限付きの一覧に保存します。共用のジオメトリ、マテリアル、テクスチャ、モデルは利用数を数え、最後のビューが手放したときに解放します。ページが静止中かビューが画面外のときは描画せず、アニメーションフレームは一度に一つだけ要求します。キャンバスは600万ピクセル、各辺4096ピクセルを超えません。コンテキスト喪失は一か所で処理します。**three.js はピア依存関係で、バンドルには含めません。** ページが `load: () => import("three")` を渡すと、最初のビューが動き始めたときにだけ読み込みます。使い方、API、フリーズテストは [docs/renderer.md](docs/renderer.md)、デモは `renderer.html` にあります。

```ts no-check
import { createSharedRenderer } from "@johnmorrisdotca/kazoku-ui/renderer";
const renderer = createSharedRenderer({ load: () => import("three") });
const view = renderer.view(host, item);   // item: { key, build({ three, assets, width, height }) => { scene, camera } }
host.addEventListener("focus", () => view.focus());
```

## One release workflow for the family's packages / ファミリー共通のリリースワークフロー

`.github/workflows/reusable-release.yml` is the release written once: from main, the tag must equal `package.json`'s version, the repo's check script runs, a version already on npm is skipped, the `v<version>` tag is made if missing, and `npm publish --provenance` runs by trusted publishing (no token). A package repo's `release.yml` calls it:

リリースの手順は `.github/workflows/reusable-release.yml` にまとめています。main から実行し、タグは `package.json` のバージョンと一致させます。リポジトリのチェックスクリプトを実行し、npm にあるバージョンはスキップします。`v<version>` タグがなければ作り、トークンなしの信頼された公開で `npm publish --provenance` を実行します。各パッケージの `release.yml` から呼び出します。

```yaml
jobs:
  release:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/reusable-release.yml@v0.7.2
```

npm accepts a called workflow: the trusted-publisher entry on npmjs.com names the **calling** file (`release.yml`), and `id-token: write` goes on both. To move a repo over, keep its file name `release.yml`, replace the body with the call, and pin to a released tag. The inputs, the sources and the steps are in [docs/release-workflow.md](docs/release-workflow.md).

npm は呼び出されたワークフローからも公開できます。npmjs.com の trusted publisher 設定には**呼び出し元**のファイル（`release.yml`）を指定し、両方に `id-token: write` を設定します。リポジトリを移行するときは、`release.yml` の名前を保ち、中身を呼び出しに置き換え、公開済みのタグに固定します。入力、参照先、手順は [docs/release-workflow.md](docs/release-workflow.md) にあります。

## One AGENTS.md for the family's package repos / ファミリーのリポジトリで共通の AGENTS.md

`templates/AGENTS.md` is the agent-instruction file every package repo can start from: the family rules (read spx-stats `docs/package-work.md` first, the board and ticket prefix, ports, checks, release, hand-off) above a marker, and the repo's own facts below it. See [docs/agents-template.md](docs/agents-template.md).

`templates/AGENTS.md` は各パッケージのリポジトリで使える作業指示ファイルです。マーカーの上にはファミリーのルール（最初に読む spx-stats の `docs/package-work.md`、ボードとチケットの接頭辞、ポート、チェック、リリース、引き継ぎ）、下にはリポジトリ固有の情報を書きます。[docs/agents-template.md](docs/agents-template.md) をご覧ください。

## Content-Security-Policy

The styles are adopted as a constructable stylesheet (`adoptedStyleSheets`), so a page with `style-src 'self'` and no `'unsafe-inline'` needs no hash and no allowance. A browser without it gets a `<style>` carrying the element's `nonce`. What a page needs is in [docs/csp.md](docs/csp.md), and the demo's `csp.html` runs under a strict policy.

スタイルには構築可能なスタイルシート（`adoptedStyleSheets`）を使います。`style-src 'self'` があり `'unsafe-inline'` がないページでも、ハッシュや例外の許可は必要ありません。未対応のブラウザーでは、要素の `nonce` を持つ `<style>` を使います。ページ側の設定は [docs/csp.md](docs/csp.md) にあり、デモの `csp.html` は厳格なポリシーのもとで動きます。

## Size / サイズ

Gzipped, unbundled. View controls: the element and its definition about 9.3 KB, the controller 5.0 KB, the sight watch 0.6 KB, the maths 2.1 KB, the address 1.4 KB, the levels and layouts 0.6 KB, the zoom scale 1.5 KB, the labels 0.9 KB and the styles 4.0 KB (the four layouts and the slider). Theme switch: the element and its definition 3.3 KB, the choices 1.0 KB, the labels 0.3 KB and the styles 0.3 KB. Language picker: the element and its definition 2.8 KB, the codes and names 1.7 KB, the labels 0.3 KB. Save image: the element and its definition 3.0 KB, the rendering 3.6 KB, the formats and file names 1.0 KB, the labels 0.4 KB. Address state: 2.1 KB. Shared 3D renderer: 9.3 KB (the renderer 4.5, the scheduler 1.6, the assets 1.4, the stills 0.6, the pixel budget 0.8, the index 0.4), the test kit 1.6 KB; three.js is the page's own and is not counted. Shared by parts: the style adoption 0.8 KB, the base styles 1.0 KB, the page's colours 0.5 KB and the target and the store 0.6 KB. `pnpm test:package` prints them. Nothing is loaded from the network.

バンドルせず gzip 圧縮したサイズです。表示の操作は、要素と定義が約9.3 KB、コントローラーが5.0 KB、表示範囲の監視が0.6 KB、計算が2.1 KB、アドレスが1.4 KB、操作レベルとレイアウトが0.6 KB、ズームの目盛りが1.5 KB、ラベルが0.9 KB、スタイル（4種類のレイアウトとスライダー）が4.0 KB です。テーマの切り替えは要素と定義が3.3 KB、選択肢が1.0 KB、ラベルとスタイルがそれぞれ0.3 KB です。言語の選択は要素と定義が2.8 KB、コードと名前が1.7 KB、ラベルが0.3 KB です。画像の保存は要素と定義が3.0 KB、描画が3.6 KB、形式とファイル名が1.0 KB、ラベルが0.4 KB です。アドレスの状態は2.1 KB です。共有3Dレンダラーは9.3 KB（レンダラー4.5、スケジューラー1.6、素材1.4、静止画0.6、ピクセル数の上限0.8、インデックス0.4）、テスト用の部品は1.6 KB です。ページ側の three.js は含めません。共通部分はスタイルの適用が0.8 KB、基本スタイルが1.0 KB、ページの配色が0.5 KB、操作対象と保存先が0.6 KB です。`pnpm test:package` で表示できます。ネットワークから読み込むものはありません。

## Checks / チェック

`pnpm check` runs Biome lint, strict TypeScript, Vitest with coverage floors, the build and the packed-package check. `pnpm test:demo` runs Playwright screenshot and axe checks alongside the demo in Chromium and WebKit at a phone's width and a desk's: the controls in the first screen, a toggle during Auto-turn leaves the angle advancing, the frame loop counted at `requestAnimationFrame` (nothing out of sight or hidden, one callback a page frame otherwise, a moved element too), the zoom readout against the state after every way of zooming, the speed button adding no row, each layout's controls, rows and sizes (compact one row on a phone, turning adding no row), the zoom slider by keys, mouse and touch, its marks for several ranges and always the true zoom, the layouts page, a button or link inside the view still clicks while a drag turns it, the opening zoom and fit scale, zoom about the pointer, zoom about an anchor (`?anchor=pin`), Arrow Up either way (`?key-tilt=wheel`), `?stop-turn`, `?tilt-step=1`, pan when zoomed, touch, the address, the labels, reduced motion, the controls styled under a strict `style-src` with no violation, `demo/csp.html`, the theme switch and the language picker in each browser and size, the address state, back and forward and no history added, on `demo/address.html`, and the save buttons: each file read back from disk, on `demo/save-image.html`, and the shared 3D renderer on `demo/renderer.html`: one WebGL context over fifty focus changes, nothing drawn or requested at rest, the GPU objects and heap flat, the canvas within budget at 5K, context loss, out of sight, the stills' byte budget, and three.js fetched only when a view goes live.

`pnpm check` は Biome の lint、厳格な TypeScript チェック、カバレッジの下限を設けた Vitest、ビルド、配布用にまとめたパッケージのチェックを実行します。`pnpm test:demo` はスマートフォン幅とパソコン幅の Chromium と WebKit で、デモを動かしながら Playwright のスクリーンショットと axe のチェックを実行します。最初の画面に操作が見えること、自動回転中に切り替えても角度が進むこと、`requestAnimationFrame` の回数（画面外や非表示なら0、そうでなければページの各フレームに1回。要素を移動しても同じ）、あらゆるズーム操作後の倍率と状態の一致、速さのボタンで行が増えないこと、各レイアウトの操作、行数、サイズ（スマートフォンのコンパクト表示は1行で、回転中も行は増えません）を調べます。ズームスライダーのキー、マウス、タッチ操作、複数の範囲の目盛りと実際の倍率、レイアウトのページ、ビュー内のボタンやリンクをクリックできドラッグでは回転すること、初期ズームと全体表示の倍率、ポインターや基準点（`?anchor=pin`）まわりのズーム、上矢印キーの両方向の動き（`?key-tilt=wheel`）、`?stop-turn`、`?tilt-step=1`、拡大時の移動、タッチ、アドレス、ラベル、動きを減らす設定も確認します。厳格な `style-src` に違反せず操作にスタイルを適用できること、`demo/csp.html`、各ブラウザーと画面幅でのテーマと言語の選択、`demo/address.html` でのアドレスの状態・戻る・進む・履歴を増やさないこと、`demo/save-image.html` での保存ボタンとディスクからの各ファイルの読み直しも調べます。`demo/renderer.html` では、50回のフォーカス切り替えで WebGL コンテキストが一つであること、停止中に描画も要求もしないこと、GPU オブジェクト数とヒープが増えないこと、5K でキャンバスが上限内であること、コンテキスト喪失、画面外、静止画のバイト数上限、ビューが動き始めたときだけ three.js を取得することを確認します。

## Theming / テーマの設定

Every part follows the page's colours: `data-theme="light"` or `"dark"` on the page forces them, and without it the device decides. `theme="light"` or `theme="dark"` on one element gives it a look of its own. The colours are custom properties on the element: `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`; the parts are `bar`, `field`, `slider` and `button` (and `group` for the others).

どの部品もページの配色に従います。ページの `data-theme="light"` または `"dark"` で配色を固定し、指定がなければ端末の設定に従います。一つの要素に `theme="light"` または `theme="dark"` を指定すれば、その要素だけ配色を変えられます。配色には要素のカスタムプロパティ `--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent` を使います。パーツは `bar`、`field`、`slider`、`button`（ほかの要素では `group` も）です。

```html
<style>
  kazoku-theme-switch, kazoku-language-picker { --kazoku-accent: #2457d6; --kazoku-line: #c9cdd6; }
</style>
<kazoku-theme-switch></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

## Accessibility / アクセシビリティ

Controls are on or right beside the view and visible without scrolling; changing a control never stops or resets the turn; every control is 48 px; the choices are radio groups with one tab stop and the arrow keys; the zoom is announced politely once it has settled; each language button carries its own `lang`; reduced motion gets no automatic turn. The rules and the labels are in [Accessibility and labels](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/accessibility-and-labels.md).

操作はスクロールせず見えるようにビューの上かすぐ横に置きます。操作を変えても回転は停止もリセットもしません。すべての操作は48 px、選択肢は Tab で一か所に移動し、矢印キーで選ぶラジオグループです。ズームが落ち着いてから倍率を読み上げに通知し、各言語のボタンにはその言語の `lang` を付けます。動きを減らす設定では自動回転しません。ルールとラベルは[アクセシビリティとラベル](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/accessibility-and-labels.md)にあります。

## Versions / バージョン

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

1.0.0 から[セマンティック バージョニング](https://semver.org/)に従います。

| Version / バージョン | What changes in it / 変更内容 |
| --- | --- |
| Patch (1.0.**1**) | Fixes: a part does what its documentation says again. Nothing public is added, removed or renamed.<br>修正です。部品が再びドキュメントどおりに動きます。公開部分の追加、削除、名前の変更はありません。 |
| Minor (1.**1**.0) | New parts, subpaths, elements, attributes, events, properties, exports, labels, CSS custom properties and options, and new behaviour that a page switches on. Nothing that exists changes.<br>新しい部品、サブパス、要素、属性、イベント、プロパティ、エクスポート、ラベル、CSS カスタムプロパティ、オプション、ページ側で有効にする新しい動作です。既存の機能は変わりません。 |
| Major (**2**.0.0) | Removing or renaming anything public, or a breaking change to it: a changed default, argument, type, event detail, label key, custom property or part that asks something of a page.<br>公開部分の削除、名前の変更、互換性を壊す変更です。既定値、引数、型、イベントの詳細、ラベルのキー、カスタムプロパティ、ページ側で対応が必要になる部品の変更などが含まれます。 |

**What is public API.** Pages build on these, and a major version is the only time one is removed or breaks:

**公開 API の範囲です。** ページは以下を使って組み立てられます。削除や互換性を壊す変更はメジャーバージョンでのみ行います。

- every export of every subpath in `package.json`'s `exports`, with its name, arguments and types, as [docs/API.md](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md) lists them, and the three commands the package installs (`kazoku-ci-image`, `kazoku-browser-lock`, `kazoku-browser-queue`);
  `package.json` の `exports` にあるすべてのサブパスの全エクスポートと、その名前、引数、型（一覧は [docs/API.md](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md)）、パッケージがインストールする3つのコマンド（`kazoku-ci-image`、`kazoku-browser-lock`、`kazoku-browser-queue`）。
- the custom element tags (`<kazoku-view-controls>` and the rest), their attributes, properties, methods, events and the `detail` of each event, and the `<slot>` names;
  カスタム要素のタグ（`<kazoku-view-controls>` など）、属性、プロパティ、メソッド、イベントとその `detail`、`<slot>` の名前。
- the CSS: the custom properties (`--kazoku-*` on the elements, `--kui-*` for the interface tokens), the `::part()` names, and the `.kazoku-*` classes that the `print` part writes into a page;
  CSS のカスタムプロパティ（要素の `--kazoku-*` とインターフェースのトークンの `--kui-*`）、`::part()` の名前、`print` 部品がページに書き込む `.kazoku-*` クラス。
- the address keys (`DEFAULT_KEYS`), the storage keys, and the label keys of the English and Japanese tables.
  アドレスのキー（`DEFAULT_KEYS`）、保存先のキー、英語と日本語のラベル表のキー。

What is not public: the markup inside an element's shadow root (only its parts are), a `data-*` attribute that no guide names, a file that `exports` does not list (it cannot be imported), the demo, and the files in `templates/`, which a package copies and which are versioned by their hashes.

公開 API に含まれないのは、要素のシャドウルート内のマークアップ（パーツを除く）、どのガイドにも載っていない `data-*` 属性、`exports` にない読み込み不可のファイル、デモ、パッケージがコピーしてハッシュで版を管理する `templates/` 内のファイルです。

If your pages need the parts to look and act exactly as they do today, pin an exact version (`"@johnmorrisdotca/kazoku-ui": "1.0.0"`) rather than a range. A range such as `^1.0.0` takes only minor versions and fixes, which add and fix and change nothing that exists. Old versions stay on npm and on the CDN. The package does not keep old parts inside itself.

部品の見た目と動きを今とまったく同じに保ちたい場合は、範囲ではなく特定のバージョン（`"@johnmorrisdotca/kazoku-ui": "1.0.0"`）に固定します。`^1.0.0` などの範囲では、既存の機能を変えない追加や修正を含むマイナーバージョンと修正版だけが入ります。以前のバージョンは npm と CDN に残ります。パッケージ内に古い部品は残しません。

## Limits / 制限

- **The Japanese labels have not yet been read by a native speaker.**
  **日本語のラベルは、まだ日本語の母語話者による確認を受けていません。**
- **The demo's scene is a CSS 3D card;** the package has no opinion about what draws.
  **デモのシーンは CSS 3D のカードです。** パッケージは描画方法を指定しません。
- **A picture of an element** (save image) cannot carry web fonts, `::before` or `::after`, or a cross-origin image: draw those into a canvas and save the canvas.
  画像の保存で**要素を画像にする**と、ウェブフォント、`::before`、`::after`、別オリジンの画像は含められません。キャンバスに描いて保存してください。
- **Several visible live 3D views at once are not supported** by the shared renderer: that is its point.
  **動いている複数の 3D ビューを同時に表示すること**は、共有レンダラーの設計上、対応していません。
- **WebKit has no software GL switch,** so off CI its tests skip the pages that draw WebGL.
  **WebKit にはソフトウェア GL への切り替えがないため**、CI 以外のテストでは WebGL で描画するページをスキップします。
- **Changes to the interface follow [Versions](#versions--バージョン):** [Upgrading](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/upgrading.md) lists what asks something of you.
  **インターフェースの変更は[バージョン](#versions--バージョン)のルールに従います。** 対応が必要な変更は[アップグレード](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/upgrading.md)に載っています。

## Browser and runtime support / 対応ブラウザーと実行環境

The elements need custom elements, shadow DOM and constructable stylesheets (Chrome, Edge, Firefox and Safari 16.4 or later; older Safari falls back to a `<style>` that carries the element's `nonce`). The demo is played in Chromium and WebKit, at a phone's width and a desk's. Node 22 or later builds and tests it (22.18 or later to run the TypeScript tests directly); the pure modules import on a server. To load an element only where it can run:

要素にはカスタム要素、シャドウ DOM、構築可能なスタイルシートが必要です（Chrome、Edge、Firefox、Safari 16.4 以降。古い Safari では要素の `nonce` を持つ `<style>` を使います）。デモはスマートフォン幅とパソコン幅の Chromium と WebKit で動かします。ビルドとテストには Node 22 以降（TypeScript のテストを直接実行するなら 22.18 以降）を使います。純粋なモジュールはサーバーでも読み込めます。要素が動く環境だけで読み込むには、次のようにします。

```js no-run
if ("customElements" in window) {
  await import("@johnmorrisdotca/kazoku-ui/theme-switch/define");
}
```

## Languages / 言語

Every label is in English and in Japanese, and a unit test holds that every key is in both. `lang="ja"` (on the element or on a parent) chooses Japanese; anything else is English. Your own words go over either set: `element.words = { front: "Home" }`, or `wordsFor("ja", { front: "ホーム" })`. The language picker names each language in its own language. The guides have a Japanese page each, in [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja).

すべてのラベルは英語と日本語で用意され、どのキーも両方にあることをユニットテストで確認します。要素か親要素に `lang="ja"` を付けると日本語、それ以外は英語です。どちらの文言も `element.words = { front: "Home" }` や `wordsFor("ja", { front: "ホーム" })` で上書きできます。言語の選択では各言語をその言語の名前で表示します。ガイドの日本語版は [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja) にあります。

## Roadmap / 今後の予定

Parts that arrive later: picture-tile pickers, Help, GitHub and npm pills and the family's backgrounds, each a new subpath that changes nothing that exists. Next for what is here: the Japanese labels read by a native speaker, and the family's other packages moving to the shared parts.

今後は画像タイルで選ぶ部品、ヘルプ、GitHub と npm のピル型ボタン、ファミリー共通の背景を追加します。いずれも新しいサブパスで、既存の部品は変えません。今ある部品では、日本語ラベルを母語話者に確認してもらい、ファミリーのほかのパッケージを共通部品へ移行します。

## The family's look / ファミリーの見た目

The demo-site look every family package shares is in this package: `@johnmorrisdotca/kazoku-ui/family.css` (the stylesheet; `kazoku-family-css site` copies it beside a site's pages), `family-template` (`familyHeader` with page tabs, a Resources list, the Menu and rows of a package's own; `familyFooter`, `familyHead`, `FAMILY_SCRIPT` and the list of the family), `family-readme` (the README's family block; `kazoku-family-readme`), and `docs-site` (the documentation site generator; `kazoku-docs-site build`). A package depends on kazoku-ui and keeps no copy. [The family's look](docs/guides/family-look.md) has every export and how to move a package over; [the demo](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html) shows it.

ファミリーのデモサイトに共通する見た目は、このパッケージにまとまっています。`@johnmorrisdotca/kazoku-ui/family.css` はスタイルシートで、`kazoku-family-css site` がサイトのページと同じ場所にコピーします。`family-template` にはページのタブ、リソース一覧、メニュー、パッケージ独自の設定行を持つ `familyHeader` のほか、`familyFooter`、`familyHead`、`FAMILY_SCRIPT`、ファミリー一覧があります。`family-readme` は README のファミリー欄（`kazoku-family-readme`）、`docs-site` はドキュメントサイトの生成（`kazoku-docs-site build`）を担います。各パッケージは kazoku-ui に依存し、コピーを持ちません。[ファミリーの見た目](docs/guides/family-look.md)に全エクスポートと移行手順があり、[デモ](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html)で見られます。

## Architecture / アーキテクチャ

One part, one subpath; the pure code, the element and the registration are three files; a part never draws the page's scene; the shared internals (styles, adoption, scheme, store, target) are not exported. See the [architecture guide](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/architecture.md).

部品ごとにサブパスがあり、純粋なコード、要素、登録は三つのファイルに分かれます。部品はページのシーンを描画しません。共通の内部処理（スタイル、スタイルの適用、配色、保存、操作対象）は公開しません。[アーキテクチャのガイド](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/architecture.md)をご覧ください。

## Demos / デモ

[The demo](https://johnmorrisdotca.github.io/kazoku-ui/) has the view controls, the language picker and the theme switch in its header. Beside it: [choice buttons](https://johnmorrisdotca.github.io/kazoku-ui/choice.html), [speed buttons](https://johnmorrisdotca.github.io/kazoku-ui/speed.html), [the replay bar](https://johnmorrisdotca.github.io/kazoku-ui/replay.html), [the time scrubber](https://johnmorrisdotca.github.io/kazoku-ui/scrubber.html), [the options window](https://johnmorrisdotca.github.io/kazoku-ui/options.html), [the wide layout](https://johnmorrisdotca.github.io/kazoku-ui/wide.html), [the page header and credits](https://johnmorrisdotca.github.io/kazoku-ui/page-frame.html), [layouts](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html), [an element that carries the controls](https://johnmorrisdotca.github.io/kazoku-ui/carry.html), [a view with its own controller](https://johnmorrisdotca.github.io/kazoku-ui/own-controller.html), [the builder](https://johnmorrisdotca.github.io/kazoku-ui/builder.html), [address state](https://johnmorrisdotca.github.io/kazoku-ui/address.html), [save image](https://johnmorrisdotca.github.io/kazoku-ui/save-image.html), [print layout](https://johnmorrisdotca.github.io/kazoku-ui/print.html), [the shared renderer](https://johnmorrisdotca.github.io/kazoku-ui/renderer.html), [the shared scene](https://johnmorrisdotca.github.io/kazoku-ui/scene.html), [exact grab](https://johnmorrisdotca.github.io/kazoku-ui/grab.html) and [a strict Content-Security-Policy](https://johnmorrisdotca.github.io/kazoku-ui/csp.html).

[デモ](https://johnmorrisdotca.github.io/kazoku-ui/)には表示の操作があり、ヘッダーには言語の選択とテーマの切り替えがあります。ほかに[選択ボタン](https://johnmorrisdotca.github.io/kazoku-ui/choice.html)、[速さのボタン](https://johnmorrisdotca.github.io/kazoku-ui/speed.html)、[リプレイバー](https://johnmorrisdotca.github.io/kazoku-ui/replay.html)、[時間スクラバー](https://johnmorrisdotca.github.io/kazoku-ui/scrubber.html)、[オプションの窓](https://johnmorrisdotca.github.io/kazoku-ui/options.html)、[ワイド表示](https://johnmorrisdotca.github.io/kazoku-ui/wide.html)、[ページの見出しとクレジット](https://johnmorrisdotca.github.io/kazoku-ui/page-frame.html)、[レイアウト](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html)、[操作を持つ要素](https://johnmorrisdotca.github.io/kazoku-ui/carry.html)、[専用コントローラー付きのビュー](https://johnmorrisdotca.github.io/kazoku-ui/own-controller.html)、[ビルダー](https://johnmorrisdotca.github.io/kazoku-ui/builder.html)、[アドレスの状態](https://johnmorrisdotca.github.io/kazoku-ui/address.html)、[画像の保存](https://johnmorrisdotca.github.io/kazoku-ui/save-image.html)、[印刷レイアウト](https://johnmorrisdotca.github.io/kazoku-ui/print.html)、[共有レンダラー](https://johnmorrisdotca.github.io/kazoku-ui/renderer.html)、[共有シーン](https://johnmorrisdotca.github.io/kazoku-ui/scene.html)、[つかんだ点の追従](https://johnmorrisdotca.github.io/kazoku-ui/grab.html)、[厳格な Content-Security-Policy](https://johnmorrisdotca.github.io/kazoku-ui/csp.html)を試せます。

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/builder-dark.webp">
<img alt="The builder: the part chosen in a row of buttons, its options beside the live preview, and the code to copy under them" src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/builder-light.webp">
</picture>

## Documentation / ドキュメント

| Guide / ガイド | What it covers / 内容 |
|---|---|
| [Getting started](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/getting-started.md) | The parts in a few minutes<br>部品を数分で使い始める方法 |
| [View controls](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/view-controls.md) | Every attribute, the event, the keys, the address<br>全属性、イベント、キー、アドレス |
| [Layouts and the zoom slider](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/layouts-and-zoom.md) | The four layouts and the slider's scale<br>4種類のレイアウトとスライダーの目盛り |
| [The view controller and its arithmetic](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/view-controller.md) | The controller without the element<br>要素を使わずにコントローラーを使う方法 |
| [An element that carries the controls](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/element-controls.md) | One call that gives a package's own element the hands, and the zoom range<br>パッケージ独自の要素に操作を追加する一つの呼び出しとズーム範囲 |
| [Theme switch](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/theme-switch.md) | Light, Dark and Auto<br>ライト・ダーク・自動 |
| [A settings menu](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/menu.md) | One button for the page's own controls<br>ページ独自の操作を一つのボタンにまとめる方法 |
| [Language picker](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/language-picker.md) | Each language in its own name<br>各言語をその言語の名前で表示 |
| [Furigana](docs/guides/ruby.md) | Kana readings above kanji names and labels<br>漢字の名前やラベルの上に付けるかなの読み |
| [Address state](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/address-state.md) | Choices kept in the link<br>リンクに保存する選択内容 |
| [Save image](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/save-image.md) | A canvas, an SVG or an element as a picture<br>キャンバス、SVG、要素を画像として保存 |
| [Print layout](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/print.md) | Printable sheets, a poster over pages, a QR code, Print / save PDF<br>印刷用紙面、複数ページのポスター、QR コード、印刷／PDF として保存 |
| [Collection picker](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/collection-picker.md) | Search a list, and a chosen list to add, remove and reorder<br>一覧の検索と、選んだ項目の追加、削除、並べ替え |
| [Search box](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/search-box.md) | One box for several kinds of result: groups, kind chips, an icon and actions on each row, and a preview of the highlighted result beside the list or in a sheet<br>複数種類の結果を一つの欄に表示します。グループ、種類のチップ、各行のアイコンと操作、一覧の横かパネル内に出る選択中の結果のプレビューがあります。 |
| [Filter bar](docs/guides/filter-bar.md) | A chip for each filter on a desk, a Filters button and sheet on a phone, with a [demo](https://johnmorrisdotca.github.io/kazoku-ui/filters.html)<br>パソコンでは条件ごとのチップ、スマートフォンでは絞り込みボタンとパネルが出ます。[デモ](https://johnmorrisdotca.github.io/kazoku-ui/filters.html) |
| [Favourites](docs/guides/favourites.md) | A heart button and a My favourites panel, local first, with export, import and a sync adapter, with a [demo](https://johnmorrisdotca.github.io/kazoku-ui/favourites.html)<br>ハートボタンと「お気に入り」パネルです。まず端末に保存し、書き出しと読み込み、同期用のアダプターが使えます。[デモ](https://johnmorrisdotca.github.io/kazoku-ui/favourites.html) |
| [Recent searches](docs/guides/recent-searches.md) | A local history under a search input, with a [demo](https://johnmorrisdotca.github.io/kazoku-ui/recent-searches.html)<br>検索欄の下に出る、端末に保存した履歴です。[デモ](https://johnmorrisdotca.github.io/kazoku-ui/recent-searches.html) |
| [Choice buttons](docs/guides/choice-buttons.md) | One group of buttons in place of a drop-down, with a [demo](https://johnmorrisdotca.github.io/kazoku-ui/choice.html); a 2D or 3D view choice is always buttons<br>ドロップダウンに代わる一組のボタンです。[デモ](https://johnmorrisdotca.github.io/kazoku-ui/choice.html)があります。2D と 3D のビューを選ぶときは常にボタンを使います。 |
| [Speed buttons](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/speed-buttons.md) | 0.5×, 1×, 2× or your own steps, kept in an attribute and the address<br>0.5×、1×、2×、または独自の段階を指定でき、選択は属性とアドレスに残ります。 |
| [The shared renderer](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/renderer.md) | One WebGL context, and the freeze checks<br>一つの WebGL コンテキストとフリーズテスト |
| [The family clock](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/clock.md) | One moment, speed and play for every view; opens moving; reduced motion<br>すべてのビューで時刻、速さ、再生状態を共有します。最初から動き、動きを減らす設定にも対応します。 |
| [The shared scene](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/scene.md) | One scene, camera and clock from many packages' layers, the SPX frame, two depth slices<br>複数パッケージのレイヤーを一つのシーン、カメラ、時計で扱います。SPX の座標系と二つの奥行き区間を使います。 |
| [The browser lock](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/browser-lock.md) | One headless browser at a time: a line in `playwright.config`, or `withBrowserLock` in a script; and `kazoku-ci-image`, runs in CI's own image in CPU-fenced slots<br>`playwright.config` の一行か、スクリプトの `withBrowserLock` でヘッドレスブラウザーを一度に一つに制限します。`kazoku-ci-image` は CI と同じイメージで、CPU の割り当てを分けて実行できます。 |
| [Frameworks and CSP](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/frameworks-and-csp.md) | React, Vue, Svelte, Angular, servers, strict policies<br>React、Vue、Svelte、Angular、サーバー、厳格なポリシー |
| [Accessibility and labels](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/accessibility-and-labels.md) | The rules and the words<br>ルールと文言 |
| [Architecture](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/architecture.md) | The parts and the rules<br>部品とルール |
| [Troubleshooting and FAQ](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/troubleshooting.md) | A bar that does nothing, an unknown tag<br>バーが動かないときや、タグが認識されないとき |
| [Upgrading](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/upgrading.md) | What each version asks of you<br>バージョンごとに必要な対応 |

Each guide has a Japanese page of the same name in [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja). The reference for every export is [docs/API.md](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md), written from the built declarations. The repository's own notes: [theme switch](docs/theme-switch.md), [language picker](docs/language-picker.md), [address state](docs/address-state.md), [save image](docs/save-image.md), [renderer](docs/renderer.md), [the drag rule](docs/drag-rule.md), [CSP](docs/csp.md), [labels](docs/labels.md), [the package standard](docs/package-standard.md).

各ガイドと同じ名前の日本語版が [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja) にあります。全エクスポートのリファレンスは、ビルドした型宣言から作る [docs/API.md](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md) です。リポジトリには[テーマの切り替え](docs/theme-switch.md)、[言語の選択](docs/language-picker.md)、[アドレスの状態](docs/address-state.md)、[画像の保存](docs/save-image.md)、[レンダラー](docs/renderer.md)、[ドラッグのルール](docs/drag-rule.md)、[CSP](docs/csp.md)、[ラベル](docs/labels.md)、[パッケージ標準](docs/package-standard.md)の資料もあります。

## Development / 開発

```sh
pnpm check          # Biome lint, strict TypeScript, coverage, build and packed-package check
pnpm test:coverage  # Vitest coverage, with four thresholds that only rise
pnpm test:package   # pack it as npm does, install it in an empty project, import every entry
pnpm test:demo      # Chromium and WebKit, with screenshots and axe checks
pnpm test:readme    # every example of the README and the guides, run in Node and in a browser
pnpm docs:api       # rewrite docs/API.md from the built declarations
pnpm docs:check     # the reference is current, every guide has its Japanese page, every link and picture is there
pnpm screenshots    # the pictures of the README and the guides (docs/images)
pnpm dev            # the demo on http://127.0.0.1:8075/
```

The shared Biome config is available as `@johnmorrisdotca/kazoku-ui/biome.json`. Family packages extend it in their own config and keep the repo-specific settings there. The [family tooling template](docs/agents-template.md#new-and-synced-package-tooling) shows how to set up or sync a repo.

共通の Biome 設定は `@johnmorrisdotca/kazoku-ui/biome.json` にあります。ファミリーのパッケージは各自の設定でこれを継承し、リポジトリ固有の設定はそこに書きます。リポジトリを作成・同期する手順は[ファミリー共通の設定テンプレート](docs/agents-template.md#new-and-synced-package-tooling)をご覧ください。

## Contributing / コントリビューション

See [CONTRIBUTING.md](CONTRIBUTING.md): no runtime dependencies, one part to a subpath, a part never draws the page's scene, labels in both languages, no marks, and tests for what you change. Add a line to `CHANGELOG.md` under **Unreleased** for a change a user would notice. `templates/` and `docs/package-standard.md` are what the family's other packages copy unchanged.

[CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。実行時の依存関係はなく、部品ごとにサブパスがあり、部品はページのシーンを描きません。ラベルは両言語で用意し、マークは使わず、変更した箇所をテストします。ユーザーが気づく変更は `CHANGELOG.md` の **Unreleased** に一行追加します。ファミリーのほかのパッケージは `templates/` と `docs/package-standard.md` をそのままコピーします。

## Changes / 変更履歴

Every release, dated, is in [CHANGELOG.md](CHANGELOG.md).

日付付きの全リリースは [CHANGELOG.md](CHANGELOG.md) にあります。

## Licence / ライセンス

MIT. No brand, league or sponsor mark is in this package.

MIT ライセンスです。ブランド、リーグ、スポンサーのマークは含まれていません。

<p align="center"><a href="https://johnmorrisdotca.github.io/kazoku-ui/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/thumbnail.png" alt="Kazoku UI: the Space Shuttle in 3D, turned and tipped, over the view controls that turn it." width="1200"></picture></a></p>

# Kazoku UI 家族

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/hero-dark.webp">
<img alt="The demo: in its header the English and 日本語 choice and the Light, Dark and Auto switch; below, the Space Shuttle in 3D, turned a little and tipped, on a dark ground with dots, and two buttons that choose the Shuttle or Saturn. Under it the view controls: an Angle slider, an Auto-turn button, zoom out, the zoom readout, zoom in and Fit, and a small More button." src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/hero-light.webp" width="720">
</picture>

Shared interface parts for the package family, in one package. Each part has its own subpath, so a page loads only what it uses. No required dependency on anyone else's packages: the one dependency is [Ludishtein](https://github.com/johnmorrisdotca/ludishtein), from the same family. MIT.
The main part is the **view controls** for any 3D or zoomable view. They do not draw the scene: they report the user's choices to your page, and your canvas, WebGL,
SVG or CSS 3D applies them.

ファミリー共通のインターフェース部品を、独自のバージョンを持つパッケージにまとめました。部品ごとにサブパスがあり、ページは使うものだけを読み込みます。外部のパッケージは必要ありません。実行時の依存は、同じファミリーの [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) だけです。MIT ライセンスです。中心となる部品は、3D やズームできるビューの**表示の操作**です。シーンの描画は行わず、ユーザーの選択をページに知らせます。ページ側のキャンバス、WebGL、SVG、CSS 3D がそれを反映します。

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

The pure functions also work without a page:

ページを使わず、純粋関数だけでも使えます。

```js
import { formatAddress, parseAddress, zoomMarks, zoomText } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(formatAddress("?x=1", { yaw: 40, tilt: 10, zoom: 2 })); // ?x=1&yaw=40&tilt=10&zoom=2
console.log(JSON.stringify(parseAddress("?yaw=40&zoom=2"))); // {"yaw":40,"zoom":2}
console.log(zoomMarks(1, 5).map((mark) => mark.zoom).join(" ")); // 1 2 3 5
console.log(zoomText(2.44)); // 2.4×
```

## Who it is for / こんなときに

- A page or a package with a 3D or zoomable view (a card, a globe, a rocket, a map) that people can turn, tilt, zoom and move, without writing the controls yourself.
  カードや地球儀、ロケット、地図など、3D やズームできるビューを表示するページやパッケージ向けです。操作を一から作らずに、回転、傾き、ズーム、移動ができます。
- A site where the language choice and the Light, Dark or Auto switch should look and behave the same on every page and in every package of a family.
  言語の選択とライト・ダーク・自動の切り替えを、ファミリーの全ページ、全パッケージで同じ見た目と動きにしたいサイト向けです。
- A page that needs Save PNG and Save SVG for a canvas, an SVG or a part of the page.
  キャンバス、SVG、ページの一部を PNG や SVG として保存できるようにしたいページ向けです。
- A page with many 3D views that must share one WebGL context and stay within a pixel budget.
  複数の 3D ビューを一つの WebGL コンテキストとピクセル数の上限内で扱いたいページ向けです。
- An app that uses a framework: the parts are standard custom elements, and each also has ordinary modules.
  フレームワークを使うアプリにも使えます。部品は標準のカスタム要素で、通常のモジュールも付いています。

## Features / 特長

- **One dependency, from the same family, and one subpath per part.** A page loads only what it uses. [Ludishtein](https://github.com/johnmorrisdotca/ludishtein), which finds the word behind a typing mistake, is loaded only by a search that needs it.
  **依存は同じファミリーの1つだけで、部品ごとにサブパスがあります。** ページは使うものだけを読み込みます。打ち間違いから正しい語を見つける [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) は、「もしかして」の提案が必要な検索のときにだけ読み込みます。
- **“Did you mean X?”** in the collection picker when a search finds nothing, and in the documentation site's search when a typed word is on no page.
  **「もしかして」の提案。** コレクションピッカーでは検索で何も見つからないときに、ドキュメントサイトの検索では入力した語がどのページにもないときに、近い語を示します。
- **View controls** in four layouts, with a zoom slider, a readout, Auto-turn, Centre, keys, touch and the address.
  **表示の操作**は4種類のレイアウトで使えます。ズームスライダー、倍率表示、自動回転、中央、キーとタッチによる操作、アドレスへの保存に対応します。
- **Theme switch** (Light, Dark, Auto) and **language picker** (each language in its own name) that set `data-theme` and `lang` and notify the page.
  **テーマの切り替え**（ライト・ダーク・自動）と**言語の選択**（各言語をその言語の名前で表示）は、`data-theme` と `lang` を書き込んでページに知らせます。
- **Save image** for a canvas, an SVG or any element, as PNG or SVG.
  **画像の保存**でキャンバス、SVG、任意の要素を PNG または SVG として保存できます。
- **Time scrubber**: a date slider with steps from years to days, and a date field, for a replay bar or any view that changes over time (`<kazoku-time-scrubber>`, or `scrub` on the replay bar).
  **時間スクラバー**は、年から日まで刻みを変えられる日付スライダーで、日付欄も付いています。リプレイバーや時間とともに変わるビューに使えます（`<kazoku-time-scrubber>`、またはリプレイバーの `scrub`）。
- **Choice buttons**: a group of buttons in place of a drop-down. All options are visible at once, with optional pictures, and the choice is stored in an attribute and the address. `choiceFromSelect` replaces a `<select>` with them. [Guide](docs/guides/choice-buttons.md)
  **選択ボタン**は、ドロップダウンの代わりに一組のボタンですべての選択肢を同時に表示します。画像も添えられ、選択を属性とアドレスに保存できます。`choiceFromSelect` で `<select>` を置き換えられます。[ガイド](docs/guides/choice-buttons.md)
- **Speed buttons**: one row of 0.5×, 1×, 2×, or your own steps (days per second for a solar system, speeds for a replay), for the whole family. The speed is stored in an attribute and the address.
  **速さのボタン**はファミリー共通の一列のボタンです。0.5×、1×、2×、または指定した段階（太陽系なら1秒あたりの日数、リプレイなら再生速度）から選べます。選択は属性とアドレスに保存されます。
- **Embed panel**: the family's "Put it in your page" panel. It has a compact picker, a size, tabs for HTML, ES module, React, Vue, Angular, Svelte and iframe (and your own, such as an image), a live preview that fits its box, Copy, links to the embed page and the docs, and the credit line.
  **埋め込みパネル**は、ファミリー共通の「自分のページに入れる」パネルです。小さな選択欄、サイズ、HTML、ES module、React、Vue、Angular、Svelte、iframe のタブ（画像など独自のタブも可）、枠に収まるプレビュー、「コードをコピー」、埋め込みページ、ドキュメント、クレジットがそろっています。
- **Print layout**: printable sheets for any package on A4, US Letter, A3 or Tabloid, with safe margins, a header, an info box, a footer with a QR code, a poster split over several pages with cut marks, large type for children, and a Print / save PDF button. It has no custom element and uses no PDF library.
  **印刷レイアウト**は、どのパッケージでも A4、US Letter、A3、Tabloid の印刷用紙面を作れます。余白、見出し、情報欄、QR コード付きのフッター、切り取り線付きで複数ページに分けたポスター、子ども向けの大きな文字、「いんさつ / PDFで ほぞん」ボタンが使えます。要素や PDF ライブラリは使いません。
- **Address state**: stores choices in the link with `replaceState`, without a custom element.
  **アドレスの状態**は、要素を使わず `replaceState` で選択をリンクに残します。
- **Filter bar** for a list: a chip for each filter on a computer, one Filters button and a bottom sheet on a phone. The choices are stored in the address. [Guide](docs/guides/filter-bar.md)
  一覧の**絞り込みバー**は、パソコンでは条件ごとのチップ、スマートフォンでは一つの絞り込みボタンと下から開くパネルを表示します。選択はアドレスに保存されます。[ガイド](docs/guides/filter-bar.md)
- **Favourites**: a heart button for any item and a My favourites panel, grouped by kind, with search and notes. Favourites are stored on the device and can be exported and imported as JSON. A page can add its own sync to an account. [Guide](docs/guides/favourites.md)
  **お気に入り**は、何にでも付けられるハートボタンと「お気に入り」パネルです。種類ごとにまとまり、検索やメモが使えます。まず端末に保存し、JSON で書き出しや読み込みができ、ページからアカウントに同期するための仕組みも用意されています。[ガイド](docs/guides/favourites.md)
- **Recent searches** under an existing search input: the history is stored on the device, and each search can be repeated with the keyboard or removed. [Guide](docs/guides/recent-searches.md)
  既存の検索欄の下に**最近の検索**を表示します。履歴は端末に保存し、キーで検索し直したり、1件ずつ削除したりできます。[ガイド](docs/guides/recent-searches.md)
- **A shared 3D renderer** and its **freeze tests**: one WebGL context, shared assets, stills, a pixel budget.
  **共有3Dレンダラー**とその**フリーズテスト**では、一つの WebGL コンテキスト、共有素材、静止画、ピクセル数の上限を扱います。
- **A family clock** and **a shared scene**: every view can share one time, speed and play state, and layers from several packages can share one scene, camera and clock on one WebGL context.
  **ファミリーの時計**と**共有シーン**を使うと、すべてのビューで時刻、速さ、再生状態を共有できます。複数のパッケージのレイヤーを、一つのコンテキストで同じシーン、カメラ、時計にまとめられます。
- **Labels in English, Japanese and French**, light and dark, 44 px touch targets (36 px with a mouse), and support for reduced motion.
  **ラベルは英語、日本語、フランス語**です。ライトとダーク、44 px のタッチ領域（マウスでは36 px）、動きを減らす設定に対応します。
- **Works with a strict Content-Security-Policy:** styles are constructable stylesheets.
  **厳格な Content-Security-Policy にも対応します。** スタイルは構築可能なスタイルシートとして適用します。

## Install / インストール

```sh
npm install @johnmorrisdotca/kazoku-ui
```

```sh
pnpm add @johnmorrisdotca/kazoku-ui
```

Building and testing need Node 22 or later; the parts run in any current browser. Each part has its own subpath. The `define` file of an element registers its tag once, if the tag is not already registered.

ビルドとテストには Node 22 以降を使います。部品は現行のブラウザーで動きます。部品ごとにサブパスがあり、要素の `define` ファイルは、そのタグが空いているときだけ一度登録します。

## Use it in your project / プロジェクトで使う

In a bundler or a framework, import each element's `define` file once, in code that runs in the browser, and import the pure modules wherever you like:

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

On a page without a bundler, use an import map to give the address of each subpath, and serve the `dist` folder unchanged:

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

A page that uses the collection picker's “Did you mean” without a bundler also maps `@johnmorrisdotca/ludishtein/small` to its `dist/small.js`. Without that line the picker works, with no suggestion.

バンドラーを使わないページで、コレクションピッカーの「もしかして」を使うときは、インポートマップに `@johnmorrisdotca/ludishtein/small`（`dist/small.js`）も指定します。この行がなくてもピッカーは動き、提案が出ないだけです。

## Examples / 使用例

A theme switch and a language picker side by side, and a page that listens to their events:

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

The address, the theme and the file name as functions:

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

Each part has its own subpath. Planned: picture-tile pickers, Help, GitHub and npm buttons, and the family's backgrounds.

部品ごとにサブパスがあります。今後は画像タイルで選ぶ部品、ヘルプ、GitHub と npm のピル型ボタン、ファミリー共通の背景を追加します。

A part with a custom element has two more subpaths, not listed in the table: `/element`, its class (needs a browser; `SpeedButtonsElement`, `EmbedPanelElement` and so on), and `/define`, which registers its tag once, if the tag is not already registered. For example `@johnmorrisdotca/kazoku-ui/theme-switch/define`.

カスタム要素のある部品には、表にないサブパスが二つあります。`/element` は要素のクラス（`SpeedButtonsElement`、`EmbedPanelElement` など。ブラウザーが必要です）、`/define` はタグが空いているときだけ一度登録します。例: `@johnmorrisdotca/kazoku-ui/theme-switch/define`。

| Subpath / サブパス | What it is / 内容 |
|---|---|
| `@johnmorrisdotca/kazoku-ui/view-controls` | The controller, the calculations, the address and the labels. Can be imported on a server.<br>コントローラー、計算、アドレス、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch` | The theme choices, and how one is applied and stored. Can be imported on a server.<br>テーマの選択肢、適用と保存の方法です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/language-picker` | The language codes, each language's own name, the choice of the first language, and how one is applied. Can be imported on a server.<br>言語コード、各言語での名前、最初に使う言語の決め方と適用方法です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/ruby` | Writes escaped HTML with furigana from a reading, or a split reading, that you supply. Can be imported on a server.<br>指定した読みや区切りをもとに、ふりがな付きのエスケープ済み HTML を作ります。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar` | Groups, choices, the address and labels of the filter bar. Can be imported on a server.<br>絞り込みバーのグループ、選択肢、アドレス、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/favourites` | The store, ids, merging, filtering and labels. Can be imported on a server.<br>保存先、ID、結合、絞り込み、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/save-image` | The formats, the file name, the size and the functions that render and download a canvas, an SVG or an element as PNG or SVG. Can be imported on a server.<br>形式、ファイル名、サイズと、キャンバス、SVG、要素を PNG や SVG に描画してダウンロードする関数です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons` | The steps, the text of a speed, the nearest step and the address key of the speed buttons. Can be imported on a server.<br>速さのボタンの段階、速さの表記、最も近い段階、アドレスのキーです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel` | The seven types of code and their text (`embedSnippet`), the sizes, the picker's search and the labels of the embed panel. Can be imported on a server.<br>7種類のコードを作る関数（`embedSnippet`）、サイズ、選択欄の検索、埋め込みパネルのラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/detail-view` | The tabs, the keys, the subject's size and the labels of the full-screen detail view. Can be imported on a server.<br>全画面の詳細ビューのタブ、キー、対象の大きさ、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/page-frame` | The texts of a page and the HTML made from them: the `<title>` and description for a build (`pageHeadHtml`), the header and credit line as HTML (`pageHeaderHtml`, `pageCreditsHtml`) and `pageProblems`, a check of a built page. Can be imported on a server.<br>ページに使う文言と、それをもとにビルドで作る `<title>` と説明（`pageHeadHtml`）、見出しとクレジットの HTML（`pageHeaderHtml`、`pageCreditsHtml`）、ビルド済みページを調べる `pageProblems` です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/interface` | The tokens, the labels, the icons and the rules of the interface parts: the control bar, scale switch, object card, layers panel, segmented switch, buttons, top bar and reading page. Can be imported on a server.<br>操作バー、縮尺の切り替え、対象カード、レイヤーパネル、区切りのある切り替え、ボタン、上部バー、読み物ページのトークン、文言、アイコン、ルールです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/print` | Page sizes and margins, the header, info box and footer of a printable sheet, a poster split over several pages with cut marks, large type for children and normal type, a QR code encoder (byte mode, level M, versions 1 to 20, no dependency) and the Print / save PDF helper. No custom element. Can be imported on a server.<br>印刷用紙面のサイズ、余白、見出し、情報欄、フッター、切り取り線付きで複数ページに分けたポスター、子ども向けと通常の文字、QR コードのエンコーダー（バイトモード、レベル M、バージョン 1〜20、依存関係なし）、「いんさつ / PDFで ほぞん」の補助関数です。要素はなく、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/renderer` | The shared 3D renderer: one WebGL context for the focused view, shared assets, stills, drawing on demand, a pixel budget. three.js is an optional peer, loaded by your `import("three")`. Can be imported on a server.<br>共有3Dレンダラーです。フォーカス中のビューに使う一つの WebGL コンテキスト、共有素材、静止画、必要なときだけの描画、ピクセル数の上限を扱います。three.js は任意のピア依存関係で、ページの `import("three")` で読み込みます。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/clock` | The family's clock: a time, a speed, and running or paused (`createFamilyClock`). It can start running at the speed of the focused body, and waits for Play under reduced motion. `createClockSlot` lets a view follow an outside clock, and `readClockAddress` and `clockAddress` store the clock in the address. No DOM. Can be imported on a server.<br>時刻、速さ、再生・一時停止を管理するファミリーの時計（`createFamilyClock`）です。起動時はフォーカス中の天体の速さで動き、動きを減らす設定では再生を待ちます。ビューが外から受け取る時計（`createClockSlot`）と、アドレスに時計を残す関数（`readClockAddress`、`clockAddress`）もあります。DOM は使わず、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/pan-zoom` | A flat pan and zoom for a chart or a map (`createPanZoomController`): a view `{ x, y, zoom }` moved by one-finger drag, two-finger pinch, the wheel about the pointer and the keys, with your own limits. It does not draw.<br>グラフや地図の平面のパン／ズーム（`createPanZoomController`）です。1本指のドラッグ、2本指のピンチ、ポインターを基準にしたホイール操作、キーでビュー `{ x, y, zoom }` を操作でき、範囲も指定できます。描画は行いません。 |
| `@johnmorrisdotca/kazoku-ui/stack-layout` | The positions of the cards in a stack, from neat to messy (`stackLayout`). The same seed gives the same stack, and a card added on top does not move the cards under it. It does not draw.<br>カードの山を整然とした状態から雑に重ねた状態まで配置します（`stackLayout`）。同じシード値なら同じ配置になり、上にカードを置いても下のカードは動きません。描画は行いません。 |
| `@johnmorrisdotca/kazoku-ui/scene` | One scene, one camera and one clock from the layers of many packages (`composeScene`), on the renderer's one WebGL context: the SPX frame in float64 kilometres, a floating origin (`placeInFrame`), two depth slices (`planSlices`). three.js is the page's own. No DOM. Can be imported on a server.<br>複数のパッケージのレイヤーを、レンダラーの一つの WebGL コンテキストで、同じシーン、カメラ、時計にまとめます（`composeScene`）。SPX の座標系は float64 のキロメートル単位で、移動する原点（`placeInFrame`）と二つの奥行き区間（`planSlices`）を使います。three.js はページ側で用意します。DOM は使わず、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/testing` | The gesture check (`checkGestures`: every gesture of the view controls, on any view) and the freeze tests for a 3D package's e2e: count contexts, GPU objects, draws and frames; the canvas size against the budget; and the browser lock (`withBrowserLock`, `acquireBrowserLock`, a Playwright `globalSetup`, `kazoku-browser-lock status`) so that only one headless browser runs at a time on a machine; `kazoku-ci-image` can run several at once in CI's Playwright image. It does not depend on a test framework.<br>ジェスチャーのチェック（`checkGestures`）はどのビューでも表示の操作の全ジェスチャーを調べます。3D パッケージの E2E テストでは、停止時のコンテキスト、GPU オブジェクト、描画、フレーム数や、キャンバスのサイズが上限内かも調べます。ブラウザーロック（`withBrowserLock`、`acquireBrowserLock`、Playwright の `globalSetup`、`kazoku-browser-lock status`）で、1台につき一度に一つのヘッドレスブラウザーを動かします。`kazoku-ci-image` は CI と同じ Playwright イメージで複数の実行を並行させます。テストフレームワークの指定はありません。 |
| `@johnmorrisdotca/kazoku-ui/address-state` | Choices stored in the address: read, write and subscribe to URL parameters with `replaceState`. No custom element. Can be imported on a server.<br>`replaceState` を使い、選択をアドレスに保存します。URL パラメーターの読み書きと変更の購読ができます。要素はなく、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches` | History parsing, filtering, deduplication and labels. Can be imported on a server.<br>履歴の読み取り、絞り込み、重複の除去、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons` | The options, the keyboard handling, the labels and `choiceFromSelect`, which replaces a `<select>` with the buttons. Can be imported on a server.<br>選択肢、キーでの選択の移動、ラベル、`<select>` をボタンに置き換える `choiceFromSelect` です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/react` | Radix UI with the family's look, for React. Styles: `react.css`.<br>React 用の、ファミリーの見た目を付けた Radix UI です。スタイルは `react.css` です。 |

## Size / サイズ

Gzipped, unbundled. View controls: the element and its definition about 9.3 KB, the controller 5.0 KB, the visibility watcher 0.6 KB, the math 2.1 KB, the address 1.4 KB, the levels and layouts 0.6 KB, the zoom scale 1.5 KB, the labels 0.9 KB and the styles 4.0 KB (the four layouts and the slider). Theme switch: the element and its definition 3.3 KB, the choices 1.0 KB, the labels 0.3 KB and the styles 0.3 KB. Language picker: the element and its definition 2.8 KB, the codes and names 1.7 KB, the labels 0.3 KB. Save image: the element and its definition 3.0 KB, the rendering 3.6 KB, the formats and file names 1.0 KB, the labels 0.4 KB. Address state: 2.1 KB. Shared 3D renderer: 9.3 KB (the renderer 4.5, the scheduler 1.6, the assets 1.4, the stills 0.6, the pixel budget 0.8, the index 0.4), the test kit 1.6 KB; three.js is the page's own and is not counted. Shared by parts: the style adoption 0.8 KB, the base styles 1.0 KB, the page's colours 0.5 KB and the target and the store 0.6 KB. `pnpm test:package` prints them. Nothing is loaded from the network.

バンドルせず gzip 圧縮したサイズです。表示の操作は、要素と定義が約9.3 KB、コントローラーが5.0 KB、表示範囲の監視が0.6 KB、計算が2.1 KB、アドレスが1.4 KB、操作レベルとレイアウトが0.6 KB、ズームの目盛りが1.5 KB、ラベルが0.9 KB、スタイル（4種類のレイアウトとスライダー）が4.0 KB です。テーマの切り替えは要素と定義が3.3 KB、選択肢が1.0 KB、ラベルとスタイルがそれぞれ0.3 KB です。言語の選択は要素と定義が2.8 KB、コードと名前が1.7 KB、ラベルが0.3 KB です。画像の保存は要素と定義が3.0 KB、描画が3.6 KB、形式とファイル名が1.0 KB、ラベルが0.4 KB です。アドレスの状態は2.1 KB です。共有3Dレンダラーは9.3 KB（レンダラー4.5、スケジューラー1.6、素材1.4、静止画0.6、ピクセル数の上限0.8、インデックス0.4）、テスト用の部品は1.6 KB です。ページ側の three.js は含めません。共通部分はスタイルの適用が0.8 KB、基本スタイルが1.0 KB、ページの配色が0.5 KB、操作対象と保存先が0.6 KB です。`pnpm test:package` で表示できます。ネットワークから読み込むものはありません。

## Theming / テーマの設定

Every part except the [interface parts](docs/guides/interface.md), which are always dark, follows the page's theme: `data-theme="light"` or `"dark"` on the page sets it, and the default is the device's setting. `theme="light"` or `theme="dark"` on one element changes that element only. The colours are custom properties on the element: `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`; the parts are `bar`, `field`, `slider` and `button` (and `group` for the others).

どの部品もページの配色に従います。ページの `data-theme="light"` または `"dark"` で配色を固定し、指定がなければ端末の設定に従います。一つの要素に `theme="light"` または `theme="dark"` を指定すれば、その要素だけ配色を変えられます。配色には要素のカスタムプロパティ `--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent` を使います。パーツは `bar`、`field`、`slider`、`button`（ほかの要素では `group` も）です。

```html
<style>
  kazoku-theme-switch, kazoku-language-picker { --kazoku-accent: #2457d6; --kazoku-line: #c9cdd6; }
</style>
<kazoku-theme-switch></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

## Accessibility / アクセシビリティ

Controls are on the view or directly beside it, and visible without scrolling. Changing a control does not stop or reset the turn. Every control is 44 px tall for touch and 36 px with a mouse. The choices are radio groups with one tab stop and the arrow keys. The zoom is announced politely when it stops changing. Each language name has its own `lang`. With reduced motion there is no automatic turn. The rules and the labels are in [Accessibility and labels](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/accessibility-and-labels.md).

操作はスクロールせず見えるようにビューの上かすぐ横に置きます。操作を変えても回転は停止もリセットもしません。すべての操作の高さは、指で使うときは44 px、マウスのときは36 pxです。選択肢は Tab で一か所に移動し、矢印キーで選ぶラジオグループです。ズームが落ち着いてから倍率を読み上げに通知し、各言語の名前にはその言語の `lang` を付けます。動きを減らす設定では自動回転しません。ルールとラベルは[アクセシビリティとラベル](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/accessibility-and-labels.md)にあります。

## Limits / 制限

- **The Japanese labels have not yet been read by a native speaker.**
  **日本語のラベルは、まだ日本語の母語話者による確認を受けていません。**
- **The demo's scene is a 3D model of the Space Shuttle or Saturn;** the package works with any way of drawing.
  **デモのシーンは、スペースシャトルか土星の 3D モデルです。** パッケージは描画方法を指定しません。
- **A picture of an element** (save image) cannot include web fonts, `::before` or `::after`, or a cross-origin image: draw those into a canvas and save the canvas.
  画像の保存で**要素を画像にする**と、ウェブフォント、`::before`、`::after`、別オリジンの画像は含められません。キャンバスに描いて保存してください。
- **Several visible live 3D views at once are not supported** by the shared renderer, by design.
  **動いている複数の 3D ビューを同時に表示すること**は、共有レンダラーの設計上、対応していません。
- **WebKit has no software GL switch,** so off CI its tests skip the pages that draw WebGL.
  **WebKit にはソフトウェア GL への切り替えがないため**、CI 以外のテストでは WebGL で描画するページをスキップします。
- **Changes to the public API follow [Versions](docs/guides/upgrading.md#versions):** [Upgrading](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/upgrading.md) lists the changes that need action.
  **インターフェースの変更は[バージョン](docs/guides/ja/upgrading.md)のルールに従います。** 対応が必要な変更は[アップグレード](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/upgrading.md)に載っています。

## Browser and runtime support / 対応ブラウザーと実行環境

The elements need custom elements, shadow DOM and constructable stylesheets (Chrome, Edge, Firefox and Safari 16.4 or later; older Safari uses a `<style>` with the element's `nonce`). The demo is tested in Chromium and WebKit, at phone and desktop widths. Building and testing need Node 22 or later (22.18 or later to run the TypeScript tests directly). The pure modules can be imported on a server. To load an element only where it can run:

要素にはカスタム要素、シャドウ DOM、構築可能なスタイルシートが必要です（Chrome、Edge、Firefox、Safari 16.4 以降。古い Safari では要素の `nonce` を持つ `<style>` を使います）。デモはスマートフォン幅とパソコン幅の Chromium と WebKit で動かします。ビルドとテストには Node 22 以降（TypeScript のテストを直接実行するなら 22.18 以降）を使います。純粋なモジュールはサーバーでも読み込めます。要素が動く環境だけで読み込むには、次のようにします。

```js no-run
if ("customElements" in window) {
  await import("@johnmorrisdotca/kazoku-ui/theme-switch/define");
}
```

## Languages / 言語

Every label is in English, Japanese and French, and a unit test checks that every key is in all three. `lang="ja"` (on the element or on a parent) selects Japanese, `lang="fr"` selects French and any other value selects English. You can override the labels of any language: `element.words = { front: "Home" }`, or `wordsFor("ja", { front: "ホーム" })`. The language picker names each language in its own language. The Japanese versions of the guides are in [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja).

すべてのラベルは英語、日本語、フランス語で用意され、どのキーも3言語すべてにあることをユニットテストで確認します。要素か親要素に `lang="ja"` を付けると日本語、`lang="fr"` を付けるとフランス語、それ以外は英語です。どの言語の文言も `element.words = { front: "Home" }` や `wordsFor("ja", { front: "ホーム" })` で上書きできます。言語の選択では各言語をその言語の名前で表示します。ガイドの日本語版は [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja) にあります。

## Roadmap / 今後の予定

Planned parts: picture-tile pickers, Help, GitHub and npm buttons, and the family's backgrounds. Each will be a new subpath and will not change the existing parts. For the existing parts: a native speaker will check the Japanese labels, and the family's other packages will move to the shared parts.

今後は画像タイルで選ぶ部品、ヘルプ、GitHub と npm のピル型ボタン、ファミリー共通の背景を追加します。いずれも新しいサブパスで、既存の部品は変えません。今ある部品では、日本語ラベルを母語話者に確認してもらい、ファミリーのほかのパッケージを共通部品へ移行します。

## The family's look / ファミリーの見た目

The shared look of the family's demo sites is in this package: `@johnmorrisdotca/kazoku-ui/family.css` (the stylesheet; `kazoku-family-css site` copies it beside a site's pages), `family-template` (`familyHeader` with page tabs, a Resources list, the Menu and a package's own rows; `familyFooter`, `familyHead`, `FAMILY_SCRIPT` and the list of the family), `family-readme` (the README's family block; `kazoku-family-readme`), and `docs-site` (the documentation site generator; `kazoku-docs-site build`). A package depends on kazoku-ui and has no copies of these files. [The family's look](docs/guides/family-look.md) lists every export and explains how to move a package to them; [the demo](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html) shows it.

ファミリーのデモサイトに共通する見た目は、このパッケージにまとまっています。`@johnmorrisdotca/kazoku-ui/family.css` はスタイルシートで、`kazoku-family-css site` がサイトのページと同じ場所にコピーします。`family-template` にはページのタブ、リソース一覧、メニュー、パッケージ独自の設定行を持つ `familyHeader` のほか、`familyFooter`、`familyHead`、`FAMILY_SCRIPT`、ファミリー一覧があります。`family-readme` は README のファミリー欄（`kazoku-family-readme`）、`docs-site` はドキュメントサイトの生成（`kazoku-docs-site build`）を担います。各パッケージは kazoku-ui に依存し、コピーを持ちません。[ファミリーの見た目](docs/guides/family-look.md)に全エクスポートと移行手順があり、[デモ](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html)で見られます。

## Architecture / アーキテクチャ

Each part has its own subpath, with three files: the pure code, the element and the registration. A part does not draw the page's scene. The shared internals (styles, adoption, scheme, store, target) are not exported. See the [architecture guide](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/architecture.md).

部品ごとにサブパスがあり、純粋なコード、要素、登録は三つのファイルに分かれます。部品はページのシーンを描画しません。共通の内部処理（スタイル、スタイルの適用、配色、保存、操作対象）は公開しません。[アーキテクチャのガイド](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/architecture.md)をご覧ください。

## Demos / デモ

[The demo](https://johnmorrisdotca.github.io/kazoku-ui/) has the view controls, the language picker and the theme switch, and links to the pages of the other parts. [The builder](https://johnmorrisdotca.github.io/kazoku-ui/builder.html) shows a part's options beside a live preview, and the code to copy.

[デモ](https://johnmorrisdotca.github.io/kazoku-ui/)では表示の操作、言語の選択、テーマの切り替えを試せます。ほかの部品のページにもここから移れます。[ビルダー](https://johnmorrisdotca.github.io/kazoku-ui/builder.html)では、部品のオプションをプレビューの横で変えて、コードをコピーできます。

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/builder-dark.webp">
<img alt="The builder: the part chosen in a row of buttons, its options beside the live preview, and the code to copy under them" src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/builder-light.webp">
</picture>

## Documentation / ドキュメント

Read the [guides in English](https://johnmorrisdotca.github.io/kazoku-ui/docs/) or [start here](docs/guides/getting-started.md).

[日本語のガイド](https://johnmorrisdotca.github.io/kazoku-ui/docs/ja/)を読むか、[はじめに](docs/guides/ja/getting-started.md)をご覧ください。

Each guide has a Japanese version with the same name in [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja). The reference for every export is [docs/API.md](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md), generated from the built declarations. More notes in the repository: [theme switch](docs/theme-switch.md), [language picker](docs/language-picker.md), [address state](docs/address-state.md), [save image](docs/save-image.md), [renderer](docs/renderer.md), [the drag rule](docs/drag-rule.md), [CSP](docs/csp.md), [labels](docs/labels.md), [the package standard](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md), [the writing style guide](https://github.com/johnmorrisdotca/.github/blob/main/WRITING-STANDARD.md).

各ガイドと同じ名前の日本語版が [docs/guides/ja](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/guides/ja) にあります。全エクスポートのリファレンスは、ビルドした型宣言から作る [docs/API.md](https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/API.md) です。リポジトリには[テーマの切り替え](docs/theme-switch.md)、[言語の選択](docs/language-picker.md)、[アドレスの状態](docs/address-state.md)、[画像の保存](docs/save-image.md)、[レンダラー](docs/renderer.md)、[ドラッグのルール](docs/drag-rule.md)、[CSP](docs/csp.md)、[ラベル](docs/labels.md)、[パッケージ標準](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md)、[英語の書き方](https://github.com/johnmorrisdotca/.github/blob/main/WRITING-STANDARD.md)の資料もあります。

<a id="the-name"></a>

## The name / 名前

Kazoku means family. These are the interface parts the family’s pages share.

Kazoku は「家族」という意味です。ファミリーのページで共通して使う部品をまとめました。

## The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Kazoku UI is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Kazoku UI は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

| Name / 名前 | Description / 説明 | Version | Downloads<br>last month |
| :-- | :-- | :-- | --: |
| **Games / ゲーム** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/domino.webp" width="40" align="middle" alt=""> **[Domino](https://github.com/johnmorrisdotca/domino)** ドミノ | Dominoes and Mexican Train<br>ドミノとメキシカントレイン | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/domino-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/domino-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/gunjin.webp" width="40" align="middle" alt=""> **[Gunjin](https://github.com/johnmorrisdotca/gunjin)** 軍人 | Hidden-rank strategy games<br>駒の階級を隠して遊ぶ戦略ゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/gunjin-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/gunjin-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hitotsu.webp" width="40" align="middle" alt=""> **[Hitotsu](https://github.com/johnmorrisdotca/hitotsu)** 一つ | A coloured-card shedding game<br>色つきのカードを出し切るゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hitotsu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hitotsu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/houseki.webp" width="40" align="middle" alt=""> **[Houseki](https://github.com/johnmorrisdotca/houseki)** 宝石 | Gem matching puzzles<br>宝石をそろえるパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/houseki-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/houseki-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jarajara.webp" width="40" align="middle" alt=""> **[Jarajara](https://github.com/johnmorrisdotca/jarajara)** ジャラジャラ | Mahjong tiles as SVG<br>SVG の麻雀牌 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jarajara-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jarajara-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jirai.webp" width="40" align="middle" alt=""> **[Jirai](https://github.com/johnmorrisdotca/jirai)** 地雷 | Minesweeper with no guessing<br>当てずっぽうに頼らず解けるマインスイーパー | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jirai-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jirai-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/karakuri.webp" width="40" align="middle" alt=""> **[Karakuri](https://github.com/johnmorrisdotca/karakuri)** からくり | Eight hyper-casual puzzles<br>手軽に遊べる8種類のパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/karakuri-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/karakuri-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kazu.webp" width="40" align="middle" alt=""> **[Kazu](https://github.com/johnmorrisdotca/kazu)** 数 | Sudoku and other number puzzles<br>ナンプレなどの数字パズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kazu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kazu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/korokoro.webp" width="40" align="middle" alt=""> **[Korokoro](https://github.com/johnmorrisdotca/korokoro)** コロコロ | Dice and their odds<br>ダイスと出目の確率 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korokoro-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korokoro-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kumimoji.webp" width="40" align="middle" alt=""> **[Kumimoji](https://github.com/johnmorrisdotca/kumimoji)** 組み文字 | A fast crossword tile game<br>文字タイルをクロスワードのように並べて速さを競うゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kumimoji-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kumimoji-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kyuubu.webp" width="40" align="middle" alt=""> **[Kyuubu](https://github.com/johnmorrisdotca/kyuubu)** キューブ | A cube puzzle, 2×2 to 7×7<br>回して遊ぶキューブパズル（2×2〜7×7） | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyuubu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyuubu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/meikyuu.webp" width="40" align="middle" alt=""> **[Meikyuu](https://github.com/johnmorrisdotca/meikyuu)** 迷宮 | Mazes on grids of many shapes<br>さまざまな形のマスで作る迷路 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meikyuu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meikyuu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/narabe.webp" width="40" align="middle" alt=""> **[Narabe](https://github.com/johnmorrisdotca/narabe)** 並べ | Abstract board games on one engine<br>一つのエンジンで動くアブストラクトゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/narabe-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/narabe-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/sugoroku.webp" width="40" align="middle" alt=""> **[Sugoroku](https://github.com/johnmorrisdotca/sugoroku)** 双六 | Backgammon and its variants<br>バックギャモンとその派生ルール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sugoroku-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sugoroku-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/suido.webp" width="40" align="middle" alt=""> **[Suido](https://github.com/johnmorrisdotca/suido)** 水道 | A pipe puzzle<br>パイプをつなぐパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/suido-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/suido-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tenka.webp" width="40" align="middle" alt=""> **[Tenka](https://github.com/johnmorrisdotca/tenka)** 天下 | A conquest game on a real map<br>実際の地図で遊ぶ征服ゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tenka-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tenka-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tobiishi.webp" width="40" align="middle" alt=""> **[Tobiishi](https://github.com/johnmorrisdotca/tobiishi)** 飛び石 | Peg solitaire<br>ペグ・ソリティア | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tobiishi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tobiishi-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/toranpu.webp" width="40" align="middle" alt=""> **[Toranpu](https://github.com/johnmorrisdotca/toranpu)** トランプ | Playing cards and solitaire<br>トランプとソリティア | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/toranpu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/toranpu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tsunagi.webp" width="40" align="middle" alt=""> **[Tsunagi](https://github.com/johnmorrisdotca/tsunagi)** 繋ぎ | A connect-the-pairs puzzle<br>線をつなぐ論理パズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tsunagi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tsunagi-d.svg) |
| **Drawings / 図とイラスト** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/chizu.webp" width="40" align="middle" alt=""> **[Chizu](https://github.com/johnmorrisdotca/chizu)** 地図 | Maps of the world and its regions<br>世界と各地域の地図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chizu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chizu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dougu-sports.webp" width="40" align="middle" alt=""> **[Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports)** 道具 | Sports emblems and gear as SVG<br>SVG のスポーツのエンブレムと用具 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dougu-sports-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dougu-sports-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/fuda-cards.webp" width="40" align="middle" alt=""> **[Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards)** 札 | Frames for collectible cards<br>コレクション用のカード枠 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fuda-cards-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fuda-cards-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/fune-ships.webp" width="40" align="middle" alt=""> **[Fune Ships](https://github.com/johnmorrisdotca/fune-ships)** 船 | Real ships in 3D<br>3Dの本物の船 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fune-ships-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fune-ships-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hako-devices.webp" width="40" align="middle" alt=""> **[Hako Devices](https://github.com/johnmorrisdotca/hako-devices)** 箱 | Computer, phone and console drawings<br>コンピューター、携帯電話、ゲーム機の図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hako-devices-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hako-devices-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hata.webp" width="40" align="middle" alt=""> **[Hata](https://github.com/johnmorrisdotca/hata)** 旗 | Flags as SVG<br>SVG の旗 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hata-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hata-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hito-people.webp" width="40" align="middle" alt=""> **[Hito People](https://github.com/johnmorrisdotca/hito-people)** 人 | Moving 3D people, crowds, swimmers and divers. Not on npm yet.<br>動く3Dの人、群衆、泳ぐ人、ダイバー。npm ではまだ公開していません。 |  |  |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/ikimono-animals.webp" width="40" align="middle" alt=""> **[Ikimono Animals](https://github.com/johnmorrisdotca/ikimono-animals)** 生き物 | Animals in 3D that move. Not on npm yet.<br>3Dで動く生き物。npm ではまだ公開していません。 |  |  |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kamon-crests.webp" width="40" align="middle" alt=""> **[Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests)** 家紋 | Japanese family crests as SVG<br>日本の家紋を SVG で | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-crests-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-crests-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/koyomi-calendars.webp" width="40" align="middle" alt=""> **[Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars)** 暦 | Calendar icons and calendars as SVG<br>SVG のカレンダーアイコンと月間カレンダー | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/koyomi-calendars-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/koyomi-calendars-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kyogijo-stadiums.webp" width="40" align="middle" alt=""> **[Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums)** 競技場 | Sports venues drawn to scale<br>縮尺どおりに描いた競技場 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyogijo-stadiums-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyogijo-stadiums-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/senshu-jerseys.webp" width="40" align="middle" alt=""> **[Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys)** 選手 | Sports jerseys and kits as SVG<br>SVG のスポーツ用ジャージとユニフォーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/senshu-jerseys-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/senshu-jerseys-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/taisen-brackets.webp" width="40" align="middle" alt=""> **[Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets)** 対戦 | Tournament brackets as SVG<br>SVG のトーナメント表 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/taisen-brackets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/taisen-brackets-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tatemono-towers.webp" width="40" align="middle" alt=""> **[Tatemono Towers](https://github.com/johnmorrisdotca/tatemono-towers)** 建物 | Towers and buildings drawn to scale<br>縮尺どおりに描いた塔や建物 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tatemono-towers-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tatemono-towers-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tsumiki-bricks.webp" width="40" align="middle" alt=""> **[Tsumiki Bricks](https://github.com/johnmorrisdotca/tsumiki-bricks)** 積み木 | Animals, houses and pictures in toy bricks. Not on npm yet.<br>おもちゃのブロックの動物、家、絵。npm ではまだ公開していません。 |  |  |
| **Look-ups / 辞典・データ** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/bushu.webp" width="40" align="middle" alt=""> **[Bushu](https://github.com/johnmorrisdotca/bushu)** 部首 | Find a kanji by its parts<br>漢字を部品から探す | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/bushu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/bushu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/darekana.webp" width="40" align="middle" alt=""> **[Darekana](https://github.com/johnmorrisdotca/darekana)** 誰かな | Japanese family names looked up<br>日本の名字を調べる | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/darekana-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/darekana-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jisho.webp" width="40" align="middle" alt=""> **[Jisho](https://github.com/johnmorrisdotca/jisho)** 辞書 | Japanese words and kanji<br>日本語の単語と漢字 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jisho-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jisho-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kinshu.webp" width="40" align="middle" alt=""> **[Kinshu](https://github.com/johnmorrisdotca/kinshu)** 金種 | Currencies, cash and exchange rates<br>通貨、現金、為替レート | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kinshu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kinshu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kotoba.webp" width="40" align="middle" alt=""> **[Kotoba](https://github.com/johnmorrisdotca/kotoba)** 言葉 | Word lists and word-game rules<br>単語リストとことば遊びのルール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kotoba-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kotoba-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kuni.webp" width="40" align="middle" alt=""> **[Kuni](https://github.com/johnmorrisdotca/kuni)** 国 | Countries and their regions<br>世界の国と行政区画 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kuni-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kuni-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/meigen-sports.webp" width="40" align="middle" alt=""> **[Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports)** 名言 | Sports quotations and history<br>スポーツの名言と歴史 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meigen-sports-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meigen-sports-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/nanori.webp" width="40" align="middle" alt=""> **[Nanori](https://github.com/johnmorrisdotca/nanori)** 名乗り | Japanese names for test data<br>テストデータ用の日本人の名前 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/nanori-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/nanori-d.svg) |
| **Text tools / テキストツール** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/address-plus.webp" width="40" align="middle" alt=""> **[Address Plus](https://github.com/johnmorrisdotca/address-plus)** アドレスプラス | Address parsing and formatting<br>住所の解析と整形 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/address-plus-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/address-plus-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dokokana.webp" width="40" align="middle" alt=""> **[Dokokana](https://github.com/johnmorrisdotca/dokokana)** どこかな | Japanese name search<br>日本人の名前の検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dokokana-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dokokana-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hikidashi.webp" width="40" align="middle" alt=""> **[Hikidashi](https://github.com/johnmorrisdotca/hikidashi)** 引き出し | Tools for Japanese text<br>日本語の文章に使える小さなツール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hikidashi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hikidashi-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kirimoji.webp" width="40" align="middle" alt=""> **[Kirimoji](https://github.com/johnmorrisdotca/kirimoji)** 切り文字 | A Japanese word splitter, with readings<br>日本語の文章の分かち書きと読み | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kirimoji-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kirimoji-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/korasiku.webp" width="40" align="middle" alt=""> **[Korasiku](https://github.com/johnmorrisdotca/korasiku)** コラシック | Many terms found in a text at once<br>文章の中の多くの語をまとめて検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korasiku-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korasiku-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/ludishtein.webp" width="40" align="middle" alt=""> **[Ludishtein](https://github.com/johnmorrisdotca/ludishtein)** ルーディシュタイン | The closest word in a list<br>いちばん近い単語の検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/ludishtein-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/ludishtein-d.svg) |
| **Developer tools / 開発ツール** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/rest-in-pieces.webp" width="40" align="middle" alt=""> **[REST in Pieces](https://github.com/spxis/rest-in-pieces)** レスト・イン・ピーシーズ | Seeded test data and REST APIs<br>シード値で再現できるテストデータと REST API | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/rest-in-pieces-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/rest-in-pieces-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/sumilabu-client.webp" width="40" align="middle" alt=""> **[SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client)** スミラブ・クライアント | A ticket and telemetry client<br>チケットとテレメトリーのクライアント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sumilabu-client-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sumilabu-client-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tane.webp" width="40" align="middle" alt=""> **[Tane](https://github.com/johnmorrisdotca/tane)** 種 | Seeded random numbers<br>シード値で再現できる乱数 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tane-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tane-d.svg) |
| **Fonts / フォント** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/asanova.webp" width="40" align="middle" alt=""> **[Asanova](https://github.com/johnmorrisdotca/asanova)** アサノヴァ | A single-case Latin and kana display font<br>欧文大文字とかなの見出し用書体 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/asanova-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/asanova-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dotastra.webp" width="40" align="middle" alt=""> **[Dotastra](https://github.com/johnmorrisdotca/dotastra)** ドタストラ | An alphabet of bars and dots<br>棒と点だけのアルファベットのフォント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dotastra-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dotastra-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kamon-font.webp" width="40" align="middle" alt=""> **[Kamon Font](https://github.com/johnmorrisdotca/kamon-font)** 家紋フォント | Japanese family crests as a font<br>日本の家紋を収録したフォント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-font-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-font-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/michroma-jp.webp" width="40" align="middle" alt=""> **[Microma JP](https://github.com/johnmorrisdotca/michroma-jp)** ミクロマ | A wide Latin and kana display font<br>横長の欧文・かなの見出し用書体 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/michroma-jp-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/michroma-jp-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/moji-editor.webp" width="40" align="middle" alt=""> **[Moji Editor](https://github.com/johnmorrisdotca/moji-editor)** 文字エディター | An open-source glyph editor<br>フォントの字形を描くオープンソースのエディター | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/moji-editor-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/moji-editor-d.svg) |
| **Space Program X** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/chikyu-earth.webp" width="40" align="middle" alt=""> **[Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth)** 地球 | A line-drawn globe<br>線画の地球儀 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chikyu-earth-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chikyu-earth-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hoshi-stars.webp" width="40" align="middle" alt=""> **[Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars)** 星 | Stars, constellations and sky maps<br>恒星、星座、星図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hoshi-stars-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hoshi-stars-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/uchusen-rockets.webp" width="40" align="middle" alt=""> **[Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets)** 宇宙船 | Rocket drawings and 3D views<br>ロケットの図と3D表示 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/uchusen-rockets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/uchusen-rockets-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/wakusei-planets.webp" width="40" align="middle" alt=""> **[Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets)** 惑星 | The Sun, planets and moons<br>太陽、惑星、衛星 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/wakusei-planets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/wakusei-planets-d.svg) |

**This package is Kazoku UI.** All the demos share one header and footer and link to each other.

**このパッケージは Kazoku UI です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Development / 開発

```sh
pnpm check          # Biome lint, strict TypeScript, coverage, build and packed-package check
pnpm test:coverage  # Vitest coverage, with four thresholds that can be raised but not lowered
pnpm test:package   # pack it like npm, install it in an empty project, import every entry
pnpm test:demo      # Chromium and WebKit, with screenshots and axe checks
pnpm test:readme    # run every example of the README and the guides in Node and in a browser
pnpm docs:api       # generate docs/API.md from the built declarations
pnpm docs:check     # the API reference is current, every guide has a Japanese version, no link or picture is missing
pnpm docs:site      # build the demo and the English and Japanese guides in site/
pnpm family:readme  # update the family block after pnpm build
pnpm screenshots    # the pictures of the README and the guides (docs/images)
pnpm dev            # the demo on http://127.0.0.1:8075/
```

The shared Biome config is available as `@johnmorrisdotca/kazoku-ui/biome.json`. Family packages extend it in their own config and keep the repo-specific settings there. The [family tooling template](docs/agents-template.md#new-and-synced-package-tooling) shows how to set up or sync a repo.

共通の Biome 設定は `@johnmorrisdotca/kazoku-ui/biome.json` にあります。ファミリーのパッケージは各自の設定でこれを継承し、リポジトリ固有の設定はそこに書きます。リポジトリを作成・同期する手順は[ファミリー共通の設定テンプレート](docs/agents-template.md#new-and-synced-package-tooling)をご覧ください。

## Contributing / コントリビューション

See [CONTRIBUTING.md](CONTRIBUTING.md): no dependency on anyone else's packages, one subpath per part, no part draws the page's scene, labels in both languages, no brand marks, and tests for your changes. Add a line to `CHANGELOG.md` under **Unreleased** for a change that users will notice. The family's other packages copy the files in `templates/` unchanged and follow [the package standard](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md).

[CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。外部のパッケージに依存せず、部品ごとにサブパスがあり、部品はページのシーンを描きません。ラベルは両言語で用意し、マークは使わず、変更した箇所をテストします。ユーザーが気づく変更は `CHANGELOG.md` の **Unreleased** に一行追加します。ファミリーのほかのパッケージは `templates/` のファイルをそのままコピーし、[パッケージ標準](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md)の必須項目に従います。

## Changes / 変更履歴

Every release, dated, is in [CHANGELOG.md](CHANGELOG.md).

日付付きの全リリースは [CHANGELOG.md](CHANGELOG.md) にあります。

## Licence / ライセンス

MIT. This package has no brand, league or sponsor marks.

MIT ライセンスです。ブランド、リーグ、スポンサーのマークは含まれていません。

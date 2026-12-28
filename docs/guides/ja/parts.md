---
title: 部品とサブパスの一覧
section: explanation
order: 40
description: 各サブパスの内容と、サーバーで読み込めるかどうかです。
---

## 部品

部品ごとにサブパスがあります。この表には、すべての部品が載っているわけではありません。すべてのエクスポートは[APIリファレンス](../../API.md)（英語）にあります。今後は画像タイルで選ぶ部品、ヘルプ、GitHub と npm のピル型ボタン、ファミリー共通の背景を追加します。

| サブパス | 内容 |
|---|---|
| `@johnmorrisdotca/kazoku-ui/view-controls` | コントローラー、計算、アドレス、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/view-controls/element` | `ViewControlsElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/view-controls/define` | タグが空いているときだけ `<kazoku-view-controls>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch` | テーマの選択肢、適用と保存の方法です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch/element` | `ThemeSwitchElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/theme-switch/define` | タグが空いているときだけ `<kazoku-theme-switch>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/language-picker` | 言語コード、各言語での名前、最初に使う言語の決め方と適用方法です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/language-picker/element` | `LanguagePickerElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/language-picker/define` | タグが空いているときだけ `<kazoku-language-picker>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/ruby` | 指定した読みや区切りをもとに、ふりがな付きのエスケープ済み HTML を作ります。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/ruby/element` | `RubyElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/ruby/define` | タグが空いていれば `<kazoku-ruby>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar` | 絞り込みバーのグループ、選択肢、アドレス、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar/element` | `FilterBarElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/filter-bar/define` | タグが空いていれば `<kazoku-filter-bar>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/favourites` | 保存先、ID、結合、絞り込み、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/favourites/element` | `FavouriteButtonElement` と `FavouritesElement` のクラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/favourites/define` | タグが空いていれば `<kazoku-favourite-button>` と `<kazoku-favourites>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/save-image` | 形式、ファイル名、サイズと、キャンバス、SVG、要素を PNG や SVG に描画してダウンロードする関数です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/save-image/element` | `SaveImageElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/save-image/define` | タグが空いているときだけ `<kazoku-save-image>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons` | 速さのボタンの段階、速さの表記、最も近い段階、アドレスのキーです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/element` | `SpeedButtonsElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/speed-buttons/define` | タグが空いているときだけ `<kazoku-speed-buttons>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel` | 7種類のコードを作る関数（`embedSnippet`）、サイズ、選択欄の検索、埋め込みパネルのラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel/element` | `EmbedPanelElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/embed-panel/define` | タグが空いているときだけ `<kazoku-embed-panel>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/detail-view` | 全画面の詳細ビューのタブ、キー、対象の大きさ、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/detail-view/element` | `DetailViewElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/detail-view/define` | タグが空いているときだけ `<kazoku-detail-view>` を一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/page-frame` | ページに使う文言と、それをもとにビルドで作る `<title>` と説明（`pageHeadHtml`）、見出しとクレジットの HTML（`pageHeaderHtml`、`pageCreditsHtml`）、ビルド済みページを調べる `pageProblems` です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/page-frame/element` | `PageHeaderElement` と `PageCreditsElement` のクラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/page-frame/define` | タグが空いているときだけ `<kazoku-page-header>`、`<kazoku-page-credits>`、`<kazoku-page-footer>` をそれぞれ一度登録します。 |
| `@johnmorrisdotca/kazoku-ui/interface` | 操作バー、縮尺の切り替え、対象カード、レイヤーパネル、区切りのある切り替え、ボタン、上部バー、読み物ページのトークン、文言、アイコン、ルールです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/interface/element` | インターフェース部品の要素クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/interface/define` | 9個のインターフェース用タグを登録し、トークンをページに設定します。 |
| `@johnmorrisdotca/kazoku-ui/print` | 印刷用紙面のサイズ、余白、見出し、情報欄、フッター、切り取り線付きで複数ページに分けたポスター、子ども向けと通常の文字、QR コードのエンコーダー（バイトモード、レベル M、バージョン 1〜20、依存関係なし）、「いんさつ / PDFで ほぞん」の補助関数です。要素はなく、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/renderer` | 共有3Dレンダラーです。フォーカス中のビューに使う一つの WebGL コンテキスト、共有素材、静止画、必要なときだけの描画、ピクセル数の上限を扱います。three.js は任意のピア依存関係で、ページの `import("three")` で読み込みます。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/clock` | 時刻、速さ、再生・一時停止を管理するファミリーの時計（`createFamilyClock`）です。起動時はフォーカス中の天体の速さで動き、動きを減らす設定では再生を待ちます。ビューが外から受け取る時計（`createClockSlot`）と、アドレスに時計を残す関数（`readClockAddress`、`clockAddress`）もあります。DOM は使わず、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/pan-zoom` | グラフや地図の平面のパン／ズーム（`createPanZoomController`）です。1本指のドラッグ、2本指のピンチ、ポインターを基準にしたホイール操作、キーでビュー `{ x, y, zoom }` を操作でき、範囲も指定できます。描画は行いません。 |
| `@johnmorrisdotca/kazoku-ui/stack-layout` | カードの山を整然とした状態から雑に重ねた状態まで配置します（`stackLayout`）。同じシード値なら同じ配置になり、上にカードを置いても下のカードは動きません。描画は行いません。 |
| `@johnmorrisdotca/kazoku-ui/scene` | 複数のパッケージのレイヤーを、レンダラーの一つの WebGL コンテキストで、同じシーン、カメラ、時計にまとめます（`composeScene`）。SPX の座標系は float64 のキロメートル単位で、移動する原点（`placeInFrame`）と二つの奥行き区間（`planSlices`）を使います。three.js はページ側で用意します。DOM は使わず、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/testing` | ジェスチャーのチェック（`checkGestures`）はどのビューでも表示の操作の全ジェスチャーを調べます。3D パッケージの E2E テストでは、停止時のコンテキスト、GPU オブジェクト、描画、フレーム数や、キャンバスのサイズが上限内かも調べます。ブラウザーロック（`withBrowserLock`、`acquireBrowserLock`、Playwright の `globalSetup`、`kazoku-browser-lock status`）で、1台につき一度に一つのヘッドレスブラウザーを動かします。`kazoku-ci-image` は CI と同じ Playwright イメージで複数の実行を並行させます。テストフレームワークの指定はありません。 |
| `@johnmorrisdotca/kazoku-ui/address-state` | `replaceState` を使い、選択をアドレスに保存します。URL パラメーターの読み書きと変更の購読ができます。要素はなく、サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches` | 履歴の読み取り、絞り込み、重複の除去、ラベルです。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches/element` | `RecentSearchesElement` クラスです。 |
| `@johnmorrisdotca/kazoku-ui/recent-searches/define` | タグが空いていれば `<kazoku-recent-searches>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons` | 選択肢、キーでの選択の移動、ラベル、`<select>` をボタンに置き換える `choiceFromSelect` です。サーバーでも読み込めます。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/element` | `ChoiceButtonsElement` クラスです（ブラウザーが必要です）。 |
| `@johnmorrisdotca/kazoku-ui/choice-buttons/define` | タグが空いていれば `<kazoku-choice-buttons>` を登録します。 |
| `@johnmorrisdotca/kazoku-ui/react` | React で作るサイトのための、ファミリーの見た目を付けた Radix UI です。`Button`、`ToggleGroup`、`Tabs`、`Menu`、`Select`、`Input`、`Switch`、`Dialog`、`Tooltip` があります。React と Radix UI は省略可能なピア依存です。 |

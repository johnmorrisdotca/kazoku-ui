---
title: リリース、チェック、共通ファイル
section: how-to
order: 40
description: 共通のリリースワークフロー、AGENTS.md、チェックの内容です。
---

## ファミリー共通のリリースワークフロー

リリースの手順は `.github/workflows/reusable-release.yml` にまとめています。main から実行し、タグは `package.json` のバージョンと一致させます。リポジトリのチェックスクリプトを実行し、npm にあるバージョンはスキップします。`v<version>` タグがなければ作り、トークンなしの信頼された公開で `npm publish --provenance` を実行します。各パッケージの `release.yml` から呼び出します。

```yaml
jobs:
  release:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/reusable-release.yml@<release-tag>
```

npm は呼び出されたワークフローからも公開できます。npmjs.com の trusted publisher 設定には**呼び出し元**のファイル（`release.yml`）を指定し、両方に `id-token: write` を設定します。リポジトリを移行するときは、`release.yml` の名前を保ち、中身を呼び出しに置き換え、公開済みのタグに固定します。入力、参照先、手順は [docs/release-workflow.md](../../release-workflow.md) にあります。

## ファミリー共通の AGENTS.md

`templates/AGENTS.md` は各パッケージのリポジトリで使える作業指示ファイルです。マーカーの上にはファミリーのルール（最初に読む spx-stats の `docs/package-work.md`、ボードとチケットの接頭辞、ポート、チェック、リリース、引き継ぎ）、下にはリポジトリ固有の情報を書きます。[docs/agents-template.md](../../agents-template.md) をご覧ください。

## チェック

`pnpm check` は Biome の lint、厳格な TypeScript チェック、カバレッジの下限を設けた Vitest、ビルド、配布用にまとめたパッケージのチェックを実行します。`pnpm check:wording` は、[英語の書き方の手引き](https://github.com/johnmorrisdotca/.github/blob/main/WRITING-STANDARD.md)で言いかえることになっている語を探し、見つかれば警告を出します。`pnpm test:demo` はスマートフォン幅とパソコン幅の Chromium と WebKit で、デモを動かしながら Playwright のスクリーンショットと axe のチェックを実行します。最初の画面に操作が見えること、自動回転中に切り替えても角度が進むこと、`requestAnimationFrame` の回数（画面外や非表示なら0、そうでなければページの各フレームに1回。要素を移動しても同じ）、あらゆるズーム操作後の倍率と状態の一致、速さのボタンで行が増えないこと、各レイアウトの操作、行数、サイズ（スマートフォンのコンパクト表示は1行で、回転中も行は増えません）を調べます。ズームスライダーのキー、マウス、タッチ操作、複数の範囲の目盛りと実際の倍率、レイアウトのページ、ビュー内のボタンやリンクをクリックできドラッグでは回転すること、初期ズームと全体表示の倍率、ポインターや基準点（`?anchor=pin`）まわりのズーム、上矢印キーの両方向の動き（`?key-tilt=wheel`）、`?stop-turn`、`?tilt-step=1`、拡大時の移動、タッチ、アドレス、ラベル、動きを減らす設定も確認します。厳格な `style-src` に違反せず操作にスタイルを適用できること、`demo/csp.html`、各ブラウザーと画面幅でのテーマと言語の選択、`demo/address.html` でのアドレスの状態・戻る・進む・履歴を増やさないこと、`demo/save-image.html` での保存ボタンとディスクからの各ファイルの読み直しも調べます。`demo/renderer.html` では、50回のフォーカス切り替えで WebGL コンテキストが一つであること、停止中に描画も要求もしないこと、GPU オブジェクト数とヒープが増えないこと、5K でキャンバスが上限内であること、コンテキスト喪失、画面外、静止画のバイト数上限、ビューが動き始めたときだけ three.js を取得することを確認します。

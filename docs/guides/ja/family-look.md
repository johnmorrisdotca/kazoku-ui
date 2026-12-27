---
title: ファミリーの見た目
section: how-to
order: 24
description: ファミリーの全パッケージが kazoku-ui から受け取る、1つのスタイルシート、ヘッダー、フッター、READMEのブロック、ドキュメントサイトと、コピーを持たずにそれを呼び出す方法です。
---

[English](../family-look.md)

ファミリーのどのパッケージのデモサイトも、同じ見た目をしています。ページのタブ、リソースの一覧、言語のボタン、1つのメニュー（テーマ、そのパッケージ独自の設定）が並ぶヘッダー、ファミリー全体を並べるフッター、そして1つのスタイルシートです。1.2.0から、この見た目は**このパッケージだけ**にあります。各パッケージは kazoku-ui に依存し、自分の言葉を渡してこれらの部品を呼び出すだけで、共有ファイルのコピーは持ちません。見た目を変えたいときは、ここを変えてリリースします。

| 部品 | 内容 | パッケージでの使い方 |
|---|---|---|
| `@johnmorrisdotca/kazoku-ui/family.css` | スタイルシート | `kazoku-family-css site` でページの横にコピーし、各ページは `family.css` を読み込みます |
| `@johnmorrisdotca/kazoku-ui/family-style` | そのファイルの場所と、ヘッダー部品のまとめ | `familyCssPath`、`copyFamilyCss`、`buildFamilyParts`、`FAMILY_PARTS`、`FAMILY_CSS_URL`、コマンド `kazoku-family-css` と `kazoku-parts` |
| `@johnmorrisdotca/kazoku-ui/family-template` | ヘッダー、フッター、`<head>` の行、ファミリーの一覧 | `familyHead`、`familyHeader`、`familyUnreviewed`、`familyFooter`、`FAMILY_SCRIPT` |
| `@johnmorrisdotca/kazoku-ui/family-readme` | READMEの「The family」ブロック | `familyReadmeBlock`、`withFamilyBlock`、`familyBlockOf`、コマンド `kazoku-family-readme` |
| `@johnmorrisdotca/kazoku-ui/docs-site` | ドキュメントサイトの生成 | コマンド `kazoku-docs-site build`、`check`、`size`、またはコードから `buildDocsSite` と `runDocsSite` |

## スタイルシート

`family.css` には、色（ライト、ダーク、`<html>` の `data-theme` による固定）、ページ、ヘッダー、ボタン、切り替え、入力欄、パネルとタブ、カード、フェルト、コード、表、フォーカスが入っています。パッケージはこれを編集しません。パッケージ独自のもの（立方体、カードテーブル、地図など）は、これより後に読み込む自分のスタイルシートに書きます。

サイトのビルドは、このファイルをページの横に置きます。パッケージの `site` スクリプトの最後にこのコマンドを付け、ページは `<link rel="stylesheet" href="family.css" />` のままにします。

```sh
kazoku-family-css site
```

バンドラーなら `import "@johnmorrisdotca/kazoku-ui/family.css"` でも読み込めます。メニュー以前のヘッダー用に、以前の2ボタン式の言語切り替え（`.lang`）の見た目も残してあります。

### ボタン

ボタンはやわらかい見た目です。角の丸みは8 px、高さはマウスのときは36 px、指で使うときは44 pxです。選択肢の列は1つの枠の中に並び、選んだものが浮き上がって見えます。緑の主なボタン（`data-primary="true"` を付けた `.fam-button`）は1ページに1つで、ほかのボタンは控えめです。

ボタンの色は、ページの `--surface`、`--ink`、`--rule` をもとに計算します。そのため、独自の配色を持つパッケージでも、ほかの設定は要りません。次の4つは、`family.css` のあとに `:root` で変えられます。

| 設定 | 内容 | 初期値 |
|---|---|---|
| `--primary` | 主なボタンの色と、オンになっている選択肢を囲む線の色 | `#2f5d4a`、ダークでは `#39755c` |
| `--primary-ink` | 主なボタンの文字の色 | `#fff` |
| `--control-height` | ボタンと入力欄の高さ | `36px`、指で使うときは `44px` |
| `--control-radius` | 角の丸み | `8px` |

`family.css` は、これらを `--kazoku-primary`、`--kazoku-primary-ink`、`--kazoku-control-height`、`--kazoku-control-radius` として各部品に渡します。`family.css` を使わないページは、この4つを直接設定できます。

## ヘッダー

`familyHeader` は `<header>` を書きます。名前と読み仮名、ひとこと説明、名前についての一行、ページのタブ、言語のボタン、そして1つのメニューです。全パッケージで1回だけ書かれているので、パッケージが渡すのは自分のリンクと自分の言葉だけです。

- **ページのタブ。** `links` は `{ href, say }` の一覧で、`say` はページの言葉の表のキーです。`current` は今作っているファイルで、そのタブに `aria-current="page"` が付きます。`also` を持つタブは、そこに挙げた別のファイルでも現在のタブになります。
- **リソースの一覧。** `group: "resources"` のリンクは、タブの横の1つの `<kazoku-menu which="resources">` に入ります。その中のリンクが現在のページなら、リソースのボタンが現在のページになります。
- **言語。** `<kazoku-language-picker>`は、地球のマークと現在の言語コードのボタンで、ページのタブの横に置きます。
- **メニュー。** 1つの `<kazoku-menu which="menu">` に、テーブルの色、テーマの切り替え、ヘルプの切り替え、GitHub と npm のリンクが入ります。
- **パッケージ独自の設定。** `settings` は `{ say, html }` の一覧です。それぞれがメニューの1行になり、テーブルの色とテーマの切り替えの間に入ります。操作部分の動きはページが自分でつなぎ、ラベルのキーを自分の言葉の表に入れます。

```js
import { familyHeader } from "@johnmorrisdotca/kazoku-ui/family-template";

const header = familyHeader({
  id: "hata",
  current: "api.html",
  links: [
    { href: "./", say: "demo" },
    { href: "api.html", say: "api" },
    { href: "docs.html", say: "docs", group: "resources" },
  ],
  settings: [{ say: "density", html: '<button type="button" data-density>Dense</button>' }],
});
console.log(header.includes('aria-current="page"'), header.includes('data-say="density"'));
// true true
```

ページは、メニュー、言語の選択、テーマの切り替え、ページフレームの `define` モジュールを読み込みます。`kazoku-parts site` はそれらを1つの小さな `kazoku-parts.js` にまとめ、ドキュメントのページを含むサイトのすべてのページがそれを読み込みます。[デモ](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html)で、スタイルシートと、タブ、リソースの一覧、独自の1行を持つヘッダーを見られます。

## フッター、head、言葉

`familyFooter` はファミリーの全パッケージを分類ごとに並べ、今読んでいるものに印を付けます。そのパッケージの分類が先頭（主な分類、次に2つ目の分類）で、残りは `FAMILY_GROUPS` の順です。この順番は `familyGroupsFor(id)` で取得でき、README のブロックも同じ順番です。2つの分類に入るパッケージ（`FAMILY_SECOND_GROUP`）は、両方に表示し、両方に印を付けます。ルールは[ファミリーの一覧](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md#the-family-list)にあります。`familyHead` は共通の `<head>` の行を、`familyUnreviewed` は日本語がまだ母語話者に確認されていないことを伝える一行を書きます。`FAMILY_SCRIPT` は、ページの言葉の表から `data-say` の要素を埋め、選んだ言語を保存し、ヘルプの切り替えとテーブルの色を動かす通常のスクリプトです。`FAMILY_WORDS` はテンプレート自身の文言（日英の2言語）で、ページ独自の表がその上に重なります。

一覧は `FAMILY` で、`FAMILY_PITCH` と `FAMILY_PITCH_JA`（各パッケージのひとこと）、`FAMILY_NOT_ON_NPM`、`FAMILY_APPS`（npm には公開しないアプリ）、`FAMILY_NOT_SITES`、`FAMILY_CLOTHS` が付きます。`familyMissing(names)` は、公開済みなのに一覧にないパッケージを返します。kazoku-ui はこれで npm を確かめます。パッケージの数はすぐ古くなるので、フッターと README のブロックには書きません。README のブロックは、すべてのパッケージの一覧ページにリンクします。`familyRepo` と `familySite` はパッケージのリポジトリとデモのアドレスを返します。`FAMILY_EMBED_BUILDER_WORDS` と `familyEmbedBuilder` はファミリーの埋め込みビルダーです。`FAMILY_TEMPLATE_VERSION` はテンプレートを最後に変えた日です。

新しいパッケージは、**ここ**の一覧に1回だけ足し、次のリリースに入れます。各サイトは、次の kazoku-ui でそれを受け取ります。

## READMEのブロック

`kazoku-family-readme` は、READMEの「The family」の見出しの下にある `<!-- family:start -->` と `<!-- family:end -->` の間を、同じ一覧から書き直します。`--check` は、ブロックが書かれるはずのものと違うと失敗します。`familyReadmeBlock(id)` がブロック、`withFamilyBlock(readme, id)` がREADMEの文章にそれを入れ（マーカーがなければ `null`）、`familyBlockOf(readme)` が今あるブロックを読み出し、`FAMILY_BLOCK_START` と `FAMILY_BLOCK_END` がそのマーカーです。

## ドキュメントサイト

`kazoku-docs-site build` は、パッケージのドキュメントサイトを `site/docs/` に書きます。`docs/guides/` と `docs/guides/ja/` のガイド、ドキュメントコメントから作る全エクスポートのリファレンスページ、変更履歴、検索ページ（Pagefind。サイトと一緒に索引を作り、検索はブラウザーで動きます）、`llms.txt` です。すべての例を実行し、TypeScript の例は型を検査し、問題があれば止まります。`check` は検査と例の実行だけを行い、何も書きません。`size --write` は各エントリーポイントのサイズを `docs/bundle-size.json` に測って書きます。

入力した語がどのページにもないときは、サイトのページの題、見出し、名前にある近い語を「もしかして：levenshtein」のように示します。見つかったページは、そのまま下に並びます。入力した語そのもの、英単語なら複数形の -s や `-ed`、`-ing` の語尾を外した形、入力した語で始まる語のどれかが本文にあれば、ページにある語とします。そのため、入力の途中では何も示しません。日本語は、本文のどこかに同じ文字の並びがあれば、ページにある語とします。`build` は、候補の語を `docs/did-you-mean.js` に、ページの全部の語を `docs/did-you-mean-text-en.js` と `-ja.js` に書き出します。ページが `did-you-mean.js` と、そのページの言語のファイルを読み込むのは、入力した語の中に、表示している結果のどの題にも抜粋にもないものがあるときだけです。読み込みは、結果を表示した後に始めます。`site.json` で `"didYouMean": false` とすると止められ、`"didYouMean": ["語"]` で語を追加できます。

どの表も、列の見出しをクリックすると並べ替えられます。1回目で昇順、2回目で降順になり、3回目で元の順番に戻ります。数値は単位も考えた大きさの順に並び、空のセルはいつも一番下になります。

パッケージ自身の担当は、`docs/site.json`（何をするものかの平易な英語の説明、ひとこと、名前の行、各エントリーポイントのタイトル）とガイドです。渡すものはほかにありません。名前、日本語の名前、ひとことは一覧から、エントリーポイントは `package.json` から取ります。操作できるグラフなど、サイト独自のスクリプトがあるときは、`"script": "graphs.js"` と書くと、すべてのページが `site/graphs.js` をモジュールとして読み込みます。

パッケージには、`marked`、`typescript`、`esbuild`、`pagefind` を devDependencies に入れます（kazoku-ui では省略可能なピア依存にしています）。コードからは、`runDocsSite(argv, root)` が1つのコマンドを実行し、`buildDocsSite({ root, out, search })` がサイトを作ります。部品も公開しています。`suggestionWords`、`packageOf`、`referenceOf`、`guidesOf`、`modelOf`、`docsProblems`、`runExamples`、`measureBundles`、`sizeBadge`、`importLineOf`、`fencesOf`、`parseFrontMatter`（フロントマターをYAMLと同じ厳しさで読みます）、`renderMarkdown` と `highlight`（`tab="Name"` の付いたコードブロックを1組のタブにします）、`slugOf`、`escapeHtml`、`navigationEntries`、`shortLabel`、そして定数の `DOCS_SITE_VERSION`、`DOCS_WORDS`、`DOCS_CSS`、`GUIDE_SECTIONS` です。

生成器は `family.css` を、まず `site/`、次に `demo/`、最後に kazoku-ui の中から探します。ビルドが `site/kazoku-parts.js` を作っていれば、ファミリーのパッケージのページはそれを読み込みます。

## サイトマップと正規URL

`build` は `site/sitemap.xml` も書き、サイトマップに載せるページに正規URL（canonical）の指定がなければ追加します。そのため、デモをビルドしたあとに実行します。サイトマップに載るのは、デモのページ、英語と日本語のドキュメント、API のページ、`api.html` で、URLは `package.json` の `homepage` から作ります。埋め込みページ、テストページ、`examples/` の下のフォルダーにあるコード例、検索ページ、`noindex` のページ、ほかのページに転送するだけのページは載せません。同じページに2つのURLからアクセスできる場合、載せるのは短いほうの1つだけで、どちらのURLのページも、正規URLとしてそれを指定します。ページにすでに指定されている正規URLは置き換えません。それがページ自身のURLと違うときは、ビルドはその旨を表示して止まります。`site/` にサイトマップがあれば、`check` はそれも検査します。別の方法でサイトを作る場合は、`writeSitemap({ out, siteUrl })` と `sitemapProblems({ out, siteUrl })` を呼び出せます。

## パッケージを移す

`demo/family.css`、`scripts/docs-site.mjs`、`scripts/family-template.mjs`、`scripts/family-readme.mjs` を削除します。`"@johnmorrisdotca/kazoku-ui": "^1.2.0"` に依存します。`./family-template.mjs` があった場所では `@johnmorrisdotca/kazoku-ui/family-template` を読み込みます。`node scripts/docs-site.mjs` があった場所では `kazoku-docs-site` を呼びます。`site` スクリプトの最後に `kazoku-family-css site` を付けます。[必須項目の一覧](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md)の `family-files` と `docs-site` は、1.2 からこの形を受け付けます。

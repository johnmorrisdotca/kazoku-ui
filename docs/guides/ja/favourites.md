---
title: お気に入り
section: how-to
order: 31
description: どんなものにも付けられるハートのボタンと「お気に入り」の一覧です。まず端末に保存し、書き出し、読み込み、アカウントとの同期にも対応します。
---

このパーツは、すべてのパッケージで同じやり方で「残しておく」機能を使えるようにします。`<kazoku-favourite-button>` は項目に付けるハートのボタン、`<kazoku-favourites>` は「お気に入り」の一覧です。この2つは同じ保存先を読み書きします。そのため、ページのどこで押したハートも、すぐ一覧に反映されます。別のタブでの変更も届きます。このパーツ自身は、データをどこにも送りません。

```html
<kazoku-favourite-button favourite-id="wakusei:body:mars" kind="body" title="Mars" title-ja="火星" href="/planets.html?body=mars"></kazoku-favourite-button>

<kazoku-favourites store-key="wakusei:favourites"></kazoku-favourites>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/favourites/define";

  document.querySelector("kazoku-favourites").kindLabels = {
    body: { en: "Planets and moons", ja: "惑星と衛星" },
  };
</script>
```

## ID

IDは変わらない文字列で、パッケージ名を頭に付けた `package:kind:key` の形にします。例: `wakusei:body:mars`、`hoshi:star:HR2491`、`hoshi:constellation:Ori`、`chikyu:satellite:25544`。`favouriteId(pkg, kind, key)` でIDを作れます。まん中の部分が、一覧でまとめる種類（kind）です。`kind` を省くと、この部分が使われます。

## ハートのボタン

| 属性 | 働き |
|---|---|
| `favourite-id` | ID。必須です |
| `title`、`title-ja` | 英語と日本語の名前。ボタンの名前は、スクリーンリーダー向けに、押すとどうなるかを伝えます。「Add Mars to favourites」「Remove Mars from favourites」（日本語では『「火星」をお気に入りに追加』『「火星」をお気に入りから外す』） |
| `kind` | 一覧でのグループ。省くとIDから取ります |
| `href` | お気に入りを開く先です。元のビューに戻るリンクにします。省くとページ自身のアドレスになります。一覧でリンクになるのは、http、https、相対アドレスだけです |
| `store-key` | localStorageのキー。省くと `kazoku-favourites` です。パッケージごとに別の一覧を持つこともできます |
| `lang`、`theme` | ほかのパーツと同じで、省くとページから引き継ぎます |

ボタンは `aria-pressed` を持ち、大きさは、指で使うときは44 px四方以上、マウスのときは36 px四方以上です。押すと `kazoku-favouritechange`（`{ id, saved, reason }`、バブリングし、シャドウルートを越えます）を送ります。スクリプトからは `toggle()` と `saved` で同じことができます。

## 一覧

一覧は、お気に入りを種類ごとにまとめ、各グループでは新しいものを先に表示します。検索は、2つの言語のタイトル、種類、メモが対象です。各項目には、リンクになったタイトル、追加した日、メモ、外すボタンがあります。「書き出す」は `kazoku-favourites.json` をダウンロードし、「読み込む」はそのファイルを読み戻します（ファイルの内容が追加され、ここで外したものも戻ります）。「すべて外す」は一覧を空にします。どの操作のあとにも短いメッセージが出て、スクリーンリーダーが読み上げます。見出しには `kindLabels` を使います。ラベルのない種類は、書いたとおりに表示されます。

## 保存先（ストア）

`favouritesFor(key)` は、2つの要素が共有する保存先です。単独のものが必要なら `createFavourites({ key, storage, now })` で作れます（テストでは `storage` を渡します）。一覧はバージョン付きのJSON、`{ "version": 1, "items": [...] }` としてlocalStorageに保存します。何も保存できないブラウザーでも、その訪問中は動きます。

| メソッド | |
|---|---|
| `list()`、`get(id)`、`has(id)`、`filter(query)` | 保存されているもの（新しい順） |
| `add(input)`、`remove(id)`、`toggle(input)`、`setNote(id, note)`、`clear()` | 変更。すでにあるものをもう一度追加しても、日付とメモはそのままです |
| `exportJson()`、`importJson(json, "merge" \| "replace")` | ファイル。`importJson` は読み込んだ件数を返し、お気に入りのファイルでないテキストなら0を返します |
| `subscribe(listener)` | すべての変更を受け取ります：`{ reason, id }` |

## アカウントとの同期

同期のやり方は、ページから保存先に伝えます。伝えるまでは、何もしません。

```ts
import { type Favourite, favouritesFor } from "@johnmorrisdotca/kazoku-ui/favourites";

const store = favouritesFor("spx:favourites");
let account: Favourite[] = []; // stands in for the page's own server
store.setSync({
  pull: async () => account,
  push: async (items) => { account = [...items]; },
});
console.log(await store.sync());
```

`sync()` は、まず取り込み、IDごとに新しい変更のほうを選んで統合し、結果を保存して送り出します。外したお気に入りは `removed` の印を付けて送る内容に残ります。そのため、ある端末で外したものを、まだ持っている別の端末が元に戻すことはありません。`store.all()` がその一覧です。アダプターが失敗すると、`sync()` はエラーで終わり、一覧は元のままです。

クラスが必要なら `favourites/element` から `FavouriteButtonElement` と `FavouritesElement` を読み込みます。別のレジストリーに登録するときは `favourites/define` の `defineFavourites` を使います。画面に依存しない `favourites` の入口は、ストア、`favouriteId`、`parseFavourites`、`mergeFavourites`、`filterFavourites`、`groupByKind`、`safeLink`、`readFavourite`、`stringifyFavourites`、`visibleFavourites`、`titleIn`、`DEFAULT_STORE_KEY`、`FILE_VERSION`、`WORDS`、`TAG`、`BUTTON_TAG`、`EVENT` を公開しており、サーバーでも読み込めます。

[デモ](https://johnmorrisdotca.github.io/kazoku-ui/favourites.html)

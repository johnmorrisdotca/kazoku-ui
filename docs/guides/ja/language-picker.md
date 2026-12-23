---
title: 言語の選択
section: how-to
order: 6
description: 地球のマークと言語コードのボタンから言語の一覧を開き、選んだ言語をページのlangに書き、アドレスと保存領域に残し、ページに知らせます。
---

[English](../language-picker.md)

`<kazoku-language-picker>`は、地球のマークと現在の言語コードを表示する一つのボタンです。どの言語のページを見ている人でも見つけられるように、ヘッダーに置きます。押すと一覧が開きます。一覧の見出しには、どの言語で表示していても、英語の「Language」が入ります。各言語は、その言語での名前で並びます。英語以外の言語には、名前の下に英語名も小さく表示します。`inline`を付けると、言語ごとのボタンを横に並べます。

![デモのヘッダー。言語の選択とテーマの切り替え](../../images/switches-light.webp)

選んだ言語は、対象（指定しなければページの`<html>`）の`lang`に書き込みます。設定に応じてアドレスや`localStorage`にも残し、イベントでページに知らせます。ページはイベントを受け取って、表示する言葉を切り替えます。

## 使い方

```html
<kazoku-language-picker languages="en ja zh-tw" address storage></kazoku-language-picker>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/language-picker/define";

  document.addEventListener("kazoku-languagechange", ({ detail }) => console.log(detail.lang));
</script>
```

## 属性

| 属性 | |
|---|---|
| `inline` | 一覧を開くボタンの代わりに、言語ごとのボタンを横に並べます。 |
| `compact` | 既定の表示です。指定しているページもそのまま動きます。EnterかSpaceで一覧を開き、上下の矢印、Home、Endで移動し、Escape、閉じるボタン、一覧の外を押すと閉じます。 |
| `languages` | 言語コード。空白かカンマで区切ります。例：`en ja fr`。有効なものだけが、重複なく、指定した順に並びます。既定は`en ja`。コードは小文字とダッシュで書きます（`pt-br`）。`ja_JP`や`EN`は`ja-jp`、`en`として読まれます。 |
| `value` | 開始時の言語。あとから設定すると、それが適用されます。 |
| `target` | `lang`を受け取る要素のCSSセレクター。既定はページの`<html>`。まず言語の選択自身のツリーの中を探します。`element.target = someElement`でも指定できます。 |
| `address` | 選択をアドレスに残します（`?lang=ja`）。`address-key`でパラメーター名を変えられます。 |
| `storage` | `localStorage`にも記憶します。`storage`だけならキーは`kazoku-lang`、`storage="my-key"`で名前を指定します。 |
| `theme` | `light`か`dark`：自分自身の見た目。なければページのもの。 |

**どの言語で始まるか**は、優先度の高い順に、アドレス、記憶、`value`、ユーザーの言語（`navigator.languages`。`ja-JP`を求めるブラウザーは`ja`になります）、対象の`lang`がいま示すもの、`languages`の最初のコード、です。タグは、それが示すコード、またはその主言語に一致します（`ja-JP`は`ja`）。ページが挙げなかったコードは、選ばれません。

`element.value`で読み書きでき、`element.languages`は一覧、`element.names = { fr: "Français (Canada)" }`は名前の置き換え、`element.words = { group: "Choose a language" }`はグループのラベルの置き換えです。一覧の見出しには、グループのラベルとともに英語の「Language」が入ります。それぞれの名前には、読み上げに使う`lang`が付きます。

## イベント

`kazoku-languagechange`は要素から送られ、シャドウルートを越えてバブリングします。`event.detail`：

| フィールド | 意味 |
|---|---|
| `lang` | いま選ばれている言語。コードのひとつで、小文字。 |
| `previous` | ひとつ前の言語。`init`のときは`undefined`。 |
| `reason` | `init`（接続の少しあと）、`user`（ボタン）、`set`（`value`のプロパティか属性、または一覧がその言語を含まなくなった）、`external`（ほかの処理が対象の`lang`を書いた）。 |
| `target` | 選択を書き込む要素。 |

ほかの処理が対象に`lang`を書いたときも、新しい値がそのコードのひとつなら、言語の選択はそれに合わせて動きます。

## 要素なしで

```js
import { DEFAULT_LANGUAGES, LANGUAGE_ADDRESS_KEY, LANGUAGE_ATTRIBUTE, LANGUAGE_STORAGE_KEY, OWN_NAMES, languageName, matchLanguage, normaliseCode, parseLanguages, startingLanguage } from "@johnmorrisdotca/kazoku-ui/language-picker";

console.log(DEFAULT_LANGUAGES.join(" "), LANGUAGE_ADDRESS_KEY, LANGUAGE_ATTRIBUTE, LANGUAGE_STORAGE_KEY);
console.log(parseLanguages("en ja pt_BR").join(" "), normaliseCode("ja_JP"), normaliseCode("not a code"));
console.log(languageName("ja"), languageName("fr"), languageName("en", { en: "English (CA)" }));
console.log(matchLanguage("ja-JP", ["en", "ja"]), matchLanguage("fr", ["en", "ja"]));
console.log(startingLanguage({ list: ["en", "ja"], search: "?lang=ja" }));
console.log(startingLanguage({ list: ["en", "ja"], preferred: ["ja-JP"] }), Object.keys(OWN_NAMES).includes("ja"));
// en ja lang lang kazoku-lang
// en ja pt-br ja-jp undefined
// 日本語 Français English (CA)
// ja undefined
// ja
// ja true
```

- `startingLanguage({ list, search, storage, value, preferred, current })`は、上の順序を適用して、開始するコードを返します。
- `applyLanguage(target, lang)`は、対象に`lang`を書きます。
- `languageName(code, names?)`は、その言語自身の名前です。自分で渡した名前、ファミリーの表（`OWN_NAMES`）、その言語での`Intl.DisplayNames`、なければコードの順に使います。
- `parseLanguages`、`matchLanguage`、`normaliseCode`は、コードを読みます。どれもサーバーでインポートできます。タグとイベントの名前は`TAG`と`EVENT`、ラベルは`WORDS`と`wordsFor`です。

## 言語の選択に応える

言語の選択が伝えるのは、どの言語が選ばれたかだけです。そのあとは、ページが自分の言葉の表から出します。同じ表は、ほかの部品にも使えます。表示の操作や画像の保存のボタンには`lang`を渡すか、すぐ上の`lang`（言語の選択がいま書いたもの）をそのまま使わせます。

## 概要

`<kazoku-language-picker languages="en ja">` は、地球のマークと現在の言語コードを表示する一つのボタンです。押すと、ページが指定した言語の一覧が開きます。各言語は、その言語での名前で並び、英語以外の言語には英語名も下に表示します。`inline` を付けると、言語ごとのボタンを横に並べます。ページの `<html>` または `target` に `lang` を書き込み、アドレス（`address`、`?lang=ja`）と、指定すれば `localStorage`（`storage`）に選択を保存します。`kazoku-languagechange` で `{ lang, previous, reason, target }` を送ります。初期言語は、アドレス、保存した言語、ページの `value`、ブラウザーの言語、先頭のコードの順に決めます。翻訳は行わず、イベントに応じた処理はページ側で行います。

```html
<kazoku-language-picker languages="en ja" address storage></kazoku-language-picker>
<script type="module">import "@johnmorrisdotca/kazoku-ui/language-picker/define";</script>
```

[docs/language-picker.md](../../language-picker.md) をご覧ください。デモのヘッダーの地球のマークのボタンが使用例です。

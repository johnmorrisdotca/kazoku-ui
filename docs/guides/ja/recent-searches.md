---
title: 最近の検索
section: how-to
order: 30
description: 既存の検索欄の下に検索履歴を表示します。キーボードで操作でき、ラベルは英語と日本語に対応します。
---

`<kazoku-recent-searches>` を検索欄のすぐ下に置きます。`for` には、同じ文書またはシャドウルートにある検索欄の ID を指定します。サイト固有の `store-key` を指定し、履歴を共有するページでは同じキーを使います。

```html
<form id="search">
  <label for="q">検索</label>
  <input id="q" type="search" name="q" autocomplete="off" required>
  <kazoku-recent-searches for="q" store-key="tree-catalogue:recent"></kazoku-recent-searches>
  <button type="submit">検索</button>
</form>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/recent-searches/define";

  const form = document.getElementById("search");
  const input = document.getElementById("q");
  const recent = document.querySelector("kazoku-recent-searches");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    recent.remember(text);
    location.assign(`./results.html?q=${encodeURIComponent(text)}`);
  });
  recent.addEventListener("kazoku-recentpick", () => form.requestSubmit());
</script>
```

文字を入力すると履歴が絞り込まれます。履歴を選んでいないときに Enter を押すと、入力内容が保存され、フォームの通常の検索が実行されます。送信ボタンを押すなど、別の方法で検索する場合は `remember(text)` を呼び出します。履歴の項目を選ぶと検索欄にその語句が入り、`{ text }` を持つ `kazoku-recentpick` が送られます。このイベントを受け取って再検索します。

| キー | 操作 |
|---|---|
| ↓ / ↑ | 一致する項目の間で選択位置を移動 |
| Enter | 選択した語句で検索。選択がなければ入力した語句で検索 |
| Delete | 選択した履歴を削除 |
| Escape | 履歴を閉じる |
| Tab | 各検索ボタン、削除ボタン、「すべて消去」の順に移動 |

履歴は新しい順に並びます。同じ語句を再検索すると先頭に移動します。照合と重複の判定では、大文字と小文字、全角と半角の違いを区別しません。`remove(text)` で指定した語句を削除し、`clear()` で現在のキーの履歴をすべて消去します。引数なしの `remove()` は要素自体をページから取り除きます。履歴が変わると `{ items, reason }` を持つ `kazoku-recentchange` が送られます。`reason` は `remember`、`remove`、`clear` のいずれかです。どちらのイベントもシャドウルートの外まで伝わります。

| 属性 | 動作 |
|---|---|
| `for` | 検索欄の ID |
| `store-key` | ローカルストレージのキー。キーがない場合や保存できない場合、履歴はメモリー上に保持 |
| `max` | 履歴に残す件数を正の整数で指定。既定値は 10 |
| `lang` | `en`、`ja`、`fr` のいずれか。省略するとページの言語を継承 |
| `theme` | `light` または `dark`。省略するとページまたは端末の設定を継承 |

パネルは[ファミリー共通のスタイルシート](family-look.md)のトークンを使います。シャドウパーツの `panel`、`pick`、`remove`、`clear` はページ側で装飾できます。

クラスを使うには `recent-searches/element` から `RecentSearchesElement` を読み込みます。別のレジストリに登録するには `recent-searches/define` の `defineRecentSearches` を呼び出します。画面に依存しない `recent-searches` は `parseHistory`、`parseMax`、`rememberSearch`、`removeSearch`、`filterSearches`、`DEFAULT_MAX`、日英の `WORDS` を公開します。`TAG`、`PICK_EVENT`、`CHANGE_EVENT` と、イベント型の `RecentPickDetail`、`RecentChangeDetail` も公開します。

[デモ](https://johnmorrisdotca.github.io/kazoku-ui/recent-searches.html)

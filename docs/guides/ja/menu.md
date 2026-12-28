---
title: 設定メニュー
section: how-to
order: 28
description: ページ自身の操作のパネルを開くボタンが1つです。
---

[English](../menu.md)

`<kazoku-menu>`は、ボタン1つです。高さは、マウスのときは36px、指で使うときは44pxです。ページは、テーマの切り替え、ヘルプの切り替え、またはリンクといった自分の操作を、その中に置きます。ボタンを押すと、パネルの中に出ます。それらの操作は、自分のアドレスと自分のストアをそのまま使います。`MenuElement`がクラスで、`defineMenu`がタグを登録します。パネルの中のリンクとボタンは一覧の行として並び、上下の矢印、Home、Endで移動できます。Escapeを押すか、パネルの外を押すと、パネルが閉じて、フォーカスがボタンに戻ります。Tabキーでフォーカスがメニューの外に出たときも閉じます。パネルは、画面の外にはみ出さないよう、横にずらして表示します。

## 使い方

```html
<kazoku-menu>
  <kazoku-theme-switch></kazoku-theme-switch>
  <hr>
  <a href="docs/">Docs</a>
</kazoku-menu>
<kazoku-menu which="resources">
  <a href="https://github.com/johnmorrisdotca/kazoku-ui">GitHub</a>
</kazoku-menu>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/menu/define";
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
</script>
```

`which="resources"`は、2つ目のメニューの名前です。`which="menu"`は、ページにひとつだけ置くメニューです。ボタンは「メニュー」と言い、その後ろにV字形の矢印（シェブロン）が付きます。パネルが開いている間は、矢印の向きが上下逆になります。`which`がなければ、ボタンは「設定」と言います。パネルが開くか閉じると`kazoku-menutoggle`が発火し、`detail`は`{ open, which }`です。

```ts
import { parseWhich } from "@johnmorrisdotca/kazoku-ui/menu";

parseWhich("resources");
```

## 属性

| 属性 | |
|---|---|
| `which` | `settings`（既定）、`resources`、または`menu`。 |
| `aria-current` | メニューのリンクの1つが現在のページのとき、これを付けます。ボタンは押された状態の見た目になります。 |
| `lang` | `en`、`ja`、`fr`のいずれか。なければページの言語、それもなければ英語。 |
| `open` | パネルは開いた状態で始まります。属性を外すと閉じます。 |

ボタンは`opener`パーツ、パネルは`panel`パーツで、`::part()`でスタイルを指定できます。

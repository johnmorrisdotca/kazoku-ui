---
title: React 用のボタンとメニュー
section: how-to
order: 46
description: React で作るサイトのための、ファミリーの見た目を付けた Radix UI です。ボタン、選択肢、タブ、メニュー、リスト、ダイアログ、スイッチ、ツールチップがあります。
---

[English](../react.md)

`@johnmorrisdotca/kazoku-ui/react` は、[Radix UI](https://www.radix-ui.com/primitives) に、ファミリーのボタンや入力欄、メニューの見た目を付けたものです。キーボード操作、フォーカス、スクリーンリーダーの読み上げは Radix UI が受け持ち、Kazoku UI はスタイルを加えます。

React で作るサイトで使います。React を使わないページでは、[family.css](family-look.md) のクラス（`fam-button`、`fam-chip`、`fam-seg`、`fam-tabs`）を使ってください。見た目は同じです。[すべての部品をデモで見られます](https://johnmorrisdotca.github.io/kazoku-ui/react.html)。

## インストール

React 19 と Radix UI は省略可能なピア依存なので、React を使わないサイトにはインストールされません。

```sh
npm install @johnmorrisdotca/kazoku-ui radix-ui react react-dom
```

スタイルは、ページの一番外側のレイアウトで一度だけ読み込みます。

```tsx no-check
import "@johnmorrisdotca/kazoku-ui/react.css";
```

## ボタン

```tsx no-check
import { Button } from "@johnmorrisdotca/kazoku-ui/react";

<Button variant="primary" onClick={save}>Save</Button>
<Button>Cancel</Button>
<Button variant="danger">Delete</Button>
<Button busy>Saving</Button>
<Button asChild variant="link"><a href="/help">Help</a></Button>
```

| プロパティ | 意味 |
|---|---|
| `variant` | `secondary`（初期値）、`primary`（1ページに1つ）、`ghost`（枠なし）、`link`、`danger` から選びます。 |
| `size` | `md`（初期値）か、表の行などに使う `sm` です。 |
| `busy` | スピナーを表示し、ボタンを押せなくします。 |
| `asChild` | リンクなど、ほかの要素をボタンの見た目にします。 |

アイコンだけのボタンには `aria-label` を付けてください。指で操作する画面では、どのボタンも高さが 44 px 以上になります。

## 選択とタブ

`ToggleGroup` は、選択肢を1列に並べます。`type="single"` ではいつも1つが選ばれ、`type="multiple"` ではいくつでも選べます。Tab キーで列に入り、矢印キーで列の中を移動します。

```tsx no-check
import { Tab, TabList, TabPanel, Tabs, ToggleGroup, ToggleItem } from "@johnmorrisdotca/kazoku-ui/react";

<ToggleGroup type="single" label="Size" value={size} onValueChange={setSize}>
  <ToggleItem value="small">Small</ToggleItem>
  <ToggleItem value="large">Large</ToggleItem>
</ToggleGroup>

<Tabs defaultValue="play">
  <TabList label="Views"><Tab value="play">Play</Tab><Tab value="rules">Rules</Tab></TabList>
  <TabPanel value="play">The board</TabPanel>
  <TabPanel value="rules">The rules</TabPanel>
</Tabs>
```

`deselectable` を付けると、1つだけ選ぶ列でも、選んだものをもう一度押して外せます。`variant` では、見た目を `segmented` と `chips` から選べます。`<TabList stretch>` にすると、タブが横幅いっぱいを分け合います。

## メニューとリスト

```tsx no-check
import { Menu, MenuItem, MenuLine, Select } from "@johnmorrisdotca/kazoku-ui/react";

<Menu trigger="File">
  <MenuItem onSelect={copy}>Make a copy</MenuItem>
  <MenuLine />
  <MenuItem danger onSelect={remove}>Delete</MenuItem>
</Menu>

<Select label="Wood" value={wood} onValueChange={setWood} options={[{ value: "oak", label: "Oak" }, { value: "maple", label: "Maple" }]} />
```

`trigger` には、メニューを開くボタンの文字か、自分で用意したボタンを渡します。`label` は、スクリーンリーダーが読み上げる、リストの名前です。

## 入力欄とスイッチ

```tsx no-check
import { Input, Switch } from "@johnmorrisdotca/kazoku-ui/react";

<Input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
<Switch checked={sound} onCheckedChange={setSound}>Sound</Switch>
```

## ダイアログとツールチップ

```tsx no-check
import { Button, Dialog, Tooltip } from "@johnmorrisdotca/kazoku-ui/react";

<Dialog open={open} onOpenChange={setOpen} title="Delete this game?" description="It cannot be brought back."
  actions={<><Button onClick={() => setOpen(false)}>Keep it</Button><Button variant="primary" onClick={remove}>Delete</Button></>} />

<Tooltip content="Adds it to your favourites"><Button aria-label="Favourite"><Star /></Button></Tooltip>
```

ダイアログは、Esc キーか外側を押すと閉じ、フォーカスは元の場所に戻ります。ツールチップはマウスかキーボードで開き、指で触れても開きません。ページのほかの場所に書いていない情報は、ツールチップに入れないでください。

## 色

ページに `family.css` の色があれば、その色を使います。ほかのサイトでは、`:root` で次の色を指定します。

```css
:root { --kazoku-surface: #fff; --kazoku-ink: #1d1d1f; --kazoku-line: #d2d2d7; --kazoku-primary: #0a5bd3; --kazoku-primary-ink: #fff; }
```

指定しないときは、ファミリーの色になります。明るい色か暗い色かは、ページの `color-scheme` に従います。

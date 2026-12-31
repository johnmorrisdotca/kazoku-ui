---
title: フレームワークとCSP
section: how-to
order: 10
description: ふつうのHTML、React、Vue、Svelte、Angularでの使い方、サーバーでの安全な扱い、自分でのタグ登録、厳格なContent-Security-Policyの下での動作を説明します。
---

[English](../frameworks-and-csp.md)

どの部品も標準のカスタム要素なので、カスタムタグを描画できるフレームワークなら使えます。要素はふつうのDOMです。refを渡し、イベントをひとつ待ち受け、ボタンは要素自身に描かせます。要素の隣にある純粋なモジュール（`view-controls`、`theme-switch`、`language-picker`、`save-image`、`address-state`）は、インポート時にDOMが要らないので、サーバーでも安全です。

## ふつうのHTML

インポートマップで、読み込むサブパスごとにファイルの場所をブラウザーに伝えます。マップに書いた場所でパッケージを配信します。

```html
<script type="importmap">
{ "imports": {
  "@johnmorrisdotca/kazoku-ui/view-controls/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js"
} }
</script>
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

各`define`ファイルは、必要なファイルを相対パスで読み込みます。マップに書くのは、自分のコードで使う名前だけです。バンドラーを使う場合、マップは不要です。

```html
<script type="importmap">
{ "imports": {
  "@johnmorrisdotca/kazoku-ui/theme-switch/define": "/node_modules/@johnmorrisdotca/kazoku-ui/dist/theme-switch/define.js"
} }
</script>
<kazoku-theme-switch address></kazoku-theme-switch>
<script type="module">import "@johnmorrisdotca/kazoku-ui/theme-switch/define";</script>
```

コレクションピッカーは、検索で何も見つからないとき、「もしかして」のために`@johnmorrisdotca/ludishtein/small`も読み込みます。使うには、マップに`"@johnmorrisdotca/ludishtein/small": "/node_modules/@johnmorrisdotca/ludishtein/dist/small.js"`を加えます。この行がなくてもピッカーは動き、提案が出ないだけです。jsDelivrの`+esm`のように、インポートを書き換えるCDNでは、この行は要りません。

## jsDelivr

手元にパッケージがない場合は、CDNからファイルを読み込みます。どちらのアドレスからも最新版を読み込めます。

```html no-check
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene"></kazoku-view-controls>
<script type="module">
  import "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

## unpkg

```html no-check
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene"></kazoku-view-controls>
<script type="module">
  import "https://unpkg.com/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

## iframe

ページにデモのバッジを表示するには、公開されているデモをiframeで埋め込みます。

```html no-check
<iframe src="https://johnmorrisdotca.github.io/kazoku-ui/embed.html" title="Kazoku UI demo badge" width="400" height="400"></iframe>
```

## Vite

パッケージを入れたViteのプロジェクトに、次の内容を`index.html`として保存します。「自動回転」を押すとシーンが回ります。

```html
<!doctype html>
<div id="scene" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene"></kazoku-view-controls>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

## webpack

webpackの例とそれ以降の例では、ビルドした`bundle.js`と同じフォルダーに、次の`index.html`を置きます。

```html no-check
<!doctype html>
<div id="app"></div>
<script type="module" src="./bundle.js"></script>
```

次の内容を`main.js`として保存し、`npx webpack --entry ./main.js --output-filename bundle.js --mode production`を実行します。

```js no-check
import "@johnmorrisdotca/kazoku-ui/view-controls/define";

const app = document.getElementById("app");
app.innerHTML = `
  <div id="scene" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls for="scene"></kazoku-view-controls>
`;
const scene = document.getElementById("scene");
app.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
  scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
});
```

## TypeScript

操作バーには要素の型を、イベントの`detail`にはその内容に合う型を使います。`main.ts`はESモジュールとしてバンドルします。

```ts no-check
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

const app = document.getElementById("app");
if (!app) throw new Error("Missing app");
app.innerHTML = `
  <div id="scene" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls for="scene"></kazoku-view-controls>
`;
const scene = document.getElementById("scene");
const bar = app.querySelector<ViewControlsElement>("kazoku-view-controls");
if (!scene || !bar) throw new Error("Missing view or controls");
bar.addEventListener("kazoku-viewchange", (event) => {
  const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
  scene.style.transform = `rotateY(${yaw}deg)`;
});
```

## React

`main.tsx`で`createElement`を使ってカスタムタグを作ります。`useEffect`で操作バーをビューにつなぎ、コンポーネントがアンマウントされるときにリスナーを外します。

```tsx
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail, ViewControlsElement } from "@johnmorrisdotca/kazoku-ui/view-controls/element";
import { createElement, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

function Viewer() {
  const view = useRef<HTMLDivElement>(null);
  const controls = useRef<ViewControlsElement>(null);
  useEffect(() => {
    const bar = controls.current;
    const scene = view.current;
    if (!bar || !scene) return;
    scene.tabIndex = 0;
    bar.view = scene;
    const on = (event: Event) => {
      const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
      scene.style.transform = `rotateY(${yaw}deg)`;
    };
    bar.addEventListener("kazoku-viewchange", on);
    return () => bar.removeEventListener("kazoku-viewchange", on);
  }, []);
  return (
    <>
      <div id="scene" ref={view} style={{ height: 200 }}>Your scene</div>
      {createElement("kazoku-view-controls", { ref: controls, lang: "en" })}
    </>
  );
}

const app = document.getElementById("app");
if (app) createRoot(app).render(<Viewer />);
```

## Vue 3

コンパイラーの設定`isCustomElement`に`(tag) => tag.startsWith("kazoku-")`を指定します。コンポーネントを`App.vue`として保存します。

```vue
<script setup>
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { onMounted, ref } from "vue";

const view = ref(null);
const bar = ref(null);
onMounted(() => {
  bar.value.view = view.value;
  bar.value.addEventListener("kazoku-viewchange", (event) => {
    view.value.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
});
</script>
<template>
  <div id="scene" ref="view" tabindex="0" style="height: 200px">Your scene</div>
  <kazoku-view-controls ref="bar" />
</template>
```

`main.js`でコンポーネントをマウントします。

```js no-check
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");
```

## Svelte

`App.svelte`でイベントを受け取って角度を変えます。`main.js`でコンポーネントをマウントします。

```svelte
<script>
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";
  import { onMount } from "svelte";

  let scene;
  let bar;
  onMount(() => {
    bar.addEventListener("kazoku-viewchange", (event) => {
      scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
    });
  });
</script>

<div id="scene" bind:this={scene} tabindex="0" style="height: 200px">Your scene</div>
<kazoku-view-controls for="scene" bind:this={bar}></kazoku-view-controls>
```

```js no-check
import { mount } from "svelte";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
```

## Angular

`main.ts`でカスタム要素を使えるようにし、テンプレートでイベントを受け取ります。

```ts no-check
import "@angular/compiler";
import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { ViewChangeDetail } from "@johnmorrisdotca/kazoku-ui/view-controls/element";

@Component({
  selector: "#app",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div id="scene" tabindex="0" style="height: 200px" [style.transform]="turn">Your scene</div>
    <kazoku-view-controls for="scene" (kazoku-viewchange)="draw($event)"></kazoku-view-controls>
  `,
})
class Viewer {
  turn = "";

  draw(event: Event) {
    const { yaw } = (event as CustomEvent<ViewChangeDetail>).detail;
    this.turn = `rotateY(${yaw}deg)`;
  }
}

bootstrapApplication(Viewer);
```

## サーバーで

要素は、モジュールが評価されるときに`HTMLElement`を継承するので、サーバーで`define`や`element`をインポートすると「HTMLElement is not defined」で失敗します。これらはブラウザーだけでインポートしてください（Reactでは、エフェクトの中か、サーバー描画を無効にした動的インポートで）。純粋なモジュールは、どこでも安全です。

次の内容を`index.mjs`として保存し、`node index.mjs`を実行します。パッケージはESモジュールを公開しています。

```js
import { PARTS } from "@johnmorrisdotca/kazoku-ui";
import { startingLanguage } from "@johnmorrisdotca/kazoku-ui/language-picker";
import { applyTheme, themeOf } from "@johnmorrisdotca/kazoku-ui/theme-switch";
import { formatAddress } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(typeof document, typeof applyTheme, typeof themeOf);
console.log(startingLanguage({ list: ["en", "ja"], preferred: ["ja-JP", "en"] }));
console.log(formatAddress("", { yaw: 0, tilt: 0, zoom: 2 }));
console.log(PARTS.length > 5);
// undefined function function
// ja
// ?zoom=2
// true
```

`PARTS`は、部品のサブパスを、追加された順に並べたものです。ページが読み込まれる前に、サーバーで正しい言語と色を出すには、リクエストのアドレスとクッキーを`startingLanguage`と`readTheme`で読み、マークアップの`<html>`に`lang`と`data-theme`を書きます。

## 自分でタグを登録する

`define`ファイルは、タグを1回だけ、空いているときだけ登録します。先に`customElements.get`を呼ぶからです。`define`のインポートが実行する関数も、そこからエクスポートされています。`defineViewControls`、`defineThemeSwitch`、`defineLanguagePicker`、`defineSaveImage`、`defineSpeedButtons`、`defineEmbedPanel`です。呼ぶと、そのタグが空いている場合に登録されます。タグを自分で、または別の名前で登録したいページは、`element`のパスからクラスをインポートして登録します。

```html
<script type="module">
  import { ThemeSwitchElement } from "/node_modules/@johnmorrisdotca/kazoku-ui/dist/theme-switch/element.js";

  class SiteTheme extends ThemeSwitchElement {}
  customElements.define("site-theme", SiteTheme);
</script>
<site-theme></site-theme>
```

## Content-Security-Policy

このパッケージは、厳格な`style-src`（`'unsafe-inline'`もスタイルのハッシュもなし）のページで動きます。各要素は、スタイルをシャドウルートの中に持ちます。スタイルは構築可能なスタイルシートとして1回だけ作られ、`adoptedStyleSheets`で適用されます。これはインラインのマークアップではないので、`style-src`が止めるものはありません。Chrome、Edge、Firefox、Safari 16.4以降が対応しています。

構築可能なスタイルシートがないブラウザー（古いSafari）では、要素が同じスタイルのテキストを、シャドウルートの中の`<style>`に書きます。これは、ページのnonceがなければ、厳格な`style-src`に止められます。そのため、要素は自分の`nonce`をその`<style>`にコピーします。サーバーが送るnonceを、要素に渡してください。

```html no-check
<meta http-equiv="content-security-policy" content="style-src 'self' 'nonce-r4nd0m'">
<kazoku-view-controls for="scene" nonce="r4nd0m"></kazoku-view-controls>
<div id="scene">Your scene</div>
<script type="module">
  import "/node_modules/@johnmorrisdotca/kazoku-ui/dist/view-controls/define.js";

  const scene = document.getElementById("scene");
  scene.tabIndex = 0;
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    scene.style.transform = `rotateY(${event.detail.yaw}deg)`;
  });
</script>
```

nonceをスクリプトで設定するページは、要素が接続される前に`element.nonce = "r4nd0m"`とします。

| ディレクティブ | 値 | 理由 |
|---|---|---|
| `script-src` | `'self'`（またはパッケージを配信する場所） | パッケージはふつうのモジュールで、`eval`もインラインスクリプトも使いません |
| `style-src` | `'self'`。構築可能なスタイルシートがないブラウザーに対応するときだけ`'nonce-...'` | 要素は、外部のスタイルシートも、自前のインラインスタイルも加えません |
| `img-src` | `data:`。SVGや要素をPNGで保存するときだけ | この画像は`data:`のURLの画像を通して描かれます。キャンバスには要りません |
| `connect-src`、`font-src` | なし | パッケージは、ネットワークから何も読み込みません |

どの部品も、マークアップで`style`属性を設定しません。コントローラーはビューの`touch-action`をCSSOM経由で設定し、これは厳格な`style-src`でも許されます。デモの`csp.html`は`style-src 'self'`で、`csp-nonce.html`はnonceで動きます。どちらにも`?fallback`を付けると、`<style>`による経路が見えます。リポジトリの[CSPのメモ](../../csp.md)（英語）とデモは、`pnpm test:demo`でChromiumとWebKitで動かします。

## ページに必要なポリシー

スタイルには構築可能なスタイルシート（`adoptedStyleSheets`）を使います。`style-src 'self'` があり `'unsafe-inline'` がないページでも、ハッシュや例外の許可は必要ありません。未対応のブラウザーでは、要素の `nonce` を持つ `<style>` を使います。ページ側の設定は [docs/csp.md](../../csp.md) にあり、デモの `csp.html` は厳格なポリシーのもとで動きます。

---
title: 共有レンダラー
section: how-to
order: 9
description: ページ全体で1つのWebGLコンテキストを、フォーカスされたビューに渡し、ほかは静止画にします。共有アセット、必要なときだけの描画、ピクセルの予算、フリーズ検査を備えます。
---

[English](../renderer.md)

`@johnmorrisdotca/kazoku-ui/renderer`は、ページに1つのWebGLコンテキストを与え、フォーカスのあるビューに渡し、ほかのビューは静止画にします。多くの3Dビューを持つページ（カードの壁、バインダー、機器の一覧など）向けです。three.jsはページ自身の依存のままで、この部品がインポートすることはありません。

![レンダラーのデモ。1つのレンダラーに30のビューがあり、1つだけがライブ](../../images/renderer-light.webp)

## なぜコンテキストを1つにするのか

ブラウザーが保持するWebGLコンテキストは約16個で、古いものは何も言わずに壊されます。ライブのビューが40個あれば、24個が壊れ、1秒に36,000回の描画が行われます（ヘッドレスChromiumで、40枚のカードで測定）。この部品ができる前は、3つのパッケージがそれぞれ自力で解決し、3通りに間違えていました。描いた1回につき2回のフレームを要求する描画ループ、解放されないGPUバッファ、ピクセルの上限がないキャンバス（ピクセル比2の5K画面で2400万ピクセル）です。

## 使い方

three.jsは、省略可能な**ピア依存**です。静止画だけのページは3Dのコードを一切配信しません。threeは、最初のビューがライブになるときに読み込まれるからです。`import("three")`を行うのはページで、そのバンドラーが自分のコピーを解決するので、二重にバンドルされません。

```ts no-check
import { createSharedRenderer, type Item3D } from "@johnmorrisdotca/kazoku-ui/renderer";

const renderer = createSharedRenderer({ load: () => import("three") });   // nothing is loaded yet

// The package's adapter: what one kind of item looks like.
const cube = (colour: string): Item3D<typeof import("three")> => ({
  key: `cube:${colour}`,                       // items with the same key share one still
  build({ three, assets, width, height }) {
    const geometry = assets.acquire("geometry:cube", () => new three.BoxGeometry(1, 1, 1), (g) => g.dispose());
    const material = assets.acquire(`material:${colour}`, () => new three.MeshStandardMaterial({ color: colour }), (m) => m.dispose());
    const scene = new three.Scene();
    scene.add(new three.Mesh(geometry, material), new three.AmbientLight(0xffffff, 2));
    const camera = new three.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.z = 5;
    return { scene, camera, resize: (w, h) => { camera.aspect = w / h; camera.updateProjectionMatrix(); } };
  },
});

const view = renderer.view(hostElement, cube("#2457d6"));   // the host shows a still; no GL yet
view.showStill();                                           // make the still when the host comes into sight
hostElement.addEventListener("focus", () => view.focus());  // the focus policy is the package's
```

`view.invalidate()`は、ビューを動かすものにつなぎます。たとえば`<kazoku-view-controls>`です。

```ts no-check
controls.view = view.host;                                                      // bind the hands to the live host
controls.addEventListener("kazoku-viewchange", (e) => { view.scene.pose(e.detail); view.invalidate(); });
```

自前の要素から`/renderer`をインポートするパッケージは、このパッケージを依存に、`three`をピア依存に挙げます（3Dなしでも動くなら、`peerDependenciesMeta`で省略可能にします）。デモだけで使うパッケージは、両方を開発依存にします。

## 何をしてくれるか

| | |
|---|---|
| 1つのレンダラー | `view.focus()`は、唯一のキャンバスをそのビューのホストに移してシーンを作り、持っていたビューは静止画に戻ります。ビューがライブになれば`true`、その間にほかのビューがフォーカスを取った場合や、WebGLが使えない場合は`false`で解決します。 |
| 共有アセット | シーンに必要なものはすべて`assets.acquire(key, make, dispose)`を通します。最初に求めた側のために1回だけ作られ、キーで共有され、数えられ、最後のビューが手放して`lingerMs`（1秒）後に破棄されます。`disposeDeep(model)`は、読み込んだモデルのジオメトリ、マテリアル、テクスチャを解放します。 |
| 静止画 | `view.showStill()`は、アイテムを同じレンダラーから1回だけ描き、PNGのBlobにして、ホスト内の`<img>`に表示します。同じ`key`のアイテムは画像を共有し、バイト予算（`stillBytes`、展開後32 MB）つきの、最近使われていないものから捨てる一覧に入ります。 |
| 必要なときだけの描画 | すべてのビューに、スケジューラーは1つです。静止しているページは、ブラウザーに何も求めません。アニメーションフレームも描画もありません。フレームの要求は常に1つで、1フレームには予算があります。1フレームの描画は最大2回で、10 msを超えたら新しい描画は始めません。フォーカスのビューが先です。 |
| 毎秒30フレームまで | ビューは、画面のリフレッシュレートによらず、1秒に`MAX_FPS`（30）回までしか描かれません。直前の描画から1フレーム分の間隔（1000/30 ms。ブラウザーのタイミングの誤差を見込んで2 ms短くしています）に満たないビューは、そのフレームでは描かれずに待ち、次のフレームが要求されます。60 Hzの画面は2フレームに1回で毎秒30回、120 Hzは4フレームに1回で毎秒30回、144 Hzは5フレームに1回で毎秒28.8回です。静止していたビューや、非表示のタブから戻ったビューは、次のフレームですぐに描かれます。`dt`は、そのビューが前回実際に描かれてからの経過時間のままなので、動きの速さは変わりません。 |
| 見えていないとき | ライブのビューのホストとタブの表示状態が見張られ、画面外や非表示のタブではフレームを要求しません。画面外のまま`releaseMs`（30秒）たつと、コンテキストそのものを手放し、ビューは静止画を保ち、ビューが見えるとコンテキストを作り直します。`blur()`のあと、ほかにフォーカスを持つビューがないまま`releaseMs`たったときも同じで、コンテキストを手放し、次の`focus()`で作り直します。 |
| ピクセルの予算 | 最大600万ピクセル、1辺4096、ピクセル比2。ピクセル比2の5K画面は約1.5で描かれ、CSSで拡大されます。2400万ピクセルでは描きません。3つとも、オプションです。 |
| コンテキストの喪失 | `webglcontextlost`は止められ、描画が止まり、静止画が表示され、`onContext("lost")`が呼ばれます。復元されると、ビューは再び描き、`onContext("restored")`が呼ばれます。ブラウザーがコンテキストを返さないとき（メモリが足りないiOS Safariで起きます）は、`restoreMs`（3秒）たつとレンダラーが自分で作り直し、そのあと`onContext("restored")`が呼ばれます。作れないときは、待つ時間を2倍にしながら3回まで試し、それでもだめなら`onContext("unavailable")`が呼ばれます。 |

## API

- `createSharedRenderer({ load, maxPixels, maxSide, maxRatio, stillSize, stillBytes, lingerMs, releaseMs, restoreMs, antialias, onContext, clock, document, assets, scheduler })`
- `renderer.view(host, item, { still })`はビューを返します：`focus()`、`blur()`（`blur({ freeze: true })`は、ビューが表示していたフレームをそのまま静止画として残します。同じタスクの中でもう一度描いてキャンバスから読み取るので、途中でほかの画像が表示されることはなく、シーンも作り直しません）、`invalidate()`、`showStill()`、`capture()`（見えているかどうかにかかわらず、その場で描いてPNGにします。ライブのビューは、画面外にあるためレンダラーが描画を止めていても、持っているキャンバスにもう一度描きます。ライブでないビューは、そのためだけに作ったシーンに描きます。WebGLが使えないときは`undefined`で解決します）、`dispose()`、`live`、`scene`、`host`、`item`。
- `renderer.focused`、`renderer.stats`（`contexts`、`draws`、`snapshots`、`live`、`lost`、`canvas`、`frames`、`assets`、`stills`）、`renderer.assets`、`renderer.stills`、`renderer.scheduler`、`renderer.dispose()`。
- アイテムは`{ key, build({ three, assets, width, height }) }`で、`{ scene, camera, update?, resize?, render?, dispose? }`を返します。`update(dt, now)`は動いているものがあれば真を返し、ビューは上限（毎秒30回まで）が許す次のフレームで再び描かれます。シーンに`render(gl)`があれば、レンダラーが行う1回の`gl.render(scene, camera)`の代わりに、その関数でビューを描きます。これは、パスに分けて描くシーン（天空、遠い天体、深度を消去してから近い天体）のためのものです。描画のたびと、そのビューの静止画を作るときに、`update`のあとで呼ばれ、`gl.autoClear`と`gl.clearDepth()`（どちらも`GLRenderer`では省略可能）を使い、`autoClear`は元に戻します。[共有シーン](scene.md)は、この方法でつくられています。

ホストには（CSSの）大きさが必要です。`position: static`の場合は`position: relative`にされます。キャンバスはそのパディングボックスを埋めます。見えているライブのビューを同時に複数持つことは、サポートしません。それがこの部品の趣旨です。必要なパッケージは、唯一のキャンバスに描き、各ホスト自身の2Dキャンバスにコピーします。

## 部品を単独で

スケジューラー、アセットのキャッシュ、静止画のキャッシュ、ピクセルの計算にはDOMがなく、時計も引数で受け取るので、単独で使え、テストできます。

```js
import { MAX_PIXELS, MAX_RATIO, MAX_SIDE, STILL_BYTES, createAssetCache, createScheduler, createStillCache, pixelRatioFor } from "@johnmorrisdotca/kazoku-ui/renderer";

console.log(MAX_PIXELS, MAX_SIDE, MAX_RATIO, STILL_BYTES);
console.log(pixelRatioFor(800, 600, 2), pixelRatioFor(2560, 1440, 2).toFixed(3), pixelRatioFor(2560, 1440, 3, { maxRatio: 1 }));

const made = [];
const cache = createAssetCache({ lingerMs: 0, timers: { set: (callback) => { callback(); return 0; }, clear() {} } });
const a = cache.acquire("geometry", () => (made.push("make"), { id: 1 }), () => made.push("dispose"));
const b = cache.acquire("geometry", () => (made.push("make"), { id: 2 }));
console.log(a === b, JSON.stringify(cache.stats()));
cache.release("geometry");
cache.release("geometry");
console.log(made.join(" "));

const stills = createStillCache({ maxBytes: 100 });
stills.set("a", { url: "a", width: 1, height: 1, bytes: 60 });
stills.set("b", { url: "b", width: 1, height: 1, bytes: 60 });
console.log(stills.keys().join(" "), stills.bytes, stills.size);

let queued;
const clock = { request: (callback) => ((queued = callback), 1), cancel() {}, now: () => 0 };
const scheduler = createScheduler({ clock });
const drawn = [];
const job = { draw: (now, dt) => { drawn.push(dt); return false; } };
scheduler.invalidate(job);
scheduler.invalidate(job);
console.log(scheduler.pending, scheduler.stats.requests);
queued(16);
console.log(scheduler.pending, JSON.stringify(scheduler.stats), drawn.length);
// 6000000 4096 2 33554432
// 2 1.275 1
// true {"entries":1,"refs":2,"hits":1,"misses":1,"disposed":0}
// make dispose
// b 60 1
// true 1
// false {"requests":1,"frames":1,"draws":1,"deferred":0} 1
```

- `pixelRatioFor(width, height, deviceRatio, limits?)`は、キャンバスを描くピクセル比です。端末のピクセル比を`MAX_RATIO`までに抑え、さらに、キャンバスが`MAX_PIXELS`と`MAX_SIDE`に収まるまで下げた値になります。
- `stillAskedFor(host)`は、ビューのホストが求める`data-still-size`です。ホスト自身の値、なければ最も近い祖先の値を探します。祖先をたどるときは、シャドウルートの外へも出て、そのシャドウルートを持つ要素まで上がります（カスタム要素は、シャドウルート内のステージではなく自分自身にこの属性を置きます）。どれにもなければ`null`です。
- `stillSideFor(asked, base, limits?)`は、静止画の長辺のピクセル数です。ホストの`data-still-size`が0より大きい数なら、その値（16以上で、上限は`MAX_STILL_SIDE`（2048）とレンダラーの`maxSide`）になり、そうでなければレンダラー自身の`stillSize`になります。大きく描く天体は大きな静止画を求め、小さなタイルは小さいままです。
- `stillKeyFor(key, side, base)`は、静止画を保存するキーです。レンダラー自身の大きさでは`key`、それ以外の大きさでは`key@side`になるので、同じものを2つの大きさで求めると2枚の絵になります。
- `MAX_FPS`（30）は、1つのジョブが1秒に描かれる最大回数です。ファミリー共通のルール（ライブ3Dは毎秒30フレームまで）なので、オプションではありません。
- `createScheduler({ clock, maxDraws, budgetMs })`は、`invalidate(job, priority?)`、`remove(job)`、`pause()`、`resume()`と、`stats`の数値を返します。`Job`は`{ draw(now, dt) }`で、真を返した`draw`は、毎秒30回までの上限が許す次のフレームで、また描かれます。`browserClock()`は本物の時計、`FrameClock`は代わりの形です。
- `createAssetCache({ lingerMs, timers })`は、`acquire(key, make, dispose?)`、`release(key)`、`scope()`（1つのビューが取るもの。`release()`1回で手放します）、`clear()`、`stats()`を返します。
- `createStillCache({ maxBytes, free, onEvict })`は、バイト予算のある画像の一覧です：`get`、`set`、`delete`、`clear`、`bytes`、`size`、`keys()`。
- `disposeDeep(root)`は、読み込んだモデルが持つものを解放します。ダックタイピングなので、threeのインポートは要りません。

## フリーズ検査

`@johnmorrisdotca/kazoku-ui/testing`は、3Dパッケージのエンドツーエンドテスト共通の検証を提供します。キットは特定のテストフレームワークに依存しません。PlaywrightのPageがそのまま使えます。

```js no-check
import { COUNT_SCRIPT, canvasSize, gpuObjects, readCounts, withinPixelBudget } from "@johnmorrisdotca/kazoku-ui/testing";

await page.addInitScript(COUNT_SCRIPT);           // before page.goto: counts contexts, GL objects, draws and animation frames
await page.goto(url);
const before = await readCounts(page);
// ... focus thirty views, fifty times ...
const after = await readCounts(page);
expect(after.contexts).toBe(1);                                  // one WebGL context
expect(gpuObjects(after)).toBe(gpuObjects(before));              // created minus deleted: flat over the run
expect(withinPixelBudget(await canvasSize(page))).toBe(true);    // at 5120x2880, ratio 2: within 6 MP and 4096 a side
// and at rest: wait, read again, and expect draws and rafRequests not to have moved.
```

上のブロックはテストの輪郭で、示すだけで実行しません。キットの純粋な部分は次のとおりです。

```js
import { GPU_KINDS, SOFTWARE_GL_ARGS, gpuObjects, withinPixelBudget } from "@johnmorrisdotca/kazoku-ui/testing";

console.log(GPU_KINDS.join(" "));
console.log(SOFTWARE_GL_ARGS.join(" "));
const zero = Object.fromEntries(GPU_KINDS.map((kind) => [kind, 0]));
console.log(gpuObjects({ contexts: 1, draws: 0, rafRequests: 0, rafCallbacks: 0, created: { ...zero, Buffer: 5, Texture: 2 }, deleted: { ...zero, Buffer: 4 } }));
console.log(withinPixelBudget({ pixels: 5_000_000, side: 4000, count: 1 }), withinPixelBudget({ pixels: 7_000_000, side: 4000, count: 1 }), withinPixelBudget({ pixels: 1_000_000, side: 5000, count: 1 }));
// Buffer Texture VertexArray Program Framebuffer Renderbuffer
// --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --disable-gpu-rasterization
// 3
// true false false
```

`COUNT_SCRIPT`はページにカウンターを入れ、`readCounts(page)`はそれを`GlCounts`として読み、`canvasSize(page)`はデバイスピクセルでの最大のキャンバス、`gpuObjects(counts)`はすべての種類での作成数から削除数を引いたものです。`SOFTWARE_GL_ARGS`は、ヘッドレスChromiumにWebGLをソフトウェア（SwiftShader上のANGLE）で描かせ、マシンのグラフィックスカードは決して使わせず、ページ自身の絵はCPUで描かせます。`drainGpu`と`untilStill`は次に示します。

### ソフトウェアで描き、GPUの積み残しを待つ

`SOFTWARE_GL_ARGS`には`--disable-gpu-rasterization`も入っています。これがないと、ChromiumはWebGLだけでなく、ページ自身の絵（SVG、文字、地図）もエミュレートされたGPU上でラスタライズします。世界地図のSVG1枚で、そのGPUが5〜10秒ふさがり、その間ページはフレームを描かず、クリックにも反応しませんでした。これがあると、そうした絵はCPUが描き、WebGLはこれまでどおりソフトウェアで描きます。WebGLの処理時間を計測するプロジェクトでは、このフラグで結果は変わりませんでした（リアルな地球のWebGLプロジェクトでも差は出ませんでした）。ただ、そうしたプロジェクトに追加する前に確認してください。

`drainGpu(page)`は、ページが要求した描画をGPUがすべて終えるまで待ち、かかった時間をミリ秒で返します。ソフトウェア描画（SwiftShader）は、ビューが求める毎秒30フレームよりずっと遅いので、数秒描くテストは、GPUがページより何十秒も遅れたまま終わります（chikyu-earthのCIでは、14秒のフレームレート測定のあと33秒遅れていました）。するとChromiumは、次のテストにその遅れを待たせ、その間は次のテスト自身の時計が進みます。**数秒間描くテストはどれも、最後に`drainGpu`を呼び**、そのテスト自身の描画にかかった時間をそのテストで負担させてください。シャドウルートの中も含め、ページ上のすべてのWebGLキャンバスから1ピクセルを読み、この同期読み取りは、その前のコマンドがすべて終わるまで待ちます。`gl.finish()`では待てません。Chromiumがこれをフラッシュに置き換えてしまうためです。各キャンバスにWebGLコンテキストを要求するため、WebGLコンテキストのないキャンバスには新しく作られてしまいます。キャンバスがWebGLのページで呼んでください。

`untilStill(page, read, { quietMs, timeoutMs })`は、`read`が返す値が`quietMs`（既定は1000）のあいだ変わらなくなるまで待ち、`timeoutMs`（既定は20000）たっても変わり続けるなら、例外を投げます。それこそが、これが見つけるべき不具合です。`read`は数または数のリストを返し、`drawCounts`はすぐ使えるもので、描画回数とアニメーションフレームの要求回数を返します。時計を止める、または回転を止めると、すでにキューに入ったフレームが1つ残り、そのフレームは正しく描かれます。ソフトウェア描画では、それが1秒以上あとに届くことがあります。「止めている間は何も描かれない」というテストは、最初の読み取りを`untilStill`のあとに行い、その最後のフレームではなく、静止状態を測ります。

```js no-check
import { COUNT_SCRIPT, drainGpu, drawCounts, readCounts, untilStill } from "@johnmorrisdotca/kazoku-ui/testing";

await page.addInitScript(COUNT_SCRIPT);
await page.goto(url);
await page.evaluate(() => view.pause());
await untilStill(page, drawCounts);                 // the last queued frame has landed
const held = await readCounts(page);
await page.waitForTimeout(1000);
expect((await readCounts(page)).draws).toBe(held.draws);   // nothing drawn while held
// ... and a test that drew for seconds ends with:
await drainGpu(page);                                // its backlog is its own, not the next test's
```

## 決まり：フリーズ検査のない3Dのリリースはしない

ライブの3D（WebGL）を持つすべてのパッケージとアプリは、次の2つを備え、それなしにはリリースしません。1つ目は、リリースに組み込む**フリーズテスト**（`test:freeze`スクリプト）です。ヘッドレスChromiumでページを動かし、次のどれかで失敗します。1度に複数のアニメーションフレームを要求する。何も動いていない、またはビューが見えないのに描画する。変更を重ねるうちにWebGLコンテキストやGPUオブジェクトが増える。600万ピクセルまたは1辺4096を超えるキャンバスがある。2つ目は、**テストをソフトウェアで描き、マシンのグラフィックスカードでは描かない**ことです。数秒間描くテストは、最後に`drainGpu`を呼びます。Playwrightの設定にあるChromiumプロジェクトはすべて、`launchOptions: { args: [...SOFTWARE_GL_ARGS] }`を使います。WebKitにはソフトウェアへの切り替えがないので、CI以外では、WebGLで描画するページをスキップします。開発マシンでヘッドレスブラウザを同時に動かすのは1つだけにします。[ブラウザロック](browser-lock.md)が、2つ目の実行を待たせます。WebGLを使わないパッケージ（CSS 3D変形とSVGはWebGLではありません）は、どちらも要りません。

## この部品にないもの

フォーカスの方針（どのビューをライブにするか）と、各アイテムのシーンと静止画の構図は、パッケージ側に残ります。モデルはパッケージの`build`が読み込み、`assets.acquire(key, () => loader.loadAsync(url), (p) => p.then(disposeDeep))`でキャッシュします。

## 概要

複数の 3D ビューがあるページでは、一つの WebGL コンテキストをフォーカス中のビューに渡します。ほかのビューには、同じレンダラーで一度だけ作った静止画を上限付きの一覧に保存します。共用のジオメトリ、マテリアル、テクスチャ、モデルは利用数を数え、最後のビューが手放したときに解放します。ページが静止中かビューが画面外のときは描画せず、アニメーションフレームは一度に一つだけ要求します。キャンバスは600万ピクセル、各辺4096ピクセルを超えません。コンテキスト喪失は一か所で処理します。**three.js はピア依存関係で、バンドルには含めません。** ページが `load: () => import("three")` を渡すと、最初のビューが動き始めたときにだけ読み込みます。使い方、API、フリーズテストは [docs/renderer.md](../../renderer.md)、デモは `renderer.html` にあります。

```ts no-check
import { createSharedRenderer } from "@johnmorrisdotca/kazoku-ui/renderer";
const renderer = createSharedRenderer({ load: () => import("three") });
const view = renderer.view(host, item);   // item: { key, build({ three, assets, width, height }) => { scene, camera } }
host.addEventListener("focus", () => view.focus());
```

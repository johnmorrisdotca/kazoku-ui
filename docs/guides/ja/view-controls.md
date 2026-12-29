---
title: 表示の操作
section: how-to
order: 2
description: view-controls要素のすべて。ユーザーが得られるもの、全属性、送られるイベント、キーとジェスチャー、アドレスの扱いを説明します。
---

[English](../view-controls.md)

`<kazoku-view-controls>`は、3Dやズームできるビューに、回転、傾き、ズーム、移動の操作を与えます。シーンそのものは描きません。ユーザーが選んだことをひとつのイベントで知らせ、ページ側が、キャンバス、WebGL、SVG、CSS 3Dのどれかにそれを反映します。

![デスクトップ幅のデモ。少し回して傾けたスペースシャトルの下にバーがある](../../images/hero-light.webp)

## ユーザーが得られるもの

- **2つのレベルで、バーを簡潔に保ちます。** 既定の`controls="basic"`では、スライダーが1つと、自動回転の軸（角度、傾き、ロール、すべて）が表示されます。スライダーは、選んだ軸の値を変えます（すべてのときは角度です）。そのあと、自動回転、ズームの縮小と拡大（**数値表示**つき。`2.4×`のように表示され、押すと全体表示に戻ります）、全体表示、小さな「詳細」ボタンが表示されます。「詳細」を押すと、速さのボタン（1周4分、2分、1分、30秒）、回る向き（左へ、右へ）、正面、移動パッドが加わり、その選択は記憶されます。
- 左ボタンのふつうのドラッグと1本指は、どの拡大率でもビューを回します（指では傾かないので、全体表示ではページのスクロールが使えます）。拡大率によってドラッグの働きが変わることはありません。ホイールでビューが動き、Shiftとホイールでは横へ動きます。2本指のスワイプでも動きます。Ctrl、Command、またはAltを押しながらのホイール、あるいはピンチで、ポインターを中心にズームします。CtrlまたはCommandを押しながらの左ドラッグ、マウスの中ボタンか右ボタンを押したままのドラッグ、またはSpaceを押しながらのドラッグでビューが動き、2本指をそろえて動かしても動きます。Spaceを押しているあいだポインターは手の形です。左ボタンのふつうのドラッグでは、ロールは変わりません。Shiftを押しながらのドラッグ、または2本指のひねりでロールします。全体表示で動かす余地がないときは、ホイールでページがスクロールします。ズームしているときはホイールでビューが動き、移動がその向きの端に達しているときにホイールを新たに回し始めると、またページがスクロールします。`free-pan`があると、上のどの操作も、縮小していてもどのズームでもビューを動かします。またビューはタッチをすべて受け取ります。
- **ピンチは常にビューのものです。** 操作を結びつけたビューの上では、トラックパッドのピンチ（CtrlまたはCommandを押しながらのホイール）は、ズームの上限と下限を含め、どのズームでも、ビューが受け取ります。そのため、ブラウザーがページ全体を拡大することはありません。Safari独自のピンチ（`gesturestart`、`gesturechange`、`gestureend`）も同じように受け取り、そのスケールに合わせてビューがズームします。ズームの上限や下限では、ふつうのホイールとAltを押しながらのホイールは、ページに渡ることがあります。
- **軸ごとの速さ。** まず軸を選び、「詳細」でその軸の速さを選びます。「すべて」では角度の速さが表示されます。ここで速さを変えると、3つの軸すべてに同じ倍率が設定されます。
- **既定では、ボタンに1周の時間が出ます。** ファミリー共通の[速さのボタン](speed-buttons.md)を使い、`speed`の0.125倍、0.25倍、0.5倍、1倍を選べます。ボタンには1周にかかる時間（4分、2分、1分、30秒）が出て、画面読み上げでは「30秒で1周します」のように読まれます。時間の速さのボタン（`1×`）と見分けやすくするためです。基本のレベルで回っている間は、小さなボタンが1つあり、押すたびに次の速さになります。角度の速さは`pace`属性に書き戻され、アドレスにも`?pace=0.5`のように残ります。もっと速く回したいときは、`paces`で速さを決められます（`paces="1 4 8"`）。0.5倍、1倍、2倍のボタンを使うには、`pace-labels="multipliers"`を付けます。
- **どの操作も、回転を止めたり、リセットしたりしません。** ズーム、傾き、移動、全体表示、正面のどれでも、自動回転は続きます（正面は角度を0にするだけで、回転はそこから続きます）。スライダーを操作している間や、ビューをドラッグしている間は、回転がいったん止まり、手を離すとその位置から続きます。回転を一時停止するのは、自動回転のボタンだけです。
- **回り方を選ぶボタンを押すと、回転も始まります。** 止まっているときに、ユーザーが軸（角度、傾き、ロール、すべて）、向き（左へ、右へ）、回転の速さのボタンを押すと、「自動回転」ボタンと同じように回り始めます。動きの軽減を求めるユーザーが押した場合も同じです。回っている間は、回り方が変わるだけです。ページが設定した値、アドレスから読んだ値、`set()`で渡した値では、回転は始まりません。
- ビュー上のキー：矢印キーで回転と傾き、Shiftと左右の矢印でロール、`+`と`-`でズーム、`0`かHomeで正面と全体表示です。
- 英語、日本語、フランス語のラベル、ライトとダーク、44 pxのタッチターゲット（マウスでは36 px）、スマートフォンでは小さなバー、動きの軽減を求めるユーザーには自動回転なし。
- ズームしたり動かしたりすると、**中央**ボタン（`中央`）が現れ、押すとオブジェクトが全体表示と既定の角度で真ん中に戻ります。戻る動きは0.25秒で、動きの軽減を求めるユーザーにはすぐに戻ります。ビューに手を触れると、動きはその場で止まります。コードからは`element.centre()`で同じことができます。最後に、`reason`が`centre`の変化イベントが送られます。オブジェクトを見失わないよう、移動には限りがあります。`object-size`がなければ絵がビューを覆ったままになり、あればオブジェクトの4分の1がビューに残ります。
- ズームの数値表示はビューの`zoom`（1×が全体表示）で、バーにあるズームの数値はこれだけです。ズームの変わり方によらず、いつも今の値を表示します。画面読み上げには、ズームが止まって少したってから「ズーム倍率 2.4×」のように伝え、ピンチの途中では伝えません。1回のホイール操作でズームしている間は、途中でズームの上限や下限に達しても、その操作の最後までビューが受け取るので、ページが急に動くことはありません。その限界でホイールを新たに回し始めると、ページがスクロールします。

## 使い方

```html
<div id="scene" tabindex="0" style="height: 260px">Your scene</div>
<kazoku-view-controls for="scene" address controls="basic"></kazoku-view-controls>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  const bar = document.querySelector("kazoku-view-controls");
  bar.addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY, final } = event.detail;
    scene.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
    if (final) scene.dataset.settled = "yes";
  });
</script>
```

要素は、ビューの上か、すぐそばに置いて、ビューといっしょに画面に出るようにします。`for`は、操作（ポインター、ピンチ、ホイール、キー）を結びつける要素を指します。キーを使うには、その要素に`tabindex`を付けてください。`element.view = someElement`で指定することもできます。

## イベント

`kazoku-viewchange`は要素から送られ、バブリングして、シャドウルートも越えます。`event.detail`は、コントローラーの`onChange`が受け取るものと同じオブジェクトです。

| フィールド | 意味 |
|---|---|
| `yaw` | 度。-180から180。垂直軸のまわりの回転。右にドラッグすると大きくなります。 |
| `tilt` | 度。`tilt-max`（30）の正負に制限。大きいほど上側が奥へ傾きます（上にドラッグ）。制限の内側では自動回転が振り子のように往復し、90以上では回転し続け、`orientation`は連続したままです。 |
| `roll` | 前方向の軸の周りの度。`roll-max`（180）の正負に制限。 |
| `orientation` | 姿勢を表す四元数 `{ x, y, z, w }`。直角を超えて転がるときはこちらを描くと、上方向が反転しません。 |
| `zoom` | 0.1から50（`zoom-min`、`zoom-max`）。1が全体表示。シーンは`zoom * fitScale`で描きます。 |
| `panX`、`panY` | 絵を、ビューの中心から動かしたCSSピクセル。等倍以下では0です（`free-pan`があるときを除きます）。 |
| `turning` | 自動回転が動いている間は真。 |
| `final` | ドラッグ、ピンチ、スライダー、自動回転の途中の段階では偽、確定したときは真。重い描画は`final`のときに、軽い変形はイベントのたびに行います。 |
| `reason` | 変化の原因：`init`、`auto`、`drag`、`pinch`、`wheel`、`key`、`slider`、`zoom`、`pan`、`front`、`fit`、`centre`、`fit-scale`、`play`、`pause`、`set`。 |

`init`イベントは、要素が接続された少しあとに1回だけ送られ、開始時のビュー（属性とアドレスから決まったもの）を伝えます。`element.state`は、いつでも現在のビューです。定数`TAG`と`EVENT`が、タグとイベントの名前です。

## 属性

| 属性 | 働き |
|---|---|
| `for` | 操作を結びつけるビューのid。`element.view = someElement`でも指定できます。 |
| `lang` | `en`、`ja`、`fr`のいずれか。なければ、いちばん近い上位の`lang`、それもなければ英語。 |
| `yaw`、`tilt` | 開始時の角度と傾き。 |
| `zoom` | 開始時のズーム。`fit`（既定）か、1がシーンの自然な大きさになる倍率。その数を`fit-scale`で割った値で開きます。 |
| `fit-scale` | 全体表示のとき（イベントの`zoom`が1のとき）にページがシーンを描く倍率。既定は1。シーンを測ったあとで`element.setFitScale(n)`を呼んでも指定できます。 |
| `ignore` | ビューの中で、押してもドラッグにせず、クリックをそのまま通す対象のCSSセレクター。既定は`button, a, input, select, textarea, label, [data-kazoku-ignore]`。 |
| `anchor` | `x,y`：`+`、`-`のボタン、キーがズームの中心にする点。全体表示のときのビューの中心からのCSSピクセルで指定します。 |
| `key-tilt` | `drag`（既定：上矢印は、上へのドラッグと同じ向きにビューを傾けます）か`wheel`（上矢印は、それと逆の向きにビューを傾けます。0.13.0より前にホイールを上に回したときの傾きと同じ向きです。現在、ホイールはビューを動かします）。 |
| `stop-turn` | 押す、ホイール、キーのどれかで自動回転を止めます。既定ではオフで、ボタンとスライダーは回転を止めません。 |
| `upright` | 自動回転のあいだ、ビューの上下を保ちます。太陽系のようなビュー向けです。角度と傾きは、一度に1つの軸だけで回ります。傾きは、極まで10度以上の余裕を残して折り返し（最大80度）、「すべて」は角度だけを回します。ロールが変わるのは、ユーザーが「ロール」を選んだときだけです。既定ではオフです。オフのときに`tilt-max`が90以上だと、傾きは極を越えて回り続け、「すべて」は上下がひっくり返りながら回ります。`createViewController`や`carryControls`に`upright: true`を渡して指定することもできます。 |
| `double-press` | ダブルクリックかダブルタップで、その点を中心に2倍へズームし、もう一度すると1倍に戻します。`off`でこれを止めます。ズームの前に、ビューが`kazoku-doublepress`（`DOUBLE_PRESS_EVENT`）を送ります。このイベントはキャンセルできます。`detail`は`{ x, y, zoom, next }`で、ダブルクリックした点、今のズーム、標準の動作が使うズームです。`preventDefault`でその標準の動作を省けるので、ページ独自のズーム段階を使えます。`off`以外ならオンです（既定はオン）。コントローラーの`doublePress`も同じ切り替えです。 |
| `immersive` | 画面いっぱいに表示するビュー向けです。ふつうのホイールは、ポインターを中心にズームします。指のドラッグは、ページをスクロールする代わりに、ビューを回して傾けます。Ctrl、Command、Alt、Shiftのどれかを押しながらのホイールは、変わりません。この属性を付けるか、`carryControls`に`immersive: true`を渡すか、コントローラーの`immersive`を設定します。`checkGestures(page, view, { immersive: true })`は、ふつうのホイールをズームとして確かめ、Shiftを押しながらのホイールは移動として確かめます。そのため、テストで`wheel-pan`を`lacks`に挙げて申告する必要はありません。 |
| `zooming` | ユーザーがズームできる方法を決めます。`always`（既定）は、Ctrl、Command、またはAltを押しながらのホイール、ピンチ、ダブルクリックかダブルタップ、ボタン、キーでズームできます。`focus`は、ビューを押すかTabキーでフォーカスするまで、ホイールをページに任せます（ページがスクロールします）。フォーカスしたあとは`always`と同じです。`buttons`は、ホイールとピンチをページに任せ、ボタン、スライダー、キーだけでズームできます。`none`は、操作でのズームをすべて止めます（ホイール、ピンチ、ダブルクリックとダブルタップ、`+`キーと`-`キーが効かず、ズームのボタン、スライダー、数値表示も表示されません）。回転、移動、全体表示は変わりません。ページが`set({ zoom })`で行うズームは、引き続き効きます。`carryControls`では、同じ属性か`zooming`オプションで指定します。コントローラーの`zooming`も同じ設定です。4つの語を読み取る`parseZooming`と、一覧の`ZOOMINGS`は`view-controls`から使えます。 |
| `tilt-step` | ドラッグの傾きを、この度数の倍数に丸めます。既定は0で、丸めません。 |
| `object-size` | `w,h`：ビューより小さいとき、全体表示でのオブジェクトの大きさ（CSSピクセル）。移動しても、オブジェクトの少なくとも4分の1は見えたままです。 |
| `free-pan` | どのズームでも、縮小していても、ビューの大きさのこの割合まで上下左右に動かせます（値なしは0.5：中心がビューの端まで動けます）。ズームが1よりずっと小さい3Dの空間向けです。ふつうは、そのズームではビューが動きません。値は0より大きく4までで、値なしやそれ以外は0.5になります。ビューはタッチをすべて受け取ります。中ボタンでのドラッグ、CtrlかCommandを押してのドラッグ、Spaceを押してのドラッグ、ホイールでどのズームでも動かせ、移動パッドも表示されます。`element.freePan`（コントローラーの`freePan`）でも指定できます。 |
| `grab-radius` | 地球儀など回せるものを正確につかむための設定。全体表示での画面上の半径（CSSピクセル）か`fit`。ドラッグすると、触れた点がポインターの下に保たれます。 |
| `autoplay` | 最初から自動で回します。動きの軽減を求めるユーザーには回しません。 |
| `autoplay-for` | 回転が、この秒数だけ回ったあと自分で止まります。`autoplay`で始まる回転にも、「自動回転」ボタンや`play()`で始まる回転にも、軸、向き、速さのボタンを押して始まる回転にも効きます。`play(seconds)`は、その回だけの秒数を決められます。 |
| `speed` | `pace`が1のときの、1秒あたりの度数。書かなければ12で、30秒で1周します（0.33より前は30）。負の数なら、最初は左へ回ります。 |
| `direction` | 角度の自動回転の向き：`left`（左へ）か`right`（右へ）。「左へ」「右へ」は、今選んでいる軸の向きを変えます（「すべて」のときは3軸とも）。アドレスの`direction`に残ります。書かなければ、`speed`の正負で決まります。ユーザーの選択は、ボタンで選んだものも、開いたアドレスから読んだものも、ここに書き戻されます。 |
| `axis` | 自動回転が回す軸：`angle`（既定）、`tilt`、`roll`、`all`。`all`は3つの速さが少しずつずれて、同じ動きを繰り返さない回転です。4つのボタンは常にバーに表示されます。アドレスの`axis`に残ります（最初の軸は残しません）。ユーザーの選択は、ボタンで選んだものも、開いたアドレスから読んだものも、ここに書き戻されます。 |
| `tilt-direction`, `roll-direction` | その軸の向き。最初の向きと違うとき、アドレスの`tiltDirection`と`rollDirection`に残ります。ユーザーの選択は、ボタンで選んだものも、開いたアドレスから読んだものも、ここに書き戻されます。 |
| `pace` | 角度の自動回転の速さです。`speed`に対する倍率で、既定は1です。選んだ速さはこの属性とアドレスの`pace`に残ります。 |
| `tilt-pace`, `roll-pace` | 傾きとロールの速さです。指定がなければ最初は`pace`と同じです。ページで属性を指定していない場合、その軸の速さが角度と同じになると、操作部はその属性を削除します。ページの設定と違う速さは、アドレスの`tiltPace`と`rollPace`に残ります。 |
| `paces` | ボタンで選べる速さです。既定は`0.125 0.25 0.5 1`で、数字は自由に決められます（`paces="1 4 8"`）。既定では各ボタンに1周の時間が表示されます。 |
| `pace-labels="multipliers"` | 「詳細」に0.5倍、1倍、2倍のボタンが出ます。`paces`で倍率を指定できます。 |
| `controls` | `basic`（既定）か`advanced`。ユーザーが「詳細」で選んだ内容は`localStorage`に記憶され、優先されます。属性を後から変えると、すぐにそのレベルになります。ホスト要素には、今のレベルが`data-level`属性で付きます。 |
| `layout` | `classic`（既定）、`horizontal`、`vertical`、`compact`：[レイアウトとズームスライダー](layouts-and-zoom.md)を参照。 |
| `storage` | レベルを記憶する`localStorage`のキー（`kazoku-view-controls`）。 |
| `flat` | ビューは回りません。角度、傾き、自動回転、正面はなく、ドラッグは移動になります。 |
| `tilt-max`、`roll-max`、`zoom-min`、`zoom-max` | 上限と下限（30、180、0.1、50）。傾きの自動回転は90未満で振り子、90以上で回転し続けます。 |
| `sway` | `off`（既定）、`gentle`、`more`。ビューがすでに動いているあいだ（自動回転か、中央へ戻る動き）に、絵の角度、傾き、ロール、位置が少し漂います。長さの違うゆっくりした波をいくつか重ねるので、同じ動きの繰り返しには見えません。この漂いは、バーが示す角度ではありません。アドレスにも書かれません。ドラッグしたり、ピンチしたり、スライダーを操作したりしているあいだは、漂いが徐々に消え、そのあと徐々に戻ります。動きの軽減を求めるユーザーには、この漂いはありません。`onChange`と`kazoku-viewchange`が渡す状態は、漂いを含んだ描くための絵です。角度そのものは`controller.state`なので、フレームごとの変化を足し合わせるページはそちらを読んでください。動きの最後のフレームは漂いなしで描くので、絵はユーザーが選んだ角度に落ち着きます（`more`では最大1度ほどの段差になります）。止まっているビューはフレームを要求しません。 |
| `address` | 選んだ内容をページのアドレスに残します（`?yaw=40&tilt=10&zoom=2&pace=0.5&direction=left`）。 |
| `address-keys` | 別のキー名：`yaw:a,zoom:z`。 |
| `theme` | `light`か`dark`。なければページの配色。 |
| `overlay` | 位置を指定した親の下部に重ねます。 |

メソッドは、`play()`、`pause()`、`front()`、`fit()`、`centre()`、`set({ yaw, tilt, zoom, panX, panY })`、`setFitScale(n)`、そして裏にある[コントローラー](view-controller.md)の`controller`です。`element.words = { front: "Home" }`でラベルを置き換えられます。色はカスタムプロパティ`--kazoku-ink`、`--kazoku-surface`、`--kazoku-line`、`--kazoku-accent`で、パーツは`bar`、`field`、`slider`、`button`、そしてズームスライダー用の`zoom-slider`（そのフィールドと入力欄に付きます）です。

## アドレス

残るのは、ユーザーが選んだものだけです。角度、傾き、ロール、回る軸、傾きとロールの向き、ズーム、各軸の速さ（`pace`、`tiltPace`、`rollPace`。ページ自身の最初の速さはアドレスに残りません。最初の速さはふつう1ですが、ページの`pace`属性で別の値にしているときは、その値です。その場合、ユーザーが1を選ぶと`pace=1`が残ります）、自動回転の向き（`direction=left`か`direction=right`。ページ自身の最初の向きはアドレスに残りません。ページ自身の`speed`パラメーターには触れません）。移動はその画面のピクセルで、回転はその瞬間のものなので、どちらも残りません。開始時の値は、アドレスに残りません。

```js
import { DEFAULT_KEYS, formatAddress, parseAddress, parseKeys } from "@johnmorrisdotca/kazoku-ui/view-controls";

const choices = { yaw: 40, tilt: 10, zoom: 2 };
console.log(formatAddress("?x=1", choices));
console.log(JSON.stringify(parseAddress("?yaw=40&tilt=x&zoom=2")));
console.log(JSON.stringify(DEFAULT_KEYS));
console.log(JSON.stringify(parseKeys("yaw:a,zoom:z")));
// ?x=1&yaw=40&tilt=10&zoom=2
// {"yaw":40,"zoom":2}
// {"yaw":"yaw","tilt":"tilt","zoom":"zoom","speed":"pace","direction":"direction","roll":"roll","axis":"axis","tiltDirection":"tiltDirection","rollDirection":"rollDirection","tiltPace":"tiltPace","rollPace":"rollPace"}
// {"yaw":"a","tilt":"tilt","zoom":"z","speed":"pace","direction":"direction","roll":"roll","axis":"axis","tiltDirection":"tiltDirection","rollDirection":"rollDirection","tiltPace":"tiltPace","rollPace":"rollPace"}
```

## シーンの自然な大きさで開く

ズーム1は、ページ上でそれがどんな大きさでも、全体表示です。シーンを`fitScale`で描いていて（ビューに収まるときの自然な大きさの0.4倍など）、自然な大きさで開きたいページは、`zoom="1"`にして、要素に倍率を教えます。

```js no-run
const controls = document.querySelector("kazoku-view-controls");
controls.setAttribute("zoom", "1"); // natural size
controls.setFitScale(0.4); // the scale the scene is drawn at when it fits
// the event's zoom is now 2.5; draw at event.detail.zoom * controls.fitScale
```

## 姿勢の計算

要素の回転は、DOMを使わない普通の関数として`view-controls`にあります。同じ数字が必要なページやテストで使えます。

| エクスポート | 返すもの |
| --- | --- |
| `quatIdentity()` | 何も回していない姿勢、`{ x: 0, y: 0, z: 0, w: 1 }`。 |
| `quatFromEuler(yaw, tilt, roll)` | 度で指定した姿勢。Y軸でyaw、次にX軸でtilt、最後にZ軸でroll。 |
| `eulerFromQuat(q)` | 姿勢をスライダーに出すときのyaw、tilt、roll。tiltは直角の内側に収まります。 |
| `spinLocal(q, yaw, tilt, roll)` | `q`を自分の軸のまわりにその度数だけ回したもの。小さい動きなら極を通っても飛びません。 |
| `upVector(q)` | `q`のあとのビューの上向きの軸。 |
| `pendulumTilt(phase, amplitude)` | 自動回転で`amplitude`度の中を行き来するtilt。範囲のあるtiltがひっくり返りません。 |
| `tumbleRates(seconds, speed, signs, speeds?)` | 全軸の回転（`axis="all"`）での各軸の1秒あたりの度数。`speeds.tiltSpeed`と`speeds.rollSpeed`で速さを別々に指定できます。軸ごとに別の波でゆれるので、同じ動きをくり返しません。 |
| `rateSign(value)` | -1か1。速さの向き（0は1とみなします）。 |
| `parseAxis(text)` | 属性から`angle`、`tilt`、`roll`、`all`のどれか。それ以外は`undefined`。 |

## タグは空いているときだけ定義する理由

`customElements.define`は、名前がすでに使われていると例外を投げます。ページに非がなくても起こります。このパッケージのコピーが2つある場合、スクリプトが2回読み込まれた場合、ページが自前の要素のために先にタグを登録していた場合などです。そこで`defineViewControls`（`define`のインポートが実行するもの）は、先に`customElements.get`を呼び、最初に登録されたものが優先されます。自分で登録したいときのために、クラス`ViewControlsElement`は`view-controls/element`にあります。

## 操作と、すべてのパッケージが行う確認

ファミリーのどのビューも、同じ操作に同じように応えます。ページごとに覚え直す必要はありません。

| 操作 | 動作 |
|---|---|
| ドラッグ | 回転（ヨー）。マウスなら傾きも。どの拡大率でも同じです。回転できない平らなビューでは、代わりに動きます |
| Shiftを押しながらのドラッグ、または2本指のひねり | ロール |
| CtrlまたはCommandを押しながらの左ドラッグ、Spaceを押しながらのドラッグ、中ボタンか右ボタンのドラッグ、2本指をそろえて動かす | ズーム中のビューを動かす（移動）。`free-pan`があれば、どのズームでも |
| ホイール、Shiftとホイール、2本指のスワイプ | ズーム中のビューを動かす（全体表示ではページがスクロールします） |
| Ctrl、Command、またはAltを押しながらのホイール、トラックパッドのピンチ、2本指を広げる・狭める | ポインターを中心にズーム |
| 矢印、`+`、`-` | 回転と傾き、ズーム |
| ズーム中のダブルクリック、Home、`0` | 全体表示（Homeと`0`は正面にも戻します） |

操作はすべてコントローラーが行います。`<kazoku-view-controls>`をつなぐページ（または`carryControls`を呼ぶページ）は、すべての行がそのまま使えます。変更イベントの`panX`、`panY`、`zoom`、`yaw`、`tilt`、`roll`を描くだけです。`panX`と`panY`はビューの中心からのCSSピクセルで、絵はその分だけ動かします。Macでは、Ctrlを押しながらのクリックでブラウザーのメニューが開きます。コントローラーは、CtrlまたはCommandを押しながらのドラッグや右ボタンのドラッグでビューを動かしているあいだだけメニューを止め、それ以外では何もしません。

`@johnmorrisdotca/kazoku-ui/testing`の`checkGestures`で、ページがそのとおり動くことを確かめます。Playwrightの`page`と、操作をつないだビューのセレクターを渡すと、実際のマウスとキーボード（2本指はポインターイベント）で各操作を行い、操作部自身の変更イベントからビューを読み取って、表のとおり変わったかを調べます。移動では、ビューを撮影して、操作部が示すピクセル数だけ絵が動いたかも調べるので、移動を無視するページは失敗します。キーの行には、ビューに`tabindex`が必要です。失敗した操作は、すべて1つのエラーに名前が出ます。自分の操作を`carryControls`で持つビューで、ページに`<kazoku-view-controls>`がない場合も確かめられます。その要素は、バーと同じ`kazoku-viewchange`イベントを送り（バブリングせず、バーが結ばれているあいだは送りません）、チェックが読むための`controller`、`state`、`pause`を持ちます（要素に同名のプロパティがあれば、上書きしません）。バーのないページでは、`checkGestures`は要素自身を読みます。`controls`オプションに要素のセレクターを渡すこともできます。

ページに`<kazoku-view-controls>`も`carryControls`もなく、ビューが自分でコントローラー（`createViewController(...).bind(view)`）を作って結ぶ場合、要素にはイベントも`controller`も`state`もないため、チェックが読めるものがありません。その場合は`controller`オプションに、ページのコントローラーを`window`からのパスで渡します（`"earth.controller"`のような、コントローラー自身のパスか、コントローラーを`controller`として持つオブジェクトのパス）。チェックは操作のたびに`controller.state`を読み、`controller.set`でビューを設定するので、ページが`kazoku-viewchange`イベントを送る必要はありません。イベントがないため変更の理由は確かめませんが、絵の確認を含むほかの確認は、バーのあるページと同じです。ページはコントローラーをクロージャーの中にしまっていて外から届かないことが多いので、テストのために`window`のプロパティとして公開してください（デモの`own-controller.html`は`window.ownView`に置いています）。このオプションは明示的に指定するもので、推測はしません。バーも`controls`も`controller`もない場合は、これまでどおりビュー自身の要素を読み、そこにコントローラーがなければ、何を渡すべきかを知らせます。バーのあるページは変わりません。

全体表示がズーム1ではないビュー（たとえば`zoom-max`が0.8で、既定の開始ズームである1が上限を超えてしまうビュー）では、`startZoom`で全体表示のズームをチェックに伝えます。`checkGestures(page, "#earth", { controller: "views.earth", startZoom: 0.4 })`のように渡します。チェックがビューを設定するズームも、期待するズームの変化も、すべて`startZoom`の倍数です。そのため、ズームの範囲は、上限を`startZoom`の2.2倍以上にします。移動は、`zoom`で指定しないかぎり、`startZoom`の3倍のズームで行います。

平らな地図のように、回転やロールがないビューは、その理由を書いて申告します。黙って飛ばすことはできません。`GESTURES`は名前の一覧、`GESTURE_NAMES`はその順番、`bestShift`は絵の確認で使う探索です。

```js no-run
import { checkGestures } from "@johnmorrisdotca/kazoku-ui/testing";

await checkGestures(page, "#view");
await checkGestures(page, "#earth", { controller: "views.earth" }); // 自前のコントローラーを持つビュー（バーなし）
await checkGestures(page, "#map", { lacks: { turn: "a flat map", roll: "a flat map", "key-turn": "a flat map" } });
```

## 関連

要素なしでビューを動かす方法：[ビューのコントローラーと計算](view-controller.md)。ポインターの下の面がポインターに付いてくるという決まりは、リポジトリの[ドラッグの決まり](../../drag-rule.md)にあります（英語）。

## 概要

`<kazoku-view-controls>` で、ページが描くビューの回転、傾き、ズーム、移動を操作できます。要素はビューの状態を知らせ、描画はページが行います。全属性、イベント、アドレス、ジェスチャーのチェックは上の各節で説明しています。

- **バーをシンプルに保つ2段階の表示です。** 既定の `controls="basic"` では角度スライダー、自動回転、縮小と拡大、**ズーム倍率**（`2.4×` など。タップで全体表示）、全体表示、「詳細」が出ます。「詳細」または `controls="advanced"` では、回転速度、左・右・正面、拡大時の移動パッドが加わります。「詳細」での選択が保存され、属性より優先されます。
- **自動回転**には通常、一周する時間（4分〜30秒）が表示されます。ユーザーが選んだ各軸の速さと向きは、属性とアドレスに残ります。ほかの操作で回転が止まったりリセットされたりすることはなく、自動回転ボタンだけが一時停止します。止まっているビューは、ユーザーが軸、向き、速さのボタンを押しても回り始めます。ビューが画面外にある間やタブが非表示の間は描画しません。
- **ホイールでビューを移動**できるのは拡大時です。全体表示ではページがスクロールします。

  | ジェスチャー | 操作方法 |
  |---|---|
  | 回転 | ドラッグします。 |
  | 傾き | 上下にドラッグします。 |
  | ロール | Shift を押しながらドラッグするか、2本指でひねります。 |
  | 移動 | ホイール、Shift とホイール、Ctrl または Command とドラッグ、Space とドラッグ、中ボタンまたは右ボタンとドラッグ、あるいは2本指で一緒にドラッグします。 |
  | ズーム | Ctrl、Command、Alt のいずれかとホイールを使うか、ピンチします。 |
  | キー | 矢印キーで回転と傾き、`+` と `-` でズームを操作します。 |
  | 全体表示 | 拡大中にダブルクリックするか、Home または 0 を押します。 |

  操作を組み込むページは、表のすべての操作に同じように応えます。パッケージでは `@johnmorrisdotca/kazoku-ui/testing` の `await checkGestures(page, "#view")` でチェックします。

- **4種類のレイアウト**（`layout`: classic、horizontal、vertical、compact）と目盛り付きの**ズームスライダー**があります。[レイアウトとズームスライダー](layouts-and-zoom.md)と[レイアウトのデモ](https://johnmorrisdotca.github.io/kazoku-ui/layouts.html)をご覧ください。
- 英語、日本語、フランス語のラベル、ライトとダーク、44 px のタッチ領域（マウスでは36 px）、スマートフォン用の短いバーに対応します。動きを減らす設定では自動回転を始めません。

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/layouts-dark.webp">
<img alt="4 つのレイアウトを並べた画像です。横型、縦型、小型、従来型の操作バーと、それぞれのコードを示しています。" src="https://raw.githubusercontent.com/johnmorrisdotca/kazoku-ui/main/docs/images/layouts-light.webp" width="720">
</picture>

### HTML だけで使う

```html
<div id="scene" tabindex="0" style="height: 320px">...your scene...</div>
<kazoku-view-controls for="scene" address></kazoku-view-controls>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/view-controls/define";

  const scene = document.getElementById("scene");
  document.querySelector("kazoku-view-controls").addEventListener("kazoku-viewchange", (event) => {
    const { yaw, tilt, zoom, panX, panY } = event.detail;
    scene.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom}) rotateX(${tilt}deg) rotateY(${yaw}deg)`;
  });
</script>
```

要素はビューの上か横に置きます。`for` はポインター、ピンチ、ホイール、キーで操作する要素を指定します。キー操作用に `tabindex` を付け、ビューに合わせてサイズを設定します。`overlay` を使うと、位置を指定した親要素の下端にバーが重なります。

ガイドには、[フレームワークでの使い方](frameworks-and-csp.md)（ref とリスナー一つ）、[要素なしの使い方](view-controller.md)（`createViewController` でマークアップなしの操作、ビュー内のボタン、任意の点を基準にしたズーム、中央、キーとホイール）、[要素自体に操作を持たせる方法](element-controls.md)（`carryControls`）、[ドラッグのルールとつかんだ点の追従](../../drag-rule.md)もあります。

## イベント API の概要

要素は `kazoku-viewchange` を送ります。イベントはバブリングしてシャドウルートも越えます。`event.detail` と `onChange` の第1引数の内容は次のとおりです。

| フィールド | 意味 |
|---|---|
| `yaw` | 垂直軸まわりの回転を表す -180〜180 度です。右にドラッグすると増えます。 |
| `tilt` | 傾きは度で表し、±`tilt-max`（30）に収まります。上にドラッグして値を増やすと、上端が奥に傾きます。 |
| `zoom` | 0.1〜50（`zoom-min`、`zoom-max`）で、1 が全体表示です。描画には `zoom * fitScale` を使います。 |
| `panX`, `panY` | 拡大した画像がビューの中央からずれる距離を CSS ピクセルで表します。1倍では 0 です。 |
| `turning` | 自動回転中は true です。 |
| `final` | ドラッグ、ピンチ、スライダー、自動回転の途中では false、操作が落ち着くと true です。負荷の高い描画は `final` で、軽い変形はイベントごとに行います。 |
| `reason` | 変更の理由です。値は `init`、`auto`、`drag`、`pinch`、`wheel`、`key`、`slider`、`zoom`、`pan`、`front`、`fit`、`centre`、`fit-scale`、`play`、`pause`、`set` のいずれかです。 |

要素が接続された直後に、属性とアドレスから得た開始時のビューを含む `init` イベントを一度送ります。`element.state` で現在のビューをいつでも取得できます。

### 主な属性

表は主な属性です。上の全属性の表では `ignore`、`anchor`、`key-tilt`、`stop-turn`、`tilt-step`、`object-size`、`grab-radius`、`autoplay-for`、`storage` などの全属性、メソッド、色、パーツを説明しています。

| 属性 |  |
|---|---|
| `for` | 操作対象のビューの ID です。`element.view = someElement` でも指定できます。 |
| `lang` | `en`、`ja`、`fr` のいずれかです。未指定なら最も近い祖先の `lang` を使い、それもなければ英語です。 |
| `yaw`, `tilt`, `zoom` | 開始時の角度、傾き、ズームです。ズームは既定の `fit`、または `fit-scale` とともに、1 をシーン本来の大きさとする数値で指定します。 |
| `speed` | ペースが 1 のときの1秒あたりの角度です（12 度）。負の値では左回りで始まります。 |
| `direction`, `pace` | 角度の自動回転の向き（`left` または `right`）と `speed` に対する倍率（1）です。ボタンでの選択やページを開いたときのアドレスの指定をここに書き込み、アドレスにも残します。ページ自体の初期設定としては扱いません。 |
| `tilt-pace`, `roll-pace` | 傾きとロールの速さです。 |
| `paces` | ボタンに割り当てる速さです。既定は `0.125 0.25 0.5 1` です。 |
| `pace-labels="multipliers"` | 「詳細」に0.5倍、1倍、2倍のボタンが出ます。`paces`で倍率を指定できます。 |
| `controls`, `layout` | `basic` または `advanced`、`classic`、`horizontal`、`vertical`、`compact` のいずれかです。 |
| `autoplay` | 動きを減らす設定でなければ、最初から自動的に回転します。 |
| `flat` | ビューは回転せず、ドラッグで移動します。 |
| `tilt-max`, `zoom-min`, `zoom-max` | 傾きとズームの上限・下限です（30、0.1、50）。 |
| `address`, `address-keys` | ユーザーの選択をページのアドレスに残します（`?yaw=40&zoom=2&pace=0.5&direction=left`）。別のキー（`yaw:a,zoom:z`）も指定できます。保存するのはユーザーが選んだ値だけです。 |
| `theme`, `overlay` | `light` または `dark` を指定し、位置を指定した親要素の下端に重ねて表示できます。 |

`define` が登録するのはタグが空いているときだけなので、同じページにパッケージが二つあっても例外は出ません。理由は上で説明しています。

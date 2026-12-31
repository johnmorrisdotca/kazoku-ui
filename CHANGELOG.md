# Changelog

## [Unreleased]

### Added

- **Tested examples for the guides.** `pnpm test:usage` runs the examples in `examples/` with the package as npm packs it. / **ガイド用に、テスト済みの使用例を追加しました。** `pnpm test:usage`は、npmでパックした状態のパッケージを使って、`examples/`の使用例を実行します。

## [2.9.0] - 2026-12-31

### Added

- **Four packages in the family list.** Fune Ships, Hito People, Ikimono Animals and Tsumiki Bricks are in the Drawings group. The last three are marked as not on npm yet. / **ファミリーの一覧に4つのパッケージを加えました。** Fune Ships、Hito People、Ikimono Animals、Tsumiki Bricks を「図とイラスト」に追加しました。Fune Ships 以外の3つは、npm ではまだ公開していないと表示します。

## [2.8.1] - 2026-12-31

### Fixed

- **In Safari, the first press after typing in a range box counts.** Clear, an option and Filters were ignored once when a number box still had the cursor. / **Safari で、範囲の数値を入力した直後でも、ボタンが1回目から反応するようにしました。** 数値欄にカーソルがある状態では、「すべて解除」や選択肢、「絞り込み」を押しても、最初の1回が無視されていました。

## [2.8.0] - 2026-12-31

### Added

- **The filter panel handles many choices.** A group can have a box that finds an option by name (`find`), list its options by count (`sort: "count"`), or be a button in a last row, More filters, that opens one group at a time (`folded`). A range can say how many `digits` its numbers have, so a year half typed is not used. / **選択肢の多い絞り込みパネルを使いやすくしました。** 名前で選択肢を探す検索欄（`find`）、件数の多い順の並び（`sort: "count"`）、最後の行「その他の条件」にあるボタンから1つずつ開くグループ（`folded`）を使えます。範囲に数の桁数（`digits`）を指定すると、入力途中の年は使われません。

### Fixed

- **The filter bar can be moved in the page.** A choice made before the move keeps its chip, and Clear still removes it. / **絞り込みバーをページの中で移動できるようにしました。** 移動する前に選んだ条件のチップが残り、「すべて解除」で外せます。

## [2.7.0] - 2026-12-31

### Added

- **A panel layout for the filter bar.** `<kazoku-filter-bar layout="panel">` shows one line with the page's own search field, a Filters button, the count of matches and Clear, the chosen filters as chips, and one panel with a row for each group. Options can show counts, a long group has a More button, and a group with `range` has from and to number boxes, kept in the address as `from-to`, `from-` or `-to`. Without `layout`, the bar is unchanged. / **絞り込みバーにパネル表示を加えました。** `<kazoku-filter-bar layout="panel">` は、ページの検索欄、「絞り込み」ボタン、件数、「すべて解除」を1行に並べ、その下に、選んだ条件のチップと、グループが1行ずつ並ぶパネルを表示します。選択肢には件数を表示でき、選択肢が多いグループには「もっと見る」ボタンが付きます。`range` のあるグループには「下限」と「上限」の数値欄が付き、アドレスには `from-to`、`from-`、`-to` の形で残ります。`layout` を指定しなければ、これまでと同じです。

## [2.6.0] - 2026-12-30

### Added

- **A full-screen button.** `<kazoku-full-screen target=".kazoku-stage">` floats at the bottom right and gives the view and its choices the whole window. The choices scroll beside the view, and the button or Escape goes back. It is hidden on phones. / **全画面表示のボタンを加えました。** `<kazoku-full-screen target=".kazoku-stage">` は画面の右下に出て、ビューと選択肢を画面いっぱいに広げます。選択肢はビューの横でスクロールします。同じボタンか Esc キーで元に戻ります。スマホでは出ません。
- **Each version is tested once.** The shared workflow `tested.yml` tells a package's checks on `main` that the pull request already passed with exactly the same files, so they do not run again. / **同じ内容のテストは1回だけにしました。** 共有ワークフロー `tested.yml` は、プルリクエストでまったく同じファイルがすでにテストに通っているかを調べます。通っていれば、`main` ではテストをくり返しません。

### Fixed

- **A link to a two-language heading works on the docs site.** A heading written `English / 日本語` gets the same address as on GitHub, so one link works in both places. / **英語と日本語を並べた見出しへのリンクが、ドキュメントサイトでも開けるようになりました。** `English / 日本語` のような見出しのアドレスを GitHub と同じにしたので、同じリンクがどちらでも使えます。

## [2.5.0] - 2026-12-30

### Changed

- **The family list in every README is a table.** `kazoku-family-readme` writes one row for each package: its picture, its name, what it does in English and Japanese, its version on npm and last month's downloads. The numbers are redrawn once a day. It was a long list of bullets. The next run rewrites the block. / **すべての README で、ファミリーの一覧を表にしました。** `kazoku-family-readme` は、パッケージごとに、絵、名前、英語と日本語の説明、npm のバージョン、先月のダウンロード数を1行に並べます。数字は1日に1回新しくなります。これまでは長い箇条書きでした。次にこのコマンドを実行すると、README の一覧が書き換わります。
- **Tatemono Towers is on npm**, so its line no longer says that it is not. / Tatemono Towers を npm で公開したので、その行の「まだ公開していません」を消しました。

### Fixed

- **The embed panel shows an SVG preview at its own size.** The panel gave every SVG inside it the size and colour of a button icon, so a preview that was an SVG looked like an empty box. / **埋め込みパネルで、SVG のプレビューが本来の大きさで表示されるようにしました。** これまでは、パネルの中の SVG がすべてボタンのアイコンと同じ大きさと色になり、プレビューが空の枠のように見えていました。

## [2.4.0] - 2026-12-29

### Added

- **Tatemono Towers is in the family.** `tatemono-towers` (建物) is listed under “Drawings” / 「図とイラスト」 in headers, footers and README blocks. It is not on npm yet, so its line says so. / Tatemono Towers（建物）をファミリーに追加しました。ヘッダー、フッター、README の一覧では「図とイラスト」に載ります。まだ npm で公開していないため、そのことも表示されます。

## [2.3.0] - 2026-12-29

### Added

- **Tabs with paths.** `withFamilyTabs` and `familyTabs` take `paths: true`: each tab gets a page of its own, `how/` instead of `#how`, with its own title. `familyTabPages` writes the pages. Without it, nothing changes. / **タブごとのページ。** `withFamilyTabs` と `familyTabs` に `paths: true` を付けると、タブのアドレスが `#how` から `how/` に変わり、タブごとに専用のタイトルを持つページができます。ページは `familyTabPages` で書き出します。付けなければ、これまでと同じです。

## [2.2.1] - 2026-12-29

### Fixed

- **The renderer restores the page's poster** when it drops a still from the cache. If the page has already changed the picture, the renderer leaves it alone. / レンダラーは、静止画をキャッシュから外すときに、ページの元の画像に戻します。ページがすでに画像を変えていた場合は、そのままにします。
- **A search box written in the page** can set `per-group` without an error. / ページに直接書いた検索ボックスで `per-group` を指定しても、エラーにならなくなりました。

## [2.2.0] - 2026-12-28

### Added

- **Auto-turn.** Set a separate speed for Angle, Tilt and Roll. Use `pace-labels="multipliers"` for 0.5×, 1× and 2× in More. / **自動回転。** 角度、傾き、ロールの速さを別々に選べます。`pace-labels="multipliers"` を付けると、「詳細」に 0.5 倍、1 倍、2 倍のボタンが出ます。

## [2.1.4] - 2026-12-28

### Changed

- **Moji Editor and Kamon Font are on npm.** Both have the npm link in the header and the footer. An application (`FAMILY_APPS`) has its `npx` line in place of the install line. / Moji Editor と Kamon Font を npm に公開しました。どちらもヘッダーとフッターに npm へのリンクが付きます。アプリ（`FAMILY_APPS`）には、インストールコマンドの代わりに `npx` のコマンドが表示されます。

### Fixed

- **A smaller gap under the header on phones** (`family.css`). Between 360 and 479px wide the header keeps 15rem for its words instead of 17rem, and between 600 and 699px 13rem. / スマートフォンで、ヘッダーの下のすき間を小さくしました。ヘッダーの文章のために空けておく高さは、幅 360〜479px で 17rem から 15rem に、600〜699px で 13rem になりました。
- **A bundle size counts everything that loads at once** (`kazoku-docs-site size`). A shared file that the entry imports was counted as loaded on demand, so some sizes read too small. / 最初に読み込まれるファイルを、すべてサイズに含めるようにしました。エントリーが読み込む共通のファイルを「必要に応じて読み込まれるファイル」として数えていたため、実際より小さく表示されることがありました。

## [2.1.3] - 2026-12-28

### Fixed

- **`api.html` has the family's header and footer** (`kazoku-docs-site`), like every other page of the docs. / `api.html` にも、ほかのドキュメントのページと同じ共通のヘッダーとフッターが付きます。
- **A link that names its language keeps its address** (`FAMILY_SCRIPT`). The language menu's link to `docs/ja/` led to the English page. / 言語を指定したリンクの行き先を変えないようにしました。言語メニューの `docs/ja/` へのリンクが、英語のページを開いていました。

## [2.1.2] - 2026-12-28

### Fixed

- **A sticky picture stays on screen inside the page's frame** (`family.css`). `.fam-site` cut its corners with `overflow: hidden`, which switched `position: sticky` off for everything in it. / ページの枠の中で、`position: sticky` の図が画面に残ります。`.fam-site` の `overflow: hidden` が、枠の中の sticky を効かなくしていました。

## [2.1.1] - 2026-12-28

### Added

- **Darekana is on npm.** Its header, footer and README line have the npm link. / Darekana を npm に公開しました。ヘッダー、フッター、README の紹介に npm へのリンクが付きます。

### Fixed

- **The docs site's browser test does not fetch the footer's pictures** (`templates/docs-site.demo.mjs`). A run opens hundreds of pages, and the host refused so many requests at once. / ドキュメントサイトのブラウザーテストは、フッターの絵を取りに行かなくなりました。1回のテストで数百ページを開くため、配信元に断られることがありました。
- **A tab opened by its address keeps the header and the tabs in view** (`family.css`). `#use` used to scroll down to the tab's content. / アドレスでタブを開いたとき、ヘッダーとタブが見えるようになりました。これまでは `#use` で開くと、タブの中身まで画面が下がっていました。
- **The Menu offers a table colour only where there is a table** (`familyHeader`, `family.css`): on a game's page, or a page with a `.fam-felt`. On other pages the choice changed nothing. / メニューの「テーブルの色」は、テーブルのあるページ（ゲーム、または `.fam-felt` のあるページ）だけに出ます。ほかのページでは、選んでも何も変わりませんでした。

### Changed

- **The agent template limits what a run may cost** (`templates/AGENTS.md`): normal speed, High effort at most, and short runs. / エージェント向けのひな型に、1回の作業で使う量の決まりを加えました。速さは標準、effort は High までとし、1回の作業を短くします。

## [2.1.0] - 2026-12-28

### Added

- **Buttons and menus for React**, at `@johnmorrisdotca/kazoku-ui/react` with `react.css`: Radix UI with the family's look. It has buttons, rows of choices, tabs, menus, lists, fields, switches, dialogs and tips. React and Radix UI are optional peers, so a site without React does not install them. The [guide](docs/guides/react.md) has an example of each. / React 用のボタンとメニューを、`@johnmorrisdotca/kazoku-ui/react` と `react.css` に追加しました。Radix UI にファミリーの見た目を付けたもので、ボタン、選択肢の列、タブ、メニュー、リスト、入力欄、スイッチ、ダイアログ、ツールチップがあります。React と Radix UI は省略可能なピア依存なので、React を使わないサイトにはインストールされません。それぞれの例は[ガイド](docs/guides/ja/react.md)にあります。
- **The must-have list refuses home-made buttons** (`templates/check-standard.mjs`): `family-buttons`. CSS in `demo/` that gives a button its own background or border fails. A button that is part of a game or a drawing, such as a card or a tile, is named in package.json's `family.ownButtons` with what it is. / 必須項目の確認で、自作のボタンを認めないようにしました（`family-buttons`）。`demo/` の CSS でボタンに独自の背景や枠を付けると、エラーになります。カードやタイルなど、ゲームや図の一部になっているボタンは、package.json の `family.ownButtons` に、何のボタンかを書いて登録します。

### Changed

- **The language list and the Menu look like the React menu, on every site** (`<kazoku-language-picker>`, `<kazoku-menu>`, the family header and the docs site): a short list as wide as its words, rows without underlines, a tick on the chosen language, lines between kinds of row. There is no title and no Close button; Escape or a press outside closes it. On a phone it opens under its button too, not as a sheet. Up, Down, Home and End move through the Menu. Take the new `templates/docs-site.demo.mjs`. / 言語の一覧とメニューを、どのサイトでも React 版のメニューと同じ見た目にしました（`<kazoku-language-picker>`、`<kazoku-menu>`、ファミリー共通のヘッダー、ドキュメントサイト）。一覧は中の言葉に合わせた幅でコンパクトに表示し、項目に下線は付きません。選んでいる言語にはチェックマークが付き、種類の違う項目の間には区切り線が入ります。見出しと「閉じる」ボタンはなくしました。Escape を押すか、外側を押すと閉じます。スマートフォンでも、画面の下から出るシートではなく、ボタンの下に開きます。メニュー内は、上下の矢印、Home、End で移動できます。新しい `templates/docs-site.demo.mjs` を取り込んでください。
- **Kazoku UI's own site keeps the theme and its links in one Menu**, as the packages do. / Kazoku UI 自身のサイトでも、ほかのパッケージと同じように、テーマの切り替えとリンクを1つのメニューにまとめました。
- **A docs site starts with the same name size as its demo**, and on a phone its buttons stand beside the name. / ドキュメントサイトの冒頭の名前も、デモと同じ大きさになりました。スマートフォンでは、ボタンが名前の横に並びます。

### Fixed

- **A quick double tap no longer zooms any page that uses `family.css`** (`touch-action: manipulation` on the document). Before, only a page with a page-frame element had this, so a front page without one zoomed on an iPhone. / `family.css` を使うページはどれも、すばやく2回タップしても拡大されないようにしました（ドキュメントに `touch-action: manipulation` を設定）。以前はページフレームの要素があるページだけに設定されていたため、この要素がないトップページは、iPhone で拡大されていました。
- **The language list opens in its place at once.** It was drawn beside its button for a moment, then moved. / 言語の一覧が、最初から正しい位置に開くようになりました。以前は、一瞬ボタンの横に表示されてから移動していました。
- **A slogan that takes two lines has lines of about the same length**, so no word is left alone on the second line. / ひとことが2行になる場合は、2行の長さがほぼ同じになるようにしました。2行目に1語だけが残ることはありません。

## [2.0.0] - 2026-12-28

**Upgrading:** `familyFooter` needs the package's credits, and `FAMILY_SECOND_GROUP` is gone. The [upgrade guide](docs/guides/upgrading.md#to-20) has the steps. The custom elements, their attributes and their events do not change. / `familyFooter` にはクレジットが必要になり、`FAMILY_SECOND_GROUP` はなくなりました。手順は[アップグレードガイド](docs/guides/ja/upgrading.md#20へ)にあります。カスタム要素と、その属性やイベントは変わりません。

### Added

- **The same tabs on every site of a kind.** `withFamilyTabs` and `familyTabs` write a page's tabs: Play, How to play, More games and Use it for a game, for example. Each tab has its own address, such as `#how`. The build stops if a tab has nothing in it. `familyMore` writes the tab that shows the other packages of the kind, and `familyUse` the tab with the install line and links. / 同じ種類のサイトが、同じタブを持つようになりました。ゲームなら「遊ぶ」「遊び方」などです。`withFamilyTabs` と `familyTabs` がタブを書き出します。タブごとに、`#how` のような専用のアドレスがあります。中身のないタブがあると、ビルドが止まります。`familyMore` は同じ種類のほかのパッケージを並べるタブを、`familyUse` はインストール方法とリンクのタブを書き出します。
- **A slogan for every package**, in `FAMILY_SLOGAN` and `FAMILY_SLOGAN_JA`. / すべてのパッケージに短いひとことを付けました。`FAMILY_SLOGAN` と `FAMILY_SLOGAN_JA` にあります。
- **Picture cards of every package**, at `https://johnmorrisdotca.github.io/kazoku-ui/cards/`. / すべてのパッケージの絵のカードを `https://johnmorrisdotca.github.io/kazoku-ui/cards/` に追加しました。
- **`credits` in `docs/site.json`**, for the footer of the documentation pages. / ドキュメントのページのフッターに出すクレジットを、`docs/site.json` の `credits` で指定できます。
- **The must-have list checks the version, the header and the tabs** (`templates/check-standard.mjs`, `STANDARD_VERSION` 2026-12-28): `family-version`, `family-header` and `family-tabs`. / 必須項目の確認に、バージョン、ヘッダー、タブの3項目（`family-version`、`family-header`、`family-tabs`）を追加しました。

### Changed

- **The header starts with a large name**, then the Japanese name, the slogan, the description and what the name means. / ヘッダーは大きな名前で始まり、日本語名、ひとこと、説明、名前の意味が続きます。
- **The footer shows every package under seven kinds**, with pictures and the number in each, and has the package's own note and credits. / フッターは、すべてのパッケージを7つの種類に分け、絵と種類ごとの数を付けて並べます。そのパッケージの説明とクレジットも入ります。
- **Each package is in one kind.** `FAMILY_GROUPS` has seven: games, drawings, look-ups, text tools, developer tools, fonts and Space Program X. / パッケージが入る種類は1つだけになりました。`FAMILY_GROUPS` は、ゲーム、図とイラスト、辞典・データ、テキストツール、開発ツール、フォント、Space Program X の7つです。
- **The family's rule pages have moved** to the [johnmorrisdotca community files](https://github.com/johnmorrisdotca/.github#readme): the must-have list, the writing style guide, the UX guidelines and the languages guide. The old pages link to the new ones, and `kazoku-wording` prints the new address. / ファミリーの決まりのページを [johnmorrisdotca の共通ファイル](https://github.com/johnmorrisdotca/.github#readme)に移しました。必須項目の一覧、英語の書き方のガイド、UX のガイド、サイトの多言語対応のガイドの4つです。元のページには新しいページへのリンクがあり、`kazoku-wording` は新しいアドレスを表示します。

## [1.23.0] - 2026-12-26

**Upgrading:** installing this version also installs Ludishtein. A package that says Kazoku UI is all it brings should reword that sentence when it takes this version: fuda-cards, hoshi-stars, chikyu-earth, wakusei-planets. / この版をインストールすると、Ludishtein も入ります。「Kazoku UI だけが入る」と書いているパッケージ（fuda-cards、hoshi-stars、chikyu-earth、wakusei-planets）は、この版に上げるときに、その文を直してください。

### Added

- **The must-have list notices a package without the family** (`templates/check-standard.mjs`, `STANDARD_VERSION` 2026-12-25). Two new items: `family-footer` (the demo page has the family footer) and `readme-family` (the README lists the family). A package that takes the new file records its new hash. / 必須項目の確認で、ファミリーへの案内がないパッケージを見つけられるようにしました。追加したのは、`family-footer`（デモページにファミリーのフッターがあるか）と `readme-family`（README にファミリー一覧があるか）の2項目です。新しい `check-standard.mjs` を取り込むパッケージは、ハッシュを記録し直してください。
- **Korasiku is in the family list**, under “Text tools”. / ファミリーの一覧の「テキストツール」に Korasiku を追加しました。
- **Dokokana is in the family list**, under “Language”. / ファミリーの一覧の「ことばと文字」に Dokokana を追加しました。
- **“Did you mean X?”**, in the collection picker when a search finds nothing, and in the search page of a `docs-site` build when a typed word is on no page, with the pages it found left as they are. A build writes `docs/did-you-mean.js` and every word of the pages to `docs/did-you-mean-text-<lang>.js`. A search page loads them only when a typed word is in none of the titles and excerpts shown, after the results are on the page. `suggest="off"` and the picker's `words` turn it off or reword it; `"didYouMean"` in `site.json` turns it off (`false`) or adds words (a list). / 「もしかして」で近い語を示すようにしました。コレクションピッカーでは検索で何も見つからないときに、`docs-site` で作る検索ページでは入力した語がどのページにもないときに示します。見つかったページの一覧は変わりません。ビルドは `docs/did-you-mean.js` と、ページ内のすべての語を入れた `docs/did-you-mean-text-<lang>.js` を書き出します。検索ページがこれらを読み込むのは、入力した語の中に、表示している結果のどの題にも抜粋にもないものがあるときだけです。読み込みは、結果を表示した後に始めます。ピッカーは `suggest="off"` と `words` で、サイトは `site.json` の `"didYouMean"`（`false` で停止、語の一覧を指定すると追加）で調整できます。

### Changed

- **`templates/CODE-STYLE.md` allows one of the family's own packages as a runtime dependency**, where a package really needs it and names it in its README. Other packages take the new copy when they are next updated. / `templates/CODE-STYLE.md` を改め、本当に必要な場合は、同じファミリーのパッケージに限って実行時の依存に加えられるようにしました。加えるときは、そのパッケージの名前を README に書きます。ほかのパッケージは、次に更新するときに新しいコピーを取り込みます。
- **The package now has one runtime dependency, Ludishtein**, from the same family. It depends on no one else's packages. / 実行時の依存パッケージが1つ加わりました。同じファミリーの Ludishtein です。外部のパッケージには依存しません。

### Fixed

- **The Enter, Escape or arrow key that belongs to Japanese typing no longer acts.** The collection picker, time scrubber, options window, detail view, menu, control bar, top bar, search box, recent searches, view controls and pan and zoom leave those keys to the input method. / 日本語の変換中に押した Enter、Escape、矢印キーに、部品が反応しないようにしました。対象は、コレクションピッカー、時間スクラバー、オプションウィンドウ、詳細ビュー、メニュー、操作バー、トップバー、検索ボックス、最近の検索、表示の操作、パンとズームです。変換中のこれらのキーは、IMEに任せます。

## [1.22.0] - 2026-12-26

### Added

- **Dotastra is in the family.** `dotastra` is listed under “Fonts” / 「フォント」 in headers, footers and README blocks. / ヘッダー、フッター、README のファミリー一覧の「フォント」に `dotastra` を追加しました。

## [1.21.0] - 2026-12-25

### Added

- **The family list has groups for text tools and for icons and drawings.** “Text tools” / 「テキストツール」 has Hikidashi, Kirimoji and Ludishtein. “Icons & drawings” / 「アイコンとイラスト」 has Hako Devices, Kamon Crests and Koyomi Calendars, with Dougu Sports, Hata and Kamon Font as second members. / ファミリーの一覧に「テキストツール」と「アイコンとイラスト」の分類を追加しました。「テキストツール」には Hikidashi、Kirimoji、Ludishtein が入ります。「アイコンとイラスト」には Hako Devices、Kamon Crests、Koyomi Calendars が入ります。Dougu Sports、Hata、Kamon Font にとっては、ここが2つ目の分類です。
- **A package can be in two groups.** Hikidashi, Kirimoji and Nanori are also under “Language”, Tane under “Developer tools”, Chikyu Earth under “Countries & places”, and Dougu Sports, Hata and Kamon Font under “Icons & drawings”. / パッケージを2つの分類に載せられるようになりました。Hikidashi、Kirimoji、Nanori は「ことばと文字」にも、Tane は「開発ツール」にも、Chikyu Earth は「国と地域」にも、Dougu Sports、Hata、Kamon Font は「アイコンとイラスト」にも載ります。
- **`familyGroupsFor(id)` and `FAMILY_SECOND_GROUP`** are new exports of `family-template`. / `family-template` に `familyGroupsFor(id)` と `FAMILY_SECOND_GROUP` を追加しました。

### Changed

- **Packages moved.** Ludishtein left “Language” for “Text tools”. Hikidashi and Kirimoji now have “Text tools” as their first group. Nanori moved from “Language” to “Developer tools”. Hako Devices and Koyomi Calendars moved from “Geography & data” to “Icons & drawings”. / 一部のパッケージの分類を変えました。Ludishtein は「ことばと文字」から「テキストツール」へ移りました。Hikidashi と Kirimoji は「テキストツール」が主な分類になりました。Nanori は「ことばと文字」から「開発ツール」へ、Hako Devices と Koyomi Calendars は「地理とデータ」から「アイコンとイラスト」へ移りました。
- **“Geography & data” is now “Countries & places”, and “Icons & drawings” replaces “Emblems & heraldry”.** The group id `emblems` is now `icons`; `geography` is unchanged. / 「地理とデータ」は「国と地域」に名前が変わり、「紋章と図案」は「アイコンとイラスト」に置き換わりました。分類の id は `emblems` が `icons` になり、`geography` は変わりません。
- **The groups have a new default order:** text tools, developer tools, countries and places, language, icons and drawings, fonts, sports, Space Program X, then the games. / 分類の既定の順番が変わりました。テキストツール、開発ツール、国と地域、ことばと文字、アイコンとイラスト、フォント、スポーツ、Space Program X、ゲームの順です。
- **A package's own groups come first** in its footer and README block. / パッケージのフッターと README のブロックでは、そのパッケージの分類が先頭になります。
- **The README block no longer gives the number of packages**, which went out of date. It links to the page that lists them all. / README のブロックに書いていたパッケージの数は古くなっていたため、書くのをやめました。代わりに、すべてのパッケージの一覧ページにリンクします。
- **The README block changes in every package.** Run `pnpm exec kazoku-family-readme` after updating kazoku-ui. / すべてのパッケージで README のブロックが変わります。kazoku-ui を更新したら `pnpm exec kazoku-family-readme` を実行してください。

## [1.20.0] - 2026-12-25

### Added

- **Kirimoji is in the family.** `kirimoji` is listed under “Language” / 「ことばと文字」 in headers, footers and README blocks.

### Changed

- **Ludishtein Match is now Ludishtein.** Its id in the family list is `ludishtein`; `ludishtein-match` is gone from the list. / Ludishtein Match の名前が Ludishtein になりました。一覧での id は `ludishtein` です。

### Fixed

- **A release no longer fails for a version that npm is still scanning.** npm does not list a new version until its scan ends, but does not accept a second publish of it; the shared release workflow now takes that as published. / npm が確認している途中のバージョンで、リリースが失敗しなくなりました。

## [1.19.0] - 2026-12-25

### Added

- **Ludishtein Match is in the family.** `ludishtein-match` is listed under “Language” / 「ことばと文字」 in headers, footers and README blocks.

## [1.18.1] - 2026-12-25

### Fixed

- **A header line is as tall in Japanese as in English**, so a page no longer jumps by a few pixels when the language changes. A text that runs to one more line in one language still moves it. / 見出し部分の一行の高さが日本語と英語で同じになり、言語を切り替えても、ページが数ピクセルずれることはなくなりました。片方の言語だけ一行多くなる文章があると、今もページはずれます。
- **The size tool measures an entry's own file.** For an entry that loads parts later, `kazoku-docs-site size` could give the size of one of those parts. Measure such a package again. / 後からほかのファイルを読み込むエントリーでは、`kazoku-docs-site size` がそのファイルのサイズを出すことがありました。いまはエントリー自身のファイルを測ります。そのようなパッケージは測り直してください。
- **Docs pages in Markdown have working links.** `api:` names with a hyphen and `entry:` links were left as written. A build into the folder that holds the guides now stops with an error instead of deleting them. / ドキュメントの Markdown 版で、名前にハイフンを含む `api:` リンクと、`entry:` リンクが、正しいアドレスに置き換わるようになりました。ガイドが入っているフォルダーを出力先にすると、ガイドを消さずに、エラーで止まります。
- **A choice is not lost when the address cannot be written at once**, and a page key or choice named like a property of every object (`constructor`, `toString`) is read like any other. / アドレスの書き込みに一度失敗しても、選んだ内容が残るようになりました。`constructor` や `toString` のような名前のキーや選択肢も、ほかと同じように読み取れます。
- **A link with an impossible time no longer breaks the clock.** A `?time` past the range of a date is left out, and a time or speed that is not a number is ignored. / リンクにあり得ない時刻が指定されていても、時計が壊れなくなりました。日付の範囲を超える `?time` と、数ではない時刻や速さは、無視します。
- **Parts keep what a page set on them.** A theme switch, language picker or Wide toggle still follows its target after it is moved, and a choice, an embed panel's kinds and sizes, or speed steps set before the element is in the page are kept. / テーマの切り替え、言語の選択、ワイドの切り替えは、要素を移動した後も、対象の変化に追従します。ページに追加する前に設定した選択、埋め込みパネルの種類とサイズ、速さの段階も、そのまま残ります。
- **The control bar reads its `look` attribute**, and an object card keeps the keyboard focus when its values are refreshed. / 操作バーが `look` 属性を読むようになりました。天体カードは、値を更新してもキーボードのフォーカスが外れなくなりました。
- **A value that is not a number leaves the view as it was** in view controls and pan and zoom. / 表示の操作と、パンとズームでは、数ではない値を渡しても、表示は変わりません。
- **Printing.** A colour given to the QR picture cannot leave its attribute, closing one print view leaves another in place, and a name such as `constructor` is not taken as a paper size. / 印刷まわりを直しました。QR コードに指定した色が、属性の外にはみ出すことはなくなりました。印刷ビューを一つ閉じても、ほかの印刷ビューはそのまま残ります。`constructor` のような名前は用紙サイズとして扱いません。
- **Smaller corrections.** A renderer removed while it loads draws nothing, a second save while one is running leaves the button busy, the Angular snippet keeps a backtick or backslash as written, and the builder's number buttons no longer read like 0.30000000000000004. / 読み込み中に取り除いたレンダラーは、何も描きません。保存中にもう一度保存しようとしても、ボタンは処理中のままです。Angular 用のコードでは、バッククォートやバックスラッシュが書いたとおりに残ります。ビルダーの数値ボタンに、0.30000000000000004 のような数が表示されなくなりました。

## [1.18.0] - 2026-12-24

### Added

- **Every package's site has a site map and canonical addresses.** `kazoku-docs-site build` writes `site/sitemap.xml` for the demo and the docs, and gives each listed page a canonical link if it has none. Embed pages, test pages, code samples in a folder under `examples/`, `noindex` pages and pages that forward are left out, and a page at two addresses is listed once. The docs' language links now include `x-default` and name a folder's page by the folder, the search page is `noindex`, and `check` checks the map of a built site. `writeSitemap` and `sitemapProblems` are exported for a site built another way.

### Fixed

- **A builder page names a default as its button does.** On a Japanese page the line under a choice said 「初期値：medium」 while the button said 「中」. It now says 「初期値：中」.
- **A long pitch no longer pushes the header's links down.** On a page 1000px wide or more the links and the Menu stay at the top right, and the pitch takes another line instead.
- **The keyboard can scroll a long line of code in the docs.** A code box that is wider than the page can now take focus, and one that fits is not an extra stop for the Tab key.
- **Space presses a button in a shadow root.** With the pointer over a view, the view took the key and the button did nothing.
- **A second double press puts a moved view back in the centre.** It zoomed out but kept the move. It now does what Fit does.

## [1.17.1] - 2026-12-24

### Fixed

- **Address Plus's line in the family list no longer says seven countries.** The package has fourteen. The README line and the footer's tooltip now say what it does, with no number that can go out of date.

## [1.17.0] - 2026-12-24

### Added

- **A docs site can load a script of the package's own.** `"script": "graphs.js"` in `docs/site.json` loads `site/graphs.js` on every page as a module, for example to replace pictures of graphs with live ones. If the file is not in the built site, no page asks for it and the build says so.

### Changed

- **Table headings on docs pages keep their upper and lower case.** They were shown in capitals, which changed the names of packages and options.

### Fixed

- **A phone's header has one row of links in Japanese too.** On a 360px phone the longer Japanese links used to push the Menu to a second row, so the page moved when the language changed. The links now have less room at their sides below 480px, and the link to the name's section no longer breaks in the middle.
- **The browser queue keeps its order when the lock is let go.** If a run was put first in the same moment as the lock came free, the run that had been first could still take it.

## [1.16.0] - 2026-12-24

### Added

- **Every table on a docs site can be sorted.** A click on a column's heading sorts it up, a second one down, and a third puts the rows back in the order they were written. Numbers sort by value, with their units counted in (20 µs before 0.9 ms), and empty cells stay at the bottom. It works from the keyboard, and `aria-sort` says which column is sorted. A package's pages get it when their docs are built with this version.

### Fixed

- **No outline around a docs page's whole text.** A click in the text and then any key drew the focus ring around all of it.

## [1.15.0] - 2026-12-24

### Added

- **The options window can start folded.** With `start="folded"`, `<kazoku-options-window>` starts as its title chip, so it does not cover the view it floats over. With `address`, an opened window is then stored as `open=on`.

### Fixed

- **A folded options window opens again on a phone.** A tap on its title did nothing there, nor in the `shelf` frame.
- **The options window works from the keyboard.** Enter or Space opens and folds it from its title, and the ? and Collapse buttons answer Enter and Space.

## [1.14.3] - 2026-12-24

### Changed

- **Plainer English** in the README, the guides, the API reference, error messages, the demo pages and the package description. Errors in the guides are corrected: the view controls' attribute is `axis`, not `turn-axis`; the family clock (`/clock`) is released; and the view controls have 37 label keys, not 23. Some error messages are worded differently, so update any code that matches on their text. The API reference shows the whole summary of each export, not just its first line.

### Fixed

- **Centre turns a rolled view back smoothly.** The roll used to jump to zero in one step.
- **The docs site's Japanese link to the README's name section** says 「名前について」 (About the name). It used to add that the section was in English only.
- **French labels have a non-breaking space before a colon,** as in « Crédit : », in the favourites list, the options window, the object card, the reading page and the control bar.

## [1.14.2] - 2026-12-24

### Changed

- **The Japanese of the family list reads better** in fourteen places, after a reading of the whole list: Nanori says that its names are for test data, Fuda Cards says a stack of cards (its old word read as a mountain), and Uchusen Rockets says that the parts fit together. Run `kazoku-family-readme` to update the README block.
- **The embed builder's Japanese button for “Reset”** says 「リセット」; its old word, 「元に戻す」, means undo. The sort choice that puts number cards first now says so: 「数札が先」.

### Fixed

- **The embed panel writes the credit line's colon as each language does:** 「クレジット：」 in Japanese, and with a space before it in French.

## [1.14.1] - 2026-12-24

### Changed

- **Three Japanese lines in the family list** are clearer: Domino's says 「メキシカントレイン」, Narabe's says 「アブストラクトゲーム」, and Moji Editor's says that it draws a font's letterforms (its old words read as a text editor). Run `kazoku-family-readme` to update the README block.

### Fixed

- **The documentation site has an API reference for a package whose exports are nested.** With `"import": { "types": …, "default": … }` and `"require": { … }` in `package.json`, `kazoku-docs-site` found no entry points and wrote no reference.
- **A drop-down list in the embed builder says “Not set” when nothing is chosen.** It was blank, and a choice could not be taken back.
- **The menu of the docs site** shows the guides under “Getting started” without a click, and no longer lists the guide on the home page a second time.

## [1.14.0] - 2026-12-24

### Added

- **A writing style guide** for the English of every package: [docs/writing-style.md](docs/writing-style.md), with a test for every sentence, a word list and nine sentence rules. The package standard links to it, and adds a rule: an editor who did not write the text reads new or changed English before a release. For pages that state facts, measurements or methods, the guide has a list that someone else checks before each release; `templates/AGENTS.md` has the same step.
- **A wording check, `kazoku-wording`.** It reads a package's README, guides, API pages, unreleased changelog, description and demo texts, and prints each listed word with its file, line and replacement. It prints warnings and exits with 0, unless `family.wording.error` is set in `package.json`. A package can allow a word there, with a reason.
- **`templates/CODE-STYLE.md`**, the original of the `CODE-STYLE.md` in the packages, with its English edited.

### Changed

- **The shared texts are in plainer English:** the README, the package standard, the UX guidelines, the templates, `AGENTS.md`, `CONTRIBUTING.md`, the guides and the notes in `docs/`. The rules and the documented behaviour are the same.
- **The short descriptions in the family list** say what each package is: `hako-devices` is “computer, phone and console drawings”, and `kumimoji` is “a fast crossword tile game”. Run `kazoku-family-readme` to update the README block.
- **Some labels have new English:** “No matches” (embed panel, collection picker), “No matching favourites.”, “{n} active” (filter bar), “Type of code” and “What to embed” (embed panel, with 「コードの種類」 in Japanese and « Type de code » and « Contenu à intégrer » in French), “Your location” and “Comparison and source” (interface parts), “Table colour” and a shorter Help tip (the Menu). The label keys are the same.
- **Moji Editor's links go to its site,** https://johnmorrisdotca.github.io/moji-editor/, instead of GitHub.
- **`check-standard.mjs` is version 2026-12-23b,** with clearer messages. The checks are the same. `data-door.ts` has new comments and the same code, so its recorded hash changed: update both files in a package together.

### Fixed

- **A short link in the header is never too narrow to touch.** `API` came out 40 pixels wide on a phone with some fonts. A header link is now at least as wide as the family's control height: 44 pixels to the touch, 36 with a mouse.

## [1.13.0] - 2026-12-23

### Added

- **Kamon Font is in the family.** `kamon-font` is listed under “Fonts” / 「フォント」 in headers, footers and README blocks. It is not on npm yet, so its line says so.
- **Moji Editor is in the family, as an application.** `moji-editor` is listed under “Fonts” / 「フォント」. It is an app and never an npm package, so the new `FAMILY_APPS` names it: its header has no npm link, and its footer says “An app that runs on your own computer” / 「自分のパソコンで動くアプリです」 where a package shows its install line. Its links go to GitHub until its site is up.
- **The home page of the docs can show a guide.** `"home": "overview"` in `docs/site.json` puts `docs/guides/overview.md` on it, pictures, tables and examples included, in place of the pitch and the install line. The check says so when that guide is not there.
- **Guides that teach the subject have a group of their own.** `section: learn` puts them under “Learn” (基礎から学ぶ), after the explanations. A package may do without it.

### Changed

- **The language list opens under its button.** It opened in the middle of the page, far from the globe, while Menu and Resources open under theirs. All three now open in the same way, with Close in the same corner, and on a phone all three are a sheet from the bottom.
- **The language list says “English” once.** Each row had the language's own name and its English name side by side, so English stood there twice. The English name is now in small text under the own name, and only where the two differ. The docs site's list does the same.
- **Microma JP's links go to its demo.** Its site is up at https://johnmorrisdotca.github.io/michroma-jp/, so headers, footers and README blocks no longer send its reader to GitHub.

### Fixed

- **A row of choices in a `fieldset` has no grey border.** `.fam-seg` kept the browser's own border, margin and least width when the row was a `fieldset`, which is the right element for a group of buttons.
- **In the docs site too, the language list opens under its button,** with Close in the corner, and as a sheet from the bottom on a phone. It opened in the middle of the page. Take the new `templates/docs-site.demo.mjs`, which checks it.
- **The docs site's globe button looks like the Menu button beside it.** It had a grey tray around it and no border.
- **The docs site's search box stands clear of the first page in the menu.**
- **An HTML comment in a guide is no longer printed on the page.** Comments that mark a part a script fills in, such as `<!-- table:sizes -->`, stay out of sight.
- **The docs site's links, language and Menu stay at the top right.** A long line of description pushed them under itself.
- **The embed panel takes the page's colours from `family.css`,** as the Menu, the language picker and the theme switch do. Its trays and fields were a cool grey on a beige page.

## [1.12.1] - 2026-12-23

### Fixed

- **Beige buttons no longer turn pink in Chrome 159.** Since 1.11.0 the colours of buttons, trays and fields are worked out from the page's own. Chromium 159 loses the hue of a very pale colour on the way, so on a beige page they were drawn pinkish. They are now worked out in a way that keeps the hue, and look the same in Chromium 156 and 159. A package that copied `family.css` from 1.11.0 or 1.12.0 needs the new copy.

### Changed

- **The demo turns a real 3D model.** The view controls turn the Space Shuttle from Uchusen Rockets, with Saturn from Wakusei Planets one press away, in place of a drawn card with a circle and a triangle. The layouts, the builder, the README's pictures, the thumbnail and the icon show it too. A flat picture stands in until the model has loaded, and stays where there is no WebGL. Only the demo changes: the package still has no runtime dependencies, and the models are not in it.

## [1.12.0] - 2026-12-23

### Added

- **Asanova is in the family.** `asanova` is listed beside Microma JP under “Fonts” / 「フォント」 in headers, footers and README blocks. A package that is not under MIT now says so: a member of `FAMILY` may carry `licence`, and its own footer and README block name that licence. Microma JP carries it too.

### Fixed

- **The README block no longer says every package is MIT.** Two fonts are under the SIL Open Font License, so the line now reads “Each is MIT unless it says otherwise.” / 「特に書かれていなければ、ライセンスは MIT です。」 Run `kazoku-family-readme` again to get it.

## [1.11.0] - 2026-12-23

### Changed

- **The buttons have a new, softer look.** Every part and `family.css` now share one style: 8 px corners in place of full rounds, a row of choices in a tray where the one chosen is raised, a tint and a green line on a switch that is on, header links without boxes, and one green main button (`data-primary="true"`). A danger button is quiet until the pointer is over it. A package gets the look by taking this version and building its site again; one that keeps its own copy of `family.css` gets it when that copy is replaced.
- **Controls are 36 px tall with a mouse and 44 px for a finger.** They were 48 px on every device. A choice inside its tray is 30 px with a mouse. A test that expects 48 px, or 44 px on a desk, needs the new sizes, and reference pictures that show a control are taken again.
- **The colours of the buttons are worked out from the page's own.** They follow `--surface`, `--ink` and `--rule` (`--kazoku-surface`, `--kazoku-ink` and `--kazoku-line` on a part), so a palette of a package's own keeps working.

### Added

- **Settings for the buttons.** `--primary`, `--primary-ink`, `--control-height` and `--control-radius` in `family.css`, and `--kazoku-primary`, `--kazoku-primary-ink`, `--kazoku-on`, `--kazoku-control-height` and `--kazoku-control-radius` on a part. See “The buttons” in the guide on the family's look.

## [1.10.3] - 2026-12-23

### Added

- **SumiLabu Client is in the family.** `sumilabu-client` is listed under “Developer tools” / 「開発ツール」 in headers, footers and README blocks.

### Changed

- **A press of a direction, a pace or an axis now starts the turn.** In `<kazoku-view-controls>`, Left, Right, a turn speed and Angle, Tilt, Roll or All only stored the choice while the view was still, so nothing moved until Auto-turn was pressed, and the control looked broken. A reader's press now starts the turn as the Auto-turn button does, within `autoplay-for` if set, and even under reduced motion. While the view turns, the press changes how it turns, as before. A value the page sets, one read from the address or one given to `set()` does not start it.

## [1.10.2] - 2026-12-23

- **The words on a control can no longer be selected.** A drag, a double click or a long press across a part's buttons, labels, captions and readouts painted a text selection over them, because `family.css` does not reach inside a shadow root. Every part now sets `user-select: none` on its own controls, and `family.css` covers `summary`, `select`, `label`, the control roles, sliders, checkboxes, radios and the family's captions as well as buttons. Names, descriptions, tables, code and text fields stay selectable. One browser test walks every element's shadow root.
- **Address Plus is named by its title.** The family's list showed the slug, `address-plus`, in headers, footers and README blocks. The package name, addresses and ids are unchanged, and a test holds every name in the list to a title.
- **Microma JP is in the family.** `michroma-jp` is listed under a new group, “Fonts” / 「フォント」, in headers, footers and README blocks. It has no demo site yet, so its name links to its repository.

## [1.10.1] - 2026-12-23

- **The docs site's language button has a name that holds the text on it.** The globe button shows the language code ("EN") and was named "Language (EN)", which axe's `label-content-name-mismatch` rule fails on every docs page in both languages. It is now named "EN, Language", as the language picker's button already is. A package that builds its docs with `kazoku-docs-site` gets the fix by taking this version and building again.
- **The docs-site browser test opens the language list first.** Since 1.10.0 the docs site's language links sit behind the header's globe button, and `templates/docs-site.demo.mjs` still clicked them straight away, so "the language links go to the same page" failed in a package that took 1.10.0. The template now presses the globe button when the header has one and opens the Menu as before when it does not, so it also passes on older versions. A package that takes the new file records its new hash.
- **The reference-pages test has 30 seconds.** It builds a page for every export and took 5.4 s on a slow runner against the 5 s default, which failed a Pages build.

## [1.10.0] - 2026-12-22

- **English and Japanese READMEs** (MODULES-2218, MODULES-2184). The package standard now calls for both languages in one README. `kazoku-family-readme` writes the family block in both, so every package's block changes when it next runs, and grows by about 1,200 characters. In a README whose headings are already two-language it also writes the heading above as "The family / ファミリー". `templates/readme-heading-check.mjs` is the heading check for the family's README lint to take in.
- **The README is a short front page under 45,000 characters.** Everything else goes in guides under `docs/guides/`, in both languages, moved whole. `scripts/docs.mjs check` fails a README over 45,000 characters (it was 64,000), and the family's README lint takes the same limit. A package that takes the new check or lint and has a longer README moves sections to guides first. This package's part reference is now in its guides, with three new ones: parts, demos, and releases and checks.
- **The language picker's default look has changed.** `<kazoku-language-picker>` is now one button, a globe and the current language code, that opens a list headed “Language” with each language's own name beside its English name. A page that had the row of buttons gets the button by taking this version; add `inline` to keep the row. `compact` is still accepted and means the default. `familyHeader()` now puts the picker in the header beside the page links, out of the Menu, and the documentation site's two language links are behind the same globe button. A test that clicks a language button opens the list first (`kazoku-language-picker .opener`). `zh-tw` is now named 繁體中文.
- **`check-standard` asks for the globe in the header** (`STANDARD_VERSION` 2026-12-23, `language-picker`). A package that takes the new file records its new hash.
- **A line break in a guide's table cell is a line break.** The docs site showed `<br>` as text, so a table cell holding English and Japanese ran the two together with the tag between them. A bare `<br>` now breaks the line; every other piece of raw HTML is still shown as text.
- **Shared UX guidelines.** `docs/ux-guidelines.md` has the rules the family's sites and demos share.
- **Space and a drag moves a view the pointer was already over when it was bound.** The view knew the pointer was over it only from `pointerenter`, which the browser sends once. On a view that fills its page, a pointer resting there before the script ran was never seen, so Space and a drag turned the view instead of moving it. Space now asks where the pointer is.

## [1.9.0] - 2026-12-20

- **The body label's font is Microma JP** (KAZOKU-UI-191). `@johnmorrisdotca/kazoku-ui/body-label` ships Microma JP 1.100 in place of Michroma: Michroma's Latin letters, unchanged, with hiragana, katakana and Japanese punctuation adapted from M PLUS 2, so a kana name on a globe is drawn in the family's font and only kanji go to `fallbackFont`. `BODY_LABEL_FONT` is `"Microma JP"`, the file is `dist/body-label/fonts/MicromaJP-Regular.woff2` (`BODY_LABEL_FONT_BYTES` 46,360, it was 64,344), and both SIL OFL 1.1 notices ship beside it (`OFL-Michroma.txt`, `OFL-M-PLUS-2.txt`). `Michroma-Regular.ttf` and `OFL.txt` are no longer in the package: a page that copied them copies the new files, and a page that named `Michroma` in its own CSS names `Microma JP`.

## [1.8.0] - 2026-12-15

- **French labels**. Every part's `Language` is `"en" | "ja" | "fr"` and every `WORDS` table has a Canadian French `fr` entry (`languageOf("fr-CA")` is `"fr"`; any other language not Japanese is still English). The clock, the date scale and the page title read French too, and a page's own bilingual text (`Bilingual`, `PageTexts`, `PageCredits`, the favourites' `kindLabels`) takes an optional `fr`; text with no French is shown in English. A page that builds its own `Record<Language, …>` from a part's `Language` needs a `fr` entry.

## [1.7.0] - 2026-12-12

- **`view.capture()` draws a 3D view on demand** (KAZOKU-UI-189). A capture (a package's `toPng`) of a view scrolled out of sight got nothing, because the renderer draws nothing for a view out of sight. `capture()` resolves a PNG `Blob`: a live view is drawn once more on its own canvas and read in the same task, even while paused out of sight; a view that is not live is drawn in a scene made for this alone at the host's size and the page's pixel ratio inside the pixel budget. It builds no second context.
- **Favourites** (KAZOKU-UI-74). `<kazoku-favourite-button>` (a heart for anything: `favourite-id`, `kind`, `title`, `title-ja`, `href`) and `<kazoku-favourites>` (the My favourites panel: grouped by kind, a search, a note, a remove, the date added, Export, Import and Remove all) at `@johnmorrisdotca/kazoku-ui/favourites` (with `/element` and `/define`). Both use one store, `favouritesFor(key)`, kept in localStorage as versioned JSON (a browser that keeps nothing still works for the visit), shared with other tabs. Ids are namespaced by package (`favouriteId('hoshi', 'star', 'HR2491')`). `exportJson()` and `importJson()` move the list as a file, and `setSync({ pull, push })` with `sync()` merges by the later change of each id; the part sends nothing itself. English and Japanese labels, a demo page `favourites.html`, and guides in both languages.
- **`zooming`: how a reader may zoom** (KAZOKU-UI-48). `<kazoku-view-controls zooming>`, `carryControls` (the attribute or the `zooming` option) and the controller's `zooming` take `always` (the default), `focus` (the wheel is the page's until the view has the focus), `buttons` (the wheel and the pinch are the page's; the buttons, slider and keys still zoom) or `none` (no zoom by hand: no wheel, pinch, double press or plus and minus keys, and the zoom buttons, slider and readout are hidden). Turn, move, Fit and the page's own `set({ zoom })` are not affected. `parseZooming` and `ZOOMINGS` are exported from `/view-controls`.
- **`check-standard` names an old pnpm and a missing cooldown** (KAZOKU-UI-176). `STANDARD_VERSION` 2026-12-12 adds `pnpm-version` (`packageManager` is `pnpm@10.34.10` or later) and `release-cooldown` (`pnpm-workspace.yaml` has `minimumReleaseAge` of 10080 or more and `strictDepBuilds: true`), so a package that copies the file and has not taken the family's pnpm settings is told so.
- **The Biome preset's two setups are described and checked** (KAZOKU-UI-181). `docs/agents-template.md` says what `@johnmorrisdotca/kazoku-ui/biome.json` sets and how a repo runs lint only or lint plus format; the packed-package check lints with the template's config and formats with the formatter turned on.

## [1.6.0] - 2026-12-12

- **`checkGestures`' wheel-zoom reads the angle the view accepted** (KAZOKU-UI-187, KAZOKU-UI-186). The check seeds a yaw and a tilt, reads back what the view holds, and fails only if the wheel changes that. A flat `<kazoku-view-controls flat>` (which holds the angle at 0) passes with `lacks: { turn, roll, "key-turn" }`, a turnable one still fails if zooming turns it; both are tested.
- **The embed panel's picture box has a role** (KAZOKU-UI-184). `[part="preview"]` is a `group` named "Preview" / プレビュー, so axe's `aria-prohibited-attr` no longer flags a name on a role-less div.
- **The turn speed buttons' names hold the text on them** (KAZOKU-UI-183). A speed button reads "30 s: The view turns once in 30 seconds" (Japanese is unchanged: 30秒で1周します already holds 30秒), and the small "One turn in 30 s" button takes its name from its text, so axe's `label-content-name-mismatch` passes in both languages.
- **The docs-site browser test waits for the Menu** (KAZOKU-UI-182). `templates/docs-site.demo.mjs`' `openMenu` waits for the Menu's opener when the header has the Menu element, so a Menu that upgrades after navigation is no longer skipped (a page whose parts are not built goes on after the wait). Packages take the new file and its hash at their next sync.
- **Muted text is 4.5:1 in the light palette** (KAZOKU-UI-180). `family.css`'s light `--muted` is `#666a63` (4.81:1 on the page, it was `#6b6f68`, 4.47:1). A test holds every palette to 4.5:1 on the page and the surface, and the family-look page is checked with axe in the light scheme.
- **`chipLabel` and `chipLabelJa` on a filter-bar group** (KAZOKU-UI-185). A shorter name used only on the desk chip; the phone's sheet and the menu keep `label`. `chipLabel(group, language)` is exported from `/filter-bar`.

## [1.5.0] - 2026-12-12

- **A filter bar** (KAZOKU-UI-92). `<kazoku-filter-bar>` (`@johnmorrisdotca/kazoku-ui/filter-bar`, with `/element` and `/define`) is the filters of a list. On a desk each filter is a chip that shows its choice (`Month: any`, `Month: Jan`, `Month: 2 chosen`) and opens a menu of ticks that follows the menu-button pattern; on a phone one Filters button with a badge opens a bottom sheet with every filter as a row of toggle buttons, Show N, Clear all and Close. The page sets `groups`, `value` and `resultCount`, and hears `kazoku-filterchange` (`{ value }`); with `address` the choices are kept one key for each group id, values joined with commas. English and Japanese labels, a demo page `filters.html`, and guides in both languages.
- **Choice buttons** (KAZOKU-UI-14, KAZOKU-UI-35). `<kazoku-choice-buttons>` (`@johnmorrisdotca/kazoku-ui/choice-buttons`, with `/element` and `/define`) is one radio group of buttons in place of a drop-down: every option on screen at once, spanning the width and wrapping on a phone, at least 48 px tall, one tab stop with the arrow keys, Home and End moving the choice, and an optional small picture over (`layout="tiles"`) or beside each label. Options come from child `<option value data-label-ja>` elements or the `options` property, pictures from `icons` (SVG the page owns, imported without `innerHTML`), the choice is the `value` and, with `address`, kept under `address-key` or `name`, and `kazoku-choicechange` reports `{ value, reason }`. `choiceFromSelect(select, options?)` swaps a `<select>` for the buttons and keeps the two in sync. English and Japanese labels, a demo page `choice.html`, and guides in both languages; the guide states the rule that a view choice of two or three (2D or 3D) is buttons, never a select.
- **Docs-site sizes count what an entry loads on demand apart** (KAZOKU-UI-155). `measureBundles` bundles each entry with splitting: `minified` and `gzip` are the entry file alone (what a page pays), and the files it loads with `import()` are in `chunks` (`count`, `minified`, `gzip`, `largestGzip`), shown on the entry's page and in the sizes table in English and Japanese. A package with lazy files gets a smaller figure than before, and the measure no longer gzips the whole inlined tree.
- **`partMovedBy` in the e2e ground helper** (KAZOKU-UI-37). `templates/e2e-ground.mjs` can follow a named part of a view that turns about its own middle (a turntable, a `matrix3d` floor), where the picture check finds no ground to follow: it returns how far the middle of the part's box moved once it came to rest. `docs/drag-rule.md` says which views the picture check fits.
- **The page frame links only http, https and relative addresses** (KAZOKU-UI-125). `<kazoku-page-credits href>`, `<kazoku-page-footer>`'s `href`, `cite-href`, `sheets-href` and `package-href`, and `<kazoku-page-header>`'s `home` and `sheets` make no link for a `javascript:`, `data:` or other address, as the credit pieces already did.
- **`stack-layout`: a seeded stack of cards** (KAZOKU-UI-10). `stackLayout(count, { messiness, seed, depth, top, edge })` gives each card of a stack its nudge and turn, from neat to messy, the same for the same seed, and a card put on top moves none of those under it. It reproduces toranpu's `pileLayout` (`top: true, edge: 0.012`) and fuda-cards' `stackLayout` (the defaults) number for number, so both can import it. Numbers only, no DOM.
- **`blur({ freeze: true })`** (KAZOKU-UI-26). A renderer view can keep the frame it was showing as its picture when it lets go: the frame is drawn once more and read from the canvas in the same task, so no other picture shows between the live view and its still and no scene is built again. The next `focus()` drops it.
- **The renderer lets the context go after a blur** (KAZOKU-UI-27). With no view in focus after `blur()`, the shared renderer releases its WebGL context after `releaseMs` (30 s), as it does for a view out of sight; a `focus()` before then keeps it, and a later one makes it again.
- **`bodyRoom` for the print part** (KAZOKU-UI-77). `bodyRoom(options)` returns the width and height in millimetres of each page's body for the options a sheet will be built with, measured on an empty copy laid out out of sight, so a picture can be drawn to fit. The Name line now shrinks (to 24 mm, or 20 mm in the normal type) before a long title wraps, so the Name box stays beside the title. The print guide says how to size a picture to the body.
- **Release notes from `scripts/release-notes.ts`** (KAZOKU-UI-7). The reusable release workflow takes the GitHub release's notes from `scripts/release-notes.mjs`, or from `scripts/release-notes.ts` when there is no `.mjs`, instead of generating them.
- **Smaller header gap on a phone** (KAZOKU-UI-66). `family.css` reserves 10.5rem for the header's words below 700px wide instead of 12.5rem (the longest family pitch with a name line measures 162px at 320px wide), so the gap under the title is two rem smaller. A page can still set `--intro-room`.
- **Help script leaves pictures alone** (KAZOKU-UI-21). The family template's Help script no longer asks for a frame on every change of the page: a change inside an svg, or anywhere that is not a help row or adds nothing marked, is ignored.
- **Upright auto-turn** (KAZOKU-UI-160). A view can ask to stay the right way up while it turns by itself: `upright` on `<kazoku-view-controls>`, or `upright: true` for `createViewController` and `carryControls`. Angle and Tilt turn about one axis at a time, Tilt swings back at least 10 degrees before a pole, All turns the angle only, and nothing rolls unless the reader chose Roll. Off by default.
- **`checkGestures` for a view whose Fit is not zoom 1** (KAZOKU-UI-158). The `startZoom` option says where the view fits; every zoom the check uses is a multiple of it, and the moves are made at 3 times it unless `zoom` says otherwise.
- **hako-devices pitch in Japanese** (KAZOKU-UI-56). The footer line says スマートフォン for phones (電話 read as a landline) and 3Dビュー for 3D views; `FAMILY_TEMPLATE_VERSION` is 2026-12-12.
- **Pages deploys in its own job** (KAZOKU-UI-159). `pages.yml` builds and uploads the site in one job and deploys it in a second job that needs the first, so `deploy-pages` no longer looks for the artifact before it is listed.

## [1.4.0] - 2026-12-11

- **Shared development tooling** (KAZOKU-UI-177). Family packages can extend `@johnmorrisdotca/kazoku-ui/biome.json`. The family template includes Biome, Vitest coverage floors, Playwright screenshots and axe checks, and pnpm release-age and install-script settings.
- **Isolated release publishing** (KAZOKU-UI-176). The reusable release workflow checks and packs the package in a read-only job. A separate job verifies the transferred tarball and publishes it to npm using the bundled npm version from a pinned Node release.

## [1.3.3] - 2026-12-09

- **The family AGENTS template says why and when for each rule** (KAZOKU-UI-168). `templates/AGENTS.md` is rewritten above the marker so each rule gives its reason and when it applies; the marker, the Facts block, the placeholders and the repo's own text are unchanged. A copy in a package repo takes the text above the marker again.
- **The page header and the view controls keep their least height until their script runs** (KAZOKU-UI-169). In `family.css`, with scripting on, an undefined `<kazoku-page-header>` takes 48 px (72 px at 640 px wide or less) and an undefined `<kazoku-view-controls>` takes 108 px (148 px at 640 px wide or less), the least they have once defined. A bar with `layout="horizontal"` takes the height its own width gives it once defined (220 px up to 439 px wide, 168 px up to 1039 px, 116 px above), by a container query. A test holds the script at three widths in two browsers and measures that nothing below moves. A package that kept its own copy of this (fuda-cards, hako-devices) deletes it.
- **A page's first frames no longer stall for seconds in a test, once a package takes `SOFTWARE_GL_ARGS`** (KAZOKU-UI-170). The auto-turn that "began 2 seconds late" was not skipped by the controls: with a copy of the four old arguments (no `--disable-gpu-rasterization`) the first render of a card stalled the page for about 2 seconds, and nothing can draw then. The check-standard list has a new item, `software-gl`, that names a config or e2e file with such a copy (fuda-cards, hako-devices, senshu-jerseys and uchusen-rockets had one).
- **Zooming leaves the angle alone, held by the gesture check** (KAZOKU-UI-171). `checkGestures`' wheel-zoom now starts from a turned and tipped view and fails if Ctrl, Command or Alt with the wheel changes the yaw or the tilt. The 1.4 degrees seen in senshu-jerseys was the turn that the pointer's arrival started, before the test paused it. Alt with the wheel zooms in Chromium and WebKit under Playwright (KAZOKU-UI-172), and the docs keep the gesture.

## [1.3.2] - 2026-12-09

- **The footer says "© John Morris" again.** `familyFooter` puts it back after the licence link, as the family template had it before 1.3.0.

## [1.3.1] - 2026-12-09

- **The Menu keeps its place until its script runs.** In `family.css`, a `<kazoku-menu>` that is not yet defined takes a 48 px box and hides its children (when scripting is on), so a slow script no longer shows the links inline and then moves the page; a page without script still shows them. A header test holds it in three browsers.
- **The README's family block is about a quarter shorter** (about 7,000 characters, from about 9,600): each package keeps its repository link, its demo link and its kana, with a few words in place of the longer line. The longer `FAMILY_PITCH` is unchanged and still feeds the footer's tips. Packages get the new block the next time they run `kazoku-family-readme`.

## [1.3.0] - 2026-12-09

- **The family list is checked against npm.** `familyMissing(names)` and `FAMILY_NOT_SITES` come from `@johnmorrisdotca/kazoku-ui/family-template`; `pnpm check` runs `scripts/check-family-list.mjs`, which fails when a package published under `@johnmorrisdotca` is missing from `FAMILY`. The count in each footer and README is `FAMILY.length`.
- **A full-screen detail view: `detail-view`** (`<kazoku-detail-view>`), new subpaths `@johnmorrisdotca/kazoku-ui/detail-view`, `/element` and `/define`, with a guide in English and Japanese ([Detail view](docs/guides/detail-view.md)) and a demo page (`detail.html`). The subject (a drawing) is the first and largest thing: on a wide screen two panes, the subject as large as the height allows with a slim player under it, and on the right the header (title, a line, marks), tabs and a panel that scrolls by itself; on a phone the subject full width on top, shrinking into a small sticky header as the page scrolls. The page gives the parts in slots (`subject`, `player`, `title`, `subtitle`, `badge`, and any number of `tab`s); the element sets `--kazoku-subject-width`, `--kazoku-subject-height` and `--kazoku-subject-size` for the page to size its drawing by, keeps the keys (← → for the neighbouring item, Esc, and arrows, Home and End on the tabs), makes the rest of the page inert while open, and sends `kazoku-detailclose` (cancelable), `kazoku-detailstep`, `kazoku-detailtab` and `kazoku-detailchange`. It never touches the address; the guide shows how a page keeps `?open=` there so Back works. Backwards compatible: a new part.
- **Recent searches** for an existing search input. `<kazoku-recent-searches>` remembers submitted queries on the device, filters them as the reader types, and provides keyboard replay, individual removal and Clear all. See the [recent searches guide](docs/guides/recent-searches.md).
- **Furigana for kanji names and labels** (KAZOKU-UI-163). The `/ruby` helper and `<kazoku-ruby>` element use the supplied per-character readings when the split is complete and the whole reading otherwise. See the [English guide](docs/guides/ruby.md) and [Japanese guide](docs/guides/ja/ruby.md).

## [1.2.0] - 2026-12-09

- **The family's look is one part of kazoku-ui, and no package copies a shared file any more.** New subpaths, each documented in the new guide [The family's look](docs/guides/family-look.md) and shown in the demo's [family-look](https://johnmorrisdotca.github.io/kazoku-ui/family-look.html) page:
  - `@johnmorrisdotca/kazoku-ui/family.css`: the demo-site stylesheet, from the newest copy (the Menu rows, the current-page tab, the unselectable buttons), with the older two-button `.lang` chooser kept for a header written before the Menu; and `@johnmorrisdotca/kazoku-ui/family-style` (`familyCssPath`, `copyFamilyCss`, `buildFamilyParts`), with the commands `kazoku-family-css` and `kazoku-parts`.
  - `@johnmorrisdotca/kazoku-ui/family-template`: the header, footer, `<head>` lines, the list of the family and the help and cloth script, from `templates/family-template.mjs`, with Nanori added to the list. `familyHeader` takes a new `settings` option: rows of a package's own, inside the Menu's settings.
  - `@johnmorrisdotca/kazoku-ui/family-readme` and the command `kazoku-family-readme`: the README's family block.
  - `@johnmorrisdotca/kazoku-ui/docs-site` and the command `kazoku-docs-site` (`build`, `check`, `size`): the documentation site generator, from the packages' `scripts/docs-site.mjs`. `marked`, `typescript`, `esbuild` and `pagefind` are optional peer dependencies of it; kazoku-ui still has no runtime dependency.
- **The must-have list accepts the move** (`STANDARD_VERSION` 2026-12-09). `family-files` passes with no copy in the repo and kazoku-ui 1.2 or later; `docs-site` passes with the `kazoku-docs-site` command.
- `templates/family.css`, `templates/family-template.mjs` and `templates/family-readme.mjs` are gone: they are these parts now.

## [1.1.0] - 2026-12-07

- **One Menu for a page's settings** (MODULES-1920). `<kazoku-menu which="menu">` is a page's one Menu: the button says Menu (メニュー), then a chevron that turns over while the panel is open. Every menu now closes when the focus leaves it with Tab, keeps its panel inside the window, gives an `aria-current` on the element to its button (which then looks pressed), and names its parts `opener` and `panel`. The family template (`templates/family-template.mjs`, 2026-12-07) puts the language picker, the table cloth, the theme switch (each on a labelled row), Help, GitHub and npm in that Menu, with the page links as pills beside it (a link with `group: "resources"` goes in the Resources menu, and `current` marks the page being read); it lists Kamon Crests. The family's `family.css` and `family-readme.mjs` are now kept here too (`templates/`), so a package copies all three from one place. Tests: `test/menu.test.ts`, `e2e/menu.demo.mjs` and `e2e/family-header.demo.mjs` (the Menu's rows, its choices kept, Escape, the focus leaving, the panel inside the window on a phone and a desk, English and Japanese).

## [1.0.0] - 2026-12-03

This is the first stable version. It changes no behaviour of 0.55.0. From here the package follows semantic versioning: a patch fixes, a minor adds parts, subpaths, elements, attributes, events, properties, exports, labels, custom properties and options without changing what exists, and a major removes or renames anything public or breaks it, a changed default included. What is public: every export of every subpath and the installed commands, the custom element tags with their attributes, properties, methods, events and slots, the CSS custom properties (`--kazoku-*`, `--kui-*`), the `::part()` names and the `.kazoku-*` classes of the print part, and the address, storage and label keys. A public name is never removed or renamed before a major version. To keep the parts exactly as they are, pin an exact version: old versions stay on npm and on the CDN.

### Changed

- **Versions.** The semantic versioning rules and the list of what is public are in the README's *Versions*, in `CONTRIBUTING.md` and in the upgrading guide (English and Japanese). No code changes.

## [0.55.0] - 2026-11-28

- **The time scrubber takes instants, down to a minute** (MODULES-1911). A `from` or `to` with a time (`2011-07-08T15:29:00Z`), or the new `instant` attribute, makes a range of instants: `value`, the field and the address take a time too, the Hour and Minute scales join Year, Month and Day, and the track shows only what the range holds. The time of day (UTC) shows in the field and the spoken value at the new scales, and at every scale when the range is under three days. `kazoku-timechange` gains `instant`. A range of whole days behaves as before. New in `time-scrubber`: `parseInstant`, `isoInstant`, `clockText`, `hasTime`, `dayStart`, `INSTANT_SCALES`, `HOUR_MS`, `MINUTE_MS` and `SHORT_RANGE_MS`; the `stepBy`, `windowFor`, `momentAt`, `applyMove`, `ticksFor`, `fieldText`, `valueText` and `scaleOf` functions take an extra last argument for it.

- **A body's name stays on the face it is written on** (`body-label`). A name wider than the facing side ran over the limb, so the body hid its ends (a planet showed only the first letters, and a letter stuck out of a small moon). One copy of a name now covers at most 64 degrees (`BODY_LABEL_FACE_WIDTH`, new in `body-label`), and a longer word is made smaller until it fits.

## [0.54.5] - 2026-11-26

- **A page with the frame no longer zooms on a quick double tap** (MODULES-1827). On an iPhone, tapping a button twice quickly zoomed the page in, in every family package's demo. `<kazoku-page-header>` and `<kazoku-page-credits>` (every demo page has one, the embed page the credit line) now set `touch-action: manipulation` on the document, once for however many frame elements the page has, from a script through the DOM (so a `style-src 'self'` policy does not stop it), and put it back when the last one leaves. Every button and control under the document is covered, the package's own as well as the kazoku-ui parts; pinch zoom, scrolling and panning are unchanged. A page that sets its own `touch-action` on the document is left alone. The family's `demo/family.css` is not edited: it is held to a hash in each package, and the frame is the one part every demo has. Tests: `e2e/page-frame.demo.mjs` (the document's computed `touch-action` on the frame's demo pages, a button added late is covered, and two quick taps press twice with the scale at 1; a browser under test cannot do the double-tap zoom itself, so it fails before the change on the computed style). English and Japanese guides.

## [0.54.4] - 2026-11-25

- **A view's still takes `data-still-size` from the element round its stage too** (MODULES-1834). 0.54.3 read the attribute from the view's host only, but a custom element puts it on itself, not on the stage in its shadow root (wakusei-planets carried this as a patch of 0.41.0 for that reason). The renderer now looks at the host, then each ancestor, going up out of shadow roots to the element that holds them; the nearest value that is a number above 0 wins. `stillAskedFor(host)` is exported from `/renderer` (with the type `StillNode`). Tests: `test/renderer.test.ts` (the climb, the nearest wins, a loop ends) and `e2e/renderer.demo.mjs` (a stage in a shadow root takes its element's value).

## [0.54.3] - 2026-11-25

- **A view's still is made at the size its host asks for** (MODULES-1834). The shared renderer made every still at the one `stillSize` of its options and ignored `data-still-size`, so a body drawn 1,593 CSS pixels wide was a 160 pixel picture blown up (wakusei-planets sets `data-still-size` from its `still-size` attribute, and the site's size-compare page was pixelated). The renderer now reads `data-still-size` from the view's host when the still is asked for: the long side of the still in pixels, a number above 0, held to 16 and to `MAX_STILL_SIDE` (2048, about 4.2 million pixels, inside `MAX_PIXELS`) and to the renderer's `maxSide`; a host with none, or a value that is not a number, gets the renderer's own `stillSize`, as before. Stills are kept under `key` at the renderer's own size and `key@side` at any other, so one thing at two sizes is two pictures and the byte budget counts both. `stillSideFor` and `stillKeyFor` are exported from `/renderer` with `MAX_STILL_SIDE`. Tests: `test/renderer.test.ts` (the reading and the key) and `e2e/renderer.demo.mjs` (a still at 640, then 800, then none: 640, 800 and the renderer's 320 pixels, each its own cached picture).

## [0.54.2] - 2026-11-23

- **The search box's Home and End test checks the caret in WebKit on a Mac too** (KAZOKU-UI-150). Safari on a Mac moves the caret to the start and end of a line with Control+A and Control+E, not Home and End, so that test skipped the caret check there. It now presses the browser's own keys on every platform and checks the caret each time, and still checks that the box leaves Home and End to the browser. Tests only; no change to the package.

- **The wheel test aims at the part of the view that shows** (KAZOKU-UI-99). `e2e/view-controls.demo.mjs` "the wheel moves a zoomed view..." aimed the pointer at 70% across and 50% down the view's whole box, so when the page's scroll left part of the view outside a phone's window the point could be outside the window and not over the view (CI saw this on webkit-phone). It now aims inside the part of the view that is in the window. Tests only; no change to the package.

- **The kit's heavy software-drawing test runs alone** (KAZOKU-UI-97). `e2e/software-drawing.demo.mjs` draws in software for about 19 s, and a test in another worker (the manual save-image one) ran out its 5 s while the two shared the CPU. The test now has a Playwright project of its own, `software-drawing`, that depends on the four others, so it runs after them with nothing else running; CI runs it as a job of its own (`--no-deps`). No wait was lengthened. Tests and CI only; no change to the package.

## [0.54.1] - 2026-11-21

- **A lost WebGL context that the browser never gives back is made again** (MODULES-1499). The shared renderer waited for `webglcontextrestored` for ever: on a phone that lost the context (iOS Safari under memory pressure), the view stayed black, nothing drew again, and a page's own labels stayed where the last frame left them. After `restoreMs` (new option, 3000) it now lets the lost context go, makes a new one and builds the focused view's scene on it, then tells `onContext("restored")`; a context that cannot be made is tried again after twice as long, up to three times, then `onContext("unavailable")`. A tab hidden at the time is rebuilt when it is seen again. Also fixed: once a context could not be made with three.js already loaded, every later try failed at once with the same stale error (the pending-creation promise was cleared before it was stored). Two e2e tests in `e2e/renderer.demo.mjs` (a context never restored, and one that cannot be made again) failed on 0.54.0. Backwards compatible: a browser that restores the context in time never reaches the new path.

## [0.54.0] - 2026-11-17

- **Six source files are smaller** (MODULES-258). Types, markup, key chords and a picture-shift helper moved out of `search-box/element.ts`, `view-controls/element.ts` and `controller.ts`, `embed-panel/element.ts`, `renderer/renderer.ts` and `testing/gestures.ts` into files beside them. Nothing changed in behaviour or in the exports: `docs/API.md` is the same, and each moved type is still exported from the file it was in.

## [0.53.0] - 2026-11-17

- **`checkGestures` can read a view that binds its own controller** (MODULES-1516). A page whose views each make and bind their own controller, with no `<kazoku-view-controls>`, no `carryControls` and no event, could not be checked: the check read the state and the events from an element. The new `controller` option names the page's controller as a path from `window` (`{ controller: "views.earth" }`; it can be the controller or an object that holds it as `controller`). The check reads `controller.state` and sets the view with `controller.set`; with no events there is no change-reason check, and everything else, the picture check included, is the same. Pages with a bar or `carryControls` are unchanged. A new demo page, `own-controller.html`, and a browser spec. Backwards compatible.

- **The search box's keyboard tests pass in WebKit on a Mac** (KAZOKU-UI-150). They failed there for two reasons that are Safari's own behaviour, not the box's: it leaves buttons out of the Tab order (Option+Tab reaches them, in the same order), and Home and End scroll the page instead of moving the caret. The tests now use Option+Tab on a Mac's WebKit, and check that the box leaves Home and End to the browser. Tests only; no change to the package.
- **The search preview's Japanese test passes under load** (KAZOKU-UI-157). It moved down a row before the answer to the typed query was drawn (an earlier draw, and the demo asking the old query again in Japanese, had come first), so the new answer then cleared the highlight, and it read the pane's name while the pane was hidden. The test now waits for the answer to its own query and reads the name once the pane is shown. The component was right; only the test changed.

## [0.52.0] - 2026-11-17

- **A time scrubber and date field for the replay bar** (KAZOKU-UI-156). `<kazoku-time-scrubber>` (`@johnmorrisdotca/kazoku-ui/time-scrubber`, with `/element` and `/define`) is a date slider that goes from years down to days: Year, Month and Day scales decide how far an arrow key steps (Page Up and Page Down step the next coarser scale, ten years at Year) and how much of the track a drag covers (the whole range, the current year, the current month). Home and End go to the ends of the range. It is a `role="slider"` with the date in `aria-valuetext`, works with a mouse, a finger or a pen and needs no hover, and has a date field that reads `2026-11-17`, `2026年11月17日` and a year or month alone, and refuses a date that does not exist. The day and scale can be kept in the address (`date`, `date-scale`). It reports `kazoku-timechange` (`{ value, date, scale, reason }`); the page applies it. `<kazoku-replay-bar scrub range-from range-to date>` puts it on a line under the buttons, and moving it never plays, pauses or restarts the replay. English and Japanese words, a demo page `scrubber.html`, and guides in both languages. Backwards compatible: a bar without `scrub` is unchanged.

## [0.51.0] - 2026-11-17

- **A flat pan and zoom for charts and maps** (KAZOKU-UI-64). `@johnmorrisdotca/kazoku-ui/pan-zoom` holds a view `{ x, y, zoom }` for a flat chart: one finger or the mouse drags both ways, two fingers pinch about their middle, the wheel zooms about the pointer (`wheel: "zoom"`, or `"modifier"` for Ctrl or Command only), arrows pan, `+` and `-` zoom and `Home` resets, with `minZoom` and `maxZoom` of the page's choosing (a sky can use 0.6 to 60). It draws nothing; the page maps the view onto its own projection. Not yet in the address. Guide in English and Japanese.

## [0.50.0] - 2026-11-17

- **`checkGestures` checks a view that carries its own hands** (KAZOKU-UI-84). A view whose element calls `carryControls`, with no `<kazoku-view-controls>` on the page, is now checked like one with a bar: with no bar bound, its element sends `kazoku-viewchange` (it does not bubble) and has `controller`, `state` and `pause` (each only if the element has no property of that name; taken off on `unbind`). `checkGestures` reads the element itself when the page has no bar, and `controls` can name it. Backwards compatible.

- **The shared ground check turns Auto-turn by an angle, not for 1.5 seconds** (KAZOKU-UI-67). `checkFollowsTheHand` in `templates/e2e-ground.mjs` started Auto-turn, waited a stopwatch 1.5 s and paused, so a busy machine that drew slowly turned the ground less than `min`. It now reads the controller's yaw on every frame (the wrap at 180 degrees followed), pauses in the same call once the view has turned by `turnDegrees` (15; the old second and a half was about 9) and fails with the angle if that never happens within the timeout (30 s at least). `min` is unchanged. The template is shared: each package copies the new file when it is next touched.

## [0.49.0] - 2026-11-17

- **Parts follow the page's language while it is open** (KAZOKU-UI-82). `<kazoku-wide-toggle>` read its language only when it connected and when its own `lang` attribute changed, so a page that switched with `<html lang>` kept the old label (Wide, not ワイド). It now watches `<html lang>` and the `kazoku-languagechange` event. The same gap is closed in the view controls, speed buttons, replay bar, options window, menu, theme switch, save-image, collection picker and search box; page frame, embed panel and the interface parts already followed. A part with its own `lang` attribute keeps it. The demo no longer copies the picker's choice onto the toggle and theme switch. Backwards compatible.

- **`wideCss()` keeps a capped view at the full width** (KAZOKU-UI-83). In Wide, when `maxHeight` (80vh) held the 16:9 view's height down, the view's width followed (1280 px of a 1440 px page, at the left). The view now has `width: 100%`, so it stays the page's full width and is wider than 16:9 when the cap holds it. A package that added `[data-wide=on] .kazoku-stage > .kazoku-view { width: 100% }` for this can drop it. Backwards compatible.

## [0.48.0] - 2026-11-18

- **A long answer keeps going as the reader scrolls** (KAZOKU-UI-154). A narrowed search box group of any length (ten thousand rows is fine) draws the next window of 20 under the rows already there, with nothing above it redrawn, when the reader scrolls within about 160 px of the end, when the highlight comes within three rows of it, or when Page Down runs out of drawn rows; Page Down and Page Up move a popup's height of rows (Home and End stay with the caret). A count line, `Showing 40 of 9,812` (new word `showing`, English and Japanese), sits at the bottom while rows are left; each row of a narrowed group longer than one window has `aria-setsize` and `aria-posinset`. A press anywhere else on the page now closes the popup (a tap on plain text on a touch screen does not move the focus). Short answers are unchanged: no count line, no set size; Show more stays. Rows scrolled past stay drawn, so the page holds as many rows as the reader has reached. Demo page `search-long.html` (10,000 names); a browser spec on four projects. Backwards compatible.
- **The search box input can match a site's header** (KAZOKU-UI-153). Three custom properties set on `<kazoku-search-box>`: `--kazoku-search-height` (input height, default `48px`; the ends stay round), `--kazoku-search-focus-color` (default the ink) and `--kazoku-search-focus-width` (default `2px`). Left unset, nothing changes. English and Japanese guides; a browser test. Backwards compatible.

## [0.47.0] - 2026-11-13

- **The search box has row icons and a preview pane** (KAZOKU-UI-152). A row takes an `icon` (drawn 20 px square before its name, in a box of fixed size): a built-in shape (`disc`, `ring`, `star`, `dot`, `square`) with an optional colour, path data, a few characters such as a flag, or a picture's address; colours and addresses are checked. A row also takes a `preview` (`{ title, kind, facts, picture, pictureAlt, element }`, or a function that makes one), and the element takes `loadPreview(row, { signal, group })` for the rows that carry none. The highlighted row's preview is drawn beside the list on a popup 540 px or wider (arrow keys or a mouse over a row; the popup grows to about 672 px when there is room), and in a sheet on a narrower one, opened by a Details action at the end of each row (also on a touch screen) with a Back to results button; Escape closes the sheet before the popup. Nothing is asked for a row that is not highlighted; a quiet time (`preview-delay`, 150 ms) means rows passed with the arrow keys are not asked for; moving on aborts the call and a late answer is dropped; answers are kept by group, id and language (200, oldest used first); the pane keeps the last preview until the next is ready, dims it after 300 ms, and shows the row's name and a message when a call fails. The pane is a labelled region that describes the active cell, never takes the focus, and its buttons are for a pointer only. `preview="off"` turns it off, and a box with no previews is unchanged. Six new words (`preview`, `previewHint`, `previewLoading`, `previewFailed`, `details`, `back`); also exported: `createPreviewLoader`, `previewView`, `rowIconSpec`, `isSafeColor`, `isSafeImageUrl`, `clearPreviews()` on the element, and a new `info` action icon. The preview code is one module the box imports only when a row carries a preview or `loadPreview` is set, so a page without previews does not load it; the pane describes a row only once it shows that row, the open sheet is described to the box and its buttons are tab stops, a failed row is asked again only after another row, and an answer is checked and cut to length before it is kept. Built-in icon names are matched as own properties. A demo page, `search-preview.html`. Backwards compatible.

## [0.46.0] - 2026-11-13

- **The search box is compact by default** (KAZOKU-UI-151). A result is one line about 40 px tall: the name with the match marked and, under it, the `detail` in a smaller, quieter size (an ellipsis, never a wrap). A row's actions are icon buttons of one size (30 px) on the right, each with a tooltip and the accessible name `label row`; a toggle's star is an outline that fills when it is on. An action takes an optional `icon`: `"star"`, `"show"` (or `"eye"`), `"go"` (or `"arrow"`), `"dot"`, or the page's own path data, `{ path: "M4 12h16" }` (24 by 24 grid, checked, drawn node by node, never from markup); an action with no icon is a small text button, not a pill. A row too narrow for its actions keeps as many as fit and puts the last ones behind one More actions button (the arrows still reach every action). The kind chips are one 24 px row that scrolls sideways with a fade at each edge that has more, counts in a lighter weight; a group's heading is small with its count and See all N on the same line at the right. On a coarse pointer rows, icon buttons, chips and See all are 44 px. Keyboard and screen-reader behaviour is unchanged. One new word, `more` (`More actions`, `その他の操作`); also exported: `iconPaths`, `isSafePath`, `SEARCH_ICONS`, `actionsFit`. The roomy look is gone, with no `density` option: nothing needs it.

## [0.45.0] - 2026-11-13

- **A view is never drawn more than 30 times in any one second, on any screen.** The renderer's frame gate let a draw through when the last was a little under 1/30 s ago (a 2 ms tolerance, so a 60 Hz screen draws 30 and not 20). On a screen whose frames are 16 ms apart, such as a 62.5 Hz one, that tolerance let it draw every second frame: 31.25 a second. The gate now also keeps each view's last 30 draw times and holds a draw back until the 30th before it is a second ago (less the same 2 ms). A 60, 90, 120 or 144 Hz screen is unchanged.
- **The 30-a-second browser tests assert on the page's own timestamps.** They timed a window with the test's wait and counted the draws the page made, and a loaded runner ran the page a little longer than the wait (a frame's callback can run 70 ms after its timestamp). The page now records the timestamp of every frame and draw, and the test asserts no two draws are closer than 1/30 s (less 2 ms) and no 31 draws fall inside a second.
- **A search box action can be disabled, and the placeholder can be set** (KAZOKU-UI-149). An action takes `disabled` and `title`: it is drawn dimmed with `aria-disabled="true"`, the title is its tooltip and its accessible description, and Enter or a press does nothing and sends no pick. `<kazoku-search-box>` takes a `placeholder` attribute and property (left out, the word for Search as before). Backwards compatible. Also exported: `isActionEnabled`.
- **The search box speaks a toggle's change** (KAZOKU-UI-148). Pressing a toggle action (a key or a press) says `Favourite Mars, on` or `off` through the box's polite status line, in English and Japanese (`お気に入り 火星、オン`). Two new words, `on` and `off`; also exported: `toggleAnnouncement`.

## [0.44.0] - 2026-11-13

- **A grouped search box** (KAZOKU-UI-147). `<kazoku-search-box>` searches several kinds of thing at once: the page's `source` (`(query, { signal, group }) => groups`) answers with groups (`{ id, label, total, rows }`), the box draws a few rows of each with its count, a row of kind chips and "See all N" narrow to one group (drawn in windows of 20 with "Show more"), and each row carries up to three actions (a toggle such as Favourite keeps `aria-pressed`). Right and Left move across a row's actions with focus kept in the box (`aria-activedescendant` over a grid popup); Enter fires the first action; `kazoku-search-pick` carries `{ id, group, action, pressed }`. It never fetches and holds no data: calls are debounced, the previous one is aborted, and an older answer is dropped. Only what is shown is drawn, one draw for each answer, none for moving the active row. An optional `shortcut` (`/`, `mod+k`) focuses the box and never takes a key from another field. Pure helpers: `rank` (exact, prefix, word start, contains; case, accents, width and kana folded), `highlight`, `planLines` and `createSearchRunner`. English and Japanese words, light and dark, phone width, no motion. A new element rather than an extension of the collection picker, whose contract (a list handed over once, a chosen list) does not fit.

## [0.43.1] - 2026-11-13

- **The stills byte-budget test waits on the renderer, not on one long call** (KAZOKU-UI-146). On a hosted WebKit runner the test ran out its 30 seconds inside one call that made thirty pictures in a row, and the page was closed under it. The byte count is not what varies: a still's `bytes` is its decoded size, width x height x 4, the same in every browser. What varies is how long the pictures take in software. The test now starts them all, waits on the renderer's own count of pictures made (up to 100 seconds, with the count in the message), and has 150 seconds. It also checks that no still is wider than the side asked for, that each one counts width x height x 4, and that the list adds up to what the renderer reports, so a still twice the size fails.
- **Three more browser tests no longer fail on a loaded WebKit runner.** The sway test's view had no size, so a turn held for a view nobody can see could stay held; it now has a box in the corner of the window. The 30-a-second test read the clock and the draw count in two calls, so a frame or two fell between them; both come from one call. The renderer tests have 90 seconds, for software drawing on a hosted runner.
- **The Japanese page-frame guide imports `pageCreditsHtml` in its example.** The English guide already had the line; the Japanese one did not, so the example did not run as written.

## [0.43.0] - 2026-11-12

- **A collection picker** (KAZOKU-UI-116). `<kazoku-collection-picker>` searches a list the page passes in (`kind`, `id`, `name`, `group`, `keywords`) and keeps a chosen list the reader can add to, remove from and reorder. The search is one pass over a prepared line, so about 17,000 items stay in the browser's time. `kazoku-collectionchange` carries the ids in order. Labels in English and Japanese.
- **A view can drift a little while it is already moving** (KAZOKU-UI-127). `sway="gentle"` or `sway="more"` on `<kazoku-view-controls>`, or `sway` on the controller (`off` by default): while the view turns by itself or glides back to the middle, the picture drifts a little in angle, tilt, roll and position, on a few slow waves. The drift is not the angle the bar shows and it is not written to the address. A drag, a pinch or the slider fades it out, and it fades back in afterwards. Reduced motion turns it off. A still view asks for no frame.
- **One Settings button opens the page's own controls** (KAZOKU-UI-85). `<kazoku-menu>` is a 48 px button. `which="resources"` names the other menu. The page puts its language picker, theme switch and links inside, and they keep their own address and store. Escape, Close, or a press outside closes it. On a phone the panel is a sheet from the bottom.
- **The autoplay count waits for a quiet window** (KAZOKU-UI-143). A busy moment can report two callbacks before the frame mark arrives, so the count is taken again until a window shows one callback, one change and one frame waiting. A loop that really asks for two frames in one page frame never has that window.
- **A release does not repeat a check CI already passed** (KAZOKU-UI-144). `reusable-release.yml`, when `require-ci-workflow` names a workflow that has succeeded on this exact commit, skips the check and the freeze and builds, tags and publishes. A failed (or timed out) run with no green one refuses, as before: no package publishes a red commit. When no run has finished, one was cancelled, or the runs cannot be read, the check and the freeze still run. On 2026-11-12 the freeze step alone took 15 minutes after CI had passed.
- **Review fixes** for the collection picker and the drift: a picker moved on the page keeps one field and one list; its rows' Up, Down and Remove name their item to a screen reader (`Remove Mars`); after a move or a remove the keyboard stays on that item (or the row now in its place); the suggestions' rows are presentation, so the options are the listbox's own. With `sway`, the state `onChange` and `kazoku-viewchange` carry is the drifted picture, and the guide and the TSDoc say a page that adds up changes between frames reads `controller.state`.

## [0.42.0] - 2026-11-12

- **A double press can be switched off, or taken by the page** (KAZOKU-UI-121). A double-click or a double tap still zooms to 2× about that point and back to 1×. `double-press="off"` on `<kazoku-view-controls>` or on an element that carries the controls, or `doublePress: false` to `carryControls`, or `doublePress = false` on the controller, leaves the zoom alone. Before the built-in step the view fires `kazoku-doublepress` (`DOUBLE_PRESS_EVENT`), which can be cancelled; `detail` is `{ x, y, zoom, next }`. `preventDefault` skips the built-in step, so a page can use its own stops instead of replacing `zoomAt`. A later change of `zoom-min` does not put a hand-set value back.
- **An immersive view takes the plain wheel and a finger drag** (KAZOKU-UI-142). `immersive` on `<kazoku-view-controls>` or on the element, `immersive: true` to `carryControls`, or `immersive` on the controller: a plain wheel zooms about the pointer, and a finger drag turns and tips instead of scrolling the page. A bar bound to the element follows the element's `immersive`. A sideways wheel with no `deltaY` is left alone. Ctrl, Command, Alt or Shift with the wheel is unchanged. `checkGestures(page, view, { immersive: true })` checks the plain wheel as a zoom and Shift and the wheel as a move, so a test does not name `wheel-pan` as lacked. A later change of `zoom-min` does not put a hand-set value back.
- **The release job stops at two hours** (KAZOKU-UI-110). GitHub's own limit is six hours. The job now ends at 120 minutes: twice the slowest release job seen (38 minutes for the whole job on 2026-11-12, so an upper bound on its freeze) plus the 35-minute install worst case, rounded up.
- **A child's info box does not leave one kana alone on the next line** (KAZOKU-UI-88). Japanese in the info box breaks at a space, not between kana, and a child's sheet gives each fact a wider column so a phrase fits on one line. A phrase too long for its column still breaks, so it never runs out of the box.
- **The clock is checked against the page's own date in two time zones** (KAZOKU-UI-119). The control bar's moment and its date field are the device's own time, from the page's `Date`. One browser test opens a known moment and reads both, in America/Vancouver and in Asia/Tokyo, and checks them against `new Date` worked out in the page.
- **A replay bar can leave out Repeat, and name the back button** (KAZOKU-UI-90). `no-repeat` does not draw the Repeat button, and a repeat is never reported. `back-label` is the text of the button that goes back to the start. Setting `no-repeat` on a bar that is already looping drops the loop quietly.

## [0.41.1] - 2026-11-12

- **A bound bar keeps a view the element shows itself** (KAZOKU-UI-136). `carryControls` returns `show(view)`. It writes that view onto the element's controller and does not call `onChange`. While a bar is bound, the element sends `kazoku-viewshow` (`SHOW_EVENT`) and the bar takes the same yaw, tilt and zoom without sending `kazoku-viewchange`, so the bar's next change no longer snaps back to the old angle.
- **Space is let go, and it leaves a button and an editable alone** (KAZOKU-UI-126). A missed keyup (the window blurs, or the tab hides) no longer leaves Space held. Space in `contenteditable=""` or `contenteditable="plaintext-only"` is typed. A focused button inside the view keeps Space. A view that sits inside a link or a button still takes Space.
- **A view made out of sight draws nothing** (KAZOKU-UI-128). A new live view starts from its rectangle, not as on screen. `focus()` on a view scrolled away asks for no frame until the view meets the window.
- **The release freeze step installs Chromium through the bounded action** (KAZOKU-UI-110). `reusable-release.yml` ran `playwright install --with-deps chromium` with no time limit before a package's freeze test. It now calls `.github/actions/playwright` at `v0.41.0`, by repository and tag, because the workflow runs in the caller's checkout. A package gets this when it moves its pin to the release that carries it.
- **Japanese wording, from a native-level read of every label** (KAZOKU-UI-13). View controls: the move buttons say `左へ動かす` and so on (they were `左へ`, the same as the turn buttons), Fit is `全体表示` (the guides and the gestures line already said so), `ズーム倍率 1×、全体表示に戻す` uses 、 in Japanese, the gestures line names the keys `+` and `-` in half width, and Slow, Medium and Fast are `遅い`, `標準`, `速い`. Options window: Collapse is `折りたたむ` (it was `しまう`). Page layout: `ページの幅` and `標準` (it was `ふつう`). Embed panel: Search is `検索`, and the copy fallback reads `コードを選択して、手動でコピーしてください。`. Print: `なまえ：` with a full-width colon, `{row} だんめ、{column} れつめ` and `すみの しるしに そって きります。`. Interface: Slower and Faster are `速度を下げる` and `速度を上げる`, Back to now is `現在の時刻に戻す`, Realistic is `写実的` and a paused clock says `一時停止中`. The clock shows `2026年11月10日 21:14` in Japanese, with a space where English has a dot. Demo pages and the guides follow. `docs/labels.md` holds the new words.
- The Yale Bright Star Catalogue is `イェール輝星星表` in the source comments, the Japanese data door guide and the data door test, as the demos already had it.

## [0.41.0] - 2026-11-12

- **Browser runs in CI's own Playwright image, several at once** (KAZOKU-UI-139, KAZOKU-UI-141). `kazoku-ci-image [--cpus 3] [--memory 8g] -- <playwright arguments>` (also `kazoku-browser-queue ci-image`, and `runCiImage` from `/testing`) runs Playwright in `mcr.microsoft.com/playwright:v<lockfile version>-noble` in a container fenced to its CPUs and memory: the repo's files are copied in (never the Mac's `node_modules`), it installs from the lockfile, builds as CI does, runs Playwright, copies `test-results` out (into a folder of each run's own), returns the exit code and removes the container. The queue gains slots: one native slot as before, plus image slots set in `~/.config/kazoku-ui/browser-slots.json` (`{ "native": 1, "image": 4 }`; without the file a machine has no image slots and nothing changes). Each kind has its own line and its own ticket folder (`queue`, `queue-image`), so a run on an older kazoku-ui never waits behind an image run; a slot above a lowered count that is still held counts against the limit; `.env*` files are never copied in; a failed tar stops the run. `status` shows every slot and its holder, `first <folder> --image` puts one image waiter first, and a dead holder frees its slot. `acquireBrowserLock({ kind: "image" })`, `browserSlots`, `browserSlotStatuses`. Guide in English and Japanese, the agent template's line, and tests.

## [0.40.2] - 2026-11-12

- **Safari's trackpad pinch no longer zooms the whole page** (KAZOKU-UI-140). Safari sends a pinch as `gesturestart`, `gesturechange` and `gestureend`, not as Ctrl and the wheel, and the view did not take them. They are now prevented over a bound view, and the gesture's scale zooms the view about the fingers (a touch pinch, which the pointer events already carry, is only prevented; a `gesturechange` with no `gesturestart` does nothing). Ctrl or Command and the wheel (Chrome's pinch) was already the view's at every zoom and is unchanged. Guide in English and Japanese, and e2e tests.
- Japanese wording in the address state and view controls guides, from the Japanese review of 0.40.1: the readings switch's list of values, the turn held by a hand, Centre, the zoom readout and the wheel at the zoom's limits, `data-level` and the `zoom-slider` part. The words are the guides' own from here on: 上限 and 下限 for the zoom's limits (端 only for the edges of a move), 絵 for a picture, 指定がない for a value not given.

## [0.40.1] - 2026-11-11

- **The README is shorter** (64,126 characters, past `docs:check`'s 64,000; npm cuts at 65,536). Its view controls section keeps the summary, the gestures, the layouts picture, the plain HTML example, the event and the essential attributes, and links the guides for the rest; what only the README said (Centre's move, the readout's announcement, the wheel at the end of the zoom, `data-level`, the `zoom-slider` part) is now in the view controls guide, in English and Japanese. The event's `reason` lists `centre`. The README is now 45,915 characters.
- **The direction, the axis and the tilt and roll directions from the address are written to their attributes** (KAZOKU-UI-137), as the pace is since 0.40.0 (KAZOKU-UI-135). A page opened with `?direction=left&axis=tilt` turned left about the tilt but its `direction` and `axis` attributes still said the page's start, so a page that reads them saw the wrong choice. They are now written when the controls start, marked as the element's own write, so the page's start stays its own (Right on the angle is still the start and leaves the address). One helper writes every such choice. The page's own start is kept apart from the attribute: a change of `speed` once worked the start out again from `direction`, which by then could hold the reader's choice (a press, or now the address), so the reader's choice became the page's start; the page's own `direction` is now remembered as the page set it. `left`, `right` and the axes are read in any case and with spaces round them, as `readings` is, and a value that is neither is not written. Guides in English and Japanese, the README, and e2e tests for each.

- **`?readings=no` means off** (KAZOKU-UI-138). `parseReadings` took any value it did not know as on, so `?readings=no` or a typo turned the kana readings on. Now `on`, `1`, `true`, `yes` and the bare key (`?readings`) are on, `off`, `0`, `false` and `no` are off (any case, spaces round them ignored), and any other value says nothing: `readReadings` then goes on to the reader's kept choice on the device, else off. Guides in English and Japanese, and a test of each value.

## [0.40.0] - 2026-11-11

- **The family's readings switch has one spelling: `?readings=on`** (KAZOKU-UI-130). `@johnmorrisdotca/kazoku-ui/address-state` gains the key for a page's ふりがな (furigana, the small kana readings beside kanji): `READINGS_KEY` (`readings`), `readReadings({ search, storage })` (the address first, then a press kept on the device, else off), `readingsParams(on)` for the address, `keepReadings(on)` for the device (`kazoku-readings`), and `parseReadings`. The interface words gain `readings`: Readings, and ふりがな in Japanese. Each package draws its own switch with its display options, shows it only where there is kanji to read, keeps only a press on the device, and writes the choice to the address only while the switch is shown. The first user is hoshi-stars. Guides in English and Japanese, and unit tests.
- **A pace read from the address is written to the view controls' `pace` attribute** (KAZOKU-UI-135). On a page with `pace="1440"`, a link with `?pace=1` opened on 1× but left the attribute saying 1440, so a page that reads the reader's choice there (as the docs say) had the wrong pace after a reload. The address's pace is now written to the attribute when the controls start, as a press is, and the page's own start stays the value the page set (so 1× is still kept in the address). Two e2e tests: a fresh element at 1440 opened with `?pace=1`, and the demo's own controls opened with `?pace=0.5`.

## [0.39.0] - 2026-11-11

- **Credit lines can carry links: the embed panel's and the page frame's** (KAZOKU-UI-134). The panel's `credits` also takes its pieces, a text or `{ text, href }`, or a function of the choices that returns them (anything else gives no credit); `<kazoku-page-credits>` takes the same pieces through its `credits` property (one list, or `{ en, ja }`) or the new `credit-parts` and `credit-parts-ja` attributes (JSON), and `pageCreditsHtml` writes them for a build, links in the no-script text too. A licence and its source can each be a link (CC BY asks for the licence's address). Only an http, https or relative address links; javascript:, data:, vbscript: (any case, any leading space) show as text. Each link is the `credit-link` part and opens in a tab of its own (`target="_blank"`, `rel="noopener noreferrer"`), so a credit in someone else's frame never takes the frame away. The panel makes the credit's nodes again only when what it says changes, so a focused link keeps its focus. The rule is one module, `src/shared/credit-parts.ts`, for both. A plain text works as before.
- **Short status messages in Japanese end without 。** (KAZOKU-UI-132). The family template's builder said リンクをコピーしました。 ("Copied the link.") beside the panel's コピーしました ("Copied"); its two copy messages now end without 。, as the panel's do. `templates/family-template.mjs` is FAMILY_TEMPLATE_VERSION 2026-11-11b: a package takes it by copying it and recording its new hash.
- **The must-have list checks the Playwright image** (MODULES-1036, `templates/check-standard.mjs`, STANDARD_VERSION 2026-11-11b). A new item, `playwright-image`: every workflow in `.github/workflows` that runs in `mcr.microsoft.com/playwright:vX.Y.Z` must name the version of `@playwright/test` that `pnpm-lock.yaml` pins, for every importer and catalog, since the image carries only that version's browsers. A bump of `@playwright/test` without the image now fails `pnpm check` with the tag to write (keeping the workflow's `-noble` or `-jammy`) and the importer, instead of failing in CI with "Executable doesn't exist". Comments are skipped, and so are tags that are not a whole version (`${{ }}`, `latest`, `v1.64`); the older one-line lockfile form is read, and an entry that is no version (`link:`) is said plainly. A package with no such image passes. Packages take it by copying the file and recording its new hash.

## [0.38.1] - 2026-11-11

- **A chosen pace of 1 is kept when the page starts at another** (KAZOKU-UI-133). The view controls left `pace` out of the address whenever it was 1, so on a page that starts elsewhere (chikyu's line globe opens at 1440, a day a minute) a reader's 1× was written as no pace and came back as the page's start. `formatAddress` takes the page's start pace (`startPace`, 1 by default) and leaves out only that, as it already did for the zoom and the direction; the element's start pace is its `pace` attribute as the page last set it, and a button press, which writes the attribute too, is the reader's choice and not a new start. Unit tests and an e2e.

## [0.38.0] - 2026-11-11

- **CI's browser jobs need no apt mirror** (KAZOKU-UI-100). The runner's apt mirror stopped answering on 2026-11-11 from about 13:50 UTC ("Temporary failure resolving archive.ubuntu.com"), and every browser job of every package failed in its setup before a test ran. The demo jobs (`ci.yml`) and the docs job (`docs.yml`) now run in Microsoft's Playwright image at the lockfile's Playwright version (`mcr.microsoft.com/playwright:v1.64.1-noble`), which has the browsers and their system libraries. `.github/actions/playwright` looks for the libraries first, the way Playwright checks them (`ldd` on the browsers' files), and runs apt only when one is missing, which in the image is never; it skips the browser cache there, runs without `sudo` (a container's job is root), and warns when a workflow's image and the lockfile name different Playwright versions. Outside the image it works as before. Free: Microsoft's image and GitHub-hosted runners cost nothing on a public repository.
- **The data door names licences in Japanese** (KAZOKU-UI-105, `templates/data-door.ts`; STANDARD_VERSION 2026-11-11 with the template's new hash). A source's licence may carry `nameJa`, its name in Japanese for a Japanese credit line (`UCAC4の利用条件`); an empty one is refused. Left out, the door translates the plain phrases it knows ("Public domain" パブリックドメイン, and now "Published for use with credit" 出典を示せば利用可) and an identifier such as "CC BY 4.0" stays. A package copies the template again, unchanged; hoshi-stars, chikyu-earth and wakusei-planets each have a branch with the copy. The page frame's footer and the layers panel's list of sources (`src/shared/door.ts`) name licences the same way: a source's `nameJa` first, then the same table of plain phrases, which a test holds equal to the template's.
- **Embedded credits open in a new tab** (KAZOKU-UI-118). In `<kazoku-page-credits embed>` the credits link now has `target="_blank"` and `rel="noopener"`: inside someone else's frame a click used to load the credits page into the frame itself, and a site that refuses to be framed left the view blank. The full form on a package's own page still opens in place. An e2e checks the target and that a click opens a new tab while the page stays put. Packages take it by raising kazoku-ui.
- **The browser queue's status shows the machine's load** (KAZOKU-UI-120). `kazoku-browser-queue status` prints a `load:` line, the 1, 5 and 15 minute load averages and the number of cores, beside the holder and the waiting runs, so a slow run can be read against how busy the Mac was. Only the status changes; the queue still serialises browser runs only.
- **The family embed builder's code section is the embed panel** (KAZOKU-UI-50). The family's shared `scripts/family-template.mjs` now has its source here, `templates/family-template.mjs` (FAMILY_TEMPLATE_VERSION 2026-11-11, from the version seven packages held on 2026-11-11), to be copied unchanged into each package. When a builder page holds `<kazoku-embed-panel id="bld-embed">`, `familyEmbedBuilder` fills it: the maker's formats as tabs with the builder's own names, the code of the choices that differ from the defaults, Copy, Open the embed page with the choices, the note, and `docsHref` and `credits` from the config (no picture or size of the panel's own: the builder's preview and choices are the package's); the tab shown is kept in the address as before. A builder page without the panel keeps its own code section, so each package moves when it is ready (the guide shows the new `builder.html` section). An e2e builds both pages from the template. No hash check in `check-standard.mjs` yet: twelve packages still hold older versions of the file. The builder sets the panel's tab names and language only when they change, so a choice draws the panel once (KAZOKU-UI-123); and the e2e covers credits given as a function, a refused clipboard, a maker whose formats differ, and a builder after `destroy()` (KAZOKU-UI-124).
- **A view can move at any zoom: `free-pan`** (MODULES-991, the kazoku-ui part). A reader could not move wakusei's space view at all: the controls held the pan at zero below zoom 1 (a view at or below Fit counted as not zoomed), and a space view's zoom is almost always far below 1 (0.23x, 0.0051x). With `free-pan` (bare, or a share of the view's size: 0.5 lets the middle go to the edge) or `freePan` on the controller, a middle-button drag, Ctrl or Command and a drag, Space and a drag, a two-finger pinch and the wheel move the view at every zoom, zooming keeps the point under the pointer instead of snapping back to the middle, and the pan pad is shown. The view then takes every touch (`touch-action: none`), so a two-finger move is never a page scroll, and a middle-button press starts no browser autoscroll. `free-pan` takes a share above 0 up to 4; bare or anything else is 0.5, and `element.freePan` sets the same. Without it nothing changes. Unit tests for the clamp, the zoom and the drag, and an e2e with a real middle button zoomed out and in. A package takes it by setting the attribute (wakusei-planets' space view next).

## [0.37.0] - 2026-11-11

- **The address keeps the last choice** (KAZOKU-UI-113). Two ways a choice could miss the address are closed: the view controls taken off the page (or moved by a layout) within the quarter-second wait dropped the choice still waiting, and now write it as they leave; and a write the page refused (Safari refuses more than a hundred address changes in thirty seconds) was lost, and is now tried once more a second later, then given up with one console warning and no timer left (`createAddressWriter`, and so `createAddressState` and every element that keeps its choice in the address). Unit tests and an e2e that failed first; the speed-button test prints the page's console warnings when its address check fails. Seen once in a full run as `pace=0.5` left in the address; not reproduced in 30 runs alone, so that run's cause is not proven to be either.

- **CI installs Playwright's browsers in bounded, cached steps** (KAZOKU-UI-100). A slow package mirror held `playwright install --with-deps` for the whole job limit on 2026-11-09 and 2026-11-10, so no test ran and the failure read as a test failure. `.github/actions/playwright` (the family's, kazoku-ui's copy is canonical) caches the browsers by Playwright's version, then installs the system libraries in a step of their own: two tries, each cut off after 7 minutes, and a failure that says it is the runner's package mirror and that nothing was run. Free: GitHub-hosted Linux runners and the cache.
- **`pnpm docs:check` reads a guide's front matter as strict YAML** (KAZOKU-UI-102). A title or description holding a colon and a space without quotes passed the old line reader while GitHub showed "Error in user YAML" above the page. `scripts/docs.mjs` now fails, for the English and the Japanese pages, with the file, the line and a plain sentence on an unquoted colon, an unquoted " #", a value that starts with a YAML character (`[ { & * ! | > % @` or a backtick), a tab, an indented continuation, a key twice and an unclosed quote. It found one guide that had the fault (`docs/guides/clock.md`, whose description is now in quotes).
- **The scene test waits for the picture to be on the screen** (KAZOKU-UI-109). `e2e/scene.demo.mjs` took two screenshots of a scene at rest and, once on a loaded runner, they differed. It now asks the view for a frame, waits until the page's draw count rises and no frame is waiting, the GPU has caught up and the page has presented two animation frames, and only then takes the picture. Every wait is on what the page reports, none on a time. The failure did not come back in 32 runs under load before the change, so the cause was not seen; this removes the one race the test left open.
- **The object card's phone test waits for the card's style** (KAZOKU-UI-112). `e2e/interface.demo.mjs` read the handle's `display` once, and in WebKit on a hosted runner it read an empty string (the card had drawn its shadow DOM again). It uses `toHaveCSS`, which waits.

## [0.36.0] - 2026-11-11

- **A name on the globe: `@johnmorrisdotca/kazoku-ui/body-label`** (KAZOKU-UI-111, for MODULES-923 and chikyu-earth's Earth). `createBodyLabel(THREE, { text })` writes a body's name on its own globe as one band of a sphere shell just above the surface with one canvas texture, a child of the turning globe so it turns with it. By default, a painted Michroma label appears once on the equator at strength 0.5. Settings: `look` (painted, etched, outline, burned), `strength`, `repeat` (once, both, around), `latitude`, `longitude`, `size`, `facing` (the name keeps facing the reader while the body turns under it), `font`, `fallbackFont` (for Japanese and other letters the font has none of), `radius`, `minRadiusPx` (no label on a body drawn smaller). `update(camera, radiusPx)` allocates nothing and redraws nothing when nothing changed, and says when it did; `set` redraws the texture only when the text, fonts, look, size, repeat or place changed; `dispose` frees the three objects. Pure layout maths `bodyLabelLayout` and `bodyLabelFacing`. The font, Michroma by Vernon Adams (SIL OFL 1.1, no reserved name), ships unchanged with its licence in `dist/body-label/fonts/` (64,344 bytes) and is fetched only by `loadBodyLabelFont()`. The family's standard attribute names for packages (`body-label`, `body-label-strength`, `-repeat`, `-latitude`, `-facing`, `-font`, `-fallback-font`, and a `bodyLabel` property) are in the guide. A one-globe demo page (`body-label.html`) with the choices in one row; unit tests, e2e and a freeze test (one context, nothing drawn at rest, GPU objects flat over fifty changes). Guide in English and Japanese.

- **The Docs workflow is green again** (KAZOKU-UI-108). `pnpm test:readme` failed on three examples: the data door guide's first example imports `./data-door.ts`, which the check now puts beside every example (a copy of `templates/data-door.ts`, as a package has it), and its second is an excerpt of a view (`ts no-check`); the interface guide's script ran in Node with no page, so it is one `html` block now and runs in Chromium. The Japanese twins have the same block structure.

## [0.35.0] - 2026-11-11

- **The browser lock serves waiters in order** (KAZOKU-UI-101). Waiting runs used to poll, so whoever looked first when the lock freed won, and a run could lose it again and again for hours. Now a waiting run writes a ticket (pid, package, folder, command, time) in a `queue` folder next to the lock, and only the oldest live ticket may take the lock; a ticket of a dead pid, or one not touched for two minutes, is cleared and nothing is killed. `kazoku-browser-queue status` (the same command as `kazoku-browser-lock`) shows the holder with its npm script and minutes, the queue in order, and a warning when a holder has had the lock over 45 minutes; `kazoku-browser-queue first <folder>` puts that folder's oldest waiter next (`first --clear` removes it). A waiting run prints a line a minute: `waiting for the browser: 2nd in line, holder hoshi-stars test:demo for 12 min`. `KAZOKU_BROWSER_LOCK_DIR` moves the lock, queue and priority file. New `browserQueueStatus`, `setBrowserPriority`, `orderBrowserQueue`. A package on the earlier lock code still works alongside, and can jump the line until it takes this version. Guide in English and Japanese.

## [0.34.0] - 2026-11-11

- **The replay bar keeps Play ready under reduced motion** (KAZOKU-UI-104, KAZOKU-UI-98). A reader who asks for reduced motion gets a still view with Play enabled: nothing starts by itself (an address with `play=on`, the `playing` attribute and the property are held back), and the reader's own press starts it. The button used to be disabled unless the element had `user-play`; that attribute is still accepted and now changes nothing. Tests added for reduced motion and for no preference.
- **The control bar's keyboard test works in WebKit on a Mac** (KAZOKU-UI-103). It focuses each button directly (WebKit on macOS skips buttons on Tab); a separate Chromium-only test checks the Tab order.

## [0.33.0] - 2026-11-11

- **The view's own turn is gentler and says what it moves** (KAZOKU-UI-106). Auto-turn now turns at 12 degrees a second at a pace of 1 (one turn in 30 seconds; it was 30, one turn in 12 seconds), for the view controls and for `createViewController` when a page gives no `speed`, and the turn speed buttons offer 0.125, 0.25, 0.5 and 1 (no step faster than the page's own speed unless its `paces` ask). The buttons name what they move and in what unit: "One turn in" over "4 min, 2 min, 1 min, 30 s" (1周 over 4分 … 30秒 in Japanese), and "The view turns once in 30 seconds" to a screen reader, so they cannot be taken for the time speed buttons' 1×. New: `<kazoku-speed-buttons>`'s `format` gives each step words of its own; `TURN_SPEED`, `TURN_PACES` and `turnSeconds` in `/view-controls`. A page that set `speed` keeps its speed; an address with `pace=2` takes the nearest step, 1.

## [0.32.0] - 2026-11-10

- **The data door: `templates/data-door.ts`, and a `data-door` item in `templates/check-standard.mjs`** (MODULES-831, step 0). The family's one way for a package to take outside data (more stars, objects, maps, small bodies) as a source that carries its own licence and credit, written once as types and four small functions with no DOM and no three.js, to be copied unchanged into each package as `src/data-door.ts`. `RecordSource` (a list that fits in memory, at most `MAX_RECORDS` = 200,000) and `TileSource` (data cut by place and detail), `SourceInfo`, `Licence`, `Credit`, and the shared map shapes `MapPlace` and `ImageTile`. `validateSource(source, taken)` throws a `TypeError` for an empty credit in either language, a licence with no name or link, a bad or clashing id, a bad day or page, or a missing function. `creditLine(credits, language)` always prints the licence name and says "non-commercial" or "share-alike" when the source does, the package's own sources first, in English and Japanese. `loadRecords(source, signal, finite)` reads a list once, freezes it, refuses more than the cap, skips and counts non-finite records, and never throws. `createTileStore(options)` loads tiles by key under one byte budget (`TILE_BUDGET_BYTES` = 48 MB for all sources): at most `MAX_IN_FLIGHT` = 6 loads for a source, a load only because the keys changed so that nothing is sent at rest, a failed tile retried at the next change (or with `again`) and not on a timer, least recently used out first and never a tile the view needs, a tile that throws or has no size counted and never held, `drop(id)` aborting a source's loads and freeing its tiles. `check-standard.mjs` records the template's hash (`DATA_DOOR_SHA256`, STANDARD_VERSION 2026-11-10b) and fails when a package's `src/data-door.ts` differs from it; a package without the file is not asked for one, and a kazoku-ui test holds the recorded hash to the template. Every export carries a summary and a fenced `ts no-check` example, and each function its `@param` and `@returns`, so that a package's own documentation check (every export has an example) passes with the file unchanged. Unit tests and a test for the check. Guide in English and Japanese. Nothing is exported from the package: the file is a template.

## [0.31.0] - 2026-11-10

- **The family clock `/clock` and the shared scene `/scene`** (MODULES-832, kazoku-ui's part; no package adopts them yet). (1) `@johnmorrisdotca/kazoku-ui/clock` is wakusei-planets' `GameClock` moved here, with its rules kept (it counts the time that really passed, never a frame's step; no cap of its own) and with what the family needs added: `createFamilyClock` holds a moment, a speed and running or paused (`play`, `pause`, `running`; a speed kept while paused); it opens **moving** at the real time and the opening speed of the body in focus (`openAt`, taken only until the reader sets a speed: `touched`); a link that names a time, a speed or a pause is obeyed (`readClockAddress`, `clockAddress`); a reader who asked for reduced motion gets it **paused with Play ready**; `onChange` hears a tick at most four times a second (none while paused or in a hidden tab) and every set, speed change, play and pause at once. `createClockSlot` is what a view holds so it can follow an outside clock and keep going from the moment it had when it lets go. One change from wakusei's rules, on purpose: a clock that followed the wall clock no longer jumps back to it when the speed returns to 1 or Play is pressed after a pause. Unit tests: a clock drawn five times a second keeps time within 1% of one drawn sixty, and pause and resume hold the moment. (2) `@johnmorrisdotca/kazoku-ui/scene` makes one scene, one camera and one clock from the layers of many packages (`composeScene(three, { layers, clock })`, an `Item3D` for the shared renderer, so one WebGL context): positions cross package borders as float64 kilometres in the SPX frame (J2000 equatorial, x to the vernal equinox, y north, z = minus the equatorial y), the scene's origin floats on the focused body (`focusKm`, `unitKm`, `placeInFrame`), a layer may have a sky drawn at infinity, and the depth is two slices (`planSlices`: the sky, the far bodies, the depth cleared, the near bodies), not a logarithmic buffer. Every layer is told the same `ms` in the same draw; the scene asks to be drawn again only while the clock runs or a layer moves, so a paused clock is a view at rest. A layer's body also has `placeKm(ms)`, which the design did not name: the host needs the focus's place before it can tell the layers where the origin is. `lowPrecisionSun` gives a Sun for a host with none of its own; the host passes wakusei-planets' `frameAt` as `sun` where it has it. (3) The renderer change this needed is small and optional: `Scene3D.render(gl)` draws a view in passes, and `GLRenderer` has the optional `autoClear` and `clearDepth()`; a scene without `render` is drawn as before. (4) `<kazoku-replay-bar user-play>` honours the reader's own press on Play under reduced motion (nothing starts by itself, and an address that says `play=on` still does not start it); without the attribute nothing changes. (5) `demo/scene.html` draws a sphere at the Earth's size, one at the Moon's distance, a satellite 400 km up and a star backdrop, with the view controls, the replay bar, the date and the speed; `e2e/scene.demo.mjs` (in `pnpm test:freeze`) proves one context after load and after every change of focus, nothing drawn or asked for when paused, at most 30 frames a second, a hidden or out-of-sight page asking for no frame, one clock for every layer after a set, the GPU objects flat over twenty changes of focus, every body whole inside its depth slice at the Earth, the Moon and the satellite, two frames at rest the same picture, the canvas inside the budget at 1440 by 900 at ratio 2 and 390 by 844 at ratio 3, no request at rest, and reduced motion. Guides in English and Japanese ([the clock](docs/guides/clock.md), [the scene](docs/guides/scene.md)). Whether two depth slices are enough is for the proof page in wakusei-planets to decide, and this entry will say if it is not. No package adopts the clock or the scene in this release.

## [0.30.0] - 2026-11-10

- **The interface parts: `@johnmorrisdotca/kazoku-ui/interface`, and a footer in the page frame** (MODULES-833). The family's shared interface, built once so no package keeps its own copy: the tokens (`--kui-*` custom properties: the colours, IBM Plex Sans with Plex Sans JP and Plex Mono for every number, the radii; dark always, with `tokensCss`, `installTokens` and a contrast check that holds every text pair to 4.5:1) and nine elements, each a real control with an English and Japanese name, a 44 px target, the keyboard and an event: `<kazoku-icon-button>`, `<kazoku-control-bar>` (Slower, Play or Pause, Faster, the clock as two mono lines that opens a date and time picker, Back to now, a divider, Your place, Layers, Look, Free flight, in that order, leaving out what a view cannot do; full width and 116 px on a phone; it drives the family clock through a small `BarClock` interface), `<kazoku-scale-switch>` (Surface, Moons, Solar system, Stars, Galaxy), `<kazoku-object-card>` (one layout for every kind, every number a link to its source, a computed number never blank, `cardProblems`; a sheet on a phone), `<kazoku-layers-panel>` (real checkboxes, and the data door's outside sources with their licences, `sourcesFromCredits`), `<kazoku-segmented-switch>` (language, sky culture), `<kazoku-button>` (one filled `sun` button a screen), `<kazoku-top-bar>` (brand, trail, search with "/", language, the culture switch, a phone menu) and `<kazoku-reading-page>` (an object's own page, 1,120 px). `<kazoku-page-footer>` extends the page frame (part 9): one quiet line on a view, the reading page's footer with "Drawn with", sources, how to cite and sheets to print, read from a package's `credits()` (`creditsText`; `pageFooterHtml` for a build). Three new entries (`interface`, `interface/element`, `interface/define`). IBM Plex is SIL OFL 1.1 and is served from the page's own address, never from Google; the package holds no font (`scripts/fonts.mjs` copies the demo's). `src/interface/clock-adapter.ts` is the one place the bar meets the family clock of MODULES-832, with a stand-in and a TODO until `/clock` is on main; `src/shared/door.ts` copies the data door's `SourceInfo` and `Credit` shapes (MODULES-831) with a TODO. Three demo pages show them (`interface.html` over a view, `interface-parts.html` one part at a time in tabs, `interface-page.html`), with unit tests, `e2e/interface.demo.mjs` and a guide in English and Japanese. Numbers that are very large or small read "1.898 × 10²⁷" with a real superscript in Plex Mono, never "e27" (`formatValue`, `scientificParts`). The four package demos are not moved onto the parts here.

## [0.29.0] - 2026-11-10

- **A page header and credit line for every demo page: `@johnmorrisdotca/kazoku-ui/page-frame`** (KAZOKU-UI-94). A visitor can land on any page of a demo, not only its home, so every page now shows five things with nothing to open, on a desk and on a phone, in English and Japanese, light and dark. `<kazoku-page-header name what [what-ja] [home] [sheets] [meta]>` is one line in the page's own top bar (the package's name, then what the page shows), with a Home link (marked as the current page on the home page) and, when the package has them, a link to the printable sheets, in a row of 48 px links that go under the line at 390 px. `<kazoku-page-credits credits [credits-ja] [href] [embed]>` is the page's own credit line and/or one "Data and credits" link, always shown and never in a fold, at 15 px in the ink colour; `embed` is the small form for a page that sits in someone else's site, the credit only, at 13 px. `pageHeadHtml(texts)` writes the `<title>` and description (and the Open Graph pair) into the built HTML from the same words as the header line, `applyPageMeta` and `watchPageMeta` change them with the reader's language (or the header's `meta` attribute does), `pageHeaderHtml` and `pageCreditsHtml` write the two tags with their words inside as the no-script fallback, and `pageProblems(html, { embed })` reads a built page and names what it lacks. `templates/check-standard.mjs` (STANDARD_VERSION 2026-11-10) has a new item, `page-frame`: every `demo/*.html` page, other than embed and test pages, needs the header and the credit line (the tags, or the build's placeholders `<!--frame:header-->`, `<!--frame:credits-->`, `<!--frame:head-->`) and a title; an embed page needs the credit line. Every page of this package's demo uses it, and `page-frame.html` shows the three forms of the credit line. A package that copies the new check must adopt the frame or name the item in `family.notApplicable`. Guide in English and Japanese; `docs/package-standard.md` says how a package adopts it.

## [0.28.0] - 2026-11-10

- **`SOFTWARE_GL_ARGS` keeps a page's own pictures on the CPU, and `/testing` has `drainGpu`, `untilStill` and `drawCounts`** (KAZOKU-UI-93). From two of chikyu-earth's CI flakes (MODULES-804 and 805). (1) With only the four old arguments, Chromium also rasterizes a page's own pictures (SVG, text) on the emulated GPU: one world-map SVG kept it busy for 5 to 10 seconds, in which the page drew no frame and a click took 6 seconds. `SOFTWARE_GL_ARGS` now ends with `--disable-gpu-rasterization`; WebGL is still drawn in software. `e2e/software-drawing.demo.mjs` launches Chromium with and without the new argument and shows, through the browser's own report, that rasterization moves from `enabled` to `disabled_software` while `webgl` stays `enabled`, that a WebGL canvas still draws the same pixel, and that `COUNT_SCRIPT` reads the same counts (one context, three draws, one buffer, one program). (2) Software drawing is far slower than the 30 frames a second a view asks for, so a test that draws for seconds leaves the GPU tens of seconds behind, and Chromium charges that backlog to the next test's timeout. New `drainGpu(page)` reads one pixel from every WebGL canvas on the page (shadow roots included), which waits for everything drawn before it, and returns the milliseconds that took. New `untilStill(page, read, { quietMs, timeoutMs })` waits until what `read` returns (a number or a list) has stayed the same for `quietMs` (1000) and throws after `timeoutMs` (20000) if it keeps changing; `drawCounts` is the ready-made `read` (draws and animation-frame requests). Call `drainGpu` at the end of any test that draws for seconds; `e2e/renderer.demo.mjs` does after its frame-rate test. This package's `playwright.config.mjs` now takes the list from `SOFTWARE_GL_ARGS` instead of copying it. A package that copies the four arguments into its own config, or has its own `drainGpu`, takes the version and uses these (chikyu-earth drops its `CPU_RASTER` and its `drainGpu` and `untilStill`); a package that already passes `[...SOFTWARE_GL_ARGS]` changes nothing. Do not add the argument to a project that is measuring WebGL timing without checking first.

## [0.27.0] - 2026-11-09

- **The shared renderer draws at most 30 frames a second** (KAZOKU-UI-91). `createScheduler` drew a job on every animation frame while it kept moving, so a turning view in every 3D package drew 60 to 144 times a second on a real screen (hoshi-stars 0.18.0's freeze test saw 165 frames in 5.4 s); the family rule is at most 30, and the freeze tests had only passed because headless software drawing is slow. Now a job that drew less than a frame gap ago (1000/30 ms, less 2 ms for the browser's timing, so that 60 Hz gives 30 draws a second and not 20) stays dirty and is skipped for this frame, which still asks for the next one, one request at a time. Measured with a fake clock over 20 s: 60 Hz 30.0 draws a second, 90 Hz 30.0, 120 Hz 30.0, 144 Hz 28.8, 240 Hz 30.0 (75 Hz gives 25: two frames are under the gap, three are over). The first frame after rest, after a pause (a hidden tab) or of a job just added is not delayed, and `dt` is still the time since the job's last real draw, so the motion keeps its speed. The cap holds for a view invalidated again at once (a hand moving it with no animation) as well as for an animation. New export `MAX_FPS` (30); there is no option to change it, because no package needs another value. Nothing to change in a package that takes the version, except that a freeze test or an `update(dt)` that assumed one draw per frame now sees a draw every second to fifth frame, and a test that counted draws must allow for 30 a second at most. `e2e/renderer.demo.mjs` has a new check (draws while turning, over a timed window, at most 30 a second), and `test/renderer.test.ts` runs the scheduler at 60, 90, 120, 144 and 240 Hz.

## [0.26.0] - 2026-11-09

- **A plain drag always turns, at every zoom; the Move or Turn choice is gone** (KAZOKU-UI-87). Decided 2026-11-09, from wakusei-planets' star page with the Sun at 1.8x: a drag should turn a 3D item the same way at every zoom, never change to a move when the body fills the screen, because the wheel press is the move. On a view that can turn, a plain left drag and one finger now turn it at every zoom, as they do at Fit; the middle and right buttons, Ctrl or Command and a left drag, Space and a drag and the wheel move the view; Shift and a drag rolls; two fingers pinch and move. A flat view (`flat`, it cannot turn) still moves on a drag. `touch-action` is unchanged (`pan-y` at Fit, `none` once zoomed). Removed, so this is a breaking change for any page that used them (pre-1.0, a minor version): the Move/Turn buttons in the advanced bar and their labels `drag`, `dragMove` and `dragTurn` in `WORDS` (23 keys left, in both languages), `ViewState.drag`, `ViewController.setDrag`, `set({ drag })`, the `drag` field of `AddressChoices` and `DEFAULT_KEYS` (`AddressKeys.drag` stays as an optional, unused key so that an `address-keys="drag:cd"` still parses), and the `DragMode` type. An old link with `?drag=turn` is read as if it had no `drag`, and the key leaves the address the next time the address is written. The help text says "Turn: drag, at any zoom". `checkGestures` (`/testing`): the `turn` gesture now also drags the zoomed view and asserts the angle changes and the pan does not, and the middle-button, right-button, Ctrl or Command and Space checks no longer set a Turn choice first (they assert the angle does not change). The space packages used none of the removed names in their sources (uchusen-rockets passes `drag:cd` in an `address-keys`, which is now ignored); each takes the release and runs its `checkGestures`.

## [0.25.0] - 2026-11-09

- **Print: lighter sheets for children** (KAZOKU-UI-86). Decided 2026-11-09, from a connect-the-dots PDF: the lines were too thick, the name needs an underline and no box, and the top border was too thick. The header's Name is now the label and an underline (a line the child writes on, in every preset and both languages), not a box; `TYPE_PRESETS.kid.lineMm` goes from 3 to 1.2 mm (the old "never under 2.5 mm for `kid`" rule is gone), so the header's rule under the title, the info box's border and the Name underline are 1.2 mm on a child's sheet; `normal` stays 0.4 mm and the type sizes do not change. The option is still called `nameBox`. The demo's sample pictures are drawn with thinner lines to match. Cut marks, glue strips and the QR code have their own widths and are unchanged. See [the guide](docs/guides/print.md).

## [0.24.0] - 2026-11-09

- **Ctrl or Command and a drag moves the view, and one gesture check for every page** (KAZOKU-UI-81, KAZOKU-UI-60, KAZOKU-UI-45). In `<kazoku-view-controls>` and the controller, Ctrl or Command and a left drag now moves (pans) a zoomed view even when the drag choice is Turn, as Space and a drag, the middle button and the right button already did; Shift and a drag still rolls. The browser's context menu is held back only while a Ctrl or right-button drag is moving the view (and just after a drag that moved, where Windows and Linux open it on release); a click that moves nothing leaves the menu alone, where every right press lost it before. A drag that moves the view no longer counts toward a double-tap. The help text (`gestures`) names every gesture in English and Japanese, and so do the README and the view controls guide (both languages).
- **`checkGestures` in `@johnmorrisdotca/kazoku-ui/testing`** (KAZOKU-UI-60). One call, `await checkGestures(page, "#view")`, does every gesture on a view with a real mouse and keyboard (two fingers with pointer events) and reads the view from the controls' `kazoku-viewchange` events: turn, roll, the arrow and `+` / `-` keys, Ctrl, Command and Alt with the wheel, a pinch, the wheel and Shift with the wheel, Ctrl or Command and a drag, Space and a drag, the middle and right buttons, two fingers dragging together, and a double-click or Home to fit. Each move is also photographed: the picture must move by as many CSS pixels as `panX` and `panY` say, so a page that ignores the pan fails. Every failing gesture is named in one error. A view that intentionally lacks a gesture says so with a reason (`{ lacks: { roll: "a flat map" } }`); nothing is skipped silently. Also exported: `GESTURES`, `GESTURE_NAMES` and `bestShift`. `e2e/gestures.demo.mjs` runs it on this package's own demo.

## [0.23.0] - 2026-11-09

- **The wheel test no longer races the page's scroll** (KAZOKU-UI-76). `e2e/view-controls.demo.mjs` "the wheel moves a zoomed view..." read the page's scroll position and aimed the pointer at the view while WebKit was still smoothing the scroll the first wheel turn began (CI saw 119 and then 120 on the same page, and a pointer that had been over the view was not). It now waits until the scroll has stayed put for three frames (`scrollSettled`) before it measures or aims, checks that the pointer is over the view before it turns the wheel, and compares the last wheel turn's scroll with where the page rested, not with the top. No retry and no longer wait.
- **The shared drag check settles on the picture, not on 600 ms, and can aim** (KAZOKU-UI-75). `templates/e2e-ground.mjs` (copy it again into a package's `e2e/`): `movedBy` and both checks photograph the view once it has stopped changing (two pictures in a row, two frames apart, are the same, and differ from the one before the act; `timeout` 5000 ms), put the view back the same way, and take an optional `ready()` from the package; `settle` is now a least wait, none by default. `checkExactGrab` takes `aim` (the point of the picture to grab and measure, the middle by default), `span` (the patch followed, 0.2 of the picture, where it was a fixed 0.4) and `window`; `dragBy` takes `at`. New `settledPicture`, `windowAround` and `frames`. `bestShift` gives the same answer about 8 times faster (nearest shifts first, a shift dropped as soon as it cannot win). Packages that passed `settle: 600` keep that wait.
- **`carryControls`: a tabindex when a bar is bound first, and `setLimits`** (KAZOKU-UI-72). A `<kazoku-view-controls for="...">` that binds an element before the element calls `carryControls` no longer leaves it without a `tabindex` (or, if it is inline, a block): the element gives both as soon as it starts, so the bar's keys have somewhere to go, and takes them back on `unbind`. The returned controls have a new `setLimits({ zoomMin, zoomMax, tiltMax, rollMax })` for a view whose detail changes after setup (map tiles found, a body ridden); the element's own `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` attributes still win, a zoom outside the new range is moved in, and a bound bar hears it through `kazoku-viewcarry`. Additive.
- **Print: the address and QR on poster tiles, a hideable page number, and a fit-to-page helper** (KAZOKU-UI-78). `buildSheet({ tileFooter })` (`"none"` by default, `"ends"`, `"all"`) puts the address and a small QR code in the bottom margin of a poster's tile pages, all of them or the first and the last; `pageNumber` (`"always"` by default, `"many"`, `"never"`) leaves the page number off a one-page sheet or always, on sheet pages and tiles; `fitToPage({ page, widthMm, heightMm, orientation, marginMm })` scales a picture to the printable area keeping its shape, picks the larger turn, and says where to centre it. All three are additive: with no new option a sheet is built as before. Types `TileFooter`, `PageNumber`, `Fit` and `FitOptions`.
- **A Wide layout toggle, theatre mode** (KAZOKU-UI-80). A new part, `@johnmorrisdotca/kazoku-ui/wide-layout`: `<kazoku-wide-toggle>` is a Wide / Normal button (ワイド / ふつう, with an icon, 48 px) that writes `data-wide="on"` on `<html>` (or a `target`), keeps the choice in the address (`?wide=on`) and, with `storage`, on the device, answers the **T** key like YouTube's (not while typing, and not with Ctrl, Command or Alt held), is hidden on a phone, and sends `kazoku-widechange` and, a frame later, the window's `resize` so a view draws again at its new size (`resize="off"` stops it). `wideCss()` is the layout rule for a `.kazoku-stage` of a `.kazoku-view` and a `.kazoku-side`: beside each other in Normal; in Wide the view takes the full width, 16:9 up to 80vh, and the panel moves below it as a row of boxes. Also `parseWide`, `wideOf`, `applyWide`, `readWide` and `isTyping`. See [the guide](docs/guides/wide-layout.md) and the demo's `wide.html`.
- The replay bar guide has its front matter and a Japanese twin, and the view controls guide names the pose maths (`quatFromEuler`, `spinLocal`, `tumbleRates` and the rest), so `pnpm docs:check` and the docs workflow pass again (KAZOKU-UI-69).

## [0.22.0] - 2026-11-08

- **A print layout for printable sheets** (KAZOKU-UI-71). A new part, `@johnmorrisdotca/kazoku-ui/print` (no element, imports on a server), for the space packages' printable sheets and anyone else's. `buildSheet` makes pages of exactly the paper's size (`a4`, `letter`, `a3`, `tabloid`, tall or wide; `PAGES`, `pageSize`, `printableSize`) with home-printer-safe margins (`DEFAULT_MARGIN_MM`, 12.7 mm; never under `MIN_MARGIN_MM`, 8 mm), a header (the brand text passed in, the package, the title and a "Name:" box), an info box (region, flag, latitude band, season, level, language) and a footer (credits, version, date, the address as a QR code and as text, the page number). `tilePoster` and `cutMarks` tile a poster over several pages with an overlap, glue strips and cut marks. `TYPE_PRESETS` has `kid` (names at 28 pt, lines 3 mm thick, rounded type) and `normal`. `qrMatrix` and `qrSvg` are a zero-dependency QR code encoder (byte mode, level M, versions 1 to 20, up to 666 bytes), held by a Reed-Solomon known answer, a full known code, the hashes of codes a reference encoder drew (every version from 2 to 20, all eight masks) and a decoder written in the test. `printSheet` and `openPrintView` print a print-only copy through `window.print()` (the browser's "Save as PDF" makes the file), with no PDF library. Labels in English and Japanese (`WORDS`). See [the guide](docs/guides/print.md) and the demo's `print.html`; Playwright prints the demo to a PDF in Chromium for A4, US Letter, A3 and Tabloid and reads each PDF's paper size and page count.

## [0.21.1] - 2026-11-08

- **A bar takes the limits of the element it is bound to** (KAZOKU-UI-70). A `<kazoku-view-controls for="...">` on an element that carries its own controls now uses the element's limits (its `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` attributes over the `limits` the package passed to `carryControls`), unless the bar sets its own attribute, which wins. Before, a package's code-level limits (such as 1e-6× to 2.5×) were lost to the defaults once a bar was added. The element says so with a new `kazoku-viewcarry` event (`CARRY_EVENT`). The layouts pictures show the 0.1×, 1×, 10×, 50× slider marks.

## [0.21.0] - 2026-11-08

A package's own element carries the view controls, and the default zoom range is wide.

- **`carryControls(element, { onChange })`** (KAZOKU-UI-68). One call in `connectedCallback` gives a package's custom element the drag, the pinch, the wheel and the keys, so a page that drops the tag gets a picture that zooms and pans, with no `<kazoku-view-controls>` and no wiring. It returns `{ controller, unbind }`; `unbind` goes in `disconnectedCallback`. The wheel rule (the plain wheel scrolls the page at Fit; Ctrl, Command or Alt with the wheel zooms), `touch-action`, the keyboard focus (`tabindex="0"` unless the page gave one; an inline element becomes a block, or no touch would reach it) and reduced motion are done once, there. The element's attributes are read and watched: `controls="none"` turns the hands off (on by default; `on: false` flips that), and `zoom-min`, `zoom-max`, `tilt-max` and `roll-max` set the limits over the ones the package passes, which sit over `DEFAULT_LIMITS`. A `<kazoku-view-controls for="...">` on the same element takes the hands over while it is bound (it marks the element `data-kazoku-bar` and sends `kazoku-viewbar`), so a drag is never handled twice. `readLimits(get, base)` is the attributes-to-limits arithmetic the bar and the helper share. See [the guide](docs/guides/element-controls.md) and the new demo page, `carry.html`.
- **The default zoom range is 0.1× to 50×, not 1× to 5×** (KAZOKU-UI-68). `DEFAULT_LIMITS`, the bar's `zoom-min` and `zoom-max`, the controller, the address and `readLimits` all use it. Zoom draws no more pixels (the canvas is a fixed size), so the floor was arbitrary and the ceiling is only where a picture's detail runs out; a package passes its own `zoomMax` there. **This changes a page that sets neither attribute**: the slider runs 0.1× to 50×, a reader can zoom out past Fit (the picture shrinks into the middle; the pan pad stays hidden, and a drag still turns it), `?zoom=0` reads as 0.1, and Ctrl and the wheel turned down no longer stops at Fit. A page that wants the old range sets `zoom-min="1" zoom-max="5"` and nothing changes for it. A minor version, not a major one: nothing is removed and the attributes are the same.
- **The zoom slider's marks over a wide range** (KAZOKU-UI-68). When the range is 100× or more from end to end (`WIDE`), the marks are the powers of ten first, so 0.1× to 50× reads 0.1×, 1×, 10×, 50× and 1e-6× to 2.5× reads 1e-6, 0.001×, 0.1×, 2.5×, where it was 1×, 4×, 16× and no Fit mark. A narrow range keeps the marks it had.

## [0.20.0] - 2026-11-08

One headless browser at a time: a lock for a package's tests.

- **The browser lock** (KAZOKU-UI-63). Only one headless browser should run at a time on a machine: with software GL, two at once make heavy tests time out like real failures. `@johnmorrisdotca/kazoku-ui/testing` now has a lock in the user's cache folder (`~/Library/Caches/kazoku-ui` on a Mac, else `$XDG_CACHE_HOME` or `~/.cache`), taken atomically, that holds the pid, package, folder, command and start time. A second run prints `waiting for the browser lock: held by <repo> pid <n> since <time>` every 30 seconds and goes on when the first lets go. A lock whose pid is gone or that is over three hours old is taken over. It is let go on exit, on an error and on SIGINT, SIGTERM and SIGHUP, and a child process that inherits `KAZOKU_BROWSER_LOCK` (a Playwright worker) runs under it without waiting. With `CI` set it does nothing. For Playwright, one line in `playwright.config`: `globalSetup: "@johnmorrisdotca/kazoku-ui/testing/global-setup"`. For a script that launches Chromium: `withBrowserLock(fn)`, or `acquireBrowserLock()` and `lock.release()`. `browserLockStatus()` and `clearBrowserLock()` are the same two as a command, `npx kazoku-browser-lock status` and `clear [--force]`. This repository's own Playwright config, `pnpm test:readme` and `pnpm screenshots` use it.

## [0.19.0] - 2026-11-06

The options window: a small floating card a package fills with its own controls, with help beside it.

- **The options card matches the chosen window** (KAZOKU-UI-59). The title is text beside a six-dot handle, with a small ? and −. Help opens beside the card: the gesture line is a two-column table, and the page's own lines sit under it in the same small text, without bullets. The card's choices are the family's chips, and the chosen one is pressed. The globe behind the card stays round. On a phone the card is a sheet with a grab bar and the same small buttons, and the page's own `.sheet` rule no longer paints a blue border on it. A folded card is the title chip.

- **`<kazoku-options-window>`** (KAZOKU-UI-59). A small window a package fills with its own controls. Drag the title to move it; it snaps to a corner or an edge and stays inside the view. Escape, or Collapse, folds it to the title chip, and a click opens it. The ? button opens help: the view's gesture line, written once, and the page's own lines in the `help` slot. `variant` is `card` (the finished frame), `shelf` (docked to the right) or `inspector` (a wider card); the title, the controls and the help are the same in each. On a phone it is a sheet at the bottom. `address` keeps a folded window as `open=off` and a place other than the top-right corner as `place`. Without `address`, the same pair is kept on the device. New part: `@johnmorrisdotca/kazoku-ui/options-window`, `/element` and `/define`.

## [0.18.0] - 2026-11-06

The wheel moves the view, as in Figma: Ctrl, Command or Alt with the wheel zooms.

- **The wheel moves** (KAZOKU-UI-58). The plain wheel over the view moves it, and Shift and the wheel moves it sideways. A two-finger swipe moves it too. Ctrl, Command or Alt with the wheel, and a pinch, zoom about the pointer. The middle button and a drag, or Space and a drag, moves it, and the pointer is a hand while Space is held. A plain left drag still turns. At Fit, with nothing to move to, the wheel scrolls the page; once zoomed in, the wheel moves the view, and a new turn that starts at the edge of that move scrolls the page again. A turn that reaches the edge part-way through stays with the view. `wheelMove` and `wheelPanPixels` are the arithmetic. The help line is the new `gestures` word, in both languages.
- **Roll follows the hand** (KAZOKU-UI-58). Shift and a left drag rolls about the view axis, clockwise when the drag goes right, so the surface above the middle moves with the pointer. A two-finger twist rolls the same way. Shift and Left or Right rolls by 15 degrees. The Roll slider shows it. A plain drag still turns and leaves roll alone. `dragRoll` is the arithmetic. Reduced motion is unchanged: these are hands, not the automatic turn.
- **The vertical demo sits beside the view.** The axis chips made that column tall enough that Centre's row scrolled the page and Auto-turn left the pointer. On a desk the column stands beside the scene, so Centre adds its row and Auto-turn stays where it was.

## [0.17.0] - 2026-11-05

The view turns on all three axes (KAZOKU-UI-55), and a shared replay bar (KAZOKU-UI-57).

- **Roll, beside Angle and Tilt.** One slider, and chips for Angle, Tilt, Roll and All. The slider sets the axis the chips name (All keeps the angle). `roll` and `roll-max` (180) sit next to `tilt` and `tilt-max`.
- **Auto-turn chooses an axis:** Angle, Tilt, Roll or All. All is a tumble: three rates that drift, so it does not repeat. Each axis has its own direction. Tilt swings inside `tilt-max` and, at 90 or more, rolls over on a quaternion (`orientation` on the event) so the up axis does not flip. Off under reduced motion, as before. The choice is the `axis` attribute and `?axis=all`.
- **`<kazoku-replay-bar>`** (KAZOKU-UI-57). Play, pause, back to the start and repeat, with the family's speed buttons on the same row. The bar reports the choice (`kazoku-replay` with `{ action, playing, repeat, reason }`) and the page moves the thing. `playing` and `repeat` are attributes; `address` keeps them (`play=on`, `repeat=on`), and `address-keys` can rename either. The speed buttons use `steps` and `speed`, and their own address key `replay-speed` (`speed-key` renames it), so they do not share a view's `pace`. Reduced motion leaves play off. New part: `@johnmorrisdotca/kazoku-ui/replay-bar`, `/element` and `/define`.

## [0.16.0] - 2026-11-04

Which way Auto-turn goes is the reader's to choose.

- **Left and Right buttons** (KAZOKU-UI-34 and KAZOKU-UI-22). Under More, beside the speed buttons, a pair of buttons chooses which way Auto-turn goes. The choice is kept in the new `direction` attribute (`left` or `right`) and in the address as `?direction=left`; the angle goes on from where it was, at the same speed. By the drag rule `yaw` goes up as the hand goes right, so right is the positive `speed`. With no `direction`, the sign of `speed` decides (a negative `speed` starts the turn to the left, as before), and the address keeps a way only when it is not the page's own start. `address-keys` can rename the key (`direction:dir`). New words in both languages: `direction` (Turn direction, 回る向き), `turnLeft` (Left, 左へ), `turnRight` (Right, 右へ). A package with its own Reverse button (senshu-jerseys, dougu-sports' old `?dir=cw`) can drop it for these.
- **`autoplay-for` limits every turn** (KAZOKU-UI-22). A turn the Auto-turn button or `element.play()` starts now stops after `autoplay-for` seconds of turning, as the one `autoplay` starts always did; `play(seconds)` takes a limit of its own. Without `autoplay-for` nothing changes. A page that sets `autoplay-for` and wants its Auto-turn button unlimited keeps its own timer instead.
- **Flaky tests fixed at the cause** (KAZOKU-UI-11, 31, 25, 36, 32; tests and a template only, no change to the package's code). `address-state` wrote the page's own choice a quarter of a second after the click and the theme and language at once, so the order of the parameters was the order of the writes, which a slow machine changes: the test compares the parts, not the order (13 of 160 runs failed before, 0 of 160 after). The renderer's "turning draws once a frame" counted the stills' draws as the turn's and a fixed 800 ms of a slow software frame as too few: it now waits for the stills to finish and for the turn to be drawing, and for the last frame after the pause. The autoplay tests' "it turns while the view is on screen" waited a fixed 700 ms: they wait for the changes to arrive. The docs site's Tab test (new family template `templates/docs-site.demo.mjs`, to replace the copy in chikyu-earth and wakusei-planets) presses Alt+Tab where WebKit on a Mac does not Tab to links.

## [0.15.2] - 2026-11-04

The embed panel no longer scrolls the page.

- The family `templates/AGENTS.md` has the rules that keep every `main` green (all of a release's checks before a push; a red main fixed or reverted within the hour; a flaky test ticketed and fixed; a shared file tried in every repo's CI first; machine1's daily check), from KAZOKU-UI-41. A repo takes them with the rest of the family part when it next replaces everything above the marker.
- **Fixed: every draw of the embed panel's picker scrolled the page to the panel.** The picker kept the pressed button in view with `scrollIntoView`, which scrolls the page too, so a page with the panel below the fold jumped to it on load and again each time the language changed. Only the picker's own list scrolls now. New test in `e2e/embed-panel.demo.mjs`.

## [0.15.1] - 2026-11-04

The embed panel asks for one frame at a time.

- **Fixed: the embed panel cancelled its fit frame and asked again**, so a page that counts animation frames (wakusei-planets' freeze test) saw several asked-for frames at once. The panel now asks for one frame and keeps it, reading the choices when it runs. New test in `e2e/embed-panel.demo.mjs`: no frame at rest, and never more than one pending, whatever is pressed.

## [0.15.0] - 2026-11-03

One "Put it in your page" panel for every package of the family.

- **`<kazoku-embed-panel>`** (KAZOKU-UI-40 and KAZOKU-UI-30, decided 2026-11-03). The shared panel takes the best version of each feature so packages can offer the same options. Each package fills it with its own choices and code. The panel includes a **compact picker** for the thing being embedded (chips by group, a search box from twelve things up, buttons that scroll in their own box; or the package's own in the `picker` slot), a **size** (160, 240, 320, 480 by default), **a tab for each way a page is made** (HTML, ES module, React, Vue, Angular, Svelte, iframe, and any a package adds, such as an image address), **the picture the code makes**, built from the same choices and scaled to fit its box at every size on every screen (wakusei-planets' Venus was cut off on the right), **Copy** with its name on it and a polite "Copied", **Open the embed page**, **Read the docs** and **the credit line**. Slots keep what a package had: `options` (its own choices, between the size and the tabs), `actions` (Save SVG, Download), `picker` and `lede`; `note` and `credits` are a text or a function of the choices. `address` keeps the tab and the size in the link (`?embed=react&size=240`). `lang` (English and Japanese), `theme`, light and dark, 48 px targets, arrow keys, Home and End on the tabs. A package that draws nothing says `no-preview no-size` and still has the tabs, Copy, the docs link and the credit. New part: `@johnmorrisdotca/kazoku-ui/embed-panel`, `/element` and `/define`; the event is `kazoku-embedchange` with `{ kind, size, value, code, reason }`, and `kazoku-embedcopy` follows Copy.
- **`embedSnippet(kind, spec)`** writes the seven ways from one description of the element (`SnippetSpec`: package, CDN address, tag, entry points, attributes, a name, the iframe), taken from wakusei-planets' generators, byte for byte; with `EMBED_KINDS`, `attrText`, `parseKinds`, `parseSizes`, `nearestSize`, `filterItems`, `groupsOf`, `kindLabel`, the labels in both languages and the defaults. The module imports on a server.
- **The must-have list has a new item, `embed-panel`**: the demo's "Put it in your page" is kazoku-ui's panel (`templates/check-standard.mjs`, `STANDARD_VERSION` 2026-11-03; `docs/package-standard.md`). A package that cannot say why in `family.notApplicable`. A repo takes the new check when it is next touched; its rollout is a ticket on the modules board.
- New demo pages `embed-panel.html` (a made-up badge with every part, then a package that draws nothing) and `embed.html` (the badge's embed page), `e2e/embed-panel.demo.mjs` (Chromium and WebKit, desk and phone, light and dark), `test/embed-panel.test.ts`.
- Fixed: the demo server (`scripts/dev.mjs`) crashed on a file that does not exist after answering 200; it reads first.

### Documentation

- A guide, `embed-panel.md`, with its Japanese page and a picture; [the survey](docs/embed-panel-survey.md) of every package's panel and which does each part best; the README, getting started, architecture, labels and upgrading pages; the API reference lists the new part.

## [0.14.0] - 2026-11-03

One speed control for the whole family: the Auto-turn speeds are 0.5×, 1× and 2×, and the same buttons serve a solar system's days a second and a replay bar.

- **`<kazoku-speed-buttons>`** (KAZOKU-UI-46, decided 2026-11-03). The family uses the same row of speed buttons across apps, with one button per speed and no menu. Set `steps` to any numbers (`0.5 1 2` by default, `1 10 100` for days a second, `0.25 0.5 1 2 4` for a replay, `0 1 3600 86400 -3600` for a clock that can stop and run back). The other options are `unit` (`×`, or none), `label` (the group's name, shown and read), `no-label`, `address` and `address-key` (the choice kept in the address, the start left off), `lang` and `theme`. The chosen speed is the `value`, an attribute that follows the reader's choice, and the property; `steps` and `step(1)` (the next speed, round at the ends) are properties too; the page hears `kazoku-speedchange` with `{ value, steps, reason }`. It is the Auto-turn control in the view controls and a part of its own: `@johnmorrisdotca/kazoku-ui/speed-buttons`, `/element` and `/define`, with the pure `parseSteps`, `speedText`, `nearestStep`, `startStep`, `stepFrom`, `parseSpeed` and `SPEED_ADDRESS_KEY`. Reduced motion changes nothing in it. New demo page `speed.html`, a guide in English and Japanese, `e2e/speed-buttons.demo.mjs`, `test/speed-buttons.test.ts`.
- **The view controls' speeds are 0.5×, 1× and 2×**, not Slow, Medium and Fast. The new `pace` attribute is the speed as a multiple of `speed` (1 by default) and follows the buttons; `paces` names other buttons (`paces="1 4 8"`). The address key is now `pace` (`?pace=2`), no longer `speed`, which is a page's own (a clock's, a replay's) and is never read or written by the controls; `?pace=slow` and `?pace=fast` of 0.12 and 0.13 still read as 0.5 and 2. `DEFAULT_KEYS.speed` is `"pace"`, `AddressChoices.pace` a number. `PACES`, `PACE_FACTOR`, `parsePace` and the type `Pace` remain, for the three words. The small speed button of the basic level while the view turns shows `1×` and steps through the speeds.

### Documentation

- A guide, `speed-buttons.md`, with its Japanese page; the view controls guide, README, getting started, architecture, labels and upgrading pages say `pace`, `paces` and the numbers; the API reference lists the new part; a picture of the buttons three ways (`docs/images/speed-buttons-*.webp`).

## [0.13.1] - 2026-11-03

The layouts hold at a phone's width and in any narrow panel.

- **Every layout works at a phone's width and at a desk's** (KAZOKU-UI-42, from the senshu-jerseys 0.36.0 rollout). `horizontal` in a panel as narrow as a phone's (336 px at a 390 px screen, with the page's margins) put the zoom slider's marks over each other and over the minus button, and squashed the bar; now, under 440 px (a phone, or a face wider than the system's), the slider has a row of its own and the buttons sit under it (Centre beside them). `compact` with More open at 300 px let the speeds and Fit reach past the bar on a wide face; the speeds wrap there now. The one-row form of the horizontal bar began at 900 px, where the angle slider was squeezed to 60 px and met Auto-turn and the speed button; it now begins at 1040 px, and the two rows hold between. `classic` on a phone in a panel under 330 px put the speed button over the minus button; it takes the row under them there.
- `e2e/phone-layouts.demo.mjs`: each layout at both levels (`controls`), still, turning, zoomed and with More pressed, at the phone's width and at forced panel widths from 280 px to 1100 px: no two controls overlap, none is outside the controls, a button is at least 47.5 px tall, a slider at least 60 px wide, and the page never scrolls sideways. `advanced` with `compact` holds in all of them; the two senshu tests that broke on it could not be reproduced here, so if one comes back, send its page and width.

## [0.13.0] - 2026-11-03

The wheel over the view zooms it, in every family package that uses the view controls.

- **The wheel zooms** (KAZOKU-UI-45). The wheel over the view now zooms it about the pointer, like a map, about 1.2 times a notch; before, the plain wheel tipped a focused view and only Ctrl or Command with the wheel zoomed. A trackpad's pinch (Ctrl and the wheel) still zooms. Shift and the wheel, or a sideways swipe, turns the view. Tipping is a drag, the arrow keys or the tilt slider. With the pointer anywhere else the wheel scrolls the page; a wheel that starts while the zoom is already at its end that way (turned down at Fit, or up at the most) scrolls the page as well, so it is never trapped, while the steps of a turn that reaches the end part-way through stay with the view, so the page does not jump. A flat view leaves Shift and the wheel and a sideways swipe to the page. `wheelZoomFactor` takes a third argument, `"pinch"` (the default, as before) or `"wheel"`, and `WHEEL_GESTURE_MS` (300) is exported. `key-tilt="wheel"` still swaps the up and down keys.
- The README opens with the package's thumbnail, and the demo carries it as its link preview (og:image) and publishes the card, a dark card and an icon on Pages at `thumbnail.png`, `thumbnail-dark.png` and `icon.png`.

### Documentation

- **Fourteen guides, each with a Japanese page, and a generated API reference.** `docs/guides/` has getting started, view controls, layouts and the zoom slider, the view controller and its arithmetic, the theme switch, the language picker, address state, save image, the shared renderer, frameworks and CSP, accessibility and labels, architecture, troubleshooting and upgrading; each has its Japanese page of the same name in `docs/guides/ja/`. `docs/API.md` is written from the built declarations (`pnpm docs:api`). The README is rewritten into sections around the same material, and no longer says the package is unpublished.
- **Every example runs, and the documentation is checked.** `pnpm test:readme` runs each `ts`, `js` and `html` block of the README and the guides (Node for the scripts, headless Chromium in software for the HTML); `pnpm docs:check` fails when `docs/API.md` is out of date, a guide has no Japanese page or a different set of code blocks, a link or picture is missing, or an export is named nowhere. Both run in `.github/workflows/docs.yml`.
- **Twelve more pictures** in `docs/images/` (the layouts on a phone, the header's switches, address state, save image, the shared renderer and the builder, light and dark), made by `pnpm screenshots`. The hero and the layouts pictures were taken again, because the demo's links now include the builder.
- New demo page: `demo/builder.html`, to choose a part, set its options, see it live and copy the code, in English and in Japanese, with `e2e/builder.demo.mjs`.

## [0.12.0] - 2026-11-03

The view controls in four layouts, chosen by one attribute, and the zoom as a slider with marks. A page that names no layout looks exactly as before.

- **`layout="horizontal|vertical|compact"`** on `<kazoku-view-controls>` (KAZOKU-UI-29). `horizontal` is a tidy bar under the view: the turn on one row, the zoom slider on the next, one row when the bar is 900 px or wider. `vertical` is a column beside the view (`--kazoku-column-width`, 16rem), Auto-turn and More at the top so More stays put. `compact` is one short row (Auto-turn, −, the readout, +, More) that never takes a second row until More is pressed, and then shows everything else under it. `classic` is the default and the bar of 0.10, unchanged. The level (`controls`, More) still says what is shown, the same way in every layout. The host carries `data-layout`, and `data-flat` on a flat view.
- **The zoom slider** in the horizontal, vertical and compact layouts: `zoom-min` to `zoom-max` on a logarithmic scale, marked and labelled at the ends and at the common zooms between them that have room (1×, 2×, 3×, 5× for the default range). The readout stays beside it and both always show the true zoom. − and + still step. A drag or press within 8 px of a mark goes to it, never further. Keys: arrows step by 1.1× and stop on a mark they would pass, Page Up and Down go from mark to mark, Home and End to the ends. A screen reader hears the value as the readout says it. Part names `zoom-slider`.
- **The scale without the element**: `zoomMarks`, `zoomPosition`, `zoomAtPosition`, `zoomStep`, `zoomToMark`, `zoomSnap`, `COMMON_ZOOMS`, `MARK_GAP`, `SLIDER_STEP`, `SNAP_PX`, and `parseLayout`, `LAYOUTS` and the type `Layout`, from `@johnmorrisdotca/kazoku-ui/view-controls`.
- **The layouts demo** (`demo/layouts.html`, on GitHub Pages as `layouts.html`): every layout live, side by side, each with its code and a Copy button, and a row of zoom ranges that changes every slider's marks and the code; one layout at a time, picked from a row, below 1100 px. The main demo takes `?layout=`, `?zoom-min=` and `?zoom-max=`. The README shows the layouts in a picture (`docs/images/layouts-*.webp`, made by `pnpm screenshots`) and a table of what each shows.
- Tests: `test/zoom-scale.test.ts` (the scale, the marks for eight ranges, the keys' steps, the snap, the layout words) and `e2e/layouts.demo.mjs` (each layout's controls, rows and sizes at a phone's width and a desk's, no row added by turning, compact one row on a phone, More staying put in the vertical column, the marks against the limits and the track, the slider by keys, mouse and touch, the slider and readout true after every way of zooming, the slider's name in both languages, and the layouts page).
- **Centre in every layout**: the Centre button of 0.11.0 sits beside the zoom: in the two-row horizontal bar an icon in More's column, so Auto-turn and More never move; its own column on the one-row bar; its own row in the vertical column; with Fit behind More in compact, which stays one row. `e2e/layouts.demo.mjs` checks each.

## [0.11.0] - 2026-11-03

- **Exact grab** (KAZOKU-UI-28, from chikyu-earth's MODULES-200). `grab-radius` on `<kazoku-view-controls>` (and `grabRadius` on `createViewController`, `degreesPerPixel` and a `grabRadius` argument to `dragTurn`): the on-screen radius of a globe or turnable piece in CSS pixels at Fit, or `fit` for half the smaller side of the view. A drag then turns the view by the angle that keeps the touched point under the pointer, on both axes, and the radius grows with the zoom. Left out, nothing changes: the fixed angle across the view (180 degrees across the width, 60 down the height) that moved a globe's ground about 1.5 pixels for each pixel of drag sideways and half a pixel up and down.
- **A Centre button** (KAZOKU-UI-33). Once the view is zoomed or moved, a Centre button (中央) puts the object back in the middle at Fit and the default angle, with a quarter of a second's move (at once under reduced motion; a hand on the view stops it): `element.centre()`, `controller.centre(animate)`, the `centre` word in both languages, `between()` in the maths. The keys Home and 0 do the same without the move. `object-size` (`objectSize`) holds a pan so that at least a quarter of an object smaller than the view stays in view.
- **The drag rule**, written down in `docs/drag-rule.md`: the surface under the pointer follows the pointer, the arrow keys agree, Auto-turn goes the object's real way.
- **`templates/e2e-ground.mjs`**, the shared browser check of the rule (`checkFollowsTheHand`, `checkExactGrab`, and the parts; `picture` names what is photographed and `window` the part of it that is followed, for a thin object such as a rocket), copied unchanged into a package's `e2e/`; a unit test holds its finder. The demo's `grab.html` draws a globe turned with exact grab and is tested with the helper.

## [0.10.1] - 2026-11-02

- **`onContext("restored")`** (KAZOKU-UI-15, found by chikyu-earth). The shared renderer's `onContext` was told `"lost"` and `"unavailable"` but never `"restored"`, although `docs/renderer.md` and the `SharedRendererOptions` type said it was. It is now called when the browser gives the context back, after the focused view draws again. `e2e/renderer.demo.mjs`'s lost-and-restored check reads the events the demo records (`["lost"]`, then `["lost", "restored"]`); it fails on 0.10.0, where the second list is `["lost"]`.
- **`require-ci-workflow` input of `reusable-release.yml`** (KAZOKU-UI-16, from chizu). A package sets `require-ci-workflow: ci.yml` and its release refuses unless that workflow has succeeded on the exact commit being released, so no package publishes a red commit; chizu can drop its own `ci-green` job. Empty by default, so no existing caller changes. A public repository needs no extra permission (a refused token is retried without it); a private one grants `actions: read`. kazoku-ui's own `release.yml` sets it. `test/reusable-release.test.ts` runs the step's shell against a stand-in `curl`: green, a green rerun after a red run, red, still running, never run, a refused token, and an unreadable answer.
- **Local ports moved to 8400-8499** (KAZOKU-UI-24). The demo server (8400), the tests (8401) and the picture script (8402) used 8100-8102, which are fuda-cards' block in the family's port table, so a test run here could land on a fuda-cards session's server. `playwright.config.mjs`, `scripts/dev.mjs`, `scripts/screenshots.mjs`, `CONTRIBUTING.md` and `AGENTS.md` name the new block.

## [0.10.0] - 2026-11-02

The bar has one zoom number, and it is always the true one; the auto-turn speed is in sight whenever the view turns; and the automatic turn asks for a frame only while someone can see the view, in every way an element can be used.

- **The `2×` button is gone.** It was never a readout: it was a preset, "Zoom to 2 times" (`data-b="two"`), and in 0.7 and before it sat between zoom out and zoom in, where it read like one: at the least zoom, with zoom out greyed, the bar said `2×`. Since 0.8 the readout had taken that place, but the preset stayed in advanced, so a bar could show `1×` and `2×` together. A double press on the view still goes to 2 times. The label `zoomTwo` stays for a page's own `words`; a test that presses `[data-b="two"]` has to change.
- **The readout cannot go stale.** It now follows a lowered `zoom-max` or raised `zoom-min` (the view moves inside the new limit and the buttons grey to match; before, the view stayed outside the limit). After an element was moved, the zoom buttons drove the old controller, so the page drew one zoom and the readout said another; that is the move fixed below. Below 1 it keeps two figures, so a small zoom never reads `0×`. A test goes through the buttons, the wheel, a pinch, a double press, Fit, the keys, the address, `set`, the limits, the `zoom` attribute and the fit scale.
- **The speed in basic.** While the view turns, basic shows one small button beside Auto-turn: the word Speed over Slow, Medium or Fast, and a press steps to the next (kept in the address as before). It comes in on Auto-turn's left, so Auto-turn does not move out from under the pointer that pressed it. It adds no row: on a phone it sits in the free room left of the zoom buttons, and on a wider bar the angle's running number makes the room while the view turns (a screen reader still has it). A page with `autoplay` shows it from the start. Advanced keeps the three buttons.
- **A moved element no longer leaves a second loop running.** An element taken off the page and put back (a framework reordering its children, `append` to another parent) got a new controller while its buttons kept driving the old one: Auto-turn then ran a loop nothing suspended, on and off screen, and with `autoplay` a move in the same task started two. The controls now drive the controller in use, a destroyed controller never turns again, and only the controller in use speaks for the element.
- **`element.play()` on an element that is on no page** (never added, or taken off) asks for no frame until it is put on one. It used to run for ever.
- **A plain controller** stops too: `view.bind(element)` holds the turn while that element is off screen or the tab is hidden. It used to take the page's own `suspendTurn()`.
- **A view that opens off screen** asks for no frame until the observer has said it is seen; before, the first frame could be asked for ahead of that answer.
- `e2e/autoplay-loop.demo.mjs` counts at `requestAnimationFrame` itself: 0 callbacks, 0 changes and 0 waiting while out of sight or hidden, at most one callback, one change and one waiting request a page frame otherwise.
- The tests' Chromium runs headless and draws in software (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, in `playwright.config.mjs` and the picture script).
- **The must-have list as a check**: `templates/check-standard.mjs` (copied unchanged into each package as `scripts/check-standard.mjs`) fails when a package lacks its demo on Pages, an embed page, a documentation site with Japanese twins, the family files or tested usage examples (script tag, ES module, bundlers, React, Vue, Svelte, Angular, iframe, TypeScript). An item that cannot apply is named in `package.json` with a reason. [docs/package-standard.md](docs/package-standard.md); the rule is in spx-stats `docs/package-work.md`.

## [0.9.1] - 2026-11-02

No 3D release without a freeze test (decided 2026-11-02, after a graphics-driver kernel panic during a test run). Test kit and release workflow; the parts themselves are unchanged.

- **`SOFTWARE_GL_ARGS`** in `@johnmorrisdotca/kazoku-ui/testing`: the Chromium launch arguments that draw WebGL in software (ANGLE on SwiftShader), for every package's Playwright config. This repository's own config uses them for both Chromium projects, and its WebKit projects skip `renderer.demo.mjs` off CI (WebKit has no software switch).
- **`freeze-command`** input of `reusable-release.yml`: a package with live 3D passes its freeze test (`pnpm test:freeze`), which runs in headless Chromium before anything is published.
- The rule is written in `docs/renderer.md` ("The rule: no 3D release without a freeze test") and in `docs/release-workflow.md`.

## [0.9.0] - 2026-11-02

The sixth and seventh parts: the shared 3D renderer, at `@johnmorrisdotca/kazoku-ui/renderer`, and the freeze checks for a 3D package's e2e, at `@johnmorrisdotca/kazoku-ui/testing`.

- **One WebGL context per page.** `createSharedRenderer({ load: () => import("three") })` makes one renderer and moves its canvas to the focused view's host (`view.focus()`); every other view shows a still. Thirty views and fifty changes of focus make one context and one canvas. three.js is an optional peer (`peerDependencies`, `peerDependenciesMeta`) and is never imported or bundled by this package: the page passes the dynamic import, so three loads only when the first view goes live (a demo page checks it).
- **Shared assets with reference counts** (`createAssetCache`, and `assets.acquire(key, make, dispose)` inside an item's `build`): made once per key, freed after a short linger when the last view lets go; `disposeDeep` frees a loaded model.
- **Stills** (`view.showStill()`): rendered once from the same renderer, one at a time, into a PNG blob in an `<img>`; items with the same key share one; a least-recently-used list with a byte budget (32 MB decoded) frees the rest, and an evicted still is made again when needed.
- **Drawing on demand** (`createScheduler`): one frame loop for every view, nothing drawn or requested at rest, exactly one frame requested at a time (a change event inside a draw adds none), a per-frame budget (2 draws, 10 ms) with the focused view first, and no frames while the view is out of sight or the tab hidden. After `releaseMs` (30 s) out of sight the context is let go and made again when the view is seen.
- **Pixel budget in one place** (`pixelRatioFor`): 6 million pixels, 4096 a side, ratio 2; a 5K screen at ratio 2 is drawn inside it, not at 24 MP.
- **Context loss** (`webglcontextlost` and `webglcontextrestored`) is handled in one place: drawing stops and the still shows, then the view draws again; `onContext` is told.
- **`/testing`**: `COUNT_SCRIPT` (an init script that counts WebGL contexts, GPU objects made and deleted, draws and animation frames), `readCounts`, `gpuObjects`, `canvasSize`, `withinPixelBudget`. It names no test framework.
- Demo `renderer.html` (thirty views on one renderer, Fill the window) and `renderer-lazy.html`; `e2e/renderer.demo.mjs` asserts contexts = 1 over fifty focus changes, 0 draws and 0 frame requests at rest, flat GPU objects, cache and heap over fifty more, the canvas within budget on a 5120x2880 screen at ratio 2, a lost and restored context, out of sight, the stills' byte budget, and three.js fetched only on demand. Docs: `docs/renderer.md`. Size: 8.9 KB gzipped for the renderer and 1.6 KB for the kit.

## [0.8.0] - 2026-11-02

The view controls show the zoom, control the auto-turn speed, and come in two levels so the bar stays simple.

- **Zoom readout.** A button between zoom out and zoom in shows the zoom (`1×`, `2.4×`); tapping it goes back to Fit. A screen reader is told "Zoom level 2.4×" once the zoom has settled (a polite status, not on load, not for every step of a pinch).
- **Auto-turn speed.** Slow, Medium and Fast: half, once and twice the `speed` attribute (30 degrees a second). It never stops or restarts the turn. Kept in the address as `?speed=slow` or `?speed=fast` (key renameable with `address-keys="speed:pace"`); Medium leaves the address, and a page's own `speed` value is left alone. `parseAddress` and `formatAddress` take and give an optional `pace`.
- **`controls="basic|advanced"`.** Basic is the default and shows the angle slider, Auto-turn, zoom out and in with the readout, Fit and a small More button. Advanced (More, or the attribute) adds tilt, speed, Front, 2 times, the pan pad and Move or Turn. The reader's choice is remembered in `localStorage` (`kazoku-view-controls`, or the key `storage` names) and beats the attribute written in the markup; the host carries `data-level`.
- **Changed default.** The default bar is simpler than 0.7: tilt, Front, 2 times, the pan pad and Move or Turn are behind More. A page that wants them from the start sets `controls="advanced"`.
- New pure exports from `view-controls`: `parseLevel`, `parsePace`, `zoomText`, `PACES`, `PACE_FACTOR`, `LEVEL_STORAGE_KEY`. New labels `zoomLevel`, `zoomReset`, `more`, `speed`, `slow`, `medium`, `fast` in English and Japanese (the Japanese is to be read by a native speaker).

## [0.7.3] - 2026-11-02

One agent-instruction template for the family's package repos. Tooling and docs only; the package is unchanged.

- `templates/AGENTS.md`: the family rules above a marker (read spx-stats `docs/package-work.md` first, the board and ticket prefix with `--area`, ports, commits, checks, the release path, hand-off project, reporting) and a Facts table plus a "This repo" section below it for what is true only in one repo. Public: no private host, path or key.
- `docs/agents-template.md`: how to adopt it, and which repos would. `test/template.test.ts` holds the marker, the table and the privacy rule.

## [0.7.2] - 2026-11-02

One release workflow for all the family's packages.

- `.github/workflows/reusable-release.yml` (`workflow_call`): from main, the tag equals `package.json`'s version, the repo's check script runs, a version already on npm is skipped, the `v<version>` tag is made if missing, then `npm publish --provenance` by trusted publishing. Inputs: `node-version`, `install-command`, `check-command`, `github-release`.
- This repo's `release.yml` now only calls it (same file name, so its npmjs.com trusted-publisher entry is unchanged) and still makes the GitHub release with the tarball.
- `docs/release-workflow.md`: npm trusted publishing accepts a called workflow; the publisher entry names the calling file; how to move another repo over.

## [0.7.1] - 2026-11-02

The automatic turn no longer runs when nothing can see the view.

- While the `for` element (else the controls) is scrolled out of sight, or the tab is hidden, the frame loop stops: no animation frame is requested and no `kazoku-viewchange` with reason `auto` is sent. `turning` stays true and the turn resumes where it was. It uses `IntersectionObserver` and `visibilitychange`; without `IntersectionObserver` the view counts as on screen.
- New attribute `autoplay-for` (seconds): the `autoplay` turn stops by itself after that long, counting only time spent turning. Left out, nothing changes.
- The controller gains `suspendTurn()`, `resumeTurn()` (nesting) and `play(seconds)`. A bare `play()` and the Auto-turn button are unchanged.

## [0.7.0] - 2026-11-02

The fifth part: save as an image, at `@johnmorrisdotca/kazoku-ui/save-image` (and `/save-image/element`, `/save-image/define`).

- `<kazoku-save-image for="id">`: Save PNG and Save SVG buttons (48 px, light and dark, English and Japanese) for a canvas, an SVG or any element. A canvas is saved as a PNG at its own pixel size. An SVG is saved as a stand-alone SVG (namespaces, size, `viewBox` and the styles it is drawn in written into it) or as a PNG; any other element as a PNG drawn through a `foreignObject` with its computed styles, a canvas inside it drawn in as a picture.
- Attributes `formats`, `name`, `scale` (2 by default, held to 8192 pixels a side and 36 million in all), `background` (the colour behind a PNG), `manual` (make the picture and the event, download nothing), `no-inline-styles`, `lang`, `theme`. `element.save(format)` and `element.target`.
- Events `kazoku-save` (`{ blob, format, width, height, filename, reason }`) and `kazoku-saveerror` (`{ format, error, reason }`), and a status line for a screen reader.
- The element-free functions (`renderImage`, `saveImage`, `downloadBlob`, `serializeSvg`, `serializeElement`, `svgToPng`, `filenameFor`, `parseFormats`, `pixelSize`) import on a server. Docs: `docs/save-image.md`, with what a picture of an element cannot carry (web fonts, `::before`, cross-origin images).
- Under a strict policy it needs `img-src data:` for an SVG or element PNG (a canvas needs nothing); `demo/csp.html` now has `img-src data:` and a save button.
- The demo has `save-image.html`: a canvas, an SVG and a piece of the page, each saved and shown back. Existing elements are unchanged.

## [0.6.0] - 2026-11-02

The fourth part: choices kept in the address, at `@johnmorrisdotca/kazoku-ui/address-state`. No element.

- `createAddressState({ defaults, delay, host })`: `get`, `has`, `all`, `set`, `setMany`, `remove`, `subscribe(listener, keys?)`, `flush`, `destroy`. It writes with `replaceState` (no history entry; the path, hash and other parameters kept; a value equal to its default leaves the address), as one write for the changes inside `delay` (250 ms by default; 0 writes at once). A subscriber hears each change made through any state on the page, with `{ key, value, previous, source }`, and the reader going back or forward (`source: "navigation"`). A page that cannot change its address still works.
- The smaller pieces: `readParams`, `readParam`, `applyParams(search, changes, defaults?)` and `createAddressWriter({ delay, host })` (`write(compute)`, `flush()`, `cancel()`). All of it imports on a server.
- The view controls now write their address through `createAddressWriter`, the theme switch and the language picker through `createAddressState`: the same addresses, the same quarter-second write for the view controls, nothing changes for a page.
- Docs: `docs/address-state.md`. The demo's `address.html` keeps a name, a size and dots in the address beside the theme switch and the language picker.

## [0.5.0] - 2026-11-02

The third part: the language picker, at `@johnmorrisdotca/kazoku-ui/language-picker` (and `/language-picker/element`, `/language-picker/define`).

- `<kazoku-language-picker languages="en ja">`: a button for each language the page lists, each in its own name (English, 日本語, Français; any other code is named by `Intl.DisplayNames` in its own language). It writes the choice as `lang` on a `target` (the page's `<html>` by default) and sends `kazoku-languagechange` with `{ lang, previous, reason, target }` (reasons `init`, `user`, `set`, `external`). Each button carries its own `lang`.
- It starts in the language of the address (`address`, `?lang=`, `address-key`), else the store (`storage`, in a try/catch), else `value`, else the reader's browser languages (`ja-JP` is `ja`), else what the target's `lang` says, else the first code. Another writer of the target's `lang` moves it with it.
- The pure entry (`parseLanguages`, `matchLanguage`, `languageName`, `startingLanguage`, `applyLanguage`, the words) imports on a server. Docs: `docs/language-picker.md`.
- Under a strict `style-src`, like the others. The demo's English and 日本語 buttons are now a picker, and the view controls and theme switch answer to it.
- The theme switch and the view controls are unchanged (the theme switch shares its target and store code with the picker; same behaviour).

## [0.4.0] - 2026-11-01

The second part: the theme switch, at `@johnmorrisdotca/kazoku-ui/theme-switch` (and `/theme-switch/element`, `/theme-switch/define`).

- `<kazoku-theme-switch>`: Light, Dark and Auto as 48 px buttons. It writes the choice as `data-theme` on a `target` (the page's `<html>` by default; Auto removes the attribute so the device decides), and sends `kazoku-themechange` with `{ choice, scheme, reason, target }` (reasons `init`, `user`, `set`, `system`, `external`).
- It remembers the choice in the address (`address`, `address-key`) and in `localStorage` (`storage`, in a try/catch: a browser that keeps nothing still switches). Read in the order address, store, `value`, the target's own `data-theme`.
- Another writer of the target's `data-theme` moves the switch with it, and a change of the device's colours is an event while on Auto. `modes="light dark"` leaves Auto out. `target` is found in the switch's own tree first, so it works inside a shadow root.
- The element is light or dark with the page's `data-theme`, not only the device's, so it is dark in a page forced dark on a light device. Labels in English and Japanese. Under a strict `style-src`, like the view controls.
- The pure entry (`readTheme`, `applyTheme`, `resolveTheme`, `themeOf`, `parseModes`, `parseTheme`, the words) imports on a server. Docs: `docs/theme-switch.md`. The demo has a switch in its header and tells the view controls.
- The view controls are unchanged.

## [0.3.1] - 2026-11-01

- The styles now pass a strict Content-Security-Policy. `<kazoku-view-controls>` adopts its styles as a constructable stylesheet (`adoptedStyleSheets`), which `style-src 'self'` allows with no `'unsafe-inline'` and no hash; before, it wrote a `<style>` into its shadow root and a strict `style-src` blocked it. Elements with the same styles share one sheet.
- A browser without constructable stylesheets gets the `<style>` as before, now carrying the element's `nonce` (`<kazoku-view-controls nonce="...">` or `element.nonce`), so a page with `style-src 'nonce-...'` allows it.
- What a page needs is in `docs/csp.md`. The demo has `csp.html` (`style-src 'self'`) and `csp-nonce.html`, both with `?fallback` to force the `<style>` route, and `e2e/csp.demo.mjs` plays them in Chromium and WebKit.
- Defaults and the look are unchanged.

## [0.3.0] - 2026-11-01

- Zoom about a point of your own: the `anchor` attribute (`x,y`), the `element.anchor` setter and the controller's `anchor` member and option take a point in CSS pixels from the view's middle at Fit. The + and - buttons, the 2x button and the + and - keys zoom about it, and it stays fixed on screen within a pixel; wheel, pinch and double tap still zoom about the pointer. With no anchor they zoom about the middle, as before. `zoomAt` and `zoomBy` with no point use it.
- Arrow Up the way a wheel goes: `key-tilt="wheel"` (option `keyTilt: "wheel"`) makes Arrow Up tip the way a wheel turned up does. The default, `drag`, still tips like a drag up.
- `stop-turn` (option `stopTurn`) stops the automatic turn on a press, the wheel or a key on the view, with a `pause` event. Off by default; buttons and sliders never stop it.
- `tilt-step` (option `tiltStep`) rounds the tilt of a drag to a multiple of this many degrees; `1` gives whole degrees. `dragTurn` takes it as a seventh argument. 0 by default.
- The demo switches them on in its address: `?anchor=pin`, `?key-tilt=wheel`, `?stop-turn`, `?tilt-step=1`.

## [0.2.1] - 2026-11-01

- `ignore` now sees through shadow DOM: it tests the elements on the event's `composedPath()`, from the innermost up to the view, so a button inside a web component's open shadow root is left alone. Before, only the event's target (the host) was tested. A closed shadow root stays a limit: mark its host with `data-kazoku-ignore`.

## [0.2.0] - 2026-11-01

- A button, link or form control inside the view still works: a pointer press on a child that matches the new `ignore` selector is not captured, so the click goes through and a drag from the empty view still turns it. Attribute `ignore` and `createViewController` option `ignore`; the default is `button, a, input, select, textarea, label, [data-kazoku-ignore]` (`DEFAULT_IGNORE`); `ignore=""` leaves nothing alone.
- Open at a zoom set against the page's fit scale: `zoom` is `fit` (the default, unchanged) or a number where 1 is the scene's natural size, and `fit-scale` / `setFitScale(n)` / the `fitScale` option tell the controls what zoom 1 means. The event's `zoom` stays 1 at Fit. New controller members `fitScale`, `startZoom`, `setStartZoom`; a new `fit-scale` reason in the event. `formatAddress` takes a fifth argument, `startZoom`, so the opening zoom keeps the address plain.

## [0.1.0] - 2026-11-01

The first release, and its first part: view controls, at `@johnmorrisdotca/kazoku-ui/view-controls`.

- `<kazoku-view-controls>`, a framework-free custom element (`/view-controls/element`, registered by `/view-controls/define`, which leaves a tag already taken alone), and `createViewController`, the same hands without an element.
- Angle and tilt sliders, Auto-turn with play and pause, Front; zoom out, 2 times, in and Fit; zoom about the pointer and with Ctrl or Command and the wheel; the four-arrow pan pad and the Move or Turn choice for a drag.
- Touch: one finger turns at 1x and moves the view when zoomed in; two fingers pinch.
- Choices kept in the address, with keys you can rename (`parseAddress`, `formatAddress`).
- It never draws: it reports `{ yaw, tilt, zoom, panX, panY, turning, drag }` in a `kazoku-viewchange` event or an `onChange` callback.
- Labels in English and Japanese; light and dark; 48 px touch targets; a compact bar on a phone; no automatic turn for a reader who prefers reduced motion.
- No runtime dependencies.

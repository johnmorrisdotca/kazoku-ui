# Shared UX guidelines

These rules apply to family sites and package demos. Use the shared parts where they fit so visitors find the same controls from one site to the next. The [family look guide](guides/family-look.md) covers the shared header and styles. The [package standard](package-standard.md) covers the files each demo ships.

## 1. Language control

Put a globe and the current language code in the header button, such as EN, JA or ZH-TW. Title the list with the English word “Language” even when the page uses another language. Show each language's own name, with its English name in small text under it where the two differ, so English is written once. Use flags only as decoration. Visitors need to find the control and recognize their language before they can read the page.

`<kazoku-language-picker>` draws this by default, and the family header that `familyHeader()` writes ([family look guide](guides/family-look.md)) holds it beside the page links. `check-standard.mjs` refuses `inline`, the row of buttons, in a demo page's header.

**Check.** Open the page in a language you cannot read. Find the globe without opening another menu, switch languages, and check the new code, the title and the names in every row. The [language picker demo tests](../e2e/language-picker.demo.mjs) cover these labels in the shared part.

> 地球のマークと現在の言語コードをボタンに表示します。一覧の見出しには英語の「Language」を入れます。各言語は、その言語での名前で並べます。英語以外の言語には、名前の下に英語名も小さく表示します。旗は飾りにだけ使います。

## 2. Overlays are for quick lookups

Use overlays for search, a directory, a language list or settings. Give anything people spend time reading or working in its own page and address. Use one shared header across the site's pages so visitors can orient themselves even when they arrive from a link.

**Check.** Open a long reading or editing view from a copied address and navigate between pages. Check for the same header throughout. The package standard's `page-frame` item checks the title, header and credits in demo sources, with its stated exceptions for embeds and test pages.

> 検索や設定など、短い操作には重ねて表示するパネルを使います。時間をかけて読むものや作業するものには、固有のアドレスがあるページを用意します。ヘッダーはサイト内で共通にします。

## 3. Overlays share one frame

Use the same border, title size, close button size and placement, and row style in each overlay on a site. A familiar frame helps visitors find the title, choices and way out quickly.

**Check.** Open search, language and settings at the same viewport width. Compare their borders, titles, close buttons and rows. Repeat at phone width.

> サイト内のパネルは、枠線、見出しの大きさ、閉じるボタンの大きさと位置、各行の見た目をそろえます。

## 4. Settings have a Reset

Provide a Reset button that restores the panel's defaults. Disable it when every setting is at its default, including on first open and immediately after Reset. Visitors can experiment and get back to a known state in one step.

**Check.** Open with defaults, change several values, then press Reset. Confirm the values and the view return to their defaults and Reset becomes disabled again.

> 設定には初期値に戻すボタンを置きます。すべての項目が初期値のときは、ボタンを無効にします。

## 5. A setting keeps something on screen

Skip any part of a sequence that would draw nothing under the current settings. For example, skip the guide-only frames when guide lines are hidden. Hide controls that have no effect in that state. This keeps playback useful and makes the available actions clear.

**Check.** Turn off guide lines and replay from the beginning. The first visible part should start immediately, and the guide-only controls should disappear until they apply again.

> 設定によって何も表示されない場面は飛ばします。その状態で使えない操作は隠します。

## 6. Addresses can be shared

Give every day or selected item its own address, such as `/today/2026-12-22`. Use the plain address, such as `/today`, for the current day or choice. Links then work for another visitor and still point to the same thing after the current selection changes.

**Check.** Copy the explicit address, change the day or choice, and open the copy in a fresh session. Confirm it restores the original selection and the plain address shows the current one. Use the [address state guide](guides/address-state.md) for choices held in the URL.

> 日付や選んだ項目がアドレスに残るようにします。指定のないアドレスでは、現在の日付や項目を表示します。

## 7. Choices stay in reach

Use button rows, tabs, a grid or search to keep the selection and its options on one screen. A single small “More options” fold is enough, and a code fold may sit beside its demo. Visitors can see their options and the result together.

**Check.** Make and change a selection at phone and desktop widths. Review each `demo/*.html` source for at most one `<details>` of options per page, code folds aside. Review generated content too if it adds folds.

> 選択にはボタンの列、タブ、グリッド、検索を使います。選んだものと、その設定を同じ画面に収めます。選択肢の小さな折りたたみは一つまでにします。コードを見せる折りたたみは、デモの横に置けます。

## 8. Lists and bars align

Give lists and search results the same columns and column widths at a given viewport width. Give the controls in a top bar the same height. This keeps content easy to scan and controls easy to locate when the results change.

**Check.** Compare the unfiltered list and search results at the same phone or desktop width. Check that their columns match and measure the top bar controls' heights.

> 一覧と検索結果は、同じ画面幅で列とその幅をそろえます。上部のバーに並ぶ操作ボタンも、高さをそろえます。

## 9. Pressing a label preserves the scale

Move the labelled item into view when its label is pressed. Keep the current scale so visitors retain their bearings and can read the item in context.

**Check.** Record the scale, press a label near the edge of the view and confirm the item comes into view at the same scale.

> ラベルを押すと、対象が見える位置に移動します。拡大率はそのままにします。

## 10. Maps and plans can be explored

Make every edge reachable by scrolling at any viewport size. Provide a search and make each legend entry a button that highlights its kind on the map or plan. Visitors can find a known place or explore a category.

**Check.** At the smallest and largest supported widths, scroll to every edge, press each legend button and search for a place near the far edge.

> どの画面サイズでも、地図や図面の端までスクロールできるようにします。検索を用意し、凡例のボタンを押すと、その種類が目立つようにします。

## 11. Loading is stated in words

Show a visible loading message for work that takes more than a moment. Words let visitors distinguish a busy page from an empty or unresponsive one.

**Check.** Slow a request or calculation enough to see the wait. Confirm loading is stated in text while the work is pending and the message clears when it finishes or fails.

> 処理に時間がかかるときは、読み込み中であることを文字で伝えます。

## 12. Counts come from data

Compute displayed counts from the data at build time or run time. Use the same set of items the count describes. The number then follows additions, removals and filters.

**Check.** Find where the displayed count is computed. Add or remove an item in test data and confirm the next build or render gives the new count.

> 件数はデータから、ビルド時か表示時に計算します。

## 13. Pages limit timed server requests

Fetch on demand. Where a live view needs polling, keep requests about 15 seconds apart or more, suspend polling while the tab is hidden, and stop when the view is idle. Timers otherwise keep spending server capacity after visitors stop using the view.

**Check.** Observe requests with the view active, with the tab hidden, and after the idle period. Check the active interval and confirm timed requests stop in both inactive states.

> サーバーへの定期的な問い合わせは、少なくとも15秒程度の間隔を空けます。タブが見えていないときや、操作がなくなったときは停止します。

## Checks to add

| Rule | Source check | Before adding it to the package standard |
| --- | --- | --- |
| Language control | For a header that writes its own control in place of the shared picker, inspect the label data for the globe and current code binding, the English title word, and both names in each row. `check-standard.mjs` already refuses the shared picker's row of buttons in a header. | Sites with custom language controls need to adopt the shared picker or expose equivalent labels. Keep the rendered label tests with the shared picker. |
| Settings Reset | Inspect the settings markup or generator for a Reset button and the state logic for its disabled binding. Keep the default, changed and restored states in a local behavior test. | Existing panels own their settings markup and reset logic. Adopt a common source pattern before adding a family-wide check. |
| One small fold | In each `demo/*.html` file, count actual opening `<details>` tags. Ignore comments, examples displayed as text and code folds beside a demo. Report filenames with more than one. | Existing demo pages with multiple folds need to migrate their choices first. |

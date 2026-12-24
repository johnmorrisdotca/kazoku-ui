# Shared UX guidelines

These rules apply to family sites and package demos. Use the shared parts where they fit, so that visitors find the same controls on every site. The [family look guide](guides/family-look.md) covers the shared header and styles. The [package standard](package-standard.md) covers the files that each demo has.

## 1. Language control

Put a globe and the current language code in the header button, such as EN, JA or ZH-TW. Title the list with the English word “Language” even when the page uses another language. Show each language's own name, with its English name below it in small text if the two differ. Use flags only as decoration. Visitors need to find the control and recognize their language before they can read the page.

`<kazoku-language-picker>` draws this by default, and the family header from `familyHeader()` ([family look guide](guides/family-look.md)) has it beside the page links. `check-standard.mjs` reports an error if a demo page's header uses `inline`, the row of buttons.

[Languages on a site](site-languages.md) covers addresses, word files and language codes.

**Check.** Open the page in a language you cannot read. Find the globe without opening another menu, switch languages, and check the new code, the title and the names in every row. The [language picker demo tests](../e2e/language-picker.demo.mjs) cover these labels in the shared part.

> 地球のマークと現在の言語コードをボタンに表示します。一覧の見出しには英語の「Language」を入れます。各言語は、その言語での名前で並べます。英語以外の言語には、名前の下に英語名も小さく表示します。旗は飾りにだけ使います。

## 2. Overlays are for quick lookups

Use overlays for search, a directory, a language list or settings. If people spend time reading or working in something, give it its own page and address. Use one shared header on all pages of the site, so that visitors who arrive from a link know where they are.

**Check.** Open a long reading or editing view from a copied address and go to other pages. Every page should have the same header. The package standard's `page-frame` item checks the title, header and credits in demo sources, except on embed and test pages.

> 検索や設定など、短い操作には重ねて表示するパネルを使います。時間をかけて読むものや作業するものには、固有のアドレスがあるページを用意します。ヘッダーはサイト内で共通にします。

## 3. Overlays share one frame

Use the same border, title size, close button size and placement, and row style in each overlay on a site. Visitors then find the title, the choices and the close button quickly.

**Check.** Open search, language and settings at the same viewport width. Compare their borders, titles, close buttons and rows. Repeat at phone width.

> サイト内のパネルは、枠線、見出しの大きさ、閉じるボタンの大きさと位置、各行の見た目をそろえます。

## 4. Settings have a Reset

Provide a Reset button that restores the panel's defaults. Disable it when every setting is at its default, including on first open and immediately after Reset. Visitors can then try settings and return to the defaults in one step.

**Check.** Open with defaults, change several values, then press Reset. Confirm the values and the view return to their defaults and Reset becomes disabled again.

> 設定には初期値に戻すボタンを置きます。すべての項目が初期値のときは、ボタンを無効にします。

## 5. No setting leaves the screen empty

Skip any part of a sequence that would draw nothing under the current settings. For example, skip the guide-only frames when guide lines are hidden. Hide controls that have no effect in that state. 

**Check.** Turn off guide lines and replay from the beginning. The first visible part should start immediately, and the guide-only controls should disappear until they apply again.

> 設定によって何も表示されない場面は飛ばします。その状態で使えない操作は隠します。

## 6. Addresses can be shared

Give every day or selected item its own address, such as `/today/2026-12-22`. Use the plain address, such as `/today`, for the current day or choice. Links then work for other visitors, and still open the same item after the current selection changes.

**Check.** Copy the explicit address, change the day or choice, and open the copy in a fresh session. Confirm that it restores the original selection, and that the plain address shows the current one. Use the [address state guide](guides/address-state.md) for choices stored in the URL.

> 日付や選んだ項目がアドレスに残るようにします。指定のないアドレスでは、現在の日付や項目を表示します。

## 7. Choices and results on one screen

Use button rows, tabs, a grid or search to keep the selection and its options on one screen. One small “More options” fold is allowed, and a demo may have a code fold beside it. Visitors can then see their options and the result together.

**Check.** Make and change a selection at phone and desktop widths. Review each `demo/*.html` source for at most one `<details>` of options per page, code folds aside. Review generated content too if it adds folds.

> 選択にはボタンの列、タブ、グリッド、検索を使います。選んだものと、その設定を同じ画面に収めます。選択肢の小さな折りたたみは一つまでにします。コードを見せる折りたたみは、デモの横に置けます。

## 8. Lists and bars align

Give lists and search results the same columns and column widths at a given viewport width. Give the controls in a top bar the same height. Content is then easy to scan, and controls stay in the same place when the results change.

**Check.** Compare the unfiltered list and search results at the same phone or desktop width. Check that their columns match and measure the top bar controls' heights.

> 一覧と検索結果は、同じ画面幅で列とその幅をそろえます。上部のバーに並ぶ操作ボタンも、高さをそろえます。

## 9. Pressing a label does not change the scale

Move the labelled item into view when its label is pressed. Keep the current scale, so that visitors still know where they are on the map.

**Check.** Record the scale, press a label near the edge of the view and confirm the item comes into view at the same scale.

> ラベルを押すと、対象が見える位置に移動します。拡大率はそのままにします。

## 10. Maps and plans scroll and have a search

Make every edge reachable by scrolling at any viewport size. Provide a search, and make each legend entry a button that highlights its kind on the map or plan. Visitors can then find a known place or see all places of one kind.

**Check.** At the smallest and largest supported widths, scroll to every edge, press each legend button and search for a place near the far edge.

> どの画面サイズでも、地図や図面の端までスクロールできるようにします。検索を用意し、凡例のボタンを押すと、その種類が目立つようにします。

## 11. Show loading as text

Show a loading message for work that takes more than a moment. Visitors can then tell that the page is busy, and not empty or broken.

**Check.** Slow a request or calculation enough to see the wait. Confirm that the message is shown while the work runs, and removed when it finishes or fails.

> 処理に時間がかかるときは、読み込み中であることを文字で伝えます。

## 12. Counts are computed from the data

Compute displayed counts from the data at build time or run time, using the same set of items that the count describes. The number is then correct after additions, removals and filters.

**Check.** Find where the displayed count is computed. Add or remove an item in test data and confirm the next build or render gives the new count.

> 件数はデータから、ビルド時か表示時に計算します。

## 13. Pages limit timed server requests

Fetch on demand. If a live view needs polling, send requests at least about 15 seconds apart, pause polling while the tab is hidden, and stop when the view is idle. Otherwise, timers keep using the server after visitors have stopped using the view.

**Check.** Observe requests with the view active, with the tab hidden, and after the idle period. Check the active interval and confirm timed requests stop in both inactive states.

> サーバーへの定期的な問い合わせは、少なくとも15秒程度の間隔を空けます。タブが見えていないときや、操作がなくなったときは停止します。

## Checks to add

| Rule | Source check | Before adding it to the package standard |
| --- | --- | --- |
| Language control | For a header that writes its own control in place of the shared picker, inspect the label data for the globe, the current code, the English title word, and both names in each row. `check-standard.mjs` already checks that the shared picker's row of buttons is not in a header. | Sites with their own language control need to use the shared picker or provide the same labels. Keep the tests of the displayed labels with the shared picker. |
| Settings Reset | Inspect the settings markup or generator for a Reset button and the code that disables it. Keep a local behaviour test for the default, changed and restored states. | Existing panels have their own settings markup and reset code. Choose a common pattern before adding a family-wide check. |
| One small fold | In each `demo/*.html` file, count actual opening `<details>` tags. Ignore comments, examples displayed as text and code folds beside a demo. Report filenames with more than one. | Demo pages that now have more than one fold need to change first. |

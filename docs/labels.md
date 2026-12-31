# Labels

The labels of the view controls, the theme switch, the language picker, the save-image buttons, the speed buttons and the embed panel, in English and Japanese. There are French labels too, in each part's `words.ts`. `lang="ja"` (on the element or on a parent) selects Japanese, `lang="fr"` French, and any other value English. Every key is in all three
languages, and `test/controller.test.ts` checks this. You can replace any label with your own words: `element.words = { front: "Home" }`, or `wordsFor("ja", { front: "ホーム" })`.

The Japanese is written for the interface and has not yet been read by a native speaker.

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | View controls | 表示の操作 | hyōji no sōsa, controls of the view |
| `angle` | Angle | 角度 | kakudo, angle |
| `tilt` | Tilt | 傾き | katamuki, tilt |
| `autoTurn` | Auto-turn | 自動回転 | jidō kaiten, automatic turning |
| `front` | Front | 正面 | shōmen, front |
| `zoom` | Zoom | ズーム | zūmu, zoom |
| `zoomOut` | Zoom out | 縮小 | shukushō, make smaller |
| `zoomTwo` | Zoom to 2 times | 2倍にする | nibai ni suru, make it 2 times (no longer shown; still accepted in a page's own `words`) |
| `zoomIn` | Zoom in | 拡大 | kakudai, make larger |
| `fit` | Fit | 全体表示 | zentai hyōji, show the whole |
| `centre` | Centre | 中央 | chūō, the middle |
| `pan` | Move the view | 表示を動かす | hyōji o ugokasu, move the view |
| `panLeft` | Move left | 左へ動かす | hidari e ugokasu, move it to the left |
| `panRight` | Move right | 右へ動かす | migi e ugokasu, move it to the right |
| `panUp` | Move up | 上へ動かす | ue e ugokasu, move it up |
| `panDown` | Move down | 下へ動かす | shita e ugokasu, move it down |
| `zoomLevel` | Zoom level | ズーム倍率 | zūmu bairitsu, zoom ratio |
| `zoomReset` | back to Fit | 全体表示に戻す | zentai hyōji ni modosu, put back to showing the whole (after the zoom level, joined with 、 in Japanese) |
| `more` | More | 詳細 | shōsai, details |
| `speed` | One turn in | 1周 | isshū, one full round (the turn speeds' name: they say how long one turn of the view takes) |
| `seconds` | {n} s | {n}秒 | {n} byō, {n} seconds (on a turn speed button) |
| `minutes` | {n} min | {n}分 | {n} fun, {n} minutes (on a turn speed button) |
| `turnEvery` | The view turns once in {t} | {t}で1周します | {t} de isshū shimasu, it goes round once in {t} (read out) |
| `secondsLong` | {n} seconds | {n}秒 | {n} byō, {n} seconds |
| `minutesLong` | {n} minutes | {n}分 | {n} fun, {n} minutes |
| `secondLong`, `minuteLong` | {n} second, {n} minute | {n}秒, {n}分 | the same for exactly one |
| `direction` | Turn direction | 回る向き | mawaru muki, the way it turns (the Left and Right buttons' group) |
| `turnLeft` | Left | 左へ | hidari e, to the left |
| `turnRight` | Right | 右へ | migi e, to the right |
| `slow` | Slow | 遅い | osoi, slow |
| `medium` | Medium | 標準 | hyōjun, standard |
| `fast` | Fast | 速い | hayai, fast |
| `gestures` | Turn: drag, at any zoom. Tilt: drag up or down. Roll: Shift and a drag, or a two-finger twist. Move: the wheel, Shift and the wheel, Ctrl or Command and a drag, Space and a drag, the middle or right button, or two fingers. Zoom: Ctrl, Command or Alt with the wheel, or a pinch. Keys: the arrows turn, + and - zoom. Front and Fit: double-click when zoomed in, Home or 0. | 回転：どの拡大率でもドラッグ。傾き：上下のドラッグ。ロール：Shiftを押しながらのドラッグ、または2本指のひねり。移動：ホイール、Shiftとホイール、CtrlまたはCommandを押しながらのドラッグ、Spaceを押しながらのドラッグ、マウスの中ボタンか右ボタン、または2本指のドラッグ。ズーム：Ctrl、Command、またはAltを押しながらのホイール、あるいはピンチ。キー：矢印で回転、「+」と「-」で拡大と縮小。正面と全体表示：拡大中にダブルクリック、Homeまたは0。 | kaiten, drag. The gesture list a screen reader reads. Not shown. |

## Theme switch

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Colour theme | テーマ | tēma, theme |
| `light` | Light | ライト | raito, light |
| `dark` | Dark | ダーク | dāku, dark |
| `auto` | Auto | 自動 | jidō, automatic (the device decides) |

## Language picker

One label. The languages themselves are never translated: each is written in its own language (English, 日本語, Français).

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Language | 言語 | gengo, language |

## Save image

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Save image | 画像を保存 | gazō o hozon, save the picture |
| `png` | Save PNG | PNGで保存 | PNG de hozon, save as PNG |
| `svg` | Save SVG | SVGで保存 | SVG de hozon, save as SVG |
| `saved` | Saved | 保存しました | hozon shimashita, it was saved |
| `failed` | Could not save | 保存できませんでした | hozon dekimasen deshita, it could not be saved |

## Speed buttons

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Speed | 速さ | hayasa, speed (the group's name; a `label` attribute replaces it) |

The buttons themselves say their numbers (`0.5×`, `1×`, `2×`), which need no translation.

## Choice buttons

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Choice | 選択 | sentaku, choice (the group's name; a `label` attribute replaces it) |

The options say whatever the page gives them: the text of each `<option>` in English and its `data-label-ja` in Japanese.

## Replay bar

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Playback | 再生の操作 | saisei no sōsa, controls of playback (the bar's name) |
| `play` | Play | 再生 | saisei, play |
| `pause` | Pause | 一時停止 | ichiji teishi, pause |
| `start` | Start | 最初へ | saisho e, to the start |
| `repeat` | Repeat | 繰り返し | kurikaeshi, repeat |

## Time scrubber

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Date | 日付 | hizuke, date (the whole control's name; a `label` attribute replaces it) |
| `slider` | Date slider | 日付スライダー | hizuke sulaidā, date slider |
| `field` | Go to date | 日付を指定 | hizuke o shitei, specify a date |
| `scales` | Step size | 刻み | kizami, the size of a step |
| `year` | Year | 年 | nen, year |
| `month` | Month | 月 | tsuki, month |
| `day` | Day | 日 | hi, day |
| `hour` | Hour | 時 | ji, hour (instant ranges only) |
| `minute` | Minute | 分 | fun, minute (instant ranges only) |
| `invalid` | Enter a date such as 2026-11-17 | 日付を入力してください（例：2026-11-17） | hizuke o nyūryoku shite kudasai, please enter a date (for example) |

## Filter bar

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `filters` | Filters | 絞り込み | shibori-komi, narrowing down (the bar's name, the phone's button and the sheet's title; a `label` attribute replaces it) |
| `any` | any | 指定なし | shitei nashi, nothing specified (a chip with no choice: "Month: any") |
| `chosen` | {n} chosen | {n}件選択中 | {n} ken sentaku-chū, {n} chosen (a chip with several choices) |
| `show` | Show {n} | {n}件を表示 | {n} ken o hyōji, show {n} (the sheet's button; {n} is `resultCount`) |
| `showResults` | Show results | 結果を表示 | kekka o hyōji, show the results (the same button when the page gives no count) |
| `clear` | Clear all | すべて解除 | subete kaijo, release all (turns every filter off) |
| `close` | Close | 閉じる | tojiru, close (closes the sheet) |
| `active` | {n} active | {n}項目を指定中 | {n} kōmoku o shitei-chū, {n} items specified (said by a screen reader after the phone's button, for the filters that are on) |
| `of` | {n} of {total} | {total}件中{n}件 | {total} ken chū {n} ken, {n} out of {total} (the panel layout's count) |
| `results` | Matches: {n} | {n}件 | {n} ken, {n} items (the same when the page gives no total) |
| `more` | More ({n}) | もっと見る（あと{n}件） | motto miru (ato {n} ken), see more ({n} to go) |
| `less` | Fewer | 表示を減らす | hyōji o herasu, show less |
| `find` | Find | 検索 | kensaku, search (in the box that finds an option in a long group) |
| `noOption` | Nothing matches. | 一致するものはありません。 | itchi suru mono wa arimasen, there is nothing that matches |
| `moreFilters` | More filters | その他の条件 | sono ta no jōken, other conditions (the row that holds the folded groups) |
| `remove` | Remove {filter} | 「{filter}」を解除 | "{filter}" o kaijo, release "{filter}" (a chip's name for screen readers) |
| `chosenList` | Chosen filters | 選択中の条件 | sentaku-chū no jōken, the conditions now chosen |
| `from` | From | 下限 | kagen, lower limit (before a range's first box) |
| `to` | To | 上限 | jōgen, upper limit (before a range's second box) |
| `between` | {from}–{to} | {from}〜{to} | a range with both ends |
| `atLeast` | ≥ {from} | {from}〜 | from {from} (suits years, metres and counts) |
| `atMost` | ≤ {to} | 〜{to} | up to {to} |
| `badOrder` | “From” cannot be more than “To”. | 「下限」が「上限」より大きくなっています。 | "kagen" ga "jōgen" yori ōkiku natte imasu, the lower limit is larger than the upper limit |
| `badNumber` | Enter a number, 0 or more. | 0以上の数を入力してください。 | zero ijō no kazu o nyūryoku shite kudasai, please enter a number of 0 or more |
| `badDigits` | Enter all {n} digits. | {n}桁で入力してください。 | {n} keta de nyūryoku shite kudasai, please enter it with {n} digits (for a year half typed) |

## Favourites

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `title` | My favourites | お気に入り | o-ki-ni-iri, favourites (the panel's title) |
| `search` | Search favourites | お気に入りを検索 | o-ki-ni-iri o kensaku, search favourites |
| `empty` | No favourites yet. Press the heart on an item to save it here. | お気に入りはまだありません。ハートを押すと、ここに残ります。 | the empty panel |
| `noMatch` | No matching favourites. | 一致するお気に入りはありません。 | itchi suru o-ki-ni-iri wa arimasen, nothing matches the search |
| `note` | Note | メモ | memo, note (the note box's placeholder) |
| `added` | Added | 追加した日 | tsuika-shita hi, the day added |
| `exportAll` | Export | 書き出す | kaki-dasu, write out (downloads the file) |
| `importFile` | Import | 読み込む | yomi-komu, read in (takes a file) |
| `clearAll` | Remove all | すべて外す | subete hazusu, take all off |
| `importBad` | That file is not a list of favourites. | このファイルは、お気に入りの一覧ではありません。 | said when an imported file cannot be read |
| `save` | Add {title} to favourites | 「{title}」をお気に入りに追加 | the heart's name when it is not pressed |
| `unsave` | Remove {title} from favourites | 「{title}」をお気に入りから外す | the heart's name when it is pressed |
| `remove` | Remove {title} | 「{title}」を外す | a row's remove button |
| `noteFor` | Note for {title} | 「{title}」のメモ | a row's note box |
| `count` | {n} favourite(s) | {n}件 | {n} ken, {n} items |
| `imported` | Imported {n} favourite(s). | {n}件を読み込みました。 | said after an import |
| `removed` | Removed {title}. | 「{title}」を外しました。 | said after a remove |

## Options window

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Options | オプション | opushon, options (the window's name when the page gives it none) |
| `collapse` | Collapse | 折りたたむ | oritatamu, to fold it up |
| `expand` | Open | 開く | hiraku, to open |
| `help` | Help | ヘルプ | herupu, help |
| `closeHelp` | Close help | ヘルプを閉じる | herupu o tojiru, close the help |

The gesture line in the help is the view controls' `gestures` sentence, not a second copy.

## Print layout

The words on a printed sheet. The Japanese is plain, mostly hiragana, for children. `{n}`, `{total}`, `{row}` and `{column}` are filled in.

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `name` | Name: | なまえ： | namae, name (with a full-width colon) |
| `region` | Region | ちいき | chiiki, region |
| `flag` | Flag | はた | hata, flag |
| `latitudeBand` | Latitude band | いどの おび | ido no obi, latitude band |
| `season` | Season | きせつ | kisetsu, season |
| `level` | Level | レベル | reberu, level |
| `language` | Language | ことば | kotoba, language |
| `version` | Version | バージョン | bājon, version |
| `date` | Date | ひづけ | hizuke, date |
| `address` | Address | アドレス | adoresu, address |
| `page` | Page {n} of {total} | {n} / {total} ページ | pēji, page |
| `glue` | Glue strip | のりしろ | norishiro, the strip you glue |
| `cut` | Cut along the corner marks. Glue each page over the glue strip of the page next to it. | すみの しるしに そって きります。となりの ページの のりしろに かさねて はります。 | sumi no shirushi ni sotte kirimasu, tonari no pēji no norishiro ni kasanete harimasu, cut along the corner marks and glue over the next page's strip |
| `tileOf` | Row {row}, column {column} | {row} だんめ、{column} れつめ | danme, retsume, which row and column |
| `button` | Print / save PDF | いんさつ / PDFで ほぞん | insatsu / PDF de hozon, print / save as PDF |
| `qr` | QR code of the address | アドレスの QRコード | adoresu no QR kōdo, the QR code of the address |

## Wide layout

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `group` | Page layout | ページの幅 | pēji no haba, the width of the page |
| `wide` | Wide | ワイド | waido, wide (the button in Normal) |
| `normal` | Normal | 標準 | hyōjun, standard (the button in Wide) |

## Full screen

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `open` | Full screen | 全画面表示 | zengamen hyōji, showing on the full screen (the button on the page) |
| `close` | Exit full screen | 全画面表示を終了 | zengamen hyōji o shūryō, end the full-screen view (the button in the full window) |

## Page frame

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `home` | Home | ホーム | hōmu, home (the link to the demo's home page) |
| `sheets` | Printable sheets | 印刷用シート | insatsu-yō shīto, sheets for printing (the link to the sheets) |
| `credits` | Data and credits | データと出典 | dēta to shutten, data and its sources (the link, and the lead-in to a credit line) |
| `site` | This site | このサイト | kono saito, this site (the links' name for a screen reader) |
| `colon` | `: ` | `：` | the colon between the package's name and what the page shows; full width in Japanese |

## Embed panel

| Key | English | 日本語 | Reading and meaning |
|---|---|---|---|
| `title` | Put it in your page | 自分のページに入れる | jibun no pēji ni ireru, put it in your own page |
| `size` | Size | 大きさ | ōkisa, size |
| `kinds` | Type of code | コードの種類 | kōdo no shurui, the type of code |
| `pick` | What to embed | 入れるもの | ireru mono, the thing to put in |
| `search` | Search | 検索 | kensaku, search |
| `all` | All | すべて | subete, all |
| `none` | No matches | 見つかりません | mitsukarimasen, nothing was found |
| `preview` | Preview | プレビュー | purebyū, preview |
| `code` | Code | コード | kōdo, code |
| `copy` | Copy code | コードをコピー | kōdo o kopī, copy the code |
| `copied` | Copied | コピーしました | kopī shimashita, it was copied |
| `copyFail` | Select the code and copy it by hand. | コードを選択して、手動でコピーしてください。 | kōdo o sentaku shite, shudō de kopī shite kudasai, select the code and copy it manually |
| `open` | Open the embed page | 埋め込みページを開く | umekomi pēji o hiraku, open the embed page |
| `docs` | Read the docs | ドキュメントを読む | dokyumento o yomu, read the documents |
| `credits` | Credit | クレジット | kurejitto, credit |
| `kind_module` | ES module | ESモジュール | ES mojūru, ES module |
| `kind_image` | Image | 画像 | gazō, picture |
| `kind_element` | Custom element | カスタム要素 | kasutamu yōso, custom element |

The other tabs (`kind_url` (an iframe address), `kind_html`, `kind_react`, `kind_vue`, `kind_angular`, `kind_svelte`, `kind_iframe`, `kind_svg`) are product and format names and read the same in both languages. A package's own tab names go in `element.labels`.

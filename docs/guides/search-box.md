---
title: Search box
section: how-to
order: 29
description: A search box for several kinds of results at once. It shows a few rows of each kind, kind chips, an icon and up to three actions on each result, and a preview of the highlighted result beside the list or in a sheet. Keyboard accessible, in English and Japanese.
---

`<kazoku-search-box>` is a search combobox for pages with more than one kind of thing to find (stars, planets, craft, places, cities). The page's `source` function returns results in groups. The box shows the first few rows of each group and the group's total, and a row of kind chips filters the list to one group. Each row can have up to three actions (Show, Go, Favourite). The box has no data of its own and never fetches: it calls the source, ignores every response except the newest, and tells the page what the user picked.

It is a separate element, not an extension of [the collection picker](collection-picker.md). The picker gets one list from the page, searches it in the browser and lets the user edit a list of chosen items. The search box gets grouped results asynchronously, does no searching itself and has no chosen list: it reports each pick (a row and an action) once. A single element for both would have options that apply to only one of the two uses.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/search-box/define";
  const box = document.querySelector("kazoku-search-box");
  box.source = async (query) => [
    { id: "planets", label: "Planets", total: 1, rows: [{ id: "mars", label: "Mars", detail: "Planet", actions: [{ id: "show", label: "Show" }, { id: "fav", label: "Favourite", pressed: false }] }] },
  ];
  box.addEventListener("kazoku-search-pick", (event) => console.log(event.detail.id, event.detail.group, event.detail.action));
</script>

<kazoku-search-box lang="en"></kazoku-search-box>
```

## The source

`source` is a function `(query, { signal, group }) => groups`, which may also return a promise. The box calls nothing else, and calls it only when the user types or filters.

- A **group** is `{ id, label, total, rows }`. `label` is the kind's name in the user's language. `total` is the number of results of that kind, which may be more than the number in `rows`. The count, the chip and "See all N" show it.
- A **row** is `{ id, label, detail, icon, preview, actions }`. `label` is the name, with the part that matched the query marked. `detail` is a second line. For `icon` and `preview`, see "Row icons" and "The preview pane" below.
- An **action** is `{ id, label, icon, pressed, disabled, title }`. A row has at most three; any more are ignored.
  - `icon` is the button's icon (see "Action icons" below). Without one, the button shows small text.
  - Omit `pressed` for a plain button. Set it to `true` or `false` for a toggle, which is drawn as a button with `aria-pressed` (an icon button's picture is filled when it is on).
  - Set `disabled` to `true` for an action that is not available yet, and use `title` to say why (see "A disabled action" below).
  - A row with no actions gets one, `open`, and clicking or tapping the row fires it.
- `group` is `""` for all groups, or the id of the group the user filtered to (with a chip or "See all N"). When it is set, return that group's complete list (the box draws it 20 rows at a time). Send the other groups with `rows: []` and their `total`, so that the chips keep their counts.
- `signal` is aborted when a newer call replaces this one. If your source can cancel its request, pass the signal on. If it cannot, nothing breaks, because the late response is ignored.
- A **row** is `{ id, label, detail, icon, preview, actions }`. `label` is the name, with the part the query matched marked. `detail` is a second line. `icon` and `preview` are in "Row icons" and "The preview pane" below.
- An **action** is `{ id, label, icon, pressed, disabled, title }`. A row carries up to three (more are ignored). `icon` is the button's icon (see "Action icons" below); left out, the button is small text. Leave `pressed` out for a plain button; set it to `true` or `false` for a toggle, which the box draws as a button with `aria-pressed` (an icon button whose picture fills when it is on). Set `disabled` to `true` for an action that cannot be done yet (a kind with nothing to do), and `title` to say why (see "A disabled action" below). A row with no actions has one, `open`, and a press on the row fires it.
- `group` is `""` for every group, or the id of the group the reader narrowed to (a chip, or "See all N"). With a group set, answer with that group's whole list (the box draws it in windows of 20), and send the other groups with `rows: []` and their `total` so the chips keep their counts.
- `signal` is aborted when a newer call replaces this one. A source that can stop its request passes it on; one that cannot still works, because its late answer is ignored.

An empty box never calls the source. The box waits for a pause in typing (`debounce`, 120 ms). A new call aborts the previous one, and a response that arrives after a newer call has started is dropped, even if the source ignored the abort.

## What the user does

| Key | Effect |
|---|---|
| Typing | Calls the source (after the debounce delay) and opens the popup |
| Down, Up | Moves the active row. Past the last row (or above the first), returns to the input |
| Right, Left | With a row active, moves between its actions. At either end, the caret moves as in any text field |
| Enter | Fires the active row or action. A plain action closes the popup; a toggle leaves it open |
| Escape | Closes the popup. Pressed again, clears the input |
| Home, End | Move the caret in the input, never the list |
| Tab | Moves from the input to the kind chips (real buttons with a pressed state), then onward |
| `/`, Control or Command and K | Focuses the box, if `shortcut` includes them (off by default) |

Enter on an active row, like a click or tap on its text, fires its **first** action. Right moves to the second action, then the third, and Enter fires the current one. So a Favourite button placed last is two presses of Right from the row. If a page puts Favourite first, Enter on a row toggles it.

The `detail` of a `kazoku-search-pick` event is `{ id, group, action }`, plus `pressed` (the new state) for a toggle. The box flips a toggle's `aria-pressed` immediately. The page owns the real state and includes it in its next response. `setPressed(group, id, action, pressed)` updates it without calling the source.

## The compact layout

The box is always compact. There is no option for a larger layout; only a touch screen makes the targets larger.

- **Each result is about 40 px tall:** the name with the match marked and, below it, the `detail` in smaller, fainter text. A name or detail that is too long is truncated with an ellipsis instead of wrapping.
- **Actions are icon buttons** on the right of the row, all 30 px, and they never wrap under the name. Each has a tooltip (the action's `label`, or a disabled action's `title`) and the accessible name `label row` (`Favourite Mars`). A toggle's star is an outline that is filled with the accent colour when it is on. An action without an `icon` is a small text button (28 px, with rounded corners, not a pill).
- **If a row is too narrow for all its actions,** it shows as many as fit and puts the rest behind a **More actions** button. Clicking or tapping it shows them as a line of small buttons under the row. Keyboard users do not need the button: Right still moves through every action, and that line opens when the arrow keys reach one of the hidden ones.
- **The kind chips** form one row of small chips (24 px). If they do not fit, the row scrolls sideways, with a fade at each edge that has more beyond it, and the counts are in a lighter weight. Tab moves between them as usual.
- **A group heading** is small and shows the count, with `See all N` at the right of the same line, not below the rows.
- **On touch screens** (`pointer: coarse`), every row, icon button, chip and `See all` is at least 44 px.

## Action icons

An action's `icon` is either the name of a built-in icon or your own SVG path data.

| `icon` | Draws |
|---|---|
| `"star"` | A star outline, filled when a toggle is on |
| `"show"` (or `"eye"`) | An eye |
| `"go"` (or `"arrow"`) | An arrow |
| `"dot"` | A small dot, for an action that has no picture |
| `{ path: "M4 12h16" }` | Your own picture: SVG path data on a 24 by 24 grid, as one string or an array of up to six. It is stroked 1.75 wide with round ends, like the built-in icons, and filled when a toggle is on |

An unknown name or unsafe path data is drawn as the dot, so the mistake is visible and the action still works. The box builds the picture node by node from the path data, never from a markup string. It accepts only path commands (`MLHVCSQTAZ`, in either case), numbers, signs, commas and spaces, up to 800 characters, so an icon cannot add an element, an attribute or a script. Screen readers skip the picture; the button's name comes from `label`.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/search-box/define";
  const box = document.querySelector("kazoku-search-box");
  box.source = async () => [
    { id: "planets", label: "Planets", total: 1, rows: [{ id: "mars", label: "Mars", detail: "Planet", actions: [
      { id: "show", label: "Show", icon: "show" },
      { id: "go", label: "Go", icon: { path: ["M4.5 12h14", "M13 6.5l5.5 5.5-5.5 5.5"] } },
      { id: "fav", label: "Favourite", icon: "star", pressed: false },
    ] }] },
  ];
</script>

<kazoku-search-box lang="en"></kazoku-search-box>
```

## A disabled action

`{ id: "go", label: "Go", disabled: true, title: "Maps of places are not ready yet" }` draws a dimmed button with `title` as its tooltip. It uses `aria-disabled="true"`, not the `disabled` attribute, so that the tooltip still works. The title is also the button's accessible description, so a screen reader user who arrows onto it hears the action, the row and then the reason. Activating it (Enter, a click or tap, or a press on the row's text when it is the row's first action) does nothing: no `kazoku-search-pick` is sent and the popup stays open. The arrow keys can still reach it, so that the reason can be heard. An action with `disabled` omitted or `false` works normally, and `title` alone only adds the tooltip and the description.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/search-box/define";
  const box = document.querySelector("kazoku-search-box");
  box.source = async () => [
    { id: "places", label: "Places", total: 1, rows: [{ id: "gale", label: "Gale Crater", actions: [{ id: "go", label: "Go", disabled: true, title: "Maps of places are not ready yet" }] }] },
  ];
</script>

<kazoku-search-box lang="en" placeholder="Search stars, planets, craft, cities"></kazoku-search-box>
```

## Toggles and screen readers

Focus stays in the input, and screen readers rarely announce `aria-pressed` on an active descendant. The box therefore announces a toggle's new state itself, in a polite live region: the action, the row, then `on` or `off` (`Favourite Mars, on`, `お気に入り 火星、オン`). It announces changes the user makes with a key, click or tap, but not calls to `setPressed`, which the user did not initiate. The words `on` and `off` are in the table below and can be replaced with `wordsFor`.

## Row icons

A row's `icon` is drawn before its name in a fixed 20 px square, so names line up and nothing shifts when a picture loads. If any row in the results has an icon, rows without one keep the space. The icon is decorative: screen readers skip it and read the name.

| `icon` | Draws |
|---|---|
| `"disc"`, `"ring"`, `"star"`, `"dot"`, `"square"` | A built-in shape in the row's text colour. The ring is an outline; the others are filled |
| `{ name: "disc", color: "#c1440e" }` | A built-in shape in your colour, such as a planet or star in its own colour |
| `{ path: ["M12 3.5l4.5 13-4.5-2.8-4.5 2.8z"], filled: true, color: "#7a8a99" }` | Your own path data on a 24 by 24 grid (one string, or up to six), stroked, or filled if `filled` is true |
| `{ text: "🇯🇵" }` | Up to eight characters: a flag, a letter or a symbol. `color` applies here too |
| `{ src: "/flags/jp.svg" }` | An image URL, loaded lazily into the same 20 px box. If it fails to load, it is removed and the box stays empty |

Colours are validated: a hex colour, a colour name, or `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()` or `oklch()` with plain numbers. Anything else (`var()`, `url()`, anything containing a semicolon) is ignored and the text colour is used. An image URL must be relative, `https:`, `http:`, or a small PNG, JPEG, WebP, GIF or AVIF `data:` URL; with any other scheme the row has no icon. The box sets colours through the element's style object and builds the picture node by node, never from markup, so it works under a strict Content Security Policy. `rowIconSpec(icon)`, `isSafeColor` and `isSafeImageUrl` are exported.

## The preview pane

A row can have a `preview`, and the page can set `loadPreview` for rows that do not. With either, the preview of the highlighted row (with the arrow keys or the mouse) is shown next to the list. Without them there is no pane. `preview="off"` turns the pane off even when they are set.

A **preview** is `{ title, kind, facts, picture, pictureAlt, element }`, and every property is optional. The pane shows:

- the picture, in a fixed 16:10 box, so nothing shifts when it loads;
- an icon, the name and the kind (the name is the row's `label` and the kind is the group's label, unless the preview gives its own);
- up to eight `facts` (`{ label, value }`), as a description list, with values inserted as text, never markup;
- the row's actions, as labelled buttons.

`picture` is a URL (validated like a row icon's) that is loaded when the preview is shown. Alternatively, `element` is a node created by your page, shown in the same box and reused the next time the row is highlighted. The node is inside the box's shadow tree, so your page's stylesheet does not apply to it. Set its size and appearance on the node itself (a canvas, an SVG, or an element styled through its style object, which a strict Content Security Policy allows). An empty preview shows the row's name, icon and kind.

There are two ways to give a row its preview:

- **Included in the row:** `row.preview` is an object, shown immediately. It is not cached, because the page may send a newer one with its next response. Use this when the response already has the facts.
- **Loaded on demand:** `row.preview` is a function, or the page sets `box.loadPreview`, a function `(row, { signal, group }) => preview` that may return a promise. This is the only thing that fetches, and only within these limits:
  - Nothing is loaded for a row that is not highlighted. A list of a thousand rows loads nothing.
  - After a row is highlighted, the box waits (`preview-delay`, 150 ms). Arrowing through rows therefore loads only the one the user stops on.
  - Moving to another row aborts the call (`signal`). A function that cannot cancel its request still works, because its late result is ignored.
  - Results are cached by group, row id and language. The cache has 200 entries and evicts the least recently used, so a row highlighted again is shown immediately without another call. `clearPreviews()` empties it (call it when your data changes).
  - While a call is pending, the pane keeps showing the last preview instead of going blank. After 300 ms it is dimmed, to show that it belongs to the previous row. If there is nothing to show yet, the pane says `Loading…`.
  - If a call fails, the pane shows the row's name and kind with `The preview could not be loaded.`, and nothing is cached. The call is retried when the row is highlighted again after another row. Moving along the same row or resizing does not retry, so a failing endpoint is not called on every key press.
  - Results are validated before they are cached (`sanitizePreview`): values of the wrong type are dropped, and strings are truncated to `MAX_TITLE` (160), `MAX_KIND` (80), `MAX_FACT_LABEL` (60), `MAX_FACT_VALUE` (240) and `MAX_PICTURE_ALT` (240) characters. A bad result therefore never causes an error when the row is highlighted again.
  - The preview code (the pane, the loader, the layout rules and their styles) is a separate module. The box imports it the first time a row has a preview or `loadPreview` is set, then redraws the rows. Pages without previews never load it.
  - A result of `undefined` means there is nothing more to show.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/search-box/define";
  const box = document.querySelector("kazoku-search-box");
  box.source = async () => [
    { id: "planets", label: "Planets", total: 2, rows: [
      { id: "mars", label: "Mars", detail: "Planet", icon: { name: "disc", color: "#c1440e" }, actions: [{ id: "show", label: "Show", icon: "show" }] },
      // this one includes its preview: shown immediately, nothing to load
      { id: "venus", label: "Venus", detail: "Planet", icon: { name: "disc", color: "#e6c27a" }, preview: { facts: [{ label: "Moons", value: "0" }] } },
    ] },
  ];
  // the others are loaded once when highlighted, and the call can be aborted
  box.loadPreview = async (row, { signal }) => ({
    kind: "Planet",
    facts: [{ label: "Moons", value: row.id === "mars" ? "2" : "?" }, { label: "Day", value: "24.6 h" }],
  });
</script>

<kazoku-search-box lang="en"></kazoku-search-box>
```

### Where it goes

| Popup width | Preview | How the user opens it |
|---|---|---|
| 540 px or more | A second column beside the list, which stays in view while the list scrolls. A narrower box widens its popup to about 672 px if there is room on its right | Highlight a row with the arrow keys or the mouse, and the pane follows. On a touch screen, each row also gets a Details action that highlights it |
| Less than 540 px | No pane. Each row gets an extra action at the end, **Details** (an `i` icon), which opens the preview as a sheet in place of the list, with a **Back to results** button | Press Details, or arrow to it and press Enter. Escape closes the sheet first, then the popup. Nothing is loaded until the sheet opens |

Details behaves like your own actions (it is a grid cell, so Right reaches it) but never sends `kazoku-search-pick`. The layout depends on the box's width and the room to its right. It updates when either changes, and the highlighted row does not change. The width threshold is not configurable: to get the pane on a small box, make the box wider.

### Screen readers and keyboards

Focus stays in the input, and the pane never traps it. The pane is a `region` named `Preview`.

- While a row (or one of its actions) is the active descendant, the pane is that cell's description (`aria-describedby`), so a screen reader reads the row and then its preview.
- While a preview is loading, the pane has `aria-busy` and still shows the previous row, so it is not used as the description until the new preview arrives.
- Beside the list, the pane's buttons (copies of the actions, for mouse users) are out of the tab order and hidden from screen readers, which reach the same actions in the grid. A toggle's state matches the row's.
- With the sheet open, the list is not in the page, so the box has no active descendant and is described by the sheet. Tab reaches **Back to results** and then the action buttons, which screen readers can read. Enter or Space activates one and returns focus to the box, and Escape closes the sheet.
- When the sheet opens, the box announces `Preview, Mars` politely.
- Setting `preview` to `off`, or a change to the wide layout, closes the sheet.
- The pane is empty until a row is highlighted. It goes back to its hint, `Point at a result, or move to one with the arrow keys, to preview it.`, when the popup closes or new results arrive.

### The loader without the element

`createPreviewLoader` is the same logic without the DOM. Give it a key and a row with `highlight`, and after the delay it calls `onShow` with the preview, taken from the row, the cache or your function. It drops stale results. Tests can control time through `timers`. `previewView(row, groupLabel, preview)` returns the validated form that the pane draws.

```ts
import { createPreviewLoader } from "@johnmorrisdotca/kazoku-ui/search-box";

const loader = createPreviewLoader({
  debounceMs: 0,
  staleMs: 300,
  cacheSize: 100,
  fallback: () => async (row) => ({ facts: [{ label: "Id", value: row.id }] }),
  onShow: (target, preview) => console.log("show", target.row.id, preview?.facts?.[0]?.value),
});
loader.highlight("planets\u0000mars", { id: "mars", label: "Mars" }, "planets");
```

## Accessibility

The input is a combobox with `aria-haspopup="grid"`, and the popup is a grid. Each group is a `rowgroup` named with its kind and count (`Stars 5`), with a header row. Each result is a `row` with one `gridcell` for its text and one for each action. It is a grid rather than a listbox because listbox options cannot contain buttons.

Focus stays in the input. `aria-activedescendant` always names a `gridcell`: the active row's text cell, which stands for its first action, or the cell of the action the arrow keys have moved to. The active row and that cell have `aria-selected`. While the user is composing text with an input method, the box leaves the arrow keys and Enter to the input method. A polite live region announces the count when results arrive (`15 results: Stars 1, Planets 1, …`, or `Cities, 49 results` when filtered).

Moving the active row only changes attributes; rows are not redrawn. Rows are drawn once per response, and only the visible ones: a few rows of each group, or one batch of a filtered group. A source that returns thousands of rows therefore costs only a screenful of DOM nodes until the user scrolls further (see "Long lists").

## Filtering by kind

There is an `All` chip and one chip for each group in the results, each with its count, and the chosen one has `aria-pressed`. Choosing a chip, or a group's "See all N" row, calls the source again with that group. A filtered group shows 20 rows and a "Show more" row for the next 20. Choosing the current chip again, or `All`, shows every group.

## Long lists

A filtered group can be any length. The source returns all its rows (ten thousand is fine; the box never copies them) and the box draws 20 at a time. It adds the next 20 below, without redrawing the others, when:

- the user scrolls within about 160 px of the end;
- the highlight comes within three rows of the end (with Down, or with Up from the input);
- Page Down runs out of drawn rows.

So the keyboard can always go further, and a user who stops at row 60 has 60 rows in the page, not 10,000. The "Show more" row stays for those who prefer it (Enter on it also adds the next 20).

- **A count line** is shown at the bottom of the popup while rows remain: `Showing 40 of 9,812` (`9,812件中40件を表示`), the `showing` label below. It is plain text, not a live region, so nothing is announced while the user scrolls. It disappears when every row is drawn, and a filtered group of 20 rows or fewer never has one.
- **Row position:** in a filtered group of more than 20 rows, each row has `aria-setsize` (the group's total) and `aria-posinset` (counting from 1), so a screen reader can say `21 of 9,812`.
- **Page Down and Page Up** move the highlight by a popup's height. Home and End move the text caret, as in any combobox.
- **The popup closes** on Escape, when focus leaves the box, on a click or tap elsewhere on the page (tapping plain text on a touch screen does not move focus, so the box listens for the press), and after an action that is not a toggle. It stays closed until the user types or presses Down.

The demo page `search-long.html` generates 10,000 names.

## Attributes and properties

| | |
|---|---|
| `source` | Your search function |
| `value` | The text in the box. Setting it calls the source |
| `lang` | `en` or `ja`. Default: the page's language |
| `theme` | `light`, `dark`, or omitted |
| `debounce` | Delay in ms before the source is called (120) |
| `per-group` | Rows shown in each group (3) |
| `window` | Rows of a filtered group drawn at a time (20) |
| `preview` | `off` turns off the preview pane and the Details action. By default they are on when a row has a preview or `loadPreview` is set |
| `preview-delay` | Delay in ms after a row is highlighted before its preview is loaded (150) |
| `placeholder` | The hint in the empty box. If omitted or empty, the word for Search in the box's language (`Search`, `検索`); otherwise shown as written. Also a property, which reads as the text shown and writes the attribute. The box's accessible name is always `Search` |
| `shortcut` | Keys that focus the box: `/`, `mod+k` (Control or Command), `ctrl+k`, `meta+k`, `alt+s`; separate several with spaces. Ignored while the user is typing in a field |

`loadPreview` is a property (see "The preview pane"), and `clearPreviews()` empties the preview cache. `close()` closes the popup, `clear()` empties the box and `focus()` focuses it.

The box uses the family's `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent` properties, in light and dark themes. Three more custom properties, set on the box, let a site match its own header:

| Property | Sets | Default |
|---|---|---|
| `--kazoku-search-height` | Height of the input | `36px`, or `44px` on touch screens |
| `--kazoku-search-focus-color` | Colour of the focus ring | The ink colour |
| `--kazoku-search-focus-width` | Width of the focus ring | `2px` |

The focus ring is the only sign of focus, so keep it at least 2 px wide and visible against the page. The popup is as wide as the box, and on touch screens every target is at least 44 px (see "The compact layout"). The box has no animation, so there is no motion to turn off.

## Words

The words are built in for English and Japanese, with every key in both (`WORDS`, `wordsFor(language, overrides)`).

| Key | English | 日本語 |
|---|---|---|
| `search` | Search | 検索 |
| `kinds` | Kinds | 種類 |
| `all` | All | すべて |
| `seeAll` | See all {n} | {n}件すべてを見る |
| `showMore` | Show more | もっと見る |
| `showing` | Showing {n} of {total} | {total}件中{n}件を表示 |
| `empty` | No matches | 一致するものはありません |
| `searching` | Searching… | 検索中… |
| `failed` | The search failed | 検索できませんでした |
| `results` | Results | 検索結果 |
| `countOne`, `countMany` | {n} result, {n} results | {n}件 |
| `announce` | {count}: {kinds} | {count}：{kinds} |
| `kindCount` | {label} {n} | {label}{n}件 |
| `join` | , | 、 |
| `open` | Open | 開く |
| `more` | More actions | その他の操作 |
| `on` | on | オン |
| `off` | off | オフ |
| `preview` | Preview | プレビュー |
| `previewHint` | Point at a result, or move to one with the arrow keys, to preview it. | 結果にポインターを合わせるか、矢印キーで選ぶと、プレビューが表示されます。 |
| `previewLoading` | Loading… | 読み込み中… |
| `previewFailed` | The preview could not be loaded. | プレビューを読み込めませんでした。 |
| `details` | Details | 詳細 |
| `back` | Back to results | 結果に戻る |

Result names are not in this list: your source returns them in the user's language.

## Ranking and highlighting

Two pure functions work without the element, to rank a list in your own page and mark the matched text. `rank(query, name, aliases)` returns `RANK.exact` (4), `RANK.prefix` (3), `RANK.wordStart` (2), `RANK.contains` (1) or `RANK.none` (0), taking the best of the name and its aliases. It ignores case and accents, and treats full-width and half-width forms, and katakana and hiragana, as the same, so `ｍａｒｓ` matches `Mars` and `とうきょう` matches `トウキョウ`. `highlight(text, query)` splits `text` into pieces with the matches flagged; the box draws them with `<mark>`.

```ts
import { createSearchRunner, highlight, rank, RANK } from "@johnmorrisdotca/kazoku-ui/search-box";

console.log(rank("mar", "Mars"), rank("ｍａｒｓ", "Mars") === RANK.exact, rank("かた", "カタカナ"));
console.log(highlight("Mars Orbiter", "orb").map((piece) => (piece.match ? `[${piece.text}]` : piece.text)).join(""));

const runner = createSearchRunner({
  debounceMs: 0,
  source: () => (query) => [{ id: "stars", label: "Stars", total: 1, rows: [{ id: query, label: query }] }],
  onAnswer: (groups) => console.log("answered", groups[0]?.rows[0]?.id),
});
runner.request("vega");
```

Also exported:

- previews: `createPreviewLoader`, `previewView`, `sanitizePreview`, `MAX_TITLE`, `MAX_KIND`, `MAX_FACT_LABEL`, `MAX_FACT_VALUE`, `MAX_PICTURE_ALT`, `MAX_FACTS`, `PREVIEW_ACTION_ID`;
- icons: `rowIconSpec`, `isSafeColor`, `isSafeImageUrl`, `MAX_ICON_TEXT`, `ROW_ICON_NAMES`, `iconPaths`, `isSafePath`, `MAX_ICON_PATH` (800), `SEARCH_ICONS`, `SEARCH_ICON_NAMES`;
- layout and words: `actionsFit` (how many of a row's actions fit on its line), `planLines` (what is drawn for a response), `chipsOf`, `announcement`, `toggleAnnouncement`, `isActionEnabled`, `actionsOf`, `stepIndex`, `MAX_ACTIONS`, `countPhrase`, `languageOf`, `EVENT` and `TAG`.

`SearchBoxElement` is the class. `defineSearchBox` registers the tag, and does nothing if the tag is already registered.

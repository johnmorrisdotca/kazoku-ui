---
title: Detail view
section: how-to
order: 23
description: A full-screen view of one item, with its drawing as large as the screen allows and never scrolled away, the player under it, the name and tabs beside it on a wide screen or under it on a phone, and the keys for the next item, the tabs and closing.
---

`<kazoku-detail-view>` is a full-screen view of one item (a crest, a flag, a planet, a word). It is a view, not a pop-up: it covers the page, the rest of the page cannot be reached while it is open, and Close, or Esc, goes back to the list. The point of it is the subject: the drawing is the first and largest thing, fully in sight on a laptop (1280×800) and on a phone (390×844), and everything else comes after it.

- **A wide screen (over 800 px): two panes.** On the left the drawing, as large as the height allows, with a slim player under it. On the right a bar (previous, next, Close), the header (the title, a line under it, small marks), the tabs and a panel that scrolls by itself. The drawing never scrolls away.
- **A phone (800 px and under): one column.** The drawing the page's full width on top, then the player, the header and the tabs. Scrolling takes the drawing up into a small sticky header (72 px) instead of losing it, with the tabs under it.

The element lays out and keeps the keys. It draws nothing of the item and does not touch the address: a page that keeps `?open=<id>` there answers the events (see below).

## Use it

```html
<kazoku-detail-view id="detail" has-prev has-next>
  <svg slot="subject" id="drawing" viewBox="0 0 100 100"></svg>
  <div slot="player"><button type="button">Play</button></div>
  <h2 slot="title">Triangle</h2>
  <p slot="subtitle"><ruby>三角<rt>さんかく</rt></ruby></p>
  <span slot="badge">Variant</span>
  <section slot="tab" data-tab="about" data-label="About" data-label-ja="概要">…</section>
  <section slot="tab" data-tab="draw" data-label="Draw" data-label-ja="描く">…</section>
</kazoku-detail-view>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/detail-view/define";
  const detail = document.getElementById("detail");
  detail.open = true;
</script>
```

The slotted children stay in your page: your ids, your CSS and your scripts keep working on them.

## Sizing the drawing

The element sets three custom properties on itself, in pixels, from the room the subject has (and again when the window changes, or on a phone when the page scrolls): `--kazoku-subject-width`, `--kazoku-subject-height` and `--kazoku-subject-size`, the largest square in that room. Size your drawing by them:

```css
#drawing { width: var(--kazoku-subject-size); height: var(--kazoku-subject-size); }
```

A drawing that is not square uses the width and the height. The colours come from `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, as in every part; set them from the page's own tokens. `--kazoku-detail-z` sets the layer (1000 by default).

## The tabs

Each child with `slot="tab"` is one section and one tab. `data-tab` is its id (its `id` is used if there is none), `data-label` its name and `data-label-ja` its Japanese name. `data-off` takes it out of the row (a Variants tab for an item with no variants). Only the chosen section shows; the others get `hidden`. The tabs are a tab list: ← and → move between them (wrapping), Home and End go to the first and last. With one tab, the row is not shown. Change a label, add a section or turn one off at any time: the element follows.

`tab="draw"` on the element, or `element.tab = "draw"`, chooses a tab.

## The keys

| Key | |
|---|---|
| ← and → | The previous and the next item, when the page has one that way (`has-prev`, `has-next`; the buttons in the bar are then enabled). The element sends `kazoku-detailstep`; the page shows the other item. Not while a field, a slider or a tab has the focus. |
| Esc | Close. |
| ← → Home End on the tabs | Move between the tabs. |

## Attributes, properties and events

| | |
|---|---|
| `open` | Shown. The `open` property does the same. While it is open the rest of the page is inert and the page behind does not scroll; closing gives the focus back to what had it. |
| `tab` | The tab shown. |
| `has-prev`, `has-next` | The page has an item before, or after, this one. |
| `label` | The view's name for a screen reader when there is no title. |
| `lang` | `en` or `ja`; otherwise the page's `lang`, and the labels change when it does. |
| `theme` | `light` or `dark`; otherwise the page's colours. |
| `words` (property) | Your own labels over the language's: `{ close, previous, next, tabs }`. |

| Event | `detail` |
|---|---|
| `kazoku-detailclose` | `{ reason: "button" \| "key" }`. Cancelable: a page that wants to do something first (or go back in its history) calls `preventDefault()` and closes the view itself. |
| `kazoku-detailstep` | `{ step: -1 \| 1, reason }`. Show the neighbouring item. |
| `kazoku-detailtab` | `{ tab, reason: "user" \| "key" \| "set" }`. |
| `kazoku-detailchange` | `{ open }`. |

## The address and Back

Keep the open item in the address (`?open=<id>`) with `history.pushState` when an item is opened or the next one is shown, and answer `popstate` by showing that item, or closing the view when there is none. Then Back steps back through the items and ← → and the links inside the view work as the reader expects. [The demo](../../demo/detail.html) does it in about thirty lines.

## Parts and pure functions

`@johnmorrisdotca/kazoku-ui/detail-view` imports on a server: `tabsOf`, `chooseTab`, `nextTab`, `stepOf`, `keepsKey`, `subjectSize`, `squareIn`, the event names (`EVENT_CLOSE`, `EVENT_STEP`, `EVENT_TAB`, `EVENT_CHANGE`), the three property names (`SUBJECT_PROPERTIES`), the phone's width (`PHONE_MAX_WIDTH_PX`, 800) and the small subject's size (`COLLAPSED_PX`, 72), and the labels. `/element` has the `DetailViewElement` class, `/define` registers the tag with `defineDetailView()` (only if it is free). Shadow parts for your own styling: `shell`, `bar`, `previous`, `next`, `close`, `stage`, `subject`, `player`, `head`, `badge`, `tabs`, `tab`, `panel`.

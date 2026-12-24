---
title: Detail view
section: how-to
order: 23
description: "A full-screen view of one item, with its drawing as large as the screen allows and always visible, a player under it, the name and tabs beside it on a wide screen or below it on a phone, and keys for the next item, the tabs and closing."
---

`<kazoku-detail-view>` is a full-screen view of one item (a crest, a flag, a planet, a word). It is a view rather than a pop-up: it covers the page, which cannot be used while it is open, and Close or Esc returns to the list. The drawing comes first and is the largest element, fully visible on a laptop (1280×800) and on a phone (390×844).

- **Wide screens (over 800 px): two panes.** On the left is the drawing, as large as the height allows, with a slim player under it. On the right are a bar (previous, next, Close), a header (title, subtitle, small badges), the tabs and a panel that scrolls on its own. The drawing never scrolls out of view.
- **Phones (800 px and under): one column.** The full-width drawing is at the top, followed by the player, header and tabs. As the page scrolls, the drawing shrinks into a small sticky header (72 px) with the tabs under it.

The element handles layout and keys. It does not draw the item or change the address: a page that stores `?open=<id>` in its address does so by handling the events (see below).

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

The slotted children stay in your page, so your ids, CSS and scripts still apply to them.

## Sizing the drawing

The element sets three custom properties on itself, in pixels, based on the space available for the subject: `--kazoku-subject-width`, `--kazoku-subject-height` and `--kazoku-subject-size` (the largest square that fits). They are updated when the window changes size and, on a phone, when the page scrolls. Use them to size your drawing:

```css
#drawing { width: var(--kazoku-subject-size); height: var(--kazoku-subject-size); }
```

A drawing that is not square can use the width and height. Colours come from `--kazoku-ink`, `--kazoku-surface`, `--kazoku-line` and `--kazoku-accent`, as in every part; set them from your page's tokens. `--kazoku-detail-z` sets the stacking order (default 1000).

## The tabs

Each child with `slot="tab"` is one section with its tab. `data-tab` is its id (or else its `id`), `data-label` its name and `data-label-ja` its Japanese name. `data-off` removes it from the row (for example, a Variants tab on an item without variants). Only the selected section is shown; the others are `hidden`. The tabs form a tab list: ← and → move between them (wrapping around), and Home and End go to the first and last. With only one tab, the row is hidden. The element follows changes to labels and added or disabled sections at any time.

Set `tab="draw"` on the element, or `element.tab = "draw"`, to select a tab.

## Keys

| Key | What it does |
|---|---|
| ← and → | Previous or next item, if there is one (`has-prev`, `has-next`, which also enable the buttons in the bar). The element sends `kazoku-detailstep`, and the page shows the other item. Ignored while a field, slider or tab has focus. |
| Esc | Close. |
| ← → Home End on the tabs | Move between tabs. |

## Attributes, properties and events

| Attribute | Meaning |
|---|---|
| `open` | Shows the view (also the `open` property). While open, the rest of the page is inert and does not scroll. Closing returns focus to the element that had it. |
| `tab` | The selected tab. |
| `has-prev`, `has-next` | There is an item before or after this one. |
| `label` | The view's accessible name when there is no title. |
| `lang` | `en`, `ja` or `fr`. Default: the page's `lang`; the labels change with it. |
| `theme` | `light` or `dark`. Default: the page's colours. |
| `words` (property) | Your own labels in place of the built-in ones: `{ close, previous, next, tabs }`. |

| Event | `detail` |
|---|---|
| `kazoku-detailclose` | `{ reason: "button" \| "key" }`. Cancelable: to do something first (such as going back in history), call `preventDefault()` and close the view yourself. |
| `kazoku-detailstep` | `{ step: -1 \| 1, reason }`. Show the neighbouring item. |
| `kazoku-detailtab` | `{ tab, reason: "user" \| "key" \| "set" }`. |
| `kazoku-detailchange` | `{ open }`. |

## The address and Back

Store the open item in the address (`?open=<id>`) with `history.pushState` when an item is opened or the next one is shown. On `popstate`, show that item, or close the view if there is none. Back then steps back through the items, and ← → and links inside the view behave as users expect. [The demo](../../demo/detail.html) does this in about thirty lines.

## Subpaths and pure functions

`@johnmorrisdotca/kazoku-ui/detail-view` can be imported on a server. It exports `tabsOf`, `chooseTab`, `nextTab`, `stepOf`, `keepsKey`, `subjectSize`, `squareIn`, the event names (`EVENT_CLOSE`, `EVENT_STEP`, `EVENT_TAB`, `EVENT_CHANGE`), the three property names (`SUBJECT_PROPERTIES`), the phone breakpoint (`PHONE_MAX_WIDTH_PX`, 800), the collapsed subject size (`COLLAPSED_PX`, 72) and the labels. `/element` has the `DetailViewElement` class, and `/define` registers the tag with `defineDetailView()` (only if it is not already registered). The shadow parts for styling are `shell`, `bar`, `previous`, `next`, `close`, `stage`, `subject`, `player`, `head`, `badge`, `tabs`, `tab` and `panel`.

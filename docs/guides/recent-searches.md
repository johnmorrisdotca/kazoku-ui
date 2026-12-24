---
title: Recent searches
section: how-to
order: 30
description: Add a local search history below a search input, with keyboard controls and English and Japanese labels.
---

Place `<kazoku-recent-searches>` directly below the input, and set `for` to the input's ID in the same document or shadow root. Choose a `store-key` specific to your site, and reuse it on pages that should share a history.

```html
<form id="search">
  <label for="q">Search</label>
  <input id="q" type="search" name="q" autocomplete="off" required>
  <kazoku-recent-searches for="q" store-key="tree-catalogue:recent"></kazoku-recent-searches>
  <button type="submit">Search</button>
</form>

<script type="module">
  import "@johnmorrisdotca/kazoku-ui/recent-searches/define";

  const form = document.getElementById("search");
  const input = document.getElementById("q");
  const recent = document.querySelector("kazoku-recent-searches");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    recent.remember(text);
    location.assign(`./results.html?q=${encodeURIComponent(text)}`);
  });
  recent.addEventListener("kazoku-recentpick", () => form.requestSubmit());
</script>
```

Typing filters the list. A plain Enter saves the query and submits the form as usual. If the user searches another way, such as by clicking a submit button, call `remember(text)`. Picking a past query fills the input and sends `kazoku-recentpick` with `{ text }`; handle that event to run the search again.

| Key | Action |
|---|---|
| Down / Up | Move the highlight through matching entries |
| Enter | Use the highlighted query, or submit the input |
| Delete | Remove the highlighted query |
| Escape | Close the list |
| Tab | Reach each search button, its remove button and Clear all |

The newest query is first, and a repeated query moves back to the top. Matching and deduplication ignore case and character width. `remove(text)` removes one query, and `clear()` removes every query under the current key. (Without an argument, `remove()` removes the element itself.) Each change sends `kazoku-recentchange` with `{ items, reason }`, where `reason` is `remember`, `remove` or `clear`. Both events bubble across shadow roots.

| Attribute | Effect |
|---|---|
| `for` | ID of the search input |
| `store-key` | Local storage key. Without a key, or without storage, the history is kept in memory only |
| `max` | Number of entries to keep, a positive whole number. The default is 10 |
| `lang` | `en`, `ja` or `fr`, inherited from the page when omitted |
| `theme` | `light` or `dark`, inherited from the page or the device when omitted |

The panel uses the tokens from [the family's stylesheet](family-look.md). Your page can style the `panel`, `pick`, `remove` and `clear` shadow parts.

The class is `RecentSearchesElement`, from `recent-searches/element`; `defineRecentSearches`, from `recent-searches/define`, registers it in another registry. The `recent-searches` entry has no DOM code. It exports `parseHistory`, `parseMax`, `rememberSearch`, `removeSearch`, `filterSearches`, `DEFAULT_MAX`, the bilingual `WORDS`, `TAG`, `PICK_EVENT`, `CHANGE_EVENT` and the event types `RecentPickDetail` and `RecentChangeDetail`.

[Demo](https://johnmorrisdotca.github.io/kazoku-ui/recent-searches.html)

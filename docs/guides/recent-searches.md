---
title: Recent searches
section: how-to
order: 30
description: Add a local search history under an existing search input, with keyboard controls and English and Japanese labels.
---

Place `<kazoku-recent-searches>` directly below the input. Give `for` the input's ID in the same document or shadow root. Use a site-specific `store-key` and reuse it on pages that share the same search history.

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

Typing filters the list. A plain Enter saves the query and leaves the form's usual search in place. Call `remember(text)` when the reader searches another way, such as clicking a submit button. Picking a past query fills the input and sends `kazoku-recentpick` with `{ text }`. Handle that event to run your search again.

| Key | Action |
|---|---|
| Down / Up | Move the highlight through matching entries |
| Enter | Use the highlighted query, or submit what is typed |
| Delete | Remove the highlighted query |
| Escape | Close the list |
| Tab | Reach each search button, its remove button and Clear all |

History is newest first. A repeated query moves back to the top. Matching and deduplication ignore case and character-width differences. `remove(text)` removes one query, and `clear()` removes all queries under the active key. Calling `remove()` without an argument removes the element itself. Each actual change sends `kazoku-recentchange` with `{ items, reason }`. The reason is `remember`, `remove` or `clear`. Both events bubble across shadow roots.

| Attribute | Effect |
|---|---|
| `for` | ID of the search input |
| `store-key` | Local storage key. With no key or with storage unavailable, history lasts in memory |
| `max` | Positive whole number of entries to keep. Defaults to 10 |
| `lang` | `en` or `ja`, inherited from the page when omitted |
| `theme` | `light` or `dark`, inherited from the page or the device when omitted |

The panel uses the tokens from [the family's stylesheet](family-look.md). The `panel`, `pick`, `remove` and `clear` shadow parts can be styled by the page.

Import `RecentSearchesElement` from `recent-searches/element` for the class, or use `defineRecentSearches` from `recent-searches/define` to register it in another registry. The pure `recent-searches` entry exports `parseHistory`, `parseMax`, `rememberSearch`, `removeSearch`, `filterSearches`, `DEFAULT_MAX` and the bilingual `WORDS`. It also exports `TAG`, `PICK_EVENT`, `CHANGE_EVENT` and the event types `RecentPickDetail` and `RecentChangeDetail`.

[Demo](https://johnmorrisdotca.github.io/kazoku-ui/recent-searches.html)

---
title: Collection picker
section: how-to
order: 28
description: Search a list from the page, and add, remove and reorder the chosen items. Labels in English and Japanese.
---

The page provides a list of items. The picker searches it, shows the chosen items, and reports their ids in order.

```html
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/collection-picker/define";
  const picker = document.querySelector("kazoku-collection-picker");
  picker.items = [
    { kind: "body", id: "mars", name: "Mars", group: "Planets", keywords: ["red"] },
    { kind: "body", id: "vega", name: "Vega", group: "Stars" },
  ];
  picker.addEventListener("kazoku-collectionchange", (event) => console.log(event.detail.ids));
</script>

<kazoku-collection-picker lang="en"></kazoku-collection-picker>
```

Each item is `{ kind, id, name, group, keywords }`. `name` is the displayed name, in the user's language. The search also uses `group` and `keywords`. `value` is the list of chosen ids, in order. Duplicates in `items` and `value` are ignored, and setting `value` reports `reason: "set"`. A press or the Enter key reports `reason: "user"`.

The search text is prepared when `items` is set, and each search scans it once, which is fast enough for about 17,000 items. An empty query shows no suggestions. A query shows at most 8 (`limit` changes that). Every word of the query must match, and case and accents are ignored.

The chosen rows have Move up, Move down and Remove. Move up on the first row and Move down on the last do nothing.

`lang="ja"` selects the Japanese labels. By default the page's language is used, and any language other than Japanese is English.

`CollectionPickerElement` is the class. `defineCollectionPicker` registers the tag, if it is not already registered.

```ts
import { addId, indexItems, moveId, removeId, searchItems, SUGGEST_LIMIT } from "@johnmorrisdotca/kazoku-ui/collection-picker";

const found = searchItems(indexItems([{ kind: "body", id: "mars", name: "Mars" }]), "mar");
console.log(found[0].id, SUGGEST_LIMIT, addId([], "mars"), moveId(["a", "mars"], "mars", -1), removeId(["mars"], "mars"));
```

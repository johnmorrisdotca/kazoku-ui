---
title: Collection picker
section: how-to
order: 28
description: Search a list supplied by the page, and add, remove and reorder chosen items. English and Japanese labels.
---

The page provides a list of items. The picker searches it, shows the chosen items and reports their ids in order.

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

Each item is `{ kind, id, name, group, keywords }`. `name` is the display name, in the user's language; search also matches `group` and `keywords`. `value` is the list of chosen ids, in order. Duplicates in `items` and `value` are ignored. Setting `value` reports `reason: "set"`, and a press or the Enter key reports `reason: "user"`.

The search text is indexed when `items` is set, and each search scans it once, which is fast enough for about 17,000 items. An empty query shows no suggestions, and a query shows at most 8 (change this with `limit`). Every word of the query must match, ignoring case and accents.

Each chosen item has Move up, Move down and Remove buttons. Move up on the first item and Move down on the last do nothing.

When a search finds no item, the picker offers the closest word in the list: `Did you mean Tokyo?`. The words are the names, the words of the names and the keywords of `items`, and only a word that finds something is offered. It is a button in the list, taken with a press or the arrow keys and Enter, and a status line says it to a screen reader. Nothing is offered for nonsense, codes, numbers, or kanji words of one or two characters. `suggest="off"` turns it off, and `picker.words = { didYouMean: "Try {word}" }` changes the sentence. The spelling code is [Ludishtein](https://github.com/johnmorrisdotca/ludishtein), loaded the first time a search finds nothing.

`lang="ja"` selects the Japanese labels. The default is the page's language, and any language other than Japanese gets English.

`CollectionPickerElement` is the class. `defineCollectionPicker` registers the tag if it is not already registered.

```ts
import { addId, indexItems, moveId, removeId, searchItems, SUGGEST_LIMIT } from "@johnmorrisdotca/kazoku-ui/collection-picker";

const found = searchItems(indexItems([{ kind: "body", id: "mars", name: "Mars" }]), "mar");
console.log(found[0].id, SUGGEST_LIMIT, addId([], "mars"), moveId(["a", "mars"], "mars", -1), removeId(["mars"], "mars"));
```

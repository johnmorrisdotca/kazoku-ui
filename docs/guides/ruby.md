---
title: Furigana
section: how-to
order: 32
description: How to show kana readings above kanji names and labels.
---

In English mode, add furigana to kanji names and labels on the page. In Japanese mode, add it to names and unusual readings, such as crest names, surnames and place names. Where the page already shows romaji on its own line, keep it there.

Use the reading that matches the exact spelling on screen. If you know how the reading divides among the characters, give each part; otherwise give one reading for the whole word. Leave ordinary Japanese prose and controls as plain text.

## Element

```html
<kazoku-ruby lang="ja" text="家紋" reading="かもん"></kazoku-ruby>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/ruby/define";
</script>
```

Set `text` to the written form and `reading` to the kana. To give a reading for each part, set the `parts` property of `RubyElement` after it is registered. When you change the reading, update `parts` too, or set it to `[]` to use the whole reading. Without `reading`, the text is shown plain. Set `lang="ja"` if the surrounding page is in another language.

`/ruby/define` calls `defineRuby`, which registers the tag unless it is already registered. `/ruby/element` exports the class without registering it. Both the `/ruby` and `/ruby/element` subpaths export `TAG`, the element's name.

## HTML from code

```ts
import { ruby, type RubyPart } from "@johnmorrisdotca/kazoku-ui/ruby";

const parts: readonly RubyPart[] = [
  { char: "山", reading: "やま" },
  { char: "の", reading: "の" },
  { char: "手", reading: "て" },
];
const split = ruby("山の手", "やまのて", parts);
const whole = ruby("大人", "おとな");
```

`ruby(text, reading, parts)` returns escaped HTML to place between tags, in the browser or in a server-rendered page. The parts must join to form the written text. If any part lacks a reading, the whole reading is used instead. With a complete split, kana between kanji stay on the main line. Text with no kanji or no reading is returned as escaped text.

Your code decides when to show readings. In native tooltips and options, use readable plain text, or put the ruby in a visible caption beside the control.

---
title: Furigana
section: how-to
order: 32
description: How to show kana readings above kanji names and labels.
---

In English mode, add furigana to kanji names and labels that appear on the page. In Japanese mode, add it to names and uncommon readings, such as crest names, surnames and place names. Keep romaji on its own line wherever the page already shows it that way.

Use the reading for the exact spelling you display. When you know how the reading splits, supply each piece. Otherwise give the whole reading for the whole word. Leave ordinary Japanese prose and controls as plain text.

## Element

```html
<kazoku-ruby lang="ja" text="家紋" reading="かもん"></kazoku-ruby>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/ruby/define";
</script>
```

Set `text` to the written form and `reading` to the kana. Set the `parts` property of `RubyElement` after registration to supply the individual readings. When changing the pronunciation, update `parts` too or set it to `[]` to use the whole reading. Omit `reading` to display plain text. Set `lang="ja"` when the surrounding page uses another language.

The `/ruby/define` subpath calls `defineRuby`, which registers the tag if it is not already registered. The `/ruby/element` subpath exports the class without registering it. Both the pure and element subpaths export `TAG`, the element's name.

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

`ruby(text, reading, parts)` returns escaped HTML for use between tags in the browser or in a server-rendered page. The parts must join to the written text. If any part has a missing reading, the function uses the whole reading. With a complete split, kana between kanji stay on the main line. Text without kanji or without a whole reading is returned as escaped text.

The caller decides when to show readings. For native tooltips and options, use readable plain text, or place the ruby in a visible caption beside the control.

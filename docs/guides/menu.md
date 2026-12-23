---
title: A settings menu
section: how-to
order: 28
description: One button that opens a panel of the page's own controls, and a sheet from the bottom on a phone.
---

`<kazoku-menu>` is one button, 36 px tall with a mouse and 44 px for touch. Put the page's own controls inside it, such as a theme switch, a help switch or a link, and the button opens them in a panel. Each control has its own address parameter and its own stored value. `MenuElement` is the class and `defineMenu` registers the tag. Escape, the Close button, or a press outside closes the panel and returns focus to the button. Moving the focus out with Tab closes it too. The panel moves sideways to stay inside the window, and on a phone it is a sheet from the bottom.

## Use it

```html
<kazoku-menu>
  <p>Language, theme and help</p>
</kazoku-menu>
<kazoku-menu which="resources">
  <a href="https://github.com/johnmorrisdotca/kazoku-ui">GitHub</a>
</kazoku-menu>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/menu/define";
</script>
```

`which="resources"` is for a second menu, with the label Resources. `which="menu"` is for the page's main menu: the button has the label Menu and a chevron that turns while the panel is open. Without `which`, the label is Settings. `kazoku-menutoggle` fires when the panel opens or closes, and `detail` is `{ open, which }`.

```ts
import { parseWhich } from "@johnmorrisdotca/kazoku-ui/menu";

parseWhich("resources");
```

## Attributes

| Attribute | |
|---|---|
| `which` | `settings` (the default), `resources` or `menu`. |
| `aria-current` | Copied to the button, which then looks pressed. Use it if the current page is one of the menu's links. |
| `lang` | `en` or `ja`. By default the page's language, or English. |
| `open` | The panel starts open. Removing the attribute closes it. |

The button is the part `opener` and the panel the part `panel`, for `::part()`.

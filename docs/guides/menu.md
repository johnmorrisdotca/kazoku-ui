---
title: A settings menu
section: how-to
order: 28
description: One button that opens a panel of the page's own controls.
---

`<kazoku-menu>` is one button, 36 px tall with a mouse and 44 px for touch. Put the page's own controls inside it, such as a theme switch, a help switch or a link, and the button opens them in a panel. Each control keeps its own address parameter and stored value. `MenuElement` is the class and `defineMenu` registers the tag.

Its links and buttons are the rows of a list, and Up, Down, Home and End move between them. Escape or a press outside closes the panel and returns focus to the button. Tabbing out of the panel closes it too. The panel shifts sideways to stay inside the window.

## Use it

```html
<kazoku-menu>
  <kazoku-theme-switch></kazoku-theme-switch>
  <hr>
  <a href="docs/">Docs</a>
</kazoku-menu>
<kazoku-menu which="resources">
  <a href="https://github.com/johnmorrisdotca/kazoku-ui">GitHub</a>
</kazoku-menu>
<script type="module">
  import "@johnmorrisdotca/kazoku-ui/menu/define";
  import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
</script>
```

Use `which="resources"` for a second menu, labelled Resources. Use `which="menu"` for the page's main menu: the button is labelled Menu and has a chevron that flips while the panel is open. Without `which`, the label is Settings. `kazoku-menutoggle` fires when the panel opens or closes, with `{ open, which }` as its `detail`.

```ts
import { parseWhich } from "@johnmorrisdotca/kazoku-ui/menu";

parseWhich("resources");
```

## Attributes

| Attribute | Meaning |
|---|---|
| `which` | `settings` (the default), `resources` or `menu`. |
| `aria-current` | Copied to the button, which then looks pressed. Use it when the current page is one of the menu's links. |
| `lang` | `en`, `ja` or `fr`. By default the page's language, or English. |
| `open` | Start with the panel open. Removing the attribute closes it. |

Style the button with `::part(opener)` and the panel with `::part(panel)`.

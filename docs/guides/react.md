---
title: Buttons and menus for React
section: how-to
order: 46
description: Radix UI with the family's look, for a site built with React. Buttons, choices, tabs, menus, lists, dialogs, switches and tips.
---

`@johnmorrisdotca/kazoku-ui/react` is [Radix UI](https://www.radix-ui.com/primitives) with the look of the family's buttons, fields and menus. Radix UI handles the keyboard, the focus and what a screen reader says. Kazoku UI adds the styles.

Use it in a site built with React. A plain page uses the classes in [family.css](family-look.md) (`fam-button`, `fam-chip`, `fam-seg`, `fam-tabs`), which look the same. [See every part in the demo](https://johnmorrisdotca.github.io/kazoku-ui/react.html).

## Install

React 19 and Radix UI are optional peers, so a site without React does not install them.

```sh
npm install @johnmorrisdotca/kazoku-ui radix-ui react react-dom
```

Import the styles once, in the page's main layout:

```tsx no-check
import "@johnmorrisdotca/kazoku-ui/react.css";
```

## Buttons

```tsx no-check
import { Button } from "@johnmorrisdotca/kazoku-ui/react";

<Button variant="primary" onClick={save}>Save</Button>
<Button>Cancel</Button>
<Button variant="danger">Delete</Button>
<Button busy>Saving</Button>
<Button asChild variant="link"><a href="/help">Help</a></Button>
```

| Prop | Meaning |
|---|---|
| `variant` | `secondary` (the default), `primary` (one on a page), `ghost` (no border), `link` or `danger`. |
| `size` | `md` (the default) or `sm`, for a row of a table. |
| `busy` | Shows a spinner, and the button cannot be pressed. |
| `asChild` | Gives a link, or another element, the look of the button. |

A button that shows only an icon needs an `aria-label`. For a finger, every button is at least 44 px high.

## Choices and tabs

`ToggleGroup` is a row of choices. With `type="single"` one item is always chosen, and with `type="multiple"` any number can be. Tab goes to the row, and the arrow keys move inside it.

```tsx no-check
import { Tab, TabList, TabPanel, Tabs, ToggleGroup, ToggleItem } from "@johnmorrisdotca/kazoku-ui/react";

<ToggleGroup type="single" label="Size" value={size} onValueChange={setSize}>
  <ToggleItem value="small">Small</ToggleItem>
  <ToggleItem value="large">Large</ToggleItem>
</ToggleGroup>

<Tabs defaultValue="play">
  <TabList label="Views"><Tab value="play">Play</Tab><Tab value="rules">Rules</Tab></TabList>
  <TabPanel value="play">The board</TabPanel>
  <TabPanel value="rules">The rules</TabPanel>
</Tabs>
```

`deselectable` lets a person turn the chosen item of a single choice off. `variant` changes the look: `segmented` or `chips`. `<TabList stretch>` shares the full width between the tabs.

## Menus and lists

```tsx no-check
import { Menu, MenuItem, MenuLine, Select } from "@johnmorrisdotca/kazoku-ui/react";

<Menu trigger="File">
  <MenuItem onSelect={copy}>Make a copy</MenuItem>
  <MenuLine />
  <MenuItem danger onSelect={remove}>Delete</MenuItem>
</Menu>

<Select label="Wood" value={wood} onValueChange={setWood} options={[{ value: "oak", label: "Oak" }, { value: "maple", label: "Maple" }]} />
```

`trigger` is the words on the menu's button, or a button of your own. `label` is the list's name for a screen reader.

## Fields and switches

```tsx no-check
import { Input, Switch } from "@johnmorrisdotca/kazoku-ui/react";

<Input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
<Switch checked={sound} onCheckedChange={setSound}>Sound</Switch>
```

## Dialogs and tips

```tsx no-check
import { Button, Dialog, Tooltip } from "@johnmorrisdotca/kazoku-ui/react";

<Dialog open={open} onOpenChange={setOpen} title="Delete this game?" description="It cannot be brought back."
  actions={<><Button onClick={() => setOpen(false)}>Keep it</Button><Button variant="primary" onClick={remove}>Delete</Button></>} />

<Tooltip content="Adds it to your favourites"><Button aria-label="Favourite"><Star /></Button></Tooltip>
```

Escape, or a press outside the dialog, closes it, and the focus goes back to where it was. A tip opens for a mouse or the keyboard and not for a finger, so do not put anything in it that the page says nowhere else.

## Colours

The parts take the colours of `family.css` when the page has them. On another site, set these on `:root`:

```css
:root { --kazoku-surface: #fff; --kazoku-ink: #1d1d1f; --kazoku-line: #d2d2d7; --kazoku-primary: #0a5bd3; --kazoku-primary-ink: #fff; }
```

Without them, the parts use the family's own colours, light or dark as the page's `color-scheme` says.

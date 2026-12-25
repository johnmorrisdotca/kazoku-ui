---
title: Architecture
section: explanation
order: 12
description: How the package is divided into parts, what each contains, why the pure code, element and registration are separate files, and the repository's rules.
---

Kazoku UI is plain TypeScript compiled to ES modules, with no dependency on anyone else's packages (the one dependency, Ludishtein, is from the same family). Each part has **one subpath**: its source is in `src/<part>/` and it is exported as `@johnmorrisdotca/kazoku-ui/<part>`, so a page loads only what it uses.

## The parts

Some of the parts:

| Part | Source | Subpaths |
|---|---|---|
| View controls | `src/view-controls/` | `/view-controls`, `/view-controls/element`, `/view-controls/define` |
| Theme switch | `src/theme-switch/` | `/theme-switch`, `/theme-switch/element`, `/theme-switch/define` |
| Language picker | `src/language-picker/` | `/language-picker`, `/language-picker/element`, `/language-picker/define` |
| Print layout | `src/print/` | `/print` (no element) |
| Save image | `src/save-image/` | `/save-image`, `/save-image/element`, `/save-image/define` |
| Speed buttons | `src/speed-buttons/` | `/speed-buttons`, `/speed-buttons/element`, `/speed-buttons/define` |
| Embed panel | `src/embed-panel/` | `/embed-panel`, `/embed-panel/element`, `/embed-panel/define` |
| Shared renderer | `src/renderer/` | `/renderer` |
| Freeze checks | `src/testing/` | `/testing` |
| Address state | `src/address-state/` | `/address-state` |
| Shared internals | `src/shared/` | used by the parts; not exported |

The main entry, `@johnmorrisdotca/kazoku-ui`, exports only `PARTS` (the subpaths of the parts, in the order they were added) and the type `Part`.

## Three files per part

Each part with an element has three files:

1. **Pure code** (`index.ts`): the maths, labels, parsing and functions. It does not touch the DOM on import, so it can be imported on a server and tested in Node.
2. **The element** (`element.ts`): the class (`ViewControlsElement`, `ThemeSwitchElement`, `LanguagePickerElement`, `SaveImageElement`). It needs a browser, and importing it registers nothing.
3. **Registration** (`define.ts`): calls `customElements.get` first and defines the tag only if it is not already registered.

A part does not draw the page's scene or apply the user's choice to it. It reports the choice, and the page applies it: the theme switch sets `data-theme`, the language picker sets `lang` and the view controls dispatch `kazoku-viewchange`.

## Shared internals

`src/shared/` has the code shared by the elements. It is not exported:

- `base.ts`: the styles of every part, with colours as custom properties for light and dark, the button (36 px tall, 44 px on touch screens) and the focus ring.
- `adopt.ts`: adds styles to a shadow root in a way that a strict policy allows: as a constructable stylesheet, or a `<style>` with the nonce if the browser has none.
- `scheme.ts`: keeps `data-scheme` in step with the page's theme, from `data-theme` or the device.
- `store.ts`: `localStorage`, which can throw. In a private window or sandboxed frame it then behaves like an empty store.
- `target.ts`: finds the element a part writes to, looking for the selector in the element's own tree and then the document. The default is `<html>`.

## How the view controls work

The controller (`controller.ts`) manages the camera `{ yaw, tilt, zoom, panX, panY }` and the input: pointer, pinch, wheel and keys. It is a state machine built on the pure functions of `math.ts` and `zoomScale.ts`, and its clock is a parameter, so a test can control time. The element draws the bar, connects the controller to the view and dispatches the event. `sight.ts` checks whether the view is visible; Auto-turn requests no frames while it is not. `address.ts` reads and writes the choices, `levels.ts` has the levels, speeds and layouts, `zoomScale.ts` the slider's scale and `words.ts` the labels.

## Repository rules

- **No dependency on anyone else's packages.** Do not add one for convenience. A package of this family may be one where a part really uses it; load it by a dynamic import.
- **Do not register a tag that is already registered.**
- **Put controls on the view or directly beside it, visible without scrolling. Changing a control must not stop or reset the turn.** Phones get a compact bar. Parts support reduced motion and light and dark, have 44 px touch targets (36 px with a mouse) and do not use the browser's default controls.
- **Provide labels in English, Japanese and French.** A test checks that every key is in all three.
- **No brand, league, federation or sponsor marks.**
- **Test what you change.** Unit tests are in `test/` (maths, address, and the controller with a test-controlled clock), and browser tests of the demo in `e2e/`, in Chromium (with software rendering) and WebKit, at phone and desktop widths.
- **No 3D release without a freeze test.** See [The shared renderer](renderer.md).

## Files that other packages copy

The stylesheet, header, footer, README block and documentation generator are not copied. They are the parts `family.css`, `family-template`, `family-readme` and `docs-site` ([guide](family-look.md)).

`templates/` contains files that the family's other repositories copy unchanged: `AGENTS.md`, `CODE-STYLE.md`, `check-standard.mjs` (the must-have list check), `e2e-ground.mjs` and its types (the shared browser test of the drag rule) and `docs-site.demo.mjs` (the browser test of the documentation site). `.github/workflows/reusable-release.yml` is the shared release workflow. Change these files here, with a new version, then update every repository's copy. Do not edit a copy.

## Tests

`pnpm test` runs the Vitest unit tests on the TypeScript source, and `pnpm test:coverage` also enforces the four coverage thresholds. `pnpm test:package` packs the package as npm would, installs it in an empty project and imports every entry. `pnpm test:demo` builds the demo and tests it in Chromium and WebKit, with screenshot and axe checks. `pnpm test:readme` runs every example in the README and guides, in Node and in a browser, and `pnpm docs:check` checks that the reference and guides match the code.

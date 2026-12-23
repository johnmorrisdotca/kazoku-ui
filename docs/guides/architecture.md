---
title: Architecture
section: explanation
order: 12
description: How the package is divided into parts, what each part contains, why the pure code, the element and the registration are three files, and the rules of the repository.
---

Kazoku UI is plain TypeScript compiled to ES modules, with no runtime dependency. Each part has **one subpath**: its source is in `src/<part>/`, and it is exported as `@johnmorrisdotca/kazoku-ui/<part>`, so a page loads only what it uses.

## The parts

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

1. **The pure code** (`index.ts`): the maths, the labels, the parsing and the functions. It does not use the DOM when it is imported, so it can be imported on a server and tested in Node.
2. **The element** (`element.ts`): the class (`ViewControlsElement`, `ThemeSwitchElement`, `LanguagePickerElement`, `SaveImageElement`). It needs a browser, and importing it registers nothing.
3. **The registration** (`define.ts`): calls `customElements.get` first, and defines the tag only if it is not already registered.

A part does not draw the page's scene or apply the choice to it. It reports the user's choice, and the page applies it. The theme switch sets `data-theme`, the language picker sets `lang`, and the view controls dispatch `kazoku-viewchange`.

## The shared internals

`src/shared/` has the code that the elements share. It is not exported:

- `base.ts`: the styles of every part, with the colours as custom properties, light and dark, the button (36 px tall, 44 px for touch) and the focus ring.
- `adopt.ts`: adds the styles to the shadow root in a way that a strict policy allows, as a constructable stylesheet or, if the browser has none, a `<style>` with the nonce.
- `scheme.ts`: keeps `data-scheme` the same as the page's theme, from `data-theme` or the device.
- `store.ts`: `localStorage`, which may throw. A private window or a sandboxed frame then behaves like an empty store.
- `target.ts`: finds the element that a part writes to. It looks for the selector in the element's own tree first, then in the document. The default is `<html>`.

## How the view controls work

The controller (`controller.ts`) manages the camera `{ yaw, tilt, zoom, panX, panY }` and the input: pointer, pinch, wheel and keys. It is a state machine that uses the pure functions of `math.ts` and `zoomScale.ts`. Its clock is a parameter, so a test can control the time. The element draws the bar, connects the controller to the view and dispatches the event. `sight.ts` checks whether the view is visible, and Auto-turn requests no frames while it is not. `address.ts` reads and writes the choices, `levels.ts` has the levels, the speeds and the layouts, `zoomScale.ts` the slider's scale, and `words.ts` the labels.

## Rules of the repository

- **No runtime dependencies.** A dependency is not added for convenience.
- **A tag that is already registered is not registered again.**
- **Controls are on the view or directly beside it, and visible without scrolling. Changing a control does not stop or reset the turn.** Phones get a compact bar. The parts support reduced motion, light and dark, have 44 px touch targets (36 px with a mouse) and do not use the browser's default controls.
- **Labels in English and Japanese.** A test checks that every key is in both.
- **No marks.** No brand, league, federation or sponsor mark.
- **Test what you change.** Unit tests in `test/` (the maths, the address, the controller with a clock that the test controls), and browser tests of the demo in `e2e/`, in Chromium (with software rendering) and WebKit, at phone and desktop widths.
- **No 3D release without a freeze test.** See [The shared renderer](renderer.md).

## Files that other packages copy

The stylesheet, header, footer, README block and documentation generator are not copied. They are the parts `family.css`, `family-template`, `family-readme` and `docs-site` ([the guide](family-look.md)).

`templates/` has files that the family's other package repositories copy unchanged: `AGENTS.md`, `CODE-STYLE.md`, `check-standard.mjs` (the check of the must-have list), `e2e-ground.mjs` with its types (the shared browser check of the drag rule) and `docs-site.demo.mjs` (the documentation site's browser test). `.github/workflows/reusable-release.yml` is the shared release workflow. Change these files here, with a new version, and then update every repository's copy. Do not edit a copy.

## Tests

`pnpm test` runs the unit tests with Vitest on the TypeScript source. `pnpm test:coverage` also enforces the four coverage thresholds. `pnpm test:package` packs the package like npm, installs it in an empty project and imports every entry. `pnpm test:demo` builds the demo and tests it in Chromium and WebKit, with screenshot and axe checks. `pnpm test:readme` runs every example in the README and the guides, in Node and in a browser, and `pnpm docs:check` checks that the reference and the guides match the code.

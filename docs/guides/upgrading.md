---
title: Upgrading
section: upgrading
order: 14
description: What to change for each version from 0.7 to 1.2, which defaults changed, what was removed, what still works, and the versioning rules from 1.0.0.
---

From 1.0.0 the package follows semantic versioning. The complete, dated record is the [changelog](../../CHANGELOG.md); this page lists what may need a change on your side, newest first.

- Patch (1.0.1): fixes. Nothing public is added, removed or renamed.
- Minor (1.1.0): new parts, subpaths, elements, attributes, events, properties, exports, labels, custom properties and options. Nothing that exists changes.
- Major (2.0.0): removing or renaming anything public, or a breaking change to it, including a changed default.

Public API is every export of every subpath ([API reference](../API.md)) and the installed commands; the custom element tags, their attributes, properties, methods, events, event details and slots; the CSS custom properties (`--kazoku-*` and `--kui-*`), the `::part()` names and the `.kazoku-*` classes of the print part; and the address, storage and label keys. The markup inside a shadow root (other than its parts), an undocumented `data-*` attribute, the demo and `templates/` are not public. See [Versions](#versions).

## To 1.2

No change is needed. New: the family's look as parts (`family.css`, `family-style`, `family-template`, `family-readme`, `docs-site`), so that a package no longer keeps copies of them. A package that wants this follows [The family's look](family-look.md#moving-a-package-to-the-shared-files).

## To 1.0

No change is needed. This is the first stable version, and it changes no behaviour of 0.55. Before 1.0 a minor version could change a default or remove something (the entries below say where); from 1.0 only a major does.

## To 0.21

One default changes, and one function is new.

- **The default zoom range is 0.1× to 50×, not 1× to 5×.** Zoom draws no more pixels, so the old ceiling and a floor at Fit were not needed. On a page that sets no `zoom-min` and `zoom-max`, the slider now runs from a tenth of Fit to fifty times it, its marks are 0.1×, 1×, 10× and 50×, a reader can zoom out past Fit (the picture shrinks into the middle, and the pan pad stays hidden), `?zoom=0` in the address now means 0.1, and Ctrl and the wheel turned down no longer stops at Fit. A page that wants the old range sets `zoom-min="1" zoom-max="5"`, and nothing changes for it. Where your picture's detail runs out earlier, say so with `zoom-max`. [The guide](element-controls.md) says why.
- **A package's element can have the controls built in.** `carryControls(element, { onChange })` gives a custom element the drag, the pinch, the wheel and the keys, so a page that drops the tag gets a picture that zooms and pans without `<kazoku-view-controls>` and without wiring. A page that already has the bar is unchanged: the bar handles the input while it is bound. `readLimits` is the attributes-to-limits arithmetic both use, and the slider's marks are the powers of ten over a range of 100× or more.

## To 0.18

- **The wheel moves.** The plain wheel over the view moves it, and no longer zooms. Shift and the wheel moves sideways, and a two-finger swipe moves too. Ctrl, Command or Alt with the wheel, and a pinch, zoom about the pointer. Space and a drag, or the middle button, moves the view, and the pointer is a hand while Space is held. A plain left drag still turns. At Fit, with nothing to move to, the wheel scrolls the page. A page that tells readers the wheel zooms should now say the wheel moves, and that Ctrl, Command or Alt with the wheel zooms. `wheelMove` and `wheelPanPixels` are the new arithmetic. `key-tilt="wheel"` still swaps the up and down keys.
- **A drag can roll the view.** Shift and a left drag rolls, and a two-finger twist rolls. Shift and Left or Right rolls by 15 degrees. The Roll slider shows the angle. A plain drag leaves roll alone. `dragRoll` is the arithmetic.
- **An options window.** `<kazoku-options-window>` is a small window a package fills. `variant="card"` floats it, `shelf` docks it to the right, and `inspector` makes it wider. The controls in the slot stay as they are. On a phone it is a sheet. [The guide](options-window.md) says how a page picks the frame.

## To 0.16

Two things can change what a page does; neither needs a change in your code.

- **Auto-turn has a direction.** Under More, beside the speed buttons, Left and Right choose which way it goes, kept in the new `direction` attribute and in the address as `?direction=left`. A page that has its own Reverse button or its own `?dir=` can drop it. A negative `speed` still starts the turn to the left.
- **`autoplay-for` limits every turn, not only the one `autoplay` starts.** A turn the Auto-turn button or `play()` starts now stops after those seconds of turning too. A page that sets `autoplay-for` and wants its button unlimited should leave the attribute off and keep its own timer.

The family's `templates/docs-site.demo.mjs` is the documentation site's browser test, with the Tab test made to work on WebKit on a Mac; chikyu-earth and wakusei-planets take it, with its new hash, when they are next touched.

## To 0.15

No change is needed. A new part, `<kazoku-embed-panel>` from `@johnmorrisdotca/kazoku-ui/embed-panel/define`, is the family's shared "Put it in your page" panel; see [The embed panel](embed-panel.md). The family's must-have list has a new item, `embed-panel`, in `templates/check-standard.mjs`: a package that copies the new check into its repository needs the panel in its demo (or a reason in `family.notApplicable`). The demo server, `scripts/dev.mjs`, no longer stops on a missing file.

## To 0.14

- **The Auto-turn speeds are numbers: 0.5×, 1×, 2×.** The buttons that said Slow, Medium and Fast are now the family's [speed buttons](speed-buttons.md), and say `0.5×`, `1×` and `2×`. The speed is the new `pace` attribute (a multiple of `speed`, 1 by default) and the address key is now `pace` (`?pace=2`), not `speed`: `speed` is a page's own parameter, such as a clock's, and the controls no longer read or write it. A link made with `?speed=fast` shows Medium; `?pace=fast` and `?pace=slow` still read as 2 and 0.5. `paces` (for example `paces="1 4 8"`) names other buttons.
- **A new part, `<kazoku-speed-buttons>`**, from `@johnmorrisdotca/kazoku-ui/speed-buttons/define`, for any speed: a solar system's days a second, a replay bar. The view controls use it; a page that styled the old buttons by their `data-b` names inside the view controls (`slow`, `medium`, `fast`) now styles `::part(button)` of `kazoku-speed-buttons` instead, or leaves them alone.
- The address default `DEFAULT_KEYS.speed` is `"pace"`, `AddressChoices.pace` is a number, and `parsePace`, `PACES` and `PACE_FACTOR` still exist for the three words.

## To 0.13

- **The wheel zooms.** The plain wheel over the view now zooms it about the pointer, as a map does, and no longer tips a focused view. Shift and the wheel, or a sideways swipe, turns it, as before. With the pointer elsewhere the wheel scrolls the page, and a wheel that starts while the zoom is at its end that way scrolls the page too. If your page tells readers to hold Ctrl to zoom, it can now say that the wheel zooms; Ctrl and the wheel still work.
- `wheelZoomFactor` takes a third argument, `"pinch"` (the default, as before) or `"wheel"`, and `WHEEL_GESTURE_MS` is new. `key-tilt="wheel"` still swaps the up and down keys.

## To 0.12

No change is needed. The new `layout` attribute (`horizontal`, `vertical`, `compact`) and the zoom slider are opt-in, and a page that names no layout looks exactly as before. The slider's arithmetic is exported (`zoomMarks`, `zoomPosition`, `zoomAtPosition`, `zoomStep`, `zoomToMark`, `zoomSnap`, `COMMON_ZOOMS`, `MARK_GAP`, `SLIDER_STEP`, `SNAP_PX`). See [Layouts and the zoom slider](layouts-and-zoom.md).

## To 0.11

- **A Centre button** appears once the view is zoomed or moved: `element.centre()` and `controller.centre(animate)`, and the `centre` word in both languages. If you replaced all labels with your own table, add it.
- **Exact grab** is opt-in: `grab-radius` and `grabRadius`. `degreesPerPixel` is new, and `dragTurn` takes a `grabRadius` argument.
- **The drag rule** is written down, with a shared browser check in `templates/e2e-ground.mjs`.

## To 0.10.1

- `onContext("restored")` is now called when the browser gives the WebGL context back, as the documentation always said. A page that only handled `"lost"` and `"unavailable"` is unaffected.
- The local ports moved to 8400 to 8499 (the demo on 8400, the tests on 8401, the picture script on 8402).
- `reusable-release.yml` has a `require-ci-workflow` input.

## To 0.10

- **The `2×` button is gone.** It was a preset that read like a readout. The readout between zoom out and zoom in is the one zoom number, always the true one, and a press on it goes back to Fit. A page that listened for the old button needs nothing.
- While the view turns, basic shows a small **speed** button beside Auto-turn.
- The readout follows a lowered `zoom-max` or raised `zoom-min`. A moved element no longer leaves a second loop running, and the automatic turn asks for no frame while nothing can see the view, in every way an element can be used.
- `templates/check-standard.mjs` is the must-have list as a check, copied unchanged into each package.

## To 0.9

- **The shared renderer** (`/renderer`) and the **freeze checks** (`/testing`) are new. three.js is an optional peer dependency and is never bundled.
- 0.9.1: no 3D release without a freeze test, and `SOFTWARE_GL_ARGS` for every package's Playwright config.

## To 0.8

- **The default bar is simpler.** Tilt, Front and the pan pad are behind More. A page that wants them from the start sets `controls="advanced"`. The reader's choice is remembered in `localStorage`.
- A zoom readout and the auto-turn speed (Slow, Medium, Fast) are new. New pure exports: `parseLevel`, `parsePace`, `zoomText`, `PACES`, `PACE_FACTOR`, `LEVEL_STORAGE_KEY`.
- New labels `zoomLevel`, `zoomReset`, `more`, `speed`, `slow`, `medium` and `fast`. If you replaced all labels, add them.

## Checking an upgrade

```js
import { LAYOUTS, LEVEL_STORAGE_KEY, PACES, parseLayout, parseLevel } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(LAYOUTS.join(" "));
console.log(parseLayout(undefined), parseLevel("basic"), PACES.join(" "), LEVEL_STORAGE_KEY);
// classic horizontal vertical compact
// classic basic slow medium fast kazoku-view-controls
```

## Pinning

From 1.0, a range such as `^1.0.0` takes only minor versions and fixes, which change nothing that exists. If you need the parts to look and act exactly as they do today, pin one exact version (`1.0.0`). Before 1.0 the advice was to pin the minor you test against (`~0.13.0`). Read this page and the changelog on each upgrade. Parts that arrive later (picture-tile pickers, Help, GitHub and npm pills, the family's backgrounds) are new subpaths and change nothing that exists.

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | What changes in it |
| --- | --- |
| Patch (1.0.**1**) | Fixes: a part does what its documentation says again. Nothing public is added, removed or renamed. |
| Minor (1.**1**.0) | New parts, subpaths, elements, attributes, events, properties, exports, labels, CSS custom properties and options, and new behaviour that a page switches on. Nothing that exists changes. |
| Major (**2**.0.0) | Removing or renaming anything public, or a breaking change to it: a changed default, argument, type, event detail, label key, custom property or part that needs a change in a page. |

**What is public API.** Pages build on these, and a major version is the only time one is removed or breaks:

- every export of every subpath in `package.json`'s `exports`, with its name, arguments and types, as [docs/API.md](../API.md) lists them, and the eight commands the package installs (`kazoku-ci-image`, `kazoku-browser-lock`, `kazoku-browser-queue`, `kazoku-family-css`, `kazoku-parts`, `kazoku-family-readme`, `kazoku-docs-site`, `kazoku-wording`);
- the custom element tags (`<kazoku-view-controls>` and the rest), their attributes, properties, methods, events and the `detail` of each event, and the `<slot>` names;
- the CSS: the custom properties (`--kazoku-*` on the elements, `--kui-*` for the interface tokens), the `::part()` names, and the `.kazoku-*` classes that the `print` part writes into a page;
- the address keys (`DEFAULT_KEYS`), the storage keys, and the label keys of the English and Japanese tables.

What is not public: the markup inside an element's shadow root (only its parts are), a `data-*` attribute that no guide names, a file that `exports` does not list (it cannot be imported), the demo, and the files in `templates/`, which a package copies and which are versioned by their hashes.

If your pages need the parts to look and act exactly as they do today, pin an exact version (`"@johnmorrisdotca/kazoku-ui": "1.0.0"`) rather than a range. A range such as `^1.0.0` takes only minor versions and fixes, which add and fix and change nothing that exists. Old versions stay on npm and on the CDN. The package does not keep old parts inside itself.

---
title: Upgrading
section: upgrading
order: 14
description: What to change for each version from 0.7 to 2.0, which defaults changed, what was removed, what still works, and the versioning rules from 1.0.0.
---

From 1.0.0 the package follows semantic versioning. The full, dated record is the [changelog](../../CHANGELOG.md). This page lists what you may need to change, newest first.

- Patch (1.0.1): fixes. Nothing public is added, removed or renamed.
- Minor (1.1.0): new parts, subpaths, elements, attributes, events, properties, exports, labels, custom properties and options. Existing behaviour does not change.
- Major (2.0.0): removing or renaming anything public, or a breaking change to it, including a changed default.

The public API is every export of every subpath ([API reference](../API.md)) and the installed commands; the custom element tags with their attributes, properties, methods, events, event details and slots; the CSS custom properties (`--kazoku-*` and `--kui-*`), the `::part()` names and the `.kazoku-*` classes of the print part; and the address, storage and label keys. The markup inside a shadow root (other than its parts), undocumented `data-*` attributes, the demo and `templates/` are not public. See [Versions](#versions).

## To 2.0

The custom elements, their attributes, events and labels do not change. A page that uses only those needs no changes. The site template in `family-template` and `family.css` does change:

1. **Pass the credits to the footer.** `familyFooter({ id })` now throws. Pass `credits` and `creditsJa` (the line in English and Japanese), `creditsHref` (the page that lists the data and credits), or all three.
2. **Put the page in tabs.** Put the page's content between `<!--family:tabs-->` and `<!--/family:tabs-->`, with a line such as `<!--tab:play-->` before each part, and build the page with `withFamilyTabs(html, { id })`. [The family's look](family-look.md#the-tabs) lists the tabs of each kind.
3. **Stop using `FAMILY_SECOND_GROUP`.** It is removed, because each package is now in one kind.
4. **Remove your own header styles.** The name is larger, and the slogan is under it.
5. **Rename any element whose `id` is a tab's** (`play`, `how`, `more`, `use` and so on).

## To 1.2

No changes needed. New in this version: the family's look as parts (`family.css`, `family-style`, `family-template`, `family-readme`, `docs-site`), so that packages no longer need their own copies. To switch, follow [The family's look](family-look.md#switching-to-the-shared-files).

## To 1.0

No changes needed. This is the first stable version, and it behaves the same as 0.55. Before 1.0, a minor version could change a default or remove something (the entries below say where); from 1.0, only a major version does.

## To 0.21

One default changes and one function is new.

- **The default zoom range is now 0.1× to 50× instead of 1× to 5×.** Zooming draws no extra pixels, so the old maximum and a minimum at Fit were unnecessary. On a page without `zoom-min` and `zoom-max`:
  - the slider runs from a tenth of Fit to fifty times Fit, with marks at 0.1×, 1×, 10× and 50×;
  - users can zoom out past Fit (the picture shrinks toward the centre, and the pan pad stays hidden);
  - `?zoom=0` in the address now means 0.1;
  - Ctrl with the wheel turned down no longer stops at Fit.

  To keep the old range, set `zoom-min="1" zoom-max="5"`, and nothing changes. If your picture runs out of detail sooner, set `zoom-max` accordingly. [The guide](element-controls.md) explains why.
- **A package's element can have built-in controls.** `carryControls(element, { onChange })` gives a custom element drag, pinch, wheel and key handling, so a page that adds the tag gets a picture that zooms and pans without `<kazoku-view-controls>` or any wiring. A page that already has the bar is unaffected, because the bar handles input while it is bound. `readLimits` is the function both use to turn attributes into limits. With a zoom range of 100× or more, the slider's marks are powers of ten.

## To 0.18

- **The wheel pans.** The plain wheel over the view now pans instead of zooming. Shift with the wheel pans sideways, and a two-finger swipe pans too. Ctrl, Command or Alt with the wheel, or a pinch, zooms about the pointer. Space with a drag, or a middle-button drag, pans the view, and the pointer is a hand while Space is held. A plain left drag still rotates. At Fit, with nowhere to pan, the wheel scrolls the page. If your page says that the wheel zooms, change it to say that the wheel pans and that Ctrl, Command or Alt with the wheel zooms. `wheelMove` and `wheelPanPixels` are the new functions. `key-tilt="wheel"` still swaps the up and down keys.
- **A drag can roll the view.** Shift with a left drag, or a two-finger twist, rolls. Shift with Left or Right rolls by 15 degrees. The Roll slider shows the angle. A plain drag does not change the roll. `dragRoll` is the function.
- **An options window.** `<kazoku-options-window>` is a small window that a package fills. `variant="card"` floats it, `shelf` docks it on the right and `inspector` makes it wider. The controls in its slot are unchanged. On a phone it is a bottom sheet. [The guide](options-window.md) explains how a page chooses the frame.

## To 0.16

Two changes can affect how a page behaves. Neither requires a code change.

- **Auto-turn has a direction.** Under More, next to the speed buttons, Left and Right set the direction, stored in the new `direction` attribute and in the address as `?direction=left`. If your page has its own Reverse button or `?dir=` parameter, you can remove it. A negative `speed` still turns to the left.
- **`autoplay-for` now limits every turn, not only the one started by `autoplay`.** A turn started with the Auto-turn button or `play()` also stops after that many seconds. If your page sets `autoplay-for` but wants the button unlimited, remove the attribute and use your own timer.

The documentation site's browser test, `templates/docs-site.demo.mjs`, now runs its Tab test correctly on WebKit on a Mac. chikyu-earth and wakusei-planets will copy it, with its new hash, the next time they are updated.

## To 0.15

No changes needed. The new `<kazoku-embed-panel>`, from `@johnmorrisdotca/kazoku-ui/embed-panel/define`, is the family's shared "Put it in your page" panel; see [The embed panel](embed-panel.md). `templates/check-standard.mjs` has a new must-have item, `embed-panel`: a package that copies the new check needs the panel in its demo (or a reason in `family.notApplicable`). The demo server, `scripts/dev.mjs`, no longer exits when a file is missing.

## To 0.14

- **The Auto-turn speeds are now numbers: 0.5×, 1×, 2×.** The buttons labelled Slow, Medium and Fast are now the family's [speed buttons](speed-buttons.md), labelled `0.5×`, `1×` and `2×`. The speed is stored in the new `pace` attribute (a multiple of `speed`, default 1), and the address key is now `pace` (`?pace=2`) instead of `speed`. `speed` belongs to the page (for a clock, say), and the controls no longer read or write it. A link with `?speed=fast` now shows Medium; `?pace=fast` and `?pace=slow` are still read as 2 and 0.5. `paces` (for example, `paces="1 4 8"`) sets other buttons.
- **A new part, `<kazoku-speed-buttons>`**, from `@johnmorrisdotca/kazoku-ui/speed-buttons/define`, works for any speed, such as a solar system's days per second or a replay bar. The view controls use it. A page that styled the old buttons inside the view controls by their `data-b` names (`slow`, `medium`, `fast`) should style `::part(button)` of `kazoku-speed-buttons` instead, or remove the styles.
- The default address key `DEFAULT_KEYS.speed` is `"pace"`, `AddressChoices.pace` is a number, and `parsePace`, `PACES` and `PACE_FACTOR` still exist for the three words.

## To 0.13

- **The wheel zooms.** The plain wheel over the view now zooms about the pointer, as on a map, and no longer tilts a focused view. Shift with the wheel, or a sideways swipe, rotates it as before. With the pointer elsewhere, the wheel scrolls the page, and a new scroll that starts when the zoom is already at its limit also scrolls the page. If your page tells users to hold Ctrl to zoom, it can now say that the wheel zooms. Ctrl with the wheel still works.
- `wheelZoomFactor` takes a new third argument, `"pinch"` (the default, the old behaviour) or `"wheel"`, and `WHEEL_GESTURE_MS` is new. `key-tilt="wheel"` still swaps the up and down keys.

## To 0.12

No changes needed. The new `layout` attribute (`horizontal`, `vertical`, `compact`) and the zoom slider are opt-in, and a page that sets no layout looks the same as before. The slider's calculations are exported (`zoomMarks`, `zoomPosition`, `zoomAtPosition`, `zoomStep`, `zoomToMark`, `zoomSnap`, `COMMON_ZOOMS`, `MARK_GAP`, `SLIDER_STEP`, `SNAP_PX`). See [Layouts and the zoom slider](layouts-and-zoom.md).

## To 0.11

- **A Centre button** appears once the view is zoomed or panned, with `element.centre()`, `controller.centre(animate)` and the `centre` label in both languages. If you replaced all the labels with your own table, add it.
- **Exact grab** is opt-in: `grab-radius` and `grabRadius`. `degreesPerPixel` is new, and `dragTurn` takes a `grabRadius` argument.
- **The drag rule** is now documented, with a shared browser test in `templates/e2e-ground.mjs`.

## To 0.10.1

- `onContext("restored")` is now called when the browser restores the WebGL context, as the documentation already said. A page that handled only `"lost"` and `"unavailable"` is unaffected.
- The local ports moved to 8400 to 8499 (the demo on 8400, the tests on 8401, the picture script on 8402).
- `reusable-release.yml` has a `require-ci-workflow` input.

## To 0.10

- **The `2×` button is gone.** It was a preset that looked like a readout. The readout between zoom out and zoom in is now the only zoom number and always shows the actual zoom, and pressing it returns to Fit. A page that listened for the old button needs no change.
- While the view is turning, the basic level shows a small **speed** button beside Auto-turn.
- The readout follows a lower `zoom-max` or higher `zoom-min`. Moving an element no longer leaves a second animation loop running, and the automatic turn requests no frames while the view cannot be seen, however the element is used.
- `templates/check-standard.mjs` is the must-have list as a script, copied unchanged into each package.

## To 0.9

- New: **the shared renderer** (`/renderer`) and the **freeze tests** (`/testing`). three.js is an optional peer dependency and is never bundled.
- 0.9.1: no 3D release without a freeze test, and `SOFTWARE_GL_ARGS` in every package's Playwright config.

## To 0.8

- **The default bar is simpler.** Tilt, Front and the pan pad are behind More. To show them from the start, set `controls="advanced"`. The user's choice is remembered in `localStorage`.
- New: a zoom readout and the Auto-turn speed (Slow, Medium, Fast), with the pure exports `parseLevel`, `parsePace`, `zoomText`, `PACES`, `PACE_FACTOR` and `LEVEL_STORAGE_KEY`.
- New labels: `zoomLevel`, `zoomReset`, `more`, `speed`, `slow`, `medium` and `fast`. If you replaced all the labels, add them.

## Checking an upgrade

```js
import { LAYOUTS, LEVEL_STORAGE_KEY, PACES, parseLayout, parseLevel } from "@johnmorrisdotca/kazoku-ui/view-controls";

console.log(LAYOUTS.join(" "));
console.log(parseLayout(undefined), parseLevel("basic"), PACES.join(" "), LEVEL_STORAGE_KEY);
// classic horizontal vertical compact
// classic basic slow medium fast kazoku-view-controls
```

## Pinning

From 1.0, a range such as `^1.0.0` accepts only minor versions and patches, which do not change existing behaviour. If you need the parts to look and behave exactly as they do now, pin an exact version (`1.0.0`). Before 1.0, the advice was to pin the minor version you test against (`~0.13.0`). Read this page and the changelog when you upgrade. Parts added later (picture-tile pickers, Help, GitHub and npm pills, the family's backgrounds) are new subpaths and do not change existing ones.

## Versions

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

| Version | Changes |
| --- | --- |
| Patch (1.0.**1**) | Fixes that make a part do what its documentation says. Nothing public is added, removed or renamed. |
| Minor (1.**1**.0) | New parts, subpaths, elements, attributes, events, properties, exports, labels, CSS custom properties and options, and new opt-in behaviour. Existing behaviour does not change. |
| Major (**2**.0.0) | Removing or renaming anything public, or a breaking change to it: a changed default, argument, type, event detail, label key, custom property or part that requires a change in a page. |

**The public API.** Pages depend on these, and only a major version removes or breaks one:

- every export of every subpath in `package.json`'s `exports`, with its name, arguments and types as listed in [docs/API.md](../API.md), and the eight commands the package installs (`kazoku-ci-image`, `kazoku-browser-lock`, `kazoku-browser-queue`, `kazoku-family-css`, `kazoku-parts`, `kazoku-family-readme`, `kazoku-docs-site`, `kazoku-wording`);
- the custom element tags (`<kazoku-view-controls>` and the rest), their attributes, properties, methods, events (with each event's `detail`) and `<slot>` names;
- the CSS custom properties (`--kazoku-*` on the elements, `--kui-*` for the interface tokens), the `::part()` names and the `.kazoku-*` classes that the `print` part adds to a page;
- the address keys (`DEFAULT_KEYS`), the storage keys and the label keys of the English and Japanese tables.

Not public: the markup inside an element's shadow root (only its parts are public), a `data-*` attribute that no guide mentions, a file that `exports` does not list (it cannot be imported), the demo, and the files in `templates/`, which packages copy and which are versioned by their hashes.

To keep the parts looking and behaving exactly as they do now, pin an exact version (`"@johnmorrisdotca/kazoku-ui": "1.0.0"`) rather than a range. Old versions stay on npm and the CDN. The package does not keep old parts inside itself.

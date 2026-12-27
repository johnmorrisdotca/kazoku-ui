---
title: Releases, checks and shared files
section: how-to
order: 40
description: The shared release workflow, the shared AGENTS.md and what the checks cover.
---

## One release workflow for the family

Every package releases through `.github/workflows/reusable-release.yml`. It runs from main (or a version tag). A pushed tag must match the version in `package.json`, and the repo's check script must pass. The workflow creates the `v<version>` tag if it is missing and runs `npm publish --provenance` with trusted publishing, so no token is needed. A version that is already on npm is not published again. The same goes for one that npm is still scanning. A package repo's `release.yml` calls it:

```yaml
jobs:
  release:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/reusable-release.yml@<release-tag>
```

npm accepts a called workflow. The trusted-publisher entry on npmjs.com names the **calling** file (`release.yml`), and both workflows need `id-token: write`. To switch a repo, keep the file name `release.yml`, replace its content with the call and pin it to a released tag. [docs/release-workflow.md](../release-workflow.md) lists the inputs, sources and steps.

## One AGENTS.md for the family

`templates/AGENTS.md` holds instructions for coding agents, for every package repo. The shared rules come above a marker: read spx-stats `docs/package-work.md` first, then the board and ticket prefix, ports, checks, releases and handoffs. The repo's own facts go below the marker. See [docs/agents-template.md](../agents-template.md).

## Checks

`pnpm check` runs Biome lint, strict TypeScript, Vitest with coverage thresholds, the build and the packed-package check.

`pnpm check:wording` warns about words that the [writing style guide](https://github.com/johnmorrisdotca/.github/blob/main/WRITING-STANDARD.md) replaces.

`pnpm test:demo` tests the demo with Playwright in Chromium and WebKit, at phone and desktop widths, with screenshots and axe checks:

| Part | What is tested |
|---|---|
| View controls | They are on the first screen. A toggle during Auto-turn does not stop the turn. No animation frames are requested while the view is hidden or off screen, and otherwise one per page frame, even after the element is moved. A button or link inside the view still works while a drag rotates the view. |
| Zoom | The readout matches the state after every way of zooming. The slider works with keys, mouse and touch, and its marks fit several ranges. The first zoom and the fit scale, zooming about the pointer and about an anchor (`?anchor=pin`), and panning when zoomed in. |
| Layouts | The controls, rows and sizes of each layout. Compact is one row on a phone, and neither rotating nor pressing the speed button adds a row. |
| Options and labels | Arrow Up in both directions (`?key-tilt=wheel`), `?stop-turn`, `?tilt-step=1`, touch, the address, the labels and reduced motion. |
| Strict CSP | The controls have their styles under a strict `style-src`, without a violation (`demo/csp.html`). |
| Theme switch and language picker | In each browser and size. |
| Address state | Back and forward work, and no history entry is added (`demo/address.html`). |
| Save image | Each saved file is read from disk (`demo/save-image.html`). |
| Shared 3D renderer | One WebGL context across fifty focus changes, nothing drawn or requested while nothing changes, no growth in GPU objects or heap, a canvas within budget at 5K, context loss, off-screen views, the byte budget for still images, and three.js loaded only when a view goes live (`demo/renderer.html`). |

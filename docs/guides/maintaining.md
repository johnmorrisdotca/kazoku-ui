---
title: Releases, checks and shared files
section: how-to
order: 40
description: The release workflow, the shared AGENTS.md and what the checks cover.
---

## One release workflow for the family

`.github/workflows/reusable-release.yml` is the release workflow of every package. It runs from main. The tag must match the version in `package.json`, and the repo's check script must pass. It skips a version that is already on npm, creates the `v<version>` tag if it is missing, and runs `npm publish --provenance` with trusted publishing (no token). A package repo's `release.yml` calls it:

```yaml
jobs:
  release:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/reusable-release.yml@v0.7.2
```

npm accepts a called workflow: the trusted-publisher entry on npmjs.com is the **calling** file (`release.yml`), and both workflows need `id-token: write`. To use it in a repo, keep the file name `release.yml`, replace the content with the call, and pin it to a released tag. The inputs, the sources and the steps are in [docs/release-workflow.md](../release-workflow.md).

## One AGENTS.md for the family

`templates/AGENTS.md` is a file of instructions for coding agents, for every package repo. The family rules (read spx-stats `docs/package-work.md` first, the board and ticket prefix, ports, checks, release, hand-off) are above a marker, and the repo's own facts are below it. See [docs/agents-template.md](../agents-template.md).

## Checks

`pnpm check` runs Biome lint, strict TypeScript, Vitest with coverage thresholds, the build and the packed-package check.

`pnpm check:wording` finds words that the [writing style guide](../writing-style.md) replaces. It prints warnings.

`pnpm test:demo` tests the demo in Chromium and WebKit, at phone and desktop widths, with Playwright screenshots and axe checks:

| Part | What is tested |
|---|---|
| View controls | They are on the first screen. A toggle during Auto-turn does not stop the turn. No frame is requested while the view is hidden or off screen, and otherwise one per page frame, also after the element is moved. A button or link inside the view still works while a drag turns the view. |
| Zoom | The readout matches the state after every way of zooming. The slider works with keys, mouse and touch, and its marks fit several ranges. The first zoom and the fit scale, zoom about the pointer and about an anchor (`?anchor=pin`), and pan when zoomed. |
| Layouts | The controls, rows and sizes of each layout. Compact is one row on a phone, and neither turning nor the speed button adds a row. |
| Options and labels | Arrow Up in both directions (`?key-tilt=wheel`), `?stop-turn`, `?tilt-step=1`, touch, the address, the labels and reduced motion. |
| Strict CSP | The controls have their styles under a strict `style-src`, without a violation (`demo/csp.html`). |
| Theme switch and language picker | In each browser and size. |
| Address state | Back and forward work, and no history entry is added (`demo/address.html`). |
| Save image | Each saved file is read from disk (`demo/save-image.html`). |
| Shared 3D renderer | One WebGL context over fifty focus changes, nothing drawn or requested while nothing changes, no growth in GPU objects or heap, the canvas within budget at 5K, context loss, off-screen views, the byte budget of the stills, and three.js loaded only when a view goes live (`demo/renderer.html`). |

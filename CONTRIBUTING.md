# Contributing

Thank you for helping. Ideas and fixes are welcome; write to john@johnmorris.ca or open a pull request.

## The rules

- **No runtime dependencies.** A part is plain TypeScript; a dependency is not added for convenience.
- **One part, one subpath.** Each part of the family's interface lives in `src/<part>/` and is exported as `@johnmorrisdotca/kazoku-ui/<part>`, with the pure code (no DOM at import) apart from the element, and the element apart from the file that registers its tag.
- **A part never draws the page's scene.** It reports what the reader chose; the page applies it.
- **Registering a tag leaves a taken tag alone.** `define` files call `customElements.get` first.
- **Controls are on or right beside the view and visible without scrolling; changing a control never stops or resets the turn; a compact bar on phones; reduced motion respected (no automatic start); light and dark; 44 px touch targets (36 px with a mouse); no browser-default controls.**
- **Labels in English and Japanese**, every key in both (a test holds that); Japanese is read by someone who reads Japanese before it ships.
- **The README is in English and Japanese, in one file** ([the rule](docs/package-standard.md#the-readme)). **Docs pages are single-language:** `docs/` is English, with its Japanese guides in `docs/guides/ja/`. Two pages show both: the one about the translations (`docs/labels.md`) and the UX guidelines (`docs/ux-guidelines.md`), with a short Japanese summary under each rule. The package standard's README rule and `language-picker` row are in both too.
- **No marks.** No brand, league, federation or sponsor mark, and never SPX, SPXN or SPXIS marks.
- **Test what you change.** Unit tests in `test/` use Vitest (the maths, the address, the controller with a clock the test turns by hand). Playwright runs the demo in `e2e/`, including screenshots and axe.
- **Needs Node 22 or later**; the test kit runs TypeScript directly in subprocesses, which needs 22.18 or later.
- **Ports.** This package owns local ports 8075 to 8099 and nothing outside them: the demo on 8075, the tests' on 8076, the picture script's on 8077. Check with `lsof -iTCP:<port> -sTCP:LISTEN` first, and stop a server by its process id, never by name.

## Versions and public API

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

- **Patch**: fixes. A part does what its documentation says again; nothing public is added, removed or renamed.
- **Minor**: new parts, subpaths, elements, attributes, events, properties, exports, labels, CSS custom properties and options, and new behaviour a page switches on. Nothing that exists changes.
- **Major**: removing or renaming anything public, or a breaking change to it: a changed default, argument, type, event detail, label key, custom property or part that asks something of a page.

**Public API is** every export of every subpath in `exports` (listed in `docs/API.md`) and the installed commands; the custom element tags with their attributes, properties, methods, events (and each event's `detail`) and slots; the CSS custom properties (`--kazoku-*`, `--kui-*`), the `::part()` names and the `.kazoku-*` classes of the `print` part; and the address keys, the storage keys and the label keys. **Not public:** the markup inside a shadow root other than its parts, an undocumented `data-*` attribute, a file `exports` does not list, the demo and `templates/`.

- **A public name is permanent until a major version.** Never remove or rename a tag, attribute, event, export, subpath, custom property, part, label key or address key. To rename one, keep the old name working (an alias, with the old name listed in the changelog) and remove it only in a major.
- **A change to a default is a major**, however small: a page that sets nothing gets what the default gives. Add the new behaviour behind an attribute or option instead, and change the default at the next major.
- **A new label key goes in both languages** in the same change, as always, and a key that exists is never renamed.
- **`docs/API.md`** is written by `pnpm docs:api`; a change to an export changes it in the same commit, and a diff of it that removes a line is a major.

## Pull requests

One change per pull request. Say what changed and how you checked it, and add a line to `CHANGELOG.md` under **Unreleased** for a change a user would notice.

## Commands

```sh
pnpm check          # Biome lint, strict TypeScript, coverage, build and packed-package check
pnpm test:coverage  # Vitest with line, branch, function and statement thresholds
pnpm test:package   # pack it as npm does, install it in an empty project, import every entry
pnpm test:demo      # Chromium and WebKit at phone and desk widths, screenshots and axe
pnpm screenshots    # the README's hero picture, into docs/images
pnpm dev            # the demo on http://127.0.0.1:8075/
```

The four coverage thresholds in `vitest.config.mts` only rise. The screenshot baselines use Chromium in the Linux Playwright image named in CI. To update them, run `pnpm test:demo e2e/visual-accessibility.demo.mjs --update-snapshots` in that image with the assigned `TEST_PORT`. Review the changed PNGs along with the demo changes.

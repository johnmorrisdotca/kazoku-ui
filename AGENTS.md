# Agents: start here

`@johnmorrisdotca/kazoku-ui` (家族, kazoku, "family") has the family's shared interface parts in one npm package. Each part has its own subpath
export (`@johnmorrisdotca/kazoku-ui/view-controls` is the first). Read [CONTRIBUTING.md](CONTRIBUTING.md) for the rules and the commands.

- **No dependency on anyone else's packages. MIT.** The one runtime dependency is the family's own Ludishtein, loaded only by a dynamic import. Never put SPX, SPXN or SPXIS marks, or any brand, league or sponsor mark, in this package.
- **A part does not draw the page's scene.** The view controls report state; the page draws.
- **Ports:** this package uses local ports 8075 to 8099 (demo 8075, tests 8076, pictures 8077). Check with `lsof -iTCP:<port> -sTCP:LISTEN` first, stop only your own server by its process id, never `pkill`.
- **Checks before a push:** `pnpm check` runs Biome lint, strict TypeScript, Vitest with coverage thresholds, the build and the packed-package check. Run `pnpm test:coverage` for the coverage report. The four thresholds can be raised but not lowered. Run `pnpm test:demo` for Playwright, including screenshot and axe checks.
- **Do not tag and do not publish.** Tags and npm publishing are done by the coordinating session (the Release workflow, `.github/workflows/reusable-release.yml` called by `release.yml`, publishes by trusted publishing; see docs/release-workflow.md).
- Commits use the repository's configured git identity, Conventional Commits, subject 50 characters or less, files added by name, no AI attribution.
- No GitHub issues, pull requests, discussions or comments from an agent.
- English: follow [docs/writing-style.md](docs/writing-style.md) and run `pnpm check:wording`.
- Japanese: give the English beside it in your report. Someone who reads Japanese checks it before a release.
- A docs page is in one language (`docs/labels.md`, `docs/ux-guidelines.md`, and the README rule, the unselectable-controls rule and one row of `docs/package-standard.md` are the exceptions). The README is in English and Japanese.

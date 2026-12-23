# One AGENTS.md for every package repo

`templates/AGENTS.md` is the agent-instruction file for the family's package repos. Agents (Claude, Cline, others) tripped on every repo having its own steps for the board, ports, checks, release and hand-off; this holds them once.

## How it is built

- Above the line `<!-- repo-specific: ... -->` are the family rules, identical in every repo: read spx-stats `docs/package-work.md` first; the board and ticket rules; one agent per repo in a worktree; ports; commits; the checks, release and hand-off path; how to report.
- Below the line is the repo's own: a **Facts** table (package, repo, board, title prefix and `--area`, port block, checks, release path, hand-off project) and a short "This repo" section for rules true only there. In the Ports row the first port ends in 00, 25, 50 or 75 and the block is 25 ports (100 for an app), from the table in the owner's projects rule file.
- It is public: no private host, address, home path, login or key. `test/template.test.ts` holds the marker, the table's rows and that.

## Adopting it

When a repo is next touched, one agent per repo:

1. Copy `templates/AGENTS.md` over the repo's `AGENTS.md` (or add one). Fill in the Facts table from the one-home table in spx-stats `docs/package-work.md` and the repo's `CONTRIBUTING.md`.
2. Move what the old file said that is only true here (a data licence, a work log, a rule about what a part must never draw) under "This repo". Drop what the family part already says.
3. Later, to take a change to the family rules, replace everything above the marker with the template's and leave the rest.

## New and synced package tooling

Use [the tooling template](../templates/tooling) when starting a repo or bringing its family files up to date. The package's existing test cases, build, run commands and port block determine how its configuration fits together.

1. Use a released kazoku-ui version that exports `./biome.json`. Copy `templates/tooling/biome.template.json` to `biome.json` at the root and add only repo-specific Biome settings there. Merge `templates/tooling/package.json` into the package manifest. Keep the package's TypeScript config strict and run `tsc --noEmit` using the config that includes its tests.
2. Merge `templates/tooling/pnpm-workspace.yaml` with the repo's workspace settings and add the lines from `templates/tooling/gitignore` to `.gitignore`. Add only packages whose install scripts the project needs to `onlyBuiltDependencies`. The template starts with an empty allowlist. Run `pnpm install` and commit `pnpm-lock.yaml`.
3. Copy or merge `templates/tooling/vitest.config.mts`. Keep its coverage include paths broad enough to count untested source files. Run `pnpm test:coverage`, round each of lines, branches, functions and statements down to a whole number, and replace the four initial threshold values. Run the gate again. Thresholds only rise when coverage improves.
4. Copy or merge `templates/tooling/playwright.config.mjs` and `templates/tooling/e2e/quality.demo.mjs` for packages with demos. Point `webServer.command` to the existing local server and set `TEST_PORT` to the repo's test port from its Facts before running Playwright. Keep the existing projects and serve each main demo. Set a readiness selector for each page, run `pnpm test:demo --update-snapshots` with the same Linux Chromium image used in CI, and commit the baseline PNGs beside the spec. Confirm screenshots and axe checks with an ordinary `pnpm test:demo`.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage`, the build and any package check in `pnpm check`. Public repos run `pnpm test:demo` in their existing CI. Private repos with demos also run it in `pnpm check`. Keep other checks that the package already needs.

### Biome: lint only, or lint plus format

`@johnmorrisdotca/kazoku-ui/biome.json` is the preset, and a repo's own `biome.json` extends it (`"extends": ["@johnmorrisdotca/kazoku-ui/biome.json"]`) and adds only what is true of that repo. It sets Biome's recommended rules and a list of further rules at `error`, and it keeps the formatter **off**, with the style a repo would turn on already set: two spaces, 140 columns, double quotes, semicolons, trailing commas everywhere. Two setups use it:

- **Lint only** (the template's default): `biome.json` is the one `extends` line, `"lint": "biome lint"`. Files keep the layout they have, and no format check can fail a pull request.
- **Lint plus format**: the repo's `biome.json` adds `"formatter": { "enabled": true }`, `"lint"` becomes `biome check`, and the commit that turns it on runs `biome format --write` over the repo in a commit of its own, so reviewers can skip it. A repo that would rewrite hundreds of files stays on lint only until someone has time for that commit.

`scripts/check-package.mjs` proves both against the packed package on every `pnpm check`: it lints a file with the template's config, then turns the formatter on in a copy of it and checks that a formatted file passes `biome check` and a badly formatted one fails `biome format`. A repo's own family test that pins a description of the preset (a hashed copy of a style guide, for example) has to be updated from this section when it syncs.

## Which repos would adopt it

Every package repo on the `kazoku-ui` and `modules` boards and the two with their own board. None has been changed yet.

| Has an AGENTS.md today | Has none today |
|---|---|
| kazoku-ui (the template's source; its own file stays), meigen-sports, address-plus, chikyu-earth, uchusen-rockets, fuda-cards, hako-devices | dougu-sports, kyogijo-stadiums, senshu-jerseys, taisen-brackets, hata, chizu, kuni, meet-prompter |

fuda-cards keeps its work-log routine and meigen-sports its data rules under "This repo". hako-devices is a device project, so its Facts differ most. A repo whose `release.yml` still has its own steps says so in the Release row until it moves to the shared workflow ([release-workflow.md](release-workflow.md)).

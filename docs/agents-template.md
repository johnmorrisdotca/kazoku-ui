# One AGENTS.md for every package repo

`templates/AGENTS.md` is the file of instructions for coding agents in the family's package repos. It replaces the separate steps that each repo had for the board, ports, checks, release and hand-off.

## How it is built

- Above the line `<!-- repo-specific: ... -->` are the family rules, identical in every repo: read spx-stats `docs/package-work.md` first; the board and ticket rules; one agent per repo in a worktree; ports; commits; the checks, release and hand-off path; how to report.
- Below the line is the part for one repo: a **Facts** table (package, repo, board, title prefix and `--area`, port block, checks, release path, hand-off project) and a short "This repo" section for rules that apply only there.
- It is public, so it has no private host, address, home path, login or key. `test/template.test.ts` checks this, the marker and the table's rows.

## Adding it to a repo

Do this the next time a repo is changed, with one agent per repo:

1. Copy `templates/AGENTS.md` over the repo's `AGENTS.md` (or add one). Fill in the Facts table from the one-home table in spx-stats `docs/package-work.md` and the repo's `CONTRIBUTING.md`.
2. Move the rules of the old file that apply only to this repo (a data licence, a work log, a rule about what a part must never draw) under "This repo". Delete rules that are already in the family part.
3. When the family rules change, replace everything above the marker with the text of the template, and leave the rest.

## New and synced package tooling

Use [the tooling template](../templates/tooling) when starting a repo or bringing its family files up to date. The package's existing test cases, build, run commands and port block determine how its configuration fits together.

1. Use a released kazoku-ui version that exports `./biome.json`. Copy `templates/tooling/biome.template.json` to `biome.json` at the root and add only repo-specific Biome settings there. Merge `templates/tooling/package.json` into the package manifest. Keep the package's TypeScript config strict and run `tsc --noEmit` using the config that includes its tests.
2. Merge `templates/tooling/pnpm-workspace.yaml` with the repo's workspace settings and add the lines from `templates/tooling/gitignore` to `.gitignore`. Add only packages whose install scripts the project needs to `onlyBuiltDependencies`. The template starts with an empty allowlist. Run `pnpm install` and commit `pnpm-lock.yaml`.
3. Copy or merge `templates/tooling/vitest.config.mts`. Keep its coverage include paths broad enough to count untested source files. Run `pnpm test:coverage`, round each of lines, branches, functions and statements down to a whole number, and replace the four initial threshold values. Run the command again. Thresholds can be raised when coverage improves, but not lowered.
4. Copy or merge `templates/tooling/playwright.config.mjs` and `templates/tooling/e2e/quality.demo.mjs` for packages with demos. Point `webServer.command` to the existing local server and set `TEST_PORT` to the repo's test port from its Facts before running Playwright. Keep the existing projects and serve each main demo. Set a readiness selector for each page, run `pnpm test:demo --update-snapshots` with the same Linux Chromium image used in CI, and commit the baseline PNGs beside the spec. Then run `pnpm test:demo` without the option to check the screenshots and the axe results.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage`, the build and any package check in `pnpm check`. Public repos run `pnpm test:demo` in their existing CI. Private repos with demos also run it in `pnpm check`. Keep other checks that the package already needs.

### Biome: lint only, or lint plus format

`@johnmorrisdotca/kazoku-ui/biome.json` is the preset, and a repo's own `biome.json` extends it (`"extends": ["@johnmorrisdotca/kazoku-ui/biome.json"]`) and adds only the settings for that repo. The preset sets Biome's recommended rules and a list of further rules to `error`. The formatter is **off**, but its style is set, for repos that turn it on: two spaces, 140 columns, double quotes, semicolons, trailing commas everywhere. There are two ways to use the preset:

- **Lint only** (the template's default): `biome.json` has only the `extends` line, and the script is `"lint": "biome lint"`. The layout of files is not checked or changed.
- **Lint plus format**: the repo's `biome.json` adds `"formatter": { "enabled": true }`, `"lint"` becomes `biome check`, and `biome format --write` is run on the whole repo in a separate commit, so that reviewers can skip it. If that would change hundreds of files, use lint only until someone has time for that commit.

`scripts/check-package.mjs` tests both with the packed package on every `pnpm check`: it lints a file with the template's config, then turns the formatter on in a copy of it and checks that a formatted file passes `biome check` and a badly formatted one fails `biome format`. If a repo's test compares a description of the preset with a hash (a copy of a style guide, for example), update that copy from this section.

## Which repos will use it

Every package repo on the `kazoku-ui` and `modules` boards, and the two with their own board. None has been changed yet.

| Has an AGENTS.md | Has none |
|---|---|
| kazoku-ui (the template's source; its own file stays), meigen-sports, address-plus, chikyu-earth, uchusen-rockets, fuda-cards, hako-devices | dougu-sports, kyogijo-stadiums, senshu-jerseys, taisen-brackets, hata, chizu, kuni, meet-prompter |

Under "This repo", fuda-cards has its work-log routine and meigen-sports its data rules. hako-devices is a device project, so its Facts differ most. If a repo's `release.yml` still has its own steps, write that in the Release row until the repo uses the shared workflow ([release-workflow.md](release-workflow.md)).

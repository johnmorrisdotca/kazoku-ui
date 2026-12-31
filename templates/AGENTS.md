# Agents: start here

<!--
Template: kazoku-ui templates/AGENTS.md. When adopting it, copy it to the repo root and fill in Facts. For updates, copy only the text above the marker from this source so package rules stay in sync.
-->

## Read first

- **Family rules.** Before work, fast-forward any spx-stats checkout with `git pull --ff-only` to get current policy. Read its `AGENTS.md` section on who may change what and [`docs/package-work.md`](https://github.com/spxis/spx-stats/blob/main/docs/package-work.md) for board, check, release and hand-off rules.
- **Repo rules.** Before work, read `CONTRIBUTING.md`, the README and Facts for this repo's commands, board, port block, checks, release path and hand-off project.

## Work

- **Board.** To keep work and counts on one board, use the board in Facts with title `<title prefix>: ...` and `--area <title prefix>`. In spx-stats `web/`, list with `pnpm task --board <board> list`, read the full ticket, then use `pnpm task --board <board> claim <id> <who>` with the full ID and the actor as one argument. Claim before work. File and report separate tickets for out-of-scope findings. Leave `done` to the coordinator.
- **Shared look and parts.** When building family pages, use kazoku-ui's header, single Menu, footer and styles so visitors find the same controls. File gaps in shared parts as `kazoku-ui:` tickets on the `kazoku-ui` board and fix them at the source to avoid local copies or workarounds. See kazoku-ui `docs/guides/family-look.md`.
- **Shared UX.** Follow kazoku-ui's [UX guidelines](https://github.com/johnmorrisdotca/.github/blob/main/UX-STANDARD.md) for every family site and demo. A site in more than one language follows its [language rules](https://github.com/johnmorrisdotca/.github/blob/main/SITE-LANGUAGES-STANDARD.md).
- **Worktrees.** Start in a new worktree from `origin/main` with one agent per repo, in the one worktrees folder that spx-stats `docs/package-work.md` names, never beside the repo, so a check can list every worktree. Leave the main checkout and other agents' worktrees alone so parallel work stays isolated.
- **Ports.** Use only the block in Facts. Before binding a port, run `lsof -iTCP:<port> -sTCP:LISTEN`. Stop only your own process by PID. Do not use `pkill`, which can stop another session's server. A block always starts on a multiple of 25; leave a port to avoid unused inside the block without moving its start, and put a new project in its group's block of 100 when there is room.
- **Commits.** Use the configured git identity and Conventional Commits with subjects up to 50 characters for consistent history. Keep AI attribution out and stage named paths only to keep each commit scoped.
- **Generated files.** When output needs changing, edit its source and rerun the generator so the next build keeps the change.
- **Demo and site choices.** Use rows (kind, family, model), tabs, a grid or search so the selection and its options fit on one screen. Do not stack or loop accordions or `<details>`. A single small options fold or a code fold beside its demo is fine.
- **Public work.** Keep private hosts, addresses, home paths, logins, tokens and keys out of files, commits and tickets because they can spread. Keep ticket work on its board and leave GitHub issues, pull requests, discussions and comments untouched.
- **Permission.** Use free operations only so spending stays with the owner. Get owner approval for a new package name, first publish, major version, deprecation or licence change because these affect users or publishing rights.
- **Cost.** Run agents at normal speed and at High effort or lower: no fast mode, no Extra High, Max or Ultra. Keep each run short, because every call sends the whole conversation again. Let scripts fetch, crop, draw and test, and give the agent only the question and what it must look at.
- **Marks.** Keep SPX, SPXN and SPXIS marks out of MIT packages so the licence cannot be mistaken for permission to use the marks.
- **Languages.** Write user-facing text in English and Japanese. In reports and hand-offs put the English beside any Japanese. Use one language per docs page; the README has both. For the English, follow kazoku-ui's [writing style guide](https://github.com/johnmorrisdotca/.github/blob/main/WRITING-STANDARD.md).
- **README.** Put English and Japanese in one file for every public package. Follow [the README rule in the package standard](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md#the-readme).

## Checks, release, hand-off

- **Tooling.** When creating or syncing a family repo, apply `templates/tooling/` from kazoku-ui. Use Biome for lint, `pnpm test:coverage` for Vitest and its four coverage thresholds, and `pnpm test:demo` for Playwright screenshots and axe checks. Coverage thresholds can be raised but not lowered. Keep the release-age and build-script settings in pnpm. See kazoku-ui `docs/agents-template.md` for the files and commands.
- **Package standard.** Before release, require the Pages demo, embed page, docs site in English and Japanese, family files and tested usage examples so people can try and use the package. Copy kazoku-ui's `templates/check-standard.mjs` unchanged to `scripts/` so `pnpm check` catches missing items. See [the package standard](https://github.com/johnmorrisdotca/.github/blob/main/PACKAGE-STANDARD.md).
- **WebGL.** For live WebGL, use `SOFTWARE_GL_ARGS` from `@johnmorrisdotca/kazoku-ui/testing` in every Chromium project in `playwright.config` so that drawing does not use the GPU. Run `e2e/freeze.demo.*` via `pnpm test:freeze` in CI and pass `freeze-command: pnpm test:freeze` in `release.yml` to catch excess drawing or leaks. Allow at most one pending frame, no drawing while nothing changes or the view is off screen, no growth in live contexts or GPU objects, and at most 6 million canvas pixels and 4096 per side.
- **Browser runs.** To avoid test contention, run one native browser job at a time and close it when finished. Jobs in `kazoku-ci-image` may run up to the machine's image slots (kazoku-ui `docs/guides/browser-lock.md`).
- **Push gate.** Run `git fetch` and rebase before pushing. To keep main green, pass all Facts checks and the full release gate locally (`pnpm check`, browser tests, `pnpm test:usage` and `pnpm test:freeze` for live WebGL), push fast-forward to `main` and confirm CI with `gh run watch`.
- **Main stays green.** Fix or revert a break you caused on `main` within an hour and report it with `coord.py log --kind note` so it won't hide other failures. File flaky tests at once and fix them before rerunning. For shared files, require green branch CI in each repo before landing in any. machine1 checks each `main` daily and lists failures with their owners.
- **Accuracy reading.** If the pages state facts, measurements or methods, someone who did not write them reads all of them before each release, and whenever a result or a method changes. Use the list in kazoku-ui's [writing style guide](https://github.com/johnmorrisdotca/.github/blob/main/WRITING-STANDARD.md#facts-measurements-and-methods). Write the date and the findings in the release's ticket.
- **Release.** Bump `package.json`, move the CHANGELOG's Unreleased block under the version, push and wait for CI on that commit. Do not tag and do not publish. To avoid duplicates, the coordinator starts Release from `main` in Actions. Call kazoku-ui's `reusable-release.yml` from the repo's `release.yml`, the file named on npm for trusted publishing (kazoku-ui `docs/release-workflow.md`).
- **Release workflow.** It validates `v<version>` against `package.json`, creates a missing tag and publishes only versions absent from npm. With `require-ci-workflow`, green CI on the same commit counts on any branch and skips repeat checks and the freeze. Failed or timed-out CI without a green run blocks release. With no CI gate or conclusive result, the workflow runs the check and any freeze itself.
- **Hand-off.** To pass finished work to the coordinator, write `<ticket-id>.json` with the full ID and run `python3 -I scripts/handoff/handoff.py` from spx-stats with `check <file>` then `write <file>`, each with `SPX_HANDOFF_PROJECT=<hand-off project>` on the same line. Read replies at the start and before finishing, then release the hold with `pnpm task --board <board> release <id> --by <who>` (actor as one argument).
- **Report.** So the coordinator can act, keep the report under 12 lines. Start with `<your name>, ticket <id> (<title>)` and identify subagents as `subagent of <name>`. Include changes, commit SHAs, CI, decisions and new tickets. End with `HAND-OFF WRITTEN: <path>`. Report any stop at once.

<!-- repo-specific: everything below this line belongs to this repo. A template update never touches it. -->

## Facts

| | |
|---|---|
| Package | `<@scope/name>` |
| Repo | `johnmorrisdotca/<repo>` |
| Board | `<board key>` (`kazoku-ui`, `modules`, or the repo's own; see the one-home table in spx-stats `docs/package-work.md`) |
| Title prefix and `--area` | `<full npm or repo name>` |
| Ports | `<first>` to `<last>`: `<first>` the demo, then the tests, then the picture script; `<first>` ends in 00, 25, 50 or 75 and the block is 25 ports (100 for an app) |
| Checks before a push | `<for example: pnpm check, pnpm test:readme, pnpm test:demo>` |
| Release | `release.yml` → `reusable-release.yml` (or: this repo's own `release.yml`, not moved over yet); trusted publisher entry: `release.yml` |
| Hand-off project | `<repo>` |

## This repo

<What the package is, in one line, and the rules for this repo only: data licences, what a part must never draw, common mistakes.>

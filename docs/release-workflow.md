# One release workflow for every package

`.github/workflows/reusable-release.yml` is the whole release, written once. A package repo's own `release.yml` is a few lines that call it.

## Does npm trusted publishing accept a called workflow?

Yes, with one rule: **the trusted-publisher entry on npmjs.com names the calling workflow's file** (the repo's own `release.yml`), not the reusable one.

From npm's trusted-publishing documentation, https://docs.npmjs.com/trusted-publishers (Troubleshooting), read 2026-11-02:

- Workflows that use `workflow_call` to invoke another workflow that runs `npm publish` are a named case: "validation checks the calling workflow's name instead of the workflow that actually contains the publish command".
- "The `id-token: write` permission must also be given to both parent and child workflows."
- The entry takes the workflow filename only, with its `.yml` extension, as a file in `.github/workflows/` of the repository, case-sensitive: "Enter only the filename, not the full path".
- It needs npm CLI 11.5.1 or later and Node 22.14.0 or later. Provenance is generated automatically; the `--provenance` flag is harmless.

The page does not say in one sentence which name the entry must carry; that follows from the first quote (the caller's name is the one checked). It is also proved: kazoku-ui 0.7.2 was released on 2026-11-02 by running `release.yml` (which only calls `reusable-release.yml`) from `main` at c107297. It published to npm by trusted publishing with provenance and tagged `v0.7.2`, with the publisher entry naming `release.yml`. If npm ever refuses a called workflow, the error names the workflow it saw; fix the entry, no code change. The coordinating session runs releases; a package's agent never does.

So for each repo: package settings on npmjs.com → Trusted Publisher → GitHub Actions → repository `johnmorrisdotca/<repo>`, workflow filename `release.yml`. kazoku-ui's entry already says `release.yml`, so switching it to the call changes nothing on npmjs.com.

## What it does

Run by hand from main (Actions → Release → Run workflow), or by pushing a `v<version>` tag:

1. Refuses to run from any branch but `main` (or a version tag).
2. Checks that a pushed tag equals `v` plus `package.json`'s version, and that an existing `v<version>` tag is on this commit.
3. Asks npm whether `name@version` is already published. If it is, it skips the install, the check and the publish.
4. With `require-ci-workflow`, looks up that workflow's runs for this exact commit, on any branch. A successful run skips the check and the freeze. The release still builds, because the published files are not in git and the publish step ignores scripts. A failed (or timed out) run with no green one refuses, as before: no package publishes a red commit. When no run has finished, one was cancelled, or the runs cannot be read, the check and the freeze still run. With the input empty, they always run.
5. Tags `v<version>` if the tag is missing (this also repairs a version that is on npm but untagged).
6. `npm publish --access public --provenance --ignore-scripts` by trusted publishing: no token, no secret.
7. With `github-release: true`, makes a GitHub release with the packed tarball (notes from the repo's `scripts/release-notes.mjs` when it has one, else generated).

The job ends at 120 minutes. GitHub's own limit is 360. 120 is twice the slowest release job seen (38 minutes for the whole job on 2026-11-12, an upper bound on its freeze) plus the 35-minute install worst case, rounded up, so the check, the install, the freeze and the publish fit, and a hang still ends.

A rerun of a half-done release is safe: each step looks at what is already there.

## Calling it

```yaml
name: Release
on:
  push:
    tags: ["v*"]
  workflow_dispatch:
permissions:
  contents: write   # to tag
  id-token: write   # trusted publishing; the called workflow needs it too
jobs:
  release:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/reusable-release.yml@v0.7.2
    with:
      check-command: pnpm check   # the default
```

| Input | Default | |
|---|---|---|
| `node-version` | `24` | 22.14 or later. |
| `install-command` | `pnpm install --frozen-lockfile` | |
| `check-command` | `pnpm check` | Must pass before anything is published. |
| `freeze-command` | empty | A package with live 3D sets its freeze test here (`pnpm test:freeze`). Chromium is installed first by `.github/actions/playwright` at tag `v0.41.0` (two tries, each cut off, and a failure that says it is the download or the package mirror). The test then runs before anything is published. Every package with WebGL sets it. |
| `require-ci-workflow` | empty | The file name of the repo's CI workflow (`ci.yml`). When a successful run of it exists for this exact commit (any branch; a green rerun beats an earlier red one), the check and the freeze are skipped. The release still builds what the tarball ships. A failed (or timed out) run with no green one refuses, as before: no package publishes a red commit. When no run has finished, one was cancelled, or the runs cannot be read, the check and the freeze run. Empty always runs them. It reads the runs through the REST API; that needs no permission on a public repository, and a private one's `release.yml` also grants `actions: read`. |
| `github-release` | `false` | Also make a GitHub release with the tarball. |

It expects pnpm with a `packageManager` field in `package.json` (the `pnpm/action-setup` step reads it). A repo on npm needs a variant; ask before copying.

Pin `@` to a released tag of kazoku-ui (a tag exists only after the release run), not `@main`, so a change here reaches a repo only when that repo moves its pin. Inside kazoku-ui itself `release.yml` uses `./.github/workflows/reusable-release.yml`.

## Moving a repo over

Only when the repo is being touched anyway, one agent per repo:

1. Replace the repo's `release.yml` with the call above. Keep the file name `release.yml`, so its npmjs.com entry stays valid.
2. A repo with no trusted publisher yet (fuda-cards) needs the entry added first on npmjs.com: workflow filename `release.yml`.
3. Delete the steps the repo's old file had; the check script (`pnpm check`) must itself build and test what is published.
4. CI and Pages are not shared yet.

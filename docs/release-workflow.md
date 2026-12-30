# One release workflow for every package

`.github/workflows/reusable-release.yml` is the shared release workflow. A package repo's own `release.yml` is a few lines that call it.

## Does npm trusted publishing accept a called workflow?

Yes, with one rule: **the trusted-publisher entry on npmjs.com names the calling workflow's file** (the repo's own `release.yml`), not the reusable one.

From npm's trusted-publishing documentation, https://docs.npmjs.com/trusted-publishers (Troubleshooting), read 2026-11-02:

- Workflows that use `workflow_call` to invoke another workflow that runs `npm publish` are covered: "validation checks the calling workflow's name instead of the workflow that actually contains the publish command".
- "The `id-token: write` permission must also be given to both parent and child workflows."
- The entry takes the workflow filename only, with its `.yml` extension, as a file in `.github/workflows/` of the repository, case-sensitive: "Enter only the filename, not the full path".
- It needs npm CLI 11.5.1 or later and Node 22.14.0 or later. Provenance is generated automatically; the `--provenance` flag is harmless.

The page does not say in one sentence which name the entry must carry; that follows from the first quote (the caller's name is the one checked). A release confirmed it: kazoku-ui 0.7.2 was released on 2026-11-02 by running `release.yml` (which only calls `reusable-release.yml`) from `main` at c107297. It published to npm by trusted publishing with provenance and tagged `v0.7.2`, with the publisher entry naming `release.yml`. If npm ever rejects a called workflow, the error names the workflow it saw; fix the entry, no code change. The coordinating session runs releases; a package's agent never does.

So for each repo: package settings on npmjs.com → Trusted Publisher → GitHub Actions → repository `johnmorrisdotca/<repo>`, workflow filename `release.yml`. kazoku-ui's entry already says `release.yml`, so switching it to the call changes nothing on npmjs.com.

## What it does

Run by hand from main (Actions → Release → Run workflow), or by pushing a `v<version>` tag:

1. Stops if it runs from any branch but `main` (or a version tag).
2. Checks that a pushed tag equals `v` plus `package.json`'s version, and that an existing `v<version>` tag is on this commit.
3. Asks npm whether `name@version` is already published. If it is, it skips the install, the check and the publish.
4. With `require-ci-workflow`, looks up that workflow's runs for this exact commit, on any branch. A successful run skips the check and the freeze. The release still builds, because the published files are not in git and the publish step ignores scripts. A failed (or timed out) run with no successful one stops the release: no package publishes a commit that failed its checks. When no run has finished, one was cancelled, or the runs cannot be read, the check and the freeze still run. With the input empty, they always run.
5. The build job packs the checked files with scripts disabled and uploads the tarball as an artifact. If requested, it prepares notes with the repo's `scripts/release-notes.mjs`, or `scripts/release-notes.ts` when there is no `.mjs` (Node 24 runs it directly). The build job has read access to the code and CI runs.
6. The publish job downloads the artifact by ID and verifies the tarball's SHA-256. It tags `v<version>` if the tag is missing, including when npm already has the version.
7. The publish job runs `npm publish <tarball> --access public --provenance --ignore-scripts` by trusted publishing. It uses the npm CLI bundled with Node 24.24.0 (npm 11.21.3) and holds the release's OIDC permission. With `github-release: true`, it attaches the same tarball to a GitHub release and uses the prepared notes or GitHub's generated notes. [Node.js release](https://nodejs.org/en/blog/release/v24.24.0)

The workflow runs one release at a time per repository. The build job has a 120-minute limit. That covers twice the slowest release job seen (38 minutes for the whole job on 2026-11-12, so its freeze test took less than that) plus the 35-minute install worst case, rounded up. The publish job has a separate 15-minute limit.

A rerun keeps a tag already on this commit. Rerun the full workflow to check npm again and skip a version it already has.

## Calling it

```yaml
name: Release
on:
  push:
    tags: ["v*"]
  workflow_dispatch:
permissions:
  actions: read     # to look up CI runs
  contents: write   # to tag
  id-token: write   # trusted publishing; the called workflow needs it too
jobs:
  release:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/reusable-release.yml@<release-tag>
    with:
      check-command: pnpm check   # the default
```

| Input | Default | |
|---|---|---|
| `node-version` | `24` | Node version for the build job. The publish job pins its own version. |
| `install-command` | `pnpm install --frozen-lockfile` | |
| `check-command` | `pnpm check` | Must pass before anything is published. |
| `freeze-command` | empty | A package with live 3D sets its freeze test here (`pnpm test:freeze`). Chromium is installed first by `.github/actions/playwright` at tag `v0.41.0` (two tries, each with a time limit, and an error message that names the download or the package mirror). The test then runs before anything is published. Every package with WebGL sets it. |
| `require-ci-workflow` | empty | The file name of the repo's CI workflow (`ci.yml`). A successful run for this exact commit on any branch skips the check and the freeze. The release still builds what the tarball ships. A successful rerun replaces an earlier failure or timeout. A failure or timeout without a successful run stops the release. When no run has finished, one was cancelled, or the runs cannot be read, the check and the freeze still run. Empty always runs them. The build job uses the caller's `actions: read` permission for its REST API lookup. |
| `github-release` | `false` | Also make a GitHub release with the tarball. |

It expects pnpm with a `packageManager` field in `package.json` (the `pnpm/action-setup` step reads it). A repo on npm needs a variant; ask before copying.

Pin `@` to a released tag of kazoku-ui (a tag exists only after the release run), not `@main`, so a change here reaches a repo only when that repo moves its pin. Inside kazoku-ui itself `release.yml` uses `./.github/workflows/reusable-release.yml`.

## Moving a repo to the shared workflow

Only when the repo is being touched anyway, one agent per repo:

1. Replace the repo's `release.yml` with the call above. Keep the file name `release.yml`, so its npmjs.com entry stays valid.
2. A repo with no trusted publisher yet (fuda-cards) needs the entry added first on npmjs.com: workflow filename `release.yml`.
3. Delete the steps the repo's old file had; the check script (`pnpm check`) must itself build and test what is published.
4. CI and Pages are not shared yet, except for the question below.

## Testing each version once

A pull request's run and the run on `main` after the merge usually test the same files. `.github/workflows/tested.yml` lets a repo skip the second run. Its `ci.yml` calls the workflow first, and every heavy job waits for the answer:

```yaml
concurrency:
  group: ci-${{ github.event.pull_request.number || github.run_id }}
  cancel-in-progress: true   # a newer push to a pull request ends the older run
jobs:
  tested:
    uses: johnmorrisdotca/kazoku-ui/.github/workflows/tested.yml@<commit or release-tag>
    permissions: { actions: read, contents: read }
  check:
    needs: tested
    if: needs.tested.outputs.same != 'yes'
```

The answer is `yes` only when the merge on `main` has exactly the files of the pull request's last commit, and that commit's run succeeded. If `main` had moved on, the files differ and every check runs. The checks also run when GitHub does not answer. The run on `main` still ends green, so a release with `require-ci-workflow: ci.yml` finds it and only builds and publishes.

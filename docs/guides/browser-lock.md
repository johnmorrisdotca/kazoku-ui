---
title: The browser lock
section: how-to
order: 19
description: A lock and a first-come, first-served queue so that only one headless browser runs at a time on a machine, used from a Playwright config or any script that launches Chromium. Image slots let several runs in CI's Playwright image, with limited CPUs and memory, run at the same time.
---

# The browser lock

When two headless browsers render WebGL in software on one machine at the same time, heavy tests time out, and the timeouts look like real failures. `@johnmorrisdotca/kazoku-ui/testing` has a lock that makes a second run wait for the first, and a queue that serves waiting runs in order of arrival.

Runs in CI's Playwright image are the exception. Each is a container with limited CPUs and memory, so they cannot slow down each other or a native run, and a machine can run several at once. See [Runs in CI's own image](#runs-in-cis-own-image).

## Playwright

Add one line to `playwright.config`:

```js no-check
import { defineConfig } from "@playwright/test";

export default defineConfig({
  globalSetup: "@johnmorrisdotca/kazoku-ui/testing/global-setup",
  // ...the projects, with launchOptions: { args: [...SOFTWARE_GL_ARGS] }
});
```

The runner takes the lock before the first test and releases it when the run ends. Its workers inherit the lock, so they do not wait for it.

## A script that launches Chromium

```js no-check
import { chromium } from "@playwright/test";
import { SOFTWARE_GL_ARGS, withBrowserLock } from "@johnmorrisdotca/kazoku-ui/testing";

await withBrowserLock(async () => {
  const browser = await chromium.launch({ args: [...SOFTWARE_GL_ARGS] });
  try {
    // ...use the browser
  } finally {
    await browser.close();
  }
});
```

`withBrowserLock(fn)` takes the lock, runs `fn` and releases the lock, even if `fn` throws. To acquire and release it in different places, use `const lock = await acquireBrowserLock()` and `lock.release()`. Both functions accept `{ pollMs, reportMs, maxAgeMs, log }` (`reportMs` defaults to one minute).

## Runs in CI's own image

```sh
npx kazoku-ci-image -- test e2e/renderer.demo.mjs --project=chromium-desk
npx kazoku-ci-image --cpus 4 --memory 12g -- test --project=webkit-desk --shard=1/2
```

`kazoku-ci-image [--cpus 3] [--memory 8g] [--out dir] [--setup "cmd"] [--node 24] [--dry-run] -- <playwright arguments>` (also `kazoku-browser-queue ci-image ...`) runs Playwright in the same environment as CI:

1. It reads the `@playwright/test` version from the lockfile and uses `mcr.microsoft.com/playwright:v<version>-noble`, which is pulled once.
2. It takes an image slot (see below), waiting if all are in use.
3. It starts a container with `--ipc=host`, `--cpus` and `--memory` (swap included, so the limit is enforced), `CI=true`, and a named volume, `kazoku-ci-cache`, that keeps the package store between runs.
4. It copies the repo in as a tar stream of the files that git tracks or does not ignore. The archive is completed before it is sent, so a failed tar stops the run instead of copying half a repo. The Mac's `node_modules`, `dist` and `.env*` files are never copied and nothing is bind-mounted, so Linux installs its own dependencies.
5. In the container, it installs the pnpm version named in `packageManager`, runs `pnpm install --frozen-lockfile`, builds (`pnpm build`, then `pnpm site` if there is a `site` script; a `site` script that builds first is not built twice) and runs `pnpm exec playwright` with your arguments. `--setup "cmd"` replaces the build. `--node 24` installs that Node version, as CI's `setup-node` does, if the image has a different one.
6. It copies `test-results` and `playwright-report` to a folder for this run, `test-results/ci-image/<time>-<pid>` (the ten newest are kept; `--out dir` sets another), so parallel runs never overwrite each other's results. It returns Playwright's exit code and removes the container, including after Ctrl-C or a kill signal. A container left by a run that was killed outright is removed by the next run.

You can omit Playwright's first word (`-- e2e/a.demo.mjs` means `test e2e/a.demo.mjs`). `--workers` defaults to half the container's CPUs. If Docker is not running, the command says so, exits with code 3 and takes no slot. `--dry-run` prints the image, the container options and the script, without running anything.

**When to use it:**

- **For failures that happen only in CI.** CI's demo job runs in this image, while a native run has different fonts, browser builds and graphics driver.
- **For fonts, text width and layout** that depend on system fonts.
- **For WebKit.** Native WebKit has no software GL switch, so native runs skip the WebGL pages. In the image, as in CI, they run.
- **For software GL tests** (the renderer, the scene, the body label), which CI renders the same way.
- **For heavy runs side by side.** On a Mac Studio, two heavy specs (renderer and scene) took 27 s run together and 52 s one after the other, about 25 s each including install and build.

For quick work on one spec, a native run (`pnpm test:demo`) still starts faster.

## Slots

A machine has native slots and image slots, configured in `~/.config/kazoku-ui/browser-slots.json` (or the file named by `KAZOKU_BROWSER_SLOTS_FILE`):

```json
{ "native": 1, "image": 4 }
```

- **`native`** is the number of native runs that can use a browser at once. The minimum is 1, and 1 is the right value, because timing tests interfere with each other. A native run (`globalSetup`, `withBrowserLock`) takes one slot.
- **`image`** is the number of CI image runs that can run at once. Base it on the machine: Docker Desktop's CPUs divided by `--cpus` (16 CPUs at 3 each gives 5; 4 leaves room for the native run). A Mac Studio with 20 cores and 16 CPUs for Docker uses 4, a laptop 2, and a machine with little to spare 0 or 1.
- **With no file, or `image` set to 0** (the default), the machine has one native slot and no image slots. Nothing else changes, and `kazoku-ci-image` stops with a message that says where to configure slots. A machine changes only when someone writes the file.

Native and image runs do not wait for each other: a native run holds its slot while up to `image` containers run beside it. Each kind has its own first-come, first-served queue, and a waiting run prints a line such as `waiting for an image slot: 1st in line, 4 of 4 slots held, the longest by ...` once a minute. A slot is freed when its holder's process is gone. From code, `acquireBrowserLock({ kind: "image" })` takes an image slot (and throws if the machine has none), `browserSlots()` reads the file and `slotsFile()` returns its path. `runCiImage(options)` is the command as a function, `ciImagePlan(options)` returns the image, steps and script without starting Docker, and `playwrightVersion(lockfileText)` reads the version from a lockfile.

## How it works

- **The lock file** is `browser.lock` (the first native slot; image slots are `browser.image-1.lock` and so on) in a `kazoku-ui` folder in the user's cache directory: `~/Library/Caches` on a Mac, otherwise `$XDG_CACHE_HOME` or `~/.cache`. It contains the holder's pid, package name, folder, command, npm script and start time as JSON. `KAZOKU_BROWSER_LOCK_DIR` moves the lock, queue and priority files to another folder; the lock's own tests use it so that they never touch the real ones.
- **Atomic.** The file is written in full and then hard-linked into place, so exactly one of two runs that arrive together gets it, and no one reads a half-written file.
- **The queue.** A run that finds the lock taken does not compete for it by polling. It writes a ticket (pid, package, folder, command, time) to the `queue` folder beside the lock (`queue-image` for CI image runs), and only the oldest live ticket can take the lock when it is free, so polling faster does not help. The ticket is removed when the run takes the lock or exits.
- **Waiting.** Once a minute, a waiting run prints its position: `waiting for the browser: 2nd in line, holder hoshi-stars test:demo for 12 min`.
- **Dead runs are cleaned up.** The next run that looks removes a ticket whose process is gone or that has not been touched for two minutes (a waiting run touches its ticket every ten seconds). A lock whose process is gone, or that is more than three hours old, is taken over. No process is ever killed.
- **The lock is released** on a normal exit, on an error and on SIGINT, SIGTERM and SIGHUP.
- **One process tree shares it.** The holder puts a token in `KAZOKU_BROWSER_LOCK`. A child that inherits it (a Playwright worker, or a script started by a script) gets in at once and never releases the lock.
- **CI.** When the `CI` variable is set, the lock does nothing, because a CI job has its own machine and runs once.
- **Older versions** work alongside. A package with the earlier lock code (without a queue) takes the lock whenever it is free, so it can jump the queue, but it never breaks the lock or the tickets. It joins the queue once it upgrades. Versions from before image slots read only the `queue` folder, which holds native runs' tickets, and know nothing about image slots. CI image runs keep their tickets in `queue-image`, so they never block an old version and it never waits for them.

## Check the status

```sh
npx kazoku-browser-queue status
```

It shows each slot and its holder (package, npm script, pid, minutes), the image slots and how many are in use, the waiting runs in the order they will be served (for the browser and for image slots), the priority if one is set, the machine's load (1, 5 and 15 minute averages and number of cores), and a `WARNING:` line if a holder has had the lock for more than 45 minutes. It changes nothing, so you can run it at any time. In this repository, use `node src/testing/cli.ts status`.

## Move a waiting run to the front

```sh
npx kazoku-browser-queue first ~/Projects/hoshi-stars   # the oldest waiter from that folder (or inside it) goes next
npx kazoku-browser-queue first --clear                  # take the priority away
npx kazoku-browser-queue first ~/Projects/hoshi-stars --image   # the same, in the line for an image slot
```

This writes the folder to a `priority` file beside the lock (`priority-image` with `--image`, because each kind has its own queue and priority). `setBrowserPriority(folder)` and `setBrowserPriority(null)` do the same from code, and `orderBrowserQueue(tickets, priority)` is the pure function that puts tickets in serving order. The run holding the lock is not stopped; the chosen run goes next. The priority ends when that run takes the lock, so set it again for another. A priority that names a folder with no waiting run does nothing.

## Status from code

`browserQueueStatus()` returns the same information as an object: `{ file, holder, stale, heldMinutes, slots, configured, queue, priority, imagePriority, warnings }`. `file`, `holder`, `stale` and `heldMinutes` describe the first native slot, and `slots` covers every slot. `browserSlotStatuses()` returns only the slots. `browserLockStatus()` returns `{ file, holder, stale }`, and `clearBrowserLock({ force })` removes a stale lock in any slot, or any lock with `force: true`. Both are also commands:

```sh
npx kazoku-browser-lock status          # free, or who holds it and who waits; exit 1 while a live run holds a native slot; a run in the CI image does not count
npx kazoku-browser-lock clear           # remove a stale lock; refuses while the holder is running
npx kazoku-browser-lock clear --force   # remove it anyway
```

`kazoku-browser-queue` and `kazoku-browser-lock` are the same command.

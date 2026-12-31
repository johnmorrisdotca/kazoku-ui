#!/usr/bin/env node
// Takes a released version of kazoku-ui to every package of the family, so that the table of packages is up to date in every
// README, header and footer. It needs git, gh (logged in), pnpm and Node 22, and nothing else: it can be run as a single file.
//
//   node scripts/update-family.mjs                    try it: shows what would change, sends nothing
//   node scripts/update-family.mjs --go               do it: branch, pull request, wait for the checks, merge when they pass
//   node scripts/update-family.mjs --go kotoba kuni   only these packages
//
//   --version 2.9.0     another version than the newest on npm
//   --folder <path>     where the copies of the repositories are kept (default: family-update in the home folder)
//   --no-merge          open the pull requests and stop there
//   --minutes 180       how long to wait for the checks
//
// The list of packages is FAMILY in the released kazoku-ui. The run stops when something published on npm is not in it.
// It works only in its own folder. Run the same command again to go on where it stopped: a package that is up to date is
// skipped, and an open pull request is used again. It does not publish to npm.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import process from "node:process";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const NAME = "@johnmorrisdotca/kazoku-ui";
const SCOPE = "@johnmorrisdotca/";
const REGISTRY = "https://registry.npmjs.org/";
// Old names of renamed packages. They stay on npm, marked as deprecated.
const RENAMED = ["ludishtein-match"];
const AUTHOR = { name: "John Morris", email: "598373+johnmorrisdotca@users.noreply.github.com" };
const POLL_SECONDS = 60;
// A repository whose pull requests start no checks is reported after this time, not merged.
const NO_CHECKS_MINUTES = 5;

const numbers = (version) => version.replace(/^[^\d]*/, "").split(/[.-]/).slice(0, 3).map(Number);
/** Below zero when version `a` is older than `b`. */
export function compareVersions(a, b) {
  const [x, y] = [numbers(a), numbers(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

/** The text of a package.json with kazoku-ui at `^version`. A newer range, or one that is not a plain version, stays. */
export function withVersion(text, version) {
  return text.replace(/("@johnmorrisdotca\/kazoku-ui"\s*:\s*")([\^~]?\d+\.\d+\.\d+)(")/g, (all, before, range, after) =>
    compareVersions(range, version) < 0 ? `${before}^${version}${after}` : all);
}

/** The README with an empty family block where it has none: under "The family", or in a new section before the licence. */
export function withMarkers(readme, start, end) {
  if (readme.includes("<!-- family:start")) return readme;
  const block = `${start}\n${end}\n`;
  const lines = readme.trimEnd().split("\n");
  let fenced = false;
  const headings = lines.flatMap((line, index) => {
    if (/^(```|~~~)/.test(line)) fenced = !fenced;
    return !fenced && /^#{1,3} /.test(line) ? [{ line, index }] : [];
  });
  const at = (index, text) => `${[...lines.slice(0, index), text, ...lines.slice(index)].join("\n").trimEnd()}\n`;
  const own = headings.findIndex(({ line }) => /^#{2,3} The family\b/.test(line));
  if (own >= 0) return at(headings[own + 1]?.index ?? lines.length, headings[own + 1] ? block : `\n${block}`);
  const licence = headings.findLast(({ line }) => /^## Licen[cs]e/.test(line));
  return at(licence?.index ?? lines.length, `${licence ? "" : "\n"}## The family\n\n${block}`);
}

/** The pins that a test of the family list may have: the template's version and the number of packages. */
export function withPins(text, template, count) {
  return text
    .replace(/(FAMILY_TEMPLATE_VERSION\s*,\s*["'])[^"']+(["'])/g, `$1${template}$2`)
    .replace(/(\bFAMILY\.length\s*,\s*)\d+/g, `$1${count}`);
}

/** What the workflow runs of one commit say: "none", "running", "passed", or the names of the runs that did not pass. */
export function verdict(runs) {
  if (runs.length === 0) return "none";
  const bad = runs.filter((run) => run.status === "completed" && !["success", "skipped", "neutral"].includes(run.conclusion));
  if (bad.length > 0) return `checks failed: ${bad.map((run) => run.workflowName).join(", ")}`;
  return runs.every((run) => run.status === "completed") ? "passed" : "running";
}

function run(command, args, cwd) {
  try {
    return execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GH_PROMPT_DISABLED: "1" } }).trimEnd();
  } catch (error) {
    const said = `${error.stderr ?? ""}\n${error.stdout ?? ""}`.trim().split("\n").filter(Boolean).slice(-3).join(" ");
    throw new Error(`${command} ${args.find((arg) => /^[a-z]/.test(arg)) ?? ""}: ${said || error.message}`);
  }
}
// GitHub's own login for git, taken from gh, whatever git is set up with.
const LOGIN = ["-c", "credential.https://github.com.helper=", "-c", "credential.https://github.com.helper=!gh auth git-credential"];
const gh = (args) => JSON.parse(run("gh", args) || "null");

async function json(address) {
  const reply = await fetch(address);
  if (!reply.ok) throw new Error(`npm answered ${reply.status} for ${address}`);
  return reply.json();
}

/** Download the released kazoku-ui and return its folder. */
async function released(version, folder) {
  const about = await json(`${REGISTRY}${NAME.replace("/", "%2f")}`);
  const wanted = version ?? about["dist-tags"].latest;
  const entry = about.versions[wanted];
  if (!entry) throw new Error(`${NAME} ${wanted} is not on npm yet. Release it first.`);
  const target = join(folder, `kazoku-ui-${wanted}`);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  const file = join(target, "package.tgz");
  writeFileSync(file, Buffer.from(await (await fetch(entry.dist.tarball)).arrayBuffer()));
  run("tar", ["-xzf", file, "-C", target]);
  return { version: wanted, dist: join(target, "package/dist") };
}

/** Everything under the scope on npm, compared with the family list. */
async function compareWithNpm(template) {
  const found = await json(`${REGISTRY}-/v1/search?text=${encodeURIComponent(SCOPE.slice(0, -1))}&size=250`);
  const names = found.objects.map((one) => one.package.name).filter((name) => name.startsWith(SCOPE));
  const missing = template.familyMissing(names).filter((id) => !RENAMED.includes(id));
  if (missing.length > 0) {
    throw new Error(`published on npm but not in the family list: ${missing.join(", ")}.\nAdd each to FAMILY in kazoku-ui (src/family-template/index.mjs), release kazoku-ui, then run this again.`);
  }
  const late = (template.FAMILY_NOT_ON_NPM ?? []).filter((id) => names.includes(SCOPE + id));
  if (late.length > 0) console.log(`note: the table still says "not on npm yet" for ${late.join(", ")}. Take them out of FAMILY_NOT_ON_NPM in kazoku-ui.`);
  console.log(`All ${names.length} packages on npm are accounted for; the list has ${template.FAMILY.length}.`);
}

/** Bring one repository's copy up to date on its own branch. Returns the files that changed. */
function prepare(id, repo, job) {
  const dir = join(job.folder, "repos", id);
  if (!existsSync(join(dir, ".git"))) {
    rmSync(dir, { recursive: true, force: true });
    run("git", [...LOGIN, "clone", "-q", "--no-tags", "--filter=blob:none", `https://github.com/${repo}.git`, dir]);
    run("git", ["config", "--replace-all", "credential.https://github.com.helper", ""], dir);
    run("git", ["config", "--add", "credential.https://github.com.helper", "!gh auth git-credential"], dir);
    run("git", ["config", "user.name", AUTHOR.name], dir);
    run("git", ["config", "user.email", AUTHOR.email], dir);
  } else {
    run("git", ["fetch", "-q", "--prune", "--no-tags", "origin"], dir);
    run("git", ["remote", "set-head", "origin", "-a"], dir);
  }
  const base = run("git", ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], dir).replace("origin/", "");
  run("git", ["checkout", "-q", "-f", "--no-track", "-B", job.branch, `origin/${base}`], dir);
  run("git", ["clean", "-fdq"], dir);

  const edit = (file, change) => {
    const path = join(dir, file);
    const before = readFileSync(path, "utf8");
    const after = change(before);
    if (after !== before) writeFileSync(path, after);
    return after !== before;
  };
  const tracked = run("git", ["ls-files"], dir).split("\n");
  const manifests = tracked.filter((file) => /(^|\/)package\.json$/.test(file) && !file.startsWith("examples/"));
  if (!manifests.some((file) => readFileSync(join(dir, file), "utf8").includes(`"${NAME}"`))) throw new Error("does not use kazoku-ui");
  const moved = manifests.map((file) => edit(file, (text) => withVersion(text, job.version))).some(Boolean);
  if (moved) run("pnpm", ["install", "--lockfile-only", "--no-frozen-lockfile", "--ignore-scripts"], dir);
  // A package that already asks for a newer kazoku-ui has a newer table than this one.
  const ranges = manifests.flatMap((file) => [...readFileSync(join(dir, file), "utf8").matchAll(/"@johnmorrisdotca\/kazoku-ui"\s*:\s*"([^"]+)"/g)].map((match) => match[1]));
  if (ranges.some((range) => /^[\^~]?\d/.test(range) && compareVersions(range, job.version) > 0)) return { dir, base, files: [] };
  edit("README.md", (text) => withMarkers(text, job.readme.FAMILY_BLOCK_START, job.readme.FAMILY_BLOCK_END));
  run(process.execPath, [join(job.dist, "family-readme/cli.mjs")], dir);
  for (const file of tracked.filter((name) => /(^|\/)family\.test\.[cm]?[jt]s$/.test(name))) {
    edit(file, (text) => withPins(text, job.template.FAMILY_TEMPLATE_VERSION, job.template.FAMILY.length));
  }
  const files = run("git", ["diff", "--name-only"], dir).split("\n").filter(Boolean);
  return { dir, base, files };
}

/** Commit, push and open the pull request, or find the one that an earlier run opened. */
function send(repo, done, job) {
  const [open] = gh(["pr", "list", "-R", repo, "--head", job.branch, "--state", "all", "--limit", "1", "--json", "number,state,url,headRefOid"]);
  if (open?.state === "CLOSED") throw new Error(`its pull request was closed without merging: ${open.url}`);
  if (open?.state === "OPEN") return { number: open.number, url: open.url, sha: open.headRefOid };
  run("git", ["add", "--", ...done.files], done.dir);
  run("git", ["commit", "-q", "-m", `chore(deps): Kazoku UI ${job.version}`], done.dir);
  // The branch has only this script's commit. One left by a run that stopped before the pull request is replaced.
  run("git", ["push", "-q", "--force-with-lease", "-u", "origin", job.branch], done.dir);
  const body = `Takes Kazoku UI ${job.version}, so that the list of the family's packages is up to date in the README and on the site.\n\nKazoku UI ${job.version} にして、README とサイトのパッケージ一覧を最新にします。`;
  const url = run("gh", ["pr", "create", "-R", repo, "--base", done.base, "--head", job.branch, "--title", `chore(deps): Kazoku UI ${job.version}`, "--body", body]).split("\n").at(-1);
  return { number: Number(url.split("/").at(-1)), url, sha: run("git", ["rev-parse", "HEAD"], done.dir) };
}

/** Wait for the checks of every pull request and merge the ones that pass. */
async function land(waiting, rows, minutes) {
  const began = Date.now();
  const passed = () => (Date.now() - began) / 60000;
  const left = new Map(waiting.map((one) => [one.id, one]));
  while (left.size > 0) {
    for (const [id, one] of left) {
      const finish = (result, why) => { rows.set(id, { result, why }); left.delete(id); console.log(`${id}: ${result}${why ? `, ${why}` : ""}`); };
      let says;
      try {
        says = verdict(gh(["run", "list", "-R", one.repo, "--commit", one.sha, "--limit", "50", "--json", "status,conclusion,workflowName"]));
      } catch (error) {
        console.warn(`${id}: GitHub did not answer, trying again (${error.message.slice(0, 120)})`);
        continue;
      }
      if (says === "none") { if (passed() > NO_CHECKS_MINUTES) finish("failed", `no checks ran, not merged: ${one.url}`); }
      else if (says === "passed") {
        // Seen twice in a row, so that a workflow that starts a little later is not missed.
        if (!one.seen) { one.seen = true; continue; }
        try {
          run("gh", ["pr", "merge", String(one.number), "-R", one.repo, "--merge", "--delete-branch", "--match-head-commit", one.sha]);
          finish("done", "");
        } catch (error) { finish("failed", `checks passed but it could not be merged: ${one.url} (${error.message.slice(0, 160)})`); }
      } else if (says === "running") one.seen = false;
      else finish("failed", `${says}: ${one.url}`);
    }
    if (left.size === 0) break;
    if (passed() > minutes) {
      for (const [id, one] of left) rows.set(id, { result: "waiting", why: `checks still running, run the command again: ${one.url}` });
      break;
    }
    console.log(`${new Date().toLocaleTimeString()}  waiting for the checks of ${left.size}: ${[...left.keys()].slice(0, 8).join(", ")}${left.size > 8 ? " ..." : ""}`);
    await wait(POLL_SECONDS * 1000);
  }
}

function report(rows, folder) {
  const order = ["done", "would change", "opened", "skipped", "waiting", "failed"];
  const lines = order.flatMap((result) => [...rows].filter(([, row]) => row.result === result).map(([id, row]) => `${result.padEnd(13)} ${id.padEnd(18)} ${row.why}`.trimEnd()));
  const totals = order.map((result) => [result, [...rows.values()].filter((row) => row.result === result).length]).filter(([, count]) => count > 0);
  const text = `${lines.join("\n")}\n\n${totals.map(([result, count]) => `${result}: ${count}`).join(", ")}`;
  writeFileSync(join(folder, "report.txt"), `${text}\n`);
  console.log(`\n${text}\nSaved in ${join(folder, "report.txt")}`);
}

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    go: { type: "boolean", default: false }, "no-merge": { type: "boolean", default: false }, version: { type: "string" },
    folder: { type: "string", default: join(homedir(), "family-update") }, minutes: { type: "string", default: "180" },
  } });
  const minutes = Number(values.minutes);
  if (!(minutes > 0)) throw new Error("--minutes needs a number");
  for (const tool of values.go ? ["git", "pnpm", "tar", "gh"] : ["git", "pnpm", "tar"]) run(tool, ["--version"]);
  if (values.go) run("gh", ["auth", "status", "--hostname", "github.com"]);
  const folder = resolve(values.folder);
  mkdirSync(folder, { recursive: true });

  const { version, dist } = await released(values.version, folder);
  const load = (part) => import(pathToFileURL(join(dist, part, "index.mjs")).href);
  const [template, readme] = [await load("family-template"), await load("family-readme")];
  await compareWithNpm(template);
  const all = template.FAMILY.map((one) => one.id);
  const unknown = positionals.filter((id) => !all.includes(id));
  if (unknown.length > 0) throw new Error(`not in the family list: ${unknown.join(", ")}`);
  const ids = positionals.length > 0 ? positionals : all;
  const job = { version, dist, folder, template, readme, branch: `chore/kazoku-ui-${version}` };
  console.log(`Kazoku UI ${version} for ${ids.length} packages. ${values.go ? "" : "Trying only: nothing is sent. Add --go to do it."}`);

  const rows = new Map();
  const waiting = [];
  for (const [index, id] of ids.entries()) {
    const repo = new URL(template.familyRepo(id)).pathname.slice(1);
    let row;
    try {
      const done = prepare(id, repo, job);
      if (done.files.length === 0) row = { result: "skipped", why: "already up to date" };
      else if (!values.go) row = { result: "would change", why: done.files.join(", ") };
      else {
        const pull = send(repo, done, job);
        row = { result: "opened", why: pull.url };
        waiting.push({ id, repo, ...pull });
      }
    } catch (error) { row = { result: "failed", why: error.message.replace(/\s+/g, " ").slice(0, 300) }; }
    rows.set(id, row);
    console.log(`${index + 1}/${ids.length} ${id}: ${row.result}, ${row.why}`);
  }
  if (!values["no-merge"]) await land(waiting, rows, minutes);
  report(rows, folder);
  if ([...rows.values()].some((row) => row.result === "failed")) process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try { await main(); } catch (error) { console.error(`Stopped: ${error.message}`); process.exitCode = 1; }
}

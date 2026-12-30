// The shared "Tested already" workflow: its shell is taken out of the YAML and run with a stand-in `gh`. Only a merge with exactly the files of a pull request that passed says "yes".
import { test } from "vitest";
import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const read = (name: string): string => readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), "utf8");
const yaml = read("tested.yml");
const script = yaml
  .slice(yaml.indexOf("        run: |\n") + "        run: |\n".length)
  .split("\n")
  .map((line) => line.replace(/^ {10}/, ""))
  .join("\n");

type Commit = { tree: string; parents: string[] };
type World = { commits: Record<string, Commit>; passed: string[] };
const good: World = { commits: { merge: { tree: "t1", parents: ["old", "head"] }, head: { tree: "t1", parents: ["old"] } }, passed: ["head"] };

/** Runs the step in `world`, where a commit that is not listed gets no answer. */
function look(world: World, event = "push", ref = "refs/heads/main"): string {
  const dir = mkdtempSync(join(tmpdir(), "tested-"));
  mkdirSync(join(dir, "bin"));
  writeFileSync(
    join(dir, "bin", "gh"),
    `#!/usr/bin/env node
const world = ${JSON.stringify(world)};
const [, path, , query] = process.argv.slice(2);
const commit = /git\\/commits\\/(\\w+)$/.exec(path);
if (commit) {
  const found = world.commits[commit[1]];
  if (!found) process.exit(1);
  console.log(query.startsWith(".tree") ? found.tree : (found.parents[1] ?? ""));
} else console.log(world.passed.includes(/head_sha=(\\w+)&event=pull_request&status=success/.exec(path)[1]) ? 1 : 0);
`,
  );
  chmodSync(join(dir, "bin", "gh"), 0o755);
  const output = join(dir, "output");
  writeFileSync(output, "");
  const ran = spawnSync("bash", ["-e", "-c", script], {
    encoding: "utf8",
    env: { PATH: `${join(dir, "bin")}:${process.env.PATH}`, GITHUB_OUTPUT: output, GITHUB_EVENT_NAME: event, GITHUB_REF: ref, GITHUB_SHA: "merge", GITHUB_REPOSITORY: "johnmorrisdotca/example", CI_WORKFLOW: "ci.yml" },
  });
  const said = readFileSync(output, "utf8").trim();
  rmSync(dir, { recursive: true });
  assert.equal(ran.status, 0, ran.stderr);
  return said;
}

test("a merge with exactly the files that passed on the pull request is not tested again", () => {
  assert.equal(look(good), "same=yes");
});

test("everything else is tested", () => {
  assert.equal(look(good, "pull_request", "refs/pull/1/merge"), "same=no", "a pull request");
  assert.equal(look(good, "workflow_dispatch"), "same=no", "a run by hand");
  assert.equal(look({ ...good, commits: { ...good.commits, head: { tree: "t0", parents: ["older"] } } }), "same=no", "main had moved on");
  assert.equal(look({ ...good, commits: { ...good.commits, merge: { tree: "t1", parents: ["head"] } } }), "same=no", "a commit that is not a merge");
  assert.equal(look({ ...good, passed: [] }), "same=no", "the pull request's run did not succeed");
  assert.equal(look({ commits: {}, passed: [] }), "same=no", "GitHub does not answer");
});

test("every heavy job of our own checks waits for the answer", () => {
  const ci = read("ci.yml");
  const jobs = ci.slice(ci.indexOf("\njobs:\n")).split(/\n(?= {2}[a-z-]+:\n)/).slice(1);
  const free = jobs.filter((job) => !job.includes("if: needs.tested.outputs.same != 'yes'")).map((job) => job.trim().split(":")[0]);
  assert.deepEqual(free, ["tested", "commits"]);
});

// The shared release workflow's "CI has succeeded on this commit" step (the `require-ci-workflow` input): its shell is taken out of the
// YAML and run with a stand-in `curl`. A green run sets SKIP_REPEAT=yes. A red run (failed or timed out) with no green one refuses. A missing, a cancelled, an unreadable or a still-running
// answer sets SKIP_REPEAT=no, and the check and the freeze still run.
import { test } from "vitest";
import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const yaml = readFileSync(new URL("../.github/workflows/reusable-release.yml", import.meta.url), "utf8");
const publishStart = yaml.indexOf("\n  publish:\n");
const build = yaml.slice(yaml.indexOf("\n  build:\n"), publishStart);
const publish = yaml.slice(publishStart);

/** The step's `run:` block, with its indentation taken off. */
function stepScript(name = "CI has succeeded on this commit"): string {
  const start = yaml.indexOf(`      - name: ${name}\n`);
  assert.ok(start >= 0, `the workflow has the step ${name}`);
  const rest = yaml.slice(start);
  const body = rest.slice(rest.indexOf("        run: |\n") + "        run: |\n".length);
  const end = body.search(/\n {6}- /);
  return body
    .slice(0, end < 0 ? undefined : end)
    .split("\n")
    .map((line) => line.replace(/^ {10}/, ""))
    .join("\n");
}

type Answer = { code: number; body?: unknown };

/** Run the step. `answers` are what the stand-in curl says to its first, second ... call (the first carries the token). */
function run(answers: Answer[]): { status: number | null; out: string; calls: string[]; env: string } {
  const dir = mkdtempSync(join(tmpdir(), "reusable-release-"));
  mkdirSync(join(dir, "bin"));
  writeFileSync(join(dir, "answers.json"), JSON.stringify(answers));
  // curl -sS -o FILE -w '%{http_code}' [-H ...] URL: write the canned body to FILE, print the canned code, and note whether a token was sent.
  writeFileSync(
    join(dir, "bin", "curl"),
    `#!/usr/bin/env node
const fs = require("node:fs");
const argv = process.argv.slice(2);
const answers = JSON.parse(fs.readFileSync(${JSON.stringify(join(dir, "answers.json"))}, "utf8"));
const log = ${JSON.stringify(join(dir, "calls.log"))};
const n = fs.existsSync(log) ? fs.readFileSync(log, "utf8").split("\\n").filter(Boolean).length : 0;
fs.appendFileSync(log, (argv.some((a) => /^Authorization:/.test(a)) ? "token" : "anonymous") + " " + argv[argv.length - 1] + "\\n");
const answer = answers[Math.min(n, answers.length - 1)];
fs.writeFileSync(argv[argv.indexOf("-o") + 1], JSON.stringify(answer.body ?? {}));
process.stdout.write(String(answer.code));
`,
  );
  chmodSync(join(dir, "bin", "curl"), 0o755);
  writeFileSync(join(dir, "step.sh"), stepScript());
  const envFile = join(dir, "github.env");
  writeFileSync(envFile, "");
  const ran = spawnSync("bash", ["-e", join(dir, "step.sh")], {
    encoding: "utf8",
    env: {
      PATH: `${join(dir, "bin")}:${process.env.PATH}`,
      RUNNER_TEMP: dir,
      GITHUB_ENV: envFile,
      CI_WORKFLOW: "ci.yml",
      GH_TOKEN: "t0ken",
      GITHUB_REPOSITORY: "johnmorrisdotca/example",
      GITHUB_SHA: "abc123",
    },
  });
  let calls: string[] = [];
  try {
    calls = readFileSync(join(dir, "calls.log"), "utf8").split("\n").filter(Boolean);
  } catch {
    /* curl was never called */
  }
  return { status: ran.status, out: ran.stdout + ran.stderr, calls, env: readFileSync(envFile, "utf8") };
}

const runOf = (status: string, conclusion: string | null) => ({ status, conclusion, html_url: `https://example.test/${status}-${conclusion}` });

test("the step is there, only when the input is set, and asks for this commit's runs of the named file", () => {
  assert.match(yaml, /require-ci-workflow:\n\s+description:[^\n]*\n\s+type: string\n\s+default: ""/);
  assert.match(yaml, /name: CI has succeeded on this commit\n\s+if: inputs\.require-ci-workflow != ''/);
  assert.match(yaml, /CI_WORKFLOW: \$\{\{ inputs\.require-ci-workflow \}\}/);
  const r = run([{ code: 200, body: { workflow_runs: [runOf("completed", "success")] } }]);
  assert.equal(r.status, 0, r.out);
  assert.equal(r.calls.length, 1);
  assert.match(r.calls[0], /^token https:\/\/api\.github\.com\/repos\/johnmorrisdotca\/example\/actions\/workflows\/ci\.yml\/runs\?head_sha=abc123/);
  assert.match(r.env, /^SKIP_REPEAT=yes$/m);
});

test("a commit whose CI succeeded skips the repeated check and freeze", () => {
  const r = run([{ code: 200, body: { workflow_runs: [runOf("completed", "success")] } }]);
  assert.equal(r.status, 0, r.out);
  assert.match(r.env, /^SKIP_REPEAT=yes$/m);
  assert.match(r.out, /not run again/);
});

test("a green rerun counts even when an earlier run of the same commit was red", () => {
  const r = run([{ code: 200, body: { workflow_runs: [runOf("completed", "success"), runOf("completed", "failure")] } }]);
  assert.equal(r.status, 0, r.out);
  assert.match(r.env, /^SKIP_REPEAT=yes$/m);
});

test("a red commit is refused, as before: no package publishes a red commit", () => {
  for (const conclusion of ["failure", "timed_out"]) {
    const r = run([{ code: 200, body: { workflow_runs: [runOf("completed", conclusion)] } }]);
    assert.equal(r.status, 1, `${conclusion}: ${r.out}`);
    assert.match(r.out, /::error::ci\.yml failed on abc123/);
    assert.doesNotMatch(r.env, /SKIP_REPEAT/);
  }
});

test("a cancelled run proves nothing: the check and the freeze run", () => {
  const r = run([{ code: 200, body: { workflow_runs: [runOf("completed", "cancelled")] } }]);
  assert.equal(r.status, 0, r.out);
  assert.match(r.env, /^SKIP_REPEAT=no$/m);
  assert.match(r.out, /No passing run of ci\.yml on abc123/);
  assert.match(r.out, /still run/);
});

test("a commit whose CI is still running, or never ran, still runs the check and the freeze", () => {
  for (const runs of [[runOf("in_progress", null)], [runOf("queued", null)], []]) {
    const r = run([{ code: 200, body: { workflow_runs: runs } }]);
    assert.equal(r.status, 0, r.out);
    assert.match(r.env, /^SKIP_REPEAT=no$/m);
  }
});

test("a token the API refuses is followed by a plain ask, which a public repository answers", () => {
  const r = run([{ code: 403 }, { code: 200, body: { workflow_runs: [runOf("completed", "success")] } }]);
  assert.equal(r.status, 0, r.out);
  assert.deepEqual(r.calls.map((c) => c.split(" ")[0]), ["token", "anonymous"]);
});

test("runs that cannot be read still run the check and the freeze, and say how a private repository fixes the read", () => {
  const r = run([{ code: 404 }]);
  assert.equal(r.status, 0, r.out);
  assert.match(r.env, /^SKIP_REPEAT=no$/m);
  assert.match(r.out, /Could not read the runs of ci\.yml \(HTTP 404\)/);
  assert.match(r.out, /actions: read/);
  assert.match(r.out, /still run/);
});

test("kazoku-ui's own release asks for it", () => {
  assert.match(readFileSync(new URL("../.github/workflows/release.yml", import.meta.url), "utf8"), /require-ci-workflow: ci\.yml/);
});

test("the build and publish jobs have bounded timeouts", () => {
  assert.match(build, /\n {4}timeout-minutes: 120\n/);
  assert.match(publish, /\n {4}timeout-minutes: 15\n/);
});

test("the freeze test installs Chromium through the bounded action, not install --with-deps", () => {
  assert.doesNotMatch(yaml, /playwright install --with-deps/);
  assert.match(build, /name: The repo's check\n {8}if: steps\.registry\.outputs\.on-npm == 'no' && env\.SKIP_REPEAT != 'yes'\n {8}run: \$\{\{ inputs\.check-command \}\}/);
  assert.match(build, /name: Build the files the tarball ships\n {8}if: steps\.registry\.outputs\.on-npm == 'no' && env\.SKIP_REPEAT == 'yes'\n {8}run: pnpm build/);
  assert.match(build, /name: Browsers for the freeze test\n {8}if: steps\.registry\.outputs\.on-npm == 'no' && env\.SKIP_REPEAT != 'yes' && inputs\.freeze-command != ''\n {8}uses: johnmorrisdotca\/kazoku-ui\/\.github\/actions\/playwright@v0\.41\.0\n {8}with:\n {10}browsers: chromium/);
  assert.match(build, /name: The freeze test \(packages with live 3D\)\n {8}if: steps\.registry\.outputs\.on-npm == 'no' && env\.SKIP_REPEAT != 'yes' && inputs\.freeze-command != ''\n {8}run: \$\{\{ inputs\.freeze-command \}\}/);
});

test("only the publisher can request an identity token, and it publishes the checked artifact", () => {
  assert.match(build, /permissions:\n {6}actions: read\n {6}contents: read\n/);
  assert.doesNotMatch(build, /id-token: write|npm publish /);
  assert.match(build, /npm pack --ignore-scripts --pack-destination /);
  assert.match(build, /artifact-id: \$\{\{ steps\.upload\.outputs\.artifact-id \}\}/);
  assert.match(publish, /needs: build\n/);
  assert.match(publish, /permissions:\n {6}contents: write\n {6}id-token: write\n/);
  assert.match(publish, /artifact-ids: \$\{\{ needs\.build\.outputs\.artifact-id \}\}/);
  assert.match(publish, /uses: actions\/setup-node@[a-f\d]{40} # v7/);
  assert.match(publish, /node-version: '24\.24\.0'/);
  assert.match(publish, /npm publish "\.\/\$FILENAME" --access public --provenance --ignore-scripts/);
  assert.doesNotMatch(publish, /actions\/checkout|(?:npm|pnpm) (?:install|pack|check)|node scripts\//);
});

test("the publisher rejects a changed tarball and paths outside the artifact", () => {
  const dir = mkdtempSync(join(tmpdir(), "reusable-release-artifact-"));
  const file = "example-1.0.0.tgz";
  const contents = "the artifact";
  const sha = createHash("sha256").update(contents).digest("hex");
  const verify = (filename: string) => spawnSync("bash", ["-e", "-o", "pipefail", "-c", stepScript("Verify the packed release")], {
    cwd: dir,
    encoding: "utf8",
    env: { PATH: process.env.PATH, FILENAME: filename, SHA256: sha },
  });
  try {
    writeFileSync(join(dir, file), contents);
    assert.equal(verify(file).status, 0);
    const unsafe = verify(`../${file}`);
    assert.equal(unsafe.status, 1);
    assert.match(unsafe.stdout, /Expected an npm tarball/);
    writeFileSync(join(dir, file), "changed");
    const mismatch = verify(file);
    assert.equal(mismatch.status, 1);
    assert.match(mismatch.stdout, /does not match the build's SHA-256/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the notes come from scripts/release-notes.mjs, else scripts/release-notes.ts, else none, and only when a release is made", () => {
  const notesAfter = (files: string[], makeNotes: string): string | null => {
    const dir = mkdtempSync(join(tmpdir(), "reusable-release-notes-"));
    mkdirSync(join(dir, "bin"));
    mkdirSync(join(dir, "scripts"));
    mkdirSync(join(dir, "temp"));
    // npm pack writes the tarball it names; sha256sum is not on every machine this test runs on.
    writeFileSync(join(dir, "bin", "npm"), '#!/bin/sh\n: > "$4/example-1.0.0.tgz"\necho \'[{"filename":"example-1.0.0.tgz"}]\'\n');
    writeFileSync(join(dir, "bin", "sha256sum"), "#!/bin/sh\necho \"abc  $1\"\n");
    chmodSync(join(dir, "bin", "npm"), 0o755);
    chmodSync(join(dir, "bin", "sha256sum"), 0o755);
    for (const file of files) writeFileSync(join(dir, "scripts", file), `console.log("from ${file} for " + process.argv[2]);\n`);
    try {
      const result = spawnSync("bash", ["-e", "-o", "pipefail", "-c", stepScript("Pack the files that passed the checks")], {
        cwd: dir,
        encoding: "utf8",
        env: { PATH: `${join(dir, "bin")}:${process.env.PATH}`, MAKE_NOTES: makeNotes, VERSION: "1.0.0", RUNNER_TEMP: join(dir, "temp"), GITHUB_OUTPUT: join(dir, "output") },
      });
      assert.equal(result.status, 0, result.stderr);
      try {
        return readFileSync(join(dir, "temp", "release", "notes.md"), "utf8").trim();
      } catch {
        return null;
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  assert.equal(notesAfter(["release-notes.mjs"], "true"), "from release-notes.mjs for 1.0.0");
  assert.equal(notesAfter(["release-notes.ts"], "true"), "from release-notes.ts for 1.0.0");
  assert.equal(notesAfter(["release-notes.mjs", "release-notes.ts"], "true"), "from release-notes.mjs for 1.0.0");
  assert.equal(notesAfter([], "true"), null);
  assert.equal(notesAfter(["release-notes.ts"], "false"), null);
});

test("the publisher can retry with the same tag and refuses a tag on a different commit", () => {
  const gh = `
    gh() {
      case "$*" in
        "api repos/example/package/commits/refs/tags/v1.0.0 --jq .sha")
          if [ -n "$EXISTING_SHA" ]; then printf '%s\\n' "$EXISTING_SHA"; else echo '{"message":"No commit found for SHA: refs/tags/v1.0.0","status":"422"}'; exit 1; fi ;;
        "api --method POST repos/example/package/git/refs --raw-field ref=refs/tags/v1.0.0 --raw-field sha=abc123")
          echo "created tag" >&2 ;;
        *) exit 2 ;;
      esac
    }
  `;
  const ensureTag = (existing: string) => spawnSync("bash", ["--norc", "-ec", gh + stepScript("Ensure the version tag is on this commit")], {
    encoding: "utf8",
    env: { GITHUB_REPOSITORY: "example/package", GITHUB_SHA: "abc123", TAG: "v1.0.0", EXISTING_SHA: existing },
  });
  const missing = ensureTag("");
  assert.equal(missing.status, 0);
  assert.match(missing.stderr, /created tag/);
  const same = ensureTag("abc123");
  assert.equal(same.status, 0);
  assert.equal(same.stderr, "");
  const different = ensureTag("other");
  assert.equal(different.status, 1);
  assert.match(different.stdout, /already exists on another commit/);
});

test("a version that npm is still scanning counts as published, and any other refusal does not", () => {
  const script = stepScript("Publish to npm by trusted publishing");
  const refusal = "npm error 409 Conflict - PUT https://registry.npmjs.org/example - Cannot publish over";
  for (const [says, code, status] of [
    ["+ example@1.0.0", 0, 0],
    [`${refusal} previously staged version`, 1, 0],
    [`${refusal} existing version`, 1, 1],
    ["npm error 404 Not Found", 1, 1],
  ] as const) {
    const dir = mkdtempSync(join(tmpdir(), "reusable-release-"));
    writeFileSync(join(dir, "npm"), `#!/bin/sh\necho '${says}' >&2\nexit ${code}\n`);
    chmodSync(join(dir, "npm"), 0o755);
    const ran = spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", script], {
      cwd: dir,
      encoding: "utf8",
      env: { PATH: `${dir}:${process.env.PATH}`, FILENAME: "example-1.0.0.tgz" },
    });
    rmSync(dir, { recursive: true, force: true });
    assert.equal(ran.status, status, says);
    assert.ok(ran.stdout.includes(says), "what npm says stays in the log");
  }
});

// The examples: every runnable block of every doc comment and every guide, type-checked and run against the built package. Part of docs-site (see index.mjs).
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, posix } from "node:path";
import process from "node:process";
import { clearTimeout, setTimeout } from "node:timers";

import { RUNNABLE } from "./constants.mjs";
import { fencesOf } from "./markdown.mjs";
import { toPosix } from "./text.mjs";

/** Every block to run: [{ id, origin, lang, flags, code }]. */
function examplesOf(model) {
  const blocks = [];
  for (const item of model.reference.items) item.examples.forEach((example, index) => { blocks.push({ key: `item:${item.page}:${index}`, origin: `${item.file}:${item.line} ${item.name} @example ${index + 1}`, ...example }); });
  for (const guide of model.guides) fencesOf(guide.body).forEach((fence, index) => { blocks.push({ key: `guide:${guide.file}:${index}`, origin: `${guide.file}:${fence.line}`, ...fence }); });
  return blocks.filter((block) => RUNNABLE.has(block.lang) && !block.flags.includes("no-check"));
}
/** Run the examples. Resolves to Map(key → output); rejects with a list of the blocks that failed. */
export async function runExamples(model, { log = () => undefined } = {}) {
  const { root } = model.site;
  if (!existsSync(join(root, "dist"))) throw new Error("dist/ is not built: run `pnpm build` first (`pnpm docs:site` does)");
  const work = join(root, ".docs-examples");
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  const blocks = examplesOf(model).map((block, index) => ({ ...block, file: join(work, `example-${index}.${block.lang === "ts" ? "ts" : "mjs"}`) }));
  for (const block of blocks) writeFileSync(block.file, `${block.code}\nexport {};\n`);
  const failures = [];
  const typed = blocks.filter((block) => block.lang === "ts");
  if (typed.length > 0) {
    writeFileSync(join(work, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", lib: ["dom", "dom.iterable", "es2023"], module: "esnext", moduleResolution: "bundler", strict: true, noEmit: true, skipLibCheck: true, types: [] }, include: typed.map((block) => posix.basename(toPosix(block.file))) }));
    const checked = spawnSync(process.execPath, [join(root, "node_modules", "typescript", "bin", "tsc"), "-p", join(work, "tsconfig.json")], { cwd: root, encoding: "utf8" });
    if (checked.status !== 0) {
      const named = (checked.stdout + checked.stderr).replace(/\.docs-examples[\\/]example-(\d+)\.ts\((\d+),(\d+)\)/g, (all, at, row, column) => `${blocks[Number(at)].origin}, line ${row} of the block, column ${column}`);
      failures.push(`The examples' TypeScript does not type-check:\n${named.trim()}`);
    } else log(`ok   ${typed.length} TypeScript examples type-check`);
  }
  const outputs = new Map();
  const queue = blocks.filter((block) => !block.flags.includes("no-run"));
  const runOne = (block) => new Promise((done) => {
    const child = spawn(process.execPath, [block.file], { cwd: root, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" } });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill(), 60_000);
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("close", (status) => {
      clearTimeout(timer);
      if (status !== 0) failures.push(`${block.origin} did not run:\n${(stderr || stdout).trim().split("\n").slice(0, 12).join("\n")}`);
      else outputs.set(block.key, stdout.replace(/\s+$/, ""));
      done();
    });
  });
  const workers = Array.from({ length: Math.max(1, Math.min(8, availableParallelism())) }, async () => { while (queue.length > 0) await runOne(queue.shift()); });
  await Promise.all(workers);
  rmSync(work, { recursive: true, force: true });
  if (failures.length > 0) throw new Error(`${failures.length} example${failures.length === 1 ? "" : "s"} failed:\n\n${failures.join("\n\n")}`);
  log(`ok   ${outputs.size} examples ran`);
  return outputs;
}

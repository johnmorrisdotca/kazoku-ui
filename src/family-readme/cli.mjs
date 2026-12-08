#!/usr/bin/env node
// kazoku-family-readme [--check]: write (or check) the family block of README.md in the current folder.
import console from "node:console";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { FAMILY_BLOCK_END, FAMILY_BLOCK_START, withFamilyBlock } from "./index.mjs";

const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8"));
const id = pkg.name === "rest-in-pieces-workspace" ? "rest-in-pieces" : pkg.name.replace(/^@[^/]+\//, "");
const readmePath = join(process.cwd(), "README.md");
const readme = readFileSync(readmePath, "utf8");
const next = withFamilyBlock(readme, id);
if (next === null) {
  console.error(`README.md has no ${FAMILY_BLOCK_START.slice(0, 18)} … ${FAMILY_BLOCK_END} markers under "The family"`);
  process.exit(1);
}
if (process.argv.includes("--check")) {
  if (next !== readme) {
    console.error("README.md's family block is not the one kazoku-family-readme writes: run `kazoku-family-readme`");
    process.exit(1);
  }
} else if (next !== readme) {
  writeFileSync(readmePath, next);
  console.log("README.md: the family block is rewritten.");
}

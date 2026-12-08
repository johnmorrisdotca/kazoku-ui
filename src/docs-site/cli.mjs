#!/usr/bin/env node
// kazoku-docs-site build | check | size [--write]: the documentation site of the package in the current folder.
import console from "node:console";
import process from "node:process";
import { runDocsSite } from "./index.mjs";

try {
  await runDocsSite(process.argv.slice(2), process.cwd());
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

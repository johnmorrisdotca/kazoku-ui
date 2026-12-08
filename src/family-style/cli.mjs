#!/usr/bin/env node
// kazoku-family-css [folder]: copy the family's stylesheet into a folder (site by default), as family.css.
import console from "node:console";
import process from "node:process";
import { copyFamilyCss } from "./index.mjs";

console.log(`ok   ${copyFamilyCss(process.argv[2] ?? "site")}`);

#!/usr/bin/env node
// kazoku-parts [folder]: bundle the family header's parts into folder/kazoku-parts.js (site by default).
import console from "node:console";
import process from "node:process";
import { buildFamilyParts } from "./index.mjs";

console.log(`ok   ${await buildFamilyParts(process.argv[2] ?? "site")}`);

#!/usr/bin/env node
// kazoku-wording [folder]: print the words that docs/writing-style.md replaces, in the English of the package in the folder.
import console from "node:console";
import process from "node:process";
import { wordingOf } from "./index.mjs";

const { found, mistakes, error } = wordingOf(process.argv[2] ?? ".");
for (const { file, line, word, write } of found) console.log(`${file}:${line}: "${word}" -> ${write}`);
if (found.length === 0) console.log("ok   the wording check found nothing");
else console.log(`\n${error ? "Error" : "Warning"}: ${found.length} listed word${found.length === 1 ? "" : "s"}. Style guide: https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/writing-style.md`);
for (const mistake of mistakes) console.error(mistake);
if (mistakes.length > 0 || (error && found.length > 0)) process.exit(1);

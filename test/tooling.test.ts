import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";

test("TypeScript files keep type checking and explain expected errors", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const paths = [join(root, "vitest.config.mts")];
  for (const folder of ["src", "test", "templates"]) {
    const files = readdirSync(join(root, folder), { recursive: true, withFileTypes: true });
    for (const file of files) {
      if (file.isFile() && /\.[cm]?tsx?$/.test(file.name)) paths.push(join(file.parentPath, file.name));
    }
  }
  for (const file of paths) {
    const text = readFileSync(file, "utf8");
    const directives = text.matchAll(/^[ \t]*(?:\/\/|\/\*+|\*)[ \t]*@ts-(nocheck|expect-error)\b([^\r\n]*)/gm);
    for (const [, directive, description] of directives) {
      assert.notEqual(directive, "nocheck", `${file} disables TypeScript checking`);
      assert.ok(description.replace(/\*\/$/, "").trim().length >= 3, `${file} needs a description after @ts-expect-error`);
    }
  }
});

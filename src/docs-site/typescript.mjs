// The TypeScript that the reference and the examples are read with. Part of docs-site (see index.mjs).
import * as tsModule from "typescript";

// TypeScript 7 ships the native CLI; its JavaScript reader remains a separate development dependency.
export const ts = tsModule.default?.createProgram ? tsModule.default : tsModule.createProgram ? tsModule : (await import("typescript-api")).default;

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.{js,mjs,ts,mts}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{js,mjs,ts,mts}"],
      // Measure the repo's coverage, then replace these initial values with the four rounded-down results.
      thresholds: { lines: 0, branches: 0, functions: 0, statements: 0 },
    },
  },
});

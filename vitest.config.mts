import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,mjs}"],
      thresholds: { lines: 37, branches: 38, functions: 40, statements: 37 },
    },
  },
});

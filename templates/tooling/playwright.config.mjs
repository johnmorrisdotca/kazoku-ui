import process from "node:process";
import { defineConfig, devices } from "@playwright/test";
import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";

const port = Number(process.env.TEST_PORT);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error("Set TEST_PORT to the Playwright port in this repository's AGENTS.md.");
}
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.demo.mjs",
  globalSetup: "@johnmorrisdotca/kazoku-ui/testing/global-setup",
  use: { baseURL, colorScheme: "light", locale: "en-US", reducedMotion: "reduce" },
  webServer: { command: "pnpm dev", env: { PORT: String(port) }, url: baseURL, reuseExistingServer: false },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], launchOptions: { args: [...SOFTWARE_GL_ARGS] } } }],
});

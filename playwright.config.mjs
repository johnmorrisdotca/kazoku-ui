// The demo's own tests: a real browser. `pnpm test:demo` builds the demo and runs them against scripts/dev.mjs.
// This package's ports are 8075 to 8099: the demo on 8075, tests on 8076 unless TEST_PORT names another, the picture script on 8077.
import { defineConfig, devices } from "@playwright/test";
import { SOFTWARE_GL_ARGS } from "./dist/testing/index.js";

const port = Number(process.env.TEST_PORT ?? 8076);
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true };
const desk = { viewport: { width: 1280, height: 900 } };
// Every page is drawn in software (SwiftShader for WebGL, the CPU for the page's own pictures), never on the machine's graphics card: a test run once panicked a Mac's graphics driver. The package's own list, built before the tests run.
const gl = { launchOptions: { args: [...SOFTWARE_GL_ARGS] } };
// WebKit has no software switch, so off CI it skips the pages that draw WebGL; CI (a hosted runner, no graphics card) plays them.
const webglPages = process.env.CI ? undefined : /(renderer|scene|body-label|model)\.demo/;

// The demo pages draw a real 3D model over a flat picture. Only model.demo.mjs looks at it; every other test keeps the picture, so no page pays for WebGL it does not test.
const storageState = { cookies: [], origins: [{ origin: `http://127.0.0.1:${port}`, localStorage: [{ name: "kazoku-demo-model", value: "flat" }] }] };

const alone = /software-drawing\.demo/;

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.demo.mjs",
  fullyParallel: true,
  forbidOnly: true,
  globalSetup: "./dist/testing/global-setup.js",
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, headless: true, reducedMotion: "no-preference", locale: "en-US", storageState },
  webServer: { command: "node scripts/dev.mjs", env: { PORT: String(port) }, url: `http://127.0.0.1:${port}/`, reuseExistingServer: false },
  projects: [
    { name: "chromium-phone", use: { ...devices["Desktop Chrome"], ...phone, ...gl, isMobile: true }, testIgnore: alone },
    { name: "chromium-desk", use: { ...devices["Desktop Chrome"], ...desk, ...gl }, testIgnore: alone },
    // WebKit on a desktop viewport with touch: `isMobile` is Chromium's to honour.
    { name: "webkit-phone", use: { ...devices["Desktop Safari"], ...phone }, testIgnore: [alone, webglPages].filter(Boolean) },
    { name: "webkit-desk", use: { ...devices["Desktop Safari"], ...desk }, testIgnore: [alone, webglPages].filter(Boolean) },
    // The test kit's software-drawing page draws heavily on the CPU for seconds. It waits for the four projects above, so it runs when nothing else does and no test shares its CPU; `--no-deps` runs it by itself.
    { name: "software-drawing", use: { ...devices["Desktop Chrome"], ...desk, ...gl }, testMatch: alone, dependencies: ["chromium-phone", "chromium-desk", "webkit-phone", "webkit-desk"] },
  ],
});

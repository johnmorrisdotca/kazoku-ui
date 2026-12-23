// The demo's real 3D models: the Space Shuttle and Saturn over the flat picture, turned by the view controls.
import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

const drawn = (page, name) => expect(page.locator("#scene")).toHaveAttribute("data-model", name, { timeout: 30_000 });
/** The model's picture, without the dotted floor: how many of its pixels are painted, and a sum that changes when they do. */
const look = async (page) => {
  await page.addStyleTag({ content: ".grid, .pin, .which { visibility: hidden !important; }" });
  return (await page.locator("#scene").screenshot({ animations: "disabled" })).toString("base64");
};

test("the Space Shuttle takes the flat picture's place, turns with the controls, and Saturn is one press away", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByTestId("which")).toBeHidden();
  await drawn(page, "shuttle");
  await expect(page.locator("#card")).toBeHidden();
  const front = await look(page);
  await page.locator("kazoku-view-controls").evaluate((el) => el.set({ yaw: 90 }));
  await expect.poll(() => look(page), { timeout: 10_000 }).not.toBe(front);

  await page.addStyleTag({ content: ".which { visibility: visible !important; }" });
  await page.getByTestId("which").getByRole("button", { name: "Saturn" }).click();
  await drawn(page, "saturn");
  await expect(page.locator("kazoku-view-controls")).toHaveAttribute("axis", "tilt");
  await expect(page.getByRole("button", { name: "Saturn" })).toHaveAttribute("aria-pressed", "true");
  const planet = await look(page);
  await page.locator("kazoku-view-controls").evaluate((el) => el.set({ tilt: 50 }));
  await expect.poll(() => look(page), { timeout: 10_000 }).not.toBe(planet);
  expect(errors).toEqual([]);
});

test("the model comes when it says nothing after its state turns to 3D, under reduced motion too", async ({ page }) => {
  // On a fast page every draw of a still Shuttle came before its state, and the flat picture stayed: none of its draw events may be needed.
  await page.addInitScript(() => document.addEventListener("uchusen-draw", (event) => event.stopImmediatePropagation(), true));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await drawn(page, "shuttle");
  await expect(page.locator("#card")).toBeHidden();
});

test("a model that cannot load leaves the flat picture", async ({ page }) => {
  await page.route("**/vendor/models/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#readout")).not.toBeEmpty();
  await page.waitForTimeout(500);
  await expect(page.locator("#card")).toBeVisible();
  await expect(page.locator("#scene")).not.toHaveAttribute("data-model", /./);
  await expect(page.getByTestId("which")).toBeHidden();
});

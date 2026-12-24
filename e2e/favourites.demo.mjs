import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

// <kazoku-favourite-button> and <kazoku-favourites> on demo/favourites.html: saving, the shared list, search, notes, removal, export and import, both languages, and a reload.
const panel = (page) => page.locator('[data-testid="panel"]');
const heart = (page, id) => page.locator(`kazoku-favourite-button[favourite-id="${id}"] button`);
const rows = (page) => panel(page).locator("li");
const MARS = "wakusei:body:mars";
const TITAN = "wakusei:body:titan";
const M31 = "hoshi:deep-sky:M31";
const ready = async (page, query = "") => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`/favourites.html${query}`);
  await expect(heart(page, MARS)).toBeAttached();
  await page.evaluate(() => localStorage.removeItem("kazoku-demo-favourites"));
  await page.reload();
  await expect(heart(page, MARS)).toBeAttached();
  return errors;
};

test("a heart is a toggle button with a name that says what it does, 44 px for a finger", async ({ page }) => {
  const errors = await ready(page);
  const button = heart(page, MARS);
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(button).toHaveAttribute("aria-label", "Add Mars to favourites");
  const box = await button.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(await least(page));
  expect(box.height).toBeGreaterThanOrEqual(await least(page));
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toHaveAttribute("aria-label", "Remove Mars from favourites");
  await expect(panel(page).getByText("1 favourite")).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(panel(page).locator(".empty")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the panel groups by kind, finds by word, keeps a note, and removes", async ({ page }) => {
  await ready(page);
  for (const id of [MARS, TITAN, M31]) await heart(page, id).click();
  await expect(panel(page).locator("h3")).toHaveText(["Deep sky", "Planets and moons"]);
  await expect(rows(page)).toHaveCount(3);
  await panel(page).getByRole("searchbox").fill("tit");
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("Titan");
  await panel(page).getByRole("searchbox").fill("zzz");
  await expect(panel(page).locator(".empty")).toHaveText("No matching favourites.");
  await panel(page).getByRole("searchbox").fill("");
  const note = panel(page).getByLabel("Note for Mars");
  await note.fill("the red one");
  await note.press("Enter");
  await note.blur();
  await page.reload();
  await expect(panel(page).getByLabel("Note for Mars")).toHaveValue("the red one");
  await panel(page).getByRole("button", { name: "Remove Titan" }).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(heart(page, TITAN)).toHaveAttribute("aria-pressed", "false");
  await expect(panel(page).getByRole("status")).toHaveText("Removed Titan.");
});

test("Japanese: the names, the headings and the date label follow the page", async ({ page }) => {
  await ready(page, "?lang=ja");
  await heart(page, MARS).click();
  await expect(heart(page, MARS)).toHaveAttribute("aria-label", "「火星」をお気に入りから外す");
  await expect(panel(page).locator("h2")).toHaveText("お気に入り");
  await expect(panel(page).locator("h3")).toHaveText(["惑星と衛星"]);
  await expect(rows(page).first()).toContainText("火星");
  await expect(rows(page).first().locator("time")).toContainText("追加した日");
});

test("French puts a non-breaking space before the colon of the date label", async ({ page }) => {
  await ready(page);
  await heart(page, MARS).click();
  await page.evaluate(() => { document.documentElement.lang = "fr"; });
  await expect.poll(() => rows(page).first().locator("time").evaluate((el) => /\S\u00a0: \d/.test(el.textContent))).toBe(true);
});

test("export is a favourites file, import takes it back, and a file that is not one is said so", async ({ page }) => {
  await ready(page);
  await heart(page, MARS).click();
  await heart(page, M31).click();
  const [download] = await Promise.all([page.waitForEvent("download"), panel(page).getByRole("button", { name: "Export" }).click()]);
  expect(download.suggestedFilename()).toBe("kazoku-favourites.json");
  const text = await (await import("node:fs/promises")).readFile(await download.path(), "utf8");
  const file = JSON.parse(text);
  expect(file.version).toBe(1);
  expect(file.items.map((one) => one.id).sort()).toEqual([M31, MARS].sort());
  await panel(page).getByRole("button", { name: "Remove all" }).click();
  await expect(panel(page).locator(".empty")).toBeVisible();
  await panel(page).locator("input[type=file]").setInputFiles({ name: "f.json", mimeType: "application/json", buffer: Buffer.from(text) });
  await expect(rows(page)).toHaveCount(2);
  await expect(panel(page).getByRole("status")).toHaveText("Imported 2 favourites.");
  await panel(page).locator("input[type=file]").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("nope") });
  await expect(panel(page).getByRole("status")).toHaveText("That file is not a list of favourites.");
  await expect(rows(page)).toHaveCount(2);
});

test("a favourite is still there after a reload, and a change in another tab arrives here", async ({ page, context }) => {
  await ready(page);
  await heart(page, MARS).click();
  await page.reload();
  await expect(heart(page, MARS)).toHaveAttribute("aria-pressed", "true");
  const other = await context.newPage();
  await other.goto("/favourites.html");
  await expect(heart(other, MARS)).toHaveAttribute("aria-pressed", "true");
  await heart(other, TITAN).click();
  await expect(heart(page, TITAN)).toHaveAttribute("aria-pressed", "true");
  await expect(rows(page)).toHaveCount(2);
});

test("a link that is not http, https or relative makes no link in the list", async ({ page }) => {
  await ready(page);
  await page.evaluate(() => {
    localStorage.setItem("kazoku-demo-favourites", JSON.stringify({ version: 1, items: [{ id: "a:body:x", title: "Unsafe", href: "javascript:alert(1)", added: "2026-01-01T00:00:00Z" }, { id: "a:body:y", title: "Fine", href: "/fine.html", added: "2026-01-02T00:00:00Z" }] }));
  });
  await page.reload();
  await expect(rows(page)).toHaveCount(2);
  await expect(panel(page).locator("li a")).toHaveCount(1);
  await expect(panel(page).locator("li a")).toHaveAttribute("href", "/fine.html");
});

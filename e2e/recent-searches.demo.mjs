import { expect, test } from "@playwright/test";
import { least } from "./least.mjs";

test("saves submitted searches, filters history, and replays a pick", async ({ page }) => {
  await page.goto("/recent-searches.html");
  const input = page.locator("#query");
  const recent = page.locator("kazoku-recent-searches");
  const rows = recent.locator(".pick");

  await input.fill("not submitted");
  await page.reload();
  await input.focus();
  await expect(rows).toHaveCount(0);
  for (const text of ["pine", "cedar", "cypress", "PINE"]) {
    await input.fill(text);
    if (text === "cypress") await page.getByRole("button", { name: "Search", exact: true }).click();
    else await input.press("Enter");
  }

  await page.reload();
  await input.focus();
  await expect(rows).toHaveText(["PINE", "cypress", "cedar"]);
  await input.fill("cy");
  await expect(rows).toHaveText(["cypress"]);
  await page.evaluate(() => {
    document.addEventListener("kazoku-recentpick", ({ detail }) => {
      document.getElementById("results").dataset.pick = detail.text;
    }, { once: true });
  });
  await rows.first().click();
  await expect(input).toHaveValue("cypress");
  await expect(page.locator("#results")).toHaveText("Japanese cypress");
  await expect(page.locator("#results")).toHaveAttribute("data-pick", "cypress");
  await expect(rows).toHaveCount(0);
  await input.fill("");
  await expect(rows).toHaveText(["cypress", "PINE", "cedar"]);

  await page.evaluate(() => document.querySelector("kazoku-recent-searches").setAttribute("store-key", "another-site"));
  await expect(rows).toHaveCount(0);
  await page.evaluate(() => document.querySelector("kazoku-recent-searches").setAttribute("store-key", "kazoku-demo-recent-searches"));
  await expect(rows).toHaveText(["cypress", "PINE", "cedar"]);
});

test("keyboard actions, accessible buttons, theme and language", async ({ page }) => {
  await page.goto("/recent-searches.html");
  const input = page.locator("#query");
  const recent = page.locator("kazoku-recent-searches");
  const panel = recent.locator("section");
  const picks = recent.locator(".pick");
  const active = recent.locator("[data-active]");
  await page.evaluate(() => {
    const history = document.querySelector("kazoku-recent-searches");
    document.getElementById("results").dataset.changes = "[]";
    history.addEventListener("kazoku-recentchange", ({ detail }) => {
      const out = document.getElementById("results");
      const changes = JSON.parse(out.dataset.changes);
      changes.push(detail);
      out.dataset.changes = JSON.stringify(changes);
    });
    history.setAttribute("max", "3");
    for (const text of ["maple", "cypress", "cedar", "pine"]) history.remember(text);
  });
  await input.focus();
  await expect(picks).toHaveText(["pine", "cedar", "cypress"]);
  await input.press("ArrowUp");
  await expect(active).toHaveText("cypress");
  await input.press("ArrowDown");
  await expect(active).toHaveText("pine");
  await input.press("Delete");
  await expect(active).toHaveText("cedar");
  await input.press("Enter");
  await expect(page.locator("#results")).toHaveText("Japanese cedar");
  await input.fill("");
  await input.press("Escape");
  await expect(panel).toBeHidden();
  await input.press("ArrowDown");

  const remove = recent.getByRole("button", { name: "Remove cypress from recent searches" });
  const clear = recent.getByRole("button", { name: "Clear all" });
  for (const button of [picks.first(), remove, clear]) {
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(await least(page));
    expect(box?.height).toBeGreaterThanOrEqual(await least(page));
  }
  await remove.click();
  await expect(picks).toHaveText(["cedar"]);
  await input.press("Tab");
  await expect(picks.first()).toBeFocused();
  await picks.first().press("Escape");
  await expect(input).toBeFocused();
  await expect(panel).toBeHidden();

  await page.evaluate(() => {
    document.documentElement.lang = "ja";
    document.documentElement.dataset.theme = "dark";
  });
  await input.press("ArrowDown");
  await expect(recent.getByRole("region", { name: "最近の検索" })).toBeVisible();
  await expect(panel).toHaveCSS("background-color", "rgb(29, 32, 30)");
  await recent.evaluate((element) => element.setAttribute("theme", "light"));
  await expect(panel).toHaveCSS("background-color", "rgb(251, 248, 241)");
  await recent.getByRole("button", { name: "すべて消去" }).click();
  await expect(panel).toBeHidden();
  const changes = JSON.parse(await page.locator("#results").getAttribute("data-changes"));
  expect(changes.slice(-3)).toEqual([
    { items: ["cedar", "cypress"], reason: "remove" },
    { items: ["cedar"], reason: "remove" },
    { items: [], reason: "clear" },
  ]);
  await page.reload();
  await input.focus();
  await expect(panel).toBeHidden();
});

import { expect, test } from "@playwright/test";

test("ruby renders inline and updates when its text, reading and split change", async ({ page }) => {
  await page.route("**/ruby-test.html", (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>Furigana</title>
      <p><kazoku-ruby lang="ja" text="家紋" reading="かもん"></kazoku-ruby></p>
      <script type="module" src="/dist/ruby/define.js"></script>`,
  }));
  await page.goto("/ruby-test.html");
  const element = page.locator("kazoku-ruby");
  const reading = element.locator("ruby > rt");
  await expect(reading).toHaveText("かもん");
  await expect(reading).toBeVisible();

  await element.evaluate((node) => {
    node.setAttribute("text", "火山");
    node.setAttribute("reading", "かざん");
    node.parts = [{ char: "火", reading: "か" }, { char: "山", reading: "ざん" }];
  });
  await expect(reading).toHaveText(["か", "ざん"]);

  await element.evaluate((node) => node.removeAttribute("reading"));
  await expect(reading).toHaveCount(0);
  await expect(element).toHaveText("火山");
});

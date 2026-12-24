// <kazoku-options-window>: drag, snap, collapse, help, a phone sheet, and the same content in the shelf frame.
import { expect, test } from "@playwright/test";

const win = (page) => page.locator("#win");
const title = (page) => win(page).locator('[data-act="title"]');

async function buttonsClear(page) {
  const boxes = await win(page).locator("button").evaluateAll((all) => all.map((node) => {
    const box = node.getBoundingClientRect();
    return { text: node.textContent ?? "", x: box.x, y: box.y, r: box.right, b: box.bottom };
  }));
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const c = boxes[j];
      const hit = a.x < c.r - 1 && c.x < a.r - 1 && a.y < c.b - 1 && c.y < a.b - 1;
      expect(hit, `${a.text} overlaps ${c.text}`).toBe(false);
    }
  }
}

test("a drag snaps to a corner, Escape folds it, and the chip opens it again", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("phone"), "a phone shows a sheet, which does not drag");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto("/options.html");
  await expect(title(page)).toHaveText("Planet options");
  await expect(win(page)).toHaveAttribute("open", "");
  await expect(win(page)).toContainText("Turn speed");
  await expect(page.locator('#win .opts button[aria-pressed="true"]')).toHaveCount(3);
  const plain = await page.locator("#win .opts button").evaluateAll((all) => all.filter((node) => getComputedStyle(node).appearance !== "none" || Number.parseFloat(getComputedStyle(node).borderRadius) < 8).length);
  expect(plain).toBe(0);
  const icons = await win(page).locator('[data-act="help"], [data-act="fold"]').evaluateAll((all) => all.map((node) => { const box = node.getBoundingClientRect(); return [box.width, box.height]; }));
  expect(icons.length).toBe(2);
  for (const [width, height] of icons) {
    expect(width).toBeLessThanOrEqual(32);
    expect(height).toBeLessThanOrEqual(32);
    expect(width).toBeGreaterThanOrEqual(24);
    expect(height).toBeGreaterThanOrEqual(24);
  }

  const start = await win(page).evaluate((el) => ({ left: el.offsetLeft, top: el.offsetTop }));
  const bar = await title(page).boundingBox();
  await page.mouse.move(bar.x + 30, bar.y + 24);
  await page.mouse.down();
  await page.mouse.move(bar.x + 30 - start.left - 80, bar.y + 24 - start.top - 80, { steps: 10 });
  await page.mouse.up();
  await expect(win(page)).toHaveAttribute("data-snap", "tl");
  expect(await win(page).evaluate((el) => el.style.left)).toBe("0px");
  expect(await win(page).evaluate((el) => el.style.top)).toBe("0px");
  await expect(page).toHaveURL(/place=tl/);

  await title(page).focus();
  const top = await win(page).evaluate((el) => el.offsetTop);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  expect(await win(page).evaluate((el) => el.offsetTop)).toBeGreaterThan(top + 20);

  await win(page).locator('[data-act="help"]').click();
  await expect(win(page).locator(".help-panel")).toBeVisible();
  await buttonsClear(page);
  await expect(win(page).locator(".gestures")).toContainText("Shift and a drag");
  await expect(page.locator('#win [slot="help"]')).toBeVisible();
  const help = await page.locator('#win [slot="help"]').evaluate((node) => {
    const style = getComputedStyle(node);
    return { list: style.listStyleType, size: style.fontSize };
  });
  expect(help.list).toBe("none");
  expect(Number.parseFloat(help.size)).toBeLessThanOrEqual(13);
  await title(page).focus();
  await page.keyboard.press("Escape");
  await expect(win(page).locator(".help-panel")).toBeHidden();
  await expect(page.locator('#win [slot="help"]')).toBeHidden();
  await title(page).focus();
  await page.keyboard.press("Escape");
  await expect(win(page)).not.toHaveAttribute("open", "");
  await expect(page.locator("[data-testid=body]")).toBeHidden();
  await expect(page).toHaveURL(/open=off/);
  await title(page).click();
  await expect(win(page)).toHaveAttribute("open", "");
  await expect(page.locator("[data-testid=body]")).toBeVisible();
  expect(errors).toEqual([]);
});

test("with start=folded the window is its title chip until it is opened, and the address keeps it open", async ({ page }) => {
  const add = () => page.evaluate(() => {
    const extra = document.createElement("kazoku-options-window");
    for (const [name, value] of Object.entries({ id: "extra", title: "Ship picker", start: "folded", address: "", "address-keys": "open:picker,place:at" })) extra.setAttribute(name, value);
    extra.innerHTML = "<p>All the ships</p>";
    document.getElementById("shelf-stage").append(extra);
  });
  const extra = page.locator("#extra");
  const chip = extra.locator('[data-act="title"]');
  await page.goto("/options.html");
  await add();
  await expect(extra).not.toHaveAttribute("open", "");
  await expect(extra.locator("p", { hasText: "All the ships" })).toBeHidden();
  await expect(page).not.toHaveURL(/picker=/);

  await chip.click();
  await expect(extra).toHaveAttribute("open", "");
  await expect(page).toHaveURL(/picker=on/);
  await page.reload();
  await add();
  await expect(extra).toHaveAttribute("open", "");

  await chip.focus();
  await page.keyboard.press("Escape");
  await expect(extra).not.toHaveAttribute("open", "");
  await expect(page).not.toHaveURL(/picker=/);
});

test("a folded window opens again by a tap or a key, on a phone and in the shelf too, and its two buttons answer the keyboard", async ({ page }) => {
  await page.goto("/options.html");
  for (const id of ["#win", "#shelf"]) {
    const one = page.locator(id);
    const name = one.locator('[data-act="title"]');
    await one.locator('[data-act="fold"]').click();
    await expect(one).not.toHaveAttribute("open", "");
    await name.click();
    await expect(one).toHaveAttribute("open", "");
    await one.locator('[data-act="help"]').press("Enter");
    await expect(one.locator(".help-panel")).toBeVisible();
    await one.locator('[data-act="fold"]').press("Enter");
    await expect(one).not.toHaveAttribute("open", "");
    await expect(name).toHaveRole("button");
    await name.press("Enter");
    await expect(one).toHaveAttribute("open", "");
    await name.press("Space");
    await expect(one).not.toHaveAttribute("open", "");
  }
});

test("the shelf frame shows the same content, docked to the right", async ({ page }, testInfo) => {
  await page.goto("/options.html");
  const shelf = page.locator("#shelf");
  await expect(shelf).toContainText("Turn speed");
  await expect(win(page)).toContainText("Turn speed");
  await expect(shelf).toHaveAttribute("data-variant", "shelf");
  await expect(shelf).toHaveAttribute("data-presentation", "edge");
  await expect(win(page)).toHaveAttribute("data-presentation", "float");
  const globe = await page.locator("#globe").boundingBox();
  expect(Math.abs(globe.width - globe.height)).toBeLessThan(2);
  if (testInfo.project.name.includes("phone")) return;
  const stage = await page.locator("#shelf-stage").boundingBox();
  const box = await shelf.boundingBox();
  expect(Math.abs(box.x + box.width - (stage.x + stage.width))).toBeLessThan(4);
});

test("on a phone the card is a sheet at the bottom", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("desk"), "the sheet is the phone frame");
  await page.goto("/options.html");
  await expect(win(page)).toHaveClass(/sheet/);
  const stage = await page.locator("#stage").boundingBox();
  const box = await win(page).boundingBox();
  expect(box.y + box.height).toBeGreaterThan(stage.y + stage.height - 24);
  expect(box.y).toBeGreaterThan(stage.y + 40);
});

test("Japanese labels follow the page", async ({ page }) => {
  await page.goto("/options.html");
  await page.locator("kazoku-language-picker .opener").click();
  await page.locator('kazoku-language-picker button[data-v="ja"]').click();
  await expect(win(page).locator('[data-act="fold"]')).toHaveAttribute("aria-label", "折りたたむ");
  await expect(win(page).locator('[data-act="help"]')).toHaveAttribute("aria-label", "ヘルプ");
  await page.locator("#win").locator('[data-act="help"]').click();
  await expect(win(page)).toContainText("ひねり");
  await buttonsClear(page);
});

test("a dark theme paints the card dark", async ({ page }) => {
  await page.goto("/options.html");
  await win(page).evaluate((el) => el.setAttribute("theme", "dark"));
  const bg = await win(page).locator(".frame").evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toBe("rgb(255, 255, 255)");
});

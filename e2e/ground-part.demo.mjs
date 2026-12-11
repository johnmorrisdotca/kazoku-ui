import { expect, test } from "@playwright/test";
import { dragBy, partMovedBy } from "../templates/e2e-ground.mjs";

// partMovedBy follows a named part of a view that turns about its own middle: here a marker on a turntable, which a drag swings round the middle, and a page whose marker never moves.
const PAGE = `<!doctype html><meta charset="utf-8"><body style="margin:0">
<div id="view" style="position:relative;width:400px;height:300px;touch-action:none;background:#ddd"><div id="marker" style="position:absolute;left:300px;top:130px;width:20px;height:20px;background:#c00"></div></div>
<script>
const view = document.getElementById("view"), marker = document.getElementById("marker");
let down = null, angle = 0;
view.addEventListener("pointerdown", (e) => { down = e.clientX; angle = Number(view.dataset.angle || 0); });
addEventListener("pointermove", (e) => {
  if (down === null || location.hash === "#still") return;
  const a = angle + (e.clientX - down) * 0.3;
  view.dataset.angle = String(a);
  const r = 100, rad = (a * Math.PI) / 180;
  marker.style.left = 190 + r * Math.cos(rad) + "px";
  marker.style.top = 140 + r * Math.sin(rad) + "px";
});
addEventListener("pointerup", () => { down = null; });
</script>`;

test.beforeEach(async ({ page }) => {
  await page.route("**/ground-part.html", (route) => route.fulfill({ contentType: "text/html", body: PAGE }));
});

test("a part off the axis says which way a turntable went, and how far", async ({ page }) => {
  await page.goto("/ground-part.html");
  const moved = await partMovedBy(page, page.locator("#marker"), () => dragBy(page, page.locator("#view"), 60, 0));
  expect(moved.y, "swung down by the angle the drag asked for").toBeGreaterThan(8);
  expect(moved.x).toBeLessThan(0);
});

test("a part that does not move comes back as 0,0 when the time is up, rather than hanging", async ({ page }) => {
  await page.goto("/ground-part.html#still");
  const moved = await partMovedBy(page, page.locator("#marker"), () => dragBy(page, page.locator("#view"), 60, 0), { timeout: 400 });
  expect(moved).toEqual({ x: 0, y: 0 });
});

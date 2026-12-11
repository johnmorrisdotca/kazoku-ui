import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

// The docs-site browser test's openMenu is a family template file that cannot be imported (it registers tests), so its function is read out of the source and run against a page that upgrades its Menu late.
const text = readFileSync(new URL("../templates/docs-site.demo.mjs", import.meta.url), "utf8");
const source = /const openMenu = (async \(page\) => \{[\s\S]*?\n\});/.exec(text)?.[1];
assert.ok(source, "openMenu is in the template");
const openMenu = new Function(`return ${source}`)() as (page: unknown) => Promise<void>;

type Setup = { host: boolean; upgradesAfter: number | null; expanded?: boolean };
const pageWith = ({ host, upgradesAfter, expanded }: Setup) => {
  const born = Date.now();
  const clicks: number[] = [];
  const ready = (): boolean => upgradesAfter !== null && Date.now() - born >= upgradesAfter;
  const opener = {
    count: async () => (ready() ? 1 : 0),
    getAttribute: async () => (expanded ? "true" : "false"),
    click: async () => void clicks.push(Date.now() - born),
    waitFor: async ({ timeout }: { state: string; timeout: number }) => {
      const end = Date.now() + Math.min(timeout, 300);
      while (!ready()) {
        if (Date.now() > end) throw new Error("timeout");
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
    },
  };
  const hostLocator = { count: async () => (host ? 1 : 0) };
  return { clicks, page: { locator: (selector: string) => (selector.endsWith("button.opener") ? opener : hostLocator) } };
};

test("openMenu waits for a Menu that upgrades after the page loads, then opens it", async () => {
  const { page, clicks } = pageWith({ host: true, upgradesAfter: 80 });
  await openMenu(page);
  assert.equal(clicks.length, 1);
  assert.ok(clicks[0]! >= 80, "it clicked only once the opener was there");
});

test("openMenu leaves an open Menu alone, and opens nothing on a page with no Menu or whose Menu never draws", async () => {
  const open = pageWith({ host: true, upgradesAfter: 0, expanded: true });
  await openMenu(open.page);
  assert.deepEqual(open.clicks, []);
  const none = pageWith({ host: false, upgradesAfter: null });
  await openMenu(none.page);
  assert.deepEqual(none.clicks, []);
  const never = pageWith({ host: true, upgradesAfter: null });
  await openMenu(never.page);
  assert.deepEqual(never.clicks, []);
});

import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import { test } from "vitest";
import { Button, Input, Switch, ToggleGroup, type ToggleGroupProps, ToggleItem } from "../src/react/index.ts";

test("a button is a real button that sends no form, and a link keeps its address", () => {
  assert.match(html(h(Button, null, "Go")), /^<button[^>]*type="button"[^>]*class="kr-button"[^>]*>Go<\/button>$/);
  assert.match(html(h(Button, { type: "submit", className: "mine" }, "Go")), /type="submit".*class="kr-button mine"/);
  assert.match(html(h(Button, { asChild: true, variant: "primary" }, h("a", { href: "/x" }, "Go"))), /^<a [^>]*href="\/x"[^>]*>Go<\/a>$/);
});

test("a busy button cannot be pressed and says so", () => {
  assert.match(html(h(Button, { busy: true }, "Saving")), /aria-busy="true".*disabled=""/);
});

test("a single choice says which item is pressed, as the family's other rows of choices do", () => {
  const row = html(h(ToggleGroup, { type: "single", label: "Size", value: "b", onValueChange: () => undefined, children: undefined } satisfies ToggleGroupProps, ["a", "b"].map((value) => h(ToggleItem, { key: value, value }, value))));
  assert.match(row, /role="group"/);
  assert.equal((row.match(/aria-pressed="true"/g) ?? []).length, 1);
  assert.equal((row.match(/aria-pressed="false"/g) ?? []).length, 1);
  assert.doesNotMatch(row, /role="radio"|aria-checked/);
});

test("a switch is named by its words, and a field takes a class", () => {
  assert.match(html(h(Switch, { defaultChecked: true } as Parameters<typeof Switch>[0], "Sound")), /<label.*role="switch".*aria-checked="true".*Sound<\/span><\/label>/);
  assert.match(html(h(Input, { className: "wide" })), /class="kr-field wide"/);
});

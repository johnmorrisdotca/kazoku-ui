# Address state

Keeps choices in the page's address. It reads, writes and watches URL parameters with `replaceState`, so a reload, a copied link or a second tab comes back to the same choices and a choice adds nothing to the history.
It has no element and no DOM at import, so it imports on a server. The theme switch, the language picker and the view controls keep their choices through it.

```js
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const state = createAddressState({ defaults: { size: "m" } });

state.get("size");         // "l" from ?size=l, else the default "m"
state.set("size", "l");    // ?size=l; setting "m" (the default) takes it off again
state.set("name", null);   // takes ?name off
state.subscribe(({ key, value, previous, source }) => redraw(key, value));
```

## `createAddressState(options?)`

Options: `defaults` (a key's start: a value equal to it leaves the address, and `get` gives it when the address has none), `delay` (milliseconds a write waits, 250 by default, 0 writes at once), `host` (a stand-in for `window`, for a test).

| Method | |
|---|---|
| `get(key)` | The value as the page will have it: a change still waiting counts, else the address, else the default, else `null`. |
| `has(key)` | Whether the address (or a change waiting) holds the key. |
| `all()` | Every parameter as `get` sees them. |
| `set(key, value)`, `setMany({ ... })`, `remove(key)` | A string or number sets; `null`, `undefined` or the default takes off. Subscribers are called at once; the address is written after the delay. `setMany` is one write. |
| `subscribe(listener, keys?)` | Calls `listener` on every change made through any state on this page, and when the reader goes back or forward. `keys` limits it. Returns the function that stops it. |
| `flush()`, `destroy()` | Write what waits now; `destroy` also stops listening. |

A change is `{ key, value, previous, source }`: `value` and `previous` are what the address holds (`null` when the key is not there), and `source` is `set` or `navigation` (back or forward to another address).
A change that sets what the address already holds is not announced.

## Writes

The address is changed in place with `replaceState`. The path, the `#hash` and the order of the other parameters stay the same. Changes within the delay are one write, so a slider or a text box
stays under Safari's limit of a hundred changes in thirty seconds. If a write fails, the latest choice is written a second later. If that fails too, the console shows one warning, and there is no further try. On a page that cannot change its address (a sandboxed frame), nothing throws. When an element is removed from the page, it writes a choice that was still waiting.

## Smaller pieces

- `readParams(search?)` and `readParam(key, search?)`: the parameters of an address (the first of a repeated one).
- `applyParams(search, changes, defaults?)`: a search string with the changes made (`?a=1` or an empty string), the pure function behind every write.
- `readReadings`, `readingsParams`, `keepReadings`, `parseReadings` and `READINGS_KEY`: the family's readings switch (ふりがな, furigana), `?readings=on` in the address. See the [guide](guides/address-state.md).
- `createAddressWriter({ delay, host })`: `write(compute)`, `flush()`, `cancel()`. `compute` gets the search string when the write happens, and the latest of calls inside the delay is the one that runs. The view controls write
  their address through this, with the same quarter-second delay as before.

## The demo and the tests

`demo/address.html` is a name, a size and dots kept in the address beside the theme switch and the language picker, which share the state; it lists each change. `pnpm test:demo` tests it in Chromium and WebKit
at a phone's width and a desk's (`e2e/address-state.demo.mjs`): a plain address for the starting choices, a choice written and taken off again, Reset, a page opened on an address, other parameters kept, no history added,
back and forward followed, typing written once after a pause, a page that cannot change its address. Controls 44 px tall for a finger and 36 px with a mouse, light and dark. Unit tests in `test/address-state.test.ts` run it against a stand-in page.

# Address state

Stores choices in the page's address. It reads, writes and watches URL parameters with `replaceState`, so reloading, sharing the link or opening it in another tab restores the same choices, and changing one adds no history entry.
It has no element and does not touch the DOM at import, so you can import it on a server. The theme switch, the language picker and the view controls all store their choices through it.

```js
import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";

const state = createAddressState({ defaults: { size: "m" } });

state.get("size");         // "l" from ?size=l, else the default "m"
state.set("size", "l");    // ?size=l; setting "m" (the default) removes it again
state.set("name", null);   // removes ?name
state.subscribe(({ key, value, previous, source }) => redraw(key, value));
```

## `createAddressState(options?)`

Options:

- `defaults`: the default value of each key. A default value is left out of the address, and `get` returns it when the address has none.
- `delay`: how long a write waits, in milliseconds (250 by default; 0 writes immediately).
- `host`: a stand-in for `window`, for tests.

| Method | What it does |
|---|---|
| `get(key)` | Returns the pending change if there is one, else the value in the address, else the default, else `null`. |
| `has(key)` | Whether the address (or a pending change) has the key. |
| `all()` | Every parameter, as `get` would return it. |
| `set(key, value)`, `setMany({ ... })`, `remove(key)` | A string or number sets the parameter; `null`, `undefined` or the default removes it. Subscribers are called immediately, and the address is written after the delay. `setMany` writes once. |
| `subscribe(listener, keys?)` | Calls `listener` on every change made through any address state on this page, and when the user goes back or forward. `keys` limits which keys. Returns a function that unsubscribes. |
| `flush()`, `destroy()` | Write any pending change now; `destroy` also stops listening. |

A change is `{ key, value, previous, source }`. `value` and `previous` are the values in the address (`null` if the key is absent), and `source` is `set` or `navigation` (the user went back or forward).
Setting a value that the address already has notifies no one.

## Writes

The address is updated in place with `replaceState`, keeping the path, the `#hash` and the order of the other parameters. Changes made within the delay are written together, so a slider or text box
stays under Safari's limit of 100 changes in 30 seconds. A failed write is retried once, a second later; if that fails too, a warning appears in the console. A page that cannot change its address (a sandboxed frame) throws no error. Removing an element from the page writes any change it still has pending.

## Other functions

- `readParams(search?)` and `readParam(key, search?)` read the parameters of an address (for a repeated key, the first).
- `applyParams(search, changes, defaults?)` returns the search string with the changes applied (`?a=1`, or an empty string). Every write uses this pure function.
- `readReadings`, `readingsParams`, `keepReadings`, `parseReadings` and `READINGS_KEY` are for the family's furigana (ふりがな) switch, stored as `?readings=on`. See the [guide](guides/address-state.md).
- `createAddressWriter({ delay, host })` returns `write(compute)`, `flush()` and `cancel()`. `compute` receives the search string when the write happens, and only the last call within the delay runs. The view controls write
  their address through this, with the same quarter-second delay as before.

## The demo and the tests

`demo/address.html` stores a name, a size and dots in the address, beside a theme switch and a language picker that share the same state, and lists each change. `pnpm test:demo` tests it in Chromium and WebKit
at phone and desktop widths (`e2e/address-state.demo.mjs`): a clean address for the default choices, a choice written and removed, Reset, opening a page from an address, other parameters kept, no history entries added,
back and forward followed, typed text written once after a pause, and a page that cannot change its address. It also checks light and dark, and that controls are 44 px tall for touch and 36 px with a mouse. Unit tests in `test/address-state.test.ts` run against a stand-in page.

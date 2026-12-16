# TodoMVC bench harness

Internal tool. It measures any TodoMVC build the same way, so tilesAndButtons, React and plain DOM compare fairly. Its job is honest, repeatable numbers that show weak spots. Nothing is tuned for either side. Each weak spot becomes a tilesAndButtons ticket.

## Run

```
cd bench/todomvc/harness
npm install
npx playwright install chromium     # once, if Chromium is not installed yet
node run.mjs --all                  # every app found, writes results/<name>.json and results/summary.md
node run.mjs <name> <folder-or-url> # one build, writes results/<name>.json
node run.mjs fixture fixture        # self-test on the throwaway vanilla app in fixture/
```

`--all` looks for `../tilesandbuttons`, `../react/dist` and `../vanilla` (relative to this folder's parent, `bench/todomvc`) and skips a missing one. A folder is served on a local port with gzip on, like a production host. A URL is measured as is. Exit code is 0 only if every build passed the spec check.

One build takes about 40 seconds (3 Lighthouse runs are most of it).

## Method

Same machine, same Chromium (Playwright's), one build at a time, nothing else in parallel. Every measured load is a fresh browser context: empty cache, empty localStorage. The Chromium version, CPU, Node, Playwright and Lighthouse versions go into each JSON under `machine`. Numbers from different machines are not comparable.

1. **Spec check** (`spec.mjs`). A Playwright run of the TodoMVC behaviours the harness relies on: add on Enter (trim, ignore empty), count text, toggle, filters by click, selected link, toggle-all, edit by double-click, `.destroy`, clear completed, localStorage persistence after reload, hash routing on load and back button, and injection (payload text added, edited and reloaded must show as plain text: no `img`, `script` or `svg` in `.todo-list`, no dialog). It uses the standard markup (`.new-todo`, `.todo-list li`, `.toggle`, `.toggle-all`, `.filters a[href="#/active"]`, `.clear-completed`, `.todo-count`, `.edit`, `.destroy`). If any check fails, no numbers are recorded and the failures are listed.
2. **Size.** Bytes of the response bodies as transferred (gzip, as the server sent them), for JS and CSS, plus the number of requests until the network is idle. Header bytes are not counted.
3. **Lighthouse.** Performance category, mobile (Lighthouse defaults: emulated phone, simulated slow 4G, 4x CPU slowdown). Median of 3 runs, each in a new browser. Score, LCP, TBT, total transfer. The numbers are simulated, so they are stable but not real timings.
4. **Runtime.** 5 timed fresh loads, then 1 more load with a MutationObserver for the counts. The observer is not on in the timed loads because it would add cost that grows with the mutation count.
   - Load A (empty list): `add` 1,000 todos (set value, `input` event, then Enter as a browser does it: keydown, keypress unless keydown was cancelled, then `form.requestSubmit()` if the input is in a form and nothing cancelled, then keyup; in a tight loop in the page), `toggleAll`, `filterActive`, `filterCompleted`, `clearCompleted`. JS heap is read after `add`.
   - Load B (the 1,000 are added first, untimed): `addOne`, `toggleOne` (middle item), `editOne` (double-click, type, Enter), `deleteOne` (`.destroy`), then the Active filter is switched on (untimed) and `toggleOneActive` toggles the middle item.

## What each metric means

- **ms until DOM settled**: `performance.now()` in the page from before the action to the first animation frame at which the expected DOM state holds (for example 1,000 rows, or the item gone). A build that renders late just takes more frames. Median of 5, with min-max. Frames are about 16.7 ms apart, so small steps are quantized and noisy; read them as a rough size, not exact. `medianSyncMs` in the JSON is the script-only part, before the frame.
- **Mutation records**: MutationObserver records (childList, attributes, characterData, subtree of `body`). One `replaceChildren` of 1,000 rows is 2 records. **Nodes and attributes changed** counts the added and removed nodes plus each attribute or text change, so it shows how many nodes a record really touched. Records show whether a build touches only what changed; the node count shows full rebuilds.
- **Budget** (`config.mjs`): single-item steps and `addOne` allow at most 5 records. Whole-list steps allow changed items x 3 + 5 (3,005 for 1,000). A step over budget is flagged **OVER BUDGET** in the table and in a line under it. This is a flag for the report, not a failure.
- **JS heap**: `JSHeapUsedSize` from CDP `Performance.getMetrics` after a forced GC, right after the 1,000 adds, and at load for comparison. DOM nodes are listed with it.
- **Lighthouse transfer**: total bytes Lighthouse saw, all file types.

## Noise and limits

- Frame quantization and the OS scheduler move small steps by one or two frames between runs. The median of 5 and the min-max show it. Close the browser, editors and sync clients before a run.
- A fresh load each time means a cold JIT. That is what a new visitor gets, and it is the same for every build.
- Run all builds in one go on the same machine (`--all`) before comparing.
- Chromium only. No throttling for runtime steps, so a fast desktop hides costs a phone would show.

## Files

- `run.mjs`: CLI, machine info, results and Markdown table.
- `measure.mjs`: size, runtime and Lighthouse.
- `spec.mjs`: the spec check.
- `server.mjs`: static server with gzip.
- `config.mjs`: todo count and mutation budgets.
- `selftest.mjs`: proves the spec fails `fixture/unsafe.html` (innerHTML on the label) on the injection check, and the fast add path reaches 1,000 once each for both input styles (`fixture/index.html` keydown handler, `fixture/form.html` form submit). Run `node selftest.mjs`.
- `fixture/`: a tiny vanilla TodoMVC that follows the efficient DOM patterns. It is the harness self-test: `node run.mjs fixture fixture` must pass the spec and stay under every budget. `results/fixture.json` is its last run.
- `results/`: JSON per build and `summary.md` from the last `--all`. Lighthouse HTML reports are not kept.

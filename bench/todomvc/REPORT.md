# TodoMVC: tilesAndButtons vs React

The same app, TodoMVC, built twice: once with tilesAndButtons (native Custom Elements, no build step) and once with React 19 (Vite, React Compiler). Both pass the same behaviour check. One harness measures both. This page has the method, the numbers, where each side wins, and the limits.

Every number links to the raw JSON in [harness/results](harness/results). Nothing here is estimated. A metric that could not be measured says so.

## Result

Measured 2026-12-01. Raw output: [tilesandbuttons.json](harness/results/tilesandbuttons.json), [react.json](harness/results/react.json), [summary.md](harness/results/summary.md) (the harness's own table), [build-cost.json](harness/results/build-cost.json).

| | tilesAndButtons | React | Source |
|---|---:|---:|---|
| **Build cost** (billed, Sonnet, median of 2 runs) | $0.66 | $0.64 | [build-cost.json](harness/results/build-cost.json) |
| **Size**: JS + CSS gzip as served | 9.5 KiB (9,684 B) | 69.9 KiB (71,558 B) | `size` in each JSON |
| Size: requests on first load | 7 | 3 | `size.requests` |
| **Load** (Lighthouse mobile, median of 3): score | 100 | 100 | `lighthouse.median` |
| Load: LCP | 952 ms | 1,237 ms | `lighthouse.median.lcpMs` |
| Load: TBT | 0 ms | 0 ms | `lighthouse.median.tbtMs` |
| Load: total transfer | 11.8 KiB | 70.8 KiB | `lighthouse.median.transferBytes` |
| **Runtime**, 1,000 todos: add all 1,000 | 69.7 ms (66.2-90.8) | 637.4 ms (544-984.5) | `runtime.steps.add` |
| Runtime: toggle all | 21.6 ms (20.4-25.3) | 49.8 ms (37.4-72.9) | `runtime.steps.toggleAll` |
| Runtime: filter Active | 26.8 ms (24.1-35.3) | 40.1 ms (26.6-49) | `runtime.steps.filterActive` |
| Runtime: filter Completed | 25.9 ms (25.3-33.6) | 53.5 ms (44-81.9) | `runtime.steps.filterCompleted` |
| Runtime: clear completed | 5.6 ms (5.2-11.2) | 8.4 ms (5.8-12.8) | `runtime.steps.clearCompleted` |
| Runtime: add one | 3.9 ms (3.5-4.3) | 31.8 ms (29.3-32.7) | `runtime.steps.addOne` |
| Runtime: toggle one | 7.4 ms (3.1-13.9) | 4.9 ms (4.6-6.3) | `runtime.steps.toggleOne` |
| Runtime: edit one | 11.0 ms (6.6-16.2) | 11.3 ms (9.1-16.7) | `runtime.steps.editOne` |
| Runtime: delete one | 8.8 ms (6.7-10.3) | 10.1 ms (4-12.6) | `runtime.steps.deleteOne` |
| Runtime: toggle one while filtered | 7.5 ms (4.7-8.5) | 7.8 ms (6.2-14.9) | `runtime.steps.toggleOneActive` |
| **Memory**: JS heap after 1,000 adds | 1.72 MB | 5.24 MB | `runtime.heapAfterAddMB` |
| Memory: DOM nodes after 1,000 adds | 16,132 | 6,064 | `runtime.domNodesAfterAdd` |
| DOM changes for toggle one (records / nodes and attributes) | 4 / 5 | 12 / 12 | `runtime.steps.toggleOne` |
| DOM changes for add one | 3 / 4 | 13 / 13 | `runtime.steps.addOne` |
| **Agent build**: first-try pass of the behaviour check | 1 of 3 | 3 of 3 | [build-cost.json](harness/results/build-cost.json) |
| Agent build: context at end of run | about 81k-82k tokens | about 70k-71k tokens | [build-cost.json](harness/results/build-cost.json) |

Runtime cells are the median of 5 fresh loads, with min-max in brackets, in milliseconds until the DOM shows the expected state.

## Where each wins

tilesAndButtons wins:

- **Size.** About 7x less JS + CSS over the wire (9.5 vs 69.9 KiB).
- **Bulk work.** Adding 1,000 todos is about 9x faster (69.7 vs 637.4 ms). Toggle all, filter Completed and add one are also faster, with ranges that do not overlap. Filter Active is faster by median but its ranges overlap.
- **Touching only what changed.** A toggle is 4 DOM records, React's is 12. Adding one todo is 3 against 13.
- **Memory.** About a third of the JS heap after 1,000 adds (1.72 vs 5.24 MB).
- **First paint.** LCP is 285 ms lower in Lighthouse's simulated mobile run.

React wins:

- **Requests.** 3 against 7. tilesAndButtons ships unbundled modules, so each file is a request. A bundler would close this gap; this bench does not use one.
- **DOM size.** 6,064 nodes against 16,132 for 1,000 todos. Each tilesAndButtons row carries more nodes.
- **Clear completed in DOM records.** 2 records against 1,003. The time is still close (5.6 vs 8.4 ms).
- **First-try correctness of the agent-built app.** React passed the behaviour check on the first try in 3 of 3 builds, tilesAndButtons in 1 of 3.
- **Smaller context.** The tilesAndButtons build reads its own docs and package source, about 6k tokens more.

Ties, within the noise of the measurement:

- **Build cost.** $0.66 vs $0.64 (12-01 runs; the 12-06 rerun below came out $0.48 vs $0.84).
- **Lighthouse score** (100 both) and **TBT** (0 ms both).
- **Toggle one** (7.4 vs 4.9 ms, ranges overlap and single steps are quantized to frames), **edit one**, **delete one** and **toggle one while filtered**.

## Agent build rerun, 2026-12-06

Four new agent builds, two per stack, to measure coding time, which the 12-01 runs did not record. The builds themselves are not committed; the apps above stay the measured ones. Figures: [timed-2026-12-06.json](harness/results/timed-2026-12-06.json).

| | tilesAndButtons | React | Source |
|---|---:|---:|---|
| **Coding time** (agent, median of 2) | 4.2 min (3.8, 4.6) | 9.7 min (11.4, 8.0) | agent `duration_ms` |
| **Build cost** (billed, Sonnet, median of 2) | $0.48 (0.52, 0.43) | $0.84 (0.89, 0.79) | cost.mjs on the run logs |
| Agent turns | 15, 14 | 32, 32 | cost.mjs |
| Output tokens | 15.8k, 14.6k | 24.5k, 22.4k | cost.mjs |
| Context at end of run | 77k, 71k tokens | 88k, 83k tokens | cost.mjs |
| Spec check passed at the end | 2 of 2 | 2 of 2 | agent report |
| **Build step** (Vite, 3 runs) | none | 2.4 s (2.75, 2.37, 2.27) | `npm run build` |
| **Install** (fresh `npm ci`) | 1.9 s, 109 kB | 11.7 s, 95 MB | `node_modules` on disk |

What the cost went to (cost.mjs breakdown):

- **Turns drive cost.** Every turn re-reads the whole context from the cache. React's builds took about twice the turns, so they re-read 2.0M-2.1M tokens against 0.77M-0.86M.
- **React's extra turns** went to shell and build loops ($0.23-0.26 per run) and tests and lint ($0.20-0.21). Vite 7 and 8 need Node 22.12 or newer and this machine has 22.11, so both React builds hit "Cannot find native binding" and fell back to Vite 6. Both also had to fix a slow first version (saving on every change, rows without `memo`).
- **tilesAndButtons' slowdown** was a docs-versus-package gap: `keyed.js` (`syncList`) is in the docs on `main` but not in the published 0.1.0 package, and 0.1.0 calls lowercase handlers (`onclick`) where the docs say `onClick`. Both builds wrote their own small keyed sync.
- **Fixed start-up context.** Each agent starts at about 36k tokens (Claude Code's system prompt, tool list, CLAUDE.md, memory) before reading anything. It costs both stacks the same, about $0.20 per run, so it narrows the visible difference.

Method: a fresh Sonnet subagent per build, in its own git worktree from `main` with empty app folders, given [prompt.md](prompt.md) with one STACK section kept. Coding time is the agent's own `duration_ms`, from start to its final report, including its own checks and commit. Cost uses the same parser and price file as the 12-01 runs. Limits: two runs per stack from one day, one machine; React's time includes the Node version detour, which a machine with Node 22.12 or newer may skip. "Spec check passed at the end" is not first-try: the agents ran the harness and fixed what it found.

## Method

Machine, from the raw JSON `machine` field: Intel Core i7-10875H @ 2.30 GHz (16 threads), 32 GB, Windows 11 (10.0.26300), Chromium 159.0.8154.6 (Playwright 1.65.1), Lighthouse 12.8.2, Node 22.11.0. React 19.3.1, Vite 8.4.0, React Compiler 1.0.0. tilesAndButtons components and theme 0.1.0. Numbers from another machine are not comparable.

- **Same check first.** A Playwright spec runs the TodoMVC behaviours (add, count, toggle, filters, toggle-all, edit, destroy, clear completed, persistence, hash routing). Both builds passed (`spec` in each JSON). A build that fails records no numbers.
- **Served like production.** Each build is a static folder served locally with gzip on. Size is the response body bytes as sent, header bytes not counted.
- **Fresh state.** Every measured load is a new browser context with an empty cache and empty storage. One build at a time, nothing else running.
- **Load.** Lighthouse performance category, mobile defaults (emulated phone, simulated slow 4G, 4x CPU slowdown), median of 3. The values are simulated, so they are stable but are not real timings.
- **Runtime.** 5 timed loads, no throttling. Each step is timed from before the action to the first animation frame in which the expected DOM state holds. Frames are about 16.7 ms apart, so small steps are rough. The DOM-change counts come from one extra load with a MutationObserver, which is not on during the timed loads.
- **Build cost.** The billed cost of the agent run that wrote each app, from the Claude Code run logs, de-duplicated per API message with the cost parser in the tilesDeck bench. Same prompt, same model (Sonnet), 2 cost runs per stack, median reported. This is recorded from the original runs and not re-measured here, and the raw run logs are not kept in this repository. [build-cost.json](harness/results/build-cost.json) holds the figures.

Full harness method: [harness/README.md](harness/README.md).

## Rerun

```
cd react && npm ci && npm run build && cd ..
cd tilesandbuttons && npm ci && cd ..
cd harness && npm install && npx playwright install chromium
node run.mjs --all
```

This writes `harness/results/react.json`, `tilesandbuttons.json` and `summary.md`, which is the table above. Expect the same sizes and DOM-change counts. Timings move by a few percent between runs; close the browser, editors and sync clients first. On a machine where Vite fails with "Cannot find native binding", install the matching `@rolldown/binding-*` package for your platform and rerun the build (an npm optional-dependency bug).

## Limits

- **A todo app is small.** It has one list, one input and a few filters. A large app mixes in routing, data fetching, forms and many component types. These numbers say nothing about how either side scales to that.
- **Two apps on one machine and one Chromium.** Load is the median of 3 Lighthouse runs and runtime the median of 5 loads. Differences under about 10 ms are noise.
- **The React app uses the React Compiler.** A hand-tuned React build, or one using a different state library, could do better on some steps.
- **Build cost is 2 runs per stack** from one day. A median of two is a rough number, and the cost parser's output is only as good as the logs it read. First-try pass is 3 builds per stack.
- **Agent results depend on the prompt and the model.** They show what happened with this prompt and Sonnet, not a general rule.
- **No throttling for runtime steps.** A fast desktop hides costs a phone would show.
- **Chromium only.** Firefox and Safari were not measured.
- **Not measured:** accessibility, memory over a long session, real-network load, and bundle size with a bundler for the tilesAndButtons build.

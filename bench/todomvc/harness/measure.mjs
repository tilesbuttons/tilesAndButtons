// The three measurements: size, Lighthouse, runtime steps. Each starts from a fresh browser context.
import {createServer} from 'node:net';
import {chromium} from 'playwright';
import lighthouse from 'lighthouse';
import {MUTATION_BUDGET, TODO_COUNT} from './config.mjs';

export const RUNTIME_RUNS = 5;
export const LIGHTHOUSE_RUNS = 3;
// Steps on a fresh load that starts empty, then steps on a list of TODO_COUNT todos.
export const STEPS = ['add', 'toggleAll', 'filterActive', 'filterCompleted', 'clearCompleted'];
export const ITEM_STEPS = ['addOne', 'toggleOne', 'editOne', 'deleteOne', 'toggleOneActive'];
export const ALL_STEPS = [...STEPS, ...ITEM_STEPS];

export const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const round = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

/** Size: transferred body bytes of JS and CSS (gzip as the server sends it) and request count. */
export async function measureSize(browser, url) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  const pending = [];
  page.on('requestfinished', (req) => {
    pending.push(
      req.sizes().then((s) => ({type: req.resourceType(), url: req.url(), bytes: s.responseBodySize})),
    );
  });
  await page.goto(url, {waitUntil: 'networkidle'});
  await page.locator('.new-todo').waitFor();
  const responses = await Promise.all(pending);
  await context.close();
  const sum = (t) => responses.filter((r) => r.type === t).reduce((a, r) => a + r.bytes, 0);
  const js = sum('script');
  const css = sum('stylesheet');
  return {
    jsGzipBytes: js,
    cssGzipBytes: css,
    jsCssGzipBytes: js + css,
    totalTransferBytes: responses.reduce((a, r) => a + r.bytes, 0),
    requests: responses.length,
    files: responses.map((r) => ({type: r.type, bytes: r.bytes, url: r.url.replace(/^https?:\/\/[^/]+/, '')})),
  };
}

// Page side of one runtime step. Returns {ms (until DOM settled), syncMs (script only), mutations}.
// Settled = first animation frame at which the expected DOM state holds (async renderers just take longer).
// The MutationObserver is only attached on the counting run: it adds cost that would skew timing.
export function pageStep(page, name, observe) {
  return page.evaluate(
    async ({name, observe, n}) => {
      const $ = (s) => document.querySelector(s);
      const count = (s) => document.querySelectorAll(s).length;
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const enter = {key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true};
      // Types text into an input and presses Enter the way a browser does: keydown, then keypress unless
      // keydown was cancelled, then the implicit form submit (synthetic events never submit a form by
      // themselves) unless keypress was cancelled, then keyup.
      const typeEnter = (input, text) => {
        setValue.call(input, text);
        input.dispatchEvent(new Event('input', {bubbles: true}));
        const fire = (type) => input.dispatchEvent(new KeyboardEvent(type, enter));
        if (fire('keydown') && fire('keypress') && input.form) input.form.requestSubmit();
        fire('keyup');
      };
      const waitFor = async (get) => {
        for (let i = 0; i < 500; i++) {
          const v = get();
          if (v) return v;
          await new Promise((r) => setTimeout(r, 0));
        }
        throw new Error(`step ${name}: element never appeared`);
      };
      // State before the step, read outside the timed part. The target is the middle item.
      const lis = [...document.querySelectorAll('.todo-list li')];
      const before = {li: lis.length, checked: count('.todo-list .toggle:checked')};
      const mid = lis[lis.length >> 1];
      const actions = {
        add() {
          for (let i = 0; i < n; i++) typeEnter($('.new-todo'), `Todo ${i}`);
        },
        addOne: () => typeEnter($('.new-todo'), 'One more'),
        toggleOne: () => mid.querySelector('.toggle').click(),
        toggleOneActive: () => mid.querySelector('.toggle').click(),
        deleteOne: () => mid.querySelector('.destroy').click(),
        async editOne() {
          mid.querySelector('label').dispatchEvent(new MouseEvent('dblclick', {bubbles: true, cancelable: true}));
          typeEnter(await waitFor(() => mid.querySelector('.edit')), 'Edited');
        },
        toggleAll: () => $('.toggle-all').click(),
        filterActive: () => $('.filters a[href="#/active"]').click(),
        filterCompleted: () => $('.filters a[href="#/completed"]').click(),
        clearCompleted: () => $('.clear-completed').click(),
      };
      const done = {
        add: () => count('.todo-list li') === n && $('.new-todo').value === '',
        addOne: () => count('.todo-list li') === before.li + 1 && $('.new-todo').value === '',
        toggleOne: () => count('.todo-list .toggle:checked') === before.checked + 1,
        editOne: () => [...document.querySelectorAll('.todo-list label')].some((l) => l.textContent.trim() === 'Edited'),
        deleteOne: () => count('.todo-list li') === before.li - 1,
        toggleOneActive: () => count('.todo-list li') === before.li - 1,
        toggleAll: () => count('.todo-list .toggle:checked') === n,
        filterActive: () => count('.todo-list li') === 0,
        filterCompleted: () => count('.todo-list li') === n,
        clearCompleted: () => count('.todo-list li') === 0,
      };
      let mutations = 0; // MutationRecords
      let nodeChanges = 0; // nodes added or removed, plus attribute and text changes
      const tally = (records) => {
        for (const r of records) {
          mutations++;
          nodeChanges += r.type === 'childList' ? r.addedNodes.length + r.removedNodes.length : 1;
        }
      };
      let observer;
      if (observe) {
        observer = new MutationObserver(tally);
        observer.observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
      }
      const t0 = performance.now();
      const pending = actions[name]();
      if (pending) await pending;
      const syncMs = performance.now() - t0;
      const ms = await new Promise((resolve, reject) => {
        const tick = () => {
          const t = performance.now() - t0;
          if (done[name]()) return resolve(t);
          if (t > 15000) return reject(new Error(`step ${name} never reached its expected DOM state`));
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (observer) tally(observer.takeRecords());
      observer?.disconnect();
      return {ms, syncMs, mutations, nodeChanges};
    },
    {name, observe, n: TODO_COUNT},
  );
}

async function heapMB(cdp) {
  await cdp.send('HeapProfiler.collectGarbage');
  const {metrics} = await cdp.send('Performance.getMetrics');
  const m = Object.fromEntries(metrics.map((x) => [x.name, x.value]));
  return {heapUsedMB: m.JSHeapUsedSize / 1048576, domNodes: m.Nodes};
}

async function oneRuntimeRun(browser, url, observe) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  await cdp.send('Performance.enable');
  await page.goto(url, {waitUntil: 'networkidle'});
  await page.locator('.new-todo').waitFor();
  const baseline = await heapMB(cdp);
  const steps = {};
  let afterAdd;
  for (const name of STEPS) {
    steps[name] = await pageStep(page, name, observe);
    if (name === 'add') afterAdd = await heapMB(cdp);
  }
  await context.close();
  return {steps, baselineHeapMB: baseline.heapUsedMB, afterAdd};
}

// The single-item steps run on a list of TODO_COUNT todos built (untimed) by the add step.
async function oneItemRun(browser, url, observe) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(url, {waitUntil: 'networkidle'});
  await page.locator('.new-todo').waitFor();
  await pageStep(page, 'add', false);
  const steps = {};
  for (const name of ITEM_STEPS) {
    if (name === 'toggleOneActive') {
      // Untimed setup: switch to the Active filter and wait until the list shows only active todos.
      await page.locator('.filters a[href="#/active"]').click();
      await page.waitForFunction(() => {
        const left = Number(document.querySelector('.todo-count').textContent.match(/\d+/)[0]);
        return document.querySelectorAll('.todo-list li').length === left;
      });
    }
    steps[name] = await pageStep(page, name, observe);
  }
  await context.close();
  return steps;
}

/** Runtime: RUNTIME_RUNS timed fresh loads (no observer) plus one counting load (with observer). */
export async function measureRuntime(browser, url) {
  const runs = [];
  for (let i = 0; i < RUNTIME_RUNS; i++) runs.push(await oneRuntimeRun(browser, url, false));
  const counted = await oneRuntimeRun(browser, url, true);
  for (let i = 0; i < RUNTIME_RUNS; i++) Object.assign(runs[i].steps, await oneItemRun(browser, url, false));
  Object.assign(counted.steps, await oneItemRun(browser, url, true));
  const steps = {};
  for (const name of ALL_STEPS) {
    const ms = runs.map((r) => r.steps[name].ms);
    steps[name] = {
      medianMs: round(median(ms)),
      minMs: round(Math.min(...ms)),
      maxMs: round(Math.max(...ms)),
      medianSyncMs: round(median(runs.map((r) => r.steps[name].syncMs))),
      mutations: counted.steps[name].mutations,
      nodeChanges: counted.steps[name].nodeChanges,
      mutationBudget: MUTATION_BUDGET[name],
      overBudget: counted.steps[name].mutations > MUTATION_BUDGET[name],
    };
  }
  return {
    todoCount: TODO_COUNT,
    runs: RUNTIME_RUNS,
    steps,
    heapAfterAddMB: round(median(runs.map((r) => r.afterAdd.heapUsedMB)), 2),
    heapBaselineMB: round(median(runs.map((r) => r.baselineHeapMB)), 2),
    domNodesAfterAdd: median(runs.map((r) => r.afterAdd.domNodes)),
  };
}

const freePort = () =>
  new Promise((ok) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const {port} = s.address();
      s.close(() => ok(port));
    });
  });

/** Lighthouse mobile (its defaults: emulated phone, simulated slow 4G, 4x CPU slowdown), median of 3. */
export async function measureLighthouse(url) {
  const runs = [];
  for (let i = 0; i < LIGHTHOUSE_RUNS; i++) {
    const port = await freePort();
    const browser = await chromium.launch({args: [`--remote-debugging-port=${port}`]});
    try {
      const result = await lighthouse(url, {port, logLevel: 'error', output: 'json', onlyCategories: ['performance']});
      const a = result.lhr.audits;
      runs.push({
        score: Math.round(result.lhr.categories.performance.score * 100),
        lcpMs: round(a['largest-contentful-paint'].numericValue),
        tbtMs: round(a['total-blocking-time'].numericValue),
        transferBytes: a['total-byte-weight'].numericValue,
      });
    } finally {
      await browser.close();
    }
  }
  const med = (k) => median(runs.map((r) => r[k]));
  return {
    runs,
    median: {score: med('score'), lcpMs: med('lcpMs'), tbtMs: med('tbtMs'), transferBytes: med('transferBytes')},
  };
}

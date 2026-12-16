// TodoMVC benchmark harness CLI. See README.md.
//   node run.mjs <name> <folder-or-url>   measure one build
//   node run.mjs --all                    measure every app folder found, write results/summary.md
import {existsSync} from 'node:fs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import os from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {serve} from './server.mjs';
import {runSpec} from './spec.mjs';
import {ALL_STEPS, measureLighthouse, measureRuntime, measureSize} from './measure.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const RESULTS = join(here, 'results');

// App folders for --all, relative to the todomvc folder. A missing one is skipped.
const APPS = {
  tilesandbuttons: '../tilesandbuttons',
  react: '../react/dist',
  vanilla: '../vanilla',
};

const version = async (pkg) =>
  JSON.parse(await readFile(join(here, 'node_modules', pkg, 'package.json'), 'utf8')).version;

async function machine(browser) {
  const cpus = os.cpus();
  return {
    chromium: browser.version(),
    playwright: await version('playwright'),
    lighthouse: await version('lighthouse'),
    node: process.version,
    cpu: `${cpus[0].model.trim()} x${cpus.length}`,
    memoryGB: Math.round(os.totalmem() / 2 ** 30),
    os: `${os.type()} ${os.release()}`,
  };
}

/** Measures one build. `target` is a folder (served here with gzip) or an http(s) URL. */
export async function benchmark(name, target) {
  const isUrl = /^https?:\/\//.test(target);
  const server = isUrl ? null : await serve(resolve(target));
  const url = isUrl ? target : server.url;
  const browser = await chromium.launch();
  try {
    const result = {name, date: new Date().toISOString(), machine: await machine(browser)};
    result.spec = await runSpec(browser, url);
    if (!result.spec.passed) return result; // no numbers for a build that is not TodoMVC
    result.size = await measureSize(browser, url);
    result.runtime = await measureRuntime(browser, url);
    result.lighthouse = await measureLighthouse(url);
    return result;
  } finally {
    await browser.close();
    await server?.close();
  }
}

const kb = (b) => (b / 1024).toFixed(1);

export function table(results) {
  const ok = results.filter((r) => r.runtime);
  const row = (title, fn) => ({title, fn});
  const sections = [
    ['Size and load (Lighthouse mobile, median of 3)', [
      row('JS + CSS gzip (KB)', (r) => kb(r.size.jsCssGzipBytes)),
      row('Requests', (r) => r.size.requests),
      row('Lighthouse score', (r) => r.lighthouse.median.score),
      row('LCP (ms)', (r) => Math.round(r.lighthouse.median.lcpMs)),
      row('TBT (ms)', (r) => Math.round(r.lighthouse.median.tbtMs)),
      row('Lighthouse transfer (KB)', (r) => kb(r.lighthouse.median.transferBytes)),
    ]],
    [`Runtime with ${ok[0]?.runtime.todoCount} todos: median ms until DOM settled (min-max of ${ok[0]?.runtime.runs} loads)`, ALL_STEPS.map((s) =>
      row(s, (r) => {
        const x = r.runtime.steps[s];
        return `${x.medianMs} (${x.minMs}-${x.maxMs})`;
      }))],
    ['DOM mutation records / nodes and attributes changed, per step', ALL_STEPS.map((s) =>
      row(`${s} (budget ${ok[0]?.runtime.steps[s].mutationBudget})`, (r) => {
        const x = r.runtime.steps[s];
        return `${x.mutations} / ${x.nodeChanges}${x.overBudget ? ` **OVER BUDGET** (${x.mutations} > ${x.mutationBudget})` : ''}`;
      }))],
    ['Memory after adding todos', [
      row('JS heap after GC (MB)', (r) => r.runtime.heapAfterAddMB),
      row('JS heap at load (MB)', (r) => r.runtime.heapBaselineMB),
      row('DOM nodes', (r) => r.runtime.domNodesAfterAdd),
    ]],
  ];
  let md = '';
  if (ok.length) {
    for (const [title, rows] of sections) {
      md += `### ${title}\n\n| | ${ok.map((r) => r.name).join(' | ')} |\n|---|${ok.map(() => '---:').join('|')}|\n`;
      for (const {title: t, fn} of rows) md += `| ${t} | ${ok.map(fn).join(' | ')} |\n`;
      md += '\n';
    }
  }
  for (const r of ok) {
    const over = ALL_STEPS.filter((s) => r.runtime.steps[s].overBudget);
    if (over.length) md += `${r.name}: OVER BUDGET on ${over.map((s) => `${s} (${r.runtime.steps[s].mutations} > ${r.runtime.steps[s].mutationBudget})`).join(', ')}.

`;
  }
  for (const r of results.filter((x) => !x.runtime)) {
    const failed = r.spec.results.filter((c) => !c.ok).map((c) => `- ${c.name}: ${c.error}`);
    md += `${r.name}: spec check FAILED, no numbers.\n${failed.join('\n')}\n\n`;
  }
  const m = results[0]?.machine;
  if (m) md += `Machine: ${m.cpu}, ${m.memoryGB} GB, ${m.os}, Chromium ${m.chromium}, Lighthouse ${m.lighthouse}, Node ${m.node}.\n`;
  return md;
}

async function save(result) {
  await mkdir(RESULTS, {recursive: true});
  await writeFile(join(RESULTS, `${result.name}.json`), `${JSON.stringify(result, null, 2)}\n`);
}

const args = process.argv.slice(2);
const results = [];
if (args[0] === '--all') {
  for (const [name, rel] of Object.entries(APPS)) {
    const dir = resolve(here, rel);
    if (!existsSync(join(dir, 'index.html'))) {
      console.log(`skip ${name}: no index.html in ${dir}`);
      continue;
    }
    console.log(`measuring ${name} ...`);
    const r = await benchmark(name, dir);
    await save(r);
    results.push(r);
  }
  if (results.length) await writeFile(join(RESULTS, 'summary.md'), `# TodoMVC bench\n\n${table(results)}`);
} else if (args.length === 2) {
  const r = await benchmark(args[0], args[1]);
  await save(r);
  results.push(r);
} else {
  console.error('usage: node run.mjs <name> <folder-or-url> | node run.mjs --all');
  process.exit(2);
}
if (results.length) console.log(`\n${table(results)}`);
process.exit(results.length && results.every((r) => r.runtime) ? 0 : 1);

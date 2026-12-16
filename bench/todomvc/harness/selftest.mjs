// Proves the spec's injection check fails an unsafe page (fixture/unsafe.html), and the fast add path reaches TODO_COUNT for both input styles: a keydown handler (fixture/index.html)
// and a <form> submitted by Enter (fixture/form.html). Run: node selftest.mjs
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {TODO_COUNT} from './config.mjs';
import {pageStep} from './measure.mjs';
import {fileURLToPath} from 'node:url';
import {serve} from './server.mjs';
import {runSpec} from './spec.mjs';

const server = await serve(fileURLToPath(new URL('./fixture', import.meta.url)));
const browser = await chromium.launch();
try {
  for (const page of ['index.html', 'form.html']) {
    const url = server.url + page;
    const spec = await runSpec(browser, url);
    assert.ok(spec.passed, `${page}: spec check failed`);
    const context = await browser.newContext();
    const tab = await context.newPage();
    await tab.goto(url);
    await pageStep(tab, 'add', false);
    assert.equal(await tab.locator('.todo-list li').count(), TODO_COUNT, `${page}: wrong count (double or missing adds)`);
    await context.close();
    console.log(`ok ${page}: ${TODO_COUNT} adds, once each`);
  }
  // The deliberately unsafe page (innerHTML on the label) must fail, and fail on the injection check.
  const unsafe = await runSpec(browser, server.url + 'unsafe.html');
  const failed = unsafe.results.filter((r) => !r.ok).map((r) => r.name);
  assert.equal(unsafe.passed, false, 'unsafe.html passed the spec, the injection check is blind');
  assert.deepEqual(failed.length, 1, `unsafe.html should fail only the injection check, failed: ${failed.join(' | ')}`);
  assert.match(failed[0], /plain text/, 'unsafe.html failed a different check than the injection check');
  console.log('ok unsafe.html: injection check fails it');
} finally {
  await browser.close();
  await server.close();
}

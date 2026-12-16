// Spec check: the TodoMVC behaviours the harness relies on. Numbers are only recorded if this passes.
// Uses real keyboard input and clicks, on the standard TodoMVC markup.
import assert from 'node:assert/strict';

const checks = [];
const check = (name, fn) => checks.push({name, fn});

const items = (p) => p.locator('.todo-list li');
// Apps may render a frame later, so counts and values are polled instead of read once.
const poll = async (read, want) => {
  const end = Date.now() + 3000;
  let got = await read();
  while (got !== want && Date.now() < end) {
    await new Promise((r) => setTimeout(r, 50));
    got = await read();
  }
  assert.equal(got, want);
};
const count = (p, sel, want) => poll(() => p.locator(sel).count(), want);
const add = async (p, text) => {
  await p.locator('.new-todo').fill(text);
  await p.locator('.new-todo').press('Enter');
};

check('adds a todo on Enter, clears the input, trims, ignores empty', async (p) => {
  await add(p, '  one  ');
  await add(p, '   ');
  await add(p, 'two');
  await count(p, '.todo-list li', 2);
  assert.equal((await items(p).first().locator('label').first().innerText()).trim(), 'one');
  assert.equal(await p.locator('.new-todo').inputValue(), '');
});
check('shows the active count in .todo-count', async (p) => {
  assert.match(await p.locator('.todo-count').innerText(), /^\s*2 items left/);
});
check('.toggle completes one todo and lowers the count', async (p) => {
  await items(p).first().locator('.toggle').check();
  assert.match(await p.locator('.todo-count').innerText(), /^\s*1 item left/);
  await count(p, '.toggle:checked', 1);
});
check('filters work by click: Active, Completed, All', async (p) => {
  await p.locator('.filters a[href="#/active"]').click();
  await count(p, '.todo-list li', 1);
  await p.locator('.filters a[href="#/completed"]').click();
  await count(p, '.todo-list li', 1);
  await poll(() => items(p).first().locator('.toggle').isChecked(), true);
  await p.locator('.filters a[href="#/"]').click();
  await count(p, '.todo-list li', 2);
});
check('selected filter link has class "selected"', async (p) => {
  await p.locator('.filters a[href="#/active"]').click();
  await poll(() => p.locator('.filters a.selected').getAttribute('href'), '#/active');
  await p.locator('.filters a[href="#/"]').click();
});
check('.toggle-all completes everything, again un-completes', async (p) => {
  await p.locator('.toggle-all').check({force: true});
  await count(p, '.toggle:checked', 2);
  await p.locator('.toggle-all').uncheck({force: true});
  await count(p, '.toggle:checked', 0);
});
check('persists to localStorage and restores after reload', async (p) => {
  await items(p).first().locator('.toggle').check();
  await p.reload();
  await count(p, '.todo-list li', 2);
  await count(p, '.toggle:checked', 1);
});
check('hash routing: loading #/active and #/completed directly, and back button', async (p, url) => {
  await p.goto(`${url}#/active`);
  await p.reload();
  await count(p, '.todo-list li', 1);
  await p.goto(`${url}#/completed`);
  await p.reload();
  await count(p, '.todo-list li', 1);
  await poll(() => p.locator('.filters a.selected').getAttribute('href'), '#/completed');
  await p.goBack();
  await count(p, '.todo-list li', 1);
  await poll(() => items(p).first().locator('.toggle').isChecked(), false);
  await poll(() => p.locator('.filters a.selected').getAttribute('href'), '#/active');
  await p.goto(`${url}#/`);
});
check('double-click edits a todo: Enter saves the new text', async (p) => {
  await items(p).first().locator('label').dblclick();
  await p.locator('.todo-list .edit').first().fill('renamed');
  await p.locator('.todo-list .edit').first().press('Enter');
  await poll(async () => (await items(p).first().locator('label').innerText()).trim(), 'renamed');
});
check('.destroy deletes one todo', async (p) => {
  await add(p, 'doomed');
  await count(p, '.todo-list li', 3);
  await items(p).last().hover();
  await items(p).last().locator('.destroy').click();
  await count(p, '.todo-list li', 2);
});
check('.clear-completed removes completed todos', async (p) => {
  await p.locator('.clear-completed').click();
  await count(p, '.todo-list li', 1);
  await count(p, '.toggle:checked', 0);
});
check('.clear-completed is not visible with nothing completed', async (p) => {
  assert.equal(await p.locator('.clear-completed').isVisible(), false);
});

// Agent-built apps differ every run, so check that todo text is shown as text and never parsed as HTML.
const PAYLOADS = ['<img src=x onerror=alert(1)>', '<script>alert(2)</script>', '"><svg onload=alert(3)>'];
const EDITED = '<img src=x onerror=alert(4)>';
check('todo text is plain text: payloads typed, edited and reloaded never become elements', async (p) => {
  const dialogs = [];
  p.on('dialog', (d) => {
    dialogs.push(d.message());
    d.dismiss().catch(() => {});
  });
  const before = await items(p).count();
  for (const text of PAYLOADS) await add(p, text);
  await count(p, '.todo-list li', before + PAYLOADS.length);
  const target = items(p).nth(before);
  await target.locator('label').dblclick();
  await target.locator('.edit').fill(EDITED);
  await target.locator('.edit').press('Enter');
  const expected = [EDITED, ...PAYLOADS.slice(1)];
  const labels = async () => (await items(p).locator('label').allInnerTexts()).map((t) => t.trim()).slice(before);
  const bad = async () => p.locator('.todo-list img, .todo-list script, .todo-list svg').count();
  const showsPlain = async () => JSON.stringify(await labels());
  await poll(showsPlain, JSON.stringify(expected));
  await p.reload();
  await count(p, '.todo-list li', before + PAYLOADS.length);
  await poll(showsPlain, JSON.stringify(expected));
  await new Promise((r) => setTimeout(r, 300)); // an onerror or onload handler fires a moment after parsing
  assert.equal(await bad(), 0, 'img, script or svg was injected into .todo-list');
  assert.deepEqual(dialogs, [], 'a payload ran and opened a dialog');
});

/** Runs all checks in order on one fresh page. Returns {passed, results:[{name, ok, error?}]}. */
export async function runSpec(browser, url) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(url);
  await page.locator('.new-todo').waitFor();
  const results = [];
  for (const {name, fn} of checks) {
    try {
      await fn(page, url);
      results.push({name, ok: true});
    } catch (e) {
      results.push({name, ok: false, error: String(e.message).split('\n').slice(0, 5).join(' ').replace(/\s+/g, ' ')});
    }
  }
  await context.close();
  return {passed: results.every((r) => r.ok), results};
}

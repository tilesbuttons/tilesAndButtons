// Runs in Node with no DOM globals: importing theme.js must not throw.
import test from 'node:test';
import assert from 'node:assert/strict';

test('theme.js imports without a DOM', async () => {
  for (const name of ['document', 'HTMLElement', 'customElements', 'localStorage', 'window', 'matchMedia'])
    assert.equal(typeof globalThis[name], 'undefined', `${name} must not exist in this test`);
  const mod = await import('../theme.js');
  assert.deepEqual(mod.THEMES, ['auto', 'light', 'dark']);
  assert.equal(typeof mod.ThemeElement, 'function');
});

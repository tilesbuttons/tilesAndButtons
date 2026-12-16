// Runs in Node with no DOM globals: importing space.js must not throw.
import test from 'node:test';
import assert from 'node:assert/strict';

test('space.js imports without a DOM', async () => {
  for (const name of ['document', 'HTMLElement', 'customElements', 'localStorage', 'window'])
    assert.equal(typeof globalThis[name], 'undefined', `${name} must not exist in this test`);
  const mod = await import('../space.js');
  assert.deepEqual(mod.LEVELS.slice(0, 2), ['xx-small', 'x-small']);
  assert.equal(mod.LEVELS.length, 8);
  assert.equal(typeof mod.SpaceElement, 'function');
});

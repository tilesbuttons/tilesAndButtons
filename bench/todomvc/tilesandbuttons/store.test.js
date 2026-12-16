import test from 'node:test';
import assert from 'node:assert/strict';
import {TodoStore, filterFromHash, matchesFilter, cleanTitle, parse, serialize} from './store.js';

const titles = (store) => Array.from(store.todos, (t) => t.title);
const record = (store) => {
  const log = [];
  store.subscribe((c) => log.push([c.type, c.todos.map((t) => t.title)]));
  return log;
};

test('add trims, ignores empty titles and numbers ids', () => {
  const store = new TodoStore();
  assert.equal(store.add('   '), null);
  const a = store.add('  buy milk  ');
  const b = store.add('walk');
  assert.equal(a.title, 'buy milk');
  assert.notEqual(a.id, b.id);
  assert.deepEqual(titles(store), ['buy milk', 'walk']);
  assert.equal(store.activeCount, 2);
});

test('toggle and counts', () => {
  const store = new TodoStore();
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);
  assert.equal(store.completedCount, 1);
  assert.equal(store.activeCount, 1);
  store.toggle(a.id);
  assert.equal(store.completedCount, 0);
});

test('setAll reports only the todos that change', () => {
  const store = new TodoStore();
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);
  const log = record(store);
  store.setAll(true);
  assert.deepEqual(log, [['update', ['b']]]);
  assert.equal(store.completedCount, 2);
  store.setAll(true);
  assert.equal(log.length, 1);
  store.setAll(false);
  assert.equal(store.completedCount, 0);
  assert.equal(log.at(-1)[1].length, 2);
});

test('edit trims, skips no-ops and removes on empty', () => {
  const store = new TodoStore();
  const a = store.add('a');
  const log = record(store);
  store.edit(a.id, ' a ');
  assert.equal(log.length, 0);
  store.edit(a.id, ' b ');
  assert.deepEqual(log, [['update', ['b']]]);
  store.edit(a.id, '   ');
  assert.equal(store.size, 0);
  assert.equal(log.at(-1)[0], 'remove');
});

test('remove keeps the completed count right', () => {
  const store = new TodoStore();
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);
  store.remove(a.id);
  assert.equal(store.completedCount, 0);
  assert.equal(store.size, 1);
  store.remove(999);
  assert.equal(store.size, 1);
});

test('clearCompleted removes only completed, in one change', () => {
  const store = new TodoStore();
  const a = store.add('a');
  store.add('b');
  const c = store.add('c');
  store.toggle(a.id);
  store.toggle(c.id);
  const log = record(store);
  store.clearCompleted();
  assert.deepEqual(log, [['remove', ['a', 'c']]]);
  assert.deepEqual(titles(store), ['b']);
  store.clearCompleted();
  assert.equal(log.length, 1);
});

test('unsubscribe stops notifications', () => {
  const store = new TodoStore();
  let n = 0;
  const off = store.subscribe(() => n++);
  store.add('a');
  off();
  store.add('b');
  assert.equal(n, 1);
});

test('filters', () => {
  assert.equal(filterFromHash('#/active'), 'active');
  assert.equal(filterFromHash('#/completed'), 'completed');
  assert.equal(filterFromHash('#/'), 'all');
  assert.equal(filterFromHash(''), 'all');
  assert.equal(filterFromHash('#/nope'), 'all');
  const done = {completed: true};
  const open = {completed: false};
  assert.ok(matchesFilter(done, 'all') && matchesFilter(open, 'all'));
  assert.ok(matchesFilter(done, 'completed') && !matchesFilter(open, 'completed'));
  assert.ok(matchesFilter(open, 'active') && !matchesFilter(done, 'active'));
});

test('serialize and parse round-trip; bad data is dropped', () => {
  const store = new TodoStore();
  store.add('a');
  const b = store.add('b');
  store.toggle(b.id);
  assert.deepEqual(parse(serialize(store.todos)), [
    {id: 1, title: 'a', completed: false},
    {id: 2, title: 'b', completed: true},
  ]);
  assert.deepEqual(parse(null), []);
  assert.deepEqual(parse('{oops'), []);
  assert.deepEqual(parse('{"a":1}'), []);
  const messy = '[{"id":1,"title":" "},{"id":"x","title":"t"},{"id":2,"title":"ok"},{"id":2,"title":"dup"}]';
  assert.deepEqual(parse(messy), [{id: 2, title: 'ok', completed: false}]);
});

test('a loaded store continues ids after the highest', () => {
  const store = new TodoStore(parse('[{"id":7,"title":"x","completed":true}]'));
  assert.equal(store.completedCount, 1);
  assert.equal(store.add('y').id, 8);
});

test('cleanTitle', () => {
  assert.equal(cleanTitle('  hi '), 'hi');
  assert.equal(cleanTitle(undefined), '');
});

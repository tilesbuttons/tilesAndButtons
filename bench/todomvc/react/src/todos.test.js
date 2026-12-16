import {describe, expect, it} from 'vitest';
import {countActive, filterFromHash, filterTodos, initState, parseTodos, reducer} from './todos.js';

const add = (s, title) => reducer(s, {type: 'add', title});

describe('reducer', () => {
  it('adds trimmed titles with increasing ids and ignores blanks', () => {
    let s = initState();
    s = add(s, '  a ');
    s = add(s, '   ');
    s = add(s, 'b');
    expect(s.todos).toEqual([
      {id: 1, title: 'a', completed: false},
      {id: 2, title: 'b', completed: false},
    ]);
  });

  it('toggle keeps other todos identical', () => {
    const s = add(add(initState(), 'a'), 'b');
    const n = reducer(s, {type: 'toggle', id: 1});
    expect(n.todos[0].completed).toBe(true);
    expect(n.todos[1]).toBe(s.todos[1]);
  });

  it('toggleAll completes all, then reopens all', () => {
    let s = add(add(initState(), 'a'), 'b');
    s = reducer(s, {type: 'toggle', id: 1});
    s = reducer(s, {type: 'toggleAll'});
    expect(s.todos.every((t) => t.completed)).toBe(true);
    s = reducer(s, {type: 'toggleAll'});
    expect(s.todos.some((t) => t.completed)).toBe(false);
  });

  it('edit trims, and an empty title deletes', () => {
    let s = add(initState(), 'a');
    s = reducer(s, {type: 'edit', id: 1, title: ' z '});
    expect(s.todos[0].title).toBe('z');
    s = reducer(s, {type: 'edit', id: 1, title: '  '});
    expect(s.todos).toEqual([]);
  });

  it('destroy and clearCompleted', () => {
    let s = add(add(add(initState(), 'a'), 'b'), 'c');
    s = reducer(s, {type: 'toggle', id: 2});
    s = reducer(s, {type: 'clearCompleted'});
    expect(s.todos.map((t) => t.id)).toEqual([1, 3]);
    s = reducer(s, {type: 'destroy', id: 1});
    expect(s.todos.map((t) => t.id)).toEqual([3]);
  });

  it('ids never repeat after deletes', () => {
    let s = add(add(initState(), 'a'), 'b');
    s = reducer(s, {type: 'destroy', id: 2});
    expect(add(s, 'c').todos[1].id).toBe(3);
  });
});

describe('filters', () => {
  const todos = [
    {id: 1, title: 'a', completed: true},
    {id: 2, title: 'b', completed: false},
  ];
  it('filters by route', () => {
    expect(filterTodos(todos, 'all')).toHaveLength(2);
    expect(filterTodos(todos, 'active').map((t) => t.id)).toEqual([2]);
    expect(filterTodos(todos, 'completed').map((t) => t.id)).toEqual([1]);
    expect(countActive(todos)).toBe(1);
  });
  it('reads the hash', () => {
    expect(filterFromHash('')).toBe('all');
    expect(filterFromHash('#/')).toBe('all');
    expect(filterFromHash('#/active')).toBe('active');
    expect(filterFromHash('#/completed')).toBe('completed');
    expect(filterFromHash('#/nope')).toBe('all');
  });
});

describe('persistence', () => {
  it('round-trips and survives bad data', () => {
    const s = add(initState(), 'a');
    const back = parseTodos(JSON.stringify(s.todos));
    expect(back).toEqual(s.todos);
    expect(initState(back).nextId).toBe(2);
    expect(parseTodos('{oops')).toEqual([]);
    expect(parseTodos('{"a":1}')).toEqual([]);
    expect(parseTodos(null)).toEqual([]);
    expect(parseTodos('[1,{"id":1,"title":"x"}]')).toEqual([{id: 1, title: 'x', completed: false}]);
  });
});

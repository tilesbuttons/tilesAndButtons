// The todo store: pure logic, no DOM. Todos are {id, title, completed}; the store keeps them
// in insertion order and tells subscribers exactly which todos changed, so the view can
// write only those nodes.

export const FILTERS = ['all', 'active', 'completed'];

/** '#/active' -> 'active'. Anything unknown is 'all'. */
export function filterFromHash(hash) {
  const name = String(hash).replace(/^#\/?/, '');
  return FILTERS.includes(name) ? name : 'all';
}

export function matchesFilter(todo, filter) {
  return filter === 'all' || todo.completed === (filter === 'completed');
}

/** Trimmed title, or '' when nothing is left. */
export function cleanTitle(title) {
  return String(title ?? '').trim();
}

export function serialize(todos) {
  return JSON.stringify(Array.from(todos, ({id, title, completed}) => ({id, title, completed})));
}

/** Reads what serialize wrote. Bad JSON or bad entries give fewer todos, never a throw. */
export function parse(json) {
  let data;
  try {
    data = JSON.parse(json ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seen = new Set();
  const todos = [];
  for (const item of data) {
    const title = cleanTitle(item?.title);
    if (!title || !Number.isInteger(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);
    todos.push({id: item.id, title, completed: item.completed === true});
  }
  return todos;
}

/**
 * Change events: {type, todos} where type is one of 'add' | 'update' | 'remove' and todos
 * lists the affected todos. 'update' covers toggle, edit and toggle-all.
 */
export class TodoStore {
  #todos = new Map();
  #nextId = 1;
  #completed = 0;
  #listeners = new Set();

  constructor(initial = []) {
    for (const todo of initial) {
      this.#todos.set(todo.id, {...todo});
      if (todo.completed) this.#completed++;
      this.#nextId = Math.max(this.#nextId, todo.id + 1);
    }
  }

  get todos() {
    return this.#todos.values();
  }
  get size() {
    return this.#todos.size;
  }
  get completedCount() {
    return this.#completed;
  }
  get activeCount() {
    return this.#todos.size - this.#completed;
  }
  get(id) {
    return this.#todos.get(id);
  }

  /** Calls fn(change) after every change. Returns an unsubscribe function. */
  subscribe(fn) {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);
  }

  #emit(type, todos) {
    for (const fn of this.#listeners) fn({type, todos});
  }

  /** Returns the new todo, or null when the title is empty. */
  add(title) {
    title = cleanTitle(title);
    if (!title) return null;
    const todo = {id: this.#nextId++, title, completed: false};
    this.#todos.set(todo.id, todo);
    this.#emit('add', [todo]);
    return todo;
  }

  /** An empty title removes the todo (TodoMVC spec). */
  edit(id, title) {
    const todo = this.#todos.get(id);
    if (!todo) return;
    title = cleanTitle(title);
    if (!title) return this.remove(id);
    if (title === todo.title) return;
    todo.title = title;
    this.#emit('update', [todo]);
  }

  toggle(id) {
    const todo = this.#todos.get(id);
    if (!todo) return;
    todo.completed = !todo.completed;
    this.#completed += todo.completed ? 1 : -1;
    this.#emit('update', [todo]);
  }

  /** Marks every todo completed or active. Only the ones that change are reported. */
  setAll(completed) {
    const changed = [];
    for (const todo of this.#todos.values()) {
      if (todo.completed === completed) continue;
      todo.completed = completed;
      changed.push(todo);
    }
    this.#completed = completed ? this.#todos.size : 0;
    if (changed.length) this.#emit('update', changed);
  }

  remove(id) {
    const todo = this.#todos.get(id);
    if (!todo) return;
    this.#todos.delete(id);
    if (todo.completed) this.#completed--;
    this.#emit('remove', [todo]);
  }

  clearCompleted() {
    const gone = [];
    for (const todo of this.#todos.values()) {
      if (!todo.completed) continue;
      gone.push(todo);
      this.#todos.delete(todo.id);
    }
    this.#completed = 0;
    if (gone.length) this.#emit('remove', gone);
  }
}

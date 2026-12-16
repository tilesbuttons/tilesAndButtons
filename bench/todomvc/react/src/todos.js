// Pure todo logic: reducer, filters, persistence format, routes. No DOM, no React.
export const STORAGE_KEY = 'todos-react';

export const FILTERS = ['all', 'active', 'completed'];

// '#/active' -> 'active'. Anything unknown is 'all'.
export function filterFromHash(hash) {
  const name = hash.replace(/^#\/?/, '');
  return FILTERS.includes(name) ? name : 'all';
}

export function filterTodos(todos, filter) {
  if (filter === 'active') return todos.filter((t) => !t.completed);
  if (filter === 'completed') return todos.filter((t) => t.completed);
  return todos;
}

export const countActive = (todos) => todos.reduce((n, t) => n + (t.completed ? 0 : 1), 0);

// Parse what localStorage holds. Bad or foreign data gives an empty list.
export function parseTodos(json) {
  try {
    const list = JSON.parse(json);
    if (!Array.isArray(list)) return [];
    return list
      .filter((t) => t && typeof t.id === 'number' && typeof t.title === 'string')
      .map((t) => ({id: t.id, title: t.title, completed: Boolean(t.completed)}));
  } catch {
    return [];
  }
}

export function initState(todos = []) {
  return {todos, nextId: todos.reduce((m, t) => Math.max(m, t.id), 0) + 1};
}

// Untouched todos keep their object identity, so memoized rows skip rendering.
const mapOne = (todos, id, fn) => todos.map((t) => (t.id === id ? fn(t) : t));

export function reducer(state, action) {
  const {todos} = state;
  switch (action.type) {
    case 'add': {
      const title = action.title.trim();
      if (!title) return state;
      return {todos: [...todos, {id: state.nextId, title, completed: false}], nextId: state.nextId + 1};
    }
    case 'toggle':
      return {...state, todos: mapOne(todos, action.id, (t) => ({...t, completed: !t.completed}))};
    case 'toggleAll': {
      const completed = countActive(todos) > 0;
      return {...state, todos: todos.map((t) => (t.completed === completed ? t : {...t, completed}))};
    }
    case 'edit': {
      const title = action.title.trim();
      if (!title) return {...state, todos: todos.filter((t) => t.id !== action.id)};
      return {...state, todos: mapOne(todos, action.id, (t) => (t.title === title ? t : {...t, title}))};
    }
    case 'destroy':
      return {...state, todos: todos.filter((t) => t.id !== action.id)};
    case 'clearCompleted':
      return {...state, todos: todos.filter((t) => !t.completed)};
    default:
      return state;
  }
}

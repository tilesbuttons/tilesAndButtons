import {useEffect, useReducer, useSyncExternalStore} from 'react';
import {STORAGE_KEY, countActive, filterFromHash, filterTodos, initState, parseTodos, reducer} from './todos.js';
import Header from './Header.jsx';
import TodoItem from './TodoItem.jsx';
import Footer from './Footer.jsx';

function subscribeHash(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
const getHash = () => window.location.hash;

function load() {
  try {
    return initState(parseTodos(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return initState();
  }
}

export default function App() {
  const [{todos}, dispatch] = useReducer(reducer, undefined, load);
  const filter = filterFromHash(useSyncExternalStore(subscribeHash, getHash));

  // Persisting is a side effect of the state, so it lives in an effect.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Storage full or blocked: the app keeps working in memory.
    }
  }, [todos]);

  const active = countActive(todos);
  const visible = filterTodos(todos, filter);

  return (
    <>
      <section className="todoapp">
        <Header dispatch={dispatch} />
        {todos.length > 0 && (
          <>
            <section className="main">
              <input
                id="toggle-all"
                className="toggle-all"
                type="checkbox"
                checked={active === 0}
                onChange={() => dispatch({type: 'toggleAll'})}
              />
              <label htmlFor="toggle-all">Mark all as complete</label>
              <ul className="todo-list">
                {visible.map((todo) => (
                  <TodoItem key={todo.id} todo={todo} dispatch={dispatch} />
                ))}
              </ul>
            </section>
            <Footer active={active} completed={todos.length - active} filter={filter} dispatch={dispatch} />
          </>
        )}
      </section>
      <footer className="info">
        <p>Double-click to edit a todo</p>
      </footer>
    </>
  );
}

import {FILTERS} from './todos.js';

const LABELS = {all: 'All', active: 'Active', completed: 'Completed'};

export default function Footer({active, completed, filter, dispatch}) {
  return (
    <footer className="footer">
      <span className="todo-count">
        <strong>{active}</strong> {active === 1 ? 'item' : 'items'} left
      </span>
      <ul className="filters">
        {FILTERS.map((name) => (
          <li key={name}>
            <a className={filter === name ? 'selected' : undefined} href={name === 'all' ? '#/' : `#/${name}`}>
              {LABELS[name]}
            </a>
          </li>
        ))}
      </ul>
      {completed > 0 && (
        <button className="clear-completed" onClick={() => dispatch({type: 'clearCompleted'})}>
          Clear completed
        </button>
      )}
    </footer>
  );
}

import {memo, useRef, useState} from 'react';

// memo: the Compiler memoizes values inside a component, not whether a row re-renders.
// Rows get stable props (todo keeps its identity, dispatch is stable), so only changed rows render.
export default memo(function TodoItem({todo, dispatch}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(todo.title);
  const cancelled = useRef(false);

  function startEdit() {
    cancelled.current = false;
    setText(todo.title);
    setEditing(true);
  }

  function finish() {
    // Escape sets the flag so the blur that follows does not save.
    if (!cancelled.current) dispatch({type: 'edit', id: todo.id, title: text});
    setEditing(false);
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') finish();
    else if (e.key === 'Escape') {
      cancelled.current = true;
      setEditing(false);
    }
  }

  const className = [todo.completed && 'completed', editing && 'editing'].filter(Boolean).join(' ');

  return (
    <li className={className}>
      <div className="view">
        <input
          className="toggle"
          type="checkbox"
          checked={todo.completed}
          onChange={() => dispatch({type: 'toggle', id: todo.id})}
        />
        <label onDoubleClick={startEdit}>{todo.title}</label>
        <button className="destroy" aria-label="Delete" onClick={() => dispatch({type: 'destroy', id: todo.id})} />
      </div>
      {editing && (
        <input
          className="edit"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={finish}
          onKeyDown={onKeyDown}
        />
      )}
    </li>
  );
});

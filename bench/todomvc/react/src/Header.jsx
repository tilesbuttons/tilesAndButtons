import {useState} from 'react';

export default function Header({dispatch}) {
  const [title, setTitle] = useState('');

  function onKeyDown(e) {
    if (e.key !== 'Enter' || !title.trim()) return;
    dispatch({type: 'add', title});
    setTitle('');
  }

  return (
    <header className="header">
      <h1>todos</h1>
      <input
        className="new-todo"
        placeholder="What needs to be done?"
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={onKeyDown}
      />
    </header>
  );
}

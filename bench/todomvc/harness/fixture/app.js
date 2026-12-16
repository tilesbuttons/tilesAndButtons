// Throwaway vanilla TodoMVC used as the harness self-test. Plain DOM, and it shows what passing the
// mutation budget looks like: one node per todo is built once and reused, a change touches only the
// nodes that changed, a filter swap is one replaceChildren, and storage is written once per task.
const KEY = 'todos-fixture';
let todos = JSON.parse(localStorage.getItem(KEY) || '[]');
let nextId = todos.reduce((m, t) => Math.max(m, t.id + 1), 1);
const nodes = new Map(); // todo id -> its <li>, kept for the todo's whole life
const $ = (s) => document.querySelector(s);
const list = $('.todo-list');
const input = $('.new-todo');
const countStrong = document.createElement('strong');
const countRest = document.createTextNode('');
$('.todo-count').append(countStrong, countRest);

const filter = () => (location.hash === '#/active' ? 'active' : location.hash === '#/completed' ? 'completed' : 'all');
const visible = (t) => filter() === 'all' || (filter() === 'active') !== t.done;

let saveQueued = false;
function save() {
  if (saveQueued) return;
  saveQueued = true;
  queueMicrotask(() => {
    saveQueued = false;
    localStorage.setItem(KEY, JSON.stringify(todos));
  });
}

function makeNode(t) {
  const li = document.createElement('li');
  li.dataset.id = t.id;
  li.innerHTML = '<div class="view"><input class="toggle" type="checkbox"><label></label><button class="destroy">x</button></div><input class="edit">';
  li.querySelector('label').textContent = t.title;
  nodes.set(t.id, li);
  paint(t);
  return li;
}

// Writes a todo's state to its node. Each write is skipped when nothing changed.
function paint(t) {
  const li = nodes.get(t.id);
  if (li.classList.contains('completed') !== t.done) li.classList.toggle('completed', t.done);
  li.querySelector('.toggle').checked = t.done;
}

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function footer() {
  const left = todos.filter((t) => !t.done).length;
  const empty = todos.length === 0;
  if ($('.main').hidden !== empty) $('.main').hidden = $('.footer').hidden = empty;
  setText(countStrong, String(left));
  const rest = left === 1 ? ' item left' : ' items left';
  if (countRest.data !== rest) countRest.data = rest;
  if ($('.clear-completed').hidden !== (todos.length === left)) $('.clear-completed').hidden = todos.length === left;
  $('.toggle-all').checked = todos.length > 0 && left === 0;
  const href = filter() === 'all' ? '#/' : `#/${filter()}`;
  document.querySelectorAll('.filters a').forEach((a) => {
    const on = a.getAttribute('href') === href;
    if (a.classList.contains('selected') !== on) a.classList.toggle('selected', on);
  });
  save();
}

const showAll = () => list.replaceChildren(...todos.filter(visible).map((t) => nodes.get(t.id)));

// Two input styles, both valid TodoMVC: a keydown handler, or (form.html) a <form> submitted by Enter.
const addTodo = () => {
  const title = input.value.trim();
  if (!title) return;
  const t = {id: nextId++, title, done: false};
  todos.push(t);
  const li = makeNode(t);
  if (visible(t)) list.append(li);
  input.value = '';
  footer();
};
if (input.form) {
  input.form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo();
  });
} else {
  input.addEventListener('keydown', (e) => e.key === 'Enter' && addTodo());
}
$('.toggle-all').addEventListener('change', (e) => {
  todos.forEach((t) => {
    t.done = e.target.checked;
    paint(t);
  });
  if (filter() !== 'all') showAll();
  footer();
});
$('.clear-completed').addEventListener('click', () => {
  todos.filter((t) => t.done).forEach((t) => nodes.get(t.id).remove() || nodes.delete(t.id));
  todos = todos.filter((t) => !t.done);
  footer();
});
const todoOf = (e) => todos.find((t) => t.id === Number(e.target.closest('li').dataset.id));
list.addEventListener('change', (e) => {
  if (!e.target.classList.contains('toggle')) return;
  const t = todoOf(e);
  t.done = e.target.checked;
  paint(t);
  if (!visible(t)) nodes.get(t.id).remove();
  footer();
});
list.addEventListener('click', (e) => {
  if (!e.target.classList.contains('destroy')) return;
  const t = todoOf(e);
  nodes.get(t.id).remove();
  nodes.delete(t.id);
  todos = todos.filter((x) => x !== t);
  footer();
});
list.addEventListener('dblclick', (e) => {
  if (e.target.tagName !== 'LABEL') return;
  const li = e.target.closest('li');
  li.classList.add('editing');
  li.querySelector('.edit').value = e.target.textContent;
  li.querySelector('.edit').focus();
});
function endEdit(e, commit) {
  const li = e.target.closest('li');
  if (!li.classList.contains('editing')) return;
  const t = todoOf(e);
  const title = e.target.value.trim();
  li.classList.remove('editing');
  if (commit && title) {
    t.title = title;
    li.querySelector('label').textContent = title;
    save();
  }
}
list.addEventListener('keydown', (e) => {
  if (e.target.classList.contains('edit') && e.key === 'Enter') endEdit(e, true);
  if (e.target.classList.contains('edit') && e.key === 'Escape') endEdit(e, false);
});
list.addEventListener('focusout', (e) => e.target.classList.contains('edit') && endEdit(e, true));
window.addEventListener('hashchange', () => {
  showAll();
  footer();
});

todos.forEach(makeNode);
showAll();
footer();

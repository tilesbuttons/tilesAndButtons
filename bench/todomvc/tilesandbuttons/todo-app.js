// <todo-app>: wires the pure TodoStore to the TodoMVC markup that index.html ships.
//
// Updating the DOM (tilesAndButtons ARCHITECTURE): the store says which todos changed and the
// handler writes only those rows. One <li> per todo, built once from a <template>, then only
// its class, checkbox and label text change. Filtering moves or removes existing <li>s. There
// is no render-and-diff. Events are delegated: one listener per event type on the element.
import {withRegister} from '@tilesbuttons/components/withRegister.js';
import {withHandleEvent} from '@tilesbuttons/components/withHandleEvent.js';
import {TodoStore, parse, serialize, filterFromHash, matchesFilter, FILTERS} from './store.js';

const STORAGE_KEY = 'todos-tilesandbuttons';
const ENTER = 'Enter';
const ESCAPE = 'Escape';

function loadTodos() {
  try {
    return parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return []; // storage blocked: start empty
  }
}

/** One todo's <li> and the few values last written to it, so a write happens only on change. */
class TodoRow {
  title;
  completed;

  constructor(template, todo) {
    this.li = template.content.firstElementChild.cloneNode(true);
    const view = this.li.firstElementChild;
    this.toggle = view.firstElementChild;
    this.label = this.toggle.nextElementSibling;
    this.edit = this.li.lastElementChild;
    this.li.dataset.id = todo.id;
    this.render(todo);
  }

  render(todo) {
    if (this.title !== todo.title) {
      this.title = this.label.textContent = todo.title;
    }
    if (this.completed !== todo.completed) {
      this.completed = this.toggle.checked = todo.completed;
      this.li.classList.toggle('completed', todo.completed);
    }
  }
}

export class TodoAppElement extends withHandleEvent(withRegister(HTMLElement)) {
  static events = ['click', 'change', 'dblclick', 'keydown', 'focusout', {type: 'hashchange', target: 'window'}];

  #store;
  #filter = 'all';
  #rows = new Map(); // id -> TodoRow, created the first time a todo is shown
  #template;
  #list;
  #newTodo;
  #main;
  #footer;
  #toggleAll;
  #countNumber;
  #countLabel;
  #clearCompleted;
  #filterLinks = {};
  // Last values written to the chrome around the list.
  #shown = {empty: null, active: -1, allDone: null, noneDone: null, filter: 'all'};
  #saveQueued = false;

  connectedCallback() {
    super.connectedCallback();
    if (this.#store) return;
    this.#template = this.querySelector('template');
    this.#list = this.querySelector('.todo-list');
    this.#newTodo = this.querySelector('.new-todo');
    this.#main = this.querySelector('.main');
    this.#footer = this.querySelector('.footer');
    this.#toggleAll = this.querySelector('.toggle-all');
    const count = this.querySelector('.todo-count');
    this.#countNumber = count.firstElementChild;
    this.#countLabel = this.#countNumber.nextSibling;
    this.#clearCompleted = this.querySelector('.clear-completed');
    for (const name of FILTERS) this.#filterLinks[name] = this.querySelector(`.filters a[data-filter="${name}"]`);

    this.#store = new TodoStore(loadTodos());
    this.#filter = filterFromHash(location.hash);
    this.#sync();
    this.#updateChrome();
    this.#store.subscribe((change) => this.#onChange(change));
    this.#newTodo.focus(); // the autofocus attribute is ignored when the page was not focused at parse time
  }

  // Store changes: write only the rows that changed.
  #onChange({type, todos}) {
    if (type === 'add') {
      for (const todo of todos) if (matchesFilter(todo, this.#filter)) this.#list.append(this.#rowFor(todo).li);
    } else if (type === 'update') {
      for (const todo of todos) this.#rows.get(todo.id)?.render(todo);
      if (this.#filter !== 'all') {
        // One todo: drop its row if the filter hides it now. Many (toggle all): reconcile once.
        if (todos.length === 1) {
          if (!matchesFilter(todos[0], this.#filter)) this.#rows.get(todos[0].id)?.li.remove();
        } else this.#sync();
      }
    } else {
      for (const todo of todos) {
        this.#rows.get(todo.id)?.li.remove();
        this.#rows.delete(todo.id);
      }
    }
    this.#updateChrome();
    this.#save();
  }

  #rowFor(todo) {
    let row = this.#rows.get(todo.id);
    if (!row) this.#rows.set(todo.id, (row = new TodoRow(this.#template, todo)));
    return row;
  }

  /** Makes the list show exactly the visible todos, in order, moving as few nodes as possible. */
  #sync() {
    const list = this.#list;
    for (let li = list.firstElementChild; li; ) {
      const next = li.nextElementSibling;
      if (!matchesFilter(this.#store.get(Number(li.dataset.id)), this.#filter)) li.remove();
      li = next;
    }
    let node = list.firstElementChild;
    const tail = document.createDocumentFragment();
    for (const todo of this.#store.todos) {
      if (!matchesFilter(todo, this.#filter)) continue;
      const li = this.#rowFor(todo).li;
      if (li === node) node = node.nextElementSibling;
      else if (node) list.insertBefore(li, node);
      else tail.append(li);
    }
    list.append(tail);
  }

  // The count, toggle-all, clear button and filter links: each is written only when its value changed.
  #updateChrome() {
    const store = this.#store;
    const shown = this.#shown;
    const empty = store.size === 0;
    if (shown.empty !== empty) {
      shown.empty = this.#main.hidden = this.#footer.hidden = empty;
    }
    const active = store.activeCount;
    if (shown.active !== active) {
      shown.active = active;
      this.#countNumber.textContent = active;
      this.#countLabel.data = active === 1 ? ' item left' : ' items left';
    }
    const allDone = !empty && active === 0;
    if (shown.allDone !== allDone) shown.allDone = this.#toggleAll.checked = allDone;
    const noneDone = store.completedCount === 0;
    if (shown.noneDone !== noneDone) shown.noneDone = this.#clearCompleted.hidden = noneDone;
    if (shown.filter !== this.#filter) {
      this.#filterLinks[shown.filter]?.classList.remove('selected');
      this.#filterLinks[this.#filter].classList.add('selected');
      shown.filter = this.#filter;
    }
  }

  // Saved once per task however many changes it made.
  #save() {
    if (this.#saveQueued) return;
    this.#saveQueued = true;
    queueMicrotask(() => {
      this.#saveQueued = false;
      try {
        localStorage.setItem(STORAGE_KEY, serialize(this.#store.todos));
      } catch {
        /* storage full or blocked: the todos last for this page only */
      }
    });
  }

  #idOf(target) {
    return Number(target.closest('li').dataset.id);
  }

  #commitEdit(input) {
    const li = input.closest('li');
    if (!li.classList.contains('editing')) return; // already committed or cancelled
    li.classList.remove('editing');
    this.#store.edit(Number(li.dataset.id), input.value);
  }

  onClick({target}) {
    const cls = target.classList;
    if (cls.contains('destroy')) this.#store.remove(this.#idOf(target));
    else if (cls.contains('clear-completed')) this.#store.clearCompleted();
  }

  onChange({target}) {
    const cls = target.classList;
    if (cls.contains('toggle')) this.#store.toggle(this.#idOf(target));
    else if (cls.contains('toggle-all')) this.#store.setAll(target.checked);
  }

  onDblClick({target}) {
    if (target.localName !== 'label') return;
    const li = target.closest('li');
    const row = this.#rows.get(Number(li.dataset.id));
    li.classList.add('editing');
    row.edit.value = row.title;
    row.edit.focus();
  }

  onKeyDown(event) {
    const {target, key} = event;
    if (target === this.#newTodo) {
      if (key !== ENTER) return;
      this.#store.add(target.value);
      target.value = '';
    } else if (target.classList.contains('edit')) {
      if (key === ENTER) this.#commitEdit(target);
      else if (key === ESCAPE) target.closest('li').classList.remove('editing');
    }
  }

  onFocusOut({target}) {
    if (target.classList.contains('edit')) this.#commitEdit(target);
  }

  onHashChange() {
    const filter = filterFromHash(location.hash);
    if (filter === this.#filter) return;
    this.#filter = filter;
    this.#updateChrome();
    this.#sync();
  }
}

TodoAppElement.register('todo-app');

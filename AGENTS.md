# tilesAndButtons for agents

Everything you need to build a small app. You don't need the other docs.
## Setup, no build

```sh
npm i @tilesbuttons/theme @tilesbuttons/components
```

Serve the folder with any static server. `node_modules` sits next to `index.html`.
1. Link the theme CSS by path. CSS can't go through an import map. Always link it.
2. Map the components package in an import map. Import with the `.js` file name.
3. Add `modulepreload` for each module you import.

Example page. It adds and removes notes and shows a count.
```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Notes</title>
<script type="importmap">{"imports": {"@tilesbuttons/components/": "./node_modules/@tilesbuttons/components/"}}</script>
<link rel="modulepreload" href="./node_modules/@tilesbuttons/components/withHandleEvent.js">
<link rel="stylesheet" href="./node_modules/@tilesbuttons/theme/theme.css">
<script type="module">
import {withHandleEvent} from '@tilesbuttons/components/withHandleEvent.js';
class NoteList extends withHandleEvent(HTMLElement) {
  static events = [{type: 'submit', passive: false}, 'click'];
  onSubmit(e) {
    e.preventDefault();
    const input = this.querySelector('input'), text = input.value.trim();
    if (!text) return;
    const li = this.querySelector('template').content.firstElementChild.cloneNode(true);
    li.firstElementChild.textContent = text;
    this.querySelector('ul').append(li);
    input.value = '';
    this.#count();
  }
  onClick(e) { const li = e.target.closest('li button')?.closest('li'); if (li) { li.remove(); this.#count(); } }
  #count() { this.querySelector('output').textContent = this.querySelectorAll('li').length; }
}
customElements.define('note-list', NoteList);
</script>
</head>
<body>
<note-list>
  <form><input aria-label="Note"> <button>Add</button></form>
  <ul><template><li><span></span> <button class="pill">Remove</button></li></template></ul>
  <p><output>0</output> notes</p>
</note-list>
</body>
</html>
```

## What to use for what

| Need | Use |
|------|-----|
| Colors, dark mode, buttons, focus ring | `theme.css`. Tokens are `--tb-font-color`, `--tb-background-color`, `--tb-border-color`, `--tb-hover-*`, `--tb-outline-color`. |
| Theme switch control | `<script type="module" src="./node_modules/@tilesbuttons/theme/theme.js">` then `<tb-theme>`. |
| Dark section on a light page | `data-theme="inverse"`. Other values are `light`, `dark`, `auto`. No attribute follows the OS. |
| Pill button or link | `class="pill"` on a `button` or `a`. A plain `button` is glossy. `pill-nav` makes a row. `data-surface="glass"` frosts a surface. |
| Events in your own element, swipe, spacing | `withHandleEvent`, `withSwipeGesture`, `swipe.js`, `@tilesbuttons/space`. |
| Card with nine slots, pill button | `CardElement`, `ButtonElement`, then `X.register()`. They give `tb-card` and `tb-button`. |
| A pattern we already solved (product card, segmented button, tones, nav, menu, filter row) | [PATTERNS.md](PATTERNS.md): a short list. Open only the file that matches. |
| Your own component with a shadow root | `BaseElement` with `static styles` and `render()`. Build nodes with `h()`. |

The package root exports `BaseElement`, `withRegister`, `withConfig`, `h`, `syncList`, `CardElement` and `ButtonElement`. Mixins come from `@tilesbuttons/components/<name>.js`.

## Rules for apps

- Read the list in [PATTERNS.md](PATTERNS.md) before building a control. Load only the closest match from its link.
- Light DOM apps use the theme plus `withHandleEvent`. Your markup is plain HTML and the theme styles it.
- `BaseElement`, `tb-card` and `tb-button` are shadow DOM. They carry their own look. Page CSS doesn't reach inside. Style from outside with `--tb-*` tokens and `::part()`.
- Native form controls (`input`, `select`, `textarea`) get no theme styling yet. Style them with theme tokens, for example `border: 1px solid var(--tb-border-color)`. Never type a color.
- Handler names are camelCase: `onClick`, `onKeyDown`, `onSubmit`. They differ from the native lowercase `onclick` on purpose, so `el.onclick = fn` still works and both run. The class lists the events in `static events`.
- `static events` entries are a type or `{type, target, passive, capture}`. Listeners are passive. Pass `passive: false` to call `preventDefault()`. Use `target: 'window'` for `hashchange`.
- One listener on the app element, not one per row. Find the row with `e.target.closest('li')`.

## Safe by default

Anything a user typed, or that came from storage, the URL or the network, is data. Data never becomes code or markup.
- Put data in with `textContent`, `.value`, `setAttribute` or `h()`. `h()` turns strings into text nodes.
- `innerHTML`, `outerHTML` and `insertAdjacentHTML` take fixed markup only, like a row `<template>`. Never build them from data or template strings with data.
- No `eval`, `new Function`, or `setTimeout` with a string. Never set an `on*` attribute from data.
- A URL from data gets checked before it goes into `href` or `src`: `['http:', 'https:', 'mailto:'].includes(new URL(url, location.href).protocol)`. Otherwise drop it.
- Read localStorage, the hash, the query string and `postMessage` as untrusted. Parse JSON in a `try`, check each field's type, and drop what doesn't fit.
- No API keys or tokens in page code. Every visitor gets them.
- A third-party script gets a pinned version and an `integrity` hash, or it doesn't go in.

## Updating the DOM

The event that changes something writes the nodes it affects. Nothing else runs.
1. Write the one node the handler changes. `this.#name.textContent = part.name`.
2. Clone a `<template>` once per item. After that change its text and attributes. Never rebuild it with `innerHTML`.
3. One node per item, keyed by id. Add new nodes, remove gone ones, leave the rest. `syncList` from `@tilesbuttons/components` does this (below).
4. A filtered list removes the rows that no longer match. It doesn't hide them. Add them back when they match again.
5. No render-everything-and-diff, no timers that redraw. A component writes only its own tree.

`syncList` creates a node once per id (`create` must fill it: `update` is not called on new nodes), calls `update` on kept ones, removes the ones that left and moves nodes only when the order changed. Removing 1 of 1,000 items is 1 DOM record. The parent holds only these nodes. Full example below.

## API reference

- **`withHandleEvent(Base)`**: calls `this['on' + event.type]`, all lowercase: `onclick`, `onchange`, `onsubmit`, `onkeydown`, `ondblclick`, `onhashchange`. Declare each in `static events`. A pending change renames them to `onClick`, `onKeyDown`; the header comment of `withHandleEvent.js` shows the current form.
- **`withRegister(Base)`**: adds `static tagName` and `static register()`, which calls `customElements.define(prefix + tagName)` with prefix `tb-` (`static nameSpace`). For your own element with a fixed tag, plain `customElements.define('todo-list', TodoList)` is enough.
- **Import map**: `{"imports": {"@tilesbuttons/components/": "./node_modules/@tilesbuttons/components/"}}`. Import single files by path (`.../keyed.js`, `.../withHandleEvent.js`). A browser doesn't read the package `main`, so the bare `@tilesbuttons/components` needs its own entry (`index.js`), and it loads `tb-card` and `tb-button` too. Prefer the files.
- **Theme tokens**: `--tb-font-color`, `--tb-background-color`, `--tb-border-color`, `--tb-control-border-color`, `--tb-hover-background`, `--tb-hover-border-color`, `--tb-outline-color`, `--tb-glow-color`, `--tb-border-radius`, `--tb-border-width`, `--tb-padding`. There is no accent, muted or card-surface token. For a muted text use `color-mix(in srgb, var(--tb-font-color), var(--tb-background-color) 45%)`. For a raised surface use `--tb-background-color` with `--tb-border-color`.
- `tb-card` and `tb-button` are for tile UIs. A form-like list (inputs, checkboxes, rows) doesn't need them; use plain elements and the theme.

## List example

Add, toggle, remove, filter. Rows are standard light DOM: `li > .view > .toggle + label + .destroy`. No wrappers and no whitespace text nodes, so a row is 6 nodes. The edit `input` is created only while a row is edited (on `dblclick` append it and add `li.editing`; on Enter or blur write the title and remove it).
```html
<todo-list>
  <form><input name="title" aria-label="New item" autocomplete="off"></form>
  <ul></ul>
  <p><button data-filter="all">All</button> <button data-filter="open">Open</button> <button data-filter="done">Done</button></p>
</todo-list>
```
```js
import {withHandleEvent} from '@tilesbuttons/components/withHandleEvent.js';
import {syncList} from '@tilesbuttons/components/keyed.js';

const ROW = document.createElement('template');
ROW.innerHTML = '<li><div class="view"><input class="toggle" type="checkbox"><label></label><button class="destroy" aria-label="Remove"></button></div></li>';
const SHOW = {all: () => true, open: (t) => !t.done, done: (t) => t.done};

class TodoList extends withHandleEvent(HTMLElement) {
  static events = [{type: 'submit', passive: false}, 'click', 'change'];
  #items = [];
  #filter = 'all';
  #id = 0;
  #ul;
  connectedCallback() {
    super.connectedCallback();
    this.#ul = this.querySelector('ul');
  }
  onsubmit(e) {
    e.preventDefault();
    const input = e.target.elements.title, title = input.value.trim();
    if (!title) return;
    this.#items.push({id: ++this.#id, title, done: false});
    input.value = '';
    this.#render();
  }
  onchange(e) {
    const id = +e.target.closest('li')?.dataset.id;
    const item = this.#items.find((t) => t.id === id);
    if (item) { item.done = e.target.checked; this.#render(); }
  }
  onclick(e) {
    const filter = e.target.closest('[data-filter]')?.dataset.filter;
    if (filter) this.#filter = filter;
    else if (e.target.closest('.destroy')) {
      const id = +e.target.closest('li').dataset.id;
      this.#items = this.#items.filter((t) => t.id !== id);
    } else return;
    this.#render();
  }
  #render() {
    syncList(this.#ul, this.#items.filter(SHOW[this.#filter]), {
      key: (t) => t.id,
      create: (t) => {
        const li = ROW.content.firstElementChild.cloneNode(true);
        li.dataset.id = t.id;
        updateRow(li, t); // syncList calls update only on kept rows, so fill new ones here
        return li;
      },
      update: updateRow,
    });
  }
}
function updateRow(li, t) {
  const label = li.querySelector('label'), toggle = li.querySelector('.toggle');
  if (label.textContent !== t.title) label.textContent = t.title;
  if (toggle.checked !== t.done) toggle.checked = t.done;
  if (li.classList.contains('completed') !== t.done) li.classList.toggle('completed', t.done);
}
customElements.define('todo-list', TodoList);
```
Filtering removes the rows that don't match and creates them again when they match; toggling one row writes only that row.

## Check it

Count DOM changes for one action. Paste in the console, then do the action.
```js
let n = 0;
new MutationObserver((r) => (n += r.length)).observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
setTimeout(() => console.log('mutations', n));
```
Expect a few per action. Dozens mean you rebuilt something.

Size by gzip:
```sh
node -e "console.log(require('zlib').gzipSync(require('fs').readFileSync(process.argv[1]),{level:9}).length)" app.js
```
Budget: each component under about 3 KB gzipped. More, only for config, gestures and token details: [theme](theme/README.md), [components](components/README.md), [space](space/README.md).

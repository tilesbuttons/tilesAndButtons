/**
 * @license
 * Copyright (c) 2026 Mikhail Vazhenin
 * SPDX-License-Identifier: MIT
 */

import {withRegister} from './withRegister.js';
import {withConfig} from './withConfig.js';
import {withHandleEvent} from './withHandleEvent.js';
import {withSwipeGesture} from './withSwipeGesture.js';
export {withRegister, withConfig, withHandleEvent, withSwipeGesture};

const SHEETS = Symbol('tb.sheets');

/**
 * Builds an element with the DOM API, so no markup string is ever parsed.
 * Props are set as attributes (`true` sets an empty attribute, `false` or null skips it).
 * Children are nodes or strings. Strings become text nodes.
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value === false || value == null) continue;
    el.setAttribute(name, value === true ? '' : String(value));
  }
  el.append(...children.flat());
  return el;
}

/** Makes `old`'s attributes equal `next`'s, touching only the ones that differ. */
function syncAttributes(old, next) {
  for (const {name} of [...old.attributes]) if (!next.hasAttribute(name)) old.removeAttribute(name);
  for (const {name, value} of next.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
  syncLive(old, next);
}

/**
 * Attributes only set the default state of a form control once the user has touched it, so a kept
 * control also gets its live properties, and only when they differ. `checked` always follows the
 * rendered attribute. `value` follows only when render() sets a value attribute (a controlled input),
 * so uncontrolled typing, caret and selection are left alone. A selected option follows `selected`.
 */
function syncLive(old, next) {
  if (old instanceof HTMLInputElement) {
    if ((old.type === 'checkbox' || old.type === 'radio') && old.checked !== next.hasAttribute('checked')) {
      old.checked = next.hasAttribute('checked');
    } else if (next.hasAttribute('value') && old.value !== next.value) old.value = next.value;
  } else if (old instanceof HTMLTextAreaElement) {
    if (next.value !== '' && old.value !== next.value) old.value = next.value;
  } else if (old instanceof HTMLOptionElement) {
    if (next.hasAttribute('selected') && !old.selected) old.selected = true;
  }
}

/**
 * Updates `parent`'s children in place to match `wanted`. A node at the same position with the
 * same type and tag is kept: only its attributes, text and children that differ are changed, so
 * focus, input state and listeners on it survive. Anything else is replaced. No keys, no virtual DOM.
 */
function patch(parent, wanted) {
  const old = [...parent.childNodes];
  wanted.forEach((next, i) => {
    const cur = old[i];
    if (!cur) parent.append(next);
    else if (cur.nodeType !== next.nodeType || cur.nodeName !== next.nodeName) cur.replaceWith(next);
    else if (cur.nodeType === Node.ELEMENT_NODE) {
      syncAttributes(cur, next);
      patch(cur, [...next.childNodes]);
    } else if (cur.data !== next.data) cur.data = next.data;
  });
  old.slice(wanted.length).forEach((n) => n.remove());
}

/** One constructable stylesheet per class, built once from its own `static styles`. */
function sheetsOf(C) {
  if (!Object.hasOwn(C, SHEETS)) {
    const styles = Object.hasOwn(C, 'styles') ? [C.styles].flat() : [];
    C[SHEETS] = styles.map((s) => {
      if (typeof s !== 'string') return s;
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(s);
      return sheet;
    });
  }
  return C[SHEETS];
}

/**
 * Base for every component: registration, configuration (static config inherited
 * down the class chain, configure(), runtime applyConfig/loadConfig), a shadow root with
 * constructable stylesheets, and a small render loop. No framework, no build.
 *
 * - `static styles`: a CSS string or an array of them, adopted into the shadow root.
 * - `render()`: returns a node, an array of nodes or a string. Build nodes with `h()`. A string is
 *   text, never markup.
 * - `render()` must build fresh nodes every time. A cached node that is already in the shadow root at
 *   another index would be moved or emptied by the patch.
 * - Updates patch the shadow tree in place: nodes that keep their position and tag stay (focus, input
 *   state and listeners survive), only differing attributes and text change. Set listeners on the host
 *   or in `firstUpdated()`, not on nodes built in `render()`.
 * - `requestUpdate()`: renders again on the next microtask. `updateComplete` resolves after it.
 */
export class BaseElement extends withConfig(withRegister(HTMLElement)) {
  #complete = Promise.resolve(true);
  #pending = false;
  #first = false;

  constructor() {
    super();
    this.attachShadow({mode: 'open'});
    const own = [];
    // Parent styles first, so subclasses can override them.
    for (let C = this.constructor; C && C !== HTMLElement; C = Object.getPrototypeOf(C)) own.unshift(...sheetsOf(C));
    this.shadowRoot.adoptedStyleSheets = own;
  }

  get updateComplete() {
    return this.#complete;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this.requestUpdate();
  }

  requestUpdate() {
    if (this.#pending) return;
    this.#pending = true;
    this.#complete = Promise.resolve().then(() => {
      this.#pending = false;
      this.#update();
      return true;
    });
  }

  #update() {
    const wanted = [this.render()].flat().map((n) => (n instanceof Node ? n : document.createTextNode(String(n))));
    patch(this.shadowRoot, wanted);
    if (!this.#first) {
      this.#first = true;
      this.firstUpdated?.();
    }
  }

  /** Override: the shadow root's content, built with `h()`. */
  render() {
    return h('slot');
  }
}

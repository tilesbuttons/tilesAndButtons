/**
 * <tb-theme>: lets the viewer choose Auto / Light / Dark.
 *
 * Attributes: value (auto | light | dark, reflected), for (id of the element to theme;
 * default: the document root), compact (boolean: one icon button per theme instead of the
 * labelled radio group). Persists the choice to localStorage when it can.
 * Event: tb-theme-change { value, scheme } (bubbles, composed), where scheme is the
 * resolved light | dark after applying.
 */
export const THEMES = ['auto', 'light', 'dark'];
const LABELS = {auto: 'Auto', light: 'Light', dark: 'Dark'};
const ICONS = {auto: '\u25D0', light: '\u2600', dark: '\u263E'};
const STORAGE_KEY = 'tb-theme';

const store = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage blocked: the choice lasts for this page only */
    }
  },
};

// Built on first use, so importing this file needs no DOM.
let template;
const getTemplate = () => {
  if (template) return template;
  template = document.createElement('template');
  template.innerHTML = `
  <style>
    :host { display: inline-flex; }
    :host([hidden]) { display: none; }
    .icons { display: none; }
    :host([compact]) fieldset { display: none; }
    :host([compact]) .icons { box-sizing: border-box; flex: 1; min-width: 0; display: flex; align-items: stretch; gap: 0.25em; padding: 0.25em; border: 1px solid var(--tb-control-border-color, var(--tb-border-color, currentColor)); border-radius: 999px; }
    .icons button { display: inline-flex; align-items: center; justify-content: center; font: inherit; line-height: 1; padding: 0.25em 0.5em; border: 0; border-radius: 999px; background: none; cursor: pointer; color: var(--tb-font-color, inherit); }
    .icons button:hover:not([aria-pressed='true']) { background: color-mix(in srgb, var(--tb-font-color, currentColor) 12%, transparent); box-shadow: inset 0 0 0 1px var(--tb-hover-border-color, currentColor); }
    .icons button:active:not([aria-pressed='true']) { background: color-mix(in srgb, var(--tb-font-color, currentColor) 22%, transparent); }
    .icons button[aria-pressed='true'] { background: color-mix(in srgb, var(--tb-outline-color, Highlight) 16%, transparent); box-shadow: inset 0 0 0 1px var(--tb-outline-color, Highlight); }
    .icons button:focus-visible { outline: 2px solid var(--tb-outline-color, Highlight); outline-offset: 2px; }
    fieldset { box-sizing: border-box; flex: 1; min-width: 0; display: flex; align-items: stretch; gap: 0.25em; margin: 0; padding: 0.25em; border: 1px solid var(--tb-control-border-color, var(--tb-border-color, currentColor)); border-radius: 999px; }
    legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    label { position: relative; display: inline-flex; align-items: center; justify-content: center; line-height: 1; padding: 0.25em 0.75em; border-radius: 999px; cursor: pointer; color: var(--tb-font-color, inherit); }
    input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
    label:hover:not(:has(input:checked)) { background: color-mix(in srgb, var(--tb-font-color, currentColor) 12%, transparent); box-shadow: inset 0 0 0 1px var(--tb-hover-border-color, currentColor); }
    label:active:not(:has(input:checked)) { background: color-mix(in srgb, var(--tb-font-color, currentColor) 22%, transparent); }
    label:has(input:checked) { background: color-mix(in srgb, var(--tb-outline-color, Highlight) 16%, transparent); box-shadow: inset 0 0 0 1px var(--tb-outline-color, Highlight); }
    label:has(input:focus-visible) { outline: 2px solid var(--tb-outline-color, Highlight); outline-offset: 2px; }
  </style>
  <fieldset part="group">
    <legend>Theme</legend>
    ${THEMES.map((t) => `<label part="option"><input type="radio" name="theme" value="${t}" />${LABELS[t]}</label>`).join('')}
  </fieldset>
  <div class="icons" part="group" role="group" aria-label="Theme">
    ${THEMES.map((t) => `<button type="button" part="option" value="${t}" title="${LABELS[t]}" aria-label="${LABELS[t]}" aria-pressed="false"><span aria-hidden="true">${ICONS[t]}</span></button>`).join('')}
  </div>`;
  return template;
};

// Without a DOM (Node, SSR) the class still exists but is never defined.
export class ThemeElement extends (globalThis.HTMLElement ?? class {}) {
  static observedAttributes = ['value'];

  #media = null;
  #onMedia = () => this.value === 'auto' && this.#notify();

  constructor() {
    super();
    this.attachShadow({mode: 'open'}).append(getTemplate().content.cloneNode(true));
    this.shadowRoot.addEventListener('change', this);
    this.shadowRoot.addEventListener('click', this);
  }

  get target() {
    const id = this.getAttribute('for');
    return (id && document.getElementById(id)) || document.documentElement;
  }

  get storageKey() {
    const id = this.getAttribute('for');
    return id ? `${STORAGE_KEY}:${id}` : STORAGE_KEY;
  }

  get value() {
    const v = this.getAttribute('value');
    return THEMES.includes(v) ? v : 'auto';
  }

  set value(v) {
    this.setAttribute('value', THEMES.includes(v) ? v : 'auto');
  }

  /** Resolved scheme of the target: 'light' | 'dark'. */
  get scheme() {
    return getComputedStyle(this.target).getPropertyValue('--tb-scheme').trim() || 'light';
  }

  connectedCallback() {
    const stored = store.get(this.storageKey);
    if (THEMES.includes(stored)) this.setAttribute('value', stored);
    this.#apply();
    this.#media = matchMedia('(prefers-color-scheme: dark)');
    this.#media.addEventListener('change', this.#onMedia);
  }

  disconnectedCallback() {
    this.#media?.removeEventListener('change', this.#onMedia);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && this.isConnected) {
      this.#apply();
      this.#notify();
    }
  }

  handleEvent(event) {
    const choice = event.type === 'change' ? event.target : event.target.closest('button[value]');
    if (choice && (event.type === 'click' ? choice.matches('button') : choice.name === 'theme')) {
      store.set(this.storageKey, choice.value);
      this.value = choice.value;
    }
  }

  #apply() {
    const value = this.value;
    this.target.setAttribute('data-theme', value);
    for (const input of this.shadowRoot.querySelectorAll('input')) {
      input.checked = input.value === value;
    }
    for (const button of this.shadowRoot.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.value === value));
    }
  }

  #notify() {
    this.dispatchEvent(
      new CustomEvent('tb-theme-change', {
        bubbles: true,
        composed: true,
        detail: {value: this.value, scheme: this.scheme},
      })
    );
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('tb-theme')) customElements.define('tb-theme', ThemeElement);

---
tile: 0-3
title: Live demo
---

<!-- GENERATED from 03-demo.md.tpl by inline-space.mjs: edit the template, not 03-demo.md. -->
<style>
/*
 * tilesAndButtons relative space model.
 *
 * data-space on any element sets its font size; every spacing token is in em, so
 * padding, margins, gaps, radii and borders scale with the text of that subtree.
 * - Levels (xx-small … xxx-large) are multiples of 1rem: they follow the viewer's
 *   default font size and zoom, and ignore the parent.
 * - Steps (smaller | larger) move one --tb-space-step from the parent's size, so
 *   they compose: larger inside larger is 1.44×.
 */

:root {
  --tb-space-step: 1.2;
  --tb-padding: 0.5em;
  --tb-margin: 0em;
  --tb-gap: 0.5em;
  --tb-border-radius: 0.25em;
  --tb-border-width: 0.0625em;
  --tb-outline-width: 0.125em;
  --tb-line-height: 1.4; /* unitless, so each element multiplies its own font size */
  line-height: var(--tb-line-height);
}

/* Levels: CSS keyword ratios, anchored to the root font size. */
[data-space='xx-small'] { font-size: 0.6rem; }
[data-space='x-small'] { font-size: 0.75rem; }
[data-space='small'] { font-size: 0.889rem; }
[data-space='medium'] { font-size: 1rem; }
[data-space='large'] { font-size: 1.2rem; }
[data-space='x-large'] { font-size: 1.5rem; }
[data-space='xx-large'] { font-size: 2rem; }
[data-space='xxx-large'] { font-size: 3rem; }

/* Steps: relative to the parent's font size. */
[data-space='smaller'] { font-size: calc(1em / var(--tb-space-step)); }
[data-space='larger'] { font-size: calc(1em * var(--tb-space-step)); }

/* Apply the tokens. Each em resolves against this element's own font size. */
[data-space-model='relative'] {
  box-sizing: border-box;
  padding: var(--tb-padding);
  margin: var(--tb-margin);
  gap: var(--tb-gap);
  border-radius: var(--tb-border-radius);
  border-width: var(--tb-border-width);
  outline-width: var(--tb-outline-width);
  line-height: var(--tb-line-height);
}
.demo { --tb-gap: 0.3em; min-width: 0; display: flex; flex-direction: column; gap: 1.25em; }
.demo > .demo-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--tb-gap) 1em; }
.demo .panes { display: grid; gap: 1.5em; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14em), 1fr)); align-items: start; } /* two columns when they fit, stacked on a phone */
.demo .pane { --tb-gap: 0.3em; --tb-padding: 0; min-width: 0; overflow-wrap: anywhere; display: flex; flex-direction: column; gap: 0.75em; border: 0; background: none; box-shadow: none; }
.demo .pane > strong { font-weight: 600; }
.demo .pick tb-button { flex: 1 1 auto; min-width: 0; }
.demo .card { --tb-gap: 0.4em; --tb-padding: 0.9em; min-width: 0; max-width: 100%; outline: solid var(--tb-outline-width) transparent; }
.demo .card.flash { animation: demo-flash 0.7s ease-out; }
@keyframes demo-flash { from { outline-color: var(--tb-outline-color); } to { outline-color: transparent; } }
@media (prefers-reduced-motion: reduce) { .demo .card.flash { animation: none; } }
.demo .card .name { font-weight: 600; }
.demo .caption { opacity: 0.7; }
.demo, .demo .panes { padding: 0; }
.demo .card { position: relative; }
/* Pattern: the card's nine slots as a 3x3 grid. Children pick a corner with slot=, the rest fill the middle row. */
.demo .card::part(root) { display: grid; grid-template-columns: auto 1fr auto; grid-template-areas: "left center right" "rule2 rule2 rule2" "bottom-left bottom-left bottom-right"; align-items: center; gap: calc(var(--tb-gap) * 2); padding: 0; background: none; box-shadow: none; border-radius: 0; }
/* The card's padding is the only inset: header, middle and footer share its edges. Zero specificity, so the theme's pills keep their own padding. */
:where(.demo .card > *) { padding: 0; margin: 0; background: none; box-shadow: none; }
.demo .card .info { display: flex; flex-direction: column; gap: 0.5em; }
/* Trim the text boxes to cap height and baseline, so the name and caption center on the price pill. */
.demo .card .info > * { text-box: trim-both cap alphabetic; }
.demo .card { --tb-media-ratio: 1 / 1; }
/* The image is sized in em, so it grows and shrinks with the card's data-space. */
.demo .card > .media { width: 3.5em; }
.demo .card > .media svg { width: 55%; height: 55%; }
.demo .card > [slot="left"] { grid-area: left; }
/* A divider in place of an inner box: an <hr> on their own grid rows, out to the card's edges. */
.demo .card > hr { margin: 0 calc(-1 * var(--tb-padding)); border: 0; border-top: var(--tb-border-width) solid var(--tb-border-color); }
.demo .card > hr.rule2 { grid-area: rule2; }
.demo .card > [slot="right"] { grid-area: right; justify-self: end; }
.demo .card > :not([slot]) { grid-area: center; }
.demo .card > [slot="bottom-left"] { grid-area: bottom-left; justify-self: start; }
.demo .card > [slot="bottom-right"] { grid-area: bottom-right; justify-self: end; }
/* Pattern: a primary tb-button. The accent tone fills the inner button (tones style light-DOM pills only). */
.demo tb-button[data-tone="accent"]::part(button) { color: var(--tb-on-tone); background-color: var(--tb-tone); border-color: var(--tb-tone); }
/* Filled pill states, like the theme's .pill[data-tone]: a light overlay on the fill, no halo ring around it. Keyboard focus keeps an outline. */
.demo tb-button[data-tone="accent"]::part(button):is(:hover, :active, :focus-visible) { color: var(--tb-on-tone); border-color: var(--tb-tone); box-shadow: none; background-image: linear-gradient(color-mix(in srgb, var(--tb-on-tone) 16%, transparent), color-mix(in srgb, var(--tb-on-tone) 16%, transparent)); }
.demo tb-button[data-tone="accent"]::part(button):focus-visible { outline: 2px solid var(--tb-tone); outline-offset: 2px; }
/* Pattern: segmented picker. tb-buttons in a row, inner corners square, shared edges overlap. */
.demo .pick { display: flex; }
.demo .pick tb-button::part(button) { width: 100%; justify-content: center; border-radius: 0; }
.demo .pick tb-button + tb-button { margin-inline-start: -1px; }
.demo .pick tb-button:first-child::part(button) { border-start-start-radius: 999px; border-end-start-radius: 999px; }
.demo .pick tb-button:last-child::part(button) { border-start-end-radius: 999px; border-end-end-radius: 999px; }
.demo .pick tb-button[aria-pressed="true"] { position: relative; z-index: 1; }
.demo .note { color: var(--deck-muted); font-size: 0.9em; flex: 1 1 14em; }
.demo .meta { color: var(--deck-muted); font-variant-numeric: tabular-nums; font-size: 0.8em; }
</style>
<script>
var tbComponents = (function (exports) {
    'use strict';

    const DEFINED = Symbol('defined');

    function withRegister(Base) {
        return class Register extends Base {
            constructor() {
                super();
            }

            static nameSpace = 'tb-';
            static register(tagName) {
                tagName = tagName ?? `${this.nameSpace}${this.tagName}`;
                if (!tagName) {
                    throw `Tag name required`
                }

                if (!window?.customElements) {
                    throw `Invalid environment`;
                }

                const registry = window.customElements;
                if (registry.get(tagName)) {
                    console.warn(`Custom element ${tagName} already defined`);
                    return registry.get(tagName);
                }
                // One constructor cannot be defined under two names.
                const Ctor = Object.hasOwn(this, DEFINED) ? class extends this {} : this;
                registry.define(tagName, Ctor);
                this[DEFINED] = true;
                return Ctor;
            }
        }
    }

    // Configuration pattern for the base component. See README "Configuration".
    //
    // Cheap path (this file, synchronous): `static config` per class, merged down the
    // prototype chain, frozen and cached; `configure()` returns a configured subclass.
    // Powerful path (configRuntime.js, loaded with import() on first use): change
    // notification, warnings, shadowing logs, `loadConfig()` with fetched JSON.
    //
    // Precedence, lowest → highest, per class level (closest class wins):
    //   parent resolved → own static config → own runtime layer → element attributes

    const IS_BASE = Symbol('tb.configBase'); // marks the class withConfig() creates
    const RUNTIME = Symbol('tb.runtimeConfig'); // a class's own runtime layer
    const CACHE = Symbol('tb.configCache'); // a class's own resolved cache
    const WRITTEN = Symbol('tb.configWritten'); // attribute values an element wrote from config
    const INTERNALS = Symbol('tb.internals');
    const BLOCKED$1 = new Set(['__proto__', 'constructor', 'prototype']); // prototype-pollution guard
    const NAME_KEYS = ['nameSpace', 'tagName']; // fixed once the element is defined
    const ROOT = Object.freeze({}); // the base's parent: one object, so its cache holds

    /** Connected elements built on withConfig; read only when runtime config is applied. */
    const connected = new Set();
    /** Classes whose config has been resolved (for shadowing reports). */
    const known = new Set();

    const isPlainObject = (v) =>
      v !== null &&
      typeof v === 'object' &&
      (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);

    const copy = (v) => (Array.isArray(v) ? v.map(copy) : isPlainObject(v) ? deepMerge({}, v) : v);

    /** Objects merge key by key at any depth; arrays and primitives replace. */
    function deepMerge(base, over) {
      const out = {...base};
      for (const key of Object.keys(over)) {
        if (BLOCKED$1.has(key)) continue;
        const v = over[key];
        out[key] = isPlainObject(v) && isPlainObject(out[key]) ? deepMerge(out[key], v) : copy(v);
      }
      return out;
    }

    /** Runtime layers accumulate; `null` removes an override (back to the inherited value). */
    function mergeLayer(layer, over) {
      const out = {...layer};
      for (const key of Object.keys(over)) {
        if (BLOCKED$1.has(key)) continue;
        const v = over[key];
        if (v === null) {
          delete out[key];
        } else if (isPlainObject(v)) {
          const merged = mergeLayer(isPlainObject(out[key]) ? out[key] : {}, v);
          if (Object.keys(merged).length) out[key] = merged;
          else delete out[key];
        } else {
          out[key] = copy(v);
        }
      }
      return out;
    }

    function deepFreeze(v) {
      if (v && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.values(v).forEach(deepFreeze);
        Object.freeze(v);
      }
      return v;
    }

    /** A class's own static config, plus legacy `static tagName` / `nameSpace`. */
    function ownStatic(C) {
      const own = Object.hasOwn(C, 'config') && isPlainObject(C.config) ? {...C.config} : {};
      for (const key of NAME_KEYS) {
        if (!(key in own) && Object.hasOwn(C, key) && typeof C[key] === 'string') own[key] = C[key];
      }
      return own;
    }

    const isBase = (C) => Object.hasOwn(C, IS_BASE);

    /** Walks a class up to its withConfig base. */
    function findBase(C) {
      for (let c = C; c && c !== HTMLElement; c = Object.getPrototypeOf(c)) if (isBase(c)) return c;
      return undefined;
    }

    function resolve(C) {
      const parent = isBase(C) ? ROOT : resolve(Object.getPrototypeOf(C));
      const rt = Object.hasOwn(C, RUNTIME) ? C[RUNTIME] : undefined;
      const cache = Object.hasOwn(C, CACHE) ? C[CACHE] : undefined;
      if (cache && cache.parent === parent && cache.rt === rt) return cache.value;
      const value = deepFreeze(deepMerge(deepMerge(parent, ownStatic(C)), rt ?? {}));
      C[CACHE] = {parent, rt, value};
      known.add(C);
      return value;
    }

    /** Reflects scalar config keys listed in `configAttributes` onto the host; author attributes win. */
    function syncConfigAttributes(el) {
      const map = el.constructor.configAttributes ?? {};
      const cfg = el.constructor.resolvedConfig;
      for (const [key, attr] of Object.entries(map)) {
        const cur = el.getAttribute(attr);
        const mine = el[WRITTEN]?.[key];
        if (cur !== null && cur !== mine) {
          if (el[WRITTEN]) delete el[WRITTEN][key]; // the author set it: theirs from now on
          continue;
        }
        const want = cfg[key];
        if (want === undefined || want === null || typeof want === 'object') {
          if (cur !== null) el.removeAttribute(attr);
          if (el[WRITTEN]) delete el[WRITTEN][key];
          continue;
        }
        const s = String(want);
        if (cur !== s) el.setAttribute(attr, s);
        (el[WRITTEN] ??= {})[key] = s;
      }
    }

    const runtime = () => Promise.resolve().then(function () { return configRuntime; });

    function withConfig(Base) {
      return class Config extends Base {
        static [IS_BASE] = true;

        /** Each class declares only its own keys; resolvedConfig merges the chain. */
        static config = {nameSpace: 'tb-'};

        /** Scalar config keys that reflect to host attributes (attributes win per element). */
        static configAttributes = {surface: 'data-surface', space: 'data-space'};

        /** Merged along the prototype chain, deep-frozen, cached per class. */
        static get resolvedConfig() {
          return resolve(this);
        }

        /** Dynamic: a new subclass with `overrides` merged in; this class is untouched. */
        static configure(overrides = {}) {
          const Parent = this;
          const Configured = class extends Parent {
            static config = overrides;
          };
          Object.defineProperty(Configured, 'name', {value: `${Parent.name}Configured`});
          return Configured;
        }

        /**
         * Runtime layer on this class (reaches its subclasses). Takes effect synchronously;
         * the returned promise resolves once connected elements are notified.
         * Options: { replace: true } drops the previous runtime layer first.
         */
        static applyConfig(overrides, {replace = false} = {}) {
          if (!isPlainObject(overrides)) throw new TypeError('applyConfig expects a plain object');
          const ignored = NAME_KEYS.filter((k) => k in overrides);
          const values = {...overrides};
          ignored.forEach((k) => delete values[k]);

          const before = new Map();
          for (const el of connected) if (el instanceof this) before.set(el, el.constructor.resolvedConfig);

          const prev = Object.hasOwn(this, RUNTIME) ? this[RUNTIME] : {};
          this[RUNTIME] = mergeLayer(replace ? {} : prev, values);

          return runtime().then((m) => m.afterApply(this, values, before, ignored));
        }

        /** Fetches JSON (URL) or takes an object, then applies it; see configRuntime.js. */
        static loadConfig(source, options) {
          return runtime().then((m) => m.loadConfig(this, source, options));
        }

        /** Resolved config for this element, with its own attributes on top. */
        get config() {
          const cfg = this.constructor.resolvedConfig;
          const map = this.constructor.configAttributes ?? {};
          let out = cfg;
          for (const [key, attr] of Object.entries(map)) {
            const v = this.getAttribute(attr);
            if (v !== null && v !== cfg[key]) out = {...out, [key]: v};
          }
          return out === cfg ? cfg : Object.freeze(out);
        }

        /** Lazily attached ElementInternals. Components use this, never attachInternals(). */
        get internals() {
          return (this[INTERNALS] ??= this.attachInternals());
        }

        connectedCallback() {
          super.connectedCallback?.();
          connected.add(this);
          syncConfigAttributes(this);
        }

        disconnectedCallback() {
          super.disconnectedCallback?.();
          connected.delete(this);
        }
      };
    }

    // The element is its own listener (`addEventListener(type, this)`): one handleEvent(event)
    // calls the camelCase method for the type (click -> onClick, pointerdown -> onPointerDown).
    // Native `el.onclick = fn` is a different, lowercase property and keeps working beside it.
    // No bound functions to keep or remove.
    // See README "Gestures".
    //
    //   class X extends withHandleEvent(HTMLElement) {
    //     static events = ['click', {type: 'keydown', target: 'document'}];
    //     onClick(event) {}
    //     onKeyDown(event) {}
    //   }
    //
    // Entries are a type or {type, target, passive, capture}. Passive is the default, so a
    // handler cannot preventDefault(); pass `passive: false` when it must. `target` is
    // 'document', 'window', a function returning the target, or omitted (the element).
    // Each class adds its own `static events`; the lists of the whole class chain are used.

    // Event types are single lowercase words, so a compound type needs its word breaks spelled out.
    // Anything not listed gets its first letter capitalized; `my-event` becomes onMyEvent.
    Object.fromEntries(
      [
        'pointerDown pointerUp pointerMove pointerCancel pointerEnter pointerLeave pointerOver pointerOut',
        'mouseDown mouseUp mouseMove mouseEnter mouseLeave mouseOver mouseOut',
        'touchStart touchEnd touchMove touchCancel',
        'keyDown keyUp keyPress',
        'dragStart dragEnd dragEnter dragLeave dragOver',
        'focusIn focusOut',
        'dblClick contextMenu hashChange popState visibilityChange beforeUnload',
        'animationStart animationEnd transitionEnd',
      ]
        .join(' ')
        .split(' ')
        .map((name) => [name.toLowerCase(), name]),
    );

    /**
     * @license
     * Copyright (c) 2026 Mikhail Vazhenin
     * SPDX-License-Identifier: MIT
     */


    const SHEETS = Symbol('tb.sheets');

    /**
     * Builds an element with the DOM API, so no markup string is ever parsed.
     * Props are set as attributes (`true` sets an empty attribute, `false` or null skips it).
     * Children are nodes or strings. Strings become text nodes.
     */
    function h(tag, props = {}, ...children) {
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
    class BaseElement extends withConfig(withRegister(HTMLElement)) {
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

    /**
     * Relative space model for component styles (tokens and levels live in ../space/space.css).
     * - Font size is inherited, never reset, so components follow data-space and <tb-space>.
     * - `size` is an optional step relative to the parent: 'smaller' | 'larger'.
     *   Authors override it with data-space on the host (document styles beat :host).
     * - Spacing comes from the em tokens, resolved at each element.
     */
    const STEPS = {
      smaller: 'calc(1em / var(--tb-space-step, 1.2))',
      larger: 'calc(1em * var(--tb-space-step, 1.2))',
    };

    const spaceModel = ({size} = {}) => {
      const fontSize = STEPS[size] ? `font-size: ${STEPS[size]};` : '';
      return `
    box-sizing: border-box;
    ${fontSize}
    padding: var(--tb-padding, 0em);
    margin: var(--tb-margin, 0em);
    line-height: var(--tb-line-height, inherit);
    border-radius: var(--tb-border-radius, 0em);
    outline-width: var(--tb-outline-width, 0em);
    border-width: var(--tb-border-width, 0em);
  `;
    };

    const colorModel = () => {
      return `
    background-color: var(--tb-background-color, inherit);
    color: var(--tb-font-color, inherit);
    border-color: var(--tb-border-color, inherit);
    outline-color: var(--tb-outline-color, inherit);
    box-shadow: var(--tb-box-shadow, inherit);
  `;
    };

    /**
     * @license
     * Copyright (c) 2026 Mikhail Vazhenin
     * SPDX-License-Identifier: MIT
     */

    const ROWS = new WeakMap(); // parent -> Map(key -> node)

    /**
     * Keeps `parent`'s children in step with `items`, one node per key, touching only what changed.
     * - `key(item)`: a unique, stable key (an id).
     * - `create(item)`: builds the node for a new key. Called once per key.
     * - `update(node, item)`: optional. Called for every kept key, so write only values that differ.
     * Nodes whose key left are removed, new keys are added, kept nodes stay in the DOM (focus, input
     * state and listeners survive) and are moved only when the order changed. Removing 1 of 1,000 items
     * is 1 DOM record. `parent` must hold only this list's nodes. Duplicate keys are not supported.
     * Returns the Map of key -> node.
     */
    function syncList(parent, items, {key, create, update}) {
      const old = ROWS.get(parent) ?? new Map();
      const rows = new Map();
      for (const item of items) {
        const k = key(item);
        let node = old.get(k);
        if (node) update?.(node, item);
        else node = create(item);
        rows.set(k, node);
      }
      for (const [k, node] of old) if (!rows.has(k)) node.remove();
      let cursor = parent.firstChild;
      for (const node of rows.values()) {
        if (node === cursor) cursor = cursor.nextSibling;
        else parent.insertBefore(node, cursor);
      }
      ROWS.set(parent, rows);
      return rows;
    }

    /**
     * @license
     * Copyright (c) 2026 Mikhail Vazhenin
     * SPDX-License-Identifier: MIT
     */


    /**
     * Slots are rendered only when the host has a child for them, so a plain card or button carries
     * few shadow nodes. One shared observer re-renders a host when a direct child is added or removed,
     * or when a slot attribute changes. `watchSlots(host)` runs in connectedCallback.
     */
    const slotWatcher = new MutationObserver((records) => {
      for (const r of records) (r.type === 'attributes' ? r.target.parentElement : r.target)?.requestUpdate?.();
    });
    const watchSlots = (host) => {
      slotWatcher.observe(host, {childList: true, attributes: true, attributeFilter: ['slot'], subtree: true});
    };
    const slotNames = (host) => new Set([...host.children].map((c) => c.getAttribute('slot') ?? ''));
    const CARD_SLOTS = ['top-left', 'top', 'top-right', 'left', '', 'right', 'bottom-left', 'bottom', 'bottom-right'];

    /**
     * A nine-slot card. One layout primitive for tiles: a thumbnail, a short name, actions.
     *
     * @slot - The center of the card
     * @slot top-left, top, top-right, left, right, bottom-left, bottom, bottom-right
     * @csspart root - The grid that holds the slots
     */
    class CardElement extends BaseElement {
      static styles = `
    :host,
    [data-root],
    ::slotted(*) {
      ${spaceModel()}
      ${colorModel()}
    }
    :host {
      display: block;
    }
  `;
      static tagName = 'card';

      connectedCallback() {
        super.connectedCallback();
        watchSlots(this);
      }

      /** The default slot always renders (it also takes text). Named slots render when a child uses them. */
      render() {
        const used = slotNames(this);
        return h(
          'div',
          {'data-root': true, part: 'root'},
          CARD_SLOTS.filter((name) => !name || used.has(name)).map((name) => h('slot', {name: name || null})),
        );
      }
    }

    /**
     * A button. The look comes from the theme tokens: a pill, a 1px border, the accent on
     * hover, focus and press. data-surface="glass" on the host gives the glass surface.
     * Size comes from the space model (one step above its context).
     *
     * @slot - The label
     * @slot icon - An icon before the label
     * @csspart button - The inner button
     */
    class ButtonElement extends BaseElement {
      static styles = `
    :host {
      ${spaceModel({size: 'larger'})}
      ${colorModel()}
      display: inline-block;
      padding: 0;
      border: 0;
      background: none;
      --tb-border-radius: 999px;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 0.4em;
      box-sizing: border-box;
      width: 100%;
      padding: 0.45em 1em;
      border: 1px solid var(--tb-border-color, currentColor);
      border-radius: 999px;
      background: transparent;
      color: var(--tb-font-color, inherit);
      font: inherit;
      cursor: pointer;
    }
    button {
      transition: box-shadow 300ms ease;
      /* No native tap box: the press glow shows the tap in the pill shape. */
      -webkit-tap-highlight-color: transparent;
    }
    /* Hover only where the device hovers: touch keeps :hover on the last tapped button. */
    @media (hover: hover) {
      button:hover {
        box-shadow: var(--tb-hover-shadow, none);
        color: var(--tb-accent-color, var(--tb-hover-color, inherit));
        border-color: var(--tb-accent-color, var(--tb-hover-border-color, currentColor));
      }
    }
    button:active {
      transition-duration: 0s; /* press shows at once, then fades out */
      box-shadow: var(--tb-active-shadow, none);
      background: var(--tb-hover-background, transparent);
    }
    /* An open trigger looks pressed. aria-expanded is set on the <tb-button> host by the author;
       the inner button never gets it, so the rule reads the host attribute. */
    :host([aria-expanded='true']:not([disabled])) button {
      box-shadow: var(--tb-active-shadow, none);
      background: var(--tb-hover-background, transparent);
    }
    :host([aria-expanded='true']:not([disabled])) button,
    button:active,
    button:focus-visible {
      color: var(--tb-accent-color, var(--tb-hover-color, inherit));
      border-color: var(--tb-accent-color, var(--tb-hover-border-color, currentColor));
    }
    /* Selected: the theme look of button[aria-pressed='true']. aria-pressed is set on the host by
       the author; render() forwards it to the inner button for assistive tech. */
    :host([aria-pressed='true']:not([disabled])) button {
      background: color-mix(in srgb, var(--tb-background-color, transparent), var(--tb-outline-color, currentColor) 16%);
      border-color: var(--tb-outline-color, currentColor);
      box-shadow: inset 0 0 0 1px var(--tb-outline-color, currentColor);
    }
    @media (hover: hover) {
      :host([aria-pressed='true']:not([disabled])) button:hover {
        background: color-mix(in srgb, var(--tb-background-color, transparent), var(--tb-outline-color, currentColor) 24%);
        border-color: var(--tb-outline-color, currentColor);
        box-shadow: inset 0 0 0 1px var(--tb-outline-color, currentColor);
      }
    }
    button:focus-visible,
    :host([aria-expanded='true']:not([disabled])) button:focus-visible {
      outline: 2px solid var(--tb-outline-color, currentColor);
      outline-offset: 2px;
      box-shadow: var(--tb-focus-shadow, none);
    }
    /* The icon slot glows with the control, the text does not. Dark gets a faint halo; light has
       none (--tb-icon-filter stays none). Zero specificity: one outer class can override it. */
    button {
      --tb-icon-filter: none;
    }
    @container style(--tb-scheme: dark) {
      button {
        --tb-icon-filter: drop-shadow(0 0 0.2em var(--tb-icon-halo));
      }
    }
    ::slotted([slot='icon']) {
      transition:
        color 300ms ease,
        filter 300ms ease;
    }
    @media (hover: hover) {
      button:hover ::slotted([slot='icon']) {
        color: var(--tb-icon-on, inherit);
      }
    }
    button:active ::slotted([slot='icon']),
    button:focus-visible ::slotted([slot='icon']),
    :host([aria-expanded='true']:not([disabled])) ::slotted([slot='icon']) {
      color: var(--tb-icon-on, inherit);
      filter: var(--tb-icon-filter);
      transition-duration: 0s;
    }
    @media (prefers-reduced-motion: reduce) {
      button,
      ::slotted([slot='icon']) {
        transition: none;
      }
    }
    :host([data-surface='glass']) button {
      border-color: transparent;
    }
    :host([disabled]) button {
      box-shadow: none;
      opacity: 0.5;
      cursor: not-allowed;
    }
  `;
      static tagName = 'button';

      static get observedAttributes() {
        return ['disabled', 'aria-pressed'];
      }

      attributeChangedCallback() {
        this.requestUpdate();
      }

      connectedCallback() {
        super.connectedCallback();
        watchSlots(this);
      }

      /** The icon slot renders only when an icon child is there. */
      render() {
        const icon = slotNames(this).has('icon') ? [h('slot', {name: 'icon'})] : [];
        const props = {part: 'button', type: 'button', disabled: this.hasAttribute('disabled')};
        const pressed = this.getAttribute('aria-pressed');
        if (pressed !== null) props['aria-pressed'] = pressed;
        return h('button', props, icon, h('slot'));
      }
    }

    // Runtime half of the configuration pattern. Loaded with import() the first time
    // applyConfig() or loadConfig() runs, so static-only components never pay for it.

    const get = (obj, path) => path.reduce((o, k) => (o == null ? undefined : o[k]), obj);
    const same = (a, b) => a === b || (typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));

    /** Leaf paths that differ between two resolved configs, e.g. ['labels.ok', 'surface']. */
    function diffPaths(a = {}, b = {}, prefix = []) {
      const out = [];
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const p = [...prefix, key];
        if (isPlainObject(a[key]) && isPlainObject(b[key])) out.push(...diffPaths(a[key], b[key], p));
        else if (!same(a[key], b[key])) out.push(p.join('.'));
      }
      return out;
    }

    /** Leaf paths in an override object (null leaves included). */
    function leafPaths(obj, prefix = []) {
      return Object.keys(obj).flatMap((k) =>
        isPlainObject(obj[k]) && Object.keys(obj[k]).length ? leafPaths(obj[k], [...prefix, k]) : [[...prefix, k]],
      );
    }

    /** Static-only config of a class (no runtime layers): what the code declares. */
    function declared(C) {
      const chain = [];
      for (let c = C; c; c = Object.getPrototypeOf(c)) {
        chain.unshift(c);
        if (isBase(c)) break;
      }
      return chain.reduce((acc, c) => mergeDeclared(acc, ownStatic(c)), {});
    }
    const mergeDeclared = (a, b) => {
      const out = {...a};
      for (const [k, v] of Object.entries(b)) out[k] = isPlainObject(v) && isPlainObject(out[k]) ? mergeDeclared(out[k], v) : v;
      return out;
    };

    const label = (C) => customElements.getName?.(C) ?? C.name ?? 'component';

    /** Warns about keys no class in the chain declares (shallowest missing level only). */
    const BLOCKED = new Set(['__proto__', 'constructor', 'prototype']);

    function warnUnknown(C, values) {
      const decl = declared(C);
      for (const key of Object.keys(C.configAttributes ?? {})) if (!(key in decl)) decl[key] = undefined; // declared by the base
      const walk = (obj, d, prefix) => {
        for (const k of Object.keys(obj)) {
          const p = [...prefix, k];
          if (BLOCKED.has(k)) {
            console.warn(`[tb config] ${label(C)}: key "${p.join('.')}" ignored (reserved)`);
            continue;
          }
          if (!d || !(k in d)) console.warn(`[tb config] ${label(C)}: unknown key "${p.join('.')}" (not declared in the class chain; kept)`);
          else if (isPlainObject(obj[k]) && isPlainObject(d[k])) walk(obj[k], d[k], p);
        }
      };
      walk(values, decl, []);
    }

    /** Logs when a value applied on C is shadowed by a closer class that declares the key. */
    function logShadowed(C, values) {
      const paths = leafPaths(values).filter((p) => get(values, p) !== null);
      for (const K of known) {
        if (K === C || !(K.prototype instanceof C)) continue;
        const mine = K.resolvedConfig;
        for (const p of paths) {
          if (!same(get(mine, p), get(C.resolvedConfig, p))) {
            console.info(`[tb config] "${p.join('.')}" applied on ${label(C)} is shadowed in ${label(K)} (closest class wins)`);
          }
        }
      }
    }

    /** Called by applyConfig() after the runtime layer is updated. */
    function afterApply(C, values, before, ignored) {
      if (ignored.length) {
        console.warn(`[tb config] ${label(C)}: ${ignored.join(', ')} ignored at runtime (the tag is already defined)`);
      }
      warnUnknown(C, values);
      logShadowed(C, values);

      const all = new Set();
      for (const [el, old] of before) {
        const changed = diffPaths(old, el.constructor.resolvedConfig);
        if (!changed.length) continue;
        changed.forEach((p) => all.add(p));
        syncConfigAttributes(el);
        el.configChangedCallback?.(changed);
        el.requestUpdate?.();
        el.dispatchEvent(new CustomEvent('tb-config-changed', {bubbles: true, composed: true, detail: {changed}}));
      }
      return {changed: [...all]};
    }

    const TAG = /^[a-z][a-z0-9._]*-[a-z0-9._-]*$/;
    const isTagMap = (data) => {
      const keys = Object.keys(data);
      return keys.length > 0 && keys.every((k) => k === '*' || TAG.test(k));
    };

    // Hold each CustomStateSet: WebKit drops states when its wrapper object is collected.
    const stateSets = new WeakMap();
    const statesOf = (el) => {
      if (!stateSets.has(el)) stateSets.set(el, el.internals.states);
      return stateSets.get(el);
    };

    function setConfiguring(C, on) {
      for (const el of connected) {
        if (!(el instanceof C)) continue;
        try {
          if (on) statesOf(el).add('configuring');
          else statesOf(el).delete('configuring');
        } catch {
          // No CustomStateSet (or internals taken): the state is a progressive enhancement.
        }
      }
    }

    /**
     * Applies runtime config from a URL (fetched JSON) or an object.
     * - Plain config: applied to C.
     * - Tag map: { "*": {...}, "gx-check": {...} } — "*" goes to the base (found by walking
     *   the prototype chain), each tag to customElements.get(tag); a tag not defined yet
     *   gets its part when it registers (customElements.whenDefined).
     * Resolves true on success; on failure warns, keeps the current values, resolves false.
     */
    async function loadConfig(C, source, {replace = false} = {}) {
      setConfiguring(C, true);
      try {
        let data = source;
        if (typeof source === 'string' || source instanceof URL) {
          const res = await fetch(source);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          data = await res.json();
        }
        if (!isPlainObject(data)) throw new Error('config must be a JSON object');

        if (!isTagMap(data)) {
          await C.applyConfig(data, {replace});
          return true;
        }
        const jobs = [];
        if (data['*']) jobs.push(findBase(C).applyConfig(data['*'], {replace}));
        for (const [tag, values] of Object.entries(data)) {
          if (tag === '*') continue;
          const K = customElements.get(tag);
          if (K?.applyConfig) {
            jobs.push(K.applyConfig(values, {replace}));
          } else if (K) {
            console.warn(`[tb config] <${tag}> is not a configurable component; skipped`);
          } else {
            console.info(`[tb config] <${tag}> is not defined yet; its config applies when it registers`);
            customElements.whenDefined(tag).then((D) => (D ?? customElements.get(tag)).applyConfig?.(values, {replace}));
          }
        }
        await Promise.all(jobs);
        return true;
      } catch (err) {
        console.warn(`[tb config] loadConfig failed (${err.message}); keeping current values`);
        return false;
      } finally {
        setConfiguring(C, false);
      }
    }

    var configRuntime = /*#__PURE__*/Object.freeze({
        __proto__: null,
        afterApply: afterApply,
        diffPaths: diffPaths,
        loadConfig: loadConfig
    });

    exports.BaseElement = BaseElement;
    exports.ButtonElement = ButtonElement;
    exports.CardElement = CardElement;
    exports.h = h;
    exports.syncList = syncList;
    exports.withConfig = withConfig;
    exports.withRegister = withRegister;

    return exports;

})({});
</script>
<script type="module">
/**
 * <tb-space>: lets the viewer make a page (or one element) smaller or larger.
 * Text and spacing scale together through the relative space model (space.css).
 *
 * Attributes: value (a level, reflected; default medium), for (id of the element to
 * size; default the document root). Persists the choice to localStorage when it can.
 * Event: tb-space-change { value, fontSize } (bubbles, composed), fontSize in px.
 */
export const LEVELS = ['xx-small', 'x-small', 'small', 'medium', 'large', 'x-large', 'xx-large', 'xxx-large'];
const DEFAULT = 'medium';
const STORAGE_KEY = 'tb-space';
const LABELS = {
  'xx-small': 'XX-Small', 'x-small': 'X-Small', small: 'Small', medium: 'Medium',
  large: 'Large', 'x-large': 'X-Large', 'xx-large': 'XX-Large', 'xxx-large': 'XXX-Large',
};
const label = (level) => LABELS[level];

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
    [part='group'] { box-sizing: border-box; flex: 1; min-width: 0; display: inline-flex; align-items: stretch; gap: var(--tb-gap, 0.25em); padding: 0.25em; border: 1px solid var(--tb-control-border-color, var(--tb-border-color, currentColor)); border-radius: 999px; }
    button { display: inline-flex; align-items: center; justify-content: center; line-height: 1; font: inherit; color: var(--tb-font-color, inherit); background: transparent; border: 0; border-radius: 999px; padding: 0.25em 0.75em; cursor: pointer; }
    button:hover:not(:disabled) { background: var(--tb-hover-background, #8884); box-shadow: inset 0 0 0 1px var(--tb-hover-border-color, currentColor); }
    button:active:not(:disabled) { background: color-mix(in srgb, var(--tb-font-color, currentColor) 22%, transparent); }
    button:focus-visible { outline: 2px solid var(--tb-outline-color, Highlight); outline-offset: 2px; }
    button:disabled { opacity: 0.4; cursor: default; }
    output { min-width: 6em; display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
  <\/style>
  <div part="group" role="group" aria-label="Text size">
    <button part="decrease" type="button" data-step="-1" aria-label="Smaller">A&minus;</button>
    <output part="value" aria-live="polite"></output>
    <button part="increase" type="button" data-step="1" aria-label="Larger">A+</button>
  </div>`;
  return template;
};

// Without a DOM (Node, SSR) the class still exists but is never defined.
export class SpaceElement extends (globalThis.HTMLElement ?? class {}) {
  static observedAttributes = ['value'];

  constructor() {
    super();
    this.attachShadow({mode: 'open'}).append(getTemplate().content.cloneNode(true));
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
    return LEVELS.includes(v) ? v : DEFAULT;
  }

  set value(v) {
    this.setAttribute('value', LEVELS.includes(v) ? v : DEFAULT);
  }

  /** Computed font size of the target in px. */
  get fontSize() {
    return parseFloat(getComputedStyle(this.target).fontSize);
  }

  /** Move n levels (negative = smaller), clamped to the ends. */
  step(n) {
    const i = Math.min(LEVELS.length - 1, Math.max(0, LEVELS.indexOf(this.value) + n));
    this.value = LEVELS[i];
  }

  connectedCallback() {
    const stored = store.get(this.storageKey);
    if (LEVELS.includes(stored)) this.setAttribute('value', stored);
    this.#apply();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue && this.isConnected) {
      this.#apply();
      this.dispatchEvent(
        new CustomEvent('tb-space-change', {
          bubbles: true,
          composed: true,
          detail: {value: this.value, fontSize: this.fontSize},
        })
      );
    }
  }

  handleEvent(event) {
    const button = event.target.closest?.('button[data-step]');
    if (event.type === 'click' && button && !button.disabled) {
      this.step(Number(button.dataset.step));
      store.set(this.storageKey, this.value);
    }
  }

  #apply() {
    const value = this.value;
    this.target.setAttribute('data-space', value);
    const i = LEVELS.indexOf(value);
    this.shadowRoot.querySelector('output').textContent = label(value);
    this.shadowRoot.querySelector('[data-step="-1"]').disabled = i === 0;
    this.shadowRoot.querySelector('[data-step="1"]').disabled = i === LEVELS.length - 1;
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('tb-space')) customElements.define('tb-space', SpaceElement);
tbComponents.CardElement.register();
tbComponents.ButtonElement.register();
const demo = document.getElementById('demo');
const px = (el) => parseFloat(getComputedStyle(el).fontSize);
const describe = (el) => `${Math.round(px(el) * 10) / 10} px · ×${(px(el) / px(el.parentElement)).toFixed(2)} of parent`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const refresh = () => {
  for (const pane of demo.querySelectorAll('.pane')) {
    const card = pane.querySelector('.card');
    pane.querySelector('.meta').innerHTML = `Card ${describe(card)}<br>Caption ${describe(card.querySelector('.caption'))}`;
  }
};
const flash = (card) => {
  if (reduced.matches) return;
  card.classList.remove('flash');
  void card.offsetWidth;
  card.classList.add('flash');
  card.addEventListener('animationend', () => card.classList.remove('flash'), {once: true});
};
demo.addEventListener('click', (e) => {
  const button = e.target.closest('.pick tb-button');
  if (!button) return;
  const pane = button.closest('.pane');
  const card = pane.querySelector('.card');
  const step = button.dataset.step;
  if (step) card.setAttribute('data-space', step);
  else card.removeAttribute('data-space');
  for (const b of pane.querySelectorAll('.pick tb-button')) b.setAttribute('aria-pressed', String(b === button));
  flash(card);
  refresh();
});
demo.addEventListener('tb-space-change', () => {
  for (const card of demo.querySelectorAll('.card')) flash(card);
  refresh();
});
// Cards render their slots after they upgrade, so measure on the next frame.
requestAnimationFrame(refresh);

</script>

# Live demo

Pick a size under a card. Then try A+ on top.

<div class="demo" id="demo" data-space-model="relative">
<div class="demo-bar"><tb-space for="demo" value="medium"></tb-space><span class="note">Each card is one tb-card using its slots: a media slot, two status pills and a primary tb-button, sized by one data-space attribute. The size picker is a row of tb-buttons.</span></div>
<div class="panes" data-space-model="relative">
<div class="pane" data-space-model="relative"><strong>Sidebar list</strong>
<div class="pick" role="group" aria-label="Sidebar list card size"><tb-button data-space="smaller" data-step="smaller" aria-pressed="true">smaller</tb-button><tb-button data-space="smaller" aria-pressed="false">same</tb-button><tb-button data-space="smaller" data-step="larger" aria-pressed="false">larger</tb-button></div>
<tb-card class="card" data-surface="glass" data-space-model="relative" data-space="smaller"><div class="media" slot="left"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 38V32a20 20 0 0 1 40 0v6"/><rect x="8" y="36" width="10" height="16" rx="4"/><rect x="46" y="36" width="10" height="16" rx="4"/></svg></div><span class="status" slot="right">$199</span><div class="info"><div class="name">Wireless headphones</div><div class="caption" data-space="smaller">Noise cancelling</div></div><hr class="rule2"><span class="status" slot="bottom-left" data-tone="success" data-space="smaller">In stock</span>
<tb-button slot="bottom-right" data-tone="accent" data-space="smaller">Add</tb-button></tb-card>
<div class="meta"></div></div>
<div class="pane" data-space-model="relative"><strong>Detail view</strong>
<div class="pick" role="group" aria-label="Detail view card size"><tb-button data-space="smaller" data-step="smaller" aria-pressed="false">smaller</tb-button><tb-button data-space="smaller" aria-pressed="false">same</tb-button><tb-button data-space="smaller" data-step="larger" aria-pressed="true">larger</tb-button></div>
<tb-card class="card" data-surface="glass" data-space-model="relative" data-space="larger"><div class="media" slot="left"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 38V32a20 20 0 0 1 40 0v6"/><rect x="8" y="36" width="10" height="16" rx="4"/><rect x="46" y="36" width="10" height="16" rx="4"/></svg></div><span class="status" slot="right">$199</span><div class="info"><div class="name">Wireless headphones</div><div class="caption" data-space="smaller">Noise cancelling</div></div><hr class="rule2"><span class="status" slot="bottom-left" data-tone="success" data-space="smaller">In stock</span>
<tb-button slot="bottom-right" data-tone="accent" data-space="smaller">Add</tb-button></tb-card>
<div class="meta"></div></div>
</div>
</div>

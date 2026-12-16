/**
 * @license
 * Copyright (c) 2026 Mikhail Vazhenin
 * SPDX-License-Identifier: MIT
 */

import {BaseElement, withRegister, withConfig, h} from './base.js';
import {colorModel, spaceModel} from './styles.js';
import {syncList} from './keyed.js';

export {BaseElement, withRegister, withConfig, h, syncList};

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
export class CardElement extends BaseElement {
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
export class ButtonElement extends BaseElement {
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

/**
 * @license
 * Copyright (c) 2026 Mikhail Vazhenin
 * SPDX-License-Identifier: MIT
 */

import {ButtonElement, h} from './index.js';

/**
 * A button that opens a menu. The trigger and the menu share one shadow root, so the native
 * `popovertarget` finds the menu. The browser opens it, closes it on Escape and on a click outside,
 * and puts focus back on the trigger. Menu content stays in the light DOM and goes through the slot.
 * The host's aria-expanded follows the popover, and tb-button's styles already read it.
 *
 * @slot label - The trigger's label
 * @slot - The menu content
 * @csspart button - The trigger
 * @csspart menu - The popover
 */
export class MenuButtonElement extends ButtonElement {
  static styles = `
    button {
      anchor-name: --tb-menu;
    }
    [popover] {
      position: fixed;
      position-anchor: --tb-menu;
      position-area: bottom span-right;
      position-try-fallbacks: flip-inline, flip-block;
      inset: auto;
      margin: 0.3em 0;
      padding: 0.5em;
      border: var(--tb-border-width, 1px) solid var(--tb-border-color, currentColor);
      border-radius: 1em;
      background: var(--tb-background-color, Canvas);
      color: var(--tb-font-color, CanvasText);
      font: inherit;
    }
  `;
  static tagName = 'menu-button';

  static get observedAttributes() {
    return [...super.observedAttributes, 'aria-expanded'];
  }

  firstUpdated() {
    this.shadowRoot.querySelector('[popover]').addEventListener('toggle', (e) => {
      const open = e.newState === 'open';
      this.setAttribute('aria-expanded', String(open));
      const active = document.activeElement;
      if (!open && (active === document.body || this.contains(active))) this.shadowRoot.querySelector('button').focus();
    });
  }

  render() {
    return [
      h(
        'button',
        {
          part: 'button',
          type: 'button',
          popovertarget: 'menu',
          'aria-controls': 'menu',
          'aria-expanded': this.getAttribute('aria-expanded') ?? 'false',
          disabled: this.hasAttribute('disabled'),
        },
        h('slot', {name: 'label'}),
      ),
      h('div', {popover: true, id: 'menu', part: 'menu'}, h('slot')),
    ];
  }
}

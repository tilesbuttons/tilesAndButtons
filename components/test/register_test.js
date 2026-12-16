// Explicit, flexible registration. Runs with web-test-runner.register.config.js.
import {expect} from '@esm-bundle/chai';
import {CardElement, ButtonElement} from '../index.js';

describe('registration', () => {
  it('importing the module defines nothing', () => {
    expect(customElements.get('tb-card')).to.equal(undefined);
    expect(customElements.get('tb-button')).to.equal(undefined);
  });

  it('register() defines tb-<tagName>', () => {
    ButtonElement.register();
    expect(customElements.get('tb-button')).to.equal(ButtonElement);
    expect(customElements.get('tb-tb-button')).to.equal(undefined);
  });

  it('register(name) defines that name, also when the class is already defined', () => {
    CardElement.register('gx-card');
    CardElement.register();
    const Sub = CardElement.register('gx-card-two');
    expect(customElements.get('gx-card')).to.equal(CardElement);
    expect(customElements.get('tb-card')).to.not.equal(undefined);
    expect(customElements.get('gx-card-two')).to.equal(Sub);
    expect(document.createElement('gx-card-two')).to.be.instanceOf(CardElement);
    expect(document.createElement('tb-card')).to.be.instanceOf(CardElement);
  });

  it('a taken name warns and does not throw', () => {
    const warns = [];
    const orig = console.warn;
    console.warn = (...a) => warns.push(a.join(' '));
    try {
      ButtonElement.register('tb-button');
    } finally {
      console.warn = orig;
    }
    expect(warns.some((w) => w.includes('tb-button already defined'))).to.equal(true);
  });

  it('no tb-tb-* or tb--* tag is defined', () => {
    for (const tag of ['tb-tb-button', 'tb-tb-card', 'tb--button', 'tb--card']) {
      expect(customElements.get(tag)).to.equal(undefined);
    }
  });

  it('the inner button of <tb-button> has no native tap box', async () => {
    ButtonElement.register();
    const el = document.createElement('tb-button');
    el.textContent = 'Tap';
    document.body.append(el);
    try {
      await new Promise((r) => requestAnimationFrame(r));
      const inner = el.shadowRoot.querySelector('button');
      const value = getComputedStyle(inner).webkitTapHighlightColor;
      if (value !== undefined) expect(value).to.equal('rgba(0, 0, 0, 0)'); // Firefox does not expose it
    } finally {
      el.remove();
    }
  });

  it('the icon slot of <tb-button> has the icon styles, and no filter at rest', async () => {
    ButtonElement.register();
    const el = document.createElement('tb-button');
    el.innerHTML = '<svg slot="icon" width="12" height="12"></svg>Go';
    document.body.append(el);
    try {
      await new Promise((r) => requestAnimationFrame(r));
      const icon = el.querySelector('svg');
      expect(getComputedStyle(icon).filter).to.equal('none');
      expect(getComputedStyle(icon).transitionProperty).to.contain('filter');
      const css = ButtonElement.styles;
      expect(css).to.contain("::slotted([slot='icon'])");
      expect(css).to.match(/@media \(hover: hover\)\s*\{\s*button:hover ::slotted\(\[slot='icon'\]\)/);
      expect(css).to.contain("aria-expanded='true'");
    } finally {
      el.remove();
    }
  });
});

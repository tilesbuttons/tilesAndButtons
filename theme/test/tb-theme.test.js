import {expect} from '@esm-bundle/chai';
import {sendKeys} from '@web/test-runner-commands';
import {loadCss, os, cleanup, contrast, LIGHT_BG, DARK_BG} from './helpers.js';
import {ThemeElement} from '../theme.js';

const root = document.documentElement;

function mount(attrs = {}) {
  const el = document.createElement('tb-theme');
  el.classList.add('fixture');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  return el;
}
const radio = (el, value) => el.shadowRoot.querySelector(`input[value="${value}"]`);
const pick = (el, value) => {
  radio(el, value).click();
};
const nextEvent = (el) => new Promise((r) => el.addEventListener('tb-theme-change', r, {once: true}));

describe('<tb-theme>', () => {
  before(loadCss);
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });
  after(() => os('light'));

  it('is defined as tb-theme', () => {
    expect(customElements.get('tb-theme')).to.equal(ThemeElement);
  });

  it('renders Auto / Light / Dark as a labelled radio group, auto checked by default', () => {
    const el = mount();
    const group = el.shadowRoot.querySelector('fieldset');
    expect(group.querySelector('legend').textContent).to.equal('Theme');
    const labels = [...group.querySelectorAll('label')].map((l) => l.textContent.trim());
    expect(labels).to.deep.equal(['Auto', 'Light', 'Dark']);
    expect(radio(el, 'auto').checked).to.equal(true);
    expect(el.value).to.equal('auto');
    expect(root.getAttribute('data-theme')).to.equal('auto');
  });

  describe('compact', () => {
    const buttons = (el) => [...el.shadowRoot.querySelectorAll('.icons button')];
    const visible = (node) => getComputedStyle(node).display !== 'none';

    it('shows one icon button per theme and hides the radio group', () => {
      const el = mount({compact: ''});
      expect(visible(el.shadowRoot.querySelector('fieldset'))).to.equal(false);
      expect(visible(el.shadowRoot.querySelector('.icons'))).to.equal(true);
      expect(buttons(el).map((b) => b.value)).to.deep.equal(['auto', 'light', 'dark']);
    });

    it('without the attribute the icon buttons are hidden', () => {
      const el = mount();
      expect(visible(el.shadowRoot.querySelector('.icons'))).to.equal(false);
      expect(visible(el.shadowRoot.querySelector('fieldset'))).to.equal(true);
    });

    it('each button has an accessible name and a tooltip, the icon is hidden from readers', () => {
      const el = mount({compact: ''});
      const names = buttons(el).map((b) => [b.getAttribute('aria-label'), b.title]);
      expect(names).to.deep.equal([['Auto', 'Auto'], ['Light', 'Light'], ['Dark', 'Dark']]);
      expect(buttons(el).every((b) => b.querySelector('[aria-hidden="true"]'))).to.equal(true);
    });

    it('aria-pressed marks the active theme and follows clicks', () => {
      const el = mount({compact: ''});
      const pressed = () => buttons(el).map((b) => b.getAttribute('aria-pressed'));
      expect(pressed()).to.deep.equal(['true', 'false', 'false']);
      buttons(el)[2].click();
      expect(pressed()).to.deep.equal(['false', 'false', 'true']);
      expect(root.getAttribute('data-theme')).to.equal('dark');
      expect(localStorage.getItem('tb-theme')).to.equal('dark');
      expect(radio(el, 'dark').checked).to.equal(true);
    });

    it('is operable by keyboard (Tab to a button, Enter picks it)', async () => {
      const el = mount({compact: ''});
      el.focus();
      await sendKeys({press: 'Tab'});
      await sendKeys({press: 'Tab'});
      await sendKeys({press: 'Enter'});
      expect(el.value).to.equal('light');
    });
  });

  it('choosing an option sets data-theme on the page root, reflects value, persists', () => {
    const el = mount();
    pick(el, 'dark');
    expect(root.getAttribute('data-theme')).to.equal('dark');
    expect(el.getAttribute('value')).to.equal('dark');
    expect(localStorage.getItem('tb-theme')).to.equal('dark');
  });

  it('for="<id>" themes that element instead of the root', () => {
    const box = document.createElement('div');
    box.id = 'panel';
    box.className = 'fixture';
    document.body.append(box);
    const el = mount({for: 'panel'});
    pick(el, 'light');
    expect(box.getAttribute('data-theme')).to.equal('light');
    expect(root.hasAttribute('data-theme')).to.equal(false);
    expect(localStorage.getItem('tb-theme:panel')).to.equal('light');
  });

  it('restores the stored value on load', () => {
    localStorage.setItem('tb-theme', 'dark');
    const el = mount();
    expect(el.value).to.equal('dark');
    expect(radio(el, 'dark').checked).to.equal(true);
    expect(root.getAttribute('data-theme')).to.equal('dark');
  });

  it('invalid stored value → auto', () => {
    localStorage.setItem('tb-theme', 'purple');
    const el = mount();
    expect(el.value).to.equal('auto');
    expect(root.getAttribute('data-theme')).to.equal('auto');
  });

  it('invalid value attribute or property → auto', () => {
    const el = mount({value: 'neon'});
    expect(el.value).to.equal('auto');
    el.value = 'sepia';
    expect(el.getAttribute('value')).to.equal('auto');
  });

  it('works when localStorage throws', () => {
    const {getItem, setItem} = Storage.prototype;
    Storage.prototype.getItem = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    Storage.prototype.setItem = Storage.prototype.getItem;
    try {
      const el = mount();
      expect(el.value).to.equal('auto');
      pick(el, 'dark');
      expect(root.getAttribute('data-theme')).to.equal('dark');
    } finally {
      Object.assign(Storage.prototype, {getItem, setItem});
    }
  });

  it('fires tb-theme-change with value and resolved scheme (bubbles, composed)', async () => {
    await os('light');
    const el = mount();
    let event = nextEvent(document);
    pick(el, 'dark');
    let e = await event;
    expect(e.bubbles && e.composed).to.equal(true);
    expect(e.detail).to.deep.equal({value: 'dark', scheme: 'dark'});

    event = nextEvent(el);
    pick(el, 'auto');
    expect((await event).detail).to.deep.equal({value: 'auto', scheme: 'light'});
  });

  it('in auto, an OS change fires tb-theme-change with the new scheme', async () => {
    await os('light');
    const el = mount();
    const event = nextEvent(el);
    await os('dark');
    expect((await event).detail).to.deep.equal({value: 'auto', scheme: 'dark'});
  });

  it('is operable by keyboard (arrow keys move the choice)', async () => {
    const el = mount();
    radio(el, 'auto').focus();
    await sendKeys({press: 'ArrowRight'});
    expect(el.value).to.equal('light');
    expect(root.getAttribute('data-theme')).to.equal('light');
    await sendKeys({press: 'ArrowRight'});
    expect(el.value).to.equal('dark');
  });
});

describe('<tb-theme> selected state', () => {
  before(loadCss);
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });
  after(() => os('light'));

  for (const scheme of ['light', 'dark']) {
    for (const surface of ['plain', 'glass']) {
      it(`ring of the checked option reaches 3:1 on the control (${scheme}, ${surface})`, async () => {
        await os(scheme);
        const host = document.createElement('div');
        host.className = 'fixture';
        if (surface === 'glass') host.setAttribute('data-surface', 'glass');
        const el = document.createElement('tb-theme');
        el.setAttribute('for', 'sel-target');
        host.append(el);
        document.body.append(host);
        const bg = getComputedStyle(host.parentElement.closest('html')).backgroundColor;
        const checked = el.shadowRoot.querySelector('label:has(input:checked)');
        const other = el.shadowRoot.querySelector('label:not(:has(input:checked))');
        const ring = getComputedStyle(checked).boxShadow.match(/rgb[a]?\([^)]*\)/)[0];
        const base = getComputedStyle(document.documentElement).getPropertyValue('--tb-scheme').trim();
        expect(base).to.equal(scheme);
        const page = scheme === 'light' ? LIGHT_BG : DARK_BG;
        expect(bg).to.equal(page);
        expect(contrast(ring, page)).to.be.at.least(3);
        expect(getComputedStyle(checked).boxShadow).to.not.equal('none');
        expect(getComputedStyle(other).boxShadow).to.equal('none');
        expect(getComputedStyle(checked).backgroundColor).to.not.equal(getComputedStyle(other).backgroundColor);
      });
    }
  }
});

describe('<tb-theme> label centering', () => {
  before(loadCss);
  afterEach(cleanup);
  for (const height of [null, 44]) {
    it(`label text is vertically centered${height ? ` at ${height}px host height` : ' at default size'}`, () => {
      const el = mount();
      if (height) el.style.height = `${height}px`;
      for (const label of el.shadowRoot.querySelectorAll('label')) {
        const range = document.createRange();
        range.selectNodeContents(label.lastChild);
        const t = range.getBoundingClientRect();
        const l = label.getBoundingClientRect();
        expect(Math.abs((t.top + t.bottom) / 2 - (l.top + l.bottom) / 2)).to.be.below(1);
        if (height) expect(l.height).to.be.above(height - 14);
      }
    });
  }
});

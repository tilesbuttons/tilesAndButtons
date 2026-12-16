import {expect} from '@esm-bundle/chai';
import '../theme.js';
import {loadCss, cleanup, contrast, parseColor} from './helpers.js';

/*
 * Native form controls take their look from the --tb-* tokens. For each theme a fixture
 * holds one of every control, and each computed style is compared with what the token resolves to
 * in that same fixture, so a wrong token or a hard-coded color fails.
 */

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// Resolve a token (or any CSS value) the way the browser does inside `scope`.
function resolve(scope, property, value) {
  const probe = document.createElement('span');
  probe.style.setProperty(property, value);
  scope.append(probe);
  const out = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return out;
}

const THEMES = {
  light: {themes: ['light'], scheme: 'light'},
  dark: {themes: ['dark'], scheme: 'dark'},
  inverse: {themes: ['light', 'inverse'], scheme: 'dark'},
};

// label: [selector, markup]
const FIELDS = {
  'text input': ['input[type="text"]:not([disabled])', '<input type="text" value="text" />'],
  'search input': ['input[type="search"]', '<input type="search" placeholder="Search" />'],
  'number input': ['input[type="number"]', '<input type="number" />'],
  textarea: ['textarea', '<textarea>text</textarea>'],
  select: ['select', '<select><option>One</option></select>'],
};

function fixture(themes) {
  const outer = document.createElement('div');
  outer.className = 'fixture';
  let parent = outer;
  for (const t of themes) {
    const el = document.createElement('div');
    el.setAttribute('data-theme', t);
    parent.append(el);
    parent = el;
  }
  parent.innerHTML = `
    ${Object.values(FIELDS).map(([, html]) => html).join('')}
    <input type="checkbox" checked /><input type="radio" name="r" checked />
    <input type="text" disabled value="off" /><button>Button</button>`;
  document.body.append(outer);
  return parent;
}

describe('native form controls', () => {
  before(async () => {
    await loadCss();
    const style = document.createElement('style');
    style.id = 'form-no-transition';
    style.textContent = '.fixture *, .fixture *::before, .fixture *::after { transition: none !important; }';
    document.head.append(style);
  });
  after(() => document.getElementById('form-no-transition')?.remove());
  afterEach(cleanup);

  for (const [name, {themes, scheme}] of Object.entries(THEMES)) {
    describe(`${name} theme`, () => {
      let scope;
      beforeEach(async () => {
        scope = fixture(themes);
        await frame();
      });

      it('resolves to the expected scheme', () => {
        expect(getComputedStyle(scope).getPropertyValue('--tb-scheme').trim()).to.equal(scheme);
      });

      for (const [label, [selector]] of Object.entries(FIELDS)) {
        it(`${label}: text, surface and border come from the tokens`, () => {
          const el = scope.querySelector(selector);
          const s = getComputedStyle(el);
          expect(s.color, 'text').to.equal(resolve(scope, 'color', 'var(--tb-font-color)'));
          expect(s.backgroundColor, 'surface').to.equal(resolve(scope, 'color', 'var(--tb-background-color)'));
          expect(s.borderTopColor, 'border').to.equal(resolve(scope, 'color', 'var(--tb-control-border-color)'));
          expect(s.borderTopStyle).to.equal('solid');
          expect(s.fontSize, 'inherits the page font size').to.equal(getComputedStyle(scope).fontSize);
        });
      }

      it('field border keeps 3:1 against the surface (WCAG 1.4.11)', () => {
        const s = getComputedStyle(scope.querySelector(FIELDS['text input'][0]));
        expect(contrast(s.borderTopColor, s.backgroundColor)).to.be.at.least(3);
      });

      it('checkbox and radio take the accent from --tb-outline-color', () => {
        const want = resolve(scope, 'color', 'var(--tb-outline-color)');
        for (const type of ['checkbox', 'radio']) {
          expect(getComputedStyle(scope.querySelector(`input[type="${type}"]`)).accentColor, type).to.equal(want);
        }
      });

      it('the placeholder is muted but keeps 4.5:1 text contrast', () => {
        const input = scope.querySelector('input[type="search"]');
        const ph = getComputedStyle(input, '::placeholder');
        const bg = getComputedStyle(input).backgroundColor;
        expect(ph.color).to.not.equal(getComputedStyle(input).color);
        const [r, g, b] = parseColor(ph.color);
        expect(contrast(`rgb(${r}, ${g}, ${b})`, bg)).to.be.at.least(4.5);
      });

      it('a focused field gets the accent border and the focus ring', async () => {
        const input = scope.querySelector(FIELDS['text input'][0]);
        input.focus({focusVisible: true});
        await frame();
        const s = getComputedStyle(input);
        expect(s.borderTopColor).to.equal(resolve(scope, 'color', 'var(--tb-outline-color)'));
        expect(s.outlineStyle).to.equal('solid');
        expect(s.outlineColor).to.equal(resolve(scope, 'color', 'var(--tb-outline-color)'));
      });

      it('a disabled field is muted and has the default cursor', () => {
        const s = getComputedStyle(scope.querySelector('input[disabled]'));
        expect(s.opacity).to.equal('0.5');
        expect(s.cursor).to.equal('default');
      });

      it('button text and border come from the tokens', () => {
        const s = getComputedStyle(scope.querySelector('button'));
        expect(s.color).to.equal(resolve(scope, 'color', 'var(--tb-font-color)'));
        expect(s.borderTopColor).to.equal(resolve(scope, 'color', 'var(--tb-control-border-color)'));
      });
    });
  }

  describe('opt-in and overrides', () => {
    it('an unthemed page keeps the native look', async () => {
      const el = document.createElement('div');
      el.className = 'fixture';
      el.innerHTML = '<input type="text" />';
      document.body.append(el);
      await frame();
      // No data-theme above it: the rules do not apply (the page root has none either).
      expect(getComputedStyle(el.firstChild).borderTopColor).to.not.equal(resolve(el, 'color', 'var(--tb-control-border-color)'));
    });

    it('one class overrides field, checkbox and placeholder rules (zero specificity)', async () => {
      const style = document.createElement('style');
      style.textContent = `.mine { border-color: rgb(1, 2, 3); font-size: 21px; accent-color: rgb(4, 5, 6); resize: none; }
        .mine::placeholder { color: rgb(7, 8, 9); }`;
      document.head.append(style);
      const scope = fixture(['light']);
      scope.insertAdjacentHTML('beforeend', '<input class="mine" placeholder="p" /><input class="mine" type="checkbox" /><textarea class="mine"></textarea>');
      await frame();
      try {
        const [field, box, area] = [...scope.querySelectorAll('.mine')];
        expect(getComputedStyle(field).borderTopColor).to.equal('rgb(1, 2, 3)');
        expect(getComputedStyle(field).fontSize).to.equal('21px');
        expect(getComputedStyle(field, '::placeholder').color).to.equal('rgb(7, 8, 9)');
        expect(getComputedStyle(box).accentColor).to.equal('rgb(4, 5, 6)');
        expect(getComputedStyle(area).resize).to.equal('none');
      } finally {
        style.remove();
      }
    });
  });
});

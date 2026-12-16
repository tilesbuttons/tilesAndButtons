import {expect} from '@esm-bundle/chai';
import {emulateMedia, sendMouse} from '@web/test-runner-commands';
import '../theme.js';
import {ButtonElement} from '../../components/index.js';
import {loadCss, cleanup} from './helpers.js';

ButtonElement.register();

/* tb-button follows the themed <button>: hover text, and the selected look of aria-pressed. */

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const hover = async (el) => {
  const r = el.getBoundingClientRect();
  await sendMouse({type: 'move', position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]});
  await frame();
};

describe('tb-button states', () => {
  before(loadCss);
  afterEach(async () => {
    await sendMouse({type: 'move', position: [1, 1]});
    cleanup();
  });

  for (const mode of ['light', 'dark']) {
    describe(mode, () => {
      let wrap, plain, tb, inner;
      beforeEach(async () => {
        await emulateMedia({colorScheme: mode});
        wrap = document.createElement('div');
        wrap.className = 'fixture';
        wrap.setAttribute('data-theme', mode);
        wrap.style.cssText = 'padding:1em;display:flex;gap:1em';
        wrap.innerHTML = '<button>Plain</button><tb-button>Themed</tb-button>';
        document.body.append(wrap);
        [plain, tb] = wrap.children;
        await tb.updateComplete;
        inner = tb.shadowRoot.querySelector('button');
        const style = document.createElement('style');
        style.textContent = '.fixture * { transition: none !important; }';
        wrap.append(style);
        tb.shadowRoot.append(style.cloneNode(true));
      });

      it('hover text equals the themed button hover text', async () => {
        await hover(plain);
        const want = getComputedStyle(plain).color;
        const wantBorder = getComputedStyle(plain).borderTopColor;
        await hover(tb);
        expect(getComputedStyle(inner).color).to.equal(want);
        expect(getComputedStyle(inner).borderTopColor).to.equal(wantBorder);
      });

      it('aria-pressed looks selected and is forwarded to the inner button', async () => {
        const rest = getComputedStyle(inner);
        const before = [rest.backgroundColor, rest.borderTopColor, rest.boxShadow].join('|');
        tb.setAttribute('aria-pressed', 'true');
        await tb.updateComplete;
        await frame();
        expect(inner.getAttribute('aria-pressed')).to.equal('true');
        const s = getComputedStyle(inner);
        expect([s.backgroundColor, s.borderTopColor, s.boxShadow].join('|')).to.not.equal(before);
        expect(s.boxShadow).to.not.equal('none');
        tb.setAttribute('aria-pressed', 'false');
        await tb.updateComplete;
        expect(inner.getAttribute('aria-pressed')).to.equal('false');
      });
    });
  }
});

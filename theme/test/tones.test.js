import {expect} from '@esm-bundle/chai';
import {sendKeys, sendMouse} from '@web/test-runner-commands';
import {loadCss, os, nest, cleanup, contrast as ratio, parseColor} from './helpers.js';

const rgb = (str) => {
  const [r, g, b] = parseColor(str);
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
};
const contrast = (a, b) => ratio(rgb(a), rgb(b));

const TONES = ['accent', 'success', 'warning', 'danger'];

function add(parent, tag, attrs, text = 'x') {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.textContent = text;
  parent.append(el);
  return el;
}

describe('tones, status pill and media slot', () => {
  before(loadCss);
  afterEach(cleanup);
  after(() => os('light'));

  for (const scheme of ['light', 'dark']) {
    describe(`${scheme}`, () => {
      beforeEach(() => os(scheme));

      it('a primary pill (data-tone="accent") is filled, with text at 4.5:1 or more', () => {
        const pill = add(nest(scheme), 'button', {class: 'pill', 'data-tone': 'accent'}, 'Add');
        const s = getComputedStyle(pill);
        expect(s.backgroundColor).to.not.equal('rgba(0, 0, 0, 0)');
        expect(contrast(s.color, s.backgroundColor)).to.be.at.least(4.5);
      });

      it('a plain pill stays unfilled', () => {
        const pill = add(nest(scheme), 'button', {class: 'pill'}, 'Add');
        expect(getComputedStyle(pill).backgroundColor).to.equal('rgba(0, 0, 0, 0)');
      });

      for (const tone of TONES) {
        it(`status pill ${tone}: text on its tint is 4.5:1 or more, border is the tone`, () => {
          const host = nest(scheme);
          const bg = getComputedStyle(host).backgroundColor;
          const status = add(host, 'span', {class: 'status', 'data-tone': tone}, 'In stock');
          const s = getComputedStyle(status);
          // The tint is a mix over the page background, so measure the text against the mix result.
          expect(s.backgroundColor).to.not.equal(bg);
          expect(contrast(s.color, s.backgroundColor)).to.be.at.least(4.5);
          expect(s.borderTopColor).to.not.equal(s.color);
          expect(s.borderTopStyle).to.equal('solid');
        });
      }
    });
  }

  it('the four tones are different colors', async () => {
    await os('light');
    const host = nest('light');
    const colors = TONES.map((tone) => getComputedStyle(add(host, 'span', {class: 'status', 'data-tone': tone})).borderTopColor);
    expect(new Set(colors).size).to.equal(TONES.length);
  });

  it('a primary pill keeps its filled look on hover state classes (aria-pressed)', async () => {
    await os('light');
    const pill = add(nest('light'), 'button', {class: 'pill', 'data-tone': 'accent', 'aria-pressed': 'true'}, 'Add');
    const s = getComputedStyle(pill);
    expect(contrast(s.color, s.backgroundColor)).to.be.at.least(4.5);
  });

  for (const scheme of ['light', 'dark']) {
    it(`a primary pill stays readable on hover and on keyboard focus (${scheme})`, async () => {
      await os(scheme);
      const host = nest(scheme);
      const pill = add(host, 'button', {class: 'pill', 'data-tone': 'accent'}, 'Add');
      const r = pill.getBoundingClientRect();
      await sendMouse({type: 'move', position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]});
      let s = getComputedStyle(pill);
      expect(contrast(s.color, s.backgroundColor), 'hover').to.be.at.least(4.5);
      await sendMouse({type: 'move', position: [1, 1]});
      await sendKeys({press: 'Tab'});
      expect(document.activeElement).to.equal(pill);
      s = getComputedStyle(pill);
      expect(contrast(s.color, s.backgroundColor), 'focus').to.be.at.least(4.5);
      expect(s.outlineStyle, 'focus ring').to.not.equal('none');
    });
  }

  it('the media slot has the ratio from --tb-media-ratio and sizes its child svg', async () => {
    await os('light');
    const host = nest('light');
    host.style.width = '320px';
    const media = add(host, 'div', {class: 'media'}, '');
    media.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64"/></svg>';
    const r = media.getBoundingClientRect();
    expect(r.width / r.height).to.be.closeTo(16 / 9, 0.02);
    const svg = media.querySelector('svg').getBoundingClientRect();
    expect(svg.height).to.be.closeTo(r.height * 0.45, 1);
    media.style.setProperty('--tb-media-ratio', '1');
    const sq = media.getBoundingClientRect();
    expect(sq.width / sq.height).to.be.closeTo(1, 0.02);
  });
});

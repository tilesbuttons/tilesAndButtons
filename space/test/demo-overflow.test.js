import {expect} from '@esm-bundle/chai';
import {setViewport} from '@web/test-runner-commands';
import {loadCss, cleanup} from './helpers.js';
import '../space.js';
import {CardElement, ButtonElement} from '../../components/index.js';

CardElement.register();
ButtonElement.register();

// The space deck demo (decks/space/03-demo.md.tpl): nothing inside the demo may be
// wider than the demo, at any viewport width and text size.
const SIZES = [[390, 844], [700, 800], [900, 800], [1280, 720]];
const STEPS = ['smaller', 'same', 'larger'];

let css = '';
let markup = '';

async function mountDemo() {
  const tpl = await (await fetch(new URL('../../decks/space/03-demo.md.tpl', import.meta.url))).text();
  css = tpl.match(/<style>([\s\S]*?)<\/style>/)[1];
  markup = tpl.slice(tpl.indexOf('<div class="demo"'));
  const style = document.createElement('style');
  style.className = 'fixture';
  style.textContent = css;
  document.head.append(style);
  const host = document.createElement('div');
  host.className = 'fixture';
  host.innerHTML = markup;
  document.body.append(host);
  return host.querySelector('#demo');
}

// The slide's inline script is not run here, so apply what its click handler does:
// the picker button's data-step becomes the card's data-space.
const press = (pane, step) => {
  const button = pane.querySelectorAll('.pick tb-button')[STEPS.indexOf(step)];
  const card = pane.querySelector('.card');
  if (button.dataset.step) card.setAttribute('data-space', button.dataset.step);
  else card.removeAttribute('data-space');
};

function overflows(demo) {
  const box = demo.getBoundingClientRect();
  const bad = [];
  for (const el of demo.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.left < box.left - 0.5 || r.right > box.right + 0.5) bad.push(`${el.tagName}.${el.className} ${Math.round(r.left - box.left)}..${Math.round(r.right - box.left)} of ${Math.round(box.width)}`);
  }
  return bad;
}

const near = (a, b) => Math.abs(a - b) <= 0.5;

// Inside each card: the name and caption share a left edge, the media sits left of the name,
// the price shares its right edge with Add (the card's content edge) and clears the info text.
function edgeGaps(demo) {
  const bad = [];
  for (const card of demo.querySelectorAll('.card')) {
    const name = card.querySelector('.name').getBoundingClientRect();
    const caption = card.querySelector('.caption').getBoundingClientRect();
    const media = card.querySelector('.media').getBoundingClientRect();
    const price = card.querySelector('[slot="right"]').getBoundingClientRect();
    const add = card.querySelector('tb-button[slot="bottom-right"]').getBoundingClientRect();
    const stock = card.querySelector('[slot="bottom-left"]').getBoundingClientRect();
    const info = card.querySelector('.info').getBoundingClientRect();
    if (!near(caption.left, name.left)) bad.push(`caption left ${caption.left.toFixed(1)} vs name ${name.left.toFixed(1)}`);
    if (media.right > name.left + 0.5) bad.push(`media right ${media.right.toFixed(1)} overlaps name left ${name.left.toFixed(1)}`);
    if (!near(price.right, add.right)) bad.push(`price right ${price.right.toFixed(1)} vs Add ${add.right.toFixed(1)}`);
    if (price.left < info.right - 0.5 && price.right > info.left && price.top < info.bottom && price.bottom > info.top) bad.push('price overlaps info text');
    if (stock.right > add.left + 0.5) bad.push('In stock overlaps Add');
  }
  return bad;
}

describe('space deck demo card', function () {
  // The first test on Webkit loads the template and two stylesheets: it can pass 5 s on a CI runner.
  this.timeout(20000);
  before(async () => {
    await loadCss();
    // Pill padding and the glass surface come from the theme: cover them too.
    await new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = new URL('../../theme/theme.css', import.meta.url).href;
      link.onload = resolve;
      link.onerror = reject;
      document.head.append(link);
    });
  });
  afterEach(() => {
    cleanup();
    document.querySelectorAll('style.fixture').forEach((s) => s.remove());
    localStorage.clear();
  });

  for (const [width, height] of SIZES) {
    for (const aPlus of [0, 1, 3]) {
      for (const step of STEPS) {
        it(`${width}x${height}, A+ x${aPlus}, every card ${step}: nothing sticks out of the demo`, async () => {
          await setViewport({width, height});
          const demo = await mountDemo();
          for (const pane of demo.querySelectorAll('.pane')) press(pane, step);
          const control = demo.querySelector('tb-space');
          control.value = 'xx-small';
          for (let i = 0; i < aPlus; i++) control.shadowRoot.querySelector('[data-step="1"]').click();
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          expect(overflows(demo)).to.deep.equal([]);
        });
      }
    }
  }

  it('390x844: name and caption share the left edge, media clears the name, price and Add share the right edge', async () => {
    await setViewport({width: 390, height: 844});
    const demo = await mountDemo();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(edgeGaps(demo)).to.deep.equal([]);
  });
});

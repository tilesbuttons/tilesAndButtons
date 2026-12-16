// Loads the example page from AGENTS.md in an iframe and drives it.
// Runs with web-test-runner.agents.config.js (server root is the tilesAndButtons folder).
import {expect} from '@esm-bundle/chai';

const page = async () => {
  const guide = await (await fetch('/AGENTS.md')).text();
  const html = guide.match(/```html\r?\n([\s\S]*?)```/)[1];
  return html
    .replaceAll('./node_modules/@tilesbuttons/components/', '/components/')
    .replaceAll('./node_modules/@tilesbuttons/theme/', '/theme/');
};

const load = (srcdoc) =>
  new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.onload = () => resolve(frame);
    frame.srcdoc = srcdoc;
    document.body.append(frame);
  });

const settle = async (win) => {
  await win.customElements.whenDefined('note-list');
  await new Promise((r) => setTimeout(r, 50));
};

describe('AGENTS.md example page', () => {
  let frame, doc, win;
  before(async () => {
    const src = await page();
    expect(src).to.include('type="importmap"');
    frame = await load(src);
    ({contentDocument: doc, contentWindow: win} = frame);
    await settle(win);
  });
  after(() => frame.remove());

  it('maps the package and links the theme', () => {
    const map = JSON.parse(doc.querySelector('script[type="importmap"]').textContent);
    expect(Object.keys(map.imports)).to.deep.equal(['@tilesbuttons/components/']);
    expect(doc.querySelector('link[rel="stylesheet"]').sheet).to.not.equal(null);
    expect(win.getComputedStyle(doc.documentElement).getPropertyValue('--tb-font-color')).to.not.equal('');
  });

  it('adds and removes a note with few DOM changes', async () => {
    let n = 0;
    new win.MutationObserver((r) => (n += r.length)).observe(doc.body, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    });
    doc.querySelector('input').value = 'milk';
    doc.querySelector('form').requestSubmit();
    await new Promise((r) => setTimeout(r, 20));
    expect(doc.querySelectorAll('ul > li').length).to.equal(1);
    expect(doc.querySelector('li span').textContent).to.equal('milk');
    expect(doc.querySelector('output').textContent).to.equal('1');
    expect(n).to.be.at.most(3);

    doc.querySelector('li button').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(doc.querySelectorAll('ul > li').length).to.equal(0);
    expect(doc.querySelector('output').textContent).to.equal('0');
    expect(n).to.be.at.most(6);
  });
});

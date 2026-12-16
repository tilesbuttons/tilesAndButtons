// Fewer shadow nodes per component, and the keyed list update. Runs with web-test-runner.keyed.config.js.
import {expect} from '@esm-bundle/chai';
import {CardElement, ButtonElement, syncList} from '../index.js';

CardElement.register();
ButtonElement.register();

const count = (root) => {
  let n = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL);
  while (walker.nextNode()) n++;
  return n;
};
const mount = async (markup) => {
  const host = document.createElement('div');
  host.className = 'fixture';
  host.innerHTML = markup;
  document.body.append(host);
  await Promise.all([...host.children].map((el) => el.updateComplete));
  return host;
};
const records = async (target, change) => {
  const seen = [];
  const observer = new MutationObserver((r) => seen.push(...r));
  observer.observe(target, {subtree: true, childList: true, attributes: true, characterData: true});
  change();
  await new Promise((r) => setTimeout(r, 20));
  seen.push(...observer.takeRecords());
  observer.disconnect();
  return seen;
};

describe('shadow node counts', () => {
  afterEach(() => document.querySelectorAll('.fixture').forEach((f) => f.remove()));

  it('a plain card renders 2 shadow nodes (was 10)', async () => {
    const f = await mount('<tb-card>x</tb-card>');
    expect(count(f.firstElementChild.shadowRoot)).to.equal(2);
  });

  it('a card renders a slot only for the named children it has', async () => {
    const f = await mount('<tb-card><b slot="top">a</b><i slot="bottom">b</i>c</tb-card>');
    const root = f.firstElementChild.shadowRoot;
    expect(count(root)).to.equal(4);
    expect([...root.querySelectorAll('slot')].map((s) => s.name)).to.deep.equal(['top', '', 'bottom']);
    expect(root.querySelector('slot[name="top"]').assignedElements()[0].tagName).to.equal('B');
  });

  it('a card adds and drops a slot when children change', async () => {
    const f = await mount('<tb-card>x</tb-card>');
    const card = f.firstElementChild;
    const late = document.createElement('u');
    late.slot = 'top-left';
    card.append(late);
    await new Promise((r) => setTimeout(r, 20));
    expect(card.shadowRoot.querySelector('slot[name="top-left"]').assignedElements()[0]).to.equal(late);
    late.slot = 'right';
    await new Promise((r) => setTimeout(r, 20));
    expect(card.shadowRoot.querySelector('slot[name="top-left"]')).to.equal(null);
    expect(card.shadowRoot.querySelector('slot[name="right"]').assignedElements()[0]).to.equal(late);
    late.remove();
    await new Promise((r) => setTimeout(r, 20));
    expect(count(card.shadowRoot)).to.equal(2);
  });

  it('a button renders 2 shadow nodes (was 3), 3 with an icon', async () => {
    const f = await mount('<tb-button>Go</tb-button><tb-button><svg slot="icon"></svg>Go</tb-button>');
    const [plain, withIcon] = f.children;
    expect(count(plain.shadowRoot)).to.equal(2);
    expect(plain.shadowRoot.querySelector('slot[name="icon"]')).to.equal(null);
    expect(count(withIcon.shadowRoot)).to.equal(3);
    expect(withIcon.shadowRoot.querySelector('slot[name="icon"]').assignedElements()).to.have.length(1);
  });
});

describe('syncList', () => {
  const N = 1000;
  const items = (ids) => ids.map((id) => ({id, title: `Item ${id}`}));
  const ids = Array.from({length: N}, (_, i) => i);
  const options = (log = []) => ({
    key: (item) => item.id,
    create: (item) => {
      log.push(item.id);
      const li = document.createElement('li');
      li.textContent = item.title;
      return li;
    },
    update: (li, item) => {
      if (li.textContent !== item.title) li.textContent = item.title;
    },
  });
  let ul;
  beforeEach(() => {
    ul = document.createElement('ul');
    ul.className = 'fixture';
    document.body.append(ul);
  });
  afterEach(() => document.querySelectorAll('.fixture').forEach((f) => f.remove()));

  it('builds the list, then rebuilds nothing when it is unchanged', async () => {
    const log = [];
    syncList(ul, items(ids), options(log));
    expect(ul.children).to.have.length(N);
    expect(log).to.have.length(N);
    const first = ul.firstElementChild;
    const seen = await records(ul, () => syncList(ul, items(ids), options(log)));
    expect(seen).to.have.length(0);
    expect(log).to.have.length(N);
    expect(ul.firstElementChild).to.equal(first);
  });

  it('removing 1 of 1,000 items makes at most 5 DOM records', async () => {
    syncList(ul, items(ids), options());
    const keep = ul.children[501];
    const seen = await records(ul, () =>
      syncList(
        ul,
        items(ids.filter((id) => id !== 500)),
        options(),
      ),
    );
    expect(ul.children).to.have.length(N - 1);
    expect(seen.length).to.be.at.most(5);
    expect(seen).to.have.length(1);
    expect(ul.children[500]).to.equal(keep);
  });

  it('adding at the end and editing one item touch only those nodes', async () => {
    syncList(ul, items(ids), options());
    const next = items([...ids, N]);
    next[10].title = 'Changed';
    const seen = await records(ul, () => syncList(ul, next, options()));
    expect(ul.children).to.have.length(N + 1);
    expect(ul.children[10].textContent).to.equal('Changed');
    expect(seen.length).to.be.at.most(3);
  });

  it('reorders by moving nodes and keeps them', () => {
    syncList(ul, items([1, 2, 3]), options());
    const [a, b, c] = ul.children;
    syncList(ul, items([3, 1, 2]), options());
    expect([...ul.children]).to.deep.equal([c, a, b]);
  });
});

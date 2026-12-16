// The menu button pattern. Runs with web-test-runner.menu.config.js.
import {expect} from '@esm-bundle/chai';
import {sendKeys, sendMouse} from '@web/test-runner-commands';
import {MenuButtonElement} from '../menuButton.js';

MenuButtonElement.register();

const open = (menu) => menu.matches(':popover-open');
const parts = (el) => [el.shadowRoot.querySelector('button'), el.shadowRoot.querySelector('[popover]')];
const frame = () => new Promise((r) => setTimeout(r, 50));

describe('tb-menu-button', () => {
  let el, button, menu;
  beforeEach(async () => {
    el = document.createElement('tb-menu-button');
    el.innerHTML = '<span slot="label">Menu</span><a href="#one">One</a> <a href="#two">Two</a>';
    document.body.append(el);
    await el.updateComplete;
    [button, menu] = parts(el);
  });
  afterEach(() => el.remove());

  it('renders the trigger and the menu in one shadow root', () => {
    expect(button.getAttribute('popovertarget')).to.equal(menu.id);
    expect(menu.getRootNode()).to.equal(button.getRootNode());
    expect(menu.querySelector('slot').assignedElements().map((a) => a.textContent)).to.deep.equal(['One', 'Two']);
    expect(open(menu)).to.equal(false);
  });

  it('opens and closes on click and syncs aria-expanded', async () => {
    button.click();
    await frame();
    expect(open(menu)).to.equal(true);
    expect(el.getAttribute('aria-expanded')).to.equal('true');
    await el.updateComplete;
    expect(button.getAttribute('aria-expanded')).to.equal('true');
    button.click();
    await frame();
    expect(open(menu)).to.equal(false);
    expect(el.getAttribute('aria-expanded')).to.equal('false');
  });

  it('Escape closes it and focus returns to the trigger', async () => {
    button.focus();
    button.click();
    await frame();
    el.querySelector('a').focus();
    await sendKeys({press: 'Escape'});
    await frame();
    expect(open(menu)).to.equal(false);
    expect(el.getAttribute('aria-expanded')).to.equal('false');
    expect(el.shadowRoot.activeElement).to.equal(button);
  });

  it('a click outside closes it', async () => {
    const outside = document.createElement('div');
    outside.style.cssText = 'position:fixed;left:0;bottom:0;width:50px;height:50px';
    document.body.append(outside);
    button.click();
    await frame();
    expect(open(menu)).to.equal(true);
    await sendMouse({type: 'click', position: [25, window.innerHeight - 25]});
    await frame();
    expect(open(menu)).to.equal(false);
    expect(el.getAttribute('aria-expanded')).to.equal('false');
    outside.remove();
  });
});

describe('declarative shadow DOM', () => {
  const tree = `<template shadowrootmode="open"><button part="button" type="button" popovertarget="menu"><slot name="label"></slot></button><div popover id="menu" part="menu"><slot></slot></div></template><span slot="label">Menu</span><a href="#one">One</a>`;

  it('opens with no JavaScript defined', async () => {
    const host = document.createElement('div');
    host.setHTMLUnsafe(`<x-no-js>${tree}</x-no-js>`);
    document.body.append(host);
    const el = host.firstElementChild;
    expect(customElements.get('x-no-js')).to.equal(undefined);
    const [button, menu] = parts(el);
    expect(open(menu)).to.equal(false);
    button.click();
    await frame();
    expect(open(menu)).to.equal(true);
    button.click();
    await frame();
    expect(open(menu)).to.equal(false);
    host.remove();
  });

  it('upgrades in place when the element is defined later', async () => {
    const host = document.createElement('div');
    host.setHTMLUnsafe(`<x-later>${tree}</x-later>`);
    document.body.append(host);
    const el = host.firstElementChild;
    MenuButtonElement.register('x-later');
    await customElements.whenDefined('x-later');
    await el.updateComplete;
    const [button, menu] = parts(el);
    expect(el.shadowRoot.children.length).to.equal(2);
    button.click();
    await frame();
    expect(open(menu)).to.equal(true);
    expect(el.getAttribute('aria-expanded')).to.equal('true');
    host.remove();
  });
});

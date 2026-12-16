import {expect} from '@esm-bundle/chai';
import {emulateMedia, sendKeys, sendMouse} from '@web/test-runner-commands';
import '../theme.js';
import '../../space/space.js';
import {loadCss, cleanup, contrast, parseColor} from './helpers.js';

/*
 * States of every control, in light and dark, on a plain and a glass surface.
 * Each state must show (a computed style that differs from rest) and the
 * indicators must reach 3:1 (WCAG 1.4.11): focus ring, selected ring, control border.
 */

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const rgb = ([r, g, b]) => `rgb(${r}, ${g}, ${b})`;
const over = (c, bg) => [0, 1, 2].map((i) => c[i] * c[3] + bg[i] * (1 - c[3]));

// What a viewer can see change: colors, tint layers, shadows and underline.
const sig = (el) => {
  const s = getComputedStyle(el);
  return [s.color, s.backgroundColor, s.backgroundImage, s.borderTopColor, s.boxShadow, s.textDecorationLine, s.outlineStyle].join('|');
};

// One entry per control. vis: the element that paints the states; focus: what takes focus.
const shadowLabel = (i) => (host) => host.shadowRoot.querySelectorAll('label')[i];
const shadowInput = (i) => (host) => host.shadowRoot.querySelectorAll('input')[i];
const spaceButton = (step) => (host) => host.shadowRoot.querySelector(`button[data-step="${step}"]`);
const self = (host) => host;

const CONTROLS = [
  {name: 'button', html: '<button>Button</button>', border: true, selectedAttr: ['aria-pressed', 'true']},
  {name: 'pill button', html: '<button class="pill">Pill</button>', border: true, selectedAttr: ['aria-pressed', 'true']},
  {name: 'pill link', html: '<a class="pill" href="#pill">Pill link</a>', border: true, selectedAttr: ['aria-current', 'page']},
  {name: 'link', html: '<a href="#link">Link</a>'},
  {name: 'text input', html: '<input type="text" value="text" />', border: true, noActive: true},
  {name: 'select', html: '<select><option>One</option><option>Two</option></select>', border: true, noActive: true},
  {name: 'checkbox', html: '<input type="checkbox" />', accentWhenChecked: true},
  {name: 'radio', html: '<input type="radio" name="r" />', accentWhenChecked: true},
  {name: '<tb-theme> option', html: '<tb-theme for="states-target"></tb-theme>', vis: shadowLabel(1), focus: shadowInput(1), selectedVis: shadowLabel(0)},
  {name: '<tb-space> button', html: '<tb-space for="states-target"></tb-space>', vis: spaceButton(1), focus: spaceButton(1)},
];

const DISABLED = [
  {name: 'button', html: '<button disabled>Button</button>', border: true},
  {name: 'pill button', html: '<button class="pill" disabled>Pill</button>', border: true},
  {name: 'text input', html: '<input type="text" value="off" disabled />', border: true},
  {name: 'select', html: '<select disabled><option>One</option></select>', border: true},
  {name: 'checkbox', html: '<input type="checkbox" disabled />'},
  {name: 'radio', html: '<input type="radio" name="d" disabled />'},
  {name: '<tb-space> button', html: '<tb-space for="states-target" value="xx-small"></tb-space>', vis: spaceButton(-1)},
];

// Glass needs something behind it. These are the strongest blobs of the playground.
const BACKDROP = {light: '#7aa7ff', dark: '#8b5cf6'};

// The focus shadow per scheme, to compare after both ran.
const FOCUS_SHADOW = {};
const SHADOW = {};
const COLOR = /(rgba?\([^)]*\)|color\([^)]*\))/;

describe('control states', () => {
  before(async () => {
    await loadCss();
    // Computed styles are read right after a state change; the glow transition would still be
    // in flight. A test below checks the transition itself, outside the fixtures.
    const style = document.createElement('style');
    style.id = 'states-no-transition';
    style.textContent = '.fixture *, .fixture *::before, .fixture *::after { transition: none !important; }';
    document.head.append(style);
  });
  after(() => document.getElementById('states-no-transition')?.remove());

  describe('hover rules', () => {
    // wtr can't emulate (hover: none), so check the rule's place in the CSSOM instead.
    const rules = (list, inHover = false) =>
      [...list].flatMap((r) =>
        r instanceof CSSMediaRule ? rules(r.cssRules, inHover || (r instanceof CSSMediaRule && /hover:\s*hover/.test(r.conditionText))) : [{r, inHover}],
      );
    const all = () =>
      rules([...document.styleSheets].find((sh) => sh.href?.endsWith('theme.css')).cssRules);

    it('the hover glow sits in @media (hover: hover), so a tap does not leave it stuck', () => {
      const glow = all().filter(({r}) => r.selectorText?.includes(':hover') && r.style?.getPropertyValue('--tb-glow-state'));
      expect(glow, 'hover glow rule found').to.have.length.at.least(1);
      expect(glow.every((g) => g.inHover)).to.equal(true);
    });

    it('so do the hover tints of buttons and pills; press and focus are unconditional', () => {
      const hovers = all().filter(({r}) => /button|\.pill/.test(r.selectorText ?? '') && !r.selectorText.includes(':not(.pill)') && r.selectorText.includes(':hover'));
      expect(hovers.length).to.be.at.least(3);
      for (const {r, inHover} of hovers) expect(inHover, r.selectorText).to.equal(true);
      const press = all().filter(({r}) => r.selectorText?.includes(':active') || r.selectorText?.includes(':focus-visible'));
      expect(press.some(({inHover}) => inHover), 'press and focus not gated').to.equal(false);
    });
  });

  describe('link hover', () => {
    it('the link hover rule sits in @media (hover: hover); the press rule does not', () => {
      const sheet = [...document.styleSheets].find((sh) => sh.href?.endsWith('theme.css'));
      const flat = (list, inHover = false) =>
        [...list].flatMap((r) => (r instanceof CSSMediaRule ? flat(r.cssRules, inHover || /hover:\s*hover/.test(r.conditionText)) : [{r, inHover}]));
      const links = flat(sheet.cssRules).filter(({r}) => r.selectorText?.includes('a[href]:not(.pill)'));
      const hover = links.filter(({r}) => r.selectorText.includes(':hover'));
      const press = links.filter(({r}) => r.selectorText.includes(':active'));
      expect(hover).to.have.length.at.least(1);
      expect(hover.every((h) => h.inHover), 'hover gated').to.equal(true);
      expect(press).to.have.length.at.least(1);
      expect(press.some((p) => p.inHover), 'press not gated').to.equal(false);
    });

    it('a one-class override wins over the link hover underline', async () => {
      const style = document.createElement('style');
      style.textContent = '.no-line { text-decoration: none; color: rgb(1, 2, 3); }';
      const wrap = document.createElement('div');
      wrap.setAttribute('data-theme', 'light');
      wrap.innerHTML = '<a class="no-line" href="#x">x</a><a href="#y">y</a>';
      document.head.append(style);
      document.body.append(wrap);
      try {
        const [over, plain] = wrap.children;
        const hoverOver = async (el) => {
          const r = el.getBoundingClientRect();
          await sendMouse({type: 'move', position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]});
        };
        await hoverOver(plain);
        expect(plain.matches(':hover'), 'hovered').to.equal(true);
        expect(getComputedStyle(plain).textDecorationLine, 'plain link underlines').to.equal('underline');
        await hoverOver(over);
        expect(getComputedStyle(over).textDecorationLine, 'class override wins').to.equal('none');
        expect(getComputedStyle(over).color).to.equal('rgb(1, 2, 3)');
        await sendMouse({type: 'move', position: [1, 1]});
      } finally {
        wrap.remove();
        style.remove();
      }
    });
  });

  describe('tap highlight', () => {
    it('the native Android tap box is transparent on pills, buttons and links', () => {
      const nav = document.createElement('nav');
      nav.setAttribute('data-theme', 'light');
      nav.innerHTML = '<a class="pill" href="#a">A</a><button class="pill">B</button><button>C</button><a href="#d">D</a><summary>E</summary>';
      document.body.append(nav);
      try {
        for (const el of nav.children) {
          const v = getComputedStyle(el).webkitTapHighlightColor;
          if (v === undefined) return; // Firefox does not expose it
          expect(v, el.outerHTML).to.equal('rgba(0, 0, 0, 0)');
        }
      } finally {
        nav.remove();
      }
    });
  });

  describe('glow transition', () => {
    afterEach(() => emulateMedia({reducedMotion: 'no-preference'}));
    const seconds = async () => {
      const b = document.createElement('button');
      b.textContent = 'x';
      document.body.append(b);
      await frame();
      const d = getComputedStyle(b);
      const out = [d.transitionProperty, d.transitionDuration];
      b.remove();
      return out;
    };
    it('box-shadow fades over 300ms', async () => {
      expect(await seconds()).to.deep.equal(['box-shadow', '0.3s']);
    });
    it('a press shows at once: 0s while :active', async () => {
      const b = document.createElement('button');
      b.className = 'pill';
      b.textContent = 'x';
      document.body.append(b);
      try {
        b.scrollIntoView({block: 'center'});
        const r = b.getBoundingClientRect();
        await sendMouse({type: 'move', position: [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]});
        await sendMouse({type: 'down'});
        await frame();
        expect(b.matches(':active'), 'precondition: pressed').to.equal(true);
        expect(getComputedStyle(b).transitionDuration).to.equal('0s');
      } finally {
        await sendMouse({type: 'up'});
        await sendMouse({type: 'move', position: [1, 1]});
        b.remove();
      }
    });
    it('and is off under prefers-reduced-motion', async () => {
      await emulateMedia({reducedMotion: 'reduce'});
      expect((await seconds())[1]).to.equal('0s');
    });
  });

  for (const mode of ['light', 'dark']) {
    for (const surface of ['plain', 'glass']) {
      describe(`${mode}, ${surface}`, () => {
        let wrap;
        let row;
        let bg; // the opaque color a control sits on
        let ring; // --tb-outline-color, resolved
        let controlBorder; // --tb-control-border-color, resolved

        const token = (name) => {
          const probe = document.createElement('i');
          probe.style.color = `var(${name})`;
          row.append(probe);
          const c = getComputedStyle(probe).color;
          probe.remove();
          return c;
        };

        const mount = (def) => {
          const cell = document.createElement('span');
          cell.style.cssText = 'display:inline-block;margin:0.5em';
          cell.innerHTML = def.html;
          row.append(cell);
          const host = cell.firstElementChild;
          const vis = (def.vis ?? self)(host);
          const focus = (def.focus ?? self)(host);
          vis.scrollIntoView({block: 'center'});
          return {host, vis, focus};
        };

        const center = (el) => {
          const r = el.getBoundingClientRect();
          return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
        };
        const away = () => sendMouse({type: 'move', position: [1, 1]});
        const hover = async (el) => {
          await sendMouse({type: 'move', position: center(el)});
          await frame();
        };
        const press = async (el) => {
          await hover(el);
          await sendMouse({type: 'down'});
          await frame();
        };
        const release = () => sendMouse({type: 'up'});
        const keyboardFocus = async ({focus}) => {
          // A real Tab from a sentinel tells every browser the last input was the keyboard.
          const cell = document.createElement('span');
          cell.innerHTML = '<button type="button">sentinel</button>';
          row.prepend(cell);
          await away();
          cell.firstElementChild.focus();
          await sendKeys({press: 'Tab'});
          focus.focus();
          await frame();
        };

        before(async () => {
          wrap = document.createElement('div');
          wrap.className = 'fixture';
          wrap.setAttribute('data-theme', mode);
          wrap.style.cssText = 'padding:1em;position:relative';
          if (surface === 'glass') wrap.style.background = BACKDROP[mode];
          row = document.createElement('div');
          row.style.cssText = 'padding:1em';
          if (surface === 'glass') row.setAttribute('data-surface', 'glass');
          wrap.append(row);
          const target = document.createElement('div');
          target.id = 'states-target';
          wrap.append(target);
          document.body.append(wrap);
          await frame();
          const wrapBg = parseColor(getComputedStyle(wrap).backgroundColor);
          bg = surface === 'glass' ? over(parseColor(getComputedStyle(row).backgroundColor), wrapBg) : wrapBg;
          ring = token('--tb-outline-color');
          controlBorder = token('--tb-control-border-color');
        });

        afterEach(async () => {
          await away();
          document.activeElement?.blur?.();
          row.querySelectorAll('span').forEach((c) => c.remove());
          // A press on the widgets saves a choice; start every test clean.
          try {
            localStorage.removeItem('tb-theme:states-target');
            localStorage.removeItem('tb-space:states-target');
          } catch {
            /* storage blocked */
          }
        });

        after(cleanup);

        const onBg = (c) => contrast(rgb(over(parseColor(c), bg).map(Math.round)), rgb(bg.map(Math.round)));

        it('the focus and control border tokens reach 3:1 on the surface', () => {
          expect(onBg(ring), 'focus ring').to.be.at.least(3);
          expect(onBg(controlBorder), 'control border').to.be.at.least(3);
        });

        for (const def of CONTROLS) {
          describe(def.name, () => {
            it('rest: a control border at 3:1', async () => {
              if (!def.border) return;
              const {vis} = mount(def);
              const s = getComputedStyle(vis);
              expect(parseFloat(s.borderTopWidth), 'about 1px (Firefox rounds to 0.8)').to.be.within(0.7, 1);
              expect(onBg(s.borderTopColor)).to.be.at.least(3);
            });

            it('hover: changes the look, and a border stays at 3:1', async () => {
              const {vis} = mount(def);
              await away();
              const rest = sig(vis);
              await hover(vis);
              expect(sig(vis), 'hover differs from rest').to.not.equal(rest);
              if (def.border) expect(onBg(getComputedStyle(vis).borderTopColor)).to.be.at.least(3);
            });

            it('pressed: a further step from hover', async () => {
              if (def.noActive) return;
              // WebKit does not match :active on a native checkbox or radio under automation.
              if (def.accentWhenChecked && /^((?!chrome|android).)*safari/i.test(navigator.userAgent)) return;
              const {vis} = mount(def);
              await hover(vis);
              const hovered = sig(vis);
              await press(vis);
              const pressed = sig(vis);
              await release();
              expect(pressed, 'pressed differs from hover').to.not.equal(hovered);
            });

            it('focus-visible: a 2px ring, 2px off, in the outline color, at 3:1', async () => {
              const m = mount(def);
              await keyboardFocus(m);
              expect(m.focus.matches(':focus-visible'), 'precondition: keyboard focus').to.equal(true);
              const s = getComputedStyle(m.vis);
              expect(s.outlineStyle).to.equal('solid');
              // 2px; Firefox in this runner scales CSS px by 0.8
              expect(parseFloat(s.outlineWidth)).to.be.within(1.5, 2);
              expect(parseFloat(s.outlineOffset)).to.be.within(1.5, 2);
              expect(s.outlineColor).to.equal(ring);
            });

            if (def.selectedAttr || def.selectedVis) {
              it('selected: accent tint plus a 1px accent ring, at 3:1', async () => {
                const m = mount(def);
                let el = m.vis;
                await away();
                const rest = sig(m.vis);
                if (def.selectedAttr) m.host.setAttribute(...def.selectedAttr);
                else el = def.selectedVis(m.host);
                await away();
                await frame();
                const s = getComputedStyle(el);
                const tinted = s.backgroundImage.includes('gradient') ? s.backgroundImage : s.backgroundColor;
                expect(tinted, 'a tint behind').to.not.match(/^(none|rgba\(0, 0, 0, 0\))$/);
                expect(s.boxShadow, 'a 1px ring in the outline color').to.include(ring).and.to.match(/0px 0px 0px 1px/);
                expect(sig(el), 'selected differs from rest').to.not.equal(rest);
              });
            }

            if (def.accentWhenChecked) {
              it('checked: the accent fills it at 3:1', async () => {
                const {host} = mount(def);
                host.checked = true;
                await frame();
                expect(getComputedStyle(host).accentColor).to.equal(ring);
                expect(onBg(ring)).to.be.at.least(3);
              });
            }
          });
        }

        describe('glow: halo in light, glow in dark', () => {
          const nav = '<nav><a class="pill" href="#a">Home</a> <button class="pill">Map</button> <a href="#b">Plain link</a> <button>Plain button</button> <a class="pill glass" href="#c">Glass</a></nav>';
          // The glow layers of a state, in em (a button and a link differ in font size), without the
          // layers the control paints at rest (a button's gloss, a selected ring).
          const layersOf = (el) => {
            const {boxShadow, fontSize} = getComputedStyle(el);
            if (boxShadow === 'none') return [];
            return boxShadow
              // A 1px ring stays 1px (Firefox in this runner scales it to 0.8); the rest are em.
              .replace(/([\d.]+)px/g, (_, px) => (px >= 0.7 && px <= 1.1 ? '1px' : `${+(px / parseFloat(fontSize)).toFixed(2)}em`))
              .split(/,\s*(?![^(]*\))/);
          };
          const glowOf = (el, rest) => layersOf(el).filter((l) => !rest.includes(l)).join(', ');
          const shadowOf = async (index) => {
            const {host} = mount({html: nav});
            const el = host.children[index];
            await away();
            const rest = layersOf(el);
            await keyboardFocus({focus: el});
            expect(el.matches(':focus-visible'), 'precondition: keyboard focus').to.equal(true);
            return glowOf(el, rest);
          };
          const [LINK_PILL, BUTTON_PILL, LINK, BUTTON, GLASS_PILL] = [0, 1, 2, 3, 4];

          it('a link and a button in the same nav get the same shadow', async () => {
            const link = await shadowOf(LINK_PILL);
            expect(await shadowOf(BUTTON_PILL), 'pill button vs pill link').to.equal(link);
            expect(await shadowOf(LINK), 'plain link').to.equal(link);
            expect(await shadowOf(BUTTON), 'plain button').to.equal(link);
            expect(link).to.not.equal('');
          });

          it('flat and glass pills both get it', async () => {
            expect(await shadowOf(GLASS_PILL), 'glass pill').to.equal(await shadowOf(LINK_PILL));
          });

          for (const state of ['hover', 'pressed']) {
            describe(state, () => {
              const shadowIn = async (index) => {
                const {host} = mount({html: nav});
                const el = host.children[index];
                await away();
                const rest = layersOf(el);
                await (state === 'hover' ? hover(el) : press(el));
                const shadow = glowOf(el, rest);
                if (state === 'pressed') await release();
                expect(el.matches(':focus-visible'), 'mouse, not keyboard focus').to.equal(false);
                return shadow;
              };

              it('a link pill, a button pill and a button get the same shadow', async () => {
                const first = await shadowIn(LINK_PILL);
                expect(first).to.not.equal('none');
                expect(await shadowIn(BUTTON_PILL), 'pill button').to.equal(first);
                expect(await shadowIn(BUTTON), 'plain button').to.equal(first);
                expect(await shadowIn(GLASS_PILL), 'glass pill').to.equal(first);
              });

              it('a plain text link keeps its own hover: no shadow', async () => {
                expect(await shadowIn(LINK)).to.equal('');
              });

              it('hover is softer than focus; press is stronger than hover', async () => {
                const shadow = await shadowIn(BUTTON_PILL);
                SHADOW[`${state}-${mode}`] = shadow;
                const focus = await shadowOf(BUTTON_PILL);
                // Dark press is the full glow, like focus; the outline ring tells them apart.
                if (state === 'hover' || mode === 'light') expect(shadow).to.not.equal(focus);
                const alpha = (l) => parseColor(l.match(COLOR)[0])[3];
                const layers = (x) => x.split(/,\s*(?![^(]*\))/);
                const peak = (x) => Math.max(...layers(x).map(alpha));
                if (mode === 'light') {
                  const want = state === 'hover' ? [0.15, 0.25] : [0.35, 0.45];
                  expect(peak(shadow)).to.be.within(...want);
                } else {
                  // dark: a crisp ring, a soft tight layer, a faint wide one. Hover is 60% of ring
                  // and soft and has no wide layer; press has the full three (85%, 45%, 16%).
                  const alphas = layers(shadow).map(alpha).filter((a) => a > 0);
                  const want = state === 'hover' ? [0.51, 0.27] : [0.85, 0.45, 0.16];
                  expect(alphas, 'visible layer alphas').to.have.length(want.length);
                  alphas.forEach((a, i) => expect(a).to.be.closeTo(want[i], 0.02));
                }
              });
            });
          }

          it('one class overrides the glow on hover and focus', async () => {
            const style = document.createElement('style');
            style.textContent = '.app-flat { box-shadow: none; }';
            document.head.append(style);
            try {
              const {host} = mount({html: '<nav><a class="pill app-flat" href="#a">A</a> <button class="pill app-flat">B</button> <button class="app-flat">C</button></nav>'});
              for (const el of host.children) {
                await hover(el);
                expect(getComputedStyle(el).boxShadow, 'hover').to.equal('none');
                await away();
                await keyboardFocus({focus: el});
                expect(el.matches(':focus-visible')).to.equal(true);
                expect(getComputedStyle(el).boxShadow, 'focus').to.equal('none');
              }
            } finally {
              style.remove();
            }
          });

          it('an open trigger (aria-expanded) looks pressed: the --tb-active-shadow glow', async () => {
            const {host} = mount({html: '<nav><a class="pill" href="#a" aria-expanded="true">Menu</a> <button class="pill" aria-expanded="true">Menu</button> <button aria-expanded="true">Menu</button> <button class="pill">Closed</button></nav>'});
            await away();
            const probe = document.createElement('i');
            probe.style.cssText = 'display:block;box-shadow:var(--tb-active-shadow)';
            host.append(probe);
            for (const el of [...host.children].slice(0, 3)) {
              probe.style.fontSize = getComputedStyle(el).fontSize;
              const want = layersOf(probe);
              const got = layersOf(el).filter((l) => want.includes(l));
              expect(got.join(', '), el.outerHTML).to.equal(want.join(', '));
            }
            probe.remove();
            const closed = host.children[3];
            expect(getComputedStyle(host.children[1]).borderTopColor, 'accent border like :active').to.equal(ring);
            expect(layersOf(closed).some((l) => l.includes('0.2em')), 'closed has no halo').to.equal(false);
          });

          it('disabled controls get no glow', async () => {
            const {host} = mount({html: '<nav><button class="pill" disabled>Off</button> <a class="pill" href="#x" aria-disabled="true">Off</a> <button disabled>Off</button></nav>'});
            for (const el of host.children) {
              await away();
              const rest = getComputedStyle(el).boxShadow;
              await hover(el);
              expect(getComputedStyle(el).boxShadow, 'hover').to.equal(rest);
              await press(el);
              expect(getComputedStyle(el).boxShadow, 'press').to.equal(rest);
              await release();
            }
          });

          it('focus keeps the outline ring next to the glow', async () => {
            const {host} = mount({html: nav});
            await keyboardFocus({focus: host.children[BUTTON_PILL]});
            expect(getComputedStyle(host.children[BUTTON_PILL]).outlineStyle).to.equal('solid');
          });

          it(mode === 'light' ? 'light: a crisp halo in the outline blue, no blur glow' : 'dark: a green ring, soft and wide glow, no halo', async () => {
            const shadow = await shadowOf(BUTTON_PILL);
            FOCUS_SHADOW[mode] = shadow;
            const layers = shadow.split(/,\s*(?![^(]*\))/); // split on commas outside rgb()
            const visible = (l) => parseColor(l.match(COLOR)[0])[3] > 0;
            if (mode === 'light') {
              expect(layers.filter(visible), 'one visible layer').to.have.length(1);
              expect(layers.find(visible), 'spread only, no blur').to.match(/ 0em 0em 0em 0\.2em$/);
              const c = parseColor(layers.find(visible).match(COLOR)[0]);
              expect(c[3]).to.be.within(0.25, 0.35);
              expect(rgb(c.slice(0, 3).map(Math.round))).to.equal(ring);
            } else {
              expect(visible(layers[0]), 'no halo').to.equal(false);
              const glow = layers.filter(visible);
              expect(glow, 'ring, soft and wide layers').to.have.length(3);
              [0.85, 0.45, 0.16].forEach((a, i) => expect(parseColor(glow[i].match(COLOR)[0])[3]).to.be.closeTo(a, 0.02));
              // The same green in every layer: --tb-glow-color, at three strengths.
              const green = parseColor(token('--tb-glow-color'));
              for (const l of glow) {
                parseColor(l.match(COLOR)[0]).slice(0, 3).forEach((v, i) => expect(v).to.be.closeTo(green[i], 1.5));
              }
            }
          });
        });

        for (const def of DISABLED) {
          describe(`${def.name}, disabled`, () => {
            it('muted, default cursor, no hover change', async () => {
              const {vis} = mount(def);
              await away();
              const s = getComputedStyle(vis);
              expect(parseFloat(s.opacity), 'muted').to.be.below(1);
              expect(s.cursor).to.equal('default');
              const rest = sig(vis);
              await hover(vis);
              expect(sig(vis), 'no hover').to.equal(rest);
              expect(getComputedStyle(vis).cursor).to.equal('default');
            });
          });
        }

        describe('disabled pill link', () => {
          it('aria-disabled mutes it and drops the hover', async () => {
            const {vis} = mount({html: '<a class="pill" href="#x" aria-disabled="true">Off</a>'});
            await away();
            expect(parseFloat(getComputedStyle(vis).opacity)).to.be.below(1);
            expect(getComputedStyle(vis).cursor).to.equal('default');
            const rest = sig(vis);
            await hover(vis);
            expect(sig(vis)).to.equal(rest);
          });
        });
      });
    }
  }

  describe('icons in controls', () => {
    const ICON = '<svg aria-hidden="true" width="16" height="16"><circle cx="8" cy="8" r="6" fill="currentColor"/></svg>';
    const center = (el) => {
      const r = el.getBoundingClientRect();
      return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
    };
    const away = () => sendMouse({type: 'move', position: [1, 1]});
    const alphaOf = (f) => {
      const m = f.match(/rgba?\(([^)]*)\)|color\(srgb ([^)]*)\)/);
      const parts = (m[1] ?? m[2]).split(/[\s,/]+/).filter(Boolean);
      return parts.length === 4 ? parseFloat(parts[3]) : 1;
    };

    for (const scheme of ['light', 'dark']) {
      describe(scheme, () => {
        let wrap;
        let btn;
        let icon;
        let mixed;
        beforeEach(async () => {
          wrap = document.createElement('div');
          wrap.className = 'fixture';
          wrap.setAttribute('data-theme', scheme);
          wrap.innerHTML = `<i style="color: color-mix(in srgb, var(--tb-glow-color) 55%, var(--tb-font-color))"></i><button type="button">${ICON}<span class="t">Label</span></button>`;
          document.body.append(wrap);
          mixed = getComputedStyle(wrap.firstElementChild).color;
          btn = wrap.lastElementChild;
          icon = btn.querySelector('svg');
          btn.scrollIntoView({block: 'center'});
          await away();
          await frame();
        });
        afterEach(async () => {
          await sendMouse({type: 'up'});
          await away();
          wrap.remove();
        });

        const noTextGlow = () => {
          for (const el of [btn, btn.querySelector('.t')]) {
            expect(getComputedStyle(el).filter, 'text filter').to.equal('none');
            expect(getComputedStyle(el).textShadow, 'text shadow').to.equal('none');
          }
        };
        const expectOn = (state) => {
          const c = getComputedStyle(icon).color;
          if (scheme === 'dark') expect(c, `${state}: 55% mix`).to.equal(mixed);
          else expect(c, `${state}: light keeps the control color`).to.equal(getComputedStyle(btn).color);
        };
        const expectHalo = (state) => {
          const f = getComputedStyle(icon).filter;
          if (scheme === 'dark') {
            expect(f, `${state}: drop-shadow`).to.match(/drop-shadow/);
            expect(alphaOf(f), `${state}: 20% halo`).to.be.within(0.19, 0.21);
          } else {
            expect(f, `${state}: light has no filter`).to.equal('none');
          }
        };

        it('rest: no recolor, no filter', () => {
          expect(getComputedStyle(icon).filter).to.equal('none');
          expect(getComputedStyle(icon).color).to.equal(getComputedStyle(btn).color);
          noTextGlow();
        });

        it('hover: icon color, no halo', async () => {
          await sendMouse({type: 'move', position: center(btn)});
          await frame();
          expect(btn.matches(':hover')).to.equal(true);
          expectOn('hover');
          expect(getComputedStyle(icon).filter).to.equal('none');
          noTextGlow();
        });

        it('pressed: icon color and halo', async () => {
          await sendMouse({type: 'move', position: center(btn)});
          await sendMouse({type: 'down'});
          await frame();
          expect(btn.matches(':active')).to.equal(true);
          expectOn('pressed');
          expectHalo('pressed');
          noTextGlow();
        });

        it('keyboard focus: icon color and halo', async () => {
          const sentinel = document.createElement('button');
          wrap.prepend(sentinel);
          sentinel.focus();
          await sendKeys({press: 'Tab'});
          await frame();
          expect(btn.matches(':focus-visible'), 'precondition').to.equal(true);
          expectOn('focus');
          expectHalo('focus');
          noTextGlow();
        });

        it('open (aria-expanded): icon color and halo', async () => {
          btn.setAttribute('aria-expanded', 'true');
          await frame();
          expectOn('open');
          expectHalo('open');
          noTextGlow();
        });

        it('a one-class override wins', async () => {
          const style = document.createElement('style');
          style.textContent = '.no-halo svg { filter: none; color: rgb(1, 2, 3); }';
          document.head.append(style);
          try {
            wrap.classList.add('no-halo');
            btn.setAttribute('aria-expanded', 'true');
            await frame();
            expect(getComputedStyle(icon).filter).to.equal('none');
            expect(getComputedStyle(icon).color).to.equal('rgb(1, 2, 3)');
          } finally {
            style.remove();
          }
        });

        it('a disabled button gets no hover recolor', async () => {
          btn.disabled = true;
          await sendMouse({type: 'move', position: center(btn)});
          await frame();
          expect(getComputedStyle(icon).color).to.equal(getComputedStyle(btn).color);
          expect(getComputedStyle(icon).filter).to.equal('none');
        });
      });
    }

    for (const scheme of ['light', 'dark']) {
      for (const [name, cls] of [['button', ''], ['pill', ' class="pill"']]) {
        it(`${scheme} ${name}: at rest the icon has no filter, also after open then closed and inside an open ancestor`, async () => {
          const wrap = document.createElement('div');
          wrap.className = 'fixture';
          wrap.setAttribute('data-theme', scheme);
          wrap.innerHTML = `<div class="pill" aria-expanded="true"><button type="button"${cls}><span aria-hidden="true">m</span><svg width="8" height="8"></svg></button></div>`;
          document.body.append(wrap);
          const btn = wrap.querySelector('button');
          try {
            await away();
            await frame();
            for (const icon of btn.querySelectorAll('span, svg')) {
              expect(getComputedStyle(icon).filter, 'nested in an open pill').to.equal('none');
            }
            btn.setAttribute('aria-expanded', 'true');
            await frame();
            expect(getComputedStyle(btn.firstElementChild).filter, 'open').to.not.equal(scheme === 'dark' ? 'none' : 'x');
            btn.setAttribute('aria-expanded', 'false');
            await new Promise((r) => setTimeout(r, 450));
            for (const icon of btn.querySelectorAll('span, svg')) {
              expect(getComputedStyle(icon).filter, 'closed again').to.equal('none');
              expect(getComputedStyle(icon).color).to.equal(getComputedStyle(btn).color);
            }
          } finally {
            wrap.remove();
          }
        });
      }
    }

    it('the hover icon rule sits in a hover media rule; press and focus rules do not', () => {
      const sheet = [...document.styleSheets].find((sh) => sh.href?.endsWith('theme.css'));
      const flat = (list, inHover = false) =>
        [...list].flatMap((r) =>
          r.cssRules && !r.selectorText ? flat(r.cssRules, inHover || (r instanceof CSSMediaRule && /hover:\s*hover/.test(r.conditionText))) : [{r, inHover}],
        );
      const icons = flat(sheet.cssRules).filter(({r}) => r.style?.getPropertyValue('--tb-icon-color'));
      const hover = icons.filter(({r}) => r.selectorText.includes(':hover'));
      const rest = icons.filter(({r}) => !r.selectorText.includes(':hover'));
      expect(hover, 'hover icon rule').to.have.length.at.least(1);
      expect(hover.every((h) => h.inHover), 'hover gated').to.equal(true);
      expect(rest, 'press/focus icon rule').to.have.length.at.least(1);
      expect(rest.some((p) => p.inHover), 'press and focus not gated').to.equal(false);
    });
  });

  // A describe of its own: mocha runs nested suites in order, after a suite's own tests.
  describe('focus shadow across schemes', () => {
    it('light and dark differ (halo vs glow)', () => {
      expect(FOCUS_SHADOW.light, 'light measured').to.be.a('string');
      expect(FOCUS_SHADOW.dark, 'dark measured').to.be.a('string');
      expect(FOCUS_SHADOW.light).to.not.equal(FOCUS_SHADOW.dark);
      for (const state of ['hover', 'pressed']) {
        expect(SHADOW[`${state}-light`], state).to.be.a('string').and.to.not.equal(SHADOW[`${state}-dark`]);
      }
    });
  });
});

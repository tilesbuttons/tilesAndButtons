---
tile: 0-0
title: The curve
---

<!-- GENERATED from 00-curve.md.tpl by inline-space.mjs: edit the template, not 00-curve.md. -->
<style>
/*SPACE_CSS*/
.curve { position: relative; width: 100%; aspect-ratio: 1000 / 400; margin: 0.25em 0 0; }
.curve svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.curve .grid line { stroke: var(--tb-border-color); stroke-width: 1; opacity: 0.5; }
.curve text { font-size: 14px; fill: currentColor; opacity: 0.7; }
.curve .line { fill: none; stroke: var(--tb-outline-color); stroke-width: 2; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.curve .dot { fill: var(--tb-outline-color); stroke: var(--tb-background-color); stroke-width: 2; }
.curve .level { position: absolute; white-space: nowrap; }
.curve .level.below { transform: translate(0.2rem, 0.2rem); }
.curve .level.above { transform: translate(calc(-100% - 0.2rem), calc(-100% - 0.2rem)); }
</style>
<script>
/*COMPONENTS_JS*/
</script>
<script type="module">
tbComponents.ButtonElement.register();
const LEVELS = [['xx-small', 0.6], ['x-small', 0.75], ['small', 0.889], ['medium', 1], ['large', 1.2], ['x-large', 1.5], ['xx-large', 2], ['xxx-large', 3]];
const W = 1000, H = 400, L = 50, R = 30, T = 30, B = 40;
const NS = 'http://www.w3.org/2000/svg';
const box = document.getElementById('curve');
const add = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.append(n);
  return n;
};
const draw = () => {
  // The viewer's default font size: the browser setting and zoom move the whole curve.
  const base = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const max = base * 3;
  const min = base / 2; // the axis starts at half the default: a line chart needs no zero baseline
  const inset = 30; // room left of the first point for its button, clear of the axis labels
  // Progressive scale: each gap is wider than the one before, so the big buttons get room.
  const gaps = LEVELS.slice(1).map((_, i) => 1 + i * 0.1);
  const stops = gaps.reduce((acc, g) => [...acc, acc.at(-1) + g], [0]);
  const x = (i) => L + inset + (stops[i] / stops.at(-1)) * (W - L - inset - R);
  const y = (px) => H - B - ((px - min) / (max - min)) * (H - T - B);
  box.replaceChildren();
  const svg = add('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Browser font-size keywords, xx-small ${(base * 0.6).toFixed(1)} px to xxx-large ${max} px`}, box);
  const grid = add('g', {class: 'grid'}, svg);
  for (const k of [0.5, 1, 2, 3]) {
    add('line', {x1: L, x2: W - R + 30, y1: y(base * k), y2: y(base * k)}, grid);
    add('text', {x: L - 10, y: y(base * k) + 5, 'text-anchor': 'end'}, grid).textContent = Math.round(base * k);
  }
  add('text', {x: L - 10, y: T - 12, 'text-anchor': 'end'}, svg).textContent = 'px';
  const pts = LEVELS.map(([, r], i) => [x(i), y(base * r)]);
  add('polyline', {class: 'line', points: pts.map((p) => p.join(',')).join(' ')}, svg);
  LEVELS.forEach(([name, r], i) => {
    const [cx, cy] = pts[i];
    const px = Math.round(base * r * 10) / 10;
    add('title', {}, add('circle', {class: 'dot', cx, cy, r: name === 'medium' ? 7 : 5}, svg)).textContent = `${name}: ${px} px`;
    add('text', {x: cx, y: H - B + 26, 'text-anchor': 'middle'}, svg).textContent = name;
    // The two ends stay points only: the smallest is too small to read, the largest too big for the slide.
    if (i === 0 || i === LEVELS.length - 1) return;
    const b = document.createElement('tb-button');
    // Alternate sides of the curve, so neighbors never crowd; the largest goes below, under the title.
    b.className = `level ${i % 2 ? 'below' : 'above'}`;
    b.dataset.surface = 'glass';
    b.dataset.space = name;
    b.title = `${name}: ${px} px`;
    b.textContent = 'Buy';
    b.style.left = `${(cx / W) * 100}%`;
    b.style.top = `${(cy / H) * 100}%`;
    box.append(b);
  });
  add('text', {x: pts[3][0] - 10, y: pts[3][1] - 14, 'text-anchor': 'end'}, svg).textContent = 'default';
};
draw();
addEventListener('resize', draw);
</script>

# Browsers size text on a curve

Space follows the same curve. Text and spacing grow together.

<div class="curve" id="curve"></div>

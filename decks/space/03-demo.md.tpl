---
tile: 0-3
title: Live demo
---

<!-- GENERATED from 03-demo.md.tpl by inline-space.mjs: edit the template, not 03-demo.md. -->
<style>
/*SPACE_CSS*/
.demo { --tb-gap: 0.3em; min-width: 0; display: flex; flex-direction: column; gap: 1.25em; }
.demo > .demo-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--tb-gap) 1em; }
.demo .panes { display: grid; gap: 1.5em; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14em), 1fr)); align-items: start; } /* two columns when they fit, stacked on a phone */
.demo .pane { --tb-gap: 0.3em; --tb-padding: 0; min-width: 0; overflow-wrap: anywhere; display: flex; flex-direction: column; gap: 0.75em; border: 0; background: none; box-shadow: none; }
.demo .pane > strong { font-weight: 600; }
.demo .pick tb-button { flex: 1 1 auto; min-width: 0; }
.demo .card { --tb-gap: 0.4em; --tb-padding: 0.9em; min-width: 0; max-width: 100%; outline: solid var(--tb-outline-width) transparent; }
.demo .card.flash { animation: demo-flash 0.7s ease-out; }
@keyframes demo-flash { from { outline-color: var(--tb-outline-color); } to { outline-color: transparent; } }
@media (prefers-reduced-motion: reduce) { .demo .card.flash { animation: none; } }
.demo .card .name { font-weight: 600; }
.demo .caption { opacity: 0.7; }
.demo, .demo .panes { padding: 0; }
.demo .card { position: relative; }
/* Pattern: the card's nine slots as a 3x3 grid. Children pick a corner with slot=, the rest fill the middle row. */
.demo .card::part(root) { display: grid; grid-template-columns: auto 1fr auto; grid-template-areas: "left center right" "rule2 rule2 rule2" "bottom-left bottom-left bottom-right"; align-items: center; gap: calc(var(--tb-gap) * 2); padding: 0; background: none; box-shadow: none; border-radius: 0; }
/* The card's padding is the only inset: header, middle and footer share its edges. Zero specificity, so the theme's pills keep their own padding. */
:where(.demo .card > *) { padding: 0; margin: 0; background: none; box-shadow: none; }
.demo .card .info { display: flex; flex-direction: column; gap: 0.5em; }
/* Trim the text boxes to cap height and baseline, so the name and caption center on the price pill. */
.demo .card .info > * { text-box: trim-both cap alphabetic; }
.demo .card { --tb-media-ratio: 1 / 1; }
/* The image is sized in em, so it grows and shrinks with the card's data-space. */
.demo .card > .media { width: 3.5em; }
.demo .card > .media svg { width: 55%; height: 55%; }
.demo .card > [slot="left"] { grid-area: left; }
/* A divider in place of an inner box: an <hr> on their own grid rows, out to the card's edges. */
.demo .card > hr { margin: 0 calc(-1 * var(--tb-padding)); border: 0; border-top: var(--tb-border-width) solid var(--tb-border-color); }
.demo .card > hr.rule2 { grid-area: rule2; }
.demo .card > [slot="right"] { grid-area: right; justify-self: end; }
.demo .card > :not([slot]) { grid-area: center; }
.demo .card > [slot="bottom-left"] { grid-area: bottom-left; justify-self: start; }
.demo .card > [slot="bottom-right"] { grid-area: bottom-right; justify-self: end; }
/* Pattern: a primary tb-button. The accent tone fills the inner button (tones style light-DOM pills only). */
.demo tb-button[data-tone="accent"]::part(button) { color: var(--tb-on-tone); background-color: var(--tb-tone); border-color: var(--tb-tone); }
/* Filled pill states, like the theme's .pill[data-tone]: a light overlay on the fill, no halo ring around it. Keyboard focus keeps an outline. */
.demo tb-button[data-tone="accent"]::part(button):is(:hover, :active, :focus-visible) { color: var(--tb-on-tone); border-color: var(--tb-tone); box-shadow: none; background-image: linear-gradient(color-mix(in srgb, var(--tb-on-tone) 16%, transparent), color-mix(in srgb, var(--tb-on-tone) 16%, transparent)); }
.demo tb-button[data-tone="accent"]::part(button):focus-visible { outline: 2px solid var(--tb-tone); outline-offset: 2px; }
/* Pattern: segmented picker. tb-buttons in a row, inner corners square, shared edges overlap. */
.demo .pick { display: flex; }
.demo .pick tb-button::part(button) { width: 100%; justify-content: center; border-radius: 0; }
.demo .pick tb-button + tb-button { margin-inline-start: -1px; }
.demo .pick tb-button:first-child::part(button) { border-start-start-radius: 999px; border-end-start-radius: 999px; }
.demo .pick tb-button:last-child::part(button) { border-start-end-radius: 999px; border-end-end-radius: 999px; }
.demo .pick tb-button[aria-pressed="true"] { position: relative; z-index: 1; }
.demo .note { color: var(--deck-muted); font-size: 0.9em; flex: 1 1 14em; }
.demo .meta { color: var(--deck-muted); font-variant-numeric: tabular-nums; font-size: 0.8em; }
</style>
<script>
/*COMPONENTS_JS*/
</script>
<script type="module">
/*SPACE_JS*/
tbComponents.CardElement.register();
tbComponents.ButtonElement.register();
const demo = document.getElementById('demo');
const px = (el) => parseFloat(getComputedStyle(el).fontSize);
const describe = (el) => `${Math.round(px(el) * 10) / 10} px · ×${(px(el) / px(el.parentElement)).toFixed(2)} of parent`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const refresh = () => {
  for (const pane of demo.querySelectorAll('.pane')) {
    const card = pane.querySelector('.card');
    pane.querySelector('.meta').innerHTML = `Card ${describe(card)}<br>Caption ${describe(card.querySelector('.caption'))}`;
  }
};
const flash = (card) => {
  if (reduced.matches) return;
  card.classList.remove('flash');
  void card.offsetWidth;
  card.classList.add('flash');
  card.addEventListener('animationend', () => card.classList.remove('flash'), {once: true});
};
demo.addEventListener('click', (e) => {
  const button = e.target.closest('.pick tb-button');
  if (!button) return;
  const pane = button.closest('.pane');
  const card = pane.querySelector('.card');
  const step = button.dataset.step;
  if (step) card.setAttribute('data-space', step);
  else card.removeAttribute('data-space');
  for (const b of pane.querySelectorAll('.pick tb-button')) b.setAttribute('aria-pressed', String(b === button));
  flash(card);
  refresh();
});
demo.addEventListener('tb-space-change', () => {
  for (const card of demo.querySelectorAll('.card')) flash(card);
  refresh();
});
// Cards render their slots after they upgrade, so measure on the next frame.
requestAnimationFrame(refresh);

</script>

# Live demo

Pick a size under a card. Then try A+ on top.

<div class="demo" id="demo" data-space-model="relative">
<div class="demo-bar"><tb-space for="demo" value="medium"></tb-space><span class="note">Each card is one tb-card using its slots: a media slot, two status pills and a primary tb-button, sized by one data-space attribute. The size picker is a row of tb-buttons.</span></div>
<div class="panes" data-space-model="relative">
<div class="pane" data-space-model="relative"><strong>Sidebar list</strong>
<div class="pick" role="group" aria-label="Sidebar list card size"><tb-button data-space="smaller" data-step="smaller" aria-pressed="true">smaller</tb-button><tb-button data-space="smaller" aria-pressed="false">same</tb-button><tb-button data-space="smaller" data-step="larger" aria-pressed="false">larger</tb-button></div>
<tb-card class="card" data-surface="glass" data-space-model="relative" data-space="smaller"><div class="media" slot="left"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 38V32a20 20 0 0 1 40 0v6"/><rect x="8" y="36" width="10" height="16" rx="4"/><rect x="46" y="36" width="10" height="16" rx="4"/></svg></div><span class="status" slot="right">$199</span><div class="info"><div class="name">Wireless headphones</div><div class="caption" data-space="smaller">Noise cancelling</div></div><hr class="rule2"><span class="status" slot="bottom-left" data-tone="success" data-space="smaller">In stock</span>
<tb-button slot="bottom-right" data-tone="accent" data-space="smaller">Add</tb-button></tb-card>
<div class="meta"></div></div>
<div class="pane" data-space-model="relative"><strong>Detail view</strong>
<div class="pick" role="group" aria-label="Detail view card size"><tb-button data-space="smaller" data-step="smaller" aria-pressed="false">smaller</tb-button><tb-button data-space="smaller" aria-pressed="false">same</tb-button><tb-button data-space="smaller" data-step="larger" aria-pressed="true">larger</tb-button></div>
<tb-card class="card" data-surface="glass" data-space-model="relative" data-space="larger"><div class="media" slot="left"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 38V32a20 20 0 0 1 40 0v6"/><rect x="8" y="36" width="10" height="16" rx="4"/><rect x="46" y="36" width="10" height="16" rx="4"/></svg></div><span class="status" slot="right">$199</span><div class="info"><div class="name">Wireless headphones</div><div class="caption" data-space="smaller">Noise cancelling</div></div><hr class="rule2"><span class="status" slot="bottom-left" data-tone="success" data-space="smaller">In stock</span>
<tb-button slot="bottom-right" data-tone="accent" data-space="smaller">Add</tb-button></tb-card>
<div class="meta"></div></div>
</div>
</div>

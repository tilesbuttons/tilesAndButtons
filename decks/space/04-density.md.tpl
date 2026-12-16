---
tile: 0-5
title: Add or reduce space
---

<!-- GENERATED from 04-density.md.tpl by inline-space.mjs: edit the template, not 04-density.md. -->
<style>
/*SPACE_CSS*/
.dens { min-width: 0; }
.dens { display: flex; flex-direction: column; align-items: flex-start; gap: 1em; }
.dens .row { width: 100%; }
.dens .row { max-width: 26em; padding: 0; }
.dens figure { margin: 0; display: flex; flex-direction: column; gap: 0.3em; min-width: 0; }
.dens .card { --tb-gap: 0.4em; --tb-padding: 0.9em; min-width: 0; max-width: 100%; outline: solid var(--tb-outline-width) transparent; }
.dens .card .name { font-weight: 600; }
.dens .caption { opacity: 0.7; }
.dens .card { position: relative; }
.dens .card::part(root) { display: grid; grid-template-columns: auto 1fr auto; grid-template-areas: "left center right" "rule2 rule2 rule2" "bottom-left bottom-left bottom-right"; align-items: center; gap: calc(var(--tb-gap) * 2); padding: 0; background: none; box-shadow: none; border-radius: 0; }
:where(.dens .card > *) { padding: 0; margin: 0; background: none; box-shadow: none; }
.dens .card .info { display: flex; flex-direction: column; gap: 0.5em; }
/* Trim the text boxes to cap height and baseline, so the name and caption center on the price pill. */
.dens .card .info > * { text-box: trim-both cap alphabetic; }
.dens .card { --tb-media-ratio: 1 / 1; }
/* The image is sized in em, so it grows and shrinks with the card's data-space. */
.dens .card > .media { width: 3.5em; }
.dens .card > .media svg { width: 55%; height: 55%; }
.dens .card > [slot="left"] { grid-area: left; }
/* A divider in place of an inner box: an <hr> on their own grid rows, out to the card's edges. */
.dens .card > hr { margin: 0 calc(-1 * var(--tb-padding)); border: 0; border-top: var(--tb-border-width) solid var(--tb-border-color); }
.dens .card > hr.rule2 { grid-area: rule2; }
.dens .card > [slot="right"] { grid-area: right; justify-self: end; }
.dens .card > :not([slot]) { grid-area: center; }
.dens .card > [slot="bottom-left"] { grid-area: bottom-left; justify-self: start; }
.dens .card > [slot="bottom-right"] { grid-area: bottom-right; justify-self: end; }
.dens tb-button[data-tone="accent"]::part(button) { color: var(--tb-on-tone); background-color: var(--tb-tone); border-color: var(--tb-tone); }
/* Filled pill states, like the theme's .pill[data-tone]: a light overlay on the fill, no halo ring around it. Keyboard focus keeps an outline. */
.dens tb-button[data-tone="accent"]::part(button):is(:hover, :active, :focus-visible) { color: var(--tb-on-tone); border-color: var(--tb-tone); box-shadow: none; background-image: linear-gradient(color-mix(in srgb, var(--tb-on-tone) 16%, transparent), color-mix(in srgb, var(--tb-on-tone) 16%, transparent)); }
.dens tb-button[data-tone="accent"]::part(button):focus-visible { outline: 2px solid var(--tb-tone); outline-offset: 2px; }
/* The whole difference: this page sets the space tokens on its cards. em, so the room scales with the text. */
.dens .card { --tb-padding: 1.4em; --tb-gap: 0.6em; }
</style>
<script>
/*COMPONENTS_JS*/
</script>
<script type="module">
/*SPACE_JS*/
tbComponents.CardElement.register();
tbComponents.ButtonElement.register();
</script>

# Add or reduce space

One line of CSS sets the space tokens. In em, so the room grows with A+.

<div class="dens" id="dens" data-space-model="relative">
<tb-space for="dens" value="medium"></tb-space>
<div class="row">
<figure class="example"><tb-card class="card" data-surface="glass" data-space-model="relative"><div class="media" slot="left"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 38V32a20 20 0 0 1 40 0v6"/><rect x="8" y="36" width="10" height="16" rx="4"/><rect x="46" y="36" width="10" height="16" rx="4"/></svg></div><span class="status" slot="right">$199</span><div class="info"><div class="name">Wireless headphones</div><div class="caption" data-space="smaller">Noise cancelling</div></div><hr class="rule2"><span class="status" slot="bottom-left" data-tone="success" data-space="smaller">In stock</span>
<tb-button slot="bottom-right" data-tone="accent" data-space="smaller">Add</tb-button></tb-card></figure>
</div>
</div>

```css
.card { --tb-padding: 1.4em; --tb-gap: 0.6em; }
```

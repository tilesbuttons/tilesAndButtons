---
tile: 1-4
title: Menus and popovers
---

# Menus and popovers

The menu sits next to its button. The browser opens, places and closes it. No library.

<style>
.pop-row{display:flex;flex-wrap:wrap;gap:.8rem;align-items:flex-start}
.pop-menu{margin:0;inset:auto;position-area:bottom span-right;margin-top:.4rem;padding:.5rem;display:none;flex-direction:column;gap:.3rem;min-width:10rem;border-radius:var(--tb-border-radius,1rem)}
.pop-menu:popover-open{display:flex}
.pop-row :is(button,summary),.pop-menu button,.pop-dialog :is(p,button){font-size:.8em}
.pop-menu button{text-align:start}
.pop-row details{padding:.5rem .9rem;border-radius:var(--tb-border-radius,1rem);max-width:20rem}
.pop-row summary{cursor:pointer}
.pop-row details p{margin:.5rem 0 0}
.pop-dialog{padding:1.2rem 1.4rem;border-radius:var(--tb-border-radius,1rem);border:var(--tb-border-width,1px) solid var(--tb-border-color);color:inherit;max-width:22rem}
.pop-dialog::backdrop{background:color-mix(in srgb,#000 45%,transparent)}
.pop-dialog form{display:flex;gap:.5rem;justify-content:flex-end;margin-top:1rem}
</style>
<div class="pop-row">
  <button type="button" class="pill" popovertarget="pop-actions" style="anchor-name:--pop-actions">Actions ▾</button>
  <div id="pop-actions" class="pop-menu" popover data-surface="glass" style="position-anchor:--pop-actions">
    <button type="button" class="pill" popovertarget="pop-actions" popovertargetaction="hide">Rename</button>
    <button type="button" class="pill" popovertarget="pop-actions" popovertargetaction="hide">Duplicate</button>
    <button type="button" class="pill" data-open="pop-confirm">Delete…</button>
  </div>
  <button type="button" class="pill" data-open="pop-confirm">Delete part</button>
  <details data-surface="glass">
    <summary>Shipping details</summary>
    <p>Ships in 2 days. Free pickup at the store.</p>
  </details>
</div>
<dialog id="pop-confirm" class="pop-dialog" data-surface="glass">
  <strong>Delete the battery?</strong>
  <p style="margin:.5rem 0 0">It leaves the build list. You can add it again later.</p>
  <form method="dialog"><button class="pill" value="cancel" autofocus>Cancel</button><button class="pill" value="delete">Delete</button></form>
</dialog>

Open the menu. Press Escape or click outside.

<script type="module">
const menu = document.getElementById('pop-actions');
const trigger = document.querySelector('[popovertarget="pop-actions"]:not([popovertargetaction])');
menu.addEventListener('toggle', (e) => trigger.setAttribute('aria-expanded', String(e.newState === 'open')));
trigger.setAttribute('aria-expanded', 'false');
document.addEventListener('click', (e) => {
  const id = e.target.closest('[data-open]')?.dataset.open;
  if (!id) return;
  if (menu.matches(':popover-open')) menu.hidePopover();
  document.getElementById(id).showModal();
});
</script>

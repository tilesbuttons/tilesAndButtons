---
tile: 0-4
title: Try it
---

# Try it

These are plain HTML controls with the `tilesAndButtons` theme on them. Click, type, then switch your phone to dark mode. See [all examples](../examples/index.html).

<style>
.try{display:grid;grid-template-columns:auto 1fr;gap:.7rem 1.2rem;align-items:center;padding:1.1rem 1.3rem;width:fit-content;max-width:100%;box-sizing:border-box}
.try>span{color:color-mix(in srgb,var(--deck-fg) 65%,transparent);font-size:.85em}
.try>div{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.try label{display:inline-flex;gap:.35rem;align-items:center}
.try :is(button,input,select){font:inherit;font-size:.8em}
.try :is(input[type=text],select){padding:.35em .7em;border-radius:.6em}
.try :is(input[type=checkbox],input[type=radio]){width:1.1em;height:1.1em}
</style>
<div class="try" data-surface="glass">
  <span>Buttons</span>
  <div><button type="button" class="pill">Save</button> <button type="button" class="pill">Add part</button> <button type="button" class="pill" disabled>Sold out</button></div>
  <span>Pick one</span>
  <div data-pick><button type="button" class="pill" aria-current="true">Day</button><button type="button" class="pill">Week</button><button type="button" class="pill">Month</button></div>
  <span>Fields</span>
  <div><input type="text" placeholder="Search parts" aria-label="Search parts"> <select aria-label="Vehicle"><option>GX470</option><option>4Runner</option><option>Land Cruiser</option></select></div>
  <span>Checks</span>
  <div><label><input type="checkbox" checked> In stock</label> <label><input type="radio" name="ship" checked> Pickup</label> <label><input type="radio" name="ship"> Ship</label></div>
</div>

<script type="module">
for (const group of document.querySelectorAll('[data-pick]')) {
  group.addEventListener('click', (e) => {
    const pill = e.target.closest('button');
    if (!pill) return;
    group.querySelector('[aria-current]')?.removeAttribute('aria-current');
    pill.setAttribute('aria-current', 'true');
  });
}
</script>

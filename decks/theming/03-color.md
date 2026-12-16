---
tile: 0-2
title: Color
---

<style>
  .sw { display: flex; gap: 0.75rem; flex-wrap: wrap; }
  .sw > span { padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1px solid var(--tb-border-color); background: var(--tb-background-color); color: var(--tb-font-color); }
  .sw > .hov { background: var(--tb-hover-background); border-color: var(--tb-hover-border-color); }
  .sw > .ring { outline: 2px solid var(--tb-outline-color); outline-offset: 2px; }
</style>

# Color

Each color is one `light-dark()` value.

```css
:root {
  --tb-font-color: light-dark(#1b1f24, #e8eaed);
  --tb-background-color: light-dark(#fafafa, #111418);
}
```

`data-theme` sets the scheme. Each element paints from the tokens, so light and dark come free. The default follows the OS.

<div class="sw"><span>Background and font</span><span class="hov">Hover</span><span class="ring">Focus ring</span></div>

---
tile: 0-6
title: The switcher
---

<style>
  .box { display: grid; gap: 0.75rem; padding: 1rem; border-radius: 1rem; border: 1px solid var(--tb-border-color); }
</style>

# The switcher

```html
<tb-theme for="box"></tb-theme>
```

One element gives the viewer Auto, Light and Dark. It saves the choice in `localStorage`. Setting a theme at runtime means setting an attribute.

A short inline script keeps the page from flashing.

<div class="box" id="box" data-theme="auto"><tb-theme for="box" value="auto"></tb-theme><span>This box has its own switcher.</span></div>

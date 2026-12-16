---
tile: 0-8
title: All together
---

<style>
  .live { display: grid; grid-template-columns: 1.3fr 1fr; gap: 1.5rem; align-items: center; }
  .live-band { padding: 1.5rem; border-radius: 1rem; background-image: radial-gradient(circle at 25% 40%, #2f6fde 0 2.5rem, transparent calc(2.5rem + 1px)), radial-gradient(circle at 75% 60%, #c9a4ff 0 3rem, transparent calc(3rem + 1px)); }
  .live-band [data-surface] { padding: 1rem; border-radius: 0.75rem; }
  .live pre { margin: 0; }
</style>

# All together

Flip the theme in the menu and watch the band.

<div class="live">
<section class="live-band" data-theme="inverse"><div data-surface="glass"><strong>Glass card</strong><br />Inside an inverse band.<br /><button type="button">Button</button></div></section>

```html
<section data-theme="inverse">
  <div data-surface="glass">
    Glass card
  </div>
</section>
```

</div>

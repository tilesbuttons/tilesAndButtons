---
tile: 0-4
title: Surfaces
---

<style>
  .back { display: flex; gap: 1rem; align-items: center; padding: 1.25rem; border-radius: 1rem; background-image: radial-gradient(circle at 20% 50%, #2f6fde 0 2.2rem, transparent calc(2.2rem + 1px)), radial-gradient(circle at 70% 40%, #c9a4ff 0 2.6rem, transparent calc(2.6rem + 1px)); }
  .back [data-surface] { padding: 0.75rem 1rem; border-radius: 0.75rem; }
</style>

# Surfaces

Glass, gloss and glow are attributes too.

```html
<div data-surface="glass">Frosted.</div>
```

Glass takes the theme background at 60% with a 12px blur. It follows light, dark and inverse. Buttons in a themed element get the gloss by themselves. Focus gets a glow.

<div class="back"><div data-surface="glass">Glass card</div><button type="button">Glossy button</button></div>

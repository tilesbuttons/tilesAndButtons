---
tile: 0-4
title: How it works
---

# How it works

```html
<article data-space-model="relative" data-space="large">
  Text, padding, gaps, borders scale together.
  <aside data-space-model="relative" data-space="smaller">
    One step smaller than the article.
  </aside>
</article>
```

- `data-space` sets the font size; `data-space-model="relative"` applies the tokens.

- **Levels** and **steps** set the size; **tokens** in `em` follow it.

---
tile: 1-3
title: How inverse works
---

# How inverse works

```css
@property --tb-scheme {
  syntax: 'light | dark'; inherits: true; initial-value: light;
}
@container style(--tb-scheme: dark) {
  [data-theme='inverse'] { color-scheme: light; --tb-scheme: light; }
}
```

Every themed element stores its resolved scheme in `--tb-scheme`. A container style query lets the section read its parent's value. The nearest parent always wins.

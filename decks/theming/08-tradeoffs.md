---
tile: 0-7
title: Tradeoffs
---

# Tradeoffs

Browser support. `light-dark()` and container style queries need recent browsers. Older ones show light. A browser with `light-dark()` but no style queries still themes with `data-theme`, but an inverse section doesn't flip.

Fewer knobs. The token set is small and fixed. There is no theme API per component.

Attributes over JavaScript. The theme lives in markup. There is no theme object to call.

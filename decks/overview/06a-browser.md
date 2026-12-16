---
tile: 1-5
title: The browser does the work
---

# The browser does the work

Colors are CSS variables with `light-dark()`. One attribute flips a whole subtree. The `theming` [deck](../theming/index.html) shows it step by step.

Menus and dialogs are plain HTML. The browser's popover, dialog and anchor positioning do the work. Slide changes come from `tilesDeck` with view transitions.

Anchor positioning and view transitions are new. In older browsers the menu opens unanchored and slides change without animation.

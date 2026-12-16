# Pill nav of links

For links to other pages, like the next and previous slide.

```html
<nav class="pill-nav tiles-nav" data-surface="glass" aria-label="Slide navigation">
  <a class="tile-link" data-dir="left" href="./2.html">...</a>
  <a class="tile-link" data-dir="right" href="./4.html">...</a>
</nav>
```

The items are `a` elements styled by the theme's `.pill-nav`. They are not `tb-button`. A link must work without JavaScript, open in a new tab on middle click, and keep its URL. A button cannot do that.

Made of the theme classes `.pill-nav` and `data-surface="glass"` on plain links.

Used in the [tilesDeck slide nav](../../tilesDeck/src/build.js).

Extract when `tb-button` gets a link mode (an `href` attribute that renders an `a`). It has none today. Until then links stay plain.

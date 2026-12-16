# Pill filter row

For a row of links that filter a list by page, like projects and tags above a post list. One pill is the current one.

```html
<ul class="filter-row" aria-label="Filter by project or tag">
  <li><a class="pill" aria-current="page" href="./index.html">All</a></li>
  <li><a class="pill" href="./projects/alpha.html"><svg class="mini-logo" aria-hidden="true">...</svg>Alpha</a></li>
  <li><a class="pill" href="./tags/tools.html">tools</a></li>
</ul>
```

```css
.filter-row { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0 0 1rem; padding: 0; list-style: none; font-size: 0.8rem; line-height: 1.15; }
.filter-row .mini-logo { height: 1.2em; width: auto; flex: none; }
```

The items are plain `a` elements with the theme `.pill`, so each one is a real link that works without JavaScript and keeps its URL. The current one carries `aria-current="page"`, and the theme gives it the selected look, so the page adds no state style. The pill is made small by the text size and line height of the row, so sizes stay in `rem` and `em` and the pill is about 28 px tall. Its hit area stays above 24 px and the `gap` keeps the pills apart. The row wraps on a narrow screen. The optional logo is an icon that is hidden from screen readers, so the name stays the text. The row sets no CSS variables.

Used in the [site](../../site/src/site.js) (`renderTagRow`, class `tag-filter`) above the feed on the home, project and tag pages.

Extract when a second app needs a filter row. A `tb-filter-row` would own the list markup, the small size and the selected link.

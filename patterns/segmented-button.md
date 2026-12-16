# Segmented button

For a short pick of one value, like a size.

```html
<div class="pick" role="group" aria-label="Card size">
  <tb-button aria-pressed="true">smaller</tb-button>
  <tb-button aria-pressed="false">same</tb-button>
  <tb-button aria-pressed="false">larger</tb-button>
</div>
```

```css
.pick { display: flex; }
.pick tb-button::part(button) { width: 100%; justify-content: center; border-radius: 0; }
.pick tb-button + tb-button { margin-inline-start: -1px; }
.pick tb-button:first-child::part(button) { border-start-start-radius: 999px; border-end-start-radius: 999px; }
.pick tb-button:last-child::part(button) { border-start-end-radius: 999px; border-end-end-radius: 999px; }
.pick tb-button[aria-pressed="true"] { position: relative; z-index: 1; }
```

The pressed button is marked in the page, and the page script moves `aria-pressed` on click. `tb-button` draws the theme's selected look for `aria-pressed="true"` itself, so the pattern adds no pressed colors. The `-1px` margin makes neighbors share one border. The pressed one is lifted so its whole outline shows.

Made of `tb-button`, `::part(button)` and `aria-pressed`.

Used in the [space deck demo](../decks/space/03-demo.md.tpl).

Extract when a second picker needs it. A `tb-segmented` would own the `aria-pressed` handling and the arrow keys.

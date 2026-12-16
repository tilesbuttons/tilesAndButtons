# Product card on tb-card slots

For a tile with a picture, a name, a price and an action.

```html
<tb-card class="card" data-surface="glass">
  <div class="media" slot="left">...</div>
  <span class="status" slot="right">$199</span>
  <div class="info"><div class="name">Wireless headphones</div></div>
  <hr class="rule2">
  <span class="status" slot="bottom-left" data-tone="success">In stock</span>
  <tb-button slot="bottom-right" data-tone="accent">Add</tb-button>
</tb-card>
```

```css
.card::part(root) { display: grid; grid-template-columns: auto 1fr auto; grid-template-areas: "left center right" "rule2 rule2 rule2" "bottom-left bottom-left bottom-right"; align-items: center; gap: calc(var(--tb-gap) * 2); padding: 0; }
.card > [slot="left"] { grid-area: left; }
.card > :not([slot]) { grid-area: center; }
.card > hr { margin: 0 calc(-1 * var(--tb-padding)); border: 0; border-top: var(--tb-border-width) solid var(--tb-border-color); }
.card > hr.rule2 { grid-area: rule2; }
.card > .media { width: 3.5em; }
```

The card's own padding is the only inset. The `hr` runs out to the card edges with a negative margin. The media is sized in em, so it follows the space step.

Made of `tb-card` slots, `::part(root)` as a grid, a plain `hr`, the theme's `.status` pill and a `tb-button`.

Used in the [space deck demo](../decks/space/03-demo.md.tpl).

Extract when a second page needs the same card. The grid areas and the divider would move into a `ProductCard` that fills the slots from properties.

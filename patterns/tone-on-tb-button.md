# Tone on tb-button

For a primary action, filled with a tone color.

```html
<tb-button data-tone="accent">Add</tb-button>
```

```css
tb-button[data-tone="accent"]::part(button) { color: var(--tb-on-tone); background-color: var(--tb-tone); border-color: var(--tb-tone); }
tb-button[data-tone="accent"]::part(button):is(:hover, :active, :focus-visible) { color: var(--tb-on-tone); border-color: var(--tb-tone); box-shadow: none; background-image: linear-gradient(color-mix(in srgb, var(--tb-on-tone) 16%, transparent), color-mix(in srgb, var(--tb-on-tone) 16%, transparent)); }
tb-button[data-tone="accent"]::part(button):focus-visible { outline: 2px solid var(--tb-tone); outline-offset: 2px; }
```

The theme sets tones on light DOM pills. The shadow button needs the same rules through `::part(button)`. Hover and press show a light overlay on the fill, with no halo ring. Keyboard focus keeps an outline.

Made of `tb-button`, `::part(button)` and the theme's `--tb-tone` and `--tb-on-tone`.

Used in the [space deck demo](../decks/space/03-demo.md.tpl).

Extract when `tb-button` reads `data-tone` itself. That is a change to `tb-button`, so it needs its own ticket.

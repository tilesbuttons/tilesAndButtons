# Text centered on a pill

For a name and a caption that must sit centered next to a pill.

```css
.card .info > * { text-box: trim-both cap alphabetic; }
```

The text box is cut to cap height and baseline. Without it the line-height adds air above and below, and the text sits low.

Set it on block items. A flex container with `text-box` does not trim its items.

Made of the `text-box` property.

Used in the [space deck demo](../decks/space/03-demo.md.tpl).

Extract never. If many components need it, the theme can set it once.

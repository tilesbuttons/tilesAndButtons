# Page-level space override

For a page that wants more or less room in its cards than the default.

```css
.card { --tb-padding: 1.4em; --tb-gap: 0.6em; }
```

One rule sets the space tokens. They are in em, so the room scales with the text and with A+.

Made of the `--tb-padding` and `--tb-gap` tokens.

Used in the [space deck density slide](../decks/space/04-density.md.tpl).

Extract never. It is one line. A new token step belongs in the space model.

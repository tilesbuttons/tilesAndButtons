# @tilesbuttons/theme

## 0.2.0

### Minor Changes

- b3ba1a7: `<tb-theme compact>` shows one icon button per theme.
- 0fb17bc: Theme blocks for cards: a primary pill (`data-tone="accent"`), a status pill (`.status` with `data-tone`) and a media slot (`.media`).

### Patch Changes

- aa17d1b: Importing `theme.js` no longer needs a DOM, so it is safe in Node and SSR; the element is defined only where `customElements` exists.
- 2c91a10: Native form controls take the theme. Fields use the page font and a muted placeholder, checkboxes and radios show a pointer, and a textarea resizes vertically only. Every rule is at zero specificity, so one class overrides it.
- 9e149cb: Icons inside buttons, pills and `<tb-button>` glow with the control on press, focus and open (a faint halo in dark, none in light) and recolor on hover; the text never glows.
- 7dc1d90: Link hover applies only on devices that hover (`@media (hover: hover)`), and link hover and press sit at zero specificity, so a tap no longer leaves a link underlined and one class can override them.
- 6cb768b: <tb-theme> shows the selected option with an accent tint and a 1px accent ring, clear in light and dark.
- 7fe09f2: Clear states for every control: 3:1 control borders, a 2px focus ring, visible hover and pressed tints, accent selected state, muted disabled. Links, fields, checkboxes and radios are styled too. Buttons and pills glow on hover (soft), press (stronger) and focus (full): a glow in dark, a halo ring in light, from the `--tb-focus-shadow`, `--tb-hover-shadow` and `--tb-active-shadow` tokens. Press shows at once and fades out over 300ms; reduced motion turns it off. Dark glow is a crisp ring plus a soft and a faint wide layer. Hover looks apply only where the device hovers, so touch taps don't stick. The native Android tap box is off. An open trigger (`aria-expanded="true"`) looks pressed. `<tb-button>` matches.

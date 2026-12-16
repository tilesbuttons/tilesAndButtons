# @tilesbuttons/components

## 0.2.0

### Minor Changes

- 00681fe: withHandleEvent handler names are camelCase: onClick, onKeyDown, onPointerDown (was onclick, onkeydown). The built-in `el.onclick = fn` is no longer shadowed by a mixin method and keeps working. Rename your `on<type>` methods. Pre-1.0 breaking change, so minor.
- 52369a8: `tb-menu-button` (`menuButton.js`): a button that opens a menu. Trigger and popover share one shadow root, and a Declarative Shadow DOM form works without JS. Adds the pattern library (PATTERNS.md).
- bb2687b: BaseElement updates the shadow tree in place instead of replacing it. Nodes that keep their position and tag stay, so focus, input state and listeners survive an update.
- 8ff66e0: `tb-card` and `tb-button` render only the slots that have a child: a plain card goes from 10 to 2 shadow nodes, a plain button from 3 to 2. New `syncList(parent, items, {key, create, update})` keeps a list in step with an array by key, so removing 1 of 1,000 items is 1 DOM record.

### Patch Changes

- 0127963: npm test runs the test suites.
- 9e149cb: Icons inside buttons, pills and `<tb-button>` glow with the control on press, focus and open (a faint halo in dark, none in light) and recolor on hover; the text never glows.
- c593020: swipe: a short fast flick counts as well as a long swipe, the axis locks after a few pixels, the vertical distance follows the viewport height, and the time limit is 1000 ms.
- 7fe09f2: Clear states for every control: 3:1 control borders, a 2px focus ring, visible hover and pressed tints, accent selected state, muted disabled. Links, fields, checkboxes and radios are styled too. Buttons and pills glow on hover (soft), press (stronger) and focus (full): a glow in dark, a halo ring in light, from the `--tb-focus-shadow`, `--tb-hover-shadow` and `--tb-active-shadow` tokens. Press shows at once and fades out over 300ms; reduced motion turns it off. Dark glow is a crisp ring plus a soft and a faint wide layer. Hover looks apply only where the device hovers, so touch taps don't stick. The native Android tap box is off. An open trigger (`aria-expanded="true"`) looks pressed. `<tb-button>` matches.

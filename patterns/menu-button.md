# Menu button

For a button that opens a list of links or controls.

```html
<tb-menu-button>
  <span slot="label">Menu</span>
  <a href="/one">One</a>
  <a href="/two">Two</a>
</tb-menu-button>
```

[`MenuButtonElement`](../components/menuButton.js) extends `ButtonElement`. Its `render()` puts the trigger and the menu in one shadow root.

```js
h('button', {part: 'button', popovertarget: 'menu', ...}, h('slot', {name: 'label'})),
h('div', {popover: true, id: 'menu', part: 'menu'}, h('slot'))
```

Because both are in the same root, `popovertarget="menu"` finds the menu. The menu content stays in the light DOM and goes through the slot, so links stay real links and a `<tb-theme>` can sit inside.

The browser opens the menu, closes it on Escape and on a click outside, and moves focus back. The host's `aria-expanded` follows the popover `toggle` event. `tb-button` already styles `:host([aria-expanded='true'])`, so the open state looks pressed.

For a static page, the same shadow tree ships as Declarative Shadow DOM. The menu opens before any script runs, and the element takes the tree over when it is defined.

```html
<tb-menu-button>
  <template shadowrootmode="open">
    <button part="button" type="button" popovertarget="menu"><slot name="label"></slot></button>
    <div popover id="menu" part="menu"><slot></slot></div>
  </template>
  <span slot="label">Menu</span>
  <a href="/one">One</a>
</tb-menu-button>
```

Style the menu from the page with `::part(menu)`. It is placed under the trigger with CSS anchor positioning.

Made of `ButtonElement`, the native popover, `popovertarget` and Declarative Shadow DOM. The size is about 1 KB gzipped on top of `ButtonElement`.

Try it in the [example page](../components/dev/menu-button.html). Tests are in [menu_button_test.js](../components/test/menu_button_test.js).

Used in no project yet. The tilesDeck top bar menu is a plain popover and can move to this in a follow-up.

Extract further when a second menu needs items as data. Today the items are plain children.

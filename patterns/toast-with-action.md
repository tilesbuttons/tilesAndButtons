# Toast with one action

For a short note that also offers one follow-up, like "Restored your last build" with a New build button.

```html
<div class="toast info" role="status" data-surface="glass">
  <span class="tx">Restored your last build</span>
  <button type="button" class="tact">New build</button>
  <button type="button" aria-label="Close">&times;</button>
</div>
```

```css
.toast { display: flex; align-items: center; gap: var(--xr-gap-md, 0.5rem); width: max-content; max-width: min(100%, 30rem); padding: var(--xr-pad-toast, 0.3rem 0.4rem 0.3rem 1rem); }
.toast .tx { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.toast button { flex: none; min-height: var(--xr-h, 2.25rem); min-width: var(--xr-h, 2.25rem); padding: 0; }
.toast .tact { width: auto; padding: var(--xr-pad-tact, 0 0.8rem); font-size: inherit; }
```

The text takes the free width, the action sits next to the close button, both are plain buttons. Their height comes from the `--xr-h` token, so the page sets the tap size once for its context, and the action's side padding comes from `--xr-pad-tact`. The action button stops the tap from reaching the toast, because a tap on the toast itself dismisses it. The action runs, then the toast goes. An info toast hides on its own after a few seconds, so the action stays optional: ignoring it is the same as keeping the current state.

Used in [buildXR](../../buildXR/app/index.html) (`.tact`, drawn in `renderToasts` in `xr/app.js`). Made of the native button and the glass surface.

Extract when a second app shows a toast with an action. A `tb-toast` would own the stacking, the auto-hide, the swipe to dismiss and the stopped tap on the action.

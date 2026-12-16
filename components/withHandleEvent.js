// The element is its own listener (`addEventListener(type, this)`): one handleEvent(event)
// calls the camelCase method for the type (click -> onClick, pointerdown -> onPointerDown).
// Native `el.onclick = fn` is a different, lowercase property and keeps working beside it.
// No bound functions to keep or remove.
// See README "Gestures".
//
//   class X extends withHandleEvent(HTMLElement) {
//     static events = ['click', {type: 'keydown', target: 'document'}];
//     onClick(event) {}
//     onKeyDown(event) {}
//   }
//
// Entries are a type or {type, target, passive, capture}. Passive is the default, so a
// handler cannot preventDefault(); pass `passive: false` when it must. `target` is
// 'document', 'window', a function returning the target, or omitted (the element).
// Each class adds its own `static events`; the lists of the whole class chain are used.

// Event types are single lowercase words, so a compound type needs its word breaks spelled out.
// Anything not listed gets its first letter capitalized; `my-event` becomes onMyEvent.
const COMPOUND = Object.fromEntries(
  [
    'pointerDown pointerUp pointerMove pointerCancel pointerEnter pointerLeave pointerOver pointerOut',
    'mouseDown mouseUp mouseMove mouseEnter mouseLeave mouseOver mouseOut',
    'touchStart touchEnd touchMove touchCancel',
    'keyDown keyUp keyPress',
    'dragStart dragEnd dragEnter dragLeave dragOver',
    'focusIn focusOut',
    'dblClick contextMenu hashChange popState visibilityChange beforeUnload',
    'animationStart animationEnd transitionEnd',
  ]
    .join(' ')
    .split(' ')
    .map((name) => [name.toLowerCase(), name]),
);

export const handlerName = (type) => {
  const name = COMPOUND[type] ?? type.replace(/(?:^|[-_:])(.)/g, (_, c) => c.toUpperCase());
  return `on${name[0].toUpperCase()}${name.slice(1)}`;
};

const targetOf = (el, target) =>
  target === 'document' ? document : target === 'window' ? window : typeof target === 'function' ? target(el) : el;

export function withHandleEvent(Base) {
  return class HandleEvent extends Base {
    #added = [];

    handleEvent(event) {
      this[handlerName(event.type)]?.(event);
    }

    connectedCallback() {
      super.connectedCallback?.();
      if (this.#added.length) return;
      for (let C = this.constructor; C && C !== HTMLElement; C = Object.getPrototypeOf(C)) {
        if (!Object.hasOwn(C, 'events')) continue;
        for (const entry of C.events) {
          const {type, target, passive = true, capture = false} = typeof entry === 'string' ? {type: entry} : entry;
          const t = targetOf(this, target);
          t.addEventListener(type, this, {passive, capture});
          this.#added.push([t, type, capture]);
        }
      }
    }

    disconnectedCallback() {
      super.disconnectedCallback?.();
      for (const [t, type, capture] of this.#added) t.removeEventListener(type, this, {capture});
      this.#added = [];
    }
  };
}

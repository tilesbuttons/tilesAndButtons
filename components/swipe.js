// Swipe detection, no dependencies and no element needed. See README "Gestures".
//
// pointerdown, pointermove, pointerup and pointercancel, all passive. pointermove only
// locks the axis: once the pointer is a few pixels away the gesture is horizontal or
// vertical for good. The swipe itself is judged once, on pointerup, by distance or by
// speed (a short fast flick counts). A browser that takes over the gesture (a scroll)
// sends pointercancel, which ends it.

export const SWIPE_DEFAULTS = {
  distance: 50, // px the pointer must travel (the most a vertical swipe needs)
  ratio: 0.05, // vertical: share of the viewport height needed, kept between minDistance and distance
  minDistance: 30, // px, the least a vertical swipe needs
  time: 1000, // ms from down to up, at most
  velocity: 0.4, // px/ms: a faster gesture counts as a flick
  flick: 20, // px a flick must still travel
  lock: 8, // px after which the axis is locked
  dominance: 1.5, // the main axis must be this many times the other
  mouse: false, // mouse pointers are ignored unless true
  filter: null, // (pointerdown event) => false to ignore a gesture that starts there
};

export const SWIPE_EVENTS = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'];

export class SwipeTracker {
  #start = null;

  /** `emit({direction, dx, dy})` is called once per recognized swipe. */
  constructor(emit, options) {
    this.emit = emit;
    this.options = {...SWIPE_DEFAULTS, ...options};
  }

  down(e) {
    const o = this.options;
    this.#start = null; // any new pointer, even an ignored one, ends a gesture in progress
    if (!e.isPrimary || (e.pointerType === 'mouse' && (!o.mouse || e.button !== 0))) return;
    if (o.filter && !o.filter(e)) return;
    this.#start = {id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, axis: null};
  }

  move(e) {
    const s = this.#start;
    if (!s || s.axis || e.pointerId !== s.id) return;
    const [ax, ay] = [Math.abs(e.clientX - s.x), Math.abs(e.clientY - s.y)];
    if (Math.max(ax, ay) >= this.options.lock) s.axis = ax >= ay ? 'x' : 'y';
  }

  /** px a vertical swipe needs: a share of the viewport height, between minDistance and distance. */
  #verticalDistance() {
    const {distance, ratio, minDistance} = this.options;
    const h = globalThis.innerHeight;
    return h ? Math.min(distance, Math.max(minDistance, h * ratio)) : distance;
  }

  up(e) {
    const s = this.#start;
    this.#start = null;
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const [ax, ay] = [Math.abs(dx), Math.abs(dy)];
    const {distance, time, velocity, flick, dominance} = this.options;
    const dt = Math.max(e.timeStamp - s.t, 1);
    if (dt > time) return;
    const horizontal = ax >= ay * dominance && s.axis !== 'y';
    const vertical = ay >= ax * dominance && s.axis !== 'x';
    if (!horizontal && !vertical) return;
    const moved = horizontal ? ax : ay;
    const far = moved >= (horizontal ? distance : this.#verticalDistance());
    if (!far && !(moved >= flick && moved / dt >= velocity)) return;
    if (horizontal) this.emit({direction: dx < 0 ? 'left' : 'right', dx, dy});
    else this.emit({direction: dy < 0 ? 'up' : 'down', dx, dy});
  }

  cancel() {
    this.#start = null;
  }

  /** Makes the tracker usable as a listener: addEventListener(type, tracker). */
  handleEvent(e) {
    if (e.type === 'pointerdown') this.down(e);
    else if (e.type === 'pointermove') this.move(e);
    else if (e.type === 'pointerup') this.up(e);
    else this.cancel();
  }
}

/**
 * One passive listener set on any target (typically `document`).
 * `callback({direction, dx, dy})`. Returns a function that stops listening.
 */
export function swipe(target, callback, options) {
  const tracker = new SwipeTracker(callback, options);
  for (const type of SWIPE_EVENTS) target.addEventListener(type, tracker, {passive: true});
  return () => {
    for (const type of SWIPE_EVENTS) target.removeEventListener(type, tracker);
  };
}

import {expect} from '@esm-bundle/chai';
import {swipe} from '../swipe.js';
import {drag, pointer, sleep} from './gesture_helpers.js';

describe('swipe(): direction detection', () => {
  let box;
  let seen;
  let stop;
  beforeEach(() => {
    box = document.createElement('div');
    document.body.append(box);
    seen = [];
    stop = swipe(box, (d) => seen.push(d));
  });
  afterEach(() => {
    stop();
    box.remove();
  });

  const cases = {
    left: [[200, 100], [100, 100]],
    right: [[100, 100], [200, 100]],
    up: [[100, 200], [100, 100]],
    down: [[100, 100], [100, 200]],
  };
  for (const [direction, [from, to]] of Object.entries(cases)) {
    it(`reports ${direction}`, async () => {
      await drag(box, from, to);
      expect(seen).to.have.length(1);
      expect(seen[0].direction).to.equal(direction);
      expect(seen[0].dx).to.equal(to[0] - from[0]);
      expect(seen[0].dy).to.equal(to[1] - from[1]);
    });
  }

  it('ignores a move below the distance threshold', async () => {
    await drag(box, [100, 100], [115, 100]);
    expect(seen).to.have.length(0);
  });

  it('ignores a diagonal with no dominant direction', async () => {
    await drag(box, [100, 100], [180, 170]);
    expect(seen).to.have.length(0);
  });

  it('ignores a gesture that took too long', async () => {
    stop();
    stop = swipe(box, (d) => seen.push(d), {time: 30});
    await drag(box, [100, 100], [200, 100], {wait: 80});
    expect(seen).to.have.length(0);
  });

  it('ignores a pointercancel (the browser took over, e.g. a scroll)', async () => {
    pointer(box, 'pointerdown', 100, 100);
    pointer(box, 'pointercancel', 100, 200);
    pointer(box, 'pointerup', 100, 200);
    expect(seen).to.have.length(0);
  });

  it('ignores a second pointer, and ends the gesture in progress', async () => {
    pointer(box, 'pointerdown', 100, 100);
    pointer(box, 'pointerdown', 150, 100, {pointerId: 2, isPrimary: false});
    pointer(box, 'pointerup', 200, 100);
    expect(seen).to.have.length(0);
    await drag(box, [100, 100], [200, 100], {pointerId: 2, isPrimary: false});
    expect(seen).to.have.length(0);
  });

  it('ignores the mouse unless enabled', async () => {
    await drag(box, [100, 100], [200, 100], {pointerType: 'mouse', button: 0});
    expect(seen).to.have.length(0);
    stop();
    stop = swipe(box, (d) => seen.push(d), {mouse: true});
    await drag(box, [100, 100], [200, 100], {pointerType: 'mouse', button: 0});
    expect(seen.map((d) => d.direction)).to.deep.equal(['right']);
  });

  it('honors custom distance and the filter', async () => {
    stop();
    stop = swipe(box, (d) => seen.push(d), {distance: 10, filter: (e) => e.clientY < 150});
    await drag(box, [100, 100], [120, 100]);
    expect(seen).to.have.length(1);
    await drag(box, [100, 200], [120, 200]);
    expect(seen).to.have.length(1);
  });

  it('works on document, with one set of passive listeners, and stops on request', async () => {
    const added = [];
    const orig = document.addEventListener;
    document.addEventListener = function (type, listener, options) {
      added.push({type, options});
      return orig.call(this, type, listener, options);
    };
    let off;
    const got = [];
    try {
      off = swipe(document, (d) => got.push(d));
    } finally {
      delete document.addEventListener;
    }
    expect(added.map((a) => a.type)).to.deep.equal(['pointerdown', 'pointermove', 'pointerup', 'pointercancel']);
    expect(added.every((a) => a.options.passive === true)).to.equal(true);
    await drag(box, [100, 100], [200, 100]);
    expect(got).to.have.length(1);
    off();
    await drag(box, [100, 100], [200, 100]);
    expect(got).to.have.length(1);
  });
});

describe('swipe(): distance or velocity, axis lock', () => {
  let box;
  let seen;
  let stop;
  beforeEach(() => {
    box = document.createElement('div');
    document.body.append(box);
    seen = [];
    stop = swipe(box, (d) => seen.push(d));
  });
  afterEach(() => {
    stop();
    box.remove();
  });

  it('accepts a slow long swipe', async () => {
    pointer(box, 'pointerdown', 100, 400);
    await sleep(300);
    pointer(box, 'pointermove', 100, 350);
    await sleep(300);
    pointer(box, 'pointerup', 100, 300);
    expect(seen.map((d) => d.direction)).to.deep.equal(['up']);
  });

  it('accepts a short fast flick, but not a short slow drag', async () => {
    await drag(box, [100, 300], [100, 272]); // 28 px in about 0 ms
    expect(seen.map((d) => d.direction)).to.deep.equal(['up']);
    await drag(box, [100, 300], [100, 280], {wait: 200}); // 20 px in 200 ms
    expect(seen).to.have.length(1);
  });

  it('a flick must still travel the flick distance', async () => {
    await drag(box, [100, 300], [100, 290]);
    expect(seen).to.have.length(0);
  });

  it('the vertical threshold follows the viewport height, within its limits', async () => {
    // innerHeight is whatever the test browser has; the needed distance is between 30 and 50
    const need = Math.min(50, Math.max(30, innerHeight * 0.05));
    await drag(box, [100, 300], [100, 300 - (need + 1)], {wait: 150});
    expect(seen).to.have.length(1);
    await drag(box, [100, 300], [100, 300 - (need - 3)], {wait: 150});
    expect(seen).to.have.length(1);
  });

  it('horizontal keeps its 50 px distance', async () => {
    await drag(box, [100, 100], [65, 100], {wait: 150});
    expect(seen).to.have.length(0);
    await drag(box, [100, 100], [45, 100], {wait: 150});
    expect(seen.map((d) => d.direction)).to.deep.equal(['left']);
  });

  it('ignores a diagonal even when fast', async () => {
    await drag(box, [100, 100], [160, 150]);
    expect(seen).to.have.length(0);
  });

  it('locks the axis after a few pixels: a vertical start that ends sideways is no swipe', async () => {
    pointer(box, 'pointerdown', 100, 100);
    pointer(box, 'pointermove', 100, 112);
    pointer(box, 'pointerup', 190, 118);
    expect(seen).to.have.length(0);
  });
});


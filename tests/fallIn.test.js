import { describe, it, expect } from 'vitest';
import { fallIn, nearestOnTrail, standEasy } from '../src/events/fallIn.js';
import { T } from '../src/data/tileTypes.js';

const at = (x, y) => ({ x: x * 16 + 8, y: y * 16 });
function person(key, x, y) {
  const data = { key };
  return {
    ...at(x, y),
    getData: (k) => data[k],
    setData: (k, v) => Object.assign(data, typeof k === 'object' ? k : { [k]: v }),
  };
}
/** A bare room, three friends standing about in it, and Frodo let go in the middle. */
function room(friends, lastDir = 'left') {
  const map = Array.from({ length: 20 }, () => Array(24).fill(T.FLOOR));
  const s = {
    zone: { map },
    player: person('frodo', 8, 5),
    followers: friends.map(([x, y], i) => person(['sam', 'pippin', 'merry'][i], x, y)),
    lastDir,
    journey: {},
    pace: 1,
    moveCompanion(p, to) {
      p.walked = (p.walked ?? 0) + Math.hypot(to.x - p.x, to.y - p.y);
      const dx = to.x - p.x,
        dy = to.y - p.y;
      if (Math.hypot(dx, dy) > 0.1) {
        const dir =
          Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        if (p.dir && dir !== p.dir) p.turns = (p.turns ?? 0) + 1;
        p.dir = dir;
      }
      p.x = to.x;
      p.y = to.y;
    },
  };
  standEasy(s);
  /** Walk Frodo to a tile at his ordinary pace, as the scene's own update would. */
  s.go = (x, y) => {
    const to = at(x, y);
    for (let n = 0; n < 2000; n++) {
      const dx = to.x - s.player.x,
        dy = to.y - s.player.y,
        far = Math.hypot(dx, dy);
      if (!far) return;
      const k = Math.min(1, 1.2 / far);
      s.player.x += dx * k;
      s.player.y += dy * k;
      s.trail.unshift({ x: s.player.x, y: s.player.y });
      fallIn(s, 1000 / 60);
    }
  };
  return s;
}

describe('the companions fall in behind Frodo', () => {
  it('stand where they were left until he walks off', () => {
    const s = room([
      [9, 6],
      [8, 7],
      [6, 7],
    ]);
    for (let i = 0; i < 60; i++) fallIn(s, 16);
    expect(s.followers.map(({ x, y }) => ({ x, y }))).toEqual([at(9, 6), at(8, 7), at(6, 7)]);
  });
  it('wait for him to come past, and never walk to meet him only to turn round', () => {
    const s = room([
      [9, 6],
      [6, 7],
      [8, 7],
    ]);
    s.go(8, 14);
    expect(s.journey.standing).toBeNull();
    const [, , merry] = s.followers;
    // He stood in the way: all he had to walk is the way down behind Frodo.
    expect(merry.walked).toBeLessThan(merry.y - 7 * 16 + 2);
    for (const p of s.followers) expect(p.walked).toBeLessThan(170);
  });
  it('are all in their own places in the line in the end', () => {
    const s = room([
      [13, 13],
      [15, 13],
      [14, 14],
    ]);
    s.go(20, 5);
    s.go(20, 16);
    expect(s.followers.map((p) => p.getData('held'))).toEqual([false, false, false]);
    expect(s.journey.standing).toBeNull();
  });
  it('turn at corners and not at every step', () => {
    const s = room(
      [
        [7, 6],
        [9, 6],
        [8, 7],
      ],
      'right',
    );
    s.go(22, 5);
    for (const p of s.followers) expect(p.turns ?? 0).toBeLessThanOrEqual(3);
  });
  it('never take more than a brisk step in one frame', () => {
    const s = room([
      [2, 15],
      [5, 15],
      [11, 15],
    ]);
    const move = s.moveCompanion;
    let most = 0;
    s.moveCompanion = (p, to) => {
      most = Math.max(most, Math.hypot(to.x - p.x, to.y - p.y));
      move(p, to);
    };
    s.go(20, 5);
    s.go(20, 12);
    expect(most).toBeLessThanOrEqual(1.2 * 1.7 + 0.01);
  });
});

describe('finding the line', () => {
  const trail = [at(8, 5), at(8, 9), at(12, 9)];
  it('looks along it and not only at its corners', () => {
    expect(nearestOnTrail(trail, at(7, 7), 0)).toEqual({ ...at(8, 7), far: 16, back: 32 });
  });
  it('never offers a place nearer to Frodo than the one asked for', () => {
    expect(nearestOnTrail(trail, at(8, 5), 40).back).toBe(40);
    expect(nearestOnTrail(trail, at(8, 5), 999)).toBeNull();
  });
});

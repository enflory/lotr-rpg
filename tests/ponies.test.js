import { describe, it, expect } from 'vitest';
import { ZONES } from '../src/data/zones/index.js';
import { COLLISION_TILES } from '../src/data/tileTypes.js';
import { poniesAlong } from '../src/events/ponyEvent.js';
import * as M from '../src/data/barrowLandmarks.js';

const open = (key, x, y) => {
  const { map } = ZONES[key];
  return map[y]?.[x] !== undefined && !COLLISION_TILES.includes(map[y][x]);
};
/** Every step of a way from point to point, a twentieth of a leg at a time. */
const steps = (way) =>
  way.slice(1).flatMap(([bx, by], i) => {
    const [ax, ay] = way[i];
    return Array.from({ length: 21 }, (_, n) => [
      ax + ((bx - ax) * n) / 20,
      ay + ((by - ay) * n) / 20,
    ]);
  });
const apart = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);

describe('the ponies on the barrow hill', () => {
  const cue = ZONES.barrowhill.interactions.find((p) => p.dialogue === 'barrow_ponies');
  const marks = [...M.HILL_HERD, M.HILL_LUMPKIN];

  it('come from beyond the top of the screen, wherever Frodo is spoken to', () => {
    // The view is fifteen tiles high with Frodo in the middle of it, and he can
    // be a tile and a quarter up the hill from the cue. A pony is a tile tall
    // above its feet and half a tile below them.
    expect(M.HILL_OVER[0][1] + 0.5).toBeLessThan(cue.y - 1.25 - 7.5);
  });
  it('come down over open ground to a place each, clear of one another', () => {
    for (const mark of marks)
      for (const [x, y] of steps([...M.HILL_OVER, mark]))
        expect(open('barrowhill', Math.round(x), Math.round(y)), `${x},${y}`).toBe(true);
    marks.forEach((a, i) => {
      for (const b of marks.slice(i + 1)) expect(apart(a, b)).toBeGreaterThanOrEqual(2);
      // Above the words on the screen, and not on top of the people talking.
      expect(a[1]).toBeLessThan(cue.y - 2);
    });
  });
  it('fall in going forward: each stands west of, or level with, the one it follows', () => {
    M.HILL_HERD.slice(1).forEach(([x], i) => expect(x).toBeLessThanOrEqual(M.HILL_HERD[i][0]));
  });
  it('leaves Tom a way off the map that goes round everybody', () => {
    const way = steps([[27, 17], ...M.HILL_AWAY]);
    for (const [x, y] of way) {
      if (x < 41) expect(open('barrowhill', Math.round(x), Math.round(y)), `${x},${y}`).toBe(true);
      for (const mark of marks) expect(apart([x, y], mark)).toBeGreaterThan(1.9);
      // The cue is where Frodo stands, and the others are behind him.
      expect(apart([x, y], [cue.x, cue.y])).toBeGreaterThan(0.95);
    }
    expect(M.HILL_AWAY.at(-1)[0] * 16 - 16).toBeGreaterThan(ZONES.barrowhill.map[0].length * 16);
  });
});

describe('the ponies on the Road', () => {
  it('stand aside on open ground, well clear of the way Tom rides home', () => {
    const ride = steps([[M.ROAD_LUMPKIN.x, M.ROAD_LUMPKIN.y], ...M.ROAD_HOME]);
    for (const mark of M.ROAD_HERD) {
      expect(open('eastroad', mark[0], mark[1])).toBe(true);
      for (const at of ride) expect(apart(at, mark)).toBeGreaterThan(2.9);
      for (const friend of [[M.ROAD_TOM.x, M.ROAD_TOM.y + 2], ...M.ROAD_FRIENDS])
        expect(apart(mark, friend)).toBeGreaterThan(2);
    }
  });
});

describe('where the five ponies go', () => {
  const back = { downsSeparated: true, poniesRecovered: true };
  it('are nowhere to be seen on the hill until Tom has whistled', () => {
    expect(poniesAlong('barrowhill', { downsSeparated: true })).toBe(false);
  });
  it('come with the company from the hill to the door of the inn', () => {
    for (const zone of ['barrowhill', 'eastroad', 'breegate', 'bree'])
      expect(poniesAlong(zone, back), zone).toBe(true);
    for (const zone of ['ponycommon', 'barrow', 'breeroad'])
      expect(poniesAlong(zone, back), zone).toBe(false);
  });
  it('are stabled from the moment Butterbur sees to them, whichever way you walk', () => {
    for (const zone of ['barrowhill', 'eastroad', 'breegate', 'bree'])
      expect(poniesAlong(zone, { ...back, ponyWelcomed: true }), zone).toBe(false);
  });
  it('still go with the company through the Forest', () => {
    for (const zone of ['crickhollow', 'hedgetunnel', 'withywindle', 'downs'])
      expect(poniesAlong(zone, {}), zone).toBe(true);
  });
});

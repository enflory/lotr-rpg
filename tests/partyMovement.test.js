import { describe, it, expect } from 'vitest';
import { findWalkablePath, shareOut, trailPosition } from '../src/state/partyMovement.js';
import { T } from '../src/data/tileTypes.js';

describe('party movement', () => {
  it('routes an entrance around solid scenery instead of through it', () => {
    const map = [
      [T.GRASS, T.TREE, T.GRASS],
      [T.GRASS, T.TREE, T.GRASS],
      [T.GRASS, T.GRASS, T.GRASS],
    ];
    const path = findWalkablePath(map, { x: 8, y: 0 }, (x, y) => x === 2 && y === 0);
    expect(path).toEqual([
      { x: 8, y: 0 },
      { x: 8, y: 16 },
      { x: 8, y: 32 },
      { x: 24, y: 32 },
      { x: 40, y: 32 },
      { x: 40, y: 16 },
      { x: 40, y: 0 },
    ]);
  });

  it('returns no route when the target is enclosed', () => {
    expect(findWalkablePath([[T.GRASS, T.TREE, T.GRASS]], { x: 8, y: 0 }, (x) => x === 2)).toEqual(
      [],
    );
  });

  it('keeps both followers spaced along the walked route, including corners', () => {
    // Newest first: Frodo walked right 40px, then down 20px.
    const path = [
      { x: 40, y: 20 },
      { x: 40, y: 0 },
      { x: 0, y: 0 },
    ];
    expect(trailPosition(path, 18)).toEqual({ x: 40, y: 2 });
    expect(trailPosition(path, 36)).toEqual({ x: 24, y: 0 });
  });

  it('handles a short or stationary trail without invalid positions', () => {
    expect(
      trailPosition(
        [
          { x: 8, y: 8 },
          { x: 8, y: 8 },
        ],
        36,
      ),
    ).toEqual({ x: 8, y: 8 });
  });
});

describe('sharing out places', () => {
  const floor = Array.from({ length: 5 }, () => Array(9).fill(T.FLOOR));
  const on = (x, y) => ({ x: x * 16 + 8, y: y * 16 });
  it('gives each the place nearest to them, whatever order the places are listed in', () => {
    const people = [on(1, 2), on(4, 2), on(7, 2)];
    const places = [
      [7, 1],
      [1, 1],
      [4, 1],
    ];
    expect(shareOut(floor, people, places)).toEqual([
      [1, 1],
      [4, 1],
      [7, 1],
    ]);
  });
  it('would sooner move three a little than one of them a long way', () => {
    // First come, first served would leave the last to walk the whole row.
    const people = [on(2, 2), on(3, 2), on(1, 2)];
    const places = [
      [3, 2],
      [4, 2],
      [2, 2],
    ];
    expect(shareOut(floor, people, places)).toEqual([
      [3, 2],
      [4, 2],
      [2, 2],
    ]);
  });
  it('counts the way round and not the way through', () => {
    const walled = floor.map((row) => [...row]);
    for (let y = 0; y < 4; y++) walled[y][4] = T.WALL;
    expect(
      shareOut(
        walled,
        [on(3, 1), on(5, 4)],
        [
          [5, 1],
          [2, 1],
        ],
      ),
    ).toEqual([
      [2, 1],
      [5, 1],
    ]);
  });
});

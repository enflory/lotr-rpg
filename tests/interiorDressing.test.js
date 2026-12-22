// The furniture laid over the rooms: everything solid in a dressed room has to
// be visibly something, and everything drawn has to be solid.
import { describe, it, expect } from 'vitest';
import { propTiles } from '../src/art/interiorDressing.js';
import { ZONES } from '../src/data/zones/index.js';
import { T, COLLISION_TILES } from '../src/data/tileTypes.js';

const ROOMS = ['ponycommon', 'ponyparlour', 'ponyrooms', 'rivendellroom', 'rivendellhall'];

describe('interior dressing', () => {
  it.each(ROOMS)('%s: every piece of furniture stands on a solid tile', (key) => {
    const { map } = ZONES[key];
    for (const [x, y] of propTiles(key))
      expect(COLLISION_TILES, `${key} ${x},${y}`).toContain(map[y][x]);
  });

  it.each(ROOMS)('%s: no bare board is an invisible wall', (key) => {
    const drawn = new Set(propTiles(key).map(String));
    ZONES[key].map.forEach((row, y) =>
      row.forEach((tile, x) => {
        // These tiles draw as plain floor, so a prop has to stand on them.
        if (tile === T.PROP || tile === T.ELF_PROP)
          expect(drawn.has(String([x, y])), `${key}: nothing drawn at ${x},${y}`).toBe(true);
      }),
    );
  });

  it('shows the settles drawn over the rug in the Hall of Fire', () => {
    const { map } = ZONES.rivendellhall;
    const drawn = new Set(propTiles('rivendellhall').map(String));
    for (const [y, row] of map.entries())
      row.forEach((t, x) => t === T.SETTLE && expect(drawn.has(String([x, y]))).toBe(true));
  });
});

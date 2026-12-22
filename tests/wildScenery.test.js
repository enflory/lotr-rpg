// The painted country: pure bakes, so they can be held to a few promises
// without a browser. Above all, what stops the player must look as if it would.
import { describe, expect, it } from 'vitest';
import {
  BIOMES,
  bakeWild,
  bakeWildGround,
  bakeWildStrips,
  isSolid,
  standingRuns,
} from '../src/art/wildScenery.js';
import { STRIP_H } from '../src/art/wildStanding.js';
import {
  LAND_W,
  SKY_H,
  SKY_W,
  farRidge,
  hillRidge,
  paintFarHills,
  paintRoad,
  paintShireHills,
  paintSky,
} from '../src/art/titleScenery.js';
import { paintEriador } from '../src/art/eriadorMap.js';
import { COLLISION_TILES } from '../src/data/tileTypes.js';
import { ZONES } from '../src/data/zones/index.js';

const solid = new Set(COLLISION_TILES);
const zones = Object.keys(BIOMES);

/** A context that remembers where it was asked to paint. */
function recorder() {
  const rects = [];
  const c = {
    fillStyle: '',
    fillRect: (x, y, w, h) => rects.push([x, y, w, h, c.fillStyle]),
  };
  return { c, rects };
}

describe('the wild country', () => {
  it.each(zones)('%s: nothing solid is painted as open ground', (key) => {
    const { map } = ZONES[key];
    const biome = BIOMES[key];
    const open = new Set([
      ...biome.base.tiles,
      ...(biome.lanes ?? []).flatMap((lane) => lane.tiles),
    ]);
    const standing = new Set(Object.keys(biome.standing ?? {}).map(Number));
    const hidden = new Set();
    for (const tile of map.flat())
      if (solid.has(tile) && open.has(tile) && !standing.has(tile)) hidden.add(tile);
    expect([...hidden], `solid tiles drawn as ground in ${key}`).toEqual([]);
  });

  it.each(['midgewater', 'bruinen', 'tomclearing'])(
    '%s: bakes the same every time, in clean pixels and few colours',
    (key) => {
      const { map } = ZONES[key];
      const a = bakeWildGround(map, BIOMES[key]);
      const b = bakeWildGround(map, BIOMES[key]);
      expect(a.width).toBe(map[0].length * 16);
      expect(Buffer.compare(Buffer.from(a.pixels), Buffer.from(b.pixels))).toBe(0);
      const colours = new Set();
      let soft = 0;
      for (let i = 0; i < a.pixels.length; i += 4) {
        const alpha = a.pixels[i + 3];
        if (alpha !== 0 && alpha !== 255) soft++;
        if (alpha) colours.add((a.pixels[i] << 16) | (a.pixels[i + 1] << 8) | a.pixels[i + 2]);
      }
      expect(soft).toBe(0); // no blur anywhere: this is pixel art
      expect(colours.size).toBeLessThan(120);
    },
  );

  it('stands a strip on each row that needs one, and skips those already baked', () => {
    const { map } = ZONES.midgewater;
    const strips = bakeWildStrips(map, BIOMES.midgewater);
    expect(strips.length).toBeGreaterThan(5);
    for (const s of strips) {
      expect(s.height).toBe(STRIP_H);
      expect(s.y0 + STRIP_H).toBe((s.row + 1) * 16); // never below its own row
      expect(s.pixels.some(Boolean)).toBe(true);
    }
    expect(bakeWildStrips(map, BIOMES.midgewater, { needsRow: () => false })).toEqual([]);
  });

  it.each(zones)('%s: draws every pixel that was painted, and little else', (key) => {
    const { map } = ZONES[key];
    for (const s of bakeWildStrips(map, BIOMES[key])) {
      const runs = standingRuns(map[s.row], BIOMES[key]);
      let lost = 0;
      for (let x = 0; x < s.width; x++) {
        if (runs.some(([a, b]) => x >= a && x < b)) continue;
        for (let y = 0; y < s.height; y++) if (s.pixels[(y * s.width + x) * 4 + 3]) lost++;
      }
      expect(lost, `${key} row ${s.row}`).toBe(0);
      for (let i = 1; i < runs.length; i++) expect(runs[i][0]).toBeGreaterThan(runs[i - 1][1]);
    }
  });

  it('knows ground that hides the tiles from ground with a gap in it', () => {
    const { pixels } = bakeWildGround(ZONES.hedgetunnel.map, BIOMES.hedgetunnel);
    pixels.fill(255);
    expect(isSolid(pixels)).toBe(true);
    pixels[7] = 254;
    expect(isSolid(pixels)).toBe(false);
  });

  it('keeps the last few countries painted and lets the rest go', () => {
    const kept = new Map();
    const textures = {
      exists: (key) => kept.has(key),
      getTextureKeys: () => [...kept.keys()],
      remove: (key) => kept.delete(key),
      createCanvas(key) {
        kept.set(key, true);
        const ctx = {
          createImageData: () => ({ data: { set() {} } }),
          putImageData() {},
        };
        return { getContext: () => ctx, refresh() {} };
      },
    };
    const visit = (zoneKey) => bakeWild({ zoneKey, zone: ZONES[zoneKey], textures }, false);
    const painted = (zone) => [...kept.keys()].filter((k) => k.endsWith(`-${zone}`)).length;
    // The small ones, quick to paint. Coming back to the tunnel makes it recent.
    for (const zone of ['hedgetunnel', 'breegate', 'hedgetunnel', 'breeroad']) visit(zone);
    const first = painted('hedgetunnel');
    expect(first).toBeGreaterThan(1);
    visit('crickhollow');
    expect(painted('hedgetunnel')).toBe(first);
    visit('bruinen'); // a fifth: the one longest left behind goes
    expect(painted('breegate')).toBe(0);
    expect(painted('hedgetunnel')).toBe(first);
    expect(painted('bruinen')).toBeGreaterThan(1);
  });

  it('turns to winter in Rivendell', () => {
    const { map } = ZONES.rivendell;
    const autumn = bakeWildGround(map, BIOMES.rivendell);
    const winter = bakeWildGround(map, BIOMES.rivendell, { winter: true });
    expect(Buffer.compare(Buffer.from(autumn.pixels), Buffer.from(winter.pixels))).not.toBe(0);
  });
});

describe('the title screen', () => {
  it('has land that joins its own beginning', () => {
    for (const ridge of [farRidge, hillRidge]) expect(ridge(LAND_W)).toBeCloseTo(ridge(0), 6);
  });

  it.each([
    ['sky', paintSky, SKY_W, SKY_H],
    ['far hills', paintFarHills, LAND_W, 64],
    ['hills', paintShireHills, LAND_W, 128],
    ['road', paintRoad, LAND_W, 128],
  ])('paints the %s across its whole width', (_, paint, width) => {
    const { c, rects } = recorder();
    paint(c);
    const columns = new Set();
    for (const [x, , w] of rects)
      for (let i = Math.max(0, x); i < Math.min(width, x + w); i++) columns.add(i);
    expect(columns.size).toBe(width);
    expect(rects.every((r) => r.slice(0, 4).every(Number.isFinite))).toBe(true);
  });
});

describe('the map in the Red Book', () => {
  it('has more ink on it the further Frodo has walked', () => {
    const inked = (reached) => {
      const { c, rects } = recorder();
      paintEriador(c, reached);
      return rects.length;
    };
    expect(inked(13)).toBeGreaterThan(inked(6));
    expect(inked(6)).toBeGreaterThan(inked(1));
  });
});

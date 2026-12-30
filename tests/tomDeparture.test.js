import { describe, it, expect } from 'vitest';
import { ZONES } from '../src/data/zones/index.js';
import { DIALOGUES, resolveDialogue } from '../src/data/dialogues.js';
import { COLLISION_TILES } from '../src/data/tileTypes.js';
import { ROAD_FRIENDS, ROAD_HOME, ROAD_LUMPKIN, ROAD_TOM } from '../src/data/barrowLandmarks.js';

const { map, interactions } = ZONES.eastroad;
const open = (x, y) => map[y]?.[x] !== undefined && !COLLISION_TILES.includes(map[y][x]);

describe('Tom goes home by the East Road', () => {
  it('rides over open ground all the way, and off the western edge', () => {
    const way = [[ROAD_LUMPKIN.x, ROAD_LUMPKIN.y], ...ROAD_HOME];
    way.slice(1).forEach(([bx, by], i) => {
      const [ax, ay] = way[i];
      expect(bx, 'always westward').toBeLessThan(ax);
      for (let t = 0; t <= 1; t += 0.05) {
        const x = Math.round(ax + (bx - ax) * t);
        if (x >= 0) expect(open(x, Math.round(ay + (by - ay) * t)), `${x}`).toBe(true);
      }
    });
    // Far enough past the edge that the tail of the pony has gone too.
    expect(way.at(-1)[0]).toBeLessThanOrEqual(-2);
  });
  it('gathers the four of them in front of him on open ground', () => {
    const marks = [[ROAD_TOM.x, ROAD_TOM.y + 2], ...ROAD_FRIENDS];
    for (const [x, y] of marks) {
      expect(open(x, y)).toBe(true);
      expect(y).toBeGreaterThan(ROAD_TOM.y);
    }
    expect(new Set(marks.map(String)).size).toBe(4);
  });
  it('offers the farewell only while he is there to be spoken to', () => {
    const cue = interactions.find((p) => p.dialogue === 'road_farewell');
    expect([cue.x, cue.y]).toEqual([ROAD_TOM.x, ROAD_TOM.y + 2]);
    expect(cue.when({ poniesRecovered: true })).toBe(true);
    expect(cue.when({ poniesRecovered: true, chapter3Complete: true })).toBe(false);
  });
  it('says he rides away on the page where he does', () => {
    const { lines } = resolveDialogue('road_farewell', { poniesRecovered: true });
    expect(lines).toHaveLength(3);
    expect(lines[2]).toMatch(/Tom rides away/);
  });
  it('remembers him at the Old Dike, and never has him standing there', () => {
    const { lines, stages } = DIALOGUES.road_dike;
    expect(stages).toBeUndefined(); // the same words before he goes and after
    const text = lines.join(' ').replace(/\n/g, ' ');
    expect(text).toMatch(/Tom told you/);
    expect(text).not.toMatch(/Tom (looks|says|will|is|tells|turns|stands)/);
    for (const page of lines) {
      expect(page.split('\n').length).toBeLessThanOrEqual(3);
      for (const line of page.split('\n')) expect(line.length).toBeLessThanOrEqual(40);
    }
  });
});

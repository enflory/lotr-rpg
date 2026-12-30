import { describe, it, expect } from 'vitest';
import { ZONES } from '../src/data/zones/index.js';
import { resolveDialogue } from '../src/data/dialogues.js';
import { COLLISION_TILES } from '../src/data/tileTypes.js';
import {
  BED_ROW,
  HOUSE_BEDS,
  HOUSE_SCENES,
  HOUSE_TABLE,
  bedside,
  hostsAt,
} from '../src/data/houseMarks.js';
const open = ([x, y]) => !COLLISION_TILES.includes(ZONES.tomhouse.map[y][x]);
const cueFor = (key) => ZONES.tomhouse.interactions.find((p) => p.dialogue === key);
const apart = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);
const active = (f) =>
  ZONES.tomhouse.interactions
    .filter((p) => !p.when || p.when(f))
    .map((p) => p.dialogue)
    // The lilies are there to be looked at, and are no part of the stay's order.
    .filter((key) => key !== 'house_lilies');
describe('Tom’s house guides one continuous stay', () => {
  it('offers exactly one cue through both nights and then removes every completed cue', () => {
    const f = {};
    for (const key of [
      'house_welcome',
      'house_supper',
      'house_bed',
      'house_stories',
      'house_ring',
      'house_bed',
      'house_farewell',
    ]) {
      expect(active(f)).toEqual([key]);
      const d = resolveDialogue(key, f);
      for (const flag of [].concat(d.set ?? [])) f[flag] = true;
    }
    expect(active(f)).toEqual([]);
    expect(f.learnedSong).toBe(true);
  });
  it('recovers an old Ring-complete save at the second night without asking for the Ring again', () => {
    const f = {
      houseWelcomed: true,
      houseSupper: true,
      houseNightOne: true,
      houseStories: true,
      houseRing: true,
    };
    expect(active(f)).toEqual(['house_bed']);
    expect(resolveDialogue('house_stories', f).lines.join(' ')).not.toMatch(
      /something to show|still.*Ring/,
    );
  });
  it('a completed old stay exposes no obsolete supper or Ring cues', () => {
    expect(active({ learnedSong: true })).toEqual([]);
    expect(active({ houseRested: true })).toEqual(['house_farewell']);
  });
});

describe('Every scene in the house is played where it is started', () => {
  it('stands everyone on open floor, and no two of them on one tile', () => {
    for (const [key, scene] of Object.entries(HOUSE_SCENES)) {
      const all = [scene.stands.at, scene.frodo, ...scene.friends];
      for (const mark of all) expect(open(mark), `${key} ${mark}`).toBe(true);
      expect(new Set(all.map(String)).size, key).toBe(5);
    }
    const table = [HOUSE_TABLE.tom, HOUSE_TABLE.goldberry, ...HOUSE_TABLE.hobbits];
    for (const { at } of table) expect(open(at), `table ${at}`).toBe(true);
    for (const bed of HOUSE_BEDS) {
      expect(open(bedside(bed)), `bedside ${bed}`).toBe(true);
      expect(open([bed, BED_ROW]), `bed ${bed}`).toBe(false);
    }
  });
  it('puts the cue on Frodo’s own mark, within arm’s length of whoever is speaking', () => {
    for (const [key, scene] of Object.entries(HOUSE_SCENES)) {
      const cue = cueFor(key);
      expect([cue.x, cue.y], key).toEqual(scene.frodo);
      expect(apart(scene.frodo, scene.stands.at), key).toBeLessThanOrEqual(2);
      for (const friend of scene.friends)
        expect(apart(friend, scene.frodo), key).toBeLessThanOrEqual(3);
    }
  });
  it('offers supper all along the table, and a bed at any of the four', () => {
    for (const key of ['house_supper', 'house_bed'])
      for (const spot of cueFor(key).spots) expect(open(spot), `${key} ${spot}`).toBe(true);
    expect(cueFor('house_bed').spots.map(([x]) => x)).toEqual(HOUSE_BEDS);
    for (const { at } of HOUSE_TABLE.hobbits.filter((p) => p.dir === 'up'))
      expect(Math.min(...cueFor('house_supper').spots.map((p) => apart(p, at)))).toBeLessThan(2);
  });
  it('has the hosts already standing where the next scene wants them', () => {
    const f = {};
    for (const key of ['house_welcome', 'house_supper', 'house_bed', 'house_stories']) {
      const scene = HOUSE_SCENES[key];
      if (scene) expect(apart(hostsAt(f)[scene.host].at, scene.stands.at), key).toBeLessThan(2);
      for (const flag of [].concat(resolveDialogue(key, f).set ?? [])) f[flag] = true;
    }
    // Between the tales and the Ring nobody moves at all.
    expect(hostsAt(f).tom).toEqual(HOUSE_SCENES.house_ring.stands);
    expect(HOUSE_SCENES.house_ring).toBe(HOUSE_SCENES.house_stories);
    f.houseRing = f.houseRested = true;
    expect(hostsAt(f).tom).toEqual(HOUSE_SCENES.house_farewell.stands);
    f.learnedSong = true;
    expect(hostsAt(f).tom).toEqual(HOUSE_SCENES.house_farewell.stands);
  });
});

// The Red Book: every page can be earned, fits its page, and says where to look.
import { describe, it, expect } from 'vitest';
import {
  BOOK_CHAPTERS,
  BOOK_ENTRIES,
  PAGE_COLS,
  PAGE_ROWS,
  PLACES,
  currentChapter,
  layoutPage,
  pagesWritten,
  placesReached,
  pageWritten,
  writePages,
} from '../src/data/redBook.js';
import { DIALOGUES } from '../src/data/dialogues.js';
import { ZONES } from '../src/data/zones/index.js';
import { BREE_BEATS } from '../src/state/breeProgress.js';
import { LONG_ROAD_BEATS } from '../src/state/longRoadProgress.js';
import { RIVENDELL_BEATS } from '../src/state/rivendellProgress.js';

const settable = new Set(['prologueDone', 'escapedRider']);
for (const d of Object.values(DIALOGUES))
  for (const s of d.stages ?? [d]) for (const f of [].concat(s.set ?? [])) settable.add(f);
for (const b of [...BREE_BEATS, ...LONG_ROAD_BEATS, ...RIVENDELL_BEATS]) settable.add(b.flag);

const reachable = new Set(['fox_thought']); // started by foxEvent.js
for (const z of Object.values(ZONES)) {
  for (const p of z.interactions ?? []) reachable.add(p.dialogue);
  for (const n of z.npcs) reachable.add(n.key);
  for (const s of z.signs) reachable.add(s.dialogue);
  for (const p of z.pickups ?? []) if (p.onCollect) reachable.add(p.onCollect);
}

describe('the Red Book', () => {
  it('has unique pages in the order of the tale', () => {
    expect(new Set(BOOK_ENTRIES.map((e) => e.id)).size).toBe(BOOK_ENTRIES.length);
    const chapters = BOOK_ENTRIES.map((e) => e.ch);
    expect(chapters).toEqual([...chapters].sort((a, b) => a - b));
    for (const c of BOOK_CHAPTERS) {
      const n = chapters.filter((x) => x === c.n).length;
      expect(n, c.title).toBeGreaterThanOrEqual(7);
      expect(n, c.title).toBeLessThanOrEqual(15);
    }
  });

  it.each(BOOK_ENTRIES.map((e) => [e.id, e]))('%s fits its page and can be earned', (_id, e) => {
    expect(e.title.length).toBeLessThanOrEqual(22);
    const lines = layoutPage(e.text, true);
    expect(lines.length, `${e.id}: ${lines.length} lines`).toBeLessThanOrEqual(PAGE_ROWS);
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(PAGE_COLS);
    expect(layoutPage(e.clue).length).toBeLessThanOrEqual(6);
    // The pixel font has no accents and no long dashes.
    expect(e.title + e.text + e.clue).toMatch(/^[\x20-\x7e]*$/);
    expect(e.flag || e.from?.length).toBeTruthy();
    if (e.flag) expect(settable.has(e.flag), `${e.flag} is never set`).toBe(true);
    for (const key of e.from ?? []) {
      expect(DIALOGUES[key], `no dialogue ${key}`).toBeTruthy();
      expect(reachable.has(key), `nobody can read ${key}`).toBe(true);
    }
  });

  it('writes a page once, when its conversation closes or its flag is set', () => {
    const collected = {};
    expect(writePages({}, collected)).toEqual([]);
    expect(writePages({}, collected, 'examine_chest').map((e) => e.id)).toEqual(['mathoms']);
    expect(writePages({}, collected, 'examine_chest')).toEqual([]);
    expect(writePages({ metGandalf: true }, collected).map((e) => e.id)).toEqual([
      'ring',
      'gollum',
    ]);
    expect(pagesWritten(collected)).toBe(3);
    expect(pagesWritten(collected, 2)).toBe(0);
    expect(pageWritten(BOOK_ENTRIES[0], { prologueDone: true }, {})).toBe(true);
  });

  it('gives an older save every page its story has already earned', () => {
    // Scenes that write a page by being heard also set a flag; a save from
    // before the book was made has the flag and will never hear the scene again.
    const beats = new Map(
      [...BREE_BEATS, ...LONG_ROAD_BEATS, ...RIVENDELL_BEATS].map((b) => [b.key, b.flag]),
    );
    beats.set('fox_thought', 'foxSeen').set('house_supper', 'houseSupper');
    beats.set('hedge_gate', 'hedgeEntered');
    for (const e of BOOK_ENTRIES)
      for (const key of e.from ?? [])
        if (beats.has(key)) expect(e.flag, `${e.id}, heard in ${key}`).toBeTruthy();
    const flags = Object.fromEntries([...beats.values()].map((f) => [f, true]));
    const collected = {};
    writePages(flags, collected);
    expect(collected['book:fox']).toBe(true);
    expect(collected['book:midges']).toBe(true);
  });

  it('keeps every word when it sets a page round its red initial', () => {
    for (const e of BOOK_ENTRIES)
      expect(e.text[0] + layoutPage(e.text, true).join(' ')).toBe(e.text);
  });

  it('puts every zone on the map exactly once, and inks the road behind you', () => {
    const mapped = PLACES.flatMap((p) => p.zones);
    expect([...mapped].sort()).toEqual(Object.keys(ZONES).sort());
    for (const p of PLACES) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(430);
      expect(layoutPage(p.note).length, p.id).toBeLessThanOrEqual(4);
    }
    expect(placesReached({}, 'shire')).toBe(1);
    // A save from before the map existed: only the present zone is known.
    expect(placesReached({}, 'bree')).toBe(8);
    expect(placesReached({ 'been:weathertop': true }, 'midgewater')).toBe(10);
  });

  it('opens at the part of the tale being told', () => {
    expect(currentChapter({})).toBe(1);
    expect(currentChapter({ chapter2: true })).toBe(2);
    expect(currentChapter({ chapter2: true, chapter3: true })).toBe(3);
    expect(currentChapter({ chapter3Complete: true })).toBe(4);
    expect(currentChapter({ chapter4Complete: true })).toBe(5);
    expect(currentChapter({ chapter5Complete: true })).toBe(6);
  });
});

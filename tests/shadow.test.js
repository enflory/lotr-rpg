// "The Shadow of the Past": the fireside talk at Bag End, its marks and pages,
// and the page limits every line of dialogue in the game has to keep.
import { describe, it, expect } from 'vitest';
import { DIALOGUES } from '../src/data/dialogues.js';
import { SHADOW } from '../src/data/shadowDialogues.js';
import { SHADOW_AT } from '../src/events/shadowEvent.js';
import { ZONES } from '../src/data/zones/index.js';
import { gameState } from '../src/state/GameState.js';
import { COLLISION_TILES } from '../src/data/tileTypes.js';
import { findWalkablePath } from '../src/state/partyMovement.js';

const { map, spawns, npcs, interactions } = ZONES.bagend;
const open = (x, y) => !COLLISION_TILES.includes(map[y][x]);

describe('The Shadow of the Past', () => {
  it('stands everyone on open floor, with a way out of the round door', () => {
    for (const [name, { x, y }] of Object.entries(SHADOW_AT)) expect(open(x, y), name).toBe(true);
    const { x, y } = spawns.hearth;
    expect({ x, y }).toEqual(SHADOW_AT.frodo);
    expect(open(x, y + 1)).toBe(true); // the feet reach into the row below
    for (const from of [SHADOW_AT.gandalf, SHADOW_AT.sam]) {
      const path = findWalkablePath(
        map,
        { x: from.x * 16 + 8, y: from.y * 16 },
        (tx, ty) => tx === SHADOW_AT.door.x && ty === SHADOW_AT.door.y,
      );
      expect(path.length).toBeGreaterThan(0);
    }
  });

  it('is reached from the doorstep: the Shire itself takes them in to the fire', () => {
    const went = [];
    const scene = {
      zoneKey: 'shire',
      zone: ZONES.shire,
      npcs: [],
      player: { x: 0, y: 0 },
      dialogActive: false,
      transitioning: false,
      removeNpc() {},
      goToZone: (...to) => went.push(to.join()),
    };
    const saved = gameState.flags;
    gameState.flags = { prologueDone: true, timeskipShown: true };
    ZONES.shire.onUpdate(scene, 16);
    expect(went).toEqual([]);
    gameState.flags.gandalfInside = true;
    ZONES.shire.onUpdate(scene, 16);
    expect(went).toEqual(['bagend,hearth']);
    gameState.flags = saved;
  });

  it('puts Gandalf by the fire only between the doorstep and his leaving', () => {
    const gandalf = npcs.find((n) => n.key === 'gandalf');
    expect({ x: gandalf.x, y: gandalf.y }).toEqual(SHADOW_AT.gandalf);
    expect(gandalf.when({ prologueDone: true })).toBeFalsy();
    expect(gandalf.when({ prologueDone: true, gandalfInside: true })).toBe(true);
    expect(gandalf.when({ gandalfInside: true, gandalfGone: true })).toBeFalsy();
    const envelope = interactions.find((p) => p.dialogue === 'examine_ringspot');
    expect(envelope.when({})).toBe(true);
    expect(envelope.when({ gandalfInside: true })).toBeFalsy();
    expect(envelope.when({ gandalfInside: true, gandalfGone: true })).toBe(true);
  });

  it('names every page and tells the story in the order of the book', () => {
    const pages = DIALOGUES.shadow_past.stages[0].lines;
    expect(Object.values(SHADOW)).toEqual(pages.map((_, i) => i));
    const order = ['throw', 'letters', 'pity', 'offer', 'tempt', 'ear', 'better', 'farewell'];
    expect(order.map((id) => SHADOW[id])).toEqual(
      [...order.map((id) => SHADOW[id])].sort((a, b) => a - b),
    );
  });
});

describe('every page of dialogue', () => {
  const pagesOf = (d) => (d.lines ? [d.lines] : d.stages.map((s) => s.lines)).flat();
  it('fits the box: three rows of forty', () => {
    const over = [];
    for (const [key, d] of Object.entries(DIALOGUES))
      for (const page of pagesOf(d)) {
        const rows = page.split('\n');
        if (rows.length > 3 || rows.some((r) => r.length > 40)) over.push(`${key}: ${page}`);
      }
    expect(over).toEqual([]);
  });

  it('uses only letters the pixel font can draw', () => {
    const odd = [];
    for (const [key, d] of Object.entries(DIALOGUES))
      for (const page of pagesOf(d))
        if (/[^\n\x20-\x7e‘’“”]/.test(page)) odd.push(`${key}: ${page}`);
    expect(odd).toEqual([]);
  });
});

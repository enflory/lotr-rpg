// Cross-reference integrity for the zone registry: every door, exit,
// sign, NPC, and spawn must point at things that actually exist.

import { describe, it, expect } from 'vitest';
import { ZONES } from '../src/data/zones/index.js';
import { ROAD_Y, FOX_REST, FOX_ROUTE, woodyend } from '../src/data/zones/woodyend.js';
import { LANE_Y, FARM, PIER_X, marish } from '../src/data/zones/marish.js';
import { DIALOGUES, resolveDialogue } from '../src/data/dialogues.js';
import { CHAR_DEFS } from '../src/art/characters.js';
import { T, COLLISION_TILES } from '../src/data/tileTypes.js';
import { partyTreeCover } from '../src/art/shireScenery.js';
import { ITEMS } from '../src/data/items.js';

const zones = Object.values(ZONES);
const validTiles = new Set(Object.values(T));
const solid = new Set(COLLISION_TILES);

// Flags that gameplay can actually set (dialogue effects + the rider event)
const settableFlags = new Set(['escapedRider', 'crossedFerry']);
for (const dlg of Object.values(DIALOGUES)) {
  for (const stage of dlg.stages ?? []) {
    if (stage.set) [].concat(stage.set).forEach((f) => settableFlags.add(f));
  }
}

const inBounds = (zone, x, y) =>
  Number.isInteger(x) &&
  Number.isInteger(y) &&
  y >= 0 &&
  y < zone.map.length &&
  x >= 0 &&
  x < zone.map[0].length;

const walkable = (zone, x, y) => !solid.has(zone.map[y][x]);

// 4-connected flood of walkable tiles from every spawn — the region the
// player can actually reach on foot. Catches hand-carved pockets the
// procedural forest seals off (boxed-in pickups, an unreachable vignette).
const reachable = (zone) => {
  const H = zone.map.length,
    W = zone.map[0].length;
  const seen = Array.from({ length: H }, () => Array(W).fill(false));
  const stack = [];
  for (const s of Object.values(zone.spawns)) {
    if (walkable(zone, s.x, s.y) && !seen[s.y][s.x]) {
      seen[s.y][s.x] = true;
      stack.push([s.x, s.y]);
    }
  }
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const [dx, dy] of [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ]) {
      const nx = x + dx,
        ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny][nx]) continue;
      if (!walkable(zone, nx, ny)) continue;
      seen[ny][nx] = true;
      stack.push([nx, ny]);
    }
  }
  return seen;
};

describe('zone maps', () => {
  it('every zone has key, label, music, and a rectangular map', () => {
    for (const zone of zones) {
      expect(zone.key).toBeTruthy();
      expect(zone.label).toBeTruthy();
      expect(typeof zone.music).toBe('string');
      const w = zone.map[0].length;
      zone.map.forEach((row, y) => {
        expect(row.length, `${zone.key} row ${y}`).toBe(w);
      });
    }
  });

  it('registry keys match zone.key', () => {
    for (const [key, zone] of Object.entries(ZONES)) expect(zone.key).toBe(key);
  });

  it('maps contain only valid tile indices', () => {
    for (const zone of zones) {
      zone.map.forEach((row, y) =>
        row.forEach((t, x) => {
          expect(validTiles.has(t), `${zone.key} (${x},${y}) has invalid tile ${t}`).toBe(true);
        }),
      );
    }
  });
});

describe('spawns', () => {
  it('every spawn is in bounds and on a walkable tile', () => {
    for (const zone of zones) {
      for (const [name, s] of Object.entries(zone.spawns)) {
        expect(inBounds(zone, s.x, s.y), `${zone.key}.spawns.${name} out of bounds`).toBe(true);
        expect(walkable(zone, s.x, s.y), `${zone.key}.spawns.${name} on solid tile`).toBe(true);
      }
    }
  });
});

describe('doors and exits', () => {
  it('every door sits on a DOOR tile and targets an existing zone spawn', () => {
    for (const zone of zones) {
      for (const door of zone.doors) {
        expect(inBounds(zone, door.x, door.y), `${zone.key} door out of bounds`).toBe(true);
        expect(
          zone.map[door.y][door.x],
          `${zone.key} door (${door.x},${door.y}) not on DOOR tile`,
        ).toBe(T.DOOR);
        const target = ZONES[door.zone];
        expect(target, `${zone.key} door targets unknown zone ${door.zone}`).toBeTruthy();
        expect(target.spawns[door.entry], `${door.zone} has no spawn ${door.entry}`).toBeTruthy();
      }
    }
  });

  it('every exit is in bounds, walkable, and targets an existing zone spawn', () => {
    for (const zone of zones) {
      for (const exit of zone.exits) {
        expect(inBounds(zone, exit.x, exit.y), `${zone.key} exit out of bounds`).toBe(true);
        expect(
          walkable(zone, exit.x, exit.y),
          `${zone.key} exit (${exit.x},${exit.y}) unreachable (solid tile)`,
        ).toBe(true);
        const target = ZONES[exit.zone];
        expect(target, `${zone.key} exit targets unknown zone ${exit.zone}`).toBeTruthy();
        expect(target.spawns[exit.entry], `${exit.zone} has no spawn ${exit.entry}`).toBeTruthy();
      }
    }
  });

  it('exit requirements reference flags the game can actually set', () => {
    for (const zone of zones) {
      for (const exit of zone.exits) {
        if (!exit.requires) continue;
        expect(
          settableFlags.has(exit.requires),
          `${zone.key} exit requires unreachable flag ${exit.requires}`,
        ).toBe(true);
      }
    }
  });
});

describe('signs and NPCs', () => {
  it('every sign/examine sits on a SIGN or solid tile and has a dialogue entry', () => {
    for (const zone of zones) {
      for (const sign of zone.signs) {
        const tile = zone.map[sign.y][sign.x];
        expect(
          tile === T.SIGN || solid.has(tile),
          `${zone.key} sign (${sign.x},${sign.y}) on walkable non-sign tile — unreachable`,
        ).toBe(true);
        expect(
          DIALOGUES[sign.dialogue],
          `${zone.key} sign references unknown dialogue ${sign.dialogue}`,
        ).toBeTruthy();
      }
    }
  });

  it('every examine point stands on open ground and has a dialogue entry', () => {
    for (const zone of zones) {
      const reach = reachable(zone);
      for (const p of zone.interactions ?? []) {
        expect(inBounds(zone, p.x, p.y), `${zone.key} interaction out of bounds`).toBe(true);
        expect(
          walkable(zone, p.x, p.y),
          `${zone.key} interaction (${p.x},${p.y}) sits on a solid tile`,
        ).toBe(true);
        expect(reach[p.y][p.x], `${zone.key} interaction (${p.x},${p.y}) cannot be walked to`).toBe(
          true,
        );
        expect(p.label, `${zone.key} interaction (${p.x},${p.y}) has no label`).toBeTruthy();
        expect(
          DIALOGUES[p.dialogue],
          `${zone.key} interaction references unknown dialogue ${p.dialogue}`,
        ).toBeTruthy();
      }
    }
  });

  // An examine point takes the SPACE press ahead of anyone standing nearby.
  // The later chapters rely on that (Goldberry's cue is placed on Goldberry),
  // but in Chapter 1 every NPC is someone to talk to. Measuring the gap
  // between the two is not enough — what matters is whether there is anywhere
  // to stand that reaches the NPC without reaching the examine point first,
  // which is how the Party Tree came to swallow Bilbo's own birthday party.
  const INTERACT_DIST = 20; // WorldScene
  const EXAMINE_DIST = 25;
  // The envelope on the mantel cannot be read while Gandalf stands beside it.
  const together = (npc, p) =>
    [{}, { prologueDone: true }, { gandalfInside: true }, { samJoined: true }].some(
      (f) => (!npc.when || npc.when(f)) && (!p.when || p.when(f)),
    );
  it('never lets an examine point steal a conversation in Chapter 1', () => {
    for (const key of ['shire', 'bagend', 'greendragon', 'woodyend', 'marish']) {
      const zone = ZONES[key];
      const points = zone.interactions ?? [];
      for (const npc of zone.npcs) {
        // Everywhere a player could be standing and still reach this hobbit.
        const spots = [
          [0, 0],
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ]
          .map(([dx, dy]) => ({ x: npc.x + dx, y: npc.y + dy }))
          .filter((s) => inBounds(zone, s.x, s.y) && walkable(zone, s.x, s.y))
          .map((s) => ({ px: s.x * 16 + 8, py: s.y * 16 + 8, ...s }))
          .filter(
            (s) => Math.hypot(s.px - (npc.x * 16 + 8), s.py - (npc.y * 16 + 6)) < INTERACT_DIST,
          );
        expect(spots.length, `${key}: nowhere to stand to reach ${npc.key}`).toBeGreaterThan(0);
        // From every one of them, the press must reach the hobbit, not a point
        // on the ground behind them.
        for (const spot of spots) {
          for (const p of points) {
            if (!together(npc, p)) continue;
            const gap = Math.hypot(spot.px - (p.x * 16 + 8), spot.py - p.y * 16);
            expect(
              gap,
              `${key}: ${p.dialogue} steals ${npc.key} from (${spot.x},${spot.y})`,
            ).toBeGreaterThanOrEqual(EXAMINE_DIST);
          }
        }
      }
    }
  });

  // Fredegar stands in Hobbiton and again at Crickhollow, and his entry had
  // only one flat set of lines — so on the Hill he greeted Frodo by refusing
  // to go into the Old Forest. Anyone who appears in both halves of the game
  // has to have something different to say in each.
  it('gives anyone who appears in two chapters something to say in both', () => {
    const early = ['shire', 'bagend', 'greendragon', 'woodyend', 'marish'];
    const late = Object.keys(ZONES).filter((k) => !early.includes(k));
    const inAny = (keys) => new Set(keys.flatMap((k) => ZONES[k].npcs.map((n) => n.key)));
    const shared = [...inAny(early)].filter((key) => inAny(late).has(key));
    expect(shared.length).toBeGreaterThan(0);
    for (const key of shared) {
      // Where each of them actually stands: Hobbiton with the Ring revealed,
      // and beyond the Brandywine with the chapter turned over.
      const hobbiton = { prologueDone: true, samJoined: true, metGandalf: true };
      const before = resolveDialogue(key, hobbiton, () => 0);
      const after = resolveDialogue(
        key,
        { ...hobbiton, crossedFerry: true, merryJoined: true, chapter2: true },
        () => 0,
      );
      expect(before, `${key} has no dialogue`).toBeTruthy();
      expect(
        before.lines[0],
        `${key} says the same thing in Hobbiton as beyond the Brandywine`,
      ).not.toBe(after.lines[0]);
    }
  });

  it('every NPC has a sprite definition, a dialogue entry, and a walkable position', () => {
    for (const zone of zones) {
      for (const npc of zone.npcs) {
        expect(CHAR_DEFS[npc.key], `${zone.key} NPC ${npc.key} has no sprite`).toBeTruthy();
        expect(DIALOGUES[npc.key], `${zone.key} NPC ${npc.key} has no dialogue`).toBeTruthy();
        expect(inBounds(zone, npc.x, npc.y), `${zone.key} NPC ${npc.key} out of bounds`).toBe(true);
        expect(walkable(zone, npc.x, npc.y), `${zone.key} NPC ${npc.key} on solid tile`).toBe(true);
      }
    }
  });
});

describe('the Party Field (western Shire)', () => {
  const shire = ZONES.shire;

  it('the Party Tree 2×3 composite is intact', () => {
    expect(shire.map[21][4]).toBe(T.PARTY_NL);
    expect(shire.map[21][5]).toBe(T.PARTY_NR);
    expect(shire.map[22][4]).toBe(T.PARTY_TL);
    expect(shire.map[22][5]).toBe(T.PARTY_TR);
    expect(shire.map[23][4]).toBe(T.PARTY_BL);
    expect(shire.map[23][5]).toBe(T.PARTY_BR);
  });

  // The Party Tree is drawn above the tilemap at the depth of its own roots,
  // so it paints over anything standing under the crown with a smaller depth.
  // Bilbo was moved under it once while spacing examine points apart, and
  // vanished from his own birthday party.
  it('never hides anyone, or anything to pick up, behind the Party Tree', () => {
    let root = null;
    shire.map.forEach((row, y) =>
      row.forEach((tile, x) => {
        if (tile === T.PARTY_NL) root = { x, y };
      }),
    );
    expect(root).toBeTruthy();
    const crown = partyTreeCover(root.x, root.y);
    const covered = (px, py) =>
      px >= crown.left && px <= crown.right && py >= crown.top && py <= crown.bottom;

    for (const npc of shire.npcs) {
      // spawnNpc rests the sprite's feet on its tile, and depth-sorts by that.
      const px = npc.x * 16 + 8,
        py = npc.y * 16 + 6;
      expect(
        !covered(px, py) || py > crown.depth,
        `${npc.key} at (${npc.x},${npc.y}) stands behind the Party Tree`,
      ).toBe(true);
    }
    for (const pickup of shire.pickups) {
      const px = pickup.x * 16 + 8,
        py = pickup.y * 16 + 8;
      expect(
        !covered(px, py) || pickup.y * 16 > crown.depth,
        `${pickup.id} at (${pickup.x},${pickup.y}) lies behind the Party Tree`,
      ).toBe(true);
    }
  });

  it('the East Road leaves Hobbiton two tiles tall', () => {
    for (let x = 30; x <= 47; x++) {
      expect(shire.map[19][x], `road missing at (${x},19)`).toBe(T.PATH);
      expect(shire.map[20][x], `road missing at (${x},20)`).toBe(T.PATH);
    }
    const east = shire.exits.filter((e) => e.zone === 'woodyend');
    expect(east.map((e) => `${e.x},${e.y}`).sort()).toEqual(['47,19', '47,20']);
  });

  it('the mill and the Ivy Bush stand where the doors say', () => {
    expect(shire.map[39][5]).toBe(T.DOOR); // mill door
    expect(shire.map[23][43]).toBe(T.DOOR); // Ivy Bush door
    expect(shire.map[24][40]).toBe(T.SIGN);
  });

  it('every dwelling facade has exactly one green door', () => {
    // Count runs of DOOR tiles per row — no facade should render two
    // round green doors side by side
    for (const row of shire.map) {
      for (let x = 1; x < row.length; x++) {
        expect(row[x] === T.DOOR && row[x - 1] === T.DOOR, 'adjacent DOOR tiles').toBe(false);
      }
    }
  });

  it('each Bagshot Row hole has a fence gap leading to its door', () => {
    for (const doorX of [6, 16, 26]) {
      expect(shire.map[15][doorX], `door at (${doorX},15)`).toBe(T.DOOR);
      expect(shire.map[16][doorX], `doorstep at (${doorX},16)`).toBe(T.PATH);
      expect(shire.map[17][doorX], `fence gap at (${doorX},17)`).toBe(T.PATH);
    }
  });

  it('the field spur connects the party spawn to the north-south road', () => {
    for (let x = 2; x <= 10; x++) {
      expect(shire.map[27][x], `spur broken at (${x},27)`).toBe(T.PATH);
    }
  });

  it('prologue NPCs appear only before the time skip', () => {
    const at = (flags) =>
      shire.npcs
        .filter((n) => !n.when || n.when(flags))
        .map((n) => n.key)
        .sort();
    expect(at({})).toEqual([
      'bilbo',
      'gaffer',
      'gandalf',
      'lotho',
      'noakes',
      'rosie',
      'ted',
      'twofoot',
    ]);
    expect(at({ prologueDone: true })).toEqual([
      'cotton',
      'fatty',
      'folco',
      'gaffer',
      'gandalf',
      'lobelia',
      'lotho',
      'rosie',
      'rumble',
      'sam',
      'sandyman',
    ]);
    expect(at({ prologueDone: true, samJoined: true })).toEqual([
      'cotton',
      'fatty',
      'folco',
      'gaffer',
      'gandalf',
      'lobelia',
      'lotho',
      'rosie',
      'rumble',
      'sandyman',
    ]);
  });

  it('no NPC key is duplicated for any flag state', () => {
    for (const flags of [{}, { prologueDone: true }]) {
      const keys = shire.npcs.filter((n) => !n.when || n.when(flags)).map((n) => n.key);
      expect(new Set(keys).size, `duplicate NPC at ${JSON.stringify(flags)}`).toBe(keys.length);
    }
  });
});

describe('the Woody End (generated map)', () => {
  const map = woodyend.map;

  it('ROAD_Y covers the full map width with sane values', () => {
    expect(ROAD_Y.length).toBe(map[0].length);
    for (const y of ROAD_Y) expect(y).toBeGreaterThan(1);
    for (const y of ROAD_Y) expect(y).toBeLessThan(map.length - 2);
  });

  it('the East Road is carved two tiles tall across the full width', () => {
    for (let x = 0; x < map[0].length; x++) {
      expect(map[ROAD_Y[x]][x], `road missing at (${x},${ROAD_Y[x]})`).toBe(T.PATH);
      expect(map[ROAD_Y[x] + 1][x], `road missing at (${x},${ROAD_Y[x] + 1})`).toBe(T.PATH);
    }
  });

  it('has fern hiding spots adjacent to the road along the whole stretch', () => {
    // The Black Rider set piece is unwinnable without ferns to hide in.
    for (let x0 = 4; x0 < 56; x0 += 8) {
      let ferns = 0;
      for (let x = x0; x < x0 + 8; x++) {
        if (map[ROAD_Y[x] - 1][x] === T.FERN) ferns++;
        if (map[ROAD_Y[x] + 2][x] === T.FERN) ferns++;
      }
      expect(ferns, `no fern brake beside the road in columns ${x0}-${x0 + 7}`).toBeGreaterThan(0);
    }
  });

  it('the road runs out the east edge toward the Marish, gated on Gildor', () => {
    const east = woodyend.exits.filter((e) => e.zone === 'marish');
    expect(east.length).toBe(2);
    for (const exit of east) {
      expect(exit.x).toBe(63);
      expect(exit.requires).toBe('metGildor');
    }
    // No river remains in the Woody End — the Brandywine moved to the Marish
    map.forEach((row, y) =>
      row.forEach((t, x) => {
        expect(t, `stray water/pier tile at (${x},${y})`).not.toBe(T.WATER);
        expect(t, `stray water/pier tile at (${x},${y})`).not.toBe(T.DOCK);
      }),
    );
  });

  it('gildor only appears after escaping the Rider', () => {
    const gildor = woodyend.npcs.find((n) => n.key === 'gildor');
    expect(gildor.when({})).toBeFalsy();
    expect(gildor.when({ escapedRider: true })).toBeTruthy();
  });

  it('the tree-tunnel closes over the road mid-forest', () => {
    for (let x = 41; x <= 47; x++) {
      expect(map[ROAD_Y[x] - 1][x]).toBe(T.TREE);
      expect(map[ROAD_Y[x] + 2][x]).toBe(T.TREE);
    }
  });

  it('the resting place and the full fox crossing are reachable', () => {
    const seen = reachable(woodyend);
    expect(seen[FOX_REST.y][FOX_REST.x]).toBe(true);
    for (let x = FOX_ROUTE.x0; x <= FOX_ROUTE.x1; x++) {
      expect(seen[FOX_ROUTE.y][x], `fox crossing at ${x}`).toBe(true);
      // Keep the southern crowns two rows away from the crossing.
      expect(COLLISION_TILES.includes(map[FOX_ROUTE.y + 1][x])).toBe(false);
      expect(COLLISION_TILES.includes(map[FOX_ROUTE.y + 2][x])).toBe(false);
    }
    expect((FOX_ROUTE.y - FOX_REST.y) * 16).toBeGreaterThanOrEqual(32);
  });
});

describe('the Marish (generated map)', () => {
  const map = marish.map;

  it('LANE_Y covers the map width with sane values', () => {
    expect(LANE_Y.length).toBe(map[0].length);
    for (const y of LANE_Y) expect(y).toBeGreaterThan(1);
    for (const y of LANE_Y) expect(y).toBeLessThan(map.length - 2);
  });

  it('the lane is carved two tiles tall up to the river', () => {
    for (let x = 0; x < PIER_X; x++) {
      expect(map[LANE_Y[x]][x], `lane missing at (${x},${LANE_Y[x]})`).toBe(T.PATH);
      expect(map[LANE_Y[x] + 1][x], `lane missing at (${x},${LANE_Y[x] + 1})`).toBe(T.PATH);
    }
  });

  it('the farm fence is closed except for the gate, which meets the lane', () => {
    for (let x = FARM.x0; x <= FARM.x1; x++) {
      if (x === FARM.gateX || x === FARM.gateX + 1) {
        expect(map[FARM.y0][x], `gate blocked at (${x},${FARM.y0})`).toBe(T.PATH);
      } else {
        expect(map[FARM.y0][x], `north fence broken at (${x},${FARM.y0})`).toBe(T.FENCE);
      }
      expect(map[FARM.y1][x], `south fence broken at (${x},${FARM.y1})`).toBe(T.FENCE);
    }
    for (let y = FARM.y0; y <= FARM.y1; y++) {
      if (y === 20 || y === 21) {
        // Deliberate gap: slip in from the marsh side for mushrooms
        // without walking past Maggot at the gate
        expect(map[y][FARM.x0], `west gap blocked at (${FARM.x0},${y})`).toBe(T.GRASS);
      } else {
        expect(map[y][FARM.x0], `west fence broken at (${FARM.x0},${y})`).toBe(T.FENCE);
      }
      expect(map[y][FARM.x1], `east fence broken at (${FARM.x1},${y})`).toBe(T.FENCE);
    }
    // Path stub connects the gate up to the lane's bottom row
    for (let y = LANE_Y[FARM.gateX] + 1; y <= FARM.y0; y++) {
      expect(map[y][FARM.gateX], `gate path broken at (${FARM.gateX},${y})`).toBe(T.PATH);
    }
  });

  it('the pier stands at lane height with six tiles of open water beyond', () => {
    expect(map[15][46]).toBe(T.DOCK);
    expect(map[16][46]).toBe(T.DOCK_S);
    for (const y of [15, 16]) {
      for (let x = 47; x <= 51; x++) {
        expect(map[y][x], `raft channel at (${x},${y})`).toBe(T.WATER);
      }
    }
  });

  it('the Buckland shore is walkable where the raft lands', () => {
    for (const y of [14, 15, 16]) {
      expect(solid.has(map[y][52]), `far bank blocked at (52,${y})`).toBe(false);
    }
  });

  it('maggot and merry come and go with the story flags', () => {
    const at = (flags) =>
      marish.npcs.filter((n) => !n.when || n.when(flags)).map((n) => `${n.key}@${n.x}`);
    expect(at({})).toEqual(['maggot@24', 'mrsmaggot@20']);
    expect(at({ rodeWaggon: true })).toEqual(['mrsmaggot@20', 'merry@44']);
    expect(at({ rodeWaggon: true, crossedFerry: true })).toEqual(['mrsmaggot@20', 'merry@52']);
  });
});

describe('pickups', () => {
  const all = zones.flatMap((z) => (z.pickups ?? []).map((p) => ({ zone: z, p })));

  it('every pickup has a unique id, a real item, and a walkable in-bounds tile', () => {
    const ids = all.map(({ p }) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { zone, p } of all) {
      expect(ITEMS[p.item], `${p.id} references unknown item ${p.item}`).toBeTruthy();
      expect(inBounds(zone, p.x, p.y), `${p.id} out of bounds`).toBe(true);
      expect(walkable(zone, p.x, p.y), `${p.id} on solid tile`).toBe(true);
      if (p.onCollect) expect(DIALOGUES[p.onCollect], `${p.id} onCollect`).toBeTruthy();
    }
  });

  it('every pickup is actually reachable on foot from a spawn', () => {
    // A pickup on a walkable tile can still be walled in by trees/fences.
    for (const zone of zones) {
      if (!zone.pickups?.length) continue;
      const seen = reachable(zone);
      for (const p of zone.pickups) {
        expect(seen[p.y][p.x], `${p.id} at (${p.x},${p.y}) is boxed in — no walkable path`).toBe(
          true,
        );
      }
    }
  });
});

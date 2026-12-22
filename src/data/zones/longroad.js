import { T } from '../tileTypes.js';
import { field, wind, clearing, smoothNoise, point, edge } from './journeyMap.js';
import { isRoadBeat } from '../../state/longRoadProgress.js';
import { roadCreate, roadUpdate, roadDialogue } from '../../events/longRoadEvent.js';
import { isRvBeat } from '../../state/rivendellProgress.js';
import { rvCreate, rvUpdate, rvDialogue } from '../../events/rivendellEvent.js';

// Chapter 5, "The Long Road": Midgewater, Weathertop, the Trollshaws and the
// Ford of Bruinen. Routes are carved last so that scatter can never seal them.
const cue = (x, y, key, label) => ({ x, y, dialogue: key, label, when: (f) => isRoadBeat(f, key) });
const inspect = point;
const exit = edge;
const rect = (m, x, y, w, h, t) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = t;
};
/** @param {(x: number, y: number) => boolean} [keep] */
const scatter = (m, scale, offset, above, tile, keep = () => false) => {
  for (let y = 1; y < m.length - 1; y++)
    for (let x = 1; x < m[0].length - 1; x++)
      if (smoothNoise(x + offset, y + offset * 0.7, scale) > above && !keep(x, y)) m[y][x] = tile;
};
const hooks = { onCreate: roadCreate, onUpdate: roadUpdate, onDialogueLine: roadDialogue };

/* ── Midgewater ──────────────────────────────────────────── */
const marsh = field(50, 26, T.BOG, T.REEDS);
scatter(marsh, 5, 0, 0.66, T.DARK_WATER);
scatter(marsh, 3, 40, 0.68, T.REEDS);
wind(
  marsh,
  [
    [1, 13],
    [9, 15],
    [17, 11],
    [25, 13],
    [33, 16],
    [41, 12],
    [48, 12],
  ],
  1,
  T.GRASS2,
);
clearing(marsh, 25, 13, 4, 3, T.GRASS2);
marsh[12][49] = T.GRASS2;
marsh[13][0] = T.GRASS2;

/** @type {import('../types.js').Zone} */
export const midgewater = {
  key: 'midgewater',
  label: 'Midgewater Marshes',
  music: 'midgewater',
  map: marsh,
  spawns: { west: { x: 2, y: 13, dir: 'right' }, east: { x: 47, y: 12, dir: 'left' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(4, 13, 'road_marsh', 'Strider leaves the Road'),
    cue(25, 13, 'road_midges', 'A dry bank to rest on'),
    inspect(9, 15, 'road_reeds', 'The reed-beds'),
    inspect(33, 16, 'road_pool', 'A stagnant pool'),
    inspect(17, 11, 'road_bill', 'Bill the pony', (f) => f.billBought),
  ],
  exits: [
    exit(0, 13, 'breeroad', 'east'),
    exit(49, 12, 'weathertop', 'west', 'midgesEndured', 'Not here. Find a dry bank to rest first.'),
  ],
  ...hooks,
};

/* ── Weathertop ──────────────────────────────────────────── */
const hill = field(52, 36, T.DOWN_GRASS, T.DOWN_SLOPE);
scatter(hill, 4, 11, 0.72, T.DOWN_HEATHER);
// Broken tors thicken towards the edges of the moor.
scatter(hill, 4, 63, 0.7, T.DOWN_SLOPE, (x, y) => x > 3 && x < 48 && y > 3 && y < 33);
// Weathertop itself: a conical hill in two steps. Each scarp is a ring of steep
// ground about the crown, and each has its own gap, so that the way up winds
// about the hill and is not a stair from the Road to the top.
const scarp = (rx, ry, thick) => {
  for (let y = 1; y < 35; y++)
    for (let x = 1; x < 51; x++) {
      const d = Math.hypot((x - 26) / rx, (y - 8) / ry) + (smoothNoise(x, y, 3) - 0.5) * 0.07;
      if (d >= 1 && d < 1 + thick) hill[y][x] = T.DOWN_SLOPE;
    }
};
scarp(21, 15, 0.13);
scarp(13, 9.6, 0.16);
// The ruined ring on the crown: broken walls with gaps south and west.
for (let y = 1; y <= 15; y++)
  for (let x = 14; x <= 38; x++) {
    const d = Math.hypot((x - 26) / 1.25, y - 8);
    if (d <= 5.6 || d >= 7.2) continue;
    const gap = (x >= 24 && x <= 28 && y >= 13) || (x <= 20 && y >= 7 && y <= 9);
    if (!gap && (x + y) % 7) hill[y][x] = T.RUIN;
  }
for (const [x, y] of [[26, 8], [23, 6], [29, 6], [24, 10], [28, 10], [26, 5], [25, 8], [27, 8]])
  hill[y][x] = T.RUBBLE;
// The dell, walled by turf, with its fire-pit.
clearing(hill, 39, 27, 9, 7, T.DOWN_SLOPE);
clearing(hill, 39, 27, 5, 3, T.DOWN_GRASS);
for (const [x, y] of [[35, 24], [43, 24], [36, 30], [43, 30]]) hill[y][x] = T.RUIN;
hill[27][39] = T.FIRE_PIT;
// The climb: through the outer scarp, round under the inner, in by the west.
// Three tiles are open all the way; only the middle one is worn to earth.
const climb = [[18, 27], [15, 24], [13, 20], [10, 15], [9, 10], [13, 8], [22, 8]];
wind(hill, climb, 1, T.DOWN_GRASS);
wind(hill, [[13, 20], [17, 20], [24, 21]], 1, T.DOWN_GRASS);
wind(hill, [[1, 30], [10, 30], [18, 27], [27, 26], [31, 26], [35, 27]], 1, T.PATH);
wind(hill, [[43, 27], [47, 30], [50, 30]], 1, T.PATH);
wind(hill, climb, 0, T.PATH);
hill[30][0] = T.PATH;
hill[30][51] = T.PATH;
for (const [x, y] of [[23, 12], [29, 12]]) hill[y][x] = T.RUBBLE;

/** @type {import('../types.js').Zone} */
export const weathertop = {
  key: 'weathertop',
  label: 'Weathertop · Amon Sul',
  music: 'weathertop',
  map: hill,
  spawns: {
    west: { x: 2, y: 30, dir: 'right' },
    east: { x: 49, y: 30, dir: 'left' },
    summit: { x: 26, y: 10, dir: 'up' },
    dell: { x: 38, y: 28, dir: 'up' },
  },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(5, 30, 'road_hill', 'The hill in the wilderness'),
    cue(27, 8, 'road_rune', 'The flat stone'),
    cue(39, 29, 'road_fire', 'Light a fire'),
    cue(39, 29, 'road_attack', 'Watch the dark'),
    cue(39, 29, 'road_wound', 'Go to Frodo'),
    inspect(29, 8, 'road_view', 'The view from the hill'),
    inspect(23, 12, 'road_wall', 'Broken wall'),
  ],
  exits: [
    exit(0, 30, 'midgewater', 'east'),
    exit(51, 30, 'trollshaws', 'west', 'frodoWounded', 'The night on the hill is still to come.'),
  ],
  ...hooks,
};

/* ── The Trollshaws ──────────────────────────────────────── */
const shaws = field(60, 30, T.LEAVES, T.AUTUMN_TREE);
scatter(shaws, 4, 7, 0.55, T.AUTUMN_TREE);
scatter(shaws, 3, 90, 0.7, T.FIR);
// Rocky hills either side of the Road, steep and wooded to their feet.
for (let y = 1; y < 29; y++)
  for (let x = 14; x < 59; x++) {
    const away = y < 15 ? 7 - y : y - 22;
    if (smoothNoise(x + 21, y + 5, 6) * 7 + away > 5.2) shaws[y][x] = T.DOWN_SLOPE;
  }
clearing(shaws, 30, 14, 8, 5, T.LEAVES);
// The Hoarwell, crossed by the Last Bridge, lies west of the troll glade. It
// runs straight under the bridge and winds above and below it.
for (let y = 1; y < 29; y++) {
  const off = Math.max(0, Math.abs(y - 15) - 2);
  const bend = Math.round(Math.sin(off / 3.2) * 1.8) * (y < 15 ? -1 : 1);
  rect(shaws, 8 + bend, y, 4, 1, T.WATER);
}
wind(shaws, [[1, 18], [5, 17], [7, 15]], 1, T.PATH);
wind(shaws, [[12, 15], [20, 16], [30, 15], [40, 15], [48, 14], [58, 15]], 1, T.PATH);
wind(shaws, [[5, 17], [5, 19]], 0, T.PATH);
rect(shaws, 8, 14, 4, 3, T.BRIDGE);
clearing(shaws, 5, 20, 2, 1, T.LEAVES);
shaws[20][5] = T.FLOWERS;
shaws[20][4] = T.FLOWERS;
// Three trolls, turned to stone. Their footprints are solid.
rect(shaws, 26, 10, 2, 2, T.RUIN);
rect(shaws, 30, 9, 2, 2, T.RUIN);
rect(shaws, 34, 11, 2, 2, T.RUIN);
// Up a side path under the rocks: the trolls' hole, its stone door ajar.
clearing(shaws, 48, 7, 6, 4, T.DOWN_SLOPE);
clearing(shaws, 48, 8, 3, 2, T.LEAVES);
wind(shaws, [[44, 14], [46, 11], [48, 8]], 1, T.LEAVES);
rect(shaws, 47, 5, 3, 1, T.DOWN_SLOPE);
clearing(shaws, 41, 15, 3, 2, T.LEAVES);
clearing(shaws, 49, 15, 4, 2, T.LEAVES);
wind(shaws, [[38, 15], [48, 14], [58, 15]], 1, T.PATH);
shaws[15][0] = T.LEAVES;
shaws[18][0] = T.PATH;
shaws[15][59] = T.PATH;

/** @type {import('../types.js').Zone} */
export const trollshaws = {
  key: 'trollshaws',
  label: 'The Trollshaws',
  music: 'trollshaws',
  map: shaws,
  spawns: {
    west: { x: 2, y: 18, dir: 'right' },
    east: { x: 57, y: 15, dir: 'left' },
    meet: { x: 40, y: 15, dir: 'right' },
  },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(5, 20, 'road_athelas', 'A sweet-smelling weed'),
    cue(30, 14, 'road_trolls', 'Three stone figures'),
    cue(40, 15, 'road_glorfindel', 'Hoofbeats on the Road'),
    inspect(9, 14, 'road_bridge', 'The Last Bridge'),
    inspect(20, 16, 'road_beech', 'A red-gold beech'),
    inspect(48, 7, 'road_trollhole', 'A stone door, ajar'),
  ],
  exits: [
    exit(0, 18, 'weathertop', 'east'),
    exit(59, 15, 'bruinen', 'west', 'glorfindelMet', 'The others are behind you. Wait for the hoofbeats.'),
  ],
  ...hooks,
};

/* ── The Ford of Bruinen ─────────────────────────────────── */
const ford = field(50, 24, T.LEAVES, T.AUTUMN_TREE);
scatter(ford, 4, 31, 0.56, T.AUTUMN_TREE);
scatter(ford, 3, 12, 0.66, T.FIR);
// The Road comes down through a cutting of red stone under dark pines.
for (let y = 1; y < 23; y++)
  for (let x = 9; x < 23; x++) {
    const wall = Math.abs(y - 11) - 2.6 - smoothNoise(x, y, 4) * 1.6;
    if (wall > 0 && wall < 2.4) ford[y][x] = T.DOWN_SLOPE;
    else if (wall >= 2.4 && smoothNoise(x + 50, y, 2) > 0.4) ford[y][x] = T.FIR;
  }
rect(ford, 33, 1, 16, 22, T.DOWN_GRASS);
// Beyond the river the bank goes up steep and brown towards the mountains.
for (let y = 1; y < 23; y++)
  for (let x = 38; x < 49; x++)
    if (x - 41 + Math.abs(y - 11) * 0.5 + smoothNoise(x, y, 4) * 3 > 4.4) ford[y][x] = T.DOWN_SLOPE;
// The Bruinen: straight and shallow at the Ford, winding above and below it.
for (let y = 1; y < 23; y++) {
  const off = Math.max(0, Math.abs(y - 11) - 3);
  rect(ford, 28 + Math.round(Math.sin(off / 2.6) * 1.4) * (y < 11 ? 1 : -1), y, 6, 1, T.WATER);
}
wind(ford, [[1, 11], [27, 11]], 1, T.PATH);
wind(ford, [[34, 11], [48, 11]], 1, T.PATH);
clearing(ford, 25, 11, 2, 4, T.LEAVES);
wind(ford, [[22, 11], [27, 11]], 1, T.PATH);
rect(ford, 28, 9, 6, 5, T.FORD);
ford[11][0] = T.PATH;

/** @type {import('../types.js').Zone} */
export const bruinen = {
  key: 'bruinen',
  label: 'The Ford of Bruinen',
  music: 'ford',
  map: ford,
  spawns: { west: { x: 2, y: 11, dir: 'right' }, east: { x: 40, y: 11, dir: 'left' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(5, 11, 'road_ford', 'Glorfindel and the white horse'),
    inspect(26, 9, 'road_river', 'The Bruinen'),
    inspect(36, 13, 'road_nine', 'The Riders across the water', (f) => f.chapter5Complete && !f.fordFlooded),
    { x: 36, y: 11, dialogue: 'rv_flood', label: 'Turn and face the Nine', when: (f) => isRvBeat(f, 'rv_flood') },
  ],
  exits: [exit(0, 11, 'trollshaws', 'east')],
  // The flood (chapter 6) plays here, on top of the ride that ends chapter 5.
  onCreate: (s) => {
    roadCreate(s);
    rvCreate(s);
  },
  onUpdate: (s, delta) => {
    roadUpdate(s, delta);
    rvUpdate(s);
  },
  onDialogueLine: (s) => {
    roadDialogue(s);
    rvDialogue(s);
  },
};

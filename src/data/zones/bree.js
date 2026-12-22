import { T } from '../tileTypes.js';
import { field, trail, smoothNoise } from './journeyMap.js';
import { isBreeBeat } from '../../state/breeProgress.js';
import { breeCreate, breeUpdate, breeDialogue } from '../../events/breeEvent.js';

const cue = (x, y, key, label) => ({ x, y, dialogue: key, label, when: (f) => isBreeBeat(f, key) });
const inspect = (x, y, key, label) => ({ x, y, dialogue: key, label });
const exit = (x, y, zone, entry, requires, denied) => ({
  x,
  y,
  zone,
  entry,
  ...(requires ? { requires, denied } : {}),
});
const rect = (m, x, y, w, h, t) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = t;
};
const room = (w, h) => {
  const m = field(w, h, T.FLOOR, T.VOID);
  rect(m, 1, 1, w - 2, 1, T.PANEL);
  return m;
};
const hooks = { onCreate: breeCreate, onUpdate: breeUpdate, onDialogueLine: breeDialogue };
// Furniture against the walls. interiorDressing.js draws what stands on each.
const furnish = (m, tiles) => {
  for (const [x, y] of tiles) m[y][x] = T.PROP;
};
const quietNight = (f) => f.breeRingSlip && !f.breeMorning;

const gate = field(28, 22, T.DOWN_GRASS, T.HEDGE);
// Thorn and ash along the old Greenway, which crosses the Road in the west.
for (const [x, y] of [[2, 3], [5, 5], [3, 9], [12, 4], [13, 8], [11, 18], [3, 18], [6, 19], [13, 19], [22, 3], [25, 7], [23, 19]])
  gate[y][x] = (x + y) % 2 ? T.TREE : T.TREE2;
rect(gate, 21, 9, 5, 1, T.HEDGEROW);
rect(gate, 21, 18, 4, 1, T.HEDGEROW);
trail(gate, [[8, 1], [8, 20]], 0, T.PATH);
rect(gate, 18, 1, 2, 20, T.HEDGE);
rect(gate, 16, 1, 1, 20, T.DITCH);
trail(
  gate,
  [
    [0, 14],
    [27, 14],
  ],
  1,
  T.PATH,
);
gate[11][18] = T.LANTERN;

/** @type {import('../types.js').Zone} */
export const breegate = {
  key: 'breegate',
  label: 'Bree · The Western Gate',
  music: 'bree',
  map: gate,
  spawns: { west: { x: 2, y: 14, dir: 'right' }, village: { x: 25, y: 14, dir: 'left' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(17, 14, 'bree_gate', 'Speak to Harry'),
    inspect(8, 15, 'bree_crossroads', 'The Greenway'),
  ],
  exits: [
    {
      ...exit(0, 14, 'eastroad', 'bree'),
      blockedWhen: (f) => f.striderJoined,
      denied: 'Strider is taking the company east, toward Rivendell.',
    },
    exit(27, 14, 'bree', 'west', 'breeAdmitted', 'Speak to Harry at the gate first.'),
  ],
  ...hooks,
};

// Building footprints are solid. Scenery draws the facade upward from its
// southern edge; no decorative wall is painted across a walkable lane.
export const BREE_BUILDINGS = [
  { x: 18, y: 3, w: 13, h: 8, floors: 3, pony: true },
  { x: 4, y: 5, w: 7, h: 5, floors: 2 },
  { x: 35, y: 5, w: 7, h: 6, floors: 2 },
  { x: 5, y: 22, w: 8, h: 6, floors: 2 },
  { x: 33, y: 22, w: 9, h: 5, floors: 2 },
  { x: 25, y: 22, w: 6, h: 4, floors: 1 },
];
const town = field(48, 32, T.DOWN_GRASS, T.HEDGE);
// The skirts of Bree-hill, with hobbit-holes dug into them.
rect(town, 1, 1, 46, 2, T.DOWN_SLOPE);
rect(town, 11, 3, 2, 1, T.DOWN_SLOPE);
rect(town, 43, 3, 4, 1, T.DOWN_SLOPE);
trail(
  town,
  [
    [0, 17],
    [47, 17],
  ],
  1,
  T.PATH,
);
trail(
  town,
  [
    [24, 17],
    [24, 11],
  ],
  1,
  T.PATH,
);
trail(
  town,
  [
    [24, 17],
    [24, 26],
  ],
  1,
  T.PATH,
);
for (const [x, y] of [
  [14, 14],
  [30, 13],
  [40, 20],
  [18, 24],
])
  town[y][x] = T.LANTERN;
for (const [x, y] of [
  [2, 4],
  [14, 4],
  [44, 4],
  [44, 26],
  [17, 29],
  [29, 29],
  [3, 25],
])
  town[y][x] = T.TREE2;
town[24][19] = T.WELL;
// Kitchen gardens behind clipped hedges, and a paddock rail by the stable.
for (const [x, y, w] of [[4, 12, 3], [9, 12, 3], [34, 13, 4], [40, 13, 4], [16, 13, 5], [27, 13, 5]])
  rect(town, x, y, w, 1, T.HEDGEROW);
for (const [x, y, w, h] of [[4, 13, 2, 2], [10, 13, 2, 2], [41, 14, 3, 1]]) rect(town, x, y, w, h, T.GARDEN);
rect(town, 16, 21, 5, 1, T.FENCE);
rect(town, 42, 23, 4, 1, T.HEDGEROW);
for (const [x, y] of [[33, 14], [12, 20], [21, 28], [45, 12], [2, 13], [45, 21]]) town[y][x] = T.TREE;

// Door approaches follow the south-facing facades, going around the houses.
for (const points of [
  [[7, 10], [7, 17]],
  [[38, 11], [38, 17]],
  [[14, 17], [14, 29], [9, 29], [9, 28]],
  [[32, 17], [32, 28], [37, 28], [37, 27]],
  [[24, 26], [24, 27], [28, 27], [28, 26]],
]) trail(town, points, 0, T.PATH);
// Building footprints remain authoritative where paths meet their edges.
for (const b of BREE_BUILDINGS) rect(town, b.x, b.y, b.w, b.h, T.BARN);

/** @type {import('../types.js').Zone} */
export const bree = {
  key: 'bree',
  label: 'Bree · The Prancing Pony',
  music: 'bree',
  map: town,
  spawns: {
    west: { x: 2, y: 17, dir: 'right' },
    inn: { x: 24, y: 12, dir: 'down' },
    east: { x: 45, y: 17, dir: 'left' },
  },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    inspect(26, 12, 'bree_sign', 'The white pony sign'),
    inspect(38, 13, 'bree_hill', 'The houses of Bree'),
    inspect(23, 26, 'bree_stable', 'The stable yard'),
    cue(36, 19, 'bree_bill', 'Butterbur and the pony'),
  ],
  exits: [
    exit(0, 17, 'breegate', 'village'),
    exit(24, 11, 'ponycommon', 'door'),
    exit(
      47,
      17,
      'breeroad',
      'west',
      'billBought',
      'Find lodging at the Prancing Pony before travelling on.',
    ),
  ],
  ...hooks,
};

const common = room(30, 23);
rect(common, 3, 3, 5, 1, T.COUNTER);
rect(common, 12, 1, 5, 3, T.PANEL);
rect(common, 13, 4, 3, 1, T.FIREPLACE);
rect(common, 10, 9, 9, 4, T.RUG);
for (const [x, y] of [
  [6, 8],
  [13, 7],
  [21, 8],
  [7, 14],
  [20, 14],
]) {
  rect(common, x, y, 2, 1, T.TABLE);
  common[y - 1][x] = T.SETTLE;
}
for (const x of [5, 23]) common[1][x] = T.WINDOW_I;
furnish(common, [[1, 2], [2, 2], [9, 2], [10, 2], [27, 2], [28, 2], [28, 3], [17, 3], [28, 11], [28, 12], [1, 12], [1, 13], [2, 21], [5, 21], [22, 21], [27, 21], [28, 21]]);
common[22][15] = T.FLOOR;
common[18][29] = T.FLOOR;

/** @type {import('../types.js').Zone} */
export const ponycommon = {
  key: 'ponycommon',
  label: 'The Prancing Pony · Common Room',
  music: 'pony',
  map: common,
  spawns: { door: { x: 15, y: 20, dir: 'up' }, parlour: { x: 27, y: 18, dir: 'left' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(6, 5, 'bree_welcome', 'Butterbur’s welcome'),
    cue(13, 11, 'bree_company', 'Meet the company'),
    cue(14, 10, 'bree_song', 'Pippin’s story'),
    {
      ...inspect(18, 11, 'bree_locals', 'Talk with the company'),
      when: (f) => f.breeCompany && !f.breeRingSlip,
    },
    { ...inspect(24, 8, 'bree_fern', 'The whispering corner'), when: (f) => !f.breeRingSlip },
  ],
  exits: [
    {
      ...exit(15, 22, 'bree', 'inn'),
      blockedWhen: quietNight,
      denied: 'Stay inside. Strider is waiting in the parlour.',
    },
    exit(
      29,
      18,
      'ponyparlour',
      'common',
      'ponyWelcomed',
      'Speak to Butterbur first. He will show you to your parlour.',
    ),
  ],
  ...hooks,
};

const parlour = room(18, 15);
parlour[1][4] = T.WINDOW_I;
parlour[1][14] = T.WINDOW_I;
rect(parlour, 8, 2, 3, 1, T.FIREPLACE);
rect(parlour, 5, 7, 3, 1, T.TABLE);
parlour[4][13] = T.SETTLE;
furnish(parlour, [[1, 2], [2, 2], [16, 2], [11, 2], [16, 6], [1, 6], [5, 13], [10, 13], [16, 13]]);
parlour[12][0] = T.FLOOR;
parlour[12][17] = T.FLOOR;

/** @type {import('../types.js').Zone} */
export const ponyparlour = {
  key: 'ponyparlour',
  label: 'The Pony · A Private Parlour',
  music: 'breewatch',
  map: parlour,
  spawns: { common: { x: 2, y: 12, dir: 'right' }, rooms: { x: 15, y: 12, dir: 'left' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(6, 9, 'bree_supper', 'Supper with your friends'),
    cue(12, 5, 'bree_strider', 'The stranger by the wall'),
    cue(3, 10, 'bree_letter', 'Butterbur’s letter'),
    cue(12, 5, 'bree_trust', 'The broken sword'),
    cue(5, 11, 'bree_merry', 'Nob brings Merry'),
    cue(9, 9, 'bree_watch', 'Keep watch by the fire'),
  ],
  exits: [
    exit(0, 12, 'ponycommon', 'parlour'),
    exit(
      17,
      12,
      'ponyrooms',
      'parlour',
      'breeMerryReturned',
      'Wait for Merry. The party must stay together.',
    ),
  ],
  ...hooks,
};

const beds = room(26, 18);
for (const x of [5, 10, 15, 20]) {
  beds[1][x] = T.WINDOW_I;
  beds[5][x] = T.BED;
}
furnish(beds, [[7, 4], [12, 4], [17, 4], [22, 4], [1, 2], [2, 2], [24, 2], [23, 2], [24, 8], [24, 14], [6, 16], [11, 16], [14, 16], [19, 16], [24, 16]]);
beds[13][0] = T.FLOOR;

/** @type {import('../types.js').Zone} */
export const ponyrooms = {
  key: 'ponyrooms',
  label: 'The Pony · Hobbit Rooms',
  music: 'breewatch',
  map: beds,
  spawns: { parlour: { x: 2, y: 13, dir: 'right' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(12, 8, 'bree_decoys', 'Help Nob lay the decoys'),
    cue(12, 8, 'bree_damage', 'The ruined beds'),
    inspect(22, 12, 'bree_rooms', 'Rooms for Little Folk'),
  ],
  exits: [exit(0, 13, 'ponyparlour', 'rooms')],
  ...hooks,
};

const beyond = field(40, 22, T.DOWN_GRASS, T.HEDGE);
trail(
  beyond,
  [
    [0, 14],
    [16, 14],
    [24, 11],
    [37, 11],
  ],
  1,
  T.PATH,
);
// The eaves of the Chetwood close in on the Road as it leaves the last house.
for (let y = 1; y < 21; y++)
  for (let x = 1; x < 39; x++) {
    const wild = smoothNoise(x + 3, y + 60, 3) + x / 90 + Math.abs(y - 12) / 60;
    if (beyond[y][x] === T.DOWN_GRASS && wild > 0.98 && !(x < 18 && y < 13))
      beyond[y][x] = (x * 7 + y * 3) % 5 < 3 ? T.TREE2 : T.TREE;
  }
// The road on toward Midgewater, once the hobbits have left Bree for good.
rect(beyond, 38, 10, 2, 3, T.PATH);
rect(beyond, 7, 8, 8, 1, T.HEDGEROW);
rect(beyond, 7, 3, 8, 4, T.BARN);

/** @type {import('../types.js').Zone} */
export const breeroad = {
  key: 'breeroad',
  label: 'Out of Bree · The Wild Road',
  music: 'shire',
  map: beyond,
  spawns: { west: { x: 2, y: 14, dir: 'right' }, east: { x: 37, y: 11, dir: 'left' } },
  npcs: [],
  doors: [],
  signs: [],
  interactions: [
    cue(11, 13, 'bree_depart', 'Leave Bree with the company'),
    inspect(35, 11, 'bree_horizon', 'The road ahead'),
  ],
  exits: [
    exit(0, 14, 'bree', 'east'),
    exit(39, 11, 'midgewater', 'west', 'chapter4Complete', 'Leave Bree properly first.'),
  ],
  ...hooks,
};

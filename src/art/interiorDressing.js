// What makes a room lived in. The maps say where the walls and tables are; this
// lays the rugs, sets the tables and stands things against the walls.
//
// Everything is painted once into textures: one flat layer for what lies on the
// floor or hangs on a wall, and one strip per row for what stands up in it, so
// that people pass in front of a wardrobe and never through it. Things that
// stand are on a PROP or ELF_PROP tile (solid, drawn as bare floor), or on the
// table or bed already in the map.
import { T } from '../data/tileTypes.js';
import { hash } from './relief.js';

const WOOD = { d: 0x33231a, m: 0x5e4129, l: 0x86623d, h: 0xb08a55 };
const PALE = { d: 0x6f6650, m: 0xa39878, l: 0xcfc4a0, h: 0xefe7cb };
const GOLD = 0xd9b04a;

/* ── props ────────────────────────────────────────────────────────────────
   Each takes a brush whose origin is the bottom-left corner of its tile. */
const PROPS = {
  barrel(r, n) {
    r(2, -17, 12, 17, WOOD.d);
    r(3, -16, 10, 15, WOOD.m);
    r(1, -12, 14, 7, WOOD.d);
    r(2, -12, 12, 7, WOOD.m);
    r(4, -16, 3, 15, WOOD.l);
    r(10, -15, 1, 13, WOOD.d);
    r(2, -14, 12, 1, 0x8d8a80);
    r(2, -5, 12, 1, 0x8d8a80);
    r(3, -18, 10, 2, WOOD.h);
    if (n % 2) {
      r(6, -8, 3, 2, 0xc8a84e);
      r(7, -6, 1, 2, 0xc8a84e);
    }
  },
  sacks(r) {
    r(1, -9, 8, 9, 0x6e5c3c);
    r(2, -9, 6, 8, 0xa38d5e);
    r(3, -11, 4, 3, 0x8a7549);
    r(7, -8, 8, 8, 0x5f5034);
    r(8, -8, 6, 7, 0xb59f6e);
    r(9, -10, 4, 3, 0x8a7549);
    r(3, -8, 1, 5, 0xc4ae7c);
    r(9, -7, 1, 4, 0xd2bd8a);
  },
  apples(r) {
    r(1, -9, 14, 9, WOOD.d);
    r(2, -8, 12, 3, WOOD.l);
    r(2, -4, 12, 3, WOOD.l);
    for (let i = 0; i < 6; i++) {
      r(2 + i * 2, -11 + (i % 2), 3, 3, i % 3 ? 0xb8402a : 0xc9a03a);
      r(3 + i * 2, -11 + (i % 2), 1, 1, 0xf0c890);
    }
  },
  wardrobe(r) {
    r(0, -31, 16, 31, WOOD.d);
    r(1, -30, 14, 28, WOOD.m);
    r(0, -32, 16, 3, WOOD.h);
    for (const x of [2, 9]) {
      r(x, -27, 5, 23, WOOD.l);
      r(x + 1, -26, 3, 9, WOOD.m);
      r(x + 1, -14, 3, 9, WOOD.m);
    }
    r(7, -16, 1, 2, GOLD);
    r(8, -16, 1, 2, GOLD);
  },
  washstand(r) {
    r(1, -13, 14, 13, WOOD.d);
    r(2, -11, 12, 4, WOOD.l);
    r(3, -6, 3, 6, WOOD.m);
    r(10, -6, 3, 6, WOOD.m);
    r(1, -14, 14, 3, WOOD.h);
    r(3, -18, 9, 5, 0x8a9aa0);
    r(4, -18, 7, 3, 0xdfe8e6);
    r(5, -17, 5, 1, 0x9cc0c8);
    r(12, -20, 3, 6, 0xc7cfc8);
    r(12, -20, 1, 5, 0xf0f2e8);
  },
  nightstand(r) {
    r(3, -11, 10, 11, WOOD.d);
    r(4, -10, 8, 8, WOOD.m);
    r(5, -8, 6, 3, WOOD.l);
    r(2, -12, 12, 2, WOOD.h);
    r(6, -14, 5, 2, 0xb08a3c);
    r(7, -19, 2, 6, 0xeadfb8);
    r(7, -21, 2, 2, 0xffd36a);
    r(8, -22, 1, 1, 0xfff2b8);
  },
  chest(r) {
    r(0, -11, 16, 11, WOOD.d);
    r(1, -10, 14, 4, WOOD.l);
    r(1, -5, 14, 4, WOOD.m);
    r(1, -11, 14, 1, WOOD.h);
    r(3, -11, 1, 11, 0x9a8a5a);
    r(12, -11, 1, 11, 0x9a8a5a);
    r(7, -7, 2, 3, GOLD);
  },
  drawers(r) {
    r(0, -19, 16, 19, WOOD.d);
    for (const y of [-17, -11, -5]) {
      r(1, y, 14, 5, WOOD.l);
      r(1, y + 4, 14, 1, WOOD.m);
      r(4, y + 2, 2, 1, GOLD);
      r(10, y + 2, 2, 1, GOLD);
    }
    r(0, -20, 16, 2, WOOD.h);
    // A jug of late flowers.
    r(6, -25, 5, 5, 0x6d86a0);
    r(6, -25, 1, 5, 0xa8c0d0);
    for (const [x, y, c] of [[4, -29, 0xe0a83a], [8, -31, 0xd8604a], [11, -28, 0xe9d79a]]) {
      r(x + 1, y + 2, 1, 3, 0x4f6b35);
      r(x, y, 3, 2, c);
    }
  },
  dresser(r) {
    r(0, -34, 16, 34, WOOD.d);
    r(1, -33, 14, 18, 0x40301f);
    for (const y of [-27, -20]) r(1, y, 14, 2, WOOD.h);
    for (let i = 0; i < 3; i++) {
      r(2 + i * 4, -32, 4, 5, 0xb9c4c2);
      r(3 + i * 4, -31, 2, 3, 0x7f97a8);
      r(2 + i * 4, -24, 3, 4, i % 2 ? 0xa8703a : 0xd2c39a);
    }
    r(1, -14, 14, 12, WOOD.m);
    r(2, -12, 5, 9, WOOD.l);
    r(9, -12, 5, 9, WOOD.l);
    r(0, -16, 16, 2, WOOD.h);
  },
  bookcase(r, n) {
    r(0, -34, 16, 34, WOOD.d);
    r(0, -35, 16, 2, WOOD.h);
    const spine = [0x7a3a2c, 0x3d5f58, 0xa98b45, 0x4a4a72, 0x6b7a45, 0xb9a77a];
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = -26 + shelf * 8;
      for (let i = 0; i < 7; i++) {
        const tall = 5 + ((n * 3 + i * 5 + shelf) % 3);
        if ((n + i * 3 + shelf * 5) % 11 === 0) continue;
        r(1 + i * 2, y - tall, 2, tall, spine[(n + i * 2 + shelf) % 6]);
        r(1 + i * 2, y - tall + 1, 1, 1, 0xe0cf9a);
      }
      r(0, y, 16, 1, WOOD.h);
    }
  },
  stool(r) {
    r(3, -7, 10, 3, WOOD.h);
    r(3, -4, 10, 1, WOOD.d);
    r(4, -3, 2, 3, WOOD.m);
    r(10, -3, 2, 3, WOOD.m);
  },
  armchair(r) {
    r(1, -20, 14, 20, 0x3c1f1a);
    r(2, -19, 12, 11, 0x7c3a30);
    r(3, -18, 10, 2, 0xa65a48);
    r(1, -10, 3, 9, 0x8f4638);
    r(12, -10, 3, 9, 0x8f4638);
    r(4, -9, 8, 5, 0xa65a48);
    r(4, -9, 8, 1, 0xc97e64);
    r(2, -1, 2, 1, WOOD.d);
    r(12, -1, 2, 1, WOOD.d);
  },
  woodpile(r) {
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 4 - (y === 2 ? 1 : 0); x++) {
        r(x * 4 + (y === 2 ? 2 : 0), -4 - y * 4, 4, 4, WOOD.d);
        r(x * 4 + (y === 2 ? 2 : 0), -4 - y * 4, 3, 3, 0xb08a55);
        r(x * 4 + 1 + (y === 2 ? 2 : 0), -3 - y * 4, 1, 1, WOOD.m);
      }
  },
  /* Rivendell */
  vase(r, n) {
    r(4, -12, 8, 12, PALE.d);
    r(5, -11, 6, 10, PALE.l);
    r(5, -11, 2, 9, PALE.h);
    r(4, -8, 8, 2, 0x6f8f9c);
    r(6, -14, 4, 3, PALE.m);
    // Boughs of beech, still gold, arching out of the urn.
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1,
        t = (i >> 1) / 8;
      r(Math.round(7 + side * t * 8), Math.round(-15 - Math.sin(t * 2.4) * 15), 2, 2, 0x6b5030);
      r(
        Math.round(6 + side * t * 8 + hash(i, n, 3) * 4),
        Math.round(-17 - Math.sin(t * 2.4) * 15),
        3,
        2,
        [0xd4b040, 0xe9d068, 0xc98132][i % 3],
      );
    }
  },
  harp(r) {
    r(3, -2, 11, 2, 0x6b5030);
    r(3, -30, 2, 29, 0xb08a3c);
    r(3, -30, 1, 29, 0xe6c873);
    for (let i = 0; i < 10; i++) r(4 + i, -31 + Math.round(Math.sin(i / 3) * 3) + (i >> 1), 2, 3, 0xd9b04a);
    for (let i = 0; i < 11; i++) r(13 - i, -24 + i * 2, 2, 3, 0xb08a3c);
    for (let i = 0; i < 5; i++) r(6 + i * 2, -27 + i, 1, 21 - i * 4, 0xf5eed2);
  },
  cushions(r) {
    r(0, -6, 9, 6, 0x35466b);
    r(1, -6, 7, 4, 0x54699a);
    r(2, -5, 5, 1, 0x7d92bf);
    r(7, -5, 9, 5, 0x5a3040);
    r(8, -5, 7, 3, 0x8c4a5c);
    r(9, -4, 5, 1, 0xb87488);
  },
  elfchair(r) {
    r(3, -25, 10, 25, PALE.d);
    r(4, -24, 8, 15, PALE.l);
    r(6, -22, 4, 11, 0x5f7f8f);
    r(7, -21, 1, 9, 0x8fb0bc);
    r(4, -27, 8, 2, PALE.h);
    r(7, -29, 2, 2, GOLD);
    r(3, -9, 10, 4, PALE.h);
    r(3, -5, 2, 5, PALE.m);
    r(11, -5, 2, 5, PALE.m);
  },
  // A high-backed bench drawn up to the fire, seen from its side.
  settle(r) {
    r(1, -1, 15, 2, 0x241608, 0.4);
    r(11, -26, 4, 26, 0x4c331d);
    r(11, -26, 3, 25, 0x8a6236);
    r(11, -26, 1, 25, 0xb88a52);
    r(10, -28, 6, 3, 0xc9a05e);
    r(1, -10, 11, 3, 0xb88a52);
    r(1, -8, 11, 3, 0x6b4826);
    r(2, -12, 9, 3, 0x7a3a34);
    r(2, -12, 9, 1, 0xa85c50);
    r(1, -6, 2, 6, 0x6b4826);
    r(1, -17, 2, 8, 0x8a6236);
    r(1, -18, 11, 2, 0xb88a52);
  },
  elfshelf(r, n) {
    r(0, -36, 16, 36, PALE.d);
    r(1, -34, 14, 32, 0x5a4a35);
    r(0, -37, 16, 3, PALE.h);
    r(7, -39, 2, 2, GOLD);
    const spine = [0x3d5f58, 0x7a3a2c, 0x44597c, 0xa98b45, 0x6a7a55, 0xcbbd92];
    for (let shelf = 0; shelf < 4; shelf++) {
      const y = -26 + shelf * 8;
      for (let i = 0; i < 6; i++) {
        const tall = 5 + ((n + i * 7 + shelf * 3) % 3);
        r(2 + i * 2, y - tall, 2, tall, spine[(n * 2 + i + shelf * 2) % 6]);
        r(2 + i * 2, y - tall + 1, 1, 1, 0xf0dfa0);
      }
      r(1, y, 14, 1, PALE.m);
    }
  },
  desk(r) {
    r(0, -14, 16, 14, PALE.d);
    r(1, -8, 4, 7, PALE.l);
    r(11, -8, 4, 7, PALE.l);
    r(0, -15, 16, 5, PALE.l);
    r(0, -15, 16, 1, PALE.h);
    // Papers on papers, a red book open on top, a quill in its pot.
    r(1, -17, 7, 4, 0xe6dcbc);
    r(3, -18, 6, 3, 0xf4ecd2);
    r(6, -16, 7, 3, 0x8a2c22);
    r(7, -17, 5, 3, 0xf4ecd2);
    r(9, -17, 1, 3, 0xb9a77a);
    r(13, -18, 2, 3, 0x2a2a34);
    r(14, -24, 1, 7, 0xf4f1e2);
  },
};

/* ── furnishings that sit on tiles the maps already have ────────────────── */

// A bed a hobbit could be comfortable in: two tiles long, quilted in squares.
function bed(r, { frame, quilt, elf }) {
  r(-2, -22, 20, 36, frame.d);
  r(-1, -20, 18, 32, 0xe9e0c4);
  r(-2, -26, 20, 7, frame.m);
  r(-2, -26, 20, 2, frame.h);
  if (elf) {
    r(2, -29, 12, 3, frame.l);
    r(7, -31, 2, 2, GOLD);
  } else {
    r(-3, -27, 3, 8, frame.l);
    r(16, -27, 3, 8, frame.l);
  }
  r(1, -18, 14, 6, 0xfaf5e2);
  r(1, -13, 14, 1, 0xc8bd9e);
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 6; x++) r(-1 + x * 3, -9 + y * 4, 3, 4, quilt[(x + y * 2) % quilt.length]);
  r(-1, -10, 18, 2, 0xf4ecd2);
  for (let x = 0; x < 6; x++) r(-1 + x * 3, 10, 2, 1, quilt[0]);
  r(-2, 11, 20, 4, frame.m);
  r(-2, 11, 20, 1, frame.h);
}

function rug(r, x, y, w, h, [edge, field, thread]) {
  r(x, y, w, h, edge);
  r(x + 2, y + 2, w - 4, h - 4, thread);
  r(x + 3, y + 3, w - 6, h - 6, edge);
  r(x + 5, y + 5, w - 10, h - 10, field);
  for (let i = x + 10; i < x + w - 9; i += 12)
    for (let j = y + 10; j < y + h - 7; j += 11) {
      r(i, j, 3, 1, thread);
      r(i + 1, j - 1, 1, 3, thread);
    }
  for (let j = y; j < y + h; j += 3) {
    r(x - 2, j, 2, 1, thread);
    r(x + w, j, 2, 1, thread);
  }
}

// The star of eight points: four long rays and four short.
function star(r, x, y, n, c) {
  for (let i = 0; i <= n; i++) {
    const w = i < n / 3 ? 2 : 1;
    for (const d of [-1, 1]) {
      r(x + (w === 2 ? -1 : 0), y + d * i, w, 1, c);
      r(x + d * i, y + (w === 2 ? -1 : 0), 1, w, c);
      if (i < n * 0.62) {
        r(x + d * i, y + i, 1, 1, c);
        r(x + d * i, y - i, 1, 1, c);
      }
    }
  }
}

const place = (r, x, y) => {
  r(x - 4, y - 2, 8, 4, 0x8d8468);
  r(x - 3, y - 3, 7, 4, 0xe2d8b4);
  r(x - 1, y - 2, 3, 2, 0xb8743a);
};
const mug = (r, x, y) => {
  r(x, y - 4, 4, 5, 0x4a3524);
  r(x + 1, y - 4, 2, 4, 0x9a7244);
  r(x, y - 5, 4, 2, 0xf4ecd2);
};
const candle = (r, x, y) => {
  r(x - 1, y, 4, 1, 0xb08a3c);
  r(x, y - 5, 2, 5, 0xf0e6c8);
  r(x, y - 7, 2, 2, 0xffd36a);
};

// Round windows get curtains, and what light there is falls on the boards.
function curtains(r, tx, ty, colour, light) {
  const x = tx * 16,
    y = ty * 16;
  r(x - 5, y - 1, 26, 2, WOOD.h);
  r(x - 4, y + 1, 4, 14, colour);
  r(x + 16, y + 1, 4, 14, colour);
  r(x - 4, y + 1, 1, 14, 0xffffff, 0.18);
  r(x + 16, y + 1, 1, 14, 0xffffff, 0.18);
  r(x - 1, y + 18, 18, 20, light, 0.09);
  r(x + 2, y + 24, 14, 20, light, 0.07);
}

const QUILT = [0x7c3a3a, 0x9c5a44, 0xb98a54, 0x5c6a4a];

/* ── the rooms ────────────────────────────────────────────────────────────
   floor(r): flat work in world pixels.  props: [kind, tileX, tileY].       */
/** @type {Record<string, any>} */
export const ROOMS = {
  ponycommon: {
    floor(r) {
      rug(r, 160, 146, 144, 60, [0x4a2420, 0x74382c, 0xb99558]);
      // The great chimney-breast of field stone, with a stag's head over it.
      r(188, 14, 88, 52, 0x2d261f);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++)
          r(190 + x * 11 - (y % 2) * 4, 16 + y * 6, 10, 5, [0x6e6558, 0x7d7465, 0x5f574b][(x * 3 + y) % 3]);
      r(184, 56, 96, 5, WOOD.d);
      r(184, 55, 96, 3, WOOD.h);
      for (const x of [192, 204, 258, 268]) mug(r, x, 54);
      r(228, 34, 8, 11, 0x6b4a30);
      r(230, 44, 4, 4, 0x3a281c);
      for (const d of [-1, 1]) {
        r(231 + d * 6, 28, 2, 8, 0xc9b891);
        r(231 + d * 9, 24, 2, 8, 0xc9b891);
        r(231 + d * 12, 26, 2, 4, 0xc9b891);
      }
      // Pegs with travellers' cloaks, and a board of chalked reckonings.
      for (const [x, c] of [[322, 0x4d5c43], [336, 0x6a4a35], [350, 0x3e4a5c]]) {
        r(x, 17, 9, 14, c);
        r(x + 1, 17, 2, 13, 0xffffff, 0.14);
        r(x + 4, 15, 1, 3, WOOD.h);
      }
      r(110, 15, 26, 14, WOOD.h);
      r(112, 17, 22, 10, 0x25302b);
      for (const y of [19, 22, 25]) r(114, y, 9 + (y % 3) * 4, 1, 0xd8dccb);
      curtains(r, 5, 1, 0x6b3a30, 0xa8bcd8);
      curtains(r, 23, 1, 0x6b3a30, 0xa8bcd8);
      // Stools drawn up wherever the talk is.
      for (const [x, y] of [[88, 152], [232, 136], [328, 152], [104, 250], [312, 250], [216, 136]]) {
        r(x - 5, y - 3, 10, 5, WOOD.d);
        r(x - 5, y - 4, 10, 4, WOOD.h);
      }
      for (const [x, y] of [[70, 230], [260, 300], [420, 250], [150, 320], [380, 180]]) {
        r(x, y, 7, 1, 0xb59f5e, 0.6);
        r(x + 4, y + 2, 5, 1, 0xb59f5e, 0.5);
      }
    },
    props: [
      ['barrel', 1, 2], ['barrel', 2, 2], ['barrel', 9, 2], ['dresser', 10, 2],
      ['barrel', 27, 2], ['barrel', 28, 2], ['sacks', 28, 3], ['woodpile', 17, 3],
      ['chest', 28, 11], ['apples', 28, 12], ['barrel', 1, 12], ['sacks', 1, 13],
      ['drawers', 2, 21], ['stool', 5, 21], ['wardrobe', 22, 21], ['barrel', 27, 21], ['barrel', 28, 21],
    ],
  },
  ponyparlour: {
    floor(r) {
      r(116, 14, 72, 20, 0x2d261f);
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 7; x++)
          r(118 + x * 10 - (y % 2) * 3, 15 + y * 6, 9, 5, [0x6e6558, 0x7d7465, 0x5f574b][(x + y * 2) % 3]);
      r(112, 28, 80, 3, WOOD.h);
      candle(r, 122, 27);
      candle(r, 178, 27);
      r(146, 19, 11, 8, 0xb08a3c);
      r(148, 20, 7, 6, 0xf0e6c8);
      curtains(r, 4, 1, 0x4d5c43, 0xa8bcd8);
      curtains(r, 14, 1, 0x4d5c43, 0xa8bcd8);
      rug(r, 84, 138, 106, 42, [0x33443c, 0x4c6352, 0xb99558]);
    },
    props: [
      ['dresser', 1, 2], ['washstand', 2, 2], ['bookcase', 16, 2], ['woodpile', 11, 2],
      ['nightstand', 16, 6], ['drawers', 1, 6], ['chest', 5, 13], ['armchair', 10, 13], ['barrel', 16, 13],
    ],
  },
  ponyrooms: {
    floor(r) {
      for (const x of [5, 10, 15, 20]) {
        curtains(r, x, 1, 0x4a5a78, 0xa8bcd8);
        rug(r, x * 16 - 8, 104, 32, 22, [0x33443c, 0x5c7560, 0xd0b070]);
      }
      rug(r, 144, 182, 128, 52, [0x4a2420, 0x7c4236, 0xc8a464]);
      r(24, 15, 22, 14, WOOD.h);
      r(26, 17, 18, 10, 0x7f9a8c);
      r(28, 22, 14, 5, 0x55704c);
      r(36, 19, 3, 2, 0xe9d79a);
    },
    props: [
      ['nightstand', 7, 4], ['nightstand', 12, 4], ['nightstand', 17, 4], ['nightstand', 22, 4],
      ['wardrobe', 1, 2], ['chest', 2, 2], ['washstand', 24, 2], ['drawers', 23, 2],
      ['bookcase', 24, 8], ['armchair', 24, 14], ['chest', 6, 16], ['drawers', 11, 16],
      ['washstand', 14, 16], ['wardrobe', 19, 16], ['woodpile', 24, 16],
    ],
    bed: { frame: WOOD, quilt: QUILT },
  },
  rivendellroom: {
    floor(r) {
      rug(r, 60, 122, 56, 44, [0x2f4560, 0x4a6a88, 0xd9c27a]);
      rug(r, 286, 116, 60, 44, [0x5a2c28, 0x8a4a3a, 0xd9c27a]);
      r(192, 0, 32, 224, 0x2f4560, 0.55);
      r(194, 0, 1, 224, 0xd9c27a);
      r(221, 0, 1, 224, 0xd9c27a);
      // Woven hangings on Frodo's wall; on Bilbo's, only more maps.
      for (const [x, c] of [[66, 0x44597c], [130, 0x5c7560]]) {
        r(x, 40, 14, 22, c);
        r(x, 40, 14, 1, GOLD);
        star(r, x + 7, 51, 5, 0xe6d9a8);
        for (let i = 0; i < 5; i++) r(x + i * 3, 62, 2, 2, GOLD);
      }
      r(352, 48, 15, 11, 0xd8c79c);
      r(354, 51, 6, 1, 0x7a6038);
      r(358, 54, 7, 1, 0x7a6038);
      r(355, 56, 4, 1, 0x7a2c22);
      // Bilbo's floor has overflowed from his desk.
      for (const [x, y, c] of [[276, 100, 0x7a3a2c], [282, 103, 0x3d5f58], [352, 104, 0xa98b45], [262, 158, 0x44597c]]) {
        r(x, y, 8, 5, 0x3a2c1e);
        r(x, y - 1, 8, 4, c);
        r(x + 1, y + 2, 7, 1, 0xf0e6c8);
      }
      for (const [x, y] of [[300, 104], [312, 164], [340, 160], [268, 128]]) r(x, y, 6, 4, 0xe9dfc0);
    },
    props: [
      ['nightstand', 2, 5], ['elfchair', 7, 9], ['vase', 9, 4], ['vase', 2, 10], ['elfshelf', 9, 10],
      ['desk', 21, 5], ['elfshelf', 16, 4], ['elfshelf', 16, 10], ['elfchair', 22, 10], ['cushions', 20, 10],
    ],
    bed: { frame: PALE, quilt: [0x44597c, 0x5c7a9c, 0x8aa6b8, 0x5c7560], elf: true },
  },
  rivendellhall: {
    floor(r) {
      // A long runner from the door to the high table, crossed by a great star.
      r(232, 144, 48, 208, 0x2f4560);
      r(234, 144, 1, 208, 0xd9c27a);
      r(277, 144, 1, 208, 0xd9c27a);
      for (let y = 152; y < 344; y += 16) {
        r(254, y, 4, 8, 0x4a6a88);
        r(252, y + 2, 8, 4, 0x4a6a88);
        r(255, y + 3, 2, 2, 0xe6d9a8);
      }
      for (let i = 0; i < 26; i++) {
        const k = 26 - i;
        const w = Math.max(1, Math.round(k / 6));
        r(256 - w, 216 - i, w * 2, 1, 0xe6d9a8);
        r(256 - w, 216 + i, w * 2, 1, 0xe6d9a8);
        r(256 - i, 216 - w, 1, w * 2, 0xe6d9a8);
        r(256 + i, 216 - w, 1, w * 2, 0xe6d9a8);
      }
      rug(r, 50, 190, 46, 100, [0x5a2420, 0x8a3a30, 0xd9b04a]);
      // Hangings between the lamps: leaf, star and river.
      for (const [x, c, d] of [[80, 0x44597c, 0], [120, 0x5c7560, 1], [360, 0x5c7560, 1], [408, 0x44597c, 0]]) {
        r(x, 34, 22, 28, 0x3a2c1e);
        r(x + 1, 34, 20, 27, c);
        r(x + 1, 34, 20, 2, GOLD);
        if (d)
          for (let i = 0; i < 5; i++) {
            r(x + 10, 40 + i * 4, 2, 4, 0xc9d8a0);
            r(x + 5 + i, 42 + i * 3, 4, 2, 0xa9bd84);
            r(x + 13 - i, 42 + i * 3, 4, 2, 0xa9bd84);
          }
        else {
          star(r, x + 11, 47, 8, 0xf0e6c8);
        }
        for (let i = 0; i < 5; i++) r(x + 1 + i * 4, 61, 3, 2, GOLD);
      }
      // The canopy above the lady's chair, at the middle of the board.
      r(230, 34, 36, 4, 0xd9b04a);
      r(232, 38, 32, 24, 0x54406c);
      for (let i = 0; i < 8; i++) r(232 + i * 4, 38, 1, 24, i % 2 ? 0x6c5688 : 0x43325a);
      for (const [x, y] of [[238, 43], [249, 48], [257, 42], [242, 54], [255, 56]]) r(x, y, 2, 2, 0xf0e6c8);
    },
    props: [
      ['vase', 9, 4], ['vase', 22, 4], ['vase', 27, 7], ['vase', 28, 19], ['vase', 3, 19],
      ['harp', 8, 14], ['cushions', 7, 17], ['cushions', 6, 12], ['elfchair', 27, 14], ['elfshelf', 27, 4],
      ['elfchair', 27, 17], ['settle', 4, 13], ['settle', 4, 16],
    ],
  },
  crickhollowhouse: { floor() {}, props: [], sides: true, bed: { frame: WOOD, quilt: QUILT } },
  tomhouse: {
    floor() {},
    props: [],
    sides: true,
    bed: { frame: WOOD, quilt: [0x4f6b45, 0x8aa06a, 0xd9c27a, 0x5f7d8a] },
  },
};

// The wall tile is a wall seen face-on. Stacked up the side of a room it reads
// as piano keys, so side walls are repainted as plaster behind timber posts.
function sideWalls(r, map) {
  const wall = (x, y) => map[y]?.[x] === T.WALL;
  map.forEach((row, y) =>
    row.forEach((_, x) => {
      if (!wall(x, y) || !wall(x, y - 1) || !wall(x, y + 1)) return;
      const inward = map[y][x + 1] === T.VOID ? 0 : 12;
      r(x * 16, y * 16, 16, 16, 0xbfae86);
      r(x * 16 + 3, y * 16, 4, 16, 0xcfc09a);
      r(x * 16 + inward, y * 16, 4, 16, WOOD.d);
      r(x * 16 + inward, y * 16, 2, 16, WOOD.l);
      if (y % 4 === 0) {
        r(x * 16, y * 16, 16, 4, WOOD.d);
        r(x * 16, y * 16, 16, 2, WOOD.l);
      }
    }),
  );
}

/** Tiles this module's props need, so a test can prove each one is solid. */
export const propTiles = (zone) => (ROOMS[zone]?.props ?? []).map(([, x, y]) => [x, y]);

function dressTables(r, row, map) {
  map[row].forEach((tile, x) => {
    if (tile === T.TABLE && map[row][x - 1] !== T.TABLE) {
      let n = 1;
      while (map[row][x + n] === T.TABLE) n++;
      place(r, x * 16 + 7, row * 16 + 6);
      mug(r, x * 16 + 14, row * 16 + 7);
      if (n > 1) {
        candle(r, x * 16 + n * 8, row * 16 + 5);
        if (n > 2) place(r, x * 16 + n * 8 + 10, row * 16 + 6);
      }
    }
  });
}

/** @param {any} s the scene */
export function drawInteriorDressing(s) {
  const room = ROOMS[s.zoneKey];
  if (!room) return;
  const map = s.zone.map;
  // Each layer is only as tall as it needs to be: a room is ten or a dozen of
  // them, and a full-map sheet apiece is a lot of empty pixels to blend.
  const paint = (key, depth, draw, top = 0, height = map.length * 16) => {
    if (!s.textures.exists(key)) {
      const g = s.make.graphics({ x: 0, y: 0, add: false });
      draw((x, y, w, h, c, a = 1) => g.fillStyle(c, a).fillRect(x, y - top, w, h));
      g.generateTexture(key, map[0].length * 16, height);
      g.destroy();
    }
    s.add.image(0, top, key).setOrigin(0).setDepth(depth);
  };
  const key = `dressing-${s.zoneKey}`;
  paint(`${key}-floor`, 2, (r) => {
    room.floor(r);
    if (room.sides) sideWalls(r, map);
  });
  for (let row = 0; row < map.length; row++) {
    const props = room.props.filter(([, , y]) => y === row);
    const beds = room.bed ? map[row].flatMap((t, x) => (t === T.BED ? [x] : [])) : [];
    const tables = s.zoneKey.startsWith('pony') && map[row].includes(T.TABLE);
    if (!props.length && !beds.length && !tables) continue;
    // Tables are drawn at their row's foot by breeTerrain; ours sit just over.
    const band = (r) => {
      const at = (x) => (dx, dy, w, h, c, a) => r(x * 16 + dx, (row + 1) * 16 + dy, w, h, c, a);
      for (const x of beds) bed(at(x), room.bed);
      for (const [kind, x] of props) {
        r(x * 16, (row + 1) * 16 - 2, 16, 3, 0x120c07, 0.35);
        PROPS[kind](at(x), x * 7 + row * 3);
      }
      if (tables) dressTables(r, row, map);
    };
    paint(`${key}-${row}`, row * 16 + 12, band, (row - 3) * 16, 5 * 16);
  }
}

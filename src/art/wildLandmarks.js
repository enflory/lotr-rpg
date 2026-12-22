// Buildings and figures the wild country is remembered for. Each one stands on
// colliders already in its map, is drawn upward from its southern edge, and is
// given that edge's depth, so walking in front of it and behind it both work.
import { T } from '../data/tileTypes.js';
import { hash } from './relief.js';

/** A brush in world pixels, so every painter can say `r(x, y, w, h, colour)`. */
const brush = (g) => (x, y, w, h, c, a = 1) => g.fillStyle(c, a).fillRect(x, y, w, h);

function glow(s, x, y, w, h, colour, alpha, depth) {
  const e = s.add.ellipse(x, y, w, h, colour, alpha).setDepth(depth);
  s.tweens.add({ targets: e, alpha: alpha * 0.55, duration: 1900 + (x % 7) * 90, yoyo: true, repeat: -1 });
  return e;
}

// Chimney smoke: a few soft squares that rise, spread and go out.
function smoke(s, x, y, depth) {
  for (let i = 0; i < 5; i++) {
    const puff = s.add.rectangle(x, y, 3, 3, 0xd8d6c8, 0.45).setDepth(depth);
    s.tweens.add({
      targets: puff,
      x: x + 12 + i * 2,
      y: y - 30,
      scale: 2.4,
      alpha: 0,
      duration: 4200,
      delay: i * 840,
      repeat: -1,
    });
  }
}

/** Under the hill: a long low house of stone and thatch, every window alight. */
function tomsHouse(s) {
  const left = 23 * 16,
    foot = 13 * 16,
    w = 11 * 16;
  const g = s.add.graphics().setDepth(foot - 6);
  const r = brush(g);
  // Walls of grey field-stone, laid in uneven courses.
  r(left, foot - 26, w, 26, 0x6d6a5c);
  for (let y = 0; y < 5; y++)
    for (let x = (y % 2) * 5; x < w - 3; x += 11) {
      const wide = Math.min(9 + Math.round(hash(x, y, 5) * 4), w - x - 1);
      r(left + x, foot - 25 + y * 5, wide, 4, [0x8d8a78, 0x9b9784, 0x807d6c][(x + y * 3) % 3]);
      r(left + x, foot - 25 + y * 5, wide, 1, 0xb1ad98);
    }
  r(left, foot - 3, w, 3, 0x57604a);
  // Thatch in soft layers, rounded at both ends and overhanging the wall.
  for (let y = 0; y < 42; y += 3) {
    const inset = Math.max(-4, Math.round(15 - y * 0.62));
    const tone = [0x9c8450, 0xa98f58, 0xb39a61][(y / 3) % 3];
    r(left + inset, foot - 66 + y, w - inset * 2, 3, tone);
    for (let x = inset; x < w - inset; x += 5) {
      const n = Math.round((hash(x, y, 9) + 0.5) * 3);
      r(left + x + n, foot - 66 + y, 1, 3, n > 1 ? 0xc9b277 : 0x85703f);
    }
  }
  r(left + 15, foot - 68, w - 30, 3, 0xcdb87f);
  for (let x = 17; x < w - 18; x += 8) r(left + x, foot - 66, 4, 2, 0x7a6538);
  r(left - 4, foot - 26, w + 8, 3, 0x6b5831);
  r(left - 2, foot - 23, w + 4, 2, 0x3f3c33);
  // A stone chimney at the hearth end.
  r(left + 30, foot - 82, 13, 24, 0x77735f);
  r(left + 30, foot - 82, 4, 24, 0xa39e88);
  r(left + 28, foot - 84, 17, 3, 0xb4af98);
  // Windows, each with a box of nasturtiums and beans under it.
  for (const x of [16, 44, 116, 146]) {
    r(left + x - 2, foot - 21, 17, 14, 0x4b3a26);
    r(left + x, foot - 19, 13, 10, 0xe9b45a);
    r(left + x + 1, foot - 18, 11, 6, 0xffdf92);
    r(left + x + 6, foot - 19, 1, 10, 0x6a5031);
    r(left + x, foot - 15, 13, 1, 0x6a5031);
    r(left + x - 3, foot - 7, 19, 3, 0x7b5c36);
    for (let i = 0; i < 6; i++) {
      r(left + x - 2 + i * 3, foot - 9, 2, 3, 0x4f7d36);
      r(left + x - 2 + i * 3, foot - 10, 2, 1, [0xe2762c, 0xf0b43c, 0xd9503c][i % 3]);
    }
    glow(s, left + x + 6, foot + 8, 30, 12, 0xffcf7a, 0.16, 3);
  }
  // The door stands open at evening, and the light comes out to meet you.
  const d = left + 5 * 16;
  r(d - 4, foot - 25, 24, 25, 0x57452c);
  r(d - 2, foot - 23, 20, 23, 0x8a6b40);
  r(d, foot - 21, 16, 21, 0xf2bd62);
  r(d + 2, foot - 18, 12, 18, 0xffe4a0);
  r(d - 3, foot - 2, 22, 2, 0xc9c4ac);
  glow(s, d + 8, foot + 14, 44, 26, 0xffdc92, 0.22, 3);
  // Roses about the porch.
  for (let i = 0; i < 11; i++) {
    const x = d - 7 + (i % 2 ? 26 : 0) + Math.round(hash(i, 4, 3) * 4);
    r(x, foot - 4 - i * 2, 4, 3, 0x3d6a2f);
    if (i % 3 === 0) r(x + 1, foot - 4 - i * 2, 2, 2, 0xe9a3b0);
  }
  smoke(s, left + 36, foot - 86, foot + 40);
}

/** The Last Homely House: a long hall with gables, and lamps in every window. */
function homelyHouse(s) {
  const key = 'landmark-homely-house';
  const left = 16 * 16,
    w = 28 * 16,
    foot = 18 * 16,
    top = 10 * 16;
  if (!s.textures.exists(key)) {
    const g = s.make.graphics({ x: 0, y: 0, add: false });
    const r = brush(g);
    const f = foot - top; // local foot line
    const wall = 40;
    const stone = [0x8f866c, 0xb0a687, 0xcabf9d, 0xddd4b4, 0xeee7cc];
    const roof = [0x2f4a48, 0x3c5d59, 0x4b706a, 0x5f867d, 0x7da296];
    // Walls: pale dressed stone, warm where the lamps catch it.
    r(0, f - wall, w, wall, stone[2]);
    for (let y = 0; y < wall; y += 6) {
      r(0, f - wall + y, w, 1, stone[1]);
      for (let x = (y % 12 ? 9 : 0); x < w; x += 18) r(x, f - wall + y, 1, 6, stone[1]);
    }
    r(0, f - 5, w, 5, stone[1]);
    r(0, f - 6, w, 1, stone[4]);
    r(0, f - wall, w, 5, stone[0]);
    // Tall pointed windows between the pillars of the colonnade.
    const arch = (x, tall, wide) => {
      const y = f - 8 - tall;
      r(x - 2, y - 2, wide + 4, tall + 4, stone[4]);
      r(x + 1, y - 5, wide - 2, 4, stone[4]);
      r(x, y, wide, tall, 0x7a5a30);
      r(x + 2, y - 3, wide - 4, 4, 0x7a5a30);
      r(x + 1, y + 1, wide - 2, tall - 2, 0xf0be68);
      r(x + 2, y + 2, wide - 4, tall - 7, 0xffe6a6);
      r(x + (wide >> 1), y - 2, 1, tall + 2, 0x9a7b48);
      r(x + 1, y + (tall >> 1), wide - 2, 1, 0x9a7b48);
    };
    for (let bay = 0; bay < 7; bay++) {
      const x = bay * 64 + 24;
      // Bays with a door in them leave the ground floor to the door.
      if (![2, 4].includes(bay)) {
        arch(x, 21, 9);
        arch(x + 19, 21, 9);
      }
    }
    // Roof: long slate-green slope, shingled, with a pale ridge.
    const slope = 54;
    for (let y = 0; y < slope; y += 3) {
      const inset = Math.max(0, 13 - Math.floor(y / 3));
      r(inset, f - wall - slope + y, w - inset * 2, 3, roof[y < 12 ? 3 : y < 33 ? 2 : 1]);
      r(inset, f - wall - slope + y + 2, w - inset * 2, 1, roof[0]);
      for (let x = inset + (y % 6 ? 5 : 0); x < w - inset; x += 10)
        r(x, f - wall - slope + y, 1, 2, hash(x, y, 3) > 0.1 ? roof[4] : roof[1]);
    }
    r(13, f - wall - slope - 1, w - 26, 2, 0xc9d8c4);
    r(0, f - wall - 3, w, 4, stone[4]);
    r(0, f - wall + 1, w, 2, stone[0]);
    // Three gables: one over each door, and the high one of the hall between.
    const gable = (cx, half, rise) => {
      const y0 = f - wall - 2;
      for (let i = 0; i < rise; i++) {
        const k = Math.round(half * (1 - i / rise));
        r(cx - k, y0 - i, k * 2, 1, stone[i % 7 === 0 ? 2 : 3]);
        r(cx - k - 4, y0 - i, 5, 1, roof[3]);
        r(cx - k - 4, y0 - i, 1, 1, roof[4]);
        r(cx + k - 1, y0 - i, 5, 1, roof[1]);
      }
      r(cx - 2, y0 - rise - 9, 3, 12, stone[4]);
      r(cx - 1, y0 - rise - 13, 1, 5, 0xd9b04a);
      const wy = y0 - Math.round(rise * 0.5);
      r(cx - 6, wy - 4, 12, 14, stone[1]);
      r(cx - 4, wy - 6, 8, 3, stone[1]);
      r(cx - 4, wy - 3, 8, 12, 0xf0be68);
      r(cx - 3, wy - 2, 6, 7, 0xffe6a6);
      r(cx, wy - 5, 1, 14, 0x9a7b48);
    };
    gable(10 * 16 + 8, 30, 38);
    gable(18 * 16 + 8, 30, 38);
    gable(14 * 16 + 8, 26, 54);
    // Doors of carved oak under a round arch.
    for (const tx of [10, 18]) {
      const x = tx * 16;
      r(x - 7, f - 33, 30, 33, stone[4]);
      r(x - 3, f - 36, 22, 4, stone[4]);
      r(x - 4, f - 30, 24, 30, 0x4d3520);
      r(x - 1, f - 33, 18, 4, 0x4d3520);
      r(x - 2, f - 29, 20, 29, 0x805a34);
      r(x + 7, f - 31, 2, 31, 0x4d3520);
      for (const dx of [1, 12]) {
        r(x + dx, f - 26, 4, 20, 0x9a7244);
        r(x + dx + 1, f - 24, 1, 16, 0xd9b04a);
      }
      r(x + 5, f - 14, 1, 3, 0xf0d070);
      r(x + 10, f - 14, 1, 3, 0xf0d070);
    }
    // Ivy, gone red and gold with the year, climbs the western end.
    for (let i = 0; i < 150; i++) {
      const u = hash(i, 3, 41) + 0.5,
        v = hash(3, i, 43) + 0.5;
      if (v > 1.15 - u * 1.1) continue;
      const x = Math.round(u * 60),
        y = f - 4 - Math.round(v * 62);
      r(x, y, 3, 2, [0x7d3a22, 0x9c4a25, 0xb8642a, 0x4f6b35][i % 4]);
      if (i % 5 === 0) r(x + 1, y, 1, 1, 0xe0a83a);
    }
    g.generateTexture(key, w, f);
    g.destroy();
  }
  s.add.image(left, top, key).setOrigin(0).setDepth(foot - 8);
  for (const bay of [0, 1, 3, 5, 6])
    glow(s, left + bay * 64 + 38, foot + 6, 44, 16, 0xffd890, 0.14, 5);
  smoke(s, left + 5 * 16, top + 8, foot + 60);
}

/** Hobbit-holes in the skirts of Bree-hill, above the big folk's houses. */
function breeHill(s) {
  const g = s.add.graphics().setDepth(3 * 16 - 2);
  const r = brush(g);
  for (const [tx, door] of [[2, 0x3d5f7a], [13, 0x7a3d2c], [33, 0x4c6b38], [43, 0x8a6a2c]]) {
    const x = tx * 16,
      y = 3 * 16;
    r(x - 6, y - 21, 40, 21, 0x57613f);
    r(x - 3, y - 24, 34, 4, 0x6d7850);
    r(x + 1, y - 17, 14, 17, 0x8a7a58);
    r(x + 3, y - 19, 10, 3, 0x8a7a58);
    r(x + 3, y - 15, 10, 15, door);
    r(x + 2, y - 13, 12, 11, door);
    r(x + 7, y - 9, 2, 2, 0xe0c067);
    r(x + 20, y - 13, 9, 8, 0x6a5031);
    r(x + 19, y - 11, 11, 5, 0x6a5031);
    r(x + 21, y - 12, 7, 6, 0xf4ce7c);
    r(x + 24, y - 12, 1, 6, 0x6a5031);
    glow(s, x + 24, y + 5, 22, 9, 0xf6c976, 0.14, 4);
  }
}

/* ── stone trolls ───────────────────────────────────────────────────────── */

const ROCK = [0x23262a, 0x353a3e, 0x4a5053, 0x626967, 0x7d837d, 0x9a9e93, 0xb9bbab];

// A weathered lump: light from the upper left, broken by pits and cracks.
function lump(r, cx, cy, rx, ry, seed) {
  for (let dy = -ry; dy <= ry; dy++) {
    const k = Math.sqrt(1 - (dy / (ry + 0.5)) ** 2);
    const l = Math.round(rx * k + hash(dy >> 1, seed, 5) * 2),
      rr = Math.round(rx * k + hash(seed, dy >> 1, 7) * 2);
    r(cx - l, cy + dy, l + rr, 1, ROCK[0]);
    const base = dy < -ry * 0.55 ? 5 : dy < 0 ? 4 : dy < ry * 0.6 ? 3 : 2;
    const span = l + rr - 2;
    if (span < 2) continue;
    r(cx - l + 1, cy + dy, Math.ceil(span * 0.42), 1, ROCK[Math.min(6, base + 1)]);
    r(cx - l + 1 + Math.ceil(span * 0.42), cy + dy, Math.ceil(span * 0.33), 1, ROCK[base]);
    r(cx - l + 1 + Math.ceil(span * 0.75), cy + dy, Math.floor(span * 0.25), 1, ROCK[base - 1]);
  }
  for (let i = 0; i < rx; i++) {
    const a = hash(i, seed, 21) * 1.5 * rx,
      b = hash(seed, i, 23) * 1.5 * ry;
    if ((a / rx) ** 2 + (b / ry) ** 2 > 0.6) continue;
    r(Math.round(cx + a), Math.round(cy + b), 1 + (i % 3), 1, ROCK[i % 2 ? 2 : 6]);
  }
}

/**
 * One of William's party, as the dawn left them. `g` is at the troll's feet.
 * @param {any} g
 * @param {'stooping'|'standing'|'staring'} kind
 */
export function drawStoneTroll(g, kind) {
  const r = brush(g);
  g.fillStyle(0x1d140c, 0.45).fillEllipse(4, 1, 48, 11);
  const face = (x, y, look) => {
    // Heavy brow, long nose, and a jaw like a boulder.
    r(x - 6, y - 2, 13, 2, ROCK[1]);
    r(x - 4 + look, y, 3, 2, ROCK[0]);
    r(x + 3 + look, y, 3, 2, ROCK[0]);
    r(x + look, y - 1, 3, 6, ROCK[5]);
    r(x + 2 + look, y + 1, 1, 4, ROCK[2]);
    r(x - 4 + look, y + 7, 9, 1, ROCK[0]);
    r(x - 3 + look, y + 8, 2, 1, ROCK[6]);
  };
  if (kind === 'stooping') {
    lump(r, -8, -9, 7, 10, 13);
    lump(r, 8, -8, 7, 9, 14);
    lump(r, -2, -28, 19, 14, 15);
    lump(r, 18, -19, 5, 13, 16);
    lump(r, 20, -6, 6, 4, 17);
    lump(r, -18, -21, 5, 12, 18);
    lump(r, 13, -39, 10, 9, 19);
    lump(r, 4, -40, 3, 4, 20);
    face(14, -41, 1);
    // An old bird's nest behind one ear, just as Mr. Bilbo's tale would have it.
    r(1, -47, 9, 3, 0x6b5030);
    r(2, -48, 7, 1, 0x9a7a4a);
    r(3, -45, 6, 1, 0x4a3620);
  } else {
    // Standing, arms hanging, and staring down at the one who stoops.
    const n = kind === 'staring' ? 40 : 23;
    lump(r, -8, -10, 7, 11, n);
    lump(r, 8, -10, 7, 11, n + 1);
    lump(r, 0, -34, 16, 18, n + 2);
    lump(r, -18, -31, 6, 15, n + 3);
    lump(r, 18, -31, 6, 15, n + 4);
    lump(r, -19, -16, 5, 5, n + 5);
    lump(r, 19, -16, 5, 5, n + 6);
    const lean = kind === 'staring' ? -7 : -3;
    lump(r, lean, -55, 10, 10, n + 7);
    lump(r, lean + 10, -55, 3, 4, n + 8);
    if (kind !== 'staring') lump(r, lean - 9, -55, 3, 4, n + 9);
    face(lean, -56, -3);
  }
  // Moss on the weather side, and grass grown up about the feet.
  for (let i = 0; i < 9; i++) {
    const x = -14 + i * 3 + Math.round(hash(i, 2, 9) * 4);
    r(x, -10 - ((i * 11) % 26), 3, 2, i % 2 ? 0x5c6f38 : 0x728446);
    r(-20 + i * 5, -1 + (i % 2), 1, 3, 0x7a6a3a);
  }
}

/** @param {any} s the scene; called once the ground is down. */
export function drawWildLandmarks(s) {
  if (s.zoneKey === 'tomclearing') tomsHouse(s);
  if (s.zoneKey === 'rivendell') homelyHouse(s);
  if (s.zoneKey === 'bree' && s.zone.map[2][2] === T.DOWN_SLOPE) breeHill(s);
}

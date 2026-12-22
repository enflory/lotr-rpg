// Everything in the wild country that stands taller than its own tile. Each
// painter draws one cell's worth into a row strip (see wildScenery.js); the
// strip is clipped to the cell and 13px either side of it, and to RISE above it.
//
// Every painter must fill the foot of its cell solidly: these tiles are walls
// to a walking hobbit, and a gap at ground level would read as a way through.
import { hash } from './relief.js';

export const RISE = 32;
export const STRIP_H = RISE + 16;

/* leaf ramps: dark rim, body, lit crown */
const LEAF = {
  green: [0x0f2412, 0x173218, 0x20431e, 0x2b5425, 0x38672c, 0x4a7b36, 0x5f9043],
  gloom: [0x0b1512, 0x111f19, 0x182b21, 0x203829, 0x2b4731, 0x3b5a39, 0x506e43],
  olive: [0x141c0e, 0x1e2a13, 0x2b3a19, 0x3a4c20, 0x4c6028, 0x627632, 0x7b8d3f],
  copper: [0x2a120a, 0x47200f, 0x692f13, 0x8c4419, 0xad5f22, 0xc98132, 0xe2a84c],
  gold: [0x2f1f0a, 0x4f3610, 0x745017, 0x9a7020, 0xbb902c, 0xd4b040, 0xe9d068],
  rust: [0x240f0c, 0x401912, 0x602518, 0x80351d, 0x9c4a25, 0xb66534, 0xcf874c],
  fir: [0x0b1a16, 0x10261f, 0x163329, 0x1e4233, 0x28523d, 0x366548, 0x4b7c57],
  hedge: [0x0c1d12, 0x132a18, 0x1b3a1f, 0x254b27, 0x315d2f, 0x41713a, 0x558648],
  box: [0x12240f, 0x1b3515, 0x27481c, 0x345c24, 0x44712d, 0x578638, 0x6d9b47],
};
const SNOW = [0x8fa4b5, 0xb7c7d2, 0xd9e3e9, 0xf4f8f9];
const BARK = [0x1f160d, 0x33251a, 0x4b3825, 0x665034, 0x857049];
const GREY = [0x1c1f1b, 0x2f332c, 0x474b3f, 0x636552, 0x858469];
const PALE = [0x4c4a3e, 0x716d5a, 0x958f78, 0xb7b097, 0xd6cfb6, 0xefe9d5];
const STONE = [0x25282a, 0x383c3e, 0x4e5352, 0x676c68, 0x828680, 0xa1a398, 0xc2c2b2];
const GILT = 0xd9b04a;

const seedOf = (tx, ty, s = 5) => Math.abs(Math.round(hash(tx, ty, s) * 1000));

/** One species painter per entry; `paint(x, y, w, h, color)` in world pixels. */
const PAINTERS = {
  broad: (p, c) => round(p, c, LEAF.green, BARK),
  turning: (p, c) => round(p, c, c.seed % 3 ? LEAF.olive : LEAF.gold, BARK),
  // Beeches turn in drifts, not one by one: a grove shares a colour.
  beech(p, c) {
    const drift = hash((c.tx + 1) >> 2, (c.ty + 2) >> 2, 71) + hash(c.tx, c.ty, 73) * 0.45;
    if (c.winter) return bare(p, c, PALE);
    round(p, c, drift > 0.16 ? LEAF.gold : drift < -0.2 ? LEAF.rust : LEAF.copper, GREY);
  },
  gnarled,
  dead: (p, c) => bare(p, c, GREY),
  fir,
  hedge,
  lowhedge,
  reeds,
  ruin,
  firepit,
  elflamp,
  pillar,
  bench,
  fence,
};

export function paintStanding(kind, paint, map, tx, ty, { winter, kinds }) {
  const same = (dx, dy) => kinds[map[ty + dy]?.[tx + dx]] === kind;
  const solid = (dx, dy) => map[ty + dy]?.[tx + dx] === undefined || !!kinds[map[ty + dy][tx + dx]];
  PAINTERS[kind](paint, {
    tx,
    ty,
    cx: tx * 16 + 8,
    left: tx * 16,
    base: ty * 16 + 16,
    seed: seedOf(tx, ty),
    same,
    solid,
    winter,
  });
}

/* ── trees ──────────────────────────────────────────────────────────────── */

// A crown is a pile of leaf-clumps, not a ball: a dark mass with a broken edge,
// then overlapping clumps, each lit on its own upper left.
function crown(p, cx, cy, rx, ry, leaves, seed, sides = 0) {
  for (let dy = -ry; dy <= ry; dy += 2) {
    const k = Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry)));
    const l = Math.round(rx * k + hash(dy, seed, 17) * 5),
      r = Math.round(rx * k + hash(seed, dy, 29) * 5);
    if (l + r < 4) continue;
    const under = dy > ry * 0.55;
    p(cx - l, cy + dy, l + r, 2, leaves[under || !sides ? 0 : 1]);
    p(cx - l + 1, cy + dy, l + r - 2, 2, leaves[under ? 0 : dy > ry * 0.1 ? 1 : 2]);
  }
}
function light(p, cx, cy, rx, ry, leaves, seed, n = 9) {
  for (let i = 0; i < n; i++) {
    // An even scatter with no lines in it (the R2 sequence), painted from the
    // underside up so the lit clumps lie on top.
    const a = ((i * 0.7549 + seed * 0.137) % 1) * 2 - 1,
      b = 1 - ((i + 0.5) / n) * 2;
    if (a * a + b * b > 1.05) continue;
    const dx = Math.round(a * rx * 0.74),
      dy = Math.round(b * ry * 0.74);
    const t = (dy / ry + a * 0.35 + 1) / 2; // 0 towards the light, 1 away from it
    const tone = t < 0.34 ? 4 : t < 0.62 ? 3 : 2;
    const w = 6 + ((seed + i * 3) % 4);
    // One clump: a rounded pad of leaf with a lit lip and a shaded underside.
    p(cx + dx - (w >> 1), cy + dy + 2, w, 1, leaves[tone - 2]);
    p(cx + dx - (w >> 1), cy + dy - 1, w, 3, leaves[tone]);
    p(cx + dx - (w >> 1) + 1, cy + dy - 2, w - 2, 1, leaves[tone]);
    p(cx + dx - (w >> 1) + 1, cy + dy - 1, w - 4, 1, leaves[tone + 1]);
    if (tone === 4) p(cx + dx - (w >> 1) + 2, cy + dy - 2, 2, 1, leaves[6]);
  }
}
// Root and shadow. The ground beneath is already painted dark, so this only has
// to seat the trunk; a full-width slab here would draw the tile grid back in.
function foot(p, c, dark, mid) {
  p(c.cx - 6, c.base - 5, 12, 4, dark);
  p(c.cx - 8, c.base - 4, 16, 2, dark);
  p(c.cx - 5, c.base - 2, 10, 1, mid);
}

function round(p, c, leaves, bark) {
  const { base, seed, solid } = c;
  const sides = +solid(-1, 0) + +solid(1, 0) + +solid(0, -1);
  const cx = c.cx + ((seed >> 3) % 5) - 2;
  const rx = 12 + (sides > 1 ? 2 : 0) + (seed % 2);
  const ry = 12 + (seed % 3) + (solid(0, -1) ? 2 : 0);
  const cy = base - 16 - (seed % 4);
  const lean = (seed % 3) - 1;
  foot(p, c, leaves[0], bark[0]);
  if (!solid(0, 1)) {
    p(cx - 3, base - 12, 6, 10, bark[0]);
    p(cx - 2 + lean, base - 13, 4, 10, bark[2]);
    p(cx - 1 + lean, base - 12, 2, 8, bark[3]);
    p(cx - 5, base - 4, 3, 2, bark[1]);
    p(cx + 3, base - 4, 3, 2, bark[1]);
  }
  crown(p, cx, cy, rx, ry, leaves, seed, sides);
  light(p, cx, cy, rx, ry, leaves, seed, 11);
}

// The Old Forest: heavy crowns on thick, twisted, mossy boles, leaning in.
function gnarled(p, c) {
  const { cx, base, seed, solid } = c;
  const open = !solid(0, 1);
  const leaves = seed % 5 === 0 ? LEAF.olive : LEAF.gloom;
  const lean = ((seed >> 2) % 5) - 2;
  foot(p, c, 0x0d1510, 0x18211a);
  if (open) {
    // Only the front rank shows its trunks; behind it is leaf and darkness.
    const w = 5 + (seed % 3);
    p(cx - w - 1, base - 15, w * 2 + 2, 14, GREY[0]);
    p(cx - w, base - 15, w * 2 - 1, 13, BARK[2]);
    p(cx - w + 1, base - 15, 2, 12, BARK[4]);
    p(cx + w - 4, base - 15, 2, 13, BARK[1]);
    p(cx - 1, base - 14, 1, 10, BARK[1]);
    for (let i = 0; i < 4; i++) {
      p(cx - w - i * 2, base - 4 + i, 4, 2, BARK[i % 2 ? 2 : 3]);
      p(cx + w - 2 + i * 2, base - 4 + i, 4, 2, BARK[1]);
    }
    p(cx - w + 1 + (seed % 4), base - 9, 3, 2, 0x4f6b35);
    p(cx - w, base - 5, 3, 2, 0x64803f);
    // A knot-hole now and then, no more than a suggestion of being watched.
    if (seed % 7 === 0) {
      p(cx, base - 11, 3, 4, 0x0a0f0c);
      p(cx, base - 12, 3, 1, BARK[4]);
    }
  }
  const rx = 12 + (solid(-1, 0) ? 2 : 0) + (solid(1, 0) ? 2 : 0);
  const ry = 11 + (seed % 4) + (solid(0, -1) ? 4 : 0);
  const cy = base - 17 - (seed % 4);
  crown(p, cx + lean, cy, rx, ry, leaves, seed, 2);
  light(p, cx + lean, cy, rx, ry, leaves, seed, 10);
  if (open && seed % 3 === 0)
    // Beards of moss hang from the lowest boughs.
    for (let i = 0; i < 3; i++) p(cx - 9 + i * 7, cy + ry - 2, 1, 4 + ((seed + i) % 4), LEAF.gloom[5]);
}

function bare(p, c, bark) {
  const { cx, base, seed } = c;
  foot(p, c, bark[0], bark[1]);
  p(cx - 4, base - 9, 8, 7, bark[0]);
  p(cx - 3, base - 26, 6, 24, bark[1]);
  p(cx - 2, base - 26, 3, 23, bark[2]);
  p(cx - 2, base - 25, 1, 20, bark[4]);
  const flip = seed % 2 ? 1 : -1;
  const arm = (y, dir, len) => {
    for (let i = 0; i < len; i++)
      p(cx + dir * (2 + i * 2) - 1, base - y - i * 2, 3, 2, bark[i > len / 2 ? 2 : 3]);
  };
  arm(16, flip, 5);
  arm(21, -flip, 4);
  arm(24, flip, 3);
  p(cx - 1, base - 31, 2, 6, bark[3]);
  if (c.winter) for (const [dx, y] of [[4, 21], [-6, 25], [6, 27]]) p(cx + dx * flip, base - y - 2, 3, 1, SNOW[3]);
}

function fir(p, c) {
  const { cx, base, seed, winter } = c;
  const f = LEAF.fir;
  foot(p, c, f[0], f[1]);
  p(cx - 2, base - 7, 4, 6, BARK[1]);
  p(cx - 1, base - 7, 1, 6, BARK[3]);
  const top = base - 38 - (seed % 5);
  const tiers = 5;
  const span = base - 5 - top;
  for (let y = 0; y < span; y++) {
    // Boughs widen, then tuck in at each tier.
    const t = y / span,
      tier = (t * tiers) % 1;
    const w = Math.max(1, Math.round((2 + t * 9) * (0.62 + tier * 0.46)));
    const edge = tier > 0.8;
    p(cx - w, top + y, w * 2, 1, f[0]);
    if (w > 1) p(cx - w + 1, top + y, w * 2 - 2, 1, f[edge ? 1 : 2]);
    if (w > 2) p(cx - w + 1, top + y, Math.max(1, w - 1), 1, f[edge ? 2 : 3]);
    if (w > 4 && (y + seed) % 3 === 0) p(cx - w + 2, top + y, 2, 1, f[5]);
    if (winter && tier < 0.34) p(cx - w + 1, top + y, Math.max(1, w * 2 - 3), 1, SNOW[tier < 0.2 ? 3 : 1]);
  }
  p(cx - 1, top - 2, 2, 3, winter ? SNOW[3] : f[4]);
}

/* ── hedges and reeds ───────────────────────────────────────────────────── */

// The High Hay and the hedge of Bree: a clipped wall of thorn, one long mass.
function hedge(p, c) {
  const { left, base, solid, seed, tx } = c;
  const h = LEAF.hedge;
  const top = base - 26;
  const l = solid(-1, 0) ? 0 : 1,
    r = solid(1, 0) ? 16 : 15;
  const front = !solid(0, 1),
    crest = !solid(0, -1);
  if (front) {
    p(left + l, top + 9, r - l, 17, h[2]);
    p(left + l, base - 8, r - l, 8, h[1]);
    p(left, base - 3, 16, 3, h[0]);
    for (let i = 0; i < 9; i++) {
      const x = left + ((seed + i * 5) % 15),
        y = top + 11 + ((seed * 3 + i * 7) % 13);
      p(x, y, 2, 2, h[i % 3 ? 3 : 1]);
      if (i % 4 === 0) p(x, y, 1, 1, h[4]);
    }
    for (let i = 1; i < 16; i += 5) p(left + i, base - 5 - ((seed + i) % 3), 1, 5, BARK[1]);
    p(left + l, top - 6, r - l, 17, h[3]);
    p(left + l, top + 10, r - l, 1, h[0]);
  } else p(left + l, top, r - l, 26, h[3]);
  // The clipped top: broad clumps of leaf, never a stripe per row.
  for (let i = 0; i < 9; i++) {
    const x = left + ((seed * 7 + i * 11) % 14),
      y = top + ((seed + i * 9) % (front ? 9 : 22));
    p(x, y, 4 + (i % 3), 2, h[i % 2 ? 4 : 2]);
    if (i % 2) p(x + 1, y, 2, 1, h[5]);
  }
  if (crest)
    for (let i = 0; i < 16; i += 2) {
      const jag = Math.round((hash(tx * 8 + (i >> 1), c.ty, 33) + 0.5) * 2);
      p(left + i, top + jag - 1, 2, 3, h[4]);
      p(left + i, top + jag - 1, 1, 1, h[6]);
    }
}

function lowhedge(p, c) {
  const { left, base, same, seed } = c;
  const h = LEAF.box;
  const l = same(-1, 0) ? 0 : 2,
    w = (same(1, 0) ? 16 : 14) - l;
  const on = same(0, 1); // the row carries on towards us: only its top shows
  p(left + l, base - 15, w, on ? 17 : 15, h[0]);
  p(left + l + (l ? 1 : 0), base - 15, w - (l ? 2 : 0), on ? 17 : 13, h[on ? 4 : 2]);
  if (!on) {
    p(left + l, base - 15, w, 7, h[4]);
    p(left + l, base - 8, w, 1, h[1]);
    p(left + l, base - 2, w, 2, h[0]);
  }
  if (!same(0, -1)) p(left + l, base - 15, w, 1, h[6]);
  for (let i = 0; i < 7; i++) {
    const x = l + 1 + ((seed + i * 5) % Math.max(1, w - 4));
    p(left + x, base - 14 + ((seed + i * 3) % (on ? 14 : 10)), 3, 1, h[i % 2 ? 5 : 3]);
  }
}

function reeds(p, c) {
  const { left, base, seed } = c;
  p(left, base - 8, 16, 8, 0x1c2413);
  p(left + 1, base - 5, 14, 3, 0x232d17);
  const tones = [0x3f4d22, 0x59672c, 0x74803a, 0x8f964b];
  for (let i = 0; i < 11; i++) {
    const x = left + ((seed + i * 13) % 16),
      tall = 11 + ((seed * 3 + i * 7) % 12);
    const bend = i % 3 === 0 ? 1 : 0;
    p(x, base - tall, 1, tall - 1, tones[i % 4]);
    if (bend) p(x + 1, base - tall - 1, 1, 3, tones[(i + 1) % 4]);
    if (i % 4 === 1) {
      p(x, base - tall - 4, 2, 5, 0x4e3119);
      p(x, base - tall - 4, 1, 4, 0x7a512b);
    }
  }
}

/* ── things made by hands ───────────────────────────────────────────────── */

// Amon Sul: courses of great squared stone, thrown down to uneven heights.
function ruin(p, c) {
  const { left, base, seed, same } = c;
  const s = STONE;
  const tall = 14 + (seed % 4) * 4 + (same(-1, 0) && same(1, 0) ? 4 : 0);
  const top = base - tall;
  p(left, base - 4, 16, 4, s[0]);
  p(left, top + 3, 16, tall - 4, s[1]);
  for (let y = base - 5, row = 0; y > top + 1; y -= 5, row++) {
    const off = row % 2 ? -4 : 0;
    for (let x = off; x < 16; x += 8) {
      const x0 = Math.max(0, x),
        w = Math.min(16, x + 7) - x0;
      if (w < 1) continue;
      const tone = 3 + ((seed + row * 3 + x) % 3 === 0 ? 1 : 0);
      p(left + x0, y - 3, w, 4, s[tone]);
      p(left + x0, y - 3, w, 1, s[tone + 1]);
      p(left + x0, y, w, 1, s[2]);
    }
  }
  // A broken skyline, bitten out of the top course.
  const bite = seed % 9;
  p(left + ((bite + 9) % 13), top - 2, 5, 5, s[4]);
  p(left + ((bite + 9) % 13), top - 2, 5, 1, s[6]);
  p(left + (bite % 11), top + 1, 6, 3, s[5]);
  // Moss, and the blackening of the old fire.
  p(left + (seed % 12), base - 6, 4, 2, 0x5c6f38);
  p(left + ((seed * 3) % 13), base - 11, 2, 1, 0x728446);
  if (seed % 2) p(left + 3 + (seed % 7), top + 5, 3, 5, s[1]);
}

function firepit(p, c) {
  const { left, base } = c;
  p(left + 1, base - 12, 14, 11, 0x24211b);
  p(left + 3, base - 10, 10, 7, 0x14110d);
  for (const [x, y] of [[1, 9], [4, 13], [9, 13], [13, 9], [13, 5], [9, 2], [4, 2], [1, 5]]) {
    p(left + x - 1, base - y, 4, 3, STONE[2]);
    p(left + x - 1, base - y, 3, 1, STONE[5]);
  }
  p(left + 5, base - 8, 6, 2, BARK[2]);
  p(left + 6, base - 7, 5, 2, BARK[1]);
  p(left + 7, base - 8, 2, 2, 0xc8502a);
}

function elflamp(p, c) {
  const { cx, base } = c;
  p(cx - 5, base - 4, 10, 4, PALE[1]);
  p(cx - 4, base - 5, 8, 3, PALE[3]);
  p(cx - 4, base - 5, 8, 1, PALE[5]);
  p(cx - 1, base - 27, 3, 23, PALE[1]);
  p(cx - 1, base - 27, 1, 23, PALE[4]);
  p(cx - 2, base - 16, 5, 1, GILT);
  // Two carved leaves hold the light up.
  p(cx - 5, base - 30, 2, 5, PALE[3]);
  p(cx + 4, base - 30, 2, 5, PALE[2]);
  p(cx - 3, base - 27, 7, 1, GILT);
  p(cx - 3, base - 35, 7, 8, 0xffe9a4);
  p(cx - 2, base - 34, 4, 5, 0xfffbe6);
  p(cx - 2, base - 37, 5, 2, PALE[3]);
  p(cx, base - 39, 1, 2, GILT);
}

function pillar(p, c) {
  const { cx, base } = c;
  p(cx - 7, base - 4, 14, 4, PALE[0]);
  p(cx - 7, base - 5, 14, 3, PALE[3]);
  p(cx - 7, base - 5, 13, 1, PALE[5]);
  p(cx - 4, base - 38, 9, 33, PALE[1]);
  p(cx - 4, base - 38, 7, 33, PALE[3]);
  p(cx - 3, base - 38, 2, 33, PALE[5]);
  p(cx + 1, base - 38, 1, 33, PALE[2]);
  // A vine carved up the shaft, turn on turn.
  for (let i = 0; i < 6; i++) {
    p(cx - 3 + (i % 2 ? 0 : 3), base - 10 - i * 5, 3, 1, 0x8aa06a);
    p(cx - 3 + (i % 2 ? 2 : 1), base - 11 - i * 5, 1, 1, 0xa9bd84);
  }
  p(cx - 7, base - 44, 15, 6, PALE[1]);
  p(cx - 7, base - 44, 14, 4, PALE[4]);
  p(cx - 7, base - 44, 14, 1, PALE[5]);
  p(cx - 5, base - 39, 10, 1, GILT);
}

function bench(p, c) {
  const { left, base, same } = c;
  if (same(0, -1) || same(0, 1)) {
    // Set side-on along a walk: a long pale seat with its carved back to the east.
    const first = !same(0, -1),
      last = !same(0, 1);
    p(left + 3, base - 14, 11, last ? 13 : 16, PALE[1]);
    p(left + 3, base - 15, 7, last ? 12 : 16, PALE[4]);
    p(left + 3, base - 15, 1, last ? 12 : 16, PALE[5]);
    p(left + 10, base - 18, 4, last ? 16 : 19, PALE[2]);
    p(left + 10, base - 18, 1, last ? 16 : 19, PALE[5]);
    if (first) p(left + 3, base - 16, 8, 2, PALE[5]);
    if (last) for (const x of [3, 11]) p(left + x, base - 3, 2, 3, PALE[2]);
    p(left + 11, base - 9, 2, 2, GILT);
    return;
  }
  const l = same(-1, 0) ? 0 : 1,
    w = (same(1, 0) ? 16 : 15) - l;
  p(left + l, base - 15, w, 5, PALE[2]);
  p(left + l, base - 15, w, 1, PALE[5]);
  p(left + l, base - 9, w, 4, PALE[4]);
  p(left + l, base - 5, w, 1, PALE[1]);
  for (const x of [l + 1, l + w - 3]) p(left + x, base - 5, 2, 4, PALE[2]);
  p(left + 7, base - 14, 2, 2, GILT);
}

function fence(p, c) {
  const { left, base, same } = c;
  p(left, base - 2, 16, 2, 0x3b4a30);
  for (const x of [2, 11]) {
    p(left + x, base - 14, 3, 13, BARK[1]);
    p(left + x, base - 14, 1, 12, BARK[4]);
  }
  const l = same(-1, 0) ? 0 : 2,
    w = (same(1, 0) ? 16 : 14) - l;
  for (const y of [11, 6]) {
    p(left + l, base - y, w, 2, BARK[3]);
    p(left + l, base - y + 2, w, 1, BARK[1]);
  }
}

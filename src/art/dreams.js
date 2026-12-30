// The two dreams Frodo has under Tom's roof. The first night: a young moon over
// a ring of hills, a pinnacle of black stone, an old man on the top of it, and
// great wings. The second: a curtain of grey rain that turns to silver glass,
// and is rolled back, and a far green country under a swift sunrise.
//
// They are painted into plain pixel buffers, one art pixel to a canvas unit, and
// each layer is baked once. What moves is kept apart from what does not.

export const DREAM_W = 320;
export const DREAM_H = 240;
/** The dialogue panel covers everything below this; the picture is composed above it. */
export const DREAM_CLEAR = 184;

/* ── pixels ──────────────────────────────────────────── */
/** @returns {any} an empty sheet to paint on */
function sheet(w, h) {
  const data = new Uint8ClampedArray(w * h * 4);
  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    data[i] = c >> 16; data[i + 1] = (c >> 8) & 255; data[i + 2] = c & 255; data[i + 3] = 255;
  };
  const box = (x, y, bw, bh, c) => {
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) put(x + i, y + j, c);
  };
  return { w, h, data, put, box };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const grain = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
/** A colour from a ramp. Bands stay clean, and only their edges are broken up. */
const shade = (ramp, v, x, y, soft = 0.55) => {
  const t = Math.min(0.9999, Math.max(0, v)) * (ramp.length - 1);
  const i = Math.floor(t);
  return ramp[t - i > 0.5 - soft / 2 + grain(x, y) * soft ? i + 1 : i];
};
const hash = (x, y, n = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Smooth value noise, one-dimensional. */
const wave = (x, n) => {
  const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f);
  return hash(i, n) * (1 - k) + hash(i + 1, n) * k;
};
const bell = (d, r) => Math.exp(-((d / r) ** 2));

/* ── the first night ─────────────────────────────────── */
const NIGHT = [0x05060f, 0x080b19, 0x0c1125, 0x121a34, 0x1a2644, 0x253557, 0x34496c, 0x4a6282, 0x6b829a, 0x97a8b4];
const STONE = [0x04050b, 0x080a14, 0x0e121f, 0x161c2d, 0x20293d, 0x303c52, 0x47566d, 0x6c7f94, 0x9fb2c0];
const MOON = { x: 171, y: 31, r: 15 };
const TOWER = { x: 168, top: 62, foot: 168 };

export function paintNightSky() {
  const s = sheet(DREAM_W, DREAM_H);
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const d = Math.hypot(x - MOON.x, (y - MOON.y) * 1.08);
      let v = 0.11 + 0.36 * Math.min(1, y / 146) ** 1.5 + 0.34 * bell(d, 32) + 0.25 * bell(d, 96);
      // Long thin cloud, lit where it comes near the moon.
      const bar = wave(x / 34 + y * 0.05, 3) * 0.6 + wave(x / 13, 9) * 0.4;
      for (const [cy, w] of [[20, 5], [47, 7], [74, 6], [98, 8]]) {
        const edge = (bar - 0.42) * w * 1.7 - Math.abs(y - cy - Math.sin(x / 41 + cy) * 3);
        if (edge > 0) v += Math.min(0.1, edge * 0.05) * (0.45 + 1.6 * bell(d, 80));
      }
      s.put(x, y, shade(NIGHT, v, x, y, 0.5));
    }
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(hash(i, 1) * s.w), y = Math.floor(hash(i, 2) ** 1.4 * 118);
    if (Math.hypot(x - MOON.x, y - MOON.y) < 44) continue;
    const bright = hash(i, 3);
    s.put(x, y, bright > 0.86 ? 0xdfe7ea : bright > 0.5 ? 0x7f93a8 : 0x465a78);
    if (bright > 0.95) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.put(x + dx, y + dy, 0x465a78);
  }
  return s;
}

/** The young moon, with the old one faint in its arms. */
export function paintMoon() {
  const r = MOON.r, s = sheet(r * 2 + 5, r * 2 + 5), c = r + 2;
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d > r + 0.3) continue;
      const bite = Math.hypot(x - c + 6.2, y - c + 4.6) - (r + 0.6);
      if (bite > 0) s.put(x, y, bite > 3 ? 0xfffbe6 : bite > 1.2 ? 0xf0ecd2 : 0xbfc6bd);
      else s.put(x, y, shade([0x2c3f60, 0x3a5072, 0x4a6282], 0.25 + 0.5 * hash(x >> 2, y >> 2, 5) + (d > r - 1.2 ? 0.3 : 0), x, y));
    }
  return s;
}

const ringFar = (x) => 137 - 13 * wave(x / 23, 21) - 6 * wave(x / 7, 22) - 14 * (Math.abs(x - 168) / 168) ** 1.5;
const ringNear = (x) => {
  const side = x < 160 ? (160 - x) / 160 : (x - 160) / 160;
  return 183 - 58 * side ** 1.75 - 9 * wave(x / 15, 31) - 5 * wave(x / 5, 32) + 5;
};
/** The hills on the far side, and the plain within them, with mist lying on it. */
export function paintRing() {
  const s = sheet(DREAM_W, DREAM_H);
  for (let x = 0; x < s.w; x++) {
    const top = Math.round(ringFar(x)), under = bell(x - MOON.x, 120);
    const foot = 149 + 5 * wave(x / 19, 23) + 2 * wave(x / 5, 24);
    for (let y = top; y < s.h; y++) {
      if (y < foot) {
        // Rock, with the moon along its crests and down its gullies.
        const slope = ringFar(x + 1) - ringFar(x - 1);
        const lit = (y - top < 1.5 ? 0.42 : 0.13) * (0.5 + under) + Math.max(0, slope * (x < MOON.x ? 1 : -1)) * 0.05;
        const mist = Math.max(0, (y - 138) / 14) * 0.24;
        s.put(x, y, shade(STONE, 0.12 + lit * (hash(x >> 1, y >> 2, 7) > 0.42 ? 1 : 0.55) + mist, x, y));
      } else {
        const drift = wave(x / 29 + y / 9, 41) * 0.65 + wave(x / 9 - y / 5, 42) * 0.35;
        const v = 0.31 + 0.22 * under * bell(y - 156, 11) + (drift - 0.5) * 0.3 - (y - 152) * 0.004 + (y - foot < 2 ? 0.05 : 0);
        s.put(x, y, shade(NIGHT, v, x, y, 0.9));
      }
    }
  }
  return s;
}

const flank = (y) => {
  const t = (y - TOWER.top) / (TOWER.foot - TOWER.top);
  return 12.5 + 9.5 * Math.max(0, t) ** 1.25 + 9 * Math.exp(-(1 - t) * 11) + (t < 0.07 ? 1.5 : 0);
};
/** A pinnacle of stone: four many-sided piers grown into one, and horns at the top. */
export function paintTower() {
  const s = sheet(DREAM_W, DREAM_H), cx = TOWER.x;
  const FACETS = [0.26, 0.62, 0.42, 0.14];
  for (let y = TOWER.top; y < TOWER.foot + 3; y++) {
    const w = flank(y), t = (y - TOWER.top) / (TOWER.foot - TOWER.top);
    for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
      const u = (x - cx + w) / (2 * w + 0.001), pier = Math.floor(u * 4), q = u * 4 - pier;
      let v = FACETS[Math.min(3, Math.floor(q * 4))];
      // The outer piers turn away from the moon, and the whole goes down into the dark.
      v = v * (pier === 0 ? 0.66 : pier === 3 ? 0.84 : 1) * (1.06 - 0.6 * t) + 0.1 * (1 - t) ** 2;
      if (q < 0.5 / w * 4 * 0.5) v = 0.01;
      // Joints and ledges, never quite level from one pier to the next.
      const ledge = (y + pier * 7 + Math.floor(hash(pier, y >> 4, 3) * 5)) % 19;
      if (ledge === 0) v += 0.16;
      if (ledge === 1) v -= 0.12;
      if (hash(x, y >> 2, 11) > 0.95) v -= 0.1;
      // Mist round the foot of it.
      if (t > 0.9 && grain(x, y) < (t - 0.9) * 8 - 0.12) continue;
      if (x + 1 > cx + w || x - 1 < cx - w) v = Math.max(v, (x > cx ? 0.86 : 0.7) * (1 - t) ** 1.4);
      s.put(x, y, shade(STONE, v, x, y, 0.45));
    }
  }
  // The flat place, and the horns round it: two before and two behind.
  const horn = (hx, h, lean, half, dim) => {
    for (let i = 0; i < h; i++) {
      const k = i / h, w = half * (1 - k) ** 0.8, mid = hx + lean * k * k;
      for (let x = Math.round(mid - w); x <= Math.round(mid + w); x++)
        s.put(x, TOWER.top - i, shade(STONE, dim + (x >= Math.round(mid + w) ? 0.45 : x > mid ? 0.16 : 0) + k * 0.1, x, i));
    }
  };
  horn(cx - 7, 11, -1, 1.7, 0.2);
  horn(cx + 7, 10, 1, 1.7, 0.2);
  horn(cx - 12, 21, -4, 2.8, 0.08);
  horn(cx + 12, 19, 4, 2.8, 0.1);
  s.box(cx - 9, TOWER.top, 19, 1, 0x6c7f94);
  return s;
}
/** The near side of the ring, black, that he is lifted over. */
export function paintWall() {
  const s = sheet(DREAM_W, DREAM_H);
  for (let x = 0; x < s.w; x++) {
    const top = Math.round(ringNear(x));
    for (let y = top; y < s.h; y++) {
      const crest = y - top;
      s.put(x, y, crest < 1 ? 0x24304a : crest < 3 && hash(x >> 1, y, 8) > 0.4 ? 0x141c30 : hash(x >> 1, y >> 2, 9) > 0.9 ? 0x0c101d : 0x06070f);
    }
  }
  return s;
}

const MAN = {
  // White hair with the wind in it, a grey robe, a staff.
  stand: ['....ww...', '...wffww.', '...wffwww', '..sgwwg..', '..sggggg.', '..hggllgg', '..sgglgg.', '..sgglgg.', '..sggllg.', '..sgglgg.', '..sggllg.', '..gggglgg', '..gggglgg'],
  raise: ['s..ww....', 's.wffww..', 'h.wffwwwh', 'sgswwggg.', 's.gggggg.', 's..glgg..', 's..gglg..', '...glgg..', '...gglg..', '...glgg..', '..ggglgg.', '..ggglgg.', '..gggglgg'],
};
const MAN_INK = { w: 0xf4f7f6, f: 0xc9b49c, g: 0x59657f, l: 0x93a2b8, s: 0xb09468, h: 0xd8c2a8 };
export function paintMan(pose) {
  const rows = MAN[pose], s = sheet(9, rows.length);
  rows.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && s.put(x, y, MAN_INK[c])));
  return s;
}

/**
 * An eagle seen from before and a little below, wings at one point of the beat.
 * @param {number} beat -1 with the wings right down, to 1 with them right up
 * @param {number} span from shoulder to tip
 * @param {boolean} dark a shape only, for passing across the moon
 */
export function paintEagle(beat, span, dark) {
  const k = span / 34, w = span * 2 + 14, h = Math.ceil(66 * k), s = sheet(w, h), cx = w >> 1, cy = Math.round(33 * k);
  const ink = dark
    ? { rim: 0x070913, top: 0x070913, mid: 0x070913, low: 0x070913, pale: 0x070913, beak: 0x070913 }
    : { rim: 0xb4c4d0, top: 0x5a5a66, mid: 0x3b3b48, low: 0x20212e, pale: 0x9d9a94, beak: 0xc2a263 };
  const wrist = 0.42;
  for (const side of [-1, 1])
    for (let i = 0; i <= span; i++) {
      const u = i / span;
      // Up to the wrist, and from there the long hand sweeps back.
      const lift = u < wrist ? (u / wrist) * 0.62 : 0.62 + ((u - wrist) / (1 - wrist)) * (beat > 0 ? 0.5 : 0.05);
      const y0 = cy - lift * beat * 21 * k - Math.sin(u * Math.PI) * 6 * k + (beat < 0 ? u * u * 6 * k : 0);
      const chord = (u < 0.72 ? 15 - u * 4 : 12.1 * (1 - (u - 0.72) * 2.7)) * k;
      const finger = u > 0.7 && Math.floor((i / k + 0.5) / 2) % 2 === 1;
      const deep = finger ? chord * 0.42 : chord + (Math.floor(i / Math.max(2, 3 * k)) % 2) * k;
      for (let j = 0; j < Math.max(1.5, deep); j++) {
        const v = j / chord;
        s.put(cx + side * (i + 2 * k), y0 + j, j < 1 ? ink.rim : v < 0.34 ? ink.top : v < 0.68 ? ink.mid : ink.low);
      }
    }
  const oval = (ox, oy, rx, ry, c) => {
    for (let y = -ry; y <= ry; y++)
      for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) s.put(cx + ox + x, cy + oy + y, c);
  };
  // A wedge of tail, a deep breast, and a pale hooked head looking where he goes.
  for (let j = 0; j < 15 * k; j++) {
    const half = (j < 11 * k ? 2.2 + j * 0.36 : 6.4 - (j - 11 * k) * 0.9) * (0.6 + 0.4 * k);
    for (let x = -Math.round(half); x <= half; x++)
      s.put(cx + x, cy + 8 * k + j, j > 12 * k ? ink.pale : Math.abs(x) % 3 === 2 ? ink.low : ink.mid);
  }
  oval(0, Math.round(3 * k), Math.round(4.2 * k), Math.round(8.5 * k), ink.low);
  oval(0, Math.round(2 * k), Math.round(3.4 * k), Math.round(7.5 * k), ink.mid);
  oval(-1, Math.round(0 * k), Math.round(2 * k), Math.round(5 * k), ink.top);
  oval(Math.round(k), Math.round(-7 * k), Math.round(2.1 * k), Math.round(2.4 * k), ink.pale);
  s.box(cx + Math.round(3.4 * k), cy - Math.round(7.4 * k), Math.max(1, Math.round(2 * k)), 1, ink.beak);
  s.put(cx + Math.round(5 * k), cy - Math.round(6.4 * k), ink.beak);
  if (!dark) {
    s.box(cx, cy - 10, 3, 1, ink.rim);
    s.put(cx + 2, cy - 8, 0x0b0c14);
    // Talons drawn up, ready.
    for (const x of [-3, 2]) { s.box(cx + x, cy + 11, 2, 2, ink.low); s.put(cx + x, cy + 13, ink.beak); s.put(cx + x + 1, cy + 13, ink.beak); }
  }
  return s;
}

/* ── the second night ────────────────────────────────── */
const DAWN = [0x4f74a0, 0x6b8fb3, 0x8caac0, 0xb0c3c6, 0xd3d6c0, 0xecdcae, 0xf8dc92, 0xfeeab0, 0xfff7d6];
const SUN = { x: 206, y: 84, r: 12 };

export function paintDawnSky() {
  const s = sheet(DREAM_W, DREAM_H);
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const dx = x - SUN.x, dy = y - SUN.y, d = Math.hypot(dx, dy * 1.25);
      let v = 0.02 + 0.5 * Math.min(1, y / 108) ** 1.25 + 0.4 * bell(d, 52) + 0.2 * bell(d, 130);
      // Beams, widening from the sun, and faint.
      const ray = Math.sin(Math.atan2(dy, dx) * 13 + 0.7) * 0.6 + Math.sin(Math.atan2(dy, dx) * 29) * 0.4;
      if (dy < 14 && ray > 0.12) v += 0.055 * bell(d - 48, 60);
      s.put(x, y, shade(DAWN, v, x, y, 0.75));
    }
  // Bars of cloud with the light coming up under them.
  for (const [cx, cy, w, h] of [[60, 34, 58, 5], [128, 22, 44, 4], [262, 30, 50, 5], [16, 57, 40, 4], [120, 58, 30, 3], [288, 62, 34, 3], [214, 14, 36, 3]])
    for (let x = -w; x <= w; x++) {
      const up = (1 - (x / w) ** 2) * h * (0.55 + 0.75 * wave((x + cx) / 7, cy));
      const down = (1 - (x / w) ** 2) * h * 0.34;
      const warm = bell(cx + x - SUN.x, 120);
      for (let y = -Math.round(up); y <= Math.round(down); y++)
        s.put(cx + x, cy + y, y >= Math.round(down) - 1 ? (warm > 0.4 ? 0xfff2c4 : 0xf6dcae) : y > -up * 0.45 ? 0xe9cfb4 : warm > 0.5 ? 0xd9c3b8 : 0xb9b9c4);
    }
  return s;
}
export function paintSun() {
  const r = SUN.r, s = sheet(r * 4 + 1, r * 4 + 1), c = r * 2;
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d <= r - 1.5) s.put(x, y, 0xfffdf0);
      else if (d <= r + 0.3) s.put(x, y, 0xfff4c0);
      else if (d < r * 2 && grain(x, y) < (1 - (d - r) / r) ** 1.6 * 0.72) s.put(x, y, 0xfff0b4);
    }
  return s;
}

/** Ridge after ridge, each a little greener and nearer than the last. */
const RIDGES = [
  { y: 108, rise: [[31, 15], [9, 5]], ramp: [0x8fa6b4, 0xa3b7bd, 0xb9c8c4], seed: 51 },
  { y: 117, rise: [[44, 13], [13, 4]], ramp: [0x7d9ea0, 0x93b2a4, 0xb4c8a4], seed: 52 },
  { y: 126, rise: [[37, 14], [15, 3]], ramp: [0x64927c, 0x7ca97a, 0xa9c67e], seed: 53, woods: 0x568272 },
  { y: 136, rise: [[52, 15], [19, 4]], ramp: [0x4c8259, 0x68a05a, 0x9cc566], seed: 54, woods: 0x3d6e52 },
  { y: 147, rise: [[61, 16], [17, 3]], ramp: [0x3f7546, 0x5a944a, 0x8fbc56], seed: 55, woods: 0x2f5e40 },
];
/** A round-headed tree a long way off, lit on the side towards the sun. */
function tree(s, x, foot, size, r) {
  const q = Math.max(1, size), sun = x < SUN.x ? 1 : -1;
  for (let dy = -q; dy <= q; dy++)
    for (let dx = -q; dx <= q; dx++)
      if (dx * dx + dy * dy <= q * q + 0.6)
        s.put(x + dx, foot - q + dy - 1, dx * sun - dy > q * 0.75 ? r.ramp[1] : r.woods);
  s.put(x, foot, r.woods);
}
const SHORE = 156;
const ridge = (r, x) => r.y - r.rise.reduce((h, [len, amp], n) => h + (wave(x / len + r.seed, r.seed + n * 10) - 0.35) * amp, 0);
const strand = (x) => SHORE + 2.4 * Math.sin(x / 37 + 1) + 1.6 * Math.sin(x / 15);
export function paintCountry() {
  const s = sheet(DREAM_W, DREAM_H);
  for (const r of RIDGES)
    for (let x = 0; x < s.w; x++) {
      const top = Math.round(ridge(r, x));
      const slope = ridge(r, x + 2) - ridge(r, x - 2);
      // Whatever leans towards the sun is gilded by it.
      const facing = (x < SUN.x ? -1 : 1) * slope * 0.16 + 0.4 * bell(x - SUN.x, 110);
      for (let y = top; y < SHORE + 6; y++) {
        const deep = (y - top) / 26;
        const roll = (wave(x / 17 + y / 8, r.seed + 3) - 0.5) * 0.36;
        s.put(x, y, y === top ? r.ramp[2] : shade(r.ramp, 0.62 + facing - deep * 0.7 + roll, x, y));
      }
      // Woods along the folds of the land, and single trees on the skyline.
      if (!r.woods) continue;
      const wood = wave(x / 11 + 5, r.seed + 6);
      const size = 1 + (r.y - 120) / 14;
      if (wood > 0.6 && x % Math.max(2, Math.round(size * 1.3)) === 0)
        tree(s, x, top + 6 + Math.round(wave(x / 23, r.seed + 7) * 10), size * (0.8 + 0.6 * hash(x, r.seed, 2)), r);
      if (hash(x, r.seed, 4) > 0.978) tree(s, x, top + 1, size * 1.1, r);
    }
  // A river out of the hills, bright as a wire, wandering down to the shore.
  for (let y = 128; y < SHORE; y++) {
    const t = (y - 128) / (SHORE - 128), x = 116 + Math.sin(t * 7.4) * (4 + 15 * t) + t * 26, w = 0.4 + t * 3.4;
    for (let i = -w; i <= w; i++) s.put(x + i, y, Math.abs(i) > w - 1 && w > 1.4 ? 0xbcd8d2 : 0xf3f7e6);
  }
  // White shores, and the sea lying quiet in front of them with the sun on it.
  const SEA = [0x4d8296, 0x6a9dab, 0x8fbabd, 0xb9d5cd, 0xe2ead4, 0xfdf4cc];
  for (let x = 0; x < s.w; x++) {
    const top = Math.round(strand(x));
    for (let y = top; y < s.h; y++) {
      const d = y - top;
      if (d < 4) s.put(x, y, d === 0 ? 0xd9d2b0 : d < 3 ? 0xfcf7e4 : 0xe9e4cc);
      else {
        const path = bell(x - SUN.x - Math.sin(y / 3) * 2, 13 + d * 0.62);
        const ripple = Math.sin(y * 1.9 + wave(x / 9, y) * 5) * 0.5 + 0.5;
        const v = 0.5 - d * 0.011 + path * 0.5 * (0.45 + ripple * 0.75) + (ripple - 0.5) * 0.17 + (d < 6 ? 0.3 : 0);
        s.put(x, y, shade(SEA, v, x >> 1, y, 0.5));
      }
    }
  }
  return s;
}

/** Rain hanging like cloth: grey first, and then silver glass. */
export function paintCurtain(silver) {
  const s = sheet(DREAM_W, DREAM_H);
  const ramp = silver
    ? [0x8ea6b6, 0xa7bcc8, 0xc0d1d8, 0xd8e5e8, 0xeef6f6, 0xffffff]
    : [0x3d4750, 0x4b5660, 0x5b6771, 0x6d7a83, 0x818d95, 0x98a3a9];
  for (let x = 0; x < s.w; x++) {
    const m = Math.min(x, s.w - 1 - x);
    const fold = Math.sin(m / 5.2 + Math.sin(m / 23) * 2.4) * 0.5 + Math.sin(m / 2.1 + 1) * 0.16;
    for (let y = 0; y < s.h; y++) {
      const sway = Math.sin(y / 38 + m / 60) * 0.08;
      const streak = hash(x, Math.floor((y + hash(x, 6) * 90) / 21), 5);
      const v = 0.46 + fold * 0.42 + sway + (streak > 0.86 ? 0.26 : streak < 0.12 ? -0.14 : 0);
      s.put(x, y, shade(ramp, v, x, y >> 1, 0.5));
    }
  }
  return s;
}

/* ── hanging them up in the scene ────────────────────── */
function bake(s, key, paint, extra) {
  if (!s.textures.exists(key)) {
    const { w, h, data } = paint();
    const tex = s.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    const img = ctx.createImageData(w, h);
    img.data.set(data);
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    extra?.(tex);
  }
  return key;
}
const BEATS = [-1, -0.45, 0.15, 0.7, 1, 0.7, 0.15, -0.45];
const STRIP = 8;

/**
 * @param {any} s the scene
 * @param {'tower' | 'country'} which
 * @returns {any} a container at alpha 0, over the whole view and under the dialogue
 *   panel, with `play()` to set it going and `stop()` to take it down; `shown`
 *   is how long it takes, in ms, to come to what it is about
 */
export function openDream(s, which) {
  const box = s.add.container(320, 240).setScrollFactor(0).setDepth(940).setAlpha(0);
  const tweens = [],
    timers = [];
  let over = false;
  const kit = {
    add: (key, paint, x = 0, y = 0) => {
      const p = s.add.image(x, y, bake(s, key, paint)).setOrigin(0);
      box.add(p);
      return p;
    },
    put: (p) => (box.add(p), p),
    tween: (targets, props, duration, ease = 'Sine.easeInOut') => {
      const t = s.tweens.add({ targets, ...props, duration, ease });
      tweens.push(t);
      return t;
    },
    after: (ms, run) => timers.push(s.time.delayedCall(ms, () => over || run())),
    every: (ms, run) => timers.push(s.time.addEvent({ delay: ms, loop: true, callback: () => over || run() })),
  };
  const start = (which === 'tower' ? tower : country)(s, kit, box);
  box.play = () => start();
  box.shown = which === 'tower' ? 3900 : 3500;
  box.stop = () => {
    if (over) return;
    over = true;
    tweens.forEach((t) => t.remove());
    timers.forEach((t) => t.remove());
    box.destroy();
  };
  return box;
}

function tower(s, kit) {
  kit.add('dream-night', paintNightSky);
  const moon = kit.add('dream-moon', paintMoon, MOON.x - MOON.r - 2, MOON.y - MOON.r + 6);
  const small = BEATS.map((b, i) => bake(s, `dream-far-eagle-${i}`, () => paintEagle(b, 21, true)));
  const large = BEATS.map((b, i) => bake(s, `dream-eagle-${i}`, () => paintEagle(b, 34, false)));
  const shadow = kit.put(s.add.image(0, 0, small[4]).setVisible(false));
  kit.add('dream-ring', paintRing);
  // Mist going over the plain, and small cold eyes in it, that come and go.
  const mist = [[40, 158, 70], [150, 163, 96], [262, 156, 64], [96, 169, 84]].map(([x, y, w]) =>
    kit.put(s.add.ellipse(x, y, w, 7, 0x6b829a, 1).setAlpha(0.16)),
  );
  const eyes = [[88, 164], [104, 170], [126, 161], [214, 163], [236, 169], [252, 161]].map(([x, y]) => {
    const g = s.add.graphics({ x, y }).setAlpha(0);
    g.fillStyle(0xd9e39a, 1).fillRect(0, 0, 1, 1).fillRect(3, 0, 1, 1);
    return kit.put(g);
  });
  kit.add('dream-tower', paintTower);
  const man = kit.add('dream-man-stand', () => paintMan('stand'), TOWER.x - 4, TOWER.top - 13);
  bake(s, 'dream-man-raise', () => paintMan('raise'));
  const light = kit.put(s.add.graphics({ x: TOWER.x - 4, y: TOWER.top - 14 }).setAlpha(0));
  for (const [r, a] of [[26, 0.1], [17, 0.18], [10, 0.32], [5, 0.7]]) light.fillStyle(0xdff2ff, a).fillCircle(0, 0, r);
  light.fillStyle(0xffffff, 1).fillRect(-16, 0, 33, 1).fillRect(0, -16, 1, 33).fillRect(-1, -1, 3, 3);
  const eagle = kit.put(s.add.container(-60, 20).setVisible(false));
  const prey = s.add.image(1, 25, 'dream-man-raise');
  const bird = s.add.image(0, 0, large[0]);
  eagle.add([prey.setVisible(false), bird]);
  kit.add('dream-wall', paintWall);

  return () => {
    kit.tween(moon, { y: moon.y - 7 }, 5200, 'Sine.easeOut');
    mist.forEach((m, i) => kit.tween(m, { x: m.x + (i % 2 ? -34 : 30), yoyo: true, repeat: -1 }, 5200 + i * 700));
    eyes.forEach((e, i) => kit.tween(e, { alpha: 0.9, yoyo: true, repeat: -1, repeatDelay: 700 + i * 260, hold: 500, delay: 300 + i * 370 }, 240));
    let n = 0;
    kit.every(95, () => {
      n = (n + 1) % BEATS.length;
      shadow.setTexture(small[n >> 0]);
      bird.setTexture(large[n]);
    });
    // The shape of great wings goes across the moon.
    shadow.setPosition(262, 16).setVisible(true);
    kit.tween(shadow, { x: 74, y: 44 }, 1900, 'Linear');
    kit.after(1900, () => shadow.setVisible(false));
    // He lifts his arms, and a light flashes from the staff.
    kit.after(1650, () => man.setTexture('dream-man-raise'));
    kit.after(1900, () => {
      light.setAlpha(1).setScale(0.4);
      kit.tween(light, { scale: 1.25 }, 170);
      kit.after(190, () => kit.tween(light, { alpha: 0 }, 620));
    });
    // Then they come for him out of the dark, and bear him away.
    kit.after(2200, () => {
      eagle.setPosition(-46, 14).setVisible(true);
      kit.tween(eagle, { x: TOWER.x - 1 }, 1150, 'Sine.easeIn');
      kit.tween(eagle, { y: TOWER.top - 31 }, 1150, 'Quad.easeOut');
    });
    kit.after(3350, () => {
      man.setVisible(false);
      prey.setVisible(true);
      kit.tween(eagle, { x: DREAM_W + 60 }, 2300, 'Sine.easeIn');
      kit.tween(eagle, { y: -34 }, 2300, 'Sine.easeIn');
    });
  };
}

function country(s, kit, box) {
  kit.add('dream-dawn', paintDawnSky);
  const sun = kit.add('dream-sun', paintSun, SUN.x - SUN.r * 2, SUN.y + 12);
  kit.add('dream-country', paintCountry);
  const early = kit.put(s.add.rectangle(0, 0, DREAM_W, DREAM_H, 0x3d5876, 1).setOrigin(0).setAlpha(0.5));
  const glints = Array.from({ length: 16 }, (_, i) => {
    const y = SHORE + 9 + Math.floor(hash(i, 71) * 20);
    const x = SUN.x + (hash(i, 72) - 0.5) * (26 + (y - SHORE) * 2.2);
    return kit.put(s.add.rectangle(Math.round(x), y, 3, 1, 0xfffdf0, 1).setOrigin(0).setAlpha(0));
  });
  const gulls = [[66, 74], [80, 69], [97, 78], [262, 88]].map(([x, y]) => {
    const g = s.add.graphics({ x, y });
    g.fillStyle(0xfdfaf0, 1).fillRect(-3, -1, 2, 1).fillRect(-1, 0, 3, 1).fillRect(2, -1, 2, 1);
    return kit.put(g);
  });
  // None of it is there to be seen until the curtain opens. A container fades by
  // fading each of its layers, and the land would show through the rain.
  const land = [...box.list];
  land.forEach((p) => p.setVisible(false));
  // The curtain, in strips, so that it can be drawn aside like cloth.
  const strips = (key, silver) => {
    bake(s, key, () => paintCurtain(silver), (tex) => {
      for (let x = 0; x < DREAM_W; x += STRIP) tex.add(x / STRIP, 0, x, 0, STRIP, DREAM_H);
    });
    return Array.from({ length: DREAM_W / STRIP }, (_, i) => kit.put(s.add.image(i * STRIP, 0, key, i).setOrigin(0)));
  };
  const grey = strips('dream-rain', false);
  const glass = strips('dream-glass', true);
  glass.forEach((p) => p.setAlpha(0));
  const drops = Array.from({ length: 46 }, (_, i) =>
    kit.put(s.add.rectangle(Math.floor(hash(i, 81) * DREAM_W), Math.floor(hash(i, 82) * DREAM_H), 1, 7 + Math.floor(hash(i, 83) * 9), 0xc4d0d6, 1).setAlpha(0.5)),
  );

  return () => {
    drops.forEach((d, i) => kit.tween(d, { y: d.y + DREAM_H, repeat: -1 }, 620 + hash(i, 84) * 380, 'Linear'));
    gulls.forEach((g, i) => kit.tween(g, { x: g.x + 34, y: g.y - 9 - i * 2 }, 15000, 'Linear'));
    // The veil turns all to glass and silver, from the middle outwards...
    glass.forEach((p, i) => {
      const out = Math.abs(i - glass.length / 2 + 0.5);
      kit.after(500 + out * 26, () => kit.tween(p, { alpha: 1 }, 700));
    });
    kit.after(900, () => kit.tween(drops, { alpha: 0 }, 700));
    // ...and is rolled back, and the sun comes up behind it.
    kit.after(1850, () => {
      land.forEach((p) => p.setVisible(true));
      grey.forEach((p) => p.setVisible(false));
      glass.forEach((p, i) => {
        const left = i < glass.length / 2;
        const inFrom = left ? i : glass.length - 1 - i;
        kit.tween(p, { x: left ? -STRIP * 2 + inFrom * 0.4 : DREAM_W + STRIP - inFrom * 0.4, alpha: 0.82 }, 1500 + (glass.length / 2 - inFrom) * 34, 'Cubic.easeInOut');
      });
      kit.tween(early, { alpha: 0 }, 2300);
      kit.tween(sun, { y: SUN.y - SUN.r * 2 }, 2900, 'Sine.easeOut');
      glints.forEach((g, i) => kit.after(900 + i * 120, () => kit.tween(g, { alpha: 1, yoyo: true, repeat: -1, repeatDelay: 300 + i * 90 }, 420)));
    });
  };
}

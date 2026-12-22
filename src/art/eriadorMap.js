// The map at the front of the Red Book: brown ink on parchment, in the manner
// of a hobbit who has walked it. It is baked afresh each time the book opens.
// Country not yet reached is only a ghost of a line; names, trees, hills and
// the dotted red road come in as the party passes.
import { PLACES } from '../data/redBook.js';

export const MAP_W = 430;
export const MAP_H = 262;
const INK = '#4a2f1b';
const FAINT = '#c9b17c';
const RED = '#9c2f1f';

const noise = (x, y, n = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The same, but flowing: stains on paper have no corners. */
const stain = (x, y, size, n) => {
  const gx = x / size,
    gy = y / size;
  const x0 = Math.floor(gx),
    y0 = Math.floor(gy);
  const ease = (t) => t * t * (3 - 2 * t);
  const tx = ease(gx - x0),
    ty = ease(gy - y0);
  const top = noise(x0, y0, n) * (1 - tx) + noise(x0 + 1, y0, n) * tx;
  const low = noise(x0, y0 + 1, n) * (1 - tx) + noise(x0 + 1, y0 + 1, n) * tx;
  return top * (1 - ty) + low * ty;
};

/** The East Road and the way the party actually went, through every place in turn. */
export const TRAIL = [
  [[62, 118]],
  [[72, 126], [80, 138], [92, 150]],
  [[104, 150], [112, 146], [120, 142]],
  [[130, 138], [137, 128]],
  [[146, 132], [152, 144], [158, 158]],
  [[168, 158], [176, 150], [180, 142]],
  [[188, 134], [190, 118]],
  [[196, 108], [206, 100], [216, 98]],
  [[226, 92], [236, 84], [246, 82]],
  [[258, 80], [270, 84], [280, 92]],
  [[294, 98], [312, 98], [330, 96], [340, 90], [348, 84]],
  [[360, 90], [372, 98], [384, 100]],
  [[392, 94], [398, 86], [402, 78]],
];

/**
 * @param {CanvasRenderingContext2D} c a MAP_W × MAP_H context
 * @param {number} reached how many PLACES have been passed (see placesReached)
 */
export function paintEriador(c, reached) {
  const dot = (x, y, colour, w = 1, h = 1) => {
    c.fillStyle = colour;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const line = (x0, y0, x1, y1, colour, wobble = 0, w = 1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = i / (n || 1);
      const k = wobble * Math.sin((x0 + y0 + i) / 6);
      dot(x0 + (x1 - x0) * t + k, y0 + (y1 - y0) * t + k * 0.4, colour, w, 1);
    }
  };
  // Ink is only laid as far east as they have been; beyond that, a ghost.
  const far = reached ? PLACES[reached - 1].x + 26 : 40;
  const ink = (x) => (x <= far ? INK : FAINT);

  // Parchment, mottled, with darker edges where the thumbs go.
  for (let y = 0; y < MAP_H; y += 2)
    for (let x = 0; x < MAP_W; x += 2) {
      const edge = Math.min(x, y, MAP_W - x, MAP_H - y);
      const n = noise(x >> 1, y >> 1) * 0.32 + stain(x, y, 38, 3) * 0.95;
      const shade = n + (edge < 14 ? (14 - edge) / 12 : 0);
      dot(x, y, shade > 1.25 ? '#cbb27a' : shade > 0.95 ? '#dcc792' : shade > 0.35 ? '#e6d5a6' : '#ebdcb2', 2, 2);
    }

  /* ── water ── */
  const river = (pts, w) => {
    for (let i = 1; i < pts.length; i++) {
      const colour = ink(Math.max(pts[i][0], pts[i - 1][0]));
      line(...pts[i - 1], ...pts[i], colour, 1.6);
      line(pts[i - 1][0] + w, pts[i - 1][1], pts[i][0] + w, pts[i][1], colour, 1.6);
    }
  };
  river([[104, 34], [108, 60], [118, 84], [122, 110], [126, 140], [120, 172], [128, 204], [112, 250]], 4); // Brandywine
  river([[182, 156], [168, 166], [152, 170], [138, 176], [126, 184]], 2); // Withywindle
  river([[322, 6], [326, 40], [334, 74], [330, 98], [322, 140], [306, 190], [296, 256]], 3); // Hoarwell
  river([[418, 30], [408, 60], [394, 84], [386, 102], [374, 140], [346, 176], [312, 186]], 3); // Bruinen
  // Lake Evendim, in long strokes.
  for (let i = 0; i < 6; i++) line(88 - i * 2, 14 + i * 4, 116 - (i % 3) * 5, 14 + i * 4, ink(104), 0.6);

  /* ── roads ── */
  const road = [[0, 124], [30, 120], [62, 122], [96, 116], [122, 112], [160, 108], [190, 108], [216, 98], [250, 102], [284, 104], [330, 98], [358, 98], [384, 102], [400, 84]];
  for (let i = 1; i < road.length; i++) {
    const [a, b] = [road[i - 1], road[i]];
    const colour = ink(b[0]);
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d < n; d += 1)
      if (d % 7 < 5) {
        const t = d / n;
        dot(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, colour);
        dot(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 3, colour);
      }
  }
  for (let y = 8; y < 256; y += 1) if (y % 6 < 3) dot(216 + Math.sin(y / 22) * 5, y, ink(216)); // the Greenway

  /* ── hills, trees, reeds, peaks ── */
  const PAPER = '#e8d8ab';
  const hill = (x, y, r) => {
    const colour = ink(x);
    let last = 0;
    for (let a = -r; a <= r; a++) {
      const h = Math.round(Math.sqrt(Math.max(0, 1 - (a / (r + 0.5)) ** 2)) * r * 0.8);
      dot(x + a, y - h, PAPER, 1, h + 1); // a nearer hill hides the one behind
      const top = Math.max(h, a > -r ? last - 1 : h);
      dot(x + a, y - top, colour, 1, Math.max(1, Math.abs(h - last)));
      if (a > r * 0.25 && (a & 1) === 0 && h > 2) dot(x + a, y - h + 2, colour, 1, Math.round(h * 0.55));
      last = h;
    }
  };
  const tree = (x, y, big = 0) => {
    const colour = ink(x);
    const r = 3 + big;
    for (let dy = -r; dy <= r; dy++) {
      const half = Math.round(Math.sqrt(r * r - dy * dy));
      dot(x - half, y - 5 + dy, colour, half * 2 + 1, 1);
      if (half > 1 && Math.abs(dy) < r) dot(x - half + 1, y - 5 + dy, PAPER, half * 2 - 1, 1);
    }
    dot(x + 1, y - 5, colour, r - 1, 1);
    dot(x, y - 3 + big, colour, r - 1, 1);
    dot(x, y - 1 + big, colour, 1, 2);
  };
  const fir = (x, y) => {
    const colour = ink(x);
    for (let i = 0; i < 4; i++) dot(x - i, y - 9 + i * 2, colour, i * 2 + 1, 1);
    dot(x, y - 1, colour, 1, 2);
  };
  // A peak hides the one behind it, is hatched on its eastern side, and never
  // runs over the ruled border.
  const peak = (x, y, h) => {
    const colour = ink(x);
    const side = MAP_W - 10;
    for (let i = 0; i <= h; i++) {
      const wide = Math.round(i * 0.52 + (noise(i >> 1, x) - 0.5) * 1.6);
      const py = y - h + i;
      if (py > MAP_H - 10) break;
      const l = Math.max(10, x - wide),
        r = Math.min(side, x + wide);
      dot(l, py, PAPER, Math.max(1, r - l), 1);
      dot(l, py, colour);
      if (x + wide <= side) dot(x + wide, py, colour);
      for (let k = 2; k < wide; k += 3) if (x + k < side && (i + k) % 5 < 3) dot(x + k, py, colour);
    }
  };
  const reed = (x, y) => {
    const colour = ink(x);
    dot(x, y - 4, colour, 1, 5);
    dot(x + 2, y - 3, colour, 1, 4);
    dot(x - 2, y - 2, colour, 1, 3);
    dot(x - 4, y + 1, colour, 9, 1);
  };
  const house = (x, y) => {
    const colour = ink(x);
    line(x - 4, y - 4, x, y - 8, colour);
    line(x, y - 8, x + 4, y - 4, colour);
    dot(x - 3, y - 4, colour, 1, 5);
    dot(x + 3, y - 4, colour, 1, 5);
    dot(x - 3, y, colour, 7, 1);
    dot(x, y - 3, colour, 1, 3);
  };

  hill(62, 114, 11); // the Hill, with a round door in it
  dot(60, 111, ink(62), 4, 4);
  dot(61, 112, '#5f7f3a', 2, 2);
  for (const [x, y] of [[30, 136], [44, 146], [24, 108], [48, 96], [84, 100], [96, 92]]) hill(x, y, 7);
  for (const [x, y] of [[76, 118], [82, 122], [44, 116], [36, 118]]) house(x, y + 2);
  for (let i = 0; i < 15; i++) tree(78 + (i % 5) * 7 + noise(i, 1) * 3, 144 + Math.floor(i / 5) * 8 + noise(i, 2) * 3);
  // The Old Forest, ranked so that the near trees stand before the far ones,
  // with the brown river left open through the middle of it.
  for (let row = 0; row < 7; row++)
    for (let k = 0; k < 6; k++) {
      const x = 140 + k * 7 + (row % 2) * 3 + noise(k, row, 5) * 3;
      const y = 140 + row * 7 + noise(k, row, 6) * 3;
      const stream = 184 - (x - 126) * 0.5;
      if (Math.hypot(x - 180, y - 144) > 13 && Math.abs(y - 3 - stream) > 5) tree(x, y, (k + row) % 4 ? 0 : 1);
    }
  house(180, 144);
  for (const [x, y, r] of [[186, 122, 6], [198, 126, 7], [192, 134, 6], [206, 118, 6], [204, 136, 7]]) {
    hill(x, y, r);
    dot(x, y - r - 2, ink(x), 1, 4); // a standing stone on the crown
  }
  hill(222, 94, 9);
  for (const [x, y] of [[212, 96], [220, 100], [228, 98]]) house(x, y);
  for (let i = 0; i < 12; i++) reed(232 + noise(i, 8) * 28, 72 + noise(i, 9) * 20);
  for (const [x, y, r] of [[272, 60, 8], [276, 74, 9], [286, 46, 7]]) hill(x, y, r);
  hill(281, 92, 12); // Weathertop, and the ring on its flat head
  dot(276, 81, ink(281), 11, 1);
  for (const x of [276, 279, 283, 286]) dot(x, 78, ink(281), 1, 3);
  for (const x of [326, 330, 334]) dot(x, 95, ink(330), 1, 8); // the Last Bridge
  dot(324, 95, ink(330), 14, 1);
  for (let i = 0; i < 22; i++) fir(342 + noise(i, 11) * 34, 66 + noise(i, 12) * 30);
  for (const [x, y] of [[352, 62], [366, 66]]) {
    dot(x, y - 9, ink(x), 4, 9); // broken towers
    dot(x + 1, y - 11, ink(x), 1, 2);
  }
  for (let i = 0; i < 22; i++) {
    const y = 28 + i * 11;
    const bend = y > 150 ? (150 - y) * 0.1 : 0;
    if (i % 2) peak(402 + noise(i, 14) * 5 + bend, y, y > 60 && y < 112 ? 0 : 15 + noise(i, 15) * 6);
    peak(414 + noise(i, 16) * 4 + bend, y + 5, 18 + noise(i, 17) * 9);
  }
  house(402, 80);
  // Birds over the empty lands, and a compass rose in the empty south.
  for (const [x, y] of [[298, 130], [306, 126], [262, 136]]) {
    line(x - 3, y - 2, x, y, ink(x));
    line(x, y, x + 3, y - 2, ink(x));
  }
  const cx = 246,
    cy = 212;
  for (let i = 0; i < 20; i++) {
    dot(cx - Math.max(0, 2 - i / 6), cy - i, INK, Math.max(1, 5 - i / 3), 1);
    dot(cx, cy + i * 0.7, INK);
    dot(cx + i * 0.7, cy, INK);
    dot(cx - i * 0.7, cy, INK);
  }
  for (const [x, y, ch] of [[cx - 2, cy - 30, 'N']]) {
    for (const [dx, dy, w, h] of ch === 'N' ? [[0, 0, 1, 7], [5, 0, 1, 7], [1, 1, 1, 2], [2, 2, 1, 2], [3, 3, 1, 2], [4, 4, 1, 2]] : [])
      dot(x + dx, y + dy, RED, w, h);
  }

  /* ── the way they went ── */
  let from = TRAIL[0][0];
  for (let p = 0; p < reached; p++)
    for (const to of TRAIL[p]) {
      const n = Math.hypot(to[0] - from[0], to[1] - from[1]);
      for (let d = 0; d < n; d += 5) {
        const t = d / n;
        dot(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, RED, 2, 2);
      }
      from = to;
    }
  for (let p = 0; p < reached; p++) {
    const { x, y } = PLACES[p];
    dot(x - 2, y - 2, RED, 5, 5);
    dot(x - 1, y - 1, '#e6d5a6', 3, 3);
    dot(x, y, RED);
  }
  // A ruled border, doubled, with a knot at each corner.
  for (const [k, w] of [[4, 1], [7, 1]]) {
    dot(k, k, INK, MAP_W - k * 2, w);
    dot(k, MAP_H - k - 1, INK, MAP_W - k * 2, w);
    dot(k, k, INK, w, MAP_H - k * 2);
    dot(MAP_W - k - 1, k, INK, w, MAP_H - k * 2);
  }
  for (const [x, y] of [[4, 4], [MAP_W - 9, 4], [4, MAP_H - 9], [MAP_W - 9, MAP_H - 9]]) {
    dot(x, y, RED, 5, 5);
    dot(x + 1, y + 1, '#ebdcb2', 3, 3);
    dot(x + 2, y + 2, RED);
  }
}

/** The book itself: red leather, gold tooling, two parchment leaves. 460 × 350. */
export function paintBook(c) {
  const dot = (x, y, w, h, colour) => {
    c.fillStyle = colour;
    c.fillRect(x, y, w, h);
  };
  dot(2, 4, 458, 346, '#1a0b08');
  dot(0, 0, 456, 344, '#5c1a16');
  dot(1, 1, 454, 342, '#7c2720');
  for (let i = 0; i < 700; i++)
    dot(Math.floor(noise(i, 1) * 454), Math.floor(noise(i, 2) * 342), 2, 1, noise(i, 3) > 0.5 ? '#6b201b' : '#8a3128');
  for (const [k, colour] of [[3, '#c39a45'], [5, '#8f6a2c']]) {
    dot(k, k, 456 - k * 2, 1, colour);
    dot(k, 343 - k, 456 - k * 2, 1, colour);
    dot(k, k, 1, 344 - k * 2, colour);
    dot(455 - k, k, 1, 344 - k * 2, colour);
  }
  // The edges of the leaves beneath, then the open spread.
  for (let i = 0; i < 4; i++) dot(9 + i, 10 + i, 438 - i * 2, 316 - i, i % 2 ? '#c6b078' : '#a48d58');
  for (let y = 0; y < 306; y += 2)
    for (let x = 0; x < 430; x += 2) {
      const fold = Math.abs(x - 214);
      const edge = Math.min(x, y, 430 - x, 306 - y);
      const n = noise(x >> 1, y >> 1, 9) * 0.32 + stain(x, y, 60, 4) * 0.8;
      const s = n + (fold < 26 ? ((26 - fold) / 26) ** 2 * 1.5 : 0) + (edge < 8 ? (8 - edge) / 12 : 0);
      dot(13 + x, 14 + y, 2, 2, s > 1.7 ? '#9c8350' : s > 1.4 ? '#b9a068' : s > 1.12 ? '#d3bd86' : s > 0.3 ? '#e8d8ab' : '#eddfb8');
    }
  dot(227, 14, 2, 306, '#7d663b');
}

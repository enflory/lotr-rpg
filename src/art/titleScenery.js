// Dusk over the Shire, for the title screen: a sky with the Sickle in it, two
// ranges of hills with lamps coming on, and the Road. The three land layers
// repeat every 512 pixels, so they can drift past for as long as anyone looks.
export const LAND_W = 512;
export const SKY_W = 320;
export const SKY_H = 176;
const TAU = Math.PI * 2;

const noise = (x, y, n = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Rolling ground made of whole waves, so that the end meets the beginning. */
const roll = (x, waves) => waves.reduce((h, [n, a, p]) => h + a * Math.sin((x / LAND_W) * TAU * n + p), 0);

const SKY = ['#0b0d22', '#10132c', '#171a38', '#212143', '#30284c', '#443051', '#5e3a52', '#7e464e', '#a35a48', '#c67844', '#dd9a50', '#e9b866'];
// The Sickle, that swings above the northern hills on the night they set out.
export const SICKLE = [[18, 27], [32, 22], [43, 26], [54, 32], [57, 44], [74, 47], [77, 34]];

export function paintSky(c) {
  for (let y = 0; y < SKY_H; y++)
    for (let x = 0; x < SKY_W; x++) {
      // Bands of colour, broken along their edges as if by thin cloud.
      const lift = Math.sin(x / 47) * 1.6 + Math.sin(x / 19 + y / 9) * 1.1;
      const t = Math.min(0.999, Math.max(0, (y + lift) / 158)) ** 1.35 * (SKY.length - 1);
      const i = Math.floor(t);
      const dither = ((x & 1) + (y & 1) * 2 + 0.5) / 4;
      c.fillStyle = SKY[Math.min(SKY.length - 1, i + (t - i > 0.35 + dither * 0.6 ? 1 : 0))];
      c.fillRect(x, y, 1, 1);
    }
  for (let i = 0; i < 95; i++) {
    const y = Math.floor(noise(i, 1) ** 1.5 * 96);
    c.fillStyle = noise(i, 3) > 0.8 ? '#e8e6f4' : y < 50 ? '#8a8cb4' : '#6a6890';
    c.fillRect(Math.floor(noise(i, 2) * SKY_W), y, 1, 1);
  }
  for (const [x, y] of SICKLE) {
    c.fillStyle = '#4a4e80';
    c.fillRect(x - 1, y, 3, 1);
    c.fillRect(x, y - 1, 1, 3);
    c.fillStyle = '#ffffff';
    c.fillRect(x, y, 1, 1);
  }
  // Long bars of cloud, lit from beneath by what is left of the sun.
  for (const [cx, cy, w] of [[70, 112, 46], [226, 104, 58], [150, 126, 40], [292, 122, 36], [20, 130, 30]])
    for (let x = -w; x < w; x++) {
      const h = Math.round((1 - (x / w) ** 2) * 2.4 + Math.sin(x / 5 + cx) * 0.7);
      if (h < 1) continue;
      c.fillStyle = '#4b3150';
      c.fillRect(cx + x, cy - h, 1, h);
      c.fillStyle = '#d98a58';
      c.fillRect(cx + x, cy, 1, 1);
    }
}

export const farRidge = (x) => 26 + roll(x, [[2, 6, 0.4], [3, 4, 2.1], [7, 1.6, 1]]);
/** 512 × 64: blue country a long way off. */
export function paintFarHills(c) {
  for (let x = 0; x < LAND_W; x++) {
    const h = Math.round(farRidge(x));
    c.fillStyle = '#6b4a5e';
    c.fillRect(x, h, 1, 1);
    c.fillStyle = '#3c3352';
    c.fillRect(x, h + 1, 1, 64 - h);
    if (noise(x, 4) > 0.62) {
      c.fillStyle = '#332c4a';
      c.fillRect(x, h - 1 + Math.floor(noise(x, 5) * 3), 1, 3);
    }
  }
}

export const hillRidge = (x) => 34 + roll(x, [[2, 11, 1.2], [5, 4, 0.2], [9, 1.6, 2]]);
/** 512 × 128: the Hill and its neighbours, with their windows lit. */
export function paintShireHills(c) {
  const put = (x, y, w, h, colour) => {
    c.fillStyle = colour;
    for (let i = 0; i < w; i++) c.fillRect((((x + i) % LAND_W) + LAND_W) % LAND_W, y, 1, h);
  };
  for (let x = 0; x < LAND_W; x++) {
    const h = Math.round(hillRidge(x));
    put(x, h, 1, 1, '#4f5a4e');
    put(x, h + 1, 1, 2, '#2f4040');
    put(x, h + 3, 1, 128 - h, '#22303a');
    if ((x + h) % 5 < 2) put(x, h + 9 + Math.floor(noise(x >> 2, 6) * 16), 1, 2, '#1c2833');
  }
  const tree = (x, r) => {
    const base = Math.round(hillRidge(x)) + 2;
    put(x - (r >> 3), base - r - 2, 1 + (r >> 2), r + 2, '#131b26');
    // A crown of several rounds of leaf, each catching the west on its shoulder.
    const rounds = [[0, 0, 0.95], [-0.62, 0.3, 0.62], [0.64, 0.26, 0.6], [-0.34, -0.55, 0.62], [0.36, -0.5, 0.58]];
    for (const [ox, oy, k] of rounds) {
      const q = r * k;
      for (let dy = -Math.ceil(q); dy <= q; dy++) {
        const half = Math.round(Math.sqrt(Math.max(0, q * q - dy * dy)));
        const y = Math.round(base - r * 1.75 + oy * r + dy);
        put(Math.round(x + ox * r) - half, y, half * 2 + 1, 1, dy < -q * 0.45 ? '#3a4346' : dy > q * 0.4 ? '#121a25' : '#1a2530');
      }
    }
  };
  for (const [x, r] of [[40, 5], [49, 4], [118, 11], [196, 4], [204, 6], [300, 5], [352, 7], [361, 5], [470, 4], [478, 6]]) tree(x, r);
  // Smials: a round door and round windows, and the light lying on the grass.
  for (const [x, dy] of [[74, 9], [150, 12], [238, 8], [262, 16], [322, 10], [406, 11], [436, 17]]) {
    const y = Math.round(hillRidge(x)) + dy;
    put(x - 9, y - 4, 19, 1, '#3a4a42');
    for (const [wx, r] of [[x - 6, 1], [x, 2], [x + 6, 1]]) {
      put(wx - r, y - r + 1, r * 2 + 1, r * 2 - 1, '#f3b84e');
      put(wx - r + 1, y - r, r * 2 - 1, r * 2 + 1, '#f3b84e');
      put(wx, y - r + 1, 1, 1, '#fff0b8');
    }
    put(x - 8, y + 3, 17, 1, '#5e5236');
    put(x - 5, y + 4, 11, 1, '#3d3d36');
  }
}

/** 512 × 128: the Road, its verges, and the dark ground in front of it. */
export function paintRoad(c) {
  const put = (x, y, w, h, colour) => {
    c.fillStyle = colour;
    for (let i = 0; i < w; i++) c.fillRect((((x + i) % LAND_W) + LAND_W) % LAND_W, y, 1, h);
  };
  for (let x = 0; x < LAND_W; x++) {
    const bank = Math.round(8 + roll(x, [[3, 2.4, 0], [7, 1.2, 1]]));
    put(x, bank, 1, 1, '#46503f');
    put(x, bank + 1, 1, 30 - bank, '#222d2c');
    const top = Math.round(20 + roll(x, [[4, 0.9, 2], [11, 0.6, 0]]));
    const low = Math.round(33 + roll(x, [[3, 1, 1], [13, 0.7, 0]]));
    put(x, top, 1, low - top, '#6e5a50');
    put(x, top, 1, 1, '#94775c');
    put(x, top + 4, 1, 1, noise(x >> 3, 1) > 0.35 ? '#5c4a46' : '#6e5a50'); // wheel ruts
    put(x, low - 4, 1, 1, noise(x >> 3, 2) > 0.35 ? '#5c4a46' : '#6e5a50');
    put(x, low, 1, 1, '#141a1c');
    for (let y = low + 1; y < 128; y++) put(x, y, 1, 1, y < low + 8 + noise(x >> 1, y, 3) * 6 ? '#131a1c' : y < 62 + noise(x, y, 2) * 8 ? '#0d1217' : '#0a0a12');
    if (noise(x, 7) > 0.6) put(x, low - Math.floor(noise(x, 8) * 5), 1, 6, '#1c2624');
    if (noise(x, 9) > 0.72) put(x, bank - Math.floor(noise(x, 10) * 4), 1, 5, '#313c34');
  }
  for (const x of [60, 316]) {
    // Milestones.
    put(x, 14, 6, 8, '#7a7078');
    put(x + 1, 13, 4, 1, '#a0949a');
    put(x + 5, 15, 1, 7, '#4c4650');
  }
  for (let x = 130; x < 240; x += 11) {
    put(x, 5, 2, 12, '#3a3436');
    put(x, 5, 1, 1, '#7a6256');
  }
  put(130, 8, 101, 1, '#4a4240');
  put(130, 12, 101, 1, '#3a3436');
}

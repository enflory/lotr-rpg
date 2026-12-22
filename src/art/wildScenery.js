// The wild country: everything from Crickhollow to Rivendell, shaded as land
// rather than as tilework, in the manner of the Shire (shireScenery.js) and the
// Barrow-downs (downsScenery.js).
//
// Two baked layers, like the Shire's:
//
//   ground — one image under everything. Rolling light, covers that fray into
//            one another (leaf-mould, bog, mown lawn), worn lanes, water with a
//            bank to it, crags with lit crests and dark faces, cast shadows.
//   strips — one image per tile row holding whatever stands up in that row:
//            trees, hedges, reeds, ruined walls, lamps, pillars. Each is drawn
//            at its row's depth, so a hobbit walks behind a crown and in front
//            of the trunk beneath it.
//
// Nothing here changes collision, and the bakes are pure (no Phaser import), so
// tests and the offline preview read the same pixels the game shows. What a
// zone looks like is data: see BIOMES. A tile a biome does not name is left
// alone and shows the ordinary tileset through.
import { T } from '../data/tileTypes.js';
import { maskOf, sample, wobble, hash, step } from './relief.js';
import { paintStanding, RISE, STRIP_H } from './wildStanding.js';

/* ── ramps: dark to light, seven steps, opaque ──────────────────────────── */
const R = {
  lawn: [0x274d23, 0x2f5b27, 0x386a2c, 0x437a32, 0x4f8a39, 0x5e9a42, 0x71aa4f],
  dusk: [0x1f3a2c, 0x274635, 0x30533c, 0x3a6143, 0x46704a, 0x547f52, 0x658f5c],
  wold: [0x39462f, 0x465538, 0x556541, 0x65754a, 0x758554, 0x87955f, 0x9ca76f],
  moor: [0x3a402c, 0x495036, 0x596140, 0x6b7149, 0x7d8153, 0x90925f, 0xa6a670],
  mould: [0x1d2418, 0x272f1d, 0x333a22, 0x404529, 0x4d5030, 0x5c5c38, 0x6d6a42],
  moss: [0x222a18, 0x2b361b, 0x35431f, 0x405025, 0x4c5d2a, 0x5a6c33, 0x6b7d3f],
  leaf: [0x33291a, 0x443521, 0x564328, 0x68522f, 0x7a6237, 0x8c7341, 0x9f864e],
  marsh: [0x232f1c, 0x2e3c22, 0x3a4a28, 0x47592f, 0x556837, 0x667741, 0x7b894f],
  bog: [0x222616, 0x2d3019, 0x393b1d, 0x474723, 0x56532b, 0x676134, 0x7b7340],
  road: [0x54452f, 0x665539, 0x796645, 0x8c7851, 0x9d885e, 0xad996d, 0xbfac80],
  stone: [0x2b2e30, 0x3b3f41, 0x4d5252, 0x626763, 0x7a7e76, 0x949689, 0xb1b1a0],
  redrock: [0x34221c, 0x482e25, 0x5e3d30, 0x764e3b, 0x8c624a, 0xa47a5d, 0xbf9676],
  chalk: [0x7d7c62, 0x918f70, 0xa5a380, 0xb8b591, 0xc9c6a2, 0xd8d5b4, 0xe6e3c8],
  snow: [0x7f93a6, 0x95a8b8, 0xacbcc9, 0xc1ced8, 0xd3dde4, 0xe3eaee, 0xf3f7f8],
  slush: [0x5c625c, 0x70766c, 0x858a7e, 0x9a9e91, 0xb0b3a6, 0xc6c8bc, 0xdddfd6],
};
const WATER = {
  river: [0x17384f, 0x1e4762, 0x275876, 0x336b8a, 0x4681a0, 0x6da3bb, 0xb5d6de],
  black: [0x101f22, 0x15292b, 0x1b3435, 0x23403f, 0x2f504b, 0x45685d, 0x71907c],
  mere: [0x141f1b, 0x1a2922, 0x213329, 0x2a3f30, 0x384f38, 0x506746, 0x7b8a5c],
  ice: [0x3a5a70, 0x466a82, 0x557b93, 0x688ea5, 0x82a5b8, 0xa8c4d1, 0xdceaf0],
};
const PETALS = [0xd8605a, 0xe6cf5a, 0xb98ad0, 0xf2eed8];
const LITTER = [0xb8642a, 0xd08c34, 0x8f3f22, 0xe0b04a, 0x6e3a20];
// Last year's leaves, long fallen, on the floor of the Old Forest.
const DRAB = [0x6a5a34, 0x7c6438, 0x594a2c, 0x8a7440, 0x46402a];

/* ── what each zone is made of ──────────────────────────────────────────────
   base     tiles that are the open ground, and their ramp
   covers   other walkable ground, blended into the base as ribbons
   lanes    worn ways, painted last so they always read
   crag     solid high ground, shaded by height; `turf` caps it with grass
   water    river, pool; `face` is the bank seen above it
   standing tile → what stands on it (wildStanding.js)
   under    ramp laid beneath standing things                               */
const WOODLAND = { [T.OLD_TREE]: 'gnarled', [T.DEAD_TREE]: 'dead' };
const BROAD = { [T.TREE]: 'broad', [T.TREE2]: 'turning', [T.HEDGE]: 'hedge' };

/** @type {Record<string, any>} */
export const BIOMES = {
  crickhollow: {
    base: { tiles: [T.GRASS, T.GRASS2, T.FLOWERS], ramp: 'lawn', level: 3 },
    lanes: [{ tiles: [T.PATH], ramp: 'road', ruts: true }],
    standing: { [T.HEDGE]: 'hedge', [T.TREE]: 'broad', [T.FENCE]: 'fence' },
    under: 'lawn',
    flowers: 0.1,
  },
  hedgetunnel: {
    base: { tiles: [T.GRASS], ramp: 'dusk', level: 3 },
    lanes: [{ tiles: [T.CHALK], ramp: 'road', ruts: true }],
    standing: { [T.HEDGE]: 'hedge' },
    under: 'dusk',
  },
  forestgate: forest(),
  forestheart: forest({ domes: [{ x: 18.5, y: 18.5, rx: 12, ry: 9.5, lift: 1.9 }] }),
  withywindle: forest({
    water: { tiles: [T.DARK_WATER, T.LILIES], ramp: 'black', face: 'mould', flow: 'x' },
    lilies: true,
  }),
  tomclearing: {
    base: { tiles: [T.GRASS, T.GRASS2, T.FLOWERS], ramp: 'lawn', level: 4 },
    lanes: [{ tiles: [T.CHALK], ramp: 'chalk', setts: true }],
    water: { tiles: [T.DARK_WATER, T.LILIES], ramp: 'river', face: 'leaf', flow: 'x' },
    lilies: true,
    standing: { [T.OLD_TREE]: 'broad', [T.HEDGEROW]: 'lowhedge' },
    domes: [{ x: 28.5, y: 12, rx: 13, ry: 8, lift: 1.6 }],
    under: 'lawn',
    flowers: 0.08,
  },
  breegate: bree(),
  bree: bree({ domes: [{ x: 40, y: 3, rx: 22, ry: 13, lift: 2 }] }),
  breeroad: bree({ base: { tiles: [T.DOWN_GRASS, T.GRASS2, T.FLOWERS], ramp: 'wold', level: 3 } }),
  midgewater: {
    base: { tiles: [T.BOG], ramp: 'bog', level: 3 },
    covers: [{ tiles: [T.GRASS2, T.GRASS], ramp: 'marsh', level: 4, at: 0.42 }],
    water: { tiles: [T.DARK_WATER], ramp: 'mere', face: null, flow: 'still' },
    standing: { [T.REEDS]: 'reeds' },
    under: 'bog',
    puddles: true,
  },
  weathertop: {
    base: { tiles: [T.DOWN_GRASS, T.DOWN_HEATHER, T.RUBBLE], ramp: 'moor', level: 3 },
    lanes: [{ tiles: [T.PATH], ramp: 'road', ruts: false }],
    crag: { tiles: [T.DOWN_SLOPE], ramp: 'moor', face: 'stone' },
    standing: { [T.RUIN]: 'ruin', [T.FIRE_PIT]: 'firepit' },
    domes: [{ x: 26.5, y: 9.5, rx: 25, ry: 21, lift: 2.6 }],
    under: 'moor',
    rubble: [T.RUBBLE],
    heather: [T.DOWN_HEATHER],
  },
  trollshaws: {
    base: { tiles: [T.LEAVES, T.FLOWERS, T.GRASS2, T.FERN], ramp: 'leaf', level: 3 },
    lanes: [{ tiles: [T.PATH], ramp: 'road', ruts: true }],
    crag: { tiles: [T.DOWN_SLOPE], ramp: 'leaf', face: 'redrock' },
    water: { tiles: [T.WATER], ramp: 'river', face: 'stone', flow: 'y' },
    span: 'stone',
    standing: { [T.AUTUMN_TREE]: 'beech', [T.FIR]: 'fir' },
    under: 'leaf',
    litter: 1,
  },
  bruinen: {
    base: { tiles: [T.LEAVES, T.FLOWERS, T.FERN], ramp: 'leaf', level: 3 },
    covers: [{ tiles: [T.DOWN_GRASS], ramp: 'wold', level: 3, at: 0.46 }],
    lanes: [{ tiles: [T.PATH], ramp: 'road', ruts: true }],
    crag: { tiles: [T.DOWN_SLOPE], ramp: 'wold', face: 'redrock' },
    water: { tiles: [T.WATER, T.FORD], ramp: 'river', face: 'redrock', flow: 'y', swift: true },
    ford: [T.FORD],
    standing: { [T.AUTUMN_TREE]: 'beech', [T.FIR]: 'fir' },
    under: 'leaf',
    litter: 0.7,
  },
  rivendell: {
    base: { tiles: [T.GRASS, T.GRASS2, T.FLOWERS, T.FERN], ramp: 'lawn', level: 4 },
    lanes: [{ tiles: [T.PATH], ramp: 'chalk', setts: true }],
    crag: { tiles: [T.DOWN_SLOPE], ramp: 'wold', face: 'stone' },
    water: { tiles: [T.WATER], ramp: 'river', face: 'stone', flow: 'y', swift: true },
    standing: {
      [T.FIR]: 'fir',
      [T.AUTUMN_TREE]: 'beech',
      [T.ELF_LAMP]: 'elflamp',
      [T.ELF_PILLAR]: 'pillar',
      [T.BENCH]: 'bench',
      [T.HEDGEROW]: 'lowhedge',
    },
    paved: [T.ELF_LAMP, T.ELF_PILLAR],
    span: 'chalk',
    falls: [T.FALLS],
    under: 'lawn',
    flowers: 0.07,
    litter: 0.35,
  },
};
function forest(extra = {}) {
  return {
    base: { tiles: [T.FOREST_FLOOR, T.ROOTS, T.FERN], ramp: 'mould', level: 4 },
    covers: [{ tiles: [T.DOWN_GRASS], ramp: 'wold', level: 4, at: 0.44 }],
    standing: WOODLAND,
    under: 'mould',
    fungi: true,
    moss: 'moss',
    litter: 0.5,
    drab: true,
    roots: [T.ROOTS],
    ...extra,
  };
}
function bree(extra = {}) {
  return {
    base: { tiles: [T.DOWN_GRASS, T.GRASS2, T.FLOWERS], ramp: 'wold', level: 3 },
    lanes: [{ tiles: [T.PATH], ramp: 'road', setts: true }],
    crag: { tiles: [T.DOWN_SLOPE], ramp: 'wold', face: 'leaf' },
    water: { tiles: [T.DITCH], ramp: 'mere', face: 'leaf', flow: 'still' },
    standing: { ...BROAD, [T.HEDGEROW]: 'lowhedge', [T.FENCE]: 'fence' },
    // The lamps are drawn by breeScenery; only the ground beneath them is ours.
    bare: [T.LANTERN],
    under: 'wold',
    ...extra,
  };
}

/** Winter in Rivendell: the same land, one season on. */
const WINTER = { lawn: 'snow', wold: 'snow', chalk: 'slush', leaf: 'slush' };

// maskOf smooths a one-tile way almost out of existence. Averaging the raw
// tiles back in keeps narrow lanes, becks and single pools legible while their
// corners still round off.
function ribbonOf(map, match) {
  const field = maskOf(map, match);
  for (let y = 0; y < field.rows; y++)
    for (let x = 0; x < field.cols; x++) {
      const i = y * field.cols + x;
      field.data[i] = (field.data[i] + (match(map[y][x]) ? 1 : 0)) / 2;
    }
  return field;
}

/* ── the ground layer ─────────────────────────────────────────────────────
   Pure: returns pixels, touches nothing. */

/**
 * @param {number[][]} map
 * @param {any} biome one of BIOMES
 * @param {{ winter?: boolean }} [opts]
 */
export function bakeWildGround(map, biome, { winter = false } = {}) {
  const ramp = (name) => R[(winter && WINTER[name]) || name];
  const cols = map[0].length,
    rows = map.length,
    width = cols * 16,
    height = rows * 16;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const ink = (x, y, color) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    pixels[i] = color >> 16;
    pixels[i + 1] = (color >> 8) & 255;
    pixels[i + 2] = color & 255;
    pixels[i + 3] = 255;
  };
  const has = (list) => {
    const set = new Set(list ?? []);
    return (t) => set.has(t);
  };
  const standing = new Set(Object.keys(biome.standing ?? {}).map(Number));
  const isBase = has(biome.base.tiles);
  const isStanding = (t) => standing.has(t);
  const isWater = has(biome.water?.tiles);
  const isCrag = has(biome.crag?.tiles);
  const isFord = has(biome.ford);
  const isPaved = has(biome.paved);
  const isBare = has(biome.bare);
  const isFalls = has(biome.falls);
  const covers = (biome.covers ?? []).map((c) => ({
    ...c,
    is: has(c.tiles),
    field: ribbonOf(map, has(c.tiles)),
    pal: ramp(c.ramp),
  }));
  const lanes = (biome.lanes ?? []).map((c) => ({
    ...c,
    is: has(c.tiles),
    // A bridge carries the lane, so the lane runs up to it without a gap.
    field: ribbonOf(map, (t) => c.tiles.includes(t) || t === T.BRIDGE || t === T.STEPS),
    pal: ramp(c.ramp),
  }));
  // Water runs on beneath a bridge; it does not stop on one side of it.
  const water = ribbonOf(map, (t) => isWater(t) || (!!biome.span && t === T.BRIDGE));
  const crag = ribbonOf(map, isCrag);
  const wood = maskOf(map, (t) => isStanding(t) && !isPaved(t) && t !== T.REEDS);
  const ford = ribbonOf(map, isFord);
  const base = ramp(biome.base.ramp);
  const under = ramp(biome.under);
  const wet = biome.water ? WATER[winter ? 'ice' : biome.water.ramp] : null;
  const bank = biome.water?.face ? R[biome.water.face] : null;
  const rock = biome.crag ? R[biome.crag.face] : null;
  const cap = biome.crag ? ramp(biome.crag.ramp) : null;
  const flow = biome.water?.flow;

  // Broad roll of the land plus any named hill. Only its slope is used: light
  // falls from the north-west, so a rise is pale on that side and dim beyond.
  const heightAt = (x, y) => {
    let h = wobble(x, y, 150, 104, 5) * 1.1 + wobble(x, y, 60, 44, 19) * 0.35;
    for (const d of biome.domes ?? []) {
      const q = Math.hypot((x / 16 - d.x) / d.rx, (y / 16 - d.y) / d.ry);
      if (q < 1) h += d.lift * (1 - q * q) * (1 - q * q);
    }
    return h;
  };

  // The slow noises only change every second pixel, so they are worked out once
  // per 2x2 cluster: the difference between a hitch and none on entering a zone.
  const half = (width >> 1) + 1;
  const fray = new Float32Array(half),
    patches = new Float32Array(half),
    shades = new Int8Array(half),
    pools = new Float32Array(half);
  const wetFlow = biome.puddles;
  const clusters = (y) => {
    for (let i = 0; i < half; i++) {
      const x = i * 2;
      fray[i] = wobble(x, y, 24, 18, 11) * 0.07 + wobble(x, y, 9, 7, 3) * 0.03;
      const patch = (patches[i] = wobble(x & ~3, y, 70, 46, 37));
      const roll = heightAt(x + 10, y + 10) - heightAt(x - 10, y - 10);
      shades[i] =
        (roll < -0.16 ? 1 : 0) +
        (roll < -0.34 ? 1 : 0) -
        (roll > 0.16 ? 1 : 0) -
        (roll > 0.34 ? 1 : 0) +
        (patch > 0.2 ? 1 : 0) -
        (patch < -0.24 ? 1 : 0);
      if (wetFlow || biome.moss) pools[i] = wobble(x, y, 26, wetFlow ? 11 : 20, 71);
    }
  };

  for (let y = 0; y < height; y++) {
    if (!(y & 1)) clusters(y);
    for (let x = 0; x < width; x++) {
      const tile = map[y >> 4][x >> 4];
      const cover = covers.find((c) => c.is(tile));
      const lane = lanes.find((c) => c.is(tile));
      if (isFalls(tile)) {
        ink(x, y, fallsColor(map, isFalls, x, y, wet));
        continue;
      }
      const span = !!biome.span && tile === T.BRIDGE;
      const wetTile = isWater(tile) || span;
      const cragTile = isCrag(tile);
      if (
        !(isBase(tile) || cover || lane || wetTile || cragTile || isBare(tile)) &&
        !(isStanding(tile) && !isPaved(tile))
      )
        continue;
      const fx = x / 16 - 0.5,
        fy = y / 16 - 0.5;
      // Two-pixel clusters fray every edge; never a screen of single noise.
      const g = fray[x >> 1];
      const patch = patches[x >> 1];
      // How far inside its own cell this pixel is: 1 at the centre, 0 at the
      // rim. Smoothing may round a corner, never repaint the middle of a cell.
      const core = Math.max(0, 1 - Math.hypot((x & 15) - 7.5, (y & 15) - 7.5) / 9.5);
      const shade = shades[x >> 1];

      let pal = base;
      let level = biome.base.level + shade;
      if (isStanding(tile) && !isPaved(tile)) {
        pal = under;
        level = 1 + (patch > 0.1 ? 1 : 0);
      }
      for (const c of covers) {
        if (!c.field.any) continue;
        const m = sample(c.field, fx, fy) + g * 1.6;
        if (m > c.at || (c.is(tile) && core > 0.45)) {
          pal = c.pal;
          level = c.level + shade - (m < c.at + 0.07 ? 1 : 0);
        }
      }
      let color = pal[step(level, 6)];

      if (biome.puddles && !wetTile && pal === base) {
        // Standing water winks between the tussocks and dries out at the bank.
        const pool = pools[x >> 1];
        if (pool > 0.27) color = wet[pool > 0.31 ? ((x + y * 3) % 23 < 5 && y & 1 ? 5 : 4) : 3];
        else if (pool > 0.235) color = pal[1];
      }
      if (biome.moss && pal === base && pools[x >> 1] > 0.17) {
        // Moss takes the damp hollows of the forest floor.
        pal = R[biome.moss];
        color = pal[step(level - (pools[x >> 1] < 0.21 ? 2 : 1), 6)];
      }

      let ribbon = 0;
      for (const c of lanes) {
        if (!c.field.any || wetTile || cragTile || (isStanding(tile) && !isPaved(tile))) continue;
        const m = sample(c.field, fx, fy) + g * 0.6;
        if (m > 0.4 || (c.is(tile) && core > 0.3)) {
          ribbon = m;
          let l = 4 + (patch > 0.14 ? 1 : 0) - (patch < -0.2 ? 1 : 0) - (m < 0.47 ? 1 : 0);
          if (c.setts) {
            // Broken courses of small stone, thinning out towards the verge.
            const row = (y >> 2) + 1;
            const joint = (x + row * 5 + ((hash(row, x >> 3, 41) * 4) | 0)) % 9;
            if (m > 0.5 && ((y & 3) === 3 || joint === 0) && hash(x >> 2, row, 13) > -0.2) l -= 1;
            else if (m > 0.56 && hash(x >> 3, row, 29) > 0.3) l += 1;
          } else if (c.ruts) {
            const wear = wobble(x & ~1, y & ~1, 40, 5, 47);
            if (m > 0.62 && wear > 0.24) l -= 1;
            else if (m > 0.62 && wear < -0.3) l += 1;
          }
          color = c.pal[step(l, 6)];
          pal = c.pal;
          level = l;
        }
      }

      if (biome.water && !cragTile) {
        const w = sample(water, fx, fy) + g * 1.2;
        const depth = wetTile ? Math.max(w, 0.36 + core * 0.3) : Math.min(w, 0.5 - core * 0.24);
        if (depth > 0.46) {
          const rip =
            flow === 'y'
              ? wobble(x & ~1, y, 7, 34, 61)
              : flow === 'x'
                ? wobble(x, y & ~1, 34, 7, 61)
                : wobble(x, y & ~1, 26, 10, 61);
          // Foam: thin threads along the current, never pools of white.
          const thread =
            flow === 'y' ? wobble(x, y, 2.6, 15, 67) : flow === 'x' ? wobble(x, y, 15, 2.6, 67) : 0;
          let l = depth > 0.86 ? 1 : depth > 0.7 ? 2 : depth > 0.56 ? 3 : 4;
          if (rip > 0.22) l += 1;
          else if (rip < -0.26) l -= 1;
          const shallows = ford.any ? sample(ford, fx, fy) + g : 0;
          if (shallows > 0.4) {
            // The Ford: the bed shows through, cobbled and quick with light.
            l = 4 + (rip > 0.12 ? 1 : 0);
            color = wet[l];
            const cob = hash(x >> 2, y >> 2, 31);
            if (cob > 0.22 && ((x & 3) < 3 && (y & 3) < 2)) color = R.stone[cob > 0.36 ? 5 : 4];
            if (thread > 0.24) color = wet[6];
          } else {
            color = wet[step(l, 5)];
            if (thread > (biome.water.swift ? 0.33 : 0.4)) color = wet[biome.water.swift ? 6 : 5];
          }
          pal = wet;
          // The bank: earth or stone seen face-on where land lies to the north.
          if (bank) {
            const land = sample(water, fx, fy - 0.42) + g * 1.2;
            const nearer = sample(water, fx, fy - 0.2) + g * 1.2;
            if (land < 0.4) {
              color = bank[nearer < 0.42 ? 4 : 2];
              if (hash(x >> 1, y >> 2, 57) > 0.3) color = bank[nearer < 0.42 ? 3 : 1];
              pal = bank;
            } else if (land < 0.47) color = wet[0];
          }
        } else if (depth > 0.3 && !ribbon) {
          // Damp margin, one step down whichever ramp this ground belongs to.
          color = pal[step(level - (depth > 0.38 ? 2 : 1), 6)];
        }
      }

      if (span) color = spanColor(map, x, y, R[biome.span], patch) ?? color;
      else if (biome.span && wetTile && tile !== T.BRIDGE && map[(y >> 4) - 1]?.[x >> 4] === T.BRIDGE)
        color = archColor(x, y & 15, R[biome.span]) ?? color;

      if (biome.crag) {
        let m = sample(crag, fx, fy) + g;
        if (cragTile) m = Math.max(m, 0.44 + core * 0.24);
        else m = Math.min(m, 0.5 - core * 0.2);
        if (m > 0.5) {
          // A crag is turf where it lies back and rock where it falls away.
          const south = sample(crag, fx, fy + 0.62) + g;
          const north = sample(crag, fx, fy - 0.3) + g;
          const side = sample(crag, fx + 0.5, fy) - sample(crag, fx - 0.5, fy);
          const crack = wobble(x & ~1, y, 6, 26, 83);
          const ledge = wobble(x, y & ~1, 40, 7, 91);
          if (south < 0.62) {
            const drop = Math.min(1, Math.max(0, (0.62 - south) / 0.42));
            let l = 4 - Math.round(drop * 2.4) + (ledge > 0.2 ? 1 : 0);
            if (crack > 0.2) l -= 1;
            if (crack < -0.36) l += 1;
            color = rock[step(l, 5)];
            pal = rock;
            if (winter && ledge > 0.24) color = R.snow[4];
          } else {
            const face = wobble(x + 9, y + 9, 46, 30, 23) - wobble(x - 5, y - 5, 46, 30, 23);
            let l = 3 + (face < -0.17 ? 1 : 0) - (face > 0.17 ? 1 : 0) + (side > 0.2 ? 1 : 0);
            if (north < 0.52) l = 6;
            else if (north < 0.6) l = 5;
            // Deep high ground climbs in shelves: a lit lip of turf, then a
            // broken face of rock below it, over and over up the mountain.
            const deep = sample(crag, fx, fy - 1) > 0.93 && sample(crag, fx, fy + 1) > 0.93;
            const shelf =
              (((y + wobble(x & ~1, y, 58, 200, 97) * 46 + wobble(x & ~1, y, 13, 90, 99) * 9) % 34) + 34) % 34;
            if (deep && shelf < 15) {
              if (shelf < 2) l = 6;
              else {
                const cut = 5 - ((shelf / 4) | 0) - (crack > 0.16 ? 1 : 0) + (crack < -0.3 ? 1 : 0);
                color = rock[step(winter && shelf < 5 ? 6 : cut, 6)];
                pal = rock;
              }
            }
            if (pal !== rock) {
              color = cap[step(l, 6)];
              pal = cap;
            }
          }
          if (m < 0.525) color = pal[step(pal === rock ? 0 : 2, 6)];
        } else {
          // Its shadow lies on the ground to the south-east.
          const over = sample(crag, fx - 0.18, fy - 0.6) + g;
          const near = sample(crag, fx - 0.1, fy - 0.3) + g;
          const dark = near > 0.5 ? 2 : over > 0.5 ? 1 : 0;
          if (dark) {
            const i = pal.indexOf(color);
            if (i >= 0) color = pal[step(i - dark, 6)];
          }
        }
      }

      if (!wetTile && !cragTile && !isStanding(tile)) {
        const over = sample(wood, fx - 0.16, fy - 0.42) + g * 0.5;
        const dark = over > 0.5 ? 2 : over > 0.27 ? 1 : 0;
        if (dark) {
          const i = pal.indexOf(color);
          if (i >= 0) color = pal[step(i - dark, 6)];
        }
      }
      ink(x, y, color);
    }
  }

  dress({ map, biome, winter, width, height, ink, ramp, lanes, wood, water, crag });
  return { width, height, pixels };
}

// Falling water: long broken threads, a dark lip of rock at each ledge it leaps
// from, and white at the foot where it meets the river.
function fallsColor(map, isFalls, x, y, wet) {
  let foot = y >> 4;
  while (isFalls(map[foot + 1]?.[x >> 4])) foot++;
  const left = (foot + 1) * 16 - y;
  const thread = wobble(x, y, 2.2, 30, 151) + wobble(x, y, 6, 70, 153) * 0.6;
  const ledge = (y + Math.round(wobble(x, 0, 9, 9, 157) * 14)) % 43;
  if (left < 9 + wobble(x, y, 5, 5, 159) * 10) return wet[thread > -0.1 ? 6 : 5];
  if (ledge < 3 && thread < 0.12) return R.stone[ledge ? 1 : 3];
  if (ledge < 8) return wet[thread > 0 ? 6 : 4];
  return wet[thread > 0.26 ? 6 : thread > 0.06 ? 5 : thread > -0.16 ? 4 : thread > -0.34 ? 3 : 2];
}

// A stone bridge carried on arches. The deck is a course of worn slabs between
// two kerbs; the arches show on the downstream face, over the water.
function spanColor(map, x, y, s, patch) {
  const above = map[(y >> 4) - 1]?.[x >> 4] === T.BRIDGE,
    below = map[(y >> 4) + 1]?.[x >> 4] === T.BRIDGE;
  const v = y & 15;
  if (!above && v < 5) return s[v < 1 ? 6 : v < 3 ? 5 : v < 4 ? 3 : 1];
  if (!below && v > 10) return s[v < 12 ? 6 : v < 14 ? 5 : 3];
  const row = y >> 2,
    joint = (x + (row % 2) * 6) % 12;
  if ((y & 3) === 3 || joint === 0) return s[2];
  return s[step(4 + (hash(row, (x + (row % 2) * 6) / 12 | 0, 19) > 0.2 ? 1 : 0) - (patch < -0.1 ? 1 : 0), 5)];
}
function archColor(x, v, s) {
  if (v > 11) return null;
  const u = (x % 32) - 16;
  const arch = Math.sqrt(Math.max(0, 1 - (u * u) / 150)) * 10;
  if (v > 11 - arch) return v > 8 ? null : s[0];
  if (v < 2) return s[1];
  return s[((x >> 3) + (v >> 2)) % 3 ? 3 : 2];
}

/* ── small things lying on the ground ───────────────────────────────────── */
function dress({ map, biome, winter, width, height, ink, ramp, lanes, wood, water, crag }) {
  const tileAt = (x, y) => map[y >> 4]?.[x >> 4];
  const open = new Set([
    ...biome.base.tiles,
    ...(biome.covers ?? []).flatMap((c) => c.tiles),
    ...(biome.bare ?? []),
  ]);
  const near = (field, x, y) => sample(field, x / 16 - 0.5, y / 16 - 0.5);
  const onLane = (x, y) => lanes.some((l) => l.field.any && near(l.field, x, y) > 0.24);
  const base = ramp(biome.base.ramp);
  const stamp = (cx, cy, marks) => {
    const home = tileAt(cx, cy);
    for (const [dx, dy, col] of marks) if (tileAt(cx + dx, cy + dy) === home) ink(cx + dx, cy + dy, col);
  };
  const tuft = (c) => [
    [-2, 0, c[1]], [-1, -1, c[6]], [0, 0, c[1]], [1, -2, c[6]], [1, -1, c[5]], [2, 0, c[1]],
  ];
  const flower = (c, p) => [
    [-2, 0, c[1]], [0, 0, c[1]], [2, 0, c[1]], [-2, -2, p], [-2, -1, c[2]],
    [1, -3, p], [1, -2, c[2]], [1, -1, c[2]], [3, -1, p],
  ];

  for (let y = 5; y < height - 5; y += 6)
    for (let x = 5; x < width - 5; x += 8) {
      const seed = hash(x, y, 89) + 0.5;
      const cx = x + Math.floor(seed * 5),
        cy = y + Math.floor((hash(y, x, 23) + 0.5) * 4);
      const tile = tileAt(cx, cy);
      if (!open.has(tile) || onLane(cx, cy)) continue;
      if (water.any && near(water, cx, cy) > 0.3) continue;
      if (crag.any && near(crag, cx, cy) > 0.4) continue;
      const cover = (biome.covers ?? []).find((c) => c.tiles.includes(tile));
      const c = cover ? ramp(cover.ramp) : base;
      const pick = hash(cx, cy, 7) + 0.5;
      const shaded = wood.any && near(wood, cx, cy) > 0.22;

      if (biome.rubble?.includes(tile)) {
        if (seed > 0.7) continue;
        const s = R.stone;
        stamp(cx, cy, [
          [-2, 0, s[1]], [-1, 0, s[1]], [0, 0, s[1]], [1, 0, s[1]], [2, 1, s[0]],
          [-2, -1, s[4]], [-1, -1, s[5]], [0, -1, s[4]], [1, -1, s[3]],
          [-1, -2, s[6]], [0, -2, s[5]],
        ]);
        continue;
      }
      if (biome.roots?.includes(tile)) {
        const b = [0x2a2117, 0x4a3c27, 0x6b583a];
        const lean = pick > 0.5 ? 1 : -1;
        stamp(cx, cy, Array.from({ length: 9 }, (_, i) => [
          i - 4, Math.round(Math.sin(i * 0.7) * 1.4) * lean, b[i % 3 === 0 ? 2 : 1],
        ]));
        stamp(cx, cy + 2, Array.from({ length: 7 }, (_, i) => [i - 3, 0, b[0]]));
        continue;
      }
      if (biome.heather?.includes(tile) && seed < 0.62) {
        stamp(cx, cy, [
          [-2, 0, c[1]], [-1, 0, 0x6d5570], [0, 0, 0x6d5570], [1, 0, c[1]], [2, 0, 0x6d5570],
          [-1, -1, 0xa585a0], [1, -2, 0xb79bb0], [2, -1, 0x8c6c8c], [0, -1, 0x8c6c8c],
        ]);
        continue;
      }
      if (tile === T.FERN && !winter) {
        const f = [0x33491f, 0x4d6b2b, 0x6c8a3b];
        stamp(cx, cy, [
          [0, 0, f[0]], [0, -1, f[1]], [0, -2, f[1]], [0, -3, f[2]], [-1, -2, f[2]], [-2, -1, f[2]],
          [-3, 0, f[1]], [1, -2, f[2]], [2, -1, f[2]], [3, 0, f[1]], [-1, 0, f[0]], [1, 0, f[0]],
        ]);
        continue;
      }
      if (tile === T.FLOWERS && !winter) {
        stamp(cx, cy, flower(c, PETALS[(cx * 3 + cy) % 4]));
        continue;
      }
      if (biome.fungi && shaded && seed < 0.09) {
        stamp(cx, cy, [
          [0, 0, 0xc9bd98], [0, -1, 0xd8cda8], [-1, -2, 0x9c4a30], [0, -2, 0xb9603c],
          [1, -2, 0x9c4a30], [0, -3, 0xd58a5a],
        ]);
        continue;
      }
      if (biome.fungi && seed < 0.2) {
        // Seedlings and bramble on the forest floor, never on a trodden way.
        stamp(cx, cy, [
          [-2, 0, 0x30401f], [-1, -1, 0x4d6630], [0, 0, 0x30401f], [0, -2, 0x65803c],
          [1, -1, 0x4d6630], [2, -1, 0x65803c], [2, 0, 0x30401f],
        ]);
        continue;
      }
      if (biome.flowers && pick < biome.flowers && !winter) {
        stamp(cx, cy, flower(c, PETALS[(cx + cy) % 4]));
        continue;
      }
      if (seed < (winter ? 0.08 : 0.2)) stamp(cx, cy, tuft(c));
    }

  if (biome.litter && !winter)
    // Fallen leaves gather under the trees they came from and thin out beyond.
    for (let y = 2; y < height - 2; y += 3)
      for (let x = 2; x < width - 3; x += 4) {
        const s = hash(x, y, 101) + 0.5;
        const cx = x + Math.floor(s * 4),
          cy = y + Math.floor((hash(y, x, 103) + 0.5) * 3);
        const tile = tileAt(cx, cy);
        if (!open.has(tile) && !lanes.some((l) => l.tiles.includes(tile))) continue;
        if (water.any && near(water, cx, cy) > 0.4) continue;
        const under = wood.any ? near(wood, cx, cy) : 0;
        const thick = (0.07 + under * 0.75) * biome.litter * (onLane(cx, cy) ? 0.35 : 1);
        if (hash(cx, cy, 107) + 0.5 > thick) continue;
        const col = (biome.drab ? DRAB : LITTER)[(cx * 7 + cy * 3) % 5];
        ink(cx, cy, col);
        ink(cx + 1, cy, col);
      }
}

/* ── what stands up, one strip per tile row ─────────────────────────────── */

/**
 * @param {number[][]} map
 * @param {any} biome
 * @param {{ winter?: boolean, needsRow?: (row: number) => boolean }} [opts]
 */
export function bakeWildStrips(map, biome, { winter = false, needsRow = () => true } = {}) {
  const width = map[0].length * 16;
  const strips = [];
  const kinds = biome.standing ?? {};
  for (let ty = 0; ty < map.length; ty++) {
    if (!needsRow(ty) || !map[ty].some((t) => kinds[t])) continue;
    const y0 = ty * 16 - RISE;
    const pixels = new Uint8ClampedArray(width * STRIP_H * 4);
    for (let tx = 0; tx < map[ty].length; tx++) {
      const kind = kinds[map[ty][tx]];
      if (!kind) continue;
      // Ink is held to the cell and most of its neighbours, so no crown ever
      // reaches across open ground and implies a wall that is not there.
      const lo = Math.max(0, tx * 16 - 13),
        hi = Math.min(width, tx * 16 + 29);
      const paint = (x, y, w, h, color) => {
        const left = Math.max(lo, Math.round(x)),
          right = Math.min(hi, Math.round(x + w)),
          top = Math.max(0, Math.round(y) - y0),
          bottom = Math.min(STRIP_H, Math.round(y + h) - y0);
        for (let py = top; py < bottom; py++)
          for (let px = left; px < right; px++) {
            const i = (py * width + px) * 4;
            pixels[i] = color >> 16;
            pixels[i + 1] = (color >> 8) & 255;
            pixels[i + 2] = color & 255;
            pixels[i + 3] = 255;
          }
      };
      paintStanding(kind, paint, map, tx, ty, { winter, kinds });
    }
    strips.push({ row: ty, y0, width, height: STRIP_H, pixels });
  }
  return strips;
}

/* ── scene wiring ───────────────────────────────────────────────────────── */
function texture(scene, key, { width, height, pixels }) {
  const canvas = scene.textures.createCanvas(key, width, height);
  const ctx = canvas.getContext();
  const image = ctx.createImageData(width, height);
  image.data.set(pixels);
  ctx.putImageData(image, 0, 0);
  canvas.refresh();
}

const keyFor = (zone, winter, part) => `wild-${part}-${zone}${winter ? '-winter' : ''}`;

/**
 * Lay the country under the zone. Textures are baked once and kept, so coming
 * back to a zone costs nothing; `setWildSeason` swaps them in place.
 */
export function drawWildScenery(scene, winter = false) {
  scene.wild = null;
  if (!BIOMES[scene.zoneKey]) return;
  const { map } = scene.zone;
  const { ground, strip } = bakeWild(scene, winter);
  const images = [scene.add.image(0, 0, ground).setOrigin(0).setDepth(1)];
  // Nothing of the tiles shows through ground without a gap in it, and a phone
  // need not draw them. They still stop the feet: colliding asks the tile data.
  scene.layer?.setVisible(!solid.has(ground));
  for (let row = 0; row < map.length; row++)
    // Only the inked stretches are drawn. Whole rows, mostly air, laid two or
    // three more screens of nothing over every frame.
    for (const [from, to] of standingRuns(map[row], BIOMES[scene.zoneKey]))
      images.push(
        scene.add
          .image(0, row * 16 - RISE, strip(row))
          .setOrigin(0)
          .setCrop(from, 0, to - from, STRIP_H)
          .setDepth(row * 16 + 15),
      );
  scene.wild = { images, winter };
}

/**
 * The stretches of a row with something standing on them, in pixels, wide
 * enough for the ink that leans over a neighbour (see `lo` and `hi` above).
 * @param {number[]} row
 * @param {any} biome
 * @returns {[number, number][]}
 */
export function standingRuns(row, biome) {
  const kinds = biome.standing ?? {};
  const runs = [];
  row.forEach((tile, tx) => {
    if (!kinds[tile]) return;
    const lo = Math.max(0, tx * 16 - 13),
      hi = Math.min(row.length * 16, tx * 16 + 29);
    const last = runs[runs.length - 1];
    if (last && lo - last[1] < 32) last[1] = hi;
    else runs.push([lo, hi]);
  });
  return runs;
}

const KEEP = 4; // countries kept painted: enough for any there-and-back
const painted = []; // zones, the latest last
const solid = new Set(); // ground textures with no clear pixel in them

/** @param {Uint8ClampedArray} pixels */
export function isSolid(pixels) {
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] !== 255) return false;
  return true;
}

/** Let go of the country longest left behind; it is painted afresh if ever seen again. */
function forget(textures) {
  while (painted.length > KEEP) {
    const end = new RegExp(`^wild-(ground|row\\d+)-${painted.shift()}(-winter)?$`);
    for (const key of textures.getTextureKeys()) if (end.test(key)) textures.remove(key);
  }
}

/**
 * Paint a zone's textures without showing them. Rivendell's winter is painted
 * this way while the player is reading, so that the year turns without a hitch.
 */
export function bakeWild(scene, winter) {
  const biome = BIOMES[scene.zoneKey];
  const { map } = scene.zone;
  if (painted.includes(scene.zoneKey)) painted.splice(painted.indexOf(scene.zoneKey), 1);
  painted.push(scene.zoneKey);
  forget(scene.textures);
  const ground = keyFor(scene.zoneKey, winter, 'ground');
  if (!scene.textures.exists(ground)) {
    const art = bakeWildGround(map, biome, { winter });
    texture(scene, ground, art);
    if (isSolid(art.pixels)) solid.add(ground);
  }
  const strip = (row) => keyFor(scene.zoneKey, winter, `row${row}`);
  for (const s of bakeWildStrips(map, biome, {
    winter,
    needsRow: (row) => !scene.textures.exists(strip(row)),
  }))
    texture(scene, strip(s.row), s);
  return { ground, strip };
}

/** Turn the year without leaving the zone. */
export function setWildSeason(scene, winter) {
  if (!scene.wild || scene.wild.winter === winter) return;
  for (const image of scene.wild.images) image.destroy();
  drawWildScenery(scene, winter);
}

/** Tint everything standing, for a zone whose dusk is a wash on the ground. */
export function shadeWild(scene, tint) {
  scene.wild?.images.slice(1).forEach((image) => image.setTint(tint));
}

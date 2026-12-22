// Faces for the dialogue box: one 36×40 bust for everyone who speaks, painted
// from a short description of the person rather than drawn one by one. Colours
// come from the same palettes as the walking sprites, so a face always matches
// the figure standing on the map; `FACES` adds what the book says about them.
import { CHAR_DEFS } from './characters.js';

export const FACE_W = 36;
export const FACE_H = 40;

const mix = (a, b, t) => {
  const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return (
    '#' +
    [0, 1, 2]
      .map((i) =>
        Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
/** Five tones from one: line, deep, shade, base, light. Shadows cool, lights warm. */
const ramp = (hex) => [
  mix(hex, '#120c1c', 0.74),
  mix(hex, '#1c1430', 0.46),
  mix(hex, '#33203c', 0.22),
  hex,
  mix(hex, '#fff2cc', 0.34),
];
const noise = (x, y, n = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

const HOBBIT = { w: 9, top: 9, chin: 28, jaw: 0.8, ears: 'hobbit', eyes: 3 };
const MAN = { w: 8, top: 7, chin: 29, jaw: 0.72, ears: 'round', eyes: 2 };
const ELF = { w: 7.6, top: 7, chin: 29, jaw: 0.6, ears: 'elf', eyes: 2, smooth: true };
const DWARF = { w: 9.4, top: 9, chin: 28, jaw: 0.9, ears: 'none', eyes: 2, nose: 1 };

/**
 * What the book tells us of each face, over the defaults of their people.
 * hair: curls | long | shag | thin | bald | braids. beard: long | dwarf | bush | short | stubble.
 * hat: wizard | tom | prim | hood | circlet | lace | lilies | cap | kerchief.
 */
export const FACES = {
  // Fairer than most, with a cleft chin and a bright eye.
  frodo: { ...HOBBIT, w: 8.4, jaw: 0.7, eye: '#4a6fa0', cleft: true },
  sam: { ...HOBBIT, eye: '#6a4a24', smile: 1, blush: true },
  pippin: { ...HOBBIT, w: 8.4, eye: '#4f7a4a', smile: 1, freckles: true },
  merry: { ...HOBBIT, eye: '#5a6a3a', smile: 1 },
  bilbo: { ...HOBBIT, eye: '#4a6a80', age: 1, smile: 1 },
  bilboelder: { ...HOBBIT, w: 8.2, eye: '#4a6a80', age: 3, hair: 'thin', smile: 1 },
  gaffer: { ...HOBBIT, w: 8.2, age: 3, hair: 'thin' },
  lobelia: { ...HOBBIT, w: 7.8, jaw: 0.6, hair: 'bun', hat: 'prim', frown: true, age: 1 },
  rosie: { ...HOBBIT, w: 8.4, jaw: 0.68, hair: 'long', lips: true, smile: 1, blush: true, eye: '#4a6fa0' },
  mrsmaggot: { ...HOBBIT, hair: 'bun', hat: 'kerchief', smile: 1, blush: true, lips: true },
  rumble: { ...HOBBIT, hair: 'bun', hat: 'kerchief', age: 2 },
  landlord: { ...HOBBIT, w: 9.6, jaw: 0.95, smile: 1, blush: true, hair: 'thin' },
  ted: { ...HOBBIT, w: 8.4, frown: true, sly: true },
  sandyman: { ...HOBBIT, age: 1, frown: true },
  noakes: { ...HOBBIT, w: 8.2, age: 3, hair: 'thin' },
  twofoot: { ...HOBBIT, smile: 1 },
  // Broad and thick-set, with a round red face.
  maggot: { ...HOBBIT, w: 10, jaw: 1, blush: true, hat: 'cap', hatColour: '#7a6038' },
  fatty: { ...HOBBIT, w: 10.4, jaw: 1.05, blush: true, smile: 1 },
  folco: { ...HOBBIT, w: 8.6, smile: 1 },
  lotho: { ...HOBBIT, w: 8, jaw: 0.62, frown: true, sly: true, spots: true },
  cotton: { ...HOBBIT, w: 9.4, hat: 'cap', hatColour: '#8c7440', smile: 1 },
  nob: { ...HOBBIT, smile: 1, blush: true, freckles: true },
  breelocal: { ...HOBBIT, smile: 1 },
  breelocal2: { ...HOBBIT, hair: 'curls' },
  // Long silver beard, eyebrows that stick out beyond his hat-brim.
  gandalf: { ...MAN, hair: 'long', hairColour: '#d2d2dc', beard: 'long', hat: 'wizard', hatColour: '#3f5f96', cloth: '#7f8296', collar: '#c8ccd8', brows: 2, age: 2, eye: '#2e3444', nose: 1 },
  gandalfrv: { ...MAN, hair: 'long', hairColour: '#d2d2dc', beard: 'long', cloth: '#8a8d9e', collar: '#c8ccd8', brows: 2, age: 2, eye: '#2e3444', nose: 1 },
  // A shaggy head of dark hair flecked with grey, and keen grey eyes in a pale stern face.
  strider: { ...MAN, hair: 'shag', hairColour: '#3a322c', flecks: '#8c8c88', beard: 'stubble', hat: 'cowl', eye: '#8fa3b0', stern: true, age: 1 },
  dunadan: { ...MAN, hair: 'shag', hairColour: '#3a322c', flecks: '#8c8c88', beard: 'stubble', eye: '#8fa3b0', collar: '#aeb8c8', stern: true },
  // Dark hair shorn about his shoulders, grey eyes proud of glance, a collar of silver.
  boromir: { ...MAN, w: 8.6, jaw: 0.82, hair: 'shag', hairColour: '#3a2c22', beard: 'short', eye: '#8a98a4', stern: true, collar: '#c6ced8', gem: '#f4f6fa' },
  // Short and fat, bald, with a red face.
  butterbur: { ...MAN, w: 9.8, jaw: 1.05, hair: 'bald', skin: '#eba888', blush: true, smile: 1, age: 1 },
  harry: { ...MAN, hair: 'shag', age: 2, beard: 'short' },
  // Swarthy and sneering, with heavy black brows.
  ferny: { ...MAN, hair: 'shag', hairColour: '#1f1a1a', brows: 2, sly: true, frown: true, beard: 'stubble' },
  southerner: { ...MAN, w: 7.6, hair: 'shag', sly: true, slant: true, skin: '#cdb27c', frown: true },
  tom: { ...MAN, w: 9.8, jaw: 1, hair: 'shag', hairColour: '#7a4a26', beard: 'bush', hat: 'tom', cloth: '#2f78b4', skin: '#e08a62', blush: true, smile: 2, eye: '#3f8fd0', age: 1 },
  goldberry: { ...ELF, ears: 'round', hair: 'long', hairColour: '#e2bf58', hat: 'lilies', cloth: '#4d8f58', eye: '#4f8a8a', lips: true, smile: 1 },
  elrond: { ...ELF, hair: 'long', hairColour: '#2c2632', hat: 'circlet', eye: '#8f9cae', stern: true, collar: '#c4ccda' },
  // Braids of dark hair, and a cap of silver lace netted with small gems.
  arwen: { ...ELF, w: 7.2, jaw: 0.54, hair: 'long', hairColour: '#251d2c', hat: 'lace', eye: '#8f9cae', lips: true, collar: '#dfe6f0' },
  glorfindel: { ...ELF, hair: 'long', hairColour: '#eec64e', eye: '#5f86b0', smile: 1, collar: '#ffffff' },
  gildor: { ...ELF, hair: 'long', hairColour: '#e6cc6c', eye: '#5f86b0', smile: 1 },
  lindir: { ...ELF, hair: 'long', smile: 1, eye: '#6d8f7a' },
  erestor: { ...ELF, hair: 'long', eye: '#8f9cae', stern: true },
  galdor: { ...ELF, hair: 'long', eye: '#6d8fa0' },
  legolas: { ...ELF, hair: 'long', eye: '#5f86b0', cloth: '#5d7f4a', collar: '#8a6a3c' },
  elf_a: { ...ELF, hair: 'long', eye: '#8f9cae' },
  elf_b: { ...ELF, hair: 'long', eye: '#5f86b0' },
  elf_c: { ...ELF, hair: 'long', eye: '#8f9cae' },
  // A forked beard to his belt, white as his cloth, and a chain of silver and diamonds.
  gloin: { ...DWARF, hair: 'shag', hairColour: '#ebe9e2', beard: 'dwarf', brows: 2, age: 2, collar: '#c6ced8', gem: '#dff4ff', cloth: '#e4e2d6' },
  gimli: { ...DWARF, hair: 'shag', hairColour: '#9c4a24', beard: 'dwarf', brows: 2, hat: 'hood', hatColour: '#5d6a74', cloth: '#7f8b94' },
  breedwarf: { ...DWARF, hair: 'shag', hairColour: '#7a553a', beard: 'dwarf', brows: 1, hat: 'hood', hatColour: '#6a4c38' },
};

/** @param {string} key @returns {boolean} whether this speaker has a face to show */
export const hasFace = (key) => key in FACES;

/**
 * @param {string} key a speaker in FACES
 * @returns {string[]} FACE_W × FACE_H colours, row by row, every pixel opaque
 */
export function paintFace(key) {
  const f = FACES[key];
  const pal = CHAR_DEFS[key]?.pal ?? {};
  const buf = new Array(FACE_W * FACE_H);
  const cx = 17.5;
  const at = (x, y) => y * FACE_W + x;
  const put = (x, y, colour) => {
    if (x >= 0 && y >= 0 && x < FACE_W && y < FACE_H) buf[at(x, y)] = colour;
  };
  // One lit form: a mask, a five-tone ramp, and the ball it is rounded on.
  const form = (inside, tones, { x: ox = cx, y: oy, rx, ry, grain = null, edge = 0 }) => {
    for (let y = 0; y < FACE_H; y++)
      for (let x = 0; x < FACE_W; x++) {
        if (!inside(x, y)) continue;
        const g = grain ? grain(x, y) : 0;
        const l = -((x - ox) / rx) * 0.62 - ((y - oy) / ry) * 0.6 + g;
        let tone = l > 0.5 ? 4 : l > -0.22 ? 3 : l > -0.66 ? 2 : 1;
        if (!(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && (y + 1 >= FACE_H || inside(x, y + 1))))
          tone = edge;
        put(x, y, tones[tone]);
      }
  };

  const skin = ramp(f.skin ?? pal.S ?? '#e8c09a');
  const hairBase = f.hairColour ?? pal.h ?? '#6a4a2a';
  const hair = ramp(hairBase);
  const cloth = ramp(f.cloth ?? pal.V ?? pal.R ?? '#6a6a5a');
  const collar = ramp(f.collar ?? pal.C ?? mix(cloth[3], '#ffffff', 0.3));
  const style = f.hair ?? 'curls';

  /* ── a dim room behind them, lighter on the lit side ── */
  const back = ramp(mix(cloth[3], '#4a3a26', 0.72));
  for (let y = 0; y < FACE_H; y++)
    for (let x = 0; x < FACE_W; x++) {
      const d = Math.hypot(x - 11, y - 13) / 30 + (noise(x, y) - 0.5) * 0.1;
      put(x, y, d < 0.36 ? back[2] : d < 0.8 ? back[1] : back[0]);
    }

  const { w, top, chin } = f;
  const mid = (top + chin) / 2 + 0.5;
  const tall = (chin - top) / 2 + 0.5;
  /** Half the width of the face at row y: a round skull narrowing to the jaw. */
  const half = (y) => {
    const t = (y - mid) / tall;
    if (t < -1 || t > 1) return -1;
    const round = Math.sqrt(1 - Math.abs(t) ** 2.5);
    return w * round * (t > 0 ? 1 - (1 - f.jaw) * t * 0.9 : 1);
  };
  const face = (x, y) => Math.abs(x - cx) <= half(y);
  const eyeY = Math.round(mid + 0.5);

  /* ── hair that falls behind the head ── */
  const strand = (x, y) => (noise(Math.round(x + Math.sin(y / 5) * 1.2), 0, 7) - 0.5) * 1.1;
  if (style === 'long' || style === 'shag') {
    const end = style === 'long' ? 38 : 31;
    const wide = w + (style === 'long' ? 3 : 3.4);
    const ragged = (x) => end - Math.round(noise(x, 3, 2) * 4);
    form(
      (x, y) => {
        const r = Math.abs(x - cx);
        if (y < mid) return Math.hypot(r / wide, (y - mid) / (tall + 2.4)) <= 1;
        return y <= ragged(x) && r <= wide + (y - mid) * 0.05;
      },
      hair,
      { y: mid, rx: wide, ry: 17, grain: strand },
    );
  }

  /* ── shoulders and collar ── */
  const slope = (x) => 31 + Math.max(0, Math.abs(x - cx) - 5) ** 1.35 * 0.26;
  form((x, y) => y >= slope(x) && Math.abs(x - cx) < 16.5, cloth, {
    y: 35,
    rx: 17,
    ry: 9,
    grain: (x, y) => (noise(x >> 1, y >> 1, 4) - 0.5) * 0.25,
  });
  form((x, y) => Math.abs(x - cx) <= 3.6 && y >= chin - 4 && y < 34, skin, { y: 24, rx: 5, ry: 9 });
  form(
    (x, y) => {
      const r = Math.abs(x - cx);
      return y >= 29.5 + r * 0.16 && y <= 36 - r * 0.42 && r >= (35 - y) * 0.8 && r <= 7.6;
    },
    collar,
    { x: cx - 2, y: 32, rx: 12, ry: 10 },
  );
  if (f.gem) {
    put(17, 36, f.gem);
    put(18, 36, f.gem);
    put(17, 37, mix(f.gem, '#6080a0', 0.4));
    put(18, 37, mix(f.gem, '#6080a0', 0.6));
  }

  /* ── ears ── */
  // Set after the hair, further down: a hobbit's leaf-shaped tip shows through it.
  const ears = () => {
    if (f.ears === 'none' || f.hat === 'kerchief' || (style === 'long' && f.ears !== 'elf')) return;
    for (const side of [-1, 1]) {
      const edge = cx + side * (half(eyeY) + 0.5);
      const tones = side < 0 ? [skin[0], skin[3], skin[4]] : [skin[0], skin[2], skin[3]];
      // Width of the ear on each row from the tip down.
      const shape = { hobbit: [1, 1, 2, 2, 2, 1], elf: [1, 1, 1], round: [1, 2, 2, 1] }[f.ears];
      const from = eyeY - { hobbit: 4, elf: 3, round: 1 }[f.ears];
      shape.forEach((n, k) => {
        const y = from + k;
        const x0 = Math.round(edge + side * (f.ears === 'round' ? 0 : k < 2 ? 1 : 0));
        for (let q = 0; q < n; q++) put(x0 + side * q, y, q === 0 && k > 1 ? tones[1] : tones[2]);
        put(x0 + side * n, y, tones[0]);
        if (k === 0) put(x0, y - 1, tones[0]);
      });
    }
  };

  /* ── the face ── */
  form(face, skin, { x: cx - 1, y: mid - 1, rx: w * 1.12, ry: tall * 1.25 });
  const lx = Math.round(cx - w * 0.44);
  const rx = Math.round(cx + w * 0.44);
  const browColour = f.brows === 2 ? hair[3] : mix(hair[1], skin[1], 0.25);
  for (const [ex, side] of [
    [lx, -1],
    [rx, 1],
  ]) {
    // The socket, the lid, the white, the iris and one point of light.
    for (let x = ex - 2; x <= ex + 2; x++) put(x, eyeY - 1, skin[2]);
    for (let x = ex - 1; x <= ex + 1; x++) {
      put(x, eyeY - 1, skin[0]);
      put(x, eyeY, '#efe9dc');
      if (f.eyes === 3) put(x, eyeY + 1, '#d9d2c4');
    }
    if (f.sly) put(ex + side, eyeY, skin[1]);
    if (f.slant) put(ex + side * 2, eyeY - 2, skin[0]);
    const iris = f.eye ?? '#5a4630';
    if (f.eyes === 3) {
      put(ex, eyeY, mix(iris, '#0c0a14', 0.62));
      put(ex, eyeY + 1, mix(iris, '#ffffff', 0.12));
      put(ex - 1, eyeY, '#ffffff');
    } else {
      put(ex, eyeY, mix(iris, '#0c0a14', 0.72));
      put(ex + 1, eyeY, iris);
    }
    if (f.age > 1 || f.stern) put(ex + side, eyeY + (f.eyes === 3 ? 2 : 1), skin[2]);
    // Brows: down toward the nose for a frown, up at the ends for wizards.
    const by = eyeY - 4;
    for (let i = -2; i <= 2; i++) {
      const inner = i * -side; // 2 at the nose, -2 at the temple
      const y = by + (f.frown || f.stern ? (inner > 0 ? 1 : 0) : inner < -1 ? 1 : 0);
      put(ex + i, y, browColour);
      if (f.brows === 2) put(ex + i, y + 1, inner < 0 ? hair[2] : hair[1]);
    }
    if (f.brows === 2) put(ex + side * 3, by - 1, hair[3]);
  }
  // Nose: lit down the bridge, shaded beside and beneath.
  const noseY = eyeY + 4;
  for (let y = eyeY; y < noseY; y++) {
    put(17, y, skin[4]);
    put(19, y, skin[2]);
  }
  put(16, noseY, skin[2]);
  put(17, noseY, skin[3]);
  put(18, noseY, skin[3]);
  put(19, noseY, skin[1]);
    if (f.nose) {
    put(16, noseY, skin[3]);
    put(20, noseY, skin[1]);
    put(16, noseY - 1, skin[4]);
  }
  // Mouth.
  const my = noseY + (f.eyes === 3 ? 2 : 3);
  const lip = f.lips ? '#a8483e' : mix(skin[0], '#7a2a24', 0.4);
  for (let x = 16; x <= 20; x++) put(x, my, lip);
  if (f.smile) {
    put(15, my - 1, lip);
    put(21, my - 1, lip);
    if (f.smile > 1) for (let x = 16; x <= 20; x++) put(x, my + 1, x > 16 && x < 20 ? '#f2e6d4' : lip);
  }
  if (f.frown) {
    put(15, my + 1, lip);
    put(21, my + 1, lip);
  }
  for (let x = 17; x <= 19; x++) put(x, my + (f.smile > 1 ? 2 : 1), f.lips ? '#c8665a' : skin[2]);
  if (f.cleft) put(18, chin - 1, skin[1]);
  if (f.blush)
    for (const [ex, s] of [
      [lx - 1, 0],
      [rx + 1, 1],
    ])
      for (let x = -1; x <= 1; x++)
        for (let y = 0; y < 2; y++) put(ex + x, noseY - 1 + y, mix(skin[3 - s], '#d4523c', 0.34 - y * 0.08));
  if (f.freckles) for (const [x, y] of [[lx - 1, 0], [lx + 1, 1], [rx, 0], [rx + 1, 1], [lx, 1]]) put(x, noseY - 1 + y, mix(skin[3], '#9c5a30', 0.45));
  if (f.spots) for (const [x, y] of [[lx, 1], [rx + 1, 0], [18, 4]]) put(x, noseY + y, mix(skin[3], '#b84a3c', 0.5));
  if (f.age) {
    // Lines beside the mouth, then beneath the eyes, then across the brow.
    put(14, noseY + 1, skin[2]);
    put(22, noseY + 1, skin[1]);
    put(13, noseY + 2, skin[2]);
    put(23, noseY + 2, skin[1]);
    if (f.age > 1) for (let x = 14; x <= 21; x++) if (x % 4) put(x, eyeY - 6, skin[2]);
    if (f.age > 2)
      for (const x of [lx - 1, lx, rx, rx + 1]) put(x, eyeY + 3, skin[2]);
  }

  /* ── beards ── */
  const beardGrain = (x, y) => (noise(Math.round(x + Math.sin(y / 3) * 0.8), 1, 5) - 0.5) * 1.2;
  if (f.beard === 'stubble')
    for (let y = my - 2; y <= chin; y++)
      for (let x = 8; x < 28; x++)
        if (face(x, y) && Math.abs(x - cx) < half(y) - 0.6 && (x + y) % 2 === 0 && !(y === my && x > 15 && x < 21) && (y > my + 1 || Math.abs(x - cx) > 3.5))
          put(x, y, mix(skin[2], hair[2], 0.42));
  if (f.beard && f.beard !== 'stubble') {
    const kind = f.beard;
    const reach = { long: 40, dwarf: 40, bush: 35, short: chin + 1 }[kind];
    const spread = { long: w - 0.6, dwarf: w + 2.2, bush: w + 1, short: w - 0.4 }[kind];
    form(
      (x, y) => {
        const r = Math.abs(x - cx);
        if (y > reach) return false;
        // A gap for the mouth, under a moustache that meets on either side.
        if (y >= my && y <= my + (f.smile > 1 ? 1 : 0) && r < 2.6) return false;
        const line = kind === 'short' ? my - 1 + (r < 5 ? 0 : -2) : my - 2 + (r > 5.5 ? -(r - 5.5) * 1.6 : 0);
        if (y < line) return false;
        if (y <= chin - 3) return r <= Math.max(half(y) + (kind === 'dwarf' ? 1.6 : 0.4), 0);
        const t = (y - (chin - 3)) / Math.max(1, reach - chin + 3);
        if (kind === 'dwarf' && y > 35 && r < (y - 35) * 0.5) return false; // forked
        return r <= spread * (kind === 'long' ? 1 - t * 0.35 : kind === 'short' ? 0.92 - t * 0.5 : 1 - t * t * 0.45);
      },
      hair,
      { y: my + 3, rx: w * 1.5, ry: 15, grain: beardGrain },
    );
    if (kind === 'dwarf')
      for (const x of [12, 23]) {
        put(x, 36, '#d8b050'); // a ring on each plait
        put(x + (x < 18 ? 1 : -1), 36, '#a87c2c');
      }
  }

  /* ── hair over the brow ── */
  /** Round locks, each its own little ball, laid one over another. */
  const locks = (balls) => {
    for (const [bx, by, r] of balls)
      form((x, y) => Math.hypot(x - bx, y - by) <= r, hair, { x: bx, y: by, rx: r * 1.1, ry: r * 1.1, edge: 1 });
  };
  const around = (from, to, step, out, r) => {
    const balls = [];
    for (let a = from; a <= to; a += step) {
      const t = (a * Math.PI) / 180;
      const n = noise(a, 1, 6);
      balls.push([cx + Math.cos(t) * (w + out), mid + Math.sin(t) * (tall + out + 0.4), r + n * 0.7]);
    }
    return balls;
  };
  const crown = (depth, fringe) => (x, y) => {
    const r = Math.abs(x - cx);
    const outer = Math.hypot(r / (w + 1.6), (y - mid) / (tall + depth)) <= 1;
    if (!outer) return false;
    const brow = top + fringe + noise(x >> 1, 1, 9) * 2.6 - (r / w) ** 2 * -4.4;
    return y <= brow || (r > w - 0.8 && y <= eyeY + 1);
  };
  if (style === 'curls') {
    form(crown(2.6, 2.6), hair, { y: 10, rx: 15, ry: 12 });
    locks(around(-192, 12, 17, 0.5, 2.5));
    locks(around(-150, -30, 24, -2.6, 2.4));
    const fringe = [];
    for (let k = 0; k < 5; k++)
      fringe.push([cx - w * 0.72 + k * w * 0.36, top + 3 + Math.abs(k - 2) * 0.7 + noise(k, w, 8) * 1.2, 2.2]);
    locks(fringe);
  }
  if (style === 'shag') form(crown(2.4, 3.6), hair, { y: 10, rx: 15, ry: 12, grain: strand });
  if (style === 'long') {
    // Parted, and drawn back from the brow on either side.
    form(
      (x, y) => {
        const r = Math.abs(x - cx);
        if (Math.hypot(r / (w + 1.8), (y - mid) / (tall + 2.2)) > 1 && y < mid) return false;
        if (y >= mid && (r > w + 2.6 || y > 33)) return false;
        return y <= top + 3.4 + r * r * 0.1 || (r > half(Math.min(y, chin)) - 1.1 && y > eyeY - 4 && r > 5.4);
      },
      hair,
      { y: 13, rx: 14, ry: 18, grain: strand },
    );
    for (let y = top - 1; y < top + 3; y++) put(17, y, hair[1]);
  }
  if (style === 'bun') form(crown(2, 2.4), hair, { y: 10, rx: 14, ry: 12, grain: strand });
  if (style === 'thin') {
    // What is left of it: curls about the ears and a wisp on top.
    locks([...around(-196, -160, 16, 0.6, 2.4), ...around(-20, 16, 16, 0.6, 2.4)]);
    locks(around(-112, -68, 22, 0, 1.7));
  }
  if (style === 'bald') {
    form((x, y) => Math.abs(x - cx) > w - 1.4 && Math.abs(x - cx) < w + 2.4 && y > eyeY - 6 && y < eyeY + 4, hair, { y: 17, rx: 14, ry: 10, grain: strand });
    put(13, top + 2, '#fff2dc');
    put(14, top + 2, '#fff2dc');
    put(13, top + 3, skin[4]);
  }
  if (f.flecks)
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(noise(i, 1, 3) * FACE_W),
        y = Math.floor(noise(i, 2, 3) * 26) + 4;
      if (hair.includes(buf[at(x, y)]) && buf[at(x, y)] !== hair[0]) {
        put(x, y, f.flecks);
        if (hair.includes(buf[at(x, Math.min(39, y + 1))])) put(x, y + 1, mix(f.flecks, hair[2], 0.5));
      }
    }

  ears();

  /* ── hats, hoods and jewels ── */
  const hat = ramp(f.hatColour ?? '#5a5a4a');
  if (f.hat === 'wizard') {
    form((x, y) => y < 9 && Math.abs(x - cx - 0.5) <= 5.4 + y * 0.52, hat, { y: 4, rx: 10, ry: 9 });
    form((x, y) => Math.hypot((x - cx) / 16.5, (y - 9.6) / 2.7) <= 1, hat, { y: 7, rx: 17, ry: 5 });
    for (let x = 9; x < 27; x++) put(x, 6, hat[1]);
  }
  if (f.hat === 'tom') {
    const felt = ramp('#6e5030');
    form((x, y) => y < 8 && Math.abs(x - cx) <= 7.6 + (y < 3 ? 0.8 : 0), felt, { y: 4, rx: 10, ry: 9 });
    form((x, y) => Math.hypot((x - cx) / 14, (y - 8.6) / 2.2) <= 1, felt, { y: 7, rx: 15, ry: 5 });
    for (let x = 10; x < 26; x++) put(x, 6, '#c8a03c');
    for (let i = 0; i < 9; i++) {
      put(25 + (i >> 1), 7 - i, '#2f86d8');
      put(26 + (i >> 1), 7 - i, i % 3 ? '#5fb0f0' : '#1f5a9c');
    }
  }
  if (f.hat === 'prim') {
    const felt = ramp('#4a3549');
    form((x, y) => y > 3 && y < 10 && Math.abs(x - cx) <= 6.5, felt, { y: 5, rx: 9, ry: 6 });
    form((x, y) => y >= 9 && y <= 11 && Math.abs(x - cx) <= 11, felt, { y: 9, rx: 12, ry: 5 });
    for (const [x, y, k] of [[22, 7, 0], [23, 7, 1], [22, 8, 1], [23, 6, 0], [24, 7, 1], [23, 8, 1]]) put(x, y, k ? '#c04060' : '#e88098');
  }
  if (f.hat === 'cap') {
    form((x, y) => y > 3 && y < 11 && Math.hypot((x - cx) / (w + 2), (y - 11) / 7) <= 1, hat, { y: 8, rx: 12, ry: 8, grain: (x, y) => ((x + y) % 3 ? 0 : -0.2) });
    form((x, y) => y >= 10 && y <= 12 && Math.abs(x - cx) <= w + 1, hat, { y: 11, rx: 14, ry: 4 });
  }
  if (f.hat === 'kerchief') {
    const linen = ramp('#d8c8a4');
    form((x, y) => y < 12 + Math.abs(x - cx) * 0.55 && Math.hypot((x - cx) / (w + 2.4), (y - 15) / 12) <= 1, linen, { y: 9, rx: 13, ry: 12 });
    for (let x = 9; x < 27; x += 3) for (let y = 5; y < 14; y += 3) if (linen.indexOf(buf[at(x, y)]) > 1) put(x, y, '#b05a48');
  }
  if (f.hat === 'hood' || f.hat === 'cowl') {
    const wool = f.hat === 'cowl' ? ramp(mix(cloth[3], '#30382c', 0.35)) : hat;
    if (f.hat === 'hood')
      form((x, y) => {
        const r = Math.abs(x - cx);
        const out = Math.hypot(r / (w + 4), (y - mid + 1) / (tall + 4.4)) <= 1 || (y > mid && y < 32 && r < w + 3.6);
        return out && !(Math.hypot(r / (w + 0.2), (y - mid - 1) / (tall - 0.6)) <= 1) && (y < mid + 4 || r > w + 0.4);
      }, wool, { y: 12, rx: 15, ry: 18 });
    else
      form((x, y) => {
        const r = Math.abs(x - cx);
        return r < 13 && y >= 29 + Math.max(0, r - 6) * 0.45 && y <= 36 - r * 0.12 && r >= (34 - y) * 1.1;
      }, wool, { y: 31, rx: 15, ry: 7 });
  }
  if (f.hat === 'circlet') {
    for (let x = 10; x <= 25; x++) {
      const y = top + 4 + Math.round(Math.abs(x - cx) * 0.12);
      if (Math.abs(x - cx) <= half(y) + 0.6) put(x, y, x < 16 ? '#f0f4fa' : '#aab4c4');
    }
    put(17, top + 5, '#cfe6ff');
    put(18, top + 5, '#8fb4e0');
  }
  if (f.hat === 'lace')
    for (let y = top - 2; y < top + 3; y++)
      for (let x = 9; x < 27; x++)
        if (hair.includes(buf[at(x, y)]) && (x + y) % 2 === 0) put(x, y, (x * 3 + y) % 8 === 0 ? '#ffffff' : '#a8b4c8');
  if (f.hat === 'lilies')
    for (const [x, y] of [[9, 12], [12, 8], [17, 6], [22, 8], [26, 12]]) {
      put(x - 1, y + 1, '#4f8a4a');
      put(x + 1, y + 1, '#3d6e3c');
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) put(x + dx, y + dy, '#f6f2e4');
      put(x, y, '#e8c040');
    }
  return buf;
}

/** The whole gallery on one strip, in FACE_KEYS order. */
export const FACE_KEYS = Object.keys(FACES);
export function paintFaces(c) {
  FACE_KEYS.forEach((key, i) => {
    paintFace(key).forEach((colour, n) => {
      c.fillStyle = colour;
      c.fillRect(i * FACE_W + (n % FACE_W), Math.floor(n / FACE_W), 1, 1);
    });
  });
}

// Figures for the long road: Asfaloth (with Frodo or Glorfindel up), the Nine
// in the two ways Frodo sees them, three stone trolls and the flat stone on
// Weathertop. Sheets are canvas; the rest are Phaser graphics drawn at a
// feet-origin so the caller only chooses a position and depth.
import { px, rc } from './helpers.js';

const FW = 32;
export const STEED_FRAMES = 5; // 0-1 Frodo up, 2-3 Glorfindel up, 4 riderless

function horse(c, x, pose) {
  const K = '#56607a', W = '#f2f4f8', S = '#c6ccd8', M = '#e6e2cc';
  rc(c, x + 6, 14, 18, 8, K);
  rc(c, x + 7, 15, 16, 6, W);
  rc(c, x + 9, 18, 12, 3, S);
  rc(c, x + 23, 15, 3, 5, W);
  rc(c, x + 22, 9, 4, 7, K);
  rc(c, x + 23, 10, 2, 6, W);
  rc(c, x + 24, 7, 5, 4, K);
  rc(c, x + 25, 8, 4, 2, W);
  px(c, x + 28, 9, S);
  px(c, x + 26, 8, '#28304a');
  px(c, x + 24, 6, K); px(c, x + 26, 6, K);
  rc(c, x + 21, 8, 2, 7, M);
  rc(c, x + 4, 14, 3, 2, M);
  rc(c, x + 2, 15, 3, 2, M);
  px(c, x + 1, 17, M);
  const legs = [
    [[8, 22, 7], [12, 22, 6], [18, 22, 6], [22, 22, 7]],
    [[7, 22, 6], [11, 23, 6], [19, 23, 6], [23, 22, 6]],
    [[8, 22, 7], [12, 22, 7], [18, 22, 7], [22, 22, 7]],
  ][pose];
  for (const [lx, ly, lh] of legs) {
    rc(c, x + lx, ly, 2, lh, K);
    px(c, x + lx, ly + 1, S);
  }
}

function rider(c, x, who) {
  if (who === 'frodo') {
    // A small hobbit, bowed low along the neck, in a grey-green cloak.
    rc(c, x + 13, 7, 6, 8, '#2c3a30');
    rc(c, x + 14, 8, 4, 6, '#5a6e5a');
    rc(c, x + 15, 3, 5, 5, '#2c3a30');
    rc(c, x + 16, 4, 3, 3, '#e8c49c');
    rc(c, x + 15, 3, 4, 1, '#6a4a2a');
    px(c, x + 12, 9, '#5a6e5a');
    px(c, x + 19, 9, '#e8c49c');
    rc(c, x + 10, 8, 3, 6, '#5a6e5a');
  } else {
    // The Elf-lord: tall, pale-cloaked, gold hair streaming behind.
    rc(c, x + 12, 2, 6, 13, '#8a94a8');
    rc(c, x + 13, 3, 4, 11, '#f0f2f6');
    rc(c, x + 13, 0, 5, 4, '#f0d050');
    rc(c, x + 14, 1, 3, 3, '#f4dcc0');
    rc(c, x + 10, 1, 3, 6, '#e0b838');
    rc(c, x + 8, 3, 2, 6, '#e0b838');
    rc(c, x + 10, 8, 3, 7, '#d8dce4');
    px(c, x + 18, 8, '#f4dcc0'); px(c, x + 19, 9, '#f4dcc0');
  }
}

export function makeSteedSheet() {
  const canvas = document.createElement('canvas');
  canvas.width = FW * STEED_FRAMES;
  canvas.height = FW;
  const c = canvas.getContext('2d');
  /** @type {[number, number, 'frodo'|'elf'|null][]} */
  const frames = [[0, 0, 'frodo'], [1, 1, 'frodo'], [2, 0, 'elf'], [3, 1, 'elf'], [4, 2, null]];
  for (const [frame, pose, who] of frames) {
    horse(c, frame * FW, pose);
    if (who) rider(c, frame * FW, who);
  }
  return canvas.toDataURL();
}

/**
 * One of the Nine, feet at (0,0). Unseen they are black cloaks with nothing in
 * the hood; through the Ring they are tall, pale and crowned.
 * @param {import('phaser').GameObjects.Graphics} g @param {boolean} seen @param {boolean} [leader]
 */
export function drawWraith(g, seen, leader = false) {
  g.clear();
  const [out, dim, body, lit] = seen
    ? [0x4c5266, 0x8088a0, 0xb4bccc, 0xe8eef6]
    : [0x020204, 0x07070c, 0x101018, 0x232330];
  const r = (x, y, w, h, c, a = 1) => g.fillStyle(c, a).fillRect(x, y, w, h);
  g.fillStyle(0x000000, seen ? 0.22 : 0.45).fillEllipse(0, 1, 24, 6);
  // A long robe: narrow at the shoulder, falling in folds to a torn hem.
  for (let y = 0; y < 34; y++) {
    const half = Math.round(4.5 + (y / 34) ** 1.5 * 6);
    const top = -34 + y;
    r(-half - 1, top, half * 2 + 2, 1, out);
    r(-half, top, half * 2, 1, body);
    r(half - Math.ceil(half * 0.55), top, Math.ceil(half * 0.55), 1, dim);
    r(-half + 1, top, 1, 1, lit);
    if (y > 9) r(-1 - Math.round(y / 15), top, 1, 1, dim);
    if (y > 14) r(2 + Math.round(y / 12), top, 1, 1, out);
  }
  for (const [x, h] of [[-11, 2], [-7, 4], [-3, 2], [1, 3], [5, 5], [9, 2]]) r(x, -1, 3, h - 1, body);
  for (const x of [-8, -4, 0, 4, 8]) r(x, -3, 1, 4, out);
  // Shoulders and the deep hood.
  r(-8, -34, 16, 4, out);
  r(-7, -34, 14, 4, body);
  r(-7, -34, 5, 1, lit);
  r(-6, -44, 12, 11, out);
  r(-4, -46, 8, 2, out);
  r(-5, -44, 10, 10, body);
  r(-3, -45, 6, 1, body);
  r(-5, -43, 1, 8, lit);
  r(3, -44, 2, 10, dim);
  if (!seen) {
    r(-3, -42, 6, 8, 0x000000);
    return;
  }
  // Through the Ring: a white face, burning eyes, and grey hair under a helm.
  r(-3, -42, 6, 8, 0xeef2f8);
  r(-3, -42, 1, 8, 0xaab2c2);
  r(2, -41, 1, 7, 0xaab2c2);
  r(-2, -40, 2, 1, 0x2a2030);
  r(1, -40, 1, 1, 0x2a2030);
  r(-1, -40, 1, 1, 0xff5a3a);
  r(1, -40, 1, 1, 0xff5a3a);
  r(-1, -36, 2, 1, 0x6a7082);
  r(-5, -44, 10, 2, 0xc8d0dc);
  // Haggard hands, and a sword of steel in each right one.
  r(-10, -23, 3, 3, 0xe8ecf4);
  r(8, -24, 3, 3, 0xe8ecf4);
  r(-10, -44, 1, 22, 0xf4f8ff);
  r(-9, -43, 1, 20, 0x9aa6ba);
  r(-12, -23, 6, 1, 0x707a90);
  if (leader) {
    // The tallest wears a crown on his helm, and holds the long pale knife.
    for (const [x, h] of [[-5, 4], [-2, 5], [1, 5], [4, 4]]) r(x, -44 - h, 2, h, 0xfff0b8);
    r(-5, -45, 11, 2, 0xd8c070);
    r(9, -36, 1, 12, 0xffffff);
    r(10, -35, 1, 10, 0xb8f0e8);
  }
}

/** The flat stone with Gandalf's mark: a G and three strokes. */
export function drawRuneStone(g) {
  g.fillStyle(0x000000, 0.3).fillEllipse(0, 2, 20, 6);
  g.fillStyle(0x4c4f56).fillRect(-9, -6, 18, 9);
  g.fillStyle(0x8a8d94).fillRect(-8, -6, 16, 7);
  g.fillStyle(0xa8abb2).fillRect(-8, -6, 16, 1);
  g.fillStyle(0x3a3c42);
  g.fillRect(-6, -4, 4, 1).fillRect(-6, -3, 1, 3).fillRect(-6, -1, 4, 1).fillRect(-3, -2, 1, 1);
  g.fillRect(1, -4, 1, 3).fillRect(3, -4, 1, 3).fillRect(5, -4, 1, 3);
}

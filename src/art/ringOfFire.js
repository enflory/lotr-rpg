// The Ring held up to the light: a broad gold band filling the view, and the
// letters of fire running round it. The script is a flowing invented hand, tall
// stems and bows in the manner of the Elvish letters; it does not spell anything.

import { firelightKey } from './firelight.js';

const CX = 480,
  CY = 316;
const RX = 98,
  RY = 35,
  BAND = 25;
const GOLD = [
  0x5a3408, 0x7a4c10, 0x9a681a, 0xb98426, 0xd6a236, 0xecc052, 0xfbdc7c, 0xfff2b8,
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Strokes, one glyph after another, as [x, y up from the baseline, w, h]. */
const GLYPHS = [
  [[0, 0, 1, 11], [1, 5, 3, 1], [4, 1, 1, 4], [1, 0, 3, 1], [2, 8, 1, 1]],
  [[2, -4, 1, 10], [3, 5, 2, 1], [5, 1, 1, 4], [3, 0, 2, 1], [1, 9, 4, 1]],
  [[0, 0, 1, 5], [1, 5, 2, 1], [3, 0, 1, 5], [4, 5, 2, 1], [6, -4, 1, 9]],
  [[0, 0, 5, 1], [0, 1, 1, 4], [1, 5, 4, 1], [5, 1, 1, 4], [2, 8, 1, 1], [4, 8, 1, 1]],
  [[1, -4, 1, 14], [2, 3, 3, 1], [5, -1, 1, 4], [0, 10, 4, 1]],
  [[0, 0, 1, 5], [1, 0, 3, 1], [4, 0, 1, 11], [1, 8, 1, 1], [2, 9, 1, 1]],
  [[0, 0, 1, 5], [1, 5, 3, 1], [4, 0, 1, 5], [2, 2, 1, 1], [1, 9, 3, 1]],
];
const NEAR = 25,
  FAR = 17;

/**
 * @param {any} s the scene
 * @returns {any} a container at alpha 0, with `burn(ms)` to write the letters
 */
export function drawRingOfFire(s) {
  const box = s.add.container(CX, CY).setScrollFactor(0).setDepth(940).setAlpha(0);
  const veil = s.add.graphics().fillStyle(0x060304, 0.9).fillRect(-160, -120, 320, 260);
  const halo = s.add
    .image(0, 8, firelightKey(s))
    .setBlendMode('ADD')
    .setScale(1.75, 1.35)
    .setAlpha(0);
  const gold = s.add.graphics();
  const letters = s.add.graphics();
  box.add([veil, halo, gold, letters]);
  const rect = (g, x, y, w, h, c, a = 1) =>
    g.fillStyle(c, a).fillRect(Math.round(x), Math.round(y), w, h);

  // Column by column: the far inside of the band, then the near outside over it.
  // Light comes from the upper left, and is dithered so the turn of it is smooth.
  for (let pass = 0; pass < 2; pass++)
    for (let x = -RX; x <= RX; x++) {
      const k = Math.sqrt(Math.max(0, 1 - (x / RX) ** 2));
      const y = Math.round((pass ? 1 : -1) * k * RY);
      const u = x / RX;
      const glint = Math.exp(-(((u + 0.52) / 0.16) ** 2)) + 0.75 * Math.exp(-(((u - 0.6) / 0.1) ** 2));
      const base = pass ? 0.34 + 0.2 * k + 0.55 * glint : 0.16 + 0.26 * Math.max(0, u) + 0.12 * k;
      for (let r = 0; r < BAND; r++) {
        const v = r / (BAND - 1);
        // A band with a rounded face: bright lip, full belly, dark under-edge.
        const curve = pass ? 0.26 - Math.abs(v - 0.34) * 0.75 : v * 0.2 - 0.1;
        const grain = (BAYER[(r % 4) * 4 + (((x % 4) + 4) % 4)] / 16 - 0.5) / 6;
        const lip = r < 2 ? 0.3 : r > BAND - 3 ? -0.28 : 0;
        const n = Math.max(0, Math.min(7, Math.round((base + curve + lip + grain) * 7)));
        rect(gold, x, y - BAND / 2 + r, 1, 1, GOLD[n]);
      }
    }

  const glyph = (n) => {
    const near = n < NEAR;
    const u = near ? (n + 0.5) / NEAR : (n - NEAR + 0.5) / FAR;
    // Evenly spaced round the band, so they crowd together at its edges.
    const t = near ? Math.PI * (0.94 - u * 0.88) : Math.PI * (1.12 + u * 0.76);
    const x = Math.cos(t) * RX,
      y = Math.sin(t) * RY + (near ? 4 : 5);
    const narrow = Math.max(0.35, Math.abs(Math.sin(t)));
    for (const [gx, gy, w, h] of GLYPHS[(n * 3 + (near ? 0 : 2)) % GLYPHS.length]) {
      const px = x + (gx - 3) * narrow,
        py = y - gy - h;
      const ww = Math.max(1, Math.round(w * narrow));
      rect(letters, px - 1, py - 1, ww + 2, h + 2, 0xff3c08, 0.2);
      rect(letters, px, py, ww, h, near ? 0xfff0a0 : 0xffa040);
      rect(letters, px, py + h - 1, ww, 1, near ? 0xff7a1c : 0xe0541a);
    }
  };

  box.burn = (ms) =>
    new Promise((done) => {
      s.tweens.add({ targets: halo, alpha: 0.55, duration: ms });
      s.tweens.add({ targets: gold, alpha: 0.82, duration: ms });
      let n = 0;
      s.time.addEvent({
        delay: ms / (NEAR + FAR),
        repeat: NEAR + FAR - 1,
        callback: () => {
          glyph(n++);
          if (n >= NEAR + FAR) done(undefined);
        },
      });
    });
  return box;
}

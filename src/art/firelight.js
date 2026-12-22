// Light thrown by an open fire: one dithered pool, baked once, in stepped rings
// like the lamps indoors rather than a smooth gradient; and the camp fire itself.

const W = 176,
  H = 128;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** @param {any} s @param {string} key @param {[number, number, number]} rgb */
function pool(s, key, rgb) {
  if (s.textures.exists(key)) return key;
  const tex = s.textures.createCanvas(key, W, H);
  const c = tex.getContext();
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const d = Math.hypot((x - W / 2 + 1) / (W / 2), (y - H / 2 + 1) / (H / 2));
      if (d >= 1) continue;
      const v = (1 - d) ** 1.35 * 7;
      const grain = BAYER[((y / 2) % 4) * 4 + ((x / 2) % 4)] / 16;
      const step = Math.floor(v + grain * 0.9);
      if (step <= 0) continue;
      c.fillStyle = `rgba(${rgb.join()},${Math.min(1, step / 7)})`;
      c.fillRect(x, y, 2, 2);
    }
  tex.refresh();
  return key;
}

export const firelightKey = (s) => pool(s, 'firelight', [255, 150, 60]);

/** A breathing pool of firelight centred on (x, y), drawn additively. */
export function firelight(s, x, y, depth, alpha = 0.4, scale = 1) {
  return s.add
    .image(x, y, firelightKey(s))
    .setDepth(depth)
    .setBlendMode('ADD')
    .setAlpha(alpha)
    .setScale(scale);
}

/**
 * A camp fire of crossed logs in a ring of stones, burning.
 * Returns the parts, so a scene can show and hide them together.
 */
export function campFire(s, x, y, depth) {
  const base = s.add.graphics({ x, y }).setDepth(depth - 6);
  const r = (px, py, w, h, c) => base.fillStyle(c).fillRect(px, py, w, h);
  for (const [px, py] of [[-12, 0], [-9, 3], [-4, 4], [2, 4], [7, 3], [10, 0], [-10, -3], [8, -3]]) {
    r(px, py, 4, 3, 0x3c3e44);
    r(px, py, 3, 1, 0x8a8c90);
  }
  for (const [px, py, w] of [[-8, 0, 16], [-6, -2, 12]]) {
    r(px, py, w, 3, 0x2a1a10);
    r(px, py, w, 1, 0x7a4a26);
  }
  r(-3, 0, 6, 2, 0xd8501c);
  const flames = s.add.graphics({ x, y }).setDepth(depth);
  // Tongues as columns of stacked pixels, redrawn a dozen times a second.
  const cols = [-6, -4, -2, 0, 2, 4];
  const draw = () => {
    flames.clear();
    const t = s.time.now / 95;
    cols.forEach((cx, n) => {
      const h = 15 - Math.abs(cx + 1) * 1.7 + Math.sin(t + n * 2.1) * 3 + Math.sin(t * 1.9 + n) * 2;
      const lean = Math.sin(t * 0.6 + n * 0.5);
      for (let k = 0; k < h; k += 2) {
        const u = k / h;
        const c = u < 0.3 ? 0xfff0b0 : u < 0.55 ? 0xffc24a : u < 0.8 ? 0xf07c22 : 0xb83a16;
        flames.fillStyle(c).fillRect(cx + Math.round(lean * u * 2), -k - 2, 2, 2);
      }
    });
  };
  draw();
  const timer = s.time.addEvent({ delay: 80, loop: true, callback: () => flames.visible && draw() });
  flames.once('destroy', () => timer.remove());
  const light = firelight(s, x, y + 2, depth + 40, 0.42);
  s.tweens.add({ targets: light, scale: 1.07, duration: 420, yoyo: true, repeat: -1 });
  const sparks = [0, 1, 2, 3].map((n) => {
    const p = s.add.rectangle(x, y, 1, 1, 0xffd070).setDepth(depth + 41).setAlpha(0);
    s.tweens.add({
      targets: p,
      x: { from: x - 3 + n * 2, to: x - 9 + n * 6 },
      y: { from: y - 8, to: y - 34 - n * 4 },
      alpha: { from: 1, to: 0 },
      duration: 1300 + n * 210,
      delay: n * 430,
      repeat: -1,
      repeatDelay: 300,
    });
    return p;
  });
  return [light, flames, base, ...sparks];
}

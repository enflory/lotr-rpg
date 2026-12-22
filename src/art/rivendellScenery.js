// Atmosphere for the valley. The ground is ordinary tilework; what is added
// here is falling leaf or snow, the shimmer on the falls, lamp glow and a mist
// at the foot of the gorge. Every object gets a depth when it is created.
import { drifters } from './longRoadScenery.js';
import { firelight } from './firelight.js';
import { setWildSeason } from './wildScenery.js';

/** @returns {Record<string, any>} handles the event module animates */
/** Once the weeks have passed: the leaves stop, frost lies on the ground and snow falls. */
export function turnToWinter(s, fx) {
  if (fx.winter) return;
  fx.winter = true;
  fx.fall?.forEach((p) => p.setVisible(false));
  // The land itself is repainted under snow; this only cools what is not land.
  setWildSeason(s, true);
  s.add.rectangle(0, 0, s.mapWidth * 16, s.mapHeight * 16, 0xeaf2ff, 0.12).setOrigin(0).setDepth(4);
  fx.snow = drifters(s, 56, {
    colors: [0xffffff, 0xe6eefa],
    w: 3,
    h: 3,
    dx: -20,
    dy: 80,
    alpha: 1,
    depth: 830,
    time: 4600,
  });
}

export function drawRivendellScenery(s) {
  const fx = {};
  if (s.zoneKey !== 'rivendell') return fx;
  // The falls: pale streaks that shimmer down the tiles drawn for them.
  for (let x = 54; x < 58; x++) {
    const streak = s.add.rectangle(x * 16 + 8, 4 * 16 + 8, 2, 120, 0xffffff, 0.5).setDepth(9 * 16);
    s.tweens.add({
      targets: streak,
      alpha: 0.15,
      duration: 700 + (x % 3) * 190,
      yoyo: true,
      repeat: -1,
      delay: (x % 4) * 120,
    });
  }
  // A mist at the foot of the gorge.
  for (let i = 0; i < 6; i++) {
    const m = s.add.rectangle(55 * 16 + i * 40, (9 + i * 4) * 16, 130, 12, 0xe8f2f8, 0.12).setDepth(820);
    s.tweens.add({ targets: m, x: m.x + 30, duration: 5200 + i * 500, yoyo: true, repeat: -1 });
  }
  // Leaves fall until the weeks have passed (turnToWinter takes over then).
  fx.fall = drifters(s, 34, {
    colors: [0xe0a83a, 0xc8782a, 0xf0c850, 0x9a4a24],
    w: 3,
    h: 2,
    dx: 40,
    dy: 70,
    alpha: 0.8,
    depth: 830,
    time: 4200,
  });
  // A warm pool at the foot of every lamp on the grounds.
  const lamps = [[28, 22], [32, 22], [28, 27], [32, 27], [28, 36], [32, 36], [44, 15], [52, 15]];
  fx.lamps = lamps.map(([x, y]) => {
    const g = firelight(s, x * 16 + 8, y * 16 + 6, y * 16 + 30, 0.16, 0.45);
    s.tweens.add({ targets: g, alpha: 0.24, duration: 1800 + x * 20, yoyo: true, repeat: -1 });
    return g;
  });
  return fx;
}

/**
 * The Council's circle: carved chairs of pale wood set out on the porch, and in
 * the midst a low round stone. Put away when the Council has risen.
 * @param {any} s @param {{x: number, y: number, dir: string}[]} seats
 */
export function drawCouncilSeats(s, seats) {
  const parts = seats.map(({ x, y, dir }) => {
    // A back view stands in front of its sitter; every other chair is behind.
    const g = s.add
      .graphics({ x: x * 16 + 8, y: y * 16 + 17 })
      .setDepth(dir === 'up' ? y * 16 + 9 : y * 16 - 1);
    const r = (px, py, w, h, c) => g.fillStyle(c).fillRect(px, py, w, h);
    g.fillStyle(0x3a2f1c, 0.3).fillEllipse(0, 0, 22, 6);
    if (dir === 'up') {
      r(-7, -9, 14, 9, 0x6e5a3c);
      r(-6, -9, 12, 8, 0xb79c6c);
      r(-6, -9, 12, 1, 0xe2cf9e);
      r(-2, -8, 4, 6, 0x8c7448);
      r(-7, -1, 2, 2, 0x6e5a3c);
      r(5, -1, 2, 2, 0x6e5a3c);
      return g;
    }
    const side = dir === 'down' ? 0 : dir === 'right' ? -1 : 1;
    r(-9 + side, -30, 18, 30, 0x5e4c30);
    r(-8 + side, -30, 16, 29, 0xb79c6c);
    r(-8 + side, -30, 1, 29, 0xe2cf9e);
    r(-6 + side, -33, 12, 3, 0xb79c6c);
    r(-3 + side, -35, 6, 2, 0xe2cf9e);
    r(-1 + side, -33, 2, 3, 0x7d9c74);
    r(-5 + side, -28, 1, 18, 0x8c7448);
    r(4 + side, -28, 1, 18, 0x8c7448);
    r(-10 + side, -12, 3, 12, 0x8c7448);
    r(7 + side, -12, 3, 12, 0x8c7448);
    r(-10 + side, -13, 3, 2, 0xe2cf9e);
    r(7 + side, -13, 3, 2, 0xe2cf9e);
    return g;
  });
  const stone = s.add.graphics({ x: 48 * 16 + 8, y: 20 * 16 + 9 }).setDepth(20 * 16 - 4);
  stone.fillStyle(0x3a3020, 0.35).fillEllipse(1, 4, 40, 13);
  stone.fillStyle(0x77705f).fillEllipse(0, 2, 36, 13);
  stone.fillStyle(0xb8ae96).fillEllipse(0, -1, 36, 12);
  stone.fillStyle(0xd6ccb2).fillEllipse(0, -2, 33, 9);
  stone.fillStyle(0xb8ae96).fillEllipse(0, -2, 22, 5);
  stone.fillStyle(0xd6ccb2).fillEllipse(0, -2, 19, 4);
  return [...parts, stone];
}

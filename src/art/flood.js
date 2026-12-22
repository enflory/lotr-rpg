// The flood at the Ford: white water that keeps to the river's own banks, foam
// racing down it, and Gandalf's horses with their shining riders.
import { T } from '../data/tileTypes.js';

const TILE = 16;
const isWater = (t) => t === T.WATER || t === T.FORD;

/**
 * The river's two banks, in pixels, for any height down the map.
 * @param {number[][]} map
 * @returns {(y: number) => [number, number] | null} null where there is no river
 */
export function banksOf(map) {
  const rows = map.map((row) => {
    const from = row.findIndex(isWater);
    if (from < 0) return null;
    let to = from;
    while (isWater(row[to])) to++;
    return [from * TILE, to * TILE];
  });
  return (y) => {
    // Rows meet halfway between their middles, so the bank bends, not steps.
    const at = y / TILE - 0.5,
      here = Math.floor(at);
    const a = rows[here] ?? rows[here + 1],
      b = rows[here + 1] ?? rows[here];
    if (!a || !b) return null;
    const k = at - here;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
}

/** The river rising: a container to fade in. Destroying it stops the foam. */
export function riverInFlood(s) {
  const banks = banksOf(s.zone.map);
  const bottom = s.zone.map.length * TILE;
  // An opaque fill under a low alpha: a clear fill could never be faded in.
  const wash = s.add.graphics().setAlpha(0.5).fillStyle(0xcfe8f6);
  for (let y = 0; y < bottom; y += 2) {
    const span = banks(y);
    if (!span) continue;
    // Over its banks by a few pixels, and never by the same few.
    const spill = 4 + Math.sin(y * 0.19) * 2 + Math.sin(y * 0.47) * 1.5;
    const from = Math.round(span[0] - spill);
    wash.fillRect(from, y, Math.round(span[1] + spill) - from, 2);
  }
  const foam = Array.from({ length: 54 }, (_, n) => {
    const across = 0.04 + 0.92 * ((n * 0.618) % 1);
    const p = s.add
      .rectangle(0, 0, 2 + (n % 3), 5 + ((n * 7) % 12), n % 4 ? 0xffffff : 0xdff1fb)
      .setAlpha(0.9);
    const run = { y: TILE };
    const place = () => {
      const span = banks(run.y);
      if (span) p.setPosition(Math.round(span[0] + (span[1] - span[0]) * across), run.y);
    };
    place();
    const tween = s.tweens.add({
      targets: run,
      y: bottom - TILE,
      duration: 900 + ((n * 137) % 500),
      repeat: -1,
      onUpdate: place,
    });
    tween.seek((n * 211) % 900);
    p.once('destroy', () => tween.remove());
    return p;
  });
  return s.add.container(0, 0, [wash, ...foam]).setDepth(5);
}

/* Head on, because they come down the valley at us: a rider, a tossing mane, a
   breast and two lifted hoofs, and the wave breaking where the rest would be. */
export const FOAM_HORSE = [
  '......WWW......',
  '......WLW......',
  '.....WWWWW.....',
  '....WWLWLWW....',
  '....W.WWW.W....',
  '...L.W...W.L...',
  '...LWWWWWWWL...',
  '..LLWDWWWDWLL..',
  '..L.WWLWLWW.L..',
  '..LL.WWWWW.LL..',
  '.LLW.WLLLW.WLL.',
  '.LWWWWDWDWWWWL.',
  'LLWWWLWWWLWWWLL',
  'LWW.WWWWWWW.WWL',
  'LW..WW...WW..WL',
  '.LL.WL...LW.LL.',
  'BLLBBLLBLLBBLLB',
  '.BLB.BLB.BLB.B.',
];
const INK = { W: 0xffffff, L: 0xdff1fb, B: 0x9cc8e6, D: 0x4f86b4 };

/**
 * One wave: three horses abreast, the middle one leading, on a breaking crest
 * that reaches from bank to bank. `ride(y)` puts it anywhere down the river.
 */
export function foamRank(s, y) {
  const banks = banksOf(s.zone.map);
  const crest = Array.from({ length: 22 }, (_, n) => ({
    across: n / 21,
    dy: 7 + ((n * 5) % 4) - Math.round(Math.sin((n / 21) * Math.PI) * -4),
    p: s.add.rectangle(0, 0, 7, 4 + ((n * 7) % 5), n % 3 ? 0xffffff : 0xdff1fb),
  }));
  const horses = [0.17, 0.5, 0.83].map((across, n) => {
    const g = s.add.graphics();
    FOAM_HORSE.forEach((row, ry) =>
      [...row].forEach((c, rx) => INK[c] && g.fillStyle(INK[c]).fillRect(rx - 7, ry - 9, 1, 1)),
    );
    return { across, dy: n === 1 ? 6 : 0, p: g };
  });
  const parts = [...crest, ...horses];
  const rank = s.add.container(
    0,
    0,
    parts.map(({ p }) => p),
  );
  rank.setDepth(700);
  rank.ride = (to) => {
    const span = banks(to);
    if (!span) return rank.setVisible(false);
    rank.setVisible(true).y = Math.round(to);
    for (const { across, dy, p } of parts)
      p.setPosition(Math.round(span[0] + (span[1] - span[0]) * across), dy);
    return rank;
  };
  return rank.ride(y);
}

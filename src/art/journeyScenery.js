// Low ground dressing for the Old Forest: the marks people have left on it. The
// land, its trees and its undergrowth are painted by wildScenery.js.
const noise = (x, y) => ((Math.imul(x + 713, 374761393) ^ Math.imul(y + 91, 668265263)) >>> 0) / 4294967296;

export function drawJourneyScenery(scene) {
  if (scene.zoneKey !== 'forestgate' && scene.zoneKey !== 'forestheart') return;
  const g = scene.add.graphics().setDepth(2);
  const ink = (x, y, w, h, color) => {
    g.fillStyle(color).fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  if (scene.zoneKey === 'forestgate') {
    // Bonfire remains are low ground dressing; the interaction stays open.
    for (const [dx, dy] of [[-35, -25], [27, -28], [-24, 30], [39, 20]]) {
      const x = 16 * 16 + dx, y = 14 * 16 + dy;
      ink(x - 6, y + 3, 15, 3, 0x454832);
      ink(x - 3, y - 3, 8, 8, 0x302d24);
      ink(x - 2, y - 4, 7, 2, 0x85816a);
      ink(x, y - 3, 2, 5, 0x4c4433);
      ink(x - 7, y + 7, 3, 1, 0x8b8266);
      ink(x + 10, y + 4, 2, 1, 0xaaa084);
    }
    }
  if (scene.zoneKey === 'forestheart') mound(18 * 16 + 8, 18 * 16 + 8, 48);
  function mound(cx, cy, size) {
    // Low relief contour strokes leave the top and all approach paths open.
    const colors = [0x70835a, 0x8b9b6d, 0xa4ae7c];
    for (let n = 0; n < 4; n++) {
      const half = Math.max(9, size - n * 8), y = cy + 18 - n * 7;
      ink(cx - half, y, 9, 2, colors[n % 3]);
      ink(cx + half - 9, y, 9, 2, colors[n % 3]);
      ink(cx - half + 7, y + 2, half * 2 - 14, 1, colors[0]);
    }
    for (let n = 0; n < 12; n++) {
      const x = cx - size + Math.floor(noise(n, cx) * size * 2);
      const y = cy + 19 + Math.floor(noise(cy, n) * 10);
      ink(x, y, 3, 1, colors[1]);
    }
  }
}

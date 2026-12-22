// The Marish set pieces: Farmer Maggot's waggon ride to the ferry
// landing, and the raft crossing of the Brandywine. On the bank behind,
// under the far lamps, something like a dark bundle creeps to and fro,
// stoops to the ground, and crawls back into the gloom, as in the book.
//
// The raft is moored beside the pier from the moment the zone builds
// (ferryZoneCreate); the crossing machine floats it over. Phases:
// idle → riding (fade-teleport to the landing) → armed → crossing →
// done. Inert once `crossedFerry`.

import { T, TILE_SIZE } from '../data/tileTypes.js';
import { hasFlag, setFlag, setObjective } from '../state/GameState.js';
import { sfx } from '../audio/sound.js';
import { PIER_X, LANE_ROW, RAFT_X, BANK_LAND_X } from '../data/zones/marish.js';
import { drawBundle } from '../art/marishNight.js';

const CROSS_MS = 6000;
const CROSS_PX = 3 * TILE_SIZE; // raft travel — it stops in the shallows,
// never overlapping the grass bank (the deck art has water edges)
// The bundle's search along the stage, as [share of the crossing, tiles from the
// pier]. It is never quick, and it is gone before the raft touches Buckland.
const SEARCH = [
  [0.34, -7],
  [0.46, -4],
  [0.54, -4],
  [0.66, -1.5],
  [0.74, -2.5],
  [0.82, -1.5],
  [0.97, -6],
];
const searchAt = (p) => {
  const n = SEARCH.findIndex(([at]) => at > p);
  if (n <= 0) return SEARCH[n === 0 ? 0 : SEARCH.length - 1][1];
  const [a, x0] = SEARCH[n - 1],
    [b, x1] = SEARCH[n];
  return x0 + ((x1 - x0) * (p - a)) / (b - a);
};

// zone.onCreate — moor the raft: west of the river before the
// crossing, in the eastern shallows after it.
export function ferryZoneCreate(scene) {
  const rx = (hasFlag('crossedFerry') ? RAFT_X + 3 : RAFT_X) * TILE_SIZE;
  const ry = LANE_ROW * TILE_SIZE;
  scene.ferryRaft = [];
  for (const [dx, dy, frame] of [
    [0, 0, T.DOCK],
    [1, 0, T.DOCK],
    [0, 1, T.DOCK_S],
    [1, 1, T.DOCK_S],
  ]) {
    const img = scene.add.image(rx + dx * TILE_SIZE + 8, ry + dy * TILE_SIZE + 8, 'tileset', frame);
    img.setDepth(ry + dy * TILE_SIZE - 4);
    scene.ferryRaft.push(img);
  }
}

export function ferryEventUpdate(scene, delta) {
  if (hasFlag('crossedFerry')) return;

  let ev = scene.ferryEvent;
  if (!ev) {
    ev = scene.ferryEvent = {
      phase: 'idle',
      crossT: 0,
      crew: [],
      bundle: null,
      seen: false,
    };
  }

  if (ev.phase === 'idle') {
    // The ride itself belongs to waggonEvent.js; the crossing picks up from
    // the landing once it has set `rodeWaggon`.
    if (hasFlag('rodeWaggon')) ev.phase = 'armed';
    return;
  }

  if (ev.phase === 'armed') {
    if (!hasFlag('merryMet')) return;
    const tx = Math.floor(scene.player.x / TILE_SIZE);
    if (tx < PIER_X) return;

    // ── board the moored raft ──────────────────────────
    ev.phase = 'crossing';
    ev.crossT = 0;
    scene.inputLocked = true;
    scene.player.body.enable = false; // the river is solid tiles

    const rx = RAFT_X * TILE_SIZE;
    const ry = LANE_ROW * TILE_SIZE;
    // Crew aboard: Frodo, Sam and Pippin behind, Merry at the pole
    ev.crew = [];
    const aboard = (sprite, ox, oy) => {
      if (!sprite) return;
      sprite.setPosition(rx + ox, ry + oy);
      ev.crew.push({ sprite, ox, oy });
    };
    aboard(scene.player, 8, 6);
    const companions = scene.followers ?? [scene.follower].filter(Boolean);
    companions.forEach((sprite, i) => aboard(sprite, i === 0 ? 22 : 8, 20));
    const merry = scene.npcs.find((n) => n.getData('key') === 'merry');
    aboard(merry, 24, 2);
    sfx.door(); // creak of the raft pushing off
    return;
  }

  if (ev.phase === 'crossing') {
    ev.crossT += delta;
    const p = Math.min(1, ev.crossT / CROSS_MS);
    const off = p * CROSS_PX;
    const rx = RAFT_X * TILE_SIZE + off;
    const ry = LANE_ROW * TILE_SIZE;
    (scene.ferryRaft || []).forEach((img, i) => {
      img.setPosition(rx + (i % 2) * TILE_SIZE + 8, ry + Math.floor(i / 2) * TILE_SIZE + 8);
    });
    for (const { sprite, ox, oy } of ev.crew) {
      sprite.setPosition(rx + ox, ry + oy);
      if (sprite.setDepth) sprite.setDepth(sprite.y);
    }

    // Midstream, and the far stage is still in sight under its lamps.
    if (!ev.bundle && p > SEARCH[0][0]) ev.bundle = drawBundle(scene);
    if (ev.bundle) {
      const x = (PIER_X + searchAt(p)) * TILE_SIZE;
      // It goes by little hitches, nose to the ground.
      const hitch = Math.sin(ev.crossT / 90) > 0.2 ? 1 : 0;
      ev.bundle.setPosition(Math.round(x), LANE_ROW * TILE_SIZE + 10 - hitch);
      ev.bundle.setAlpha(Math.max(0, Math.min(1, (p - 0.34) * 9, (0.97 - p) * 9)));
      if (!ev.seen && p > 0.5) {
        ev.seen = true;
        sfx.sniff();
        scene.showBanner(
          'On the bank you left, under\nthe lamps, a dark bundle\ncreeps about, searching...',
        );
      }
    }

    if (p >= 1) {
      // ── the Buckland shore ───────────────────────────
      ev.phase = 'done';
      ev.bundle?.destroy();
      scene.player.setPosition(BANK_LAND_X * TILE_SIZE + 8, LANE_ROW * TILE_SIZE + 8);
      scene.player.body.enable = true;
      scene.snapFollower();
      const merry = scene.npcs.find((n) => n.getData('key') === 'merry');
      if (merry) merry.setPosition(BANK_LAND_X * TILE_SIZE + 8, (LANE_ROW - 1) * TILE_SIZE + 6);
      scene.inputLocked = false;
      setFlag('crossedFerry');
      setObjective('Follow Merry east to Crickhollow');
      scene.checkpoint?.('buckland');
      sfx.jingle();
      scene.showBanner('You have crossed\nthe Brandywine.');
    }
  }
}

// What the companions do when a scene lets go of them. They stay where it left
// them, looking at whoever they were looking at, until Frodo walks off; then
// they come along on their own feet and fall into line behind him. Control is
// his from the first moment, and nobody jumps to a place in the line.
import { findWalkablePath, trailPosition } from '../state/partyMovement.js';

const GAP = 18; // the same spacing the ordinary following keeps
const WALK = 72;
const BACK = { right: [-1, 0], left: [1, 0], up: [0, 1], down: [0, -1] };
const tileOf = (p) => [Math.floor(p.x / 16), Math.floor((p.y + 8) / 16)];

/** Let everyone stand easy where they are. Call it as control returns to Frodo. */
export function standEasy(s) {
  const [tx, ty] = tileOf(s.player);
  const behind = findWalkablePath(
    s.zone.map,
    s.player,
    (x, y) => Math.abs(x - tx) + Math.abs(y - ty) >= s.followers.length + 2,
    [BACK[s.lastDir], [-1, 0], [0, 1], [1, 0], [0, -1]],
  );
  s.trail = [{ x: s.player.x, y: s.player.y }, ...behind.slice(1)];
  s.followers.forEach((p) =>
    p.setData({ held: true, nearest: Infinity, coming: false, way: null, back: null }),
  );
  s.journey.standing = { x: s.player.x, y: s.player.y, px: NaN, py: NaN, off: false };
}

/** The way from one person to another. Of two equally long, the one on the second's side. */
function route(s, p, q) {
  const [x, y] = tileOf(q);
  const dx = s.player.x - p.x,
    dy = s.player.y - p.y;
  const ways = Object.values(BACK).sort(
    (a, b) => b[0] * dx + b[1] * dy - (a[0] * dx + a[1] * dy) || a[1] - b[1],
  );
  return findWalkablePath(s.zone.map, p, (tx, ty) => tx === x && ty === y, ways);
}

/**
 * The nearest point of the line Frodo has trodden that is at least `gap` behind him.
 * @param {{ x: number, y: number }[]} trail
 * @param {{ x: number, y: number }} p
 * @param {number} gap
 * @returns {{ x: number, y: number, far: number, back: number } | null}
 */
export function nearestOnTrail(trail, p, gap) {
  let best = null,
    back = 0;
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1],
      dx = trail[i].x - a.x,
      dy = trail[i].y - a.y,
      long = Math.hypot(dx, dy);
    if (!long) continue;
    const from = Math.max(0, (gap - back) / long);
    if (from <= 1) {
      const t = Math.min(1, Math.max(from, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long ** 2));
      const x = a.x + dx * t,
        y = a.y + dy * t,
        far = Math.hypot(p.x - x, p.y - y);
      if (!best || far < best.far) best = { x, y, far, back: back + long * t };
    }
    back += long;
  }
  return best;
}

/** Nobody walks up the room to come down it again: a friend whom Frodo is still
    coming towards, or past, stands there until he is going away. */
function goingAway(s, p, gap) {
  const near = 16 * (route(s, p, s.player).length - 1),
    nearest = Math.min(near, p.getData('nearest'));
  p.setData('nearest', nearest);
  return near >= gap && near > nearest;
}

/** Every frame that the player has control. */
export function fallIn(s, delta) {
  const st = s.journey.standing;
  if (!st) return;
  // How far Frodo has gone since the last frame is how much longer the line is.
  const moved = Math.hypot(s.player.x - st.px, s.player.y - st.py);
  st.px = s.player.x;
  st.py = s.player.y;
  if (!st.off) {
    if (!moved) return;
    s.followers.forEach((p, i) => p.getData('held') && goingAway(s, p, GAP * (i + 1)));
    if (Math.hypot(s.player.x - st.x, s.player.y - st.y) < 14) return;
    st.off = true;
  }
  const pace = (WALK * (s.pace ?? 1) * Math.min(delta, 50)) / 1000;
  let waiting = 0;
  s.followers.forEach((p, i) => {
    if (!p.getData('held')) return;
    const gap = GAP * (i + 1);
    waiting++;
    if (!p.getData('coming')) {
      if (!goingAway(s, p, gap)) return;
      p.setData('coming', true);
    }
    // On the line already: close up along it, in Frodo's own footsteps.
    let back = p.getData('back');
    if (back !== null) {
      back = Math.max(gap, back + moved - pace * 1.4);
      p.setData('back', back);
      s.moveCompanion(p, trailPosition(s.trail, back));
      if (back === gap) {
        p.setData('held', false);
        waiting--;
      }
      return;
    }
    // Close by it: step on to it.
    const line = nearestOnTrail(s.trail, p, gap);
    if (line && line.far < 12) {
      if (line.far <= pace * 1.4) {
        p.setData({ back: line.back, way: null });
        s.moveCompanion(p, line);
      } else step(s, p, line, pace * 1.4);
      return;
    }
    // Otherwise make for his place in it, a tile at a time, and each finished
    // before the next is thought of, so that he turns only at corners.
    let way = p.getData('way');
    if (!way) {
      const path = route(s, p, trailPosition(s.trail, gap));
      if (path.length < 2) return;
      way = { ...path[1], late: path.length > 4 };
      p.setData('way', way);
    }
    if (step(s, p, way, pace * (way.late ? 1.7 : 1.4))) p.setData('way', null);
  });
  if (!waiting) s.journey.standing = null;
}
/** One frame's walk towards a point. True when he is there. */
function step(s, p, to, reach) {
  const dx = to.x - p.x,
    dy = to.y - p.y,
    far = Math.hypot(dx, dy);
  if (far <= reach) {
    s.moveCompanion(p, to);
    return true;
  }
  s.moveCompanion(p, { x: p.x + (dx * reach) / far, y: p.y + (dy * reach) / far });
  return false;
}

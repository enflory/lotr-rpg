import { COLLISION_TILES, TILE_SIZE } from '../data/tileTypes.js';

/** @typedef {{x: number, y: number}} Point */

/**
 * A shortest walkable tile route. Positions are sprite centres (feet at y+8).
 * Used for off-camera arrivals and safe formations after a zone change.
 * @param {number[][]} map
 * @param {Point} start
 * @param {(x: number, y: number) => boolean} accepts
 * @param {number[][]} [directions]
 * @returns {Point[]}
 */
export function findWalkablePath(
  map,
  start,
  accepts,
  directions = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ],
) {
  const sx = Math.floor(start.x / TILE_SIZE),
    sy = Math.floor((start.y + 8) / TILE_SIZE);
  const queue = [{ x: sx, y: sy, parent: -1 }];
  const seen = new Set([`${sx},${sy}`]);
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (accepts(cell.x, cell.y)) {
      const path = [];
      for (let at = i; at >= 0; at = queue[at].parent) {
        path.push({ x: queue[at].x * TILE_SIZE + 8, y: queue[at].y * TILE_SIZE });
      }
      return path.reverse();
    }
    for (const [dx, dy] of directions) {
      const x = cell.x + dx,
        y = cell.y + dy;
      const tile = map[y]?.[x];
      if (tile === undefined || COLLISION_TILES.includes(tile) || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      queue.push({ x, y, parent: i });
    }
  }
  return [];
}

/** Position a given distance back along a newest-first trail.
 * @param {Point[]} points @param {number} distance @returns {Point}
 */
export function trailPosition(points, distance) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > 0 && distance <= length) {
      const t = distance / length;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    distance -= length;
  }
  return points.at(-1);
}

/**
 * Who takes which place, so that they walk as little as possible between them
 * and nobody laps the table to reach a seat that a friend was standing beside.
 * Squared, because one long walk looks odder than two short ones.
 * @param {number[][]} map
 * @param {Point[]} people sprite centres
 * @param {[number, number][]} places tiles, at least as many as there are people
 * @returns {[number, number][]} a place for each of the people, in their order
 */
export function shareOut(map, people, places) {
  const cost = people.map((p) =>
    places.map(([x, y]) => {
      const steps = findWalkablePath(map, p, (tx, ty) => tx === x && ty === y).length;
      return steps ? (steps - 1) ** 2 : 1e6;
    }),
  );
  let best = { total: Infinity, pick: /** @type {number[]} */ ([]) };
  const tryFrom = (i, pick, total) => {
    if (total >= best.total) return;
    if (i === people.length) {
      best = { total, pick };
      return;
    }
    places.forEach((_, n) => {
      if (!pick.includes(n)) tryFrom(i + 1, [...pick, n], total + cost[i][n]);
    });
  };
  tryFrom(0, [], 0);
  return best.pick.map((n) => places[n]);
}

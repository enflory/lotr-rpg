import { gameState } from '../state/GameState.js';
import { findWalkablePath, shareOut, trailPosition } from '../state/partyMovement.js';

const colors = [0x79533a, 0x9b805b, 0x66544a, 0x8a6550, 0x756454];
const travelZones = new Set([
  'crickhollow',
  'hedgetunnel',
  'forestgate',
  'forestheart',
  'withywindle',
  'tomclearing',
  'downs',
]);
// Once Tom has whistled them back they come along again, over the hill and down
// the Road, until Butterbur sends Bob out to see to them at the door of the inn.
const roadZones = new Set(['barrowhill', 'eastroad', 'breegate', 'bree']);
/** Whether the five ponies are with the company in this zone. */
export const poniesAlong = (zoneKey, f) =>
  travelZones.has(zoneKey) || (roadZones.has(zoneKey) && !!f.poniesRecovered && !f.ponyWelcomed);
// Lighten or darken a coat colour without leaving its own hue.
const tone = (c, k) =>
  [16, 8, 0].reduce((out, n) => out | (Math.min(255, Math.round(((c >> n) & 255) * k)) << n), 0);
/** A stout, shaggy pony facing right; origin at the middle of its feet. */
export function makePony(s, x, y, color, laden = true) {
  const lit = tone(color, 1.28),
    dim = tone(color, 0.74),
    dark = tone(color, 0.42),
    mane = tone(color, 0.5);
  const body = s.add.graphics();
  const r = (px, py, w, h, c) => body.fillStyle(c).fillRect(px, py, w, h);
  // Tail, barrel and quarters.
  r(-14, -9, 3, 3, mane);
  r(-15, -7, 3, 9, mane);
  r(-14, -7, 1, 7, tone(color, 0.7));
  r(-11, -11, 21, 12, dark);
  r(-12, -9, 23, 8, dark);
  r(-11, -10, 21, 9, color);
  r(-10, -10, 18, 2, lit);
  r(-10, -3, 19, 3, dim);
  // Arched neck, long head, a pale muzzle and a forelock.
  r(6, -17, 6, 12, dark);
  r(7, -16, 5, 11, color);
  r(9, -20, 8, 8, dark);
  r(10, -19, 6, 6, color);
  r(10, -19, 5, 1, lit);
  r(15, -16, 4, 5, dark);
  r(15, -16, 3, 4, tone(color, 1.5));
  r(17, -14, 1, 1, dark);
  r(13, -17, 1, 1, 0x17130e);
  r(9, -22, 2, 3, dark);
  r(12, -22, 2, 3, dim);
  r(5, -18, 4, 9, mane);
  r(8, -20, 2, 3, mane);
  r(11, -20, 2, 2, mane);
  // Bridle, blanket and a pair of packs roped across the back.
  r(14, -18, 1, 5, 0x3b2a1c);
  if (laden) {
    r(-6, -12, 11, 9, 0x6d4a34);
    r(-6, -12, 11, 1, 0xa8794f);
    r(-5, -14, 9, 4, 0xb8a478);
    r(-5, -14, 9, 1, 0xd8c79c);
    r(-5, -9, 4, 6, 0xa08a60);
    r(1, -9, 4, 6, 0xa08a60);
    r(-5, -9, 4, 1, 0xcbb888);
    r(1, -9, 4, 1, 0xcbb888);
    r(-1, -14, 1, 10, 0x4a3826);
  }
  // The far pair of legs is darker; all four run up inside the barrel, so a
  // lifted hoof never shows daylight between leg and body.
  const legs = [-9, 8, -6, 5].map((lx, i) =>
    s.add.rectangle(lx, 3, 3, 10, i < 2 ? dim : dark).setOrigin(0.5, 0.65),
  );
  const p = s.add.container(x, y, [...legs, body]).setDepth(y);
  p.setData({ body, legs, route: [], clock: 0, phase: 0, target: null, heading: 1 });
  return p;
}
/** Put someone up on a pony's back. The sprite is his own; only his legs are hidden. */
export function mountPony(s, p, key, { cloth, boot }) {
  const leg = s.add.graphics();
  leg.fillStyle(tone(cloth, 0.6)).fillRect(-3, -10, 6, 7);
  leg.fillStyle(cloth).fillRect(-2, -10, 4, 6);
  leg.fillStyle(tone(boot, 0.5)).fillRect(-2, -4, 6, 4);
  leg.fillStyle(boot).fillRect(-1, -4, 4, 3);
  const rider = s.add.sprite(-1, 0, key, 7).setScale(1.15).setCrop(0, 0, 16, 19);
  p.add([rider, leg]);
  p.setData('rider', [rider, leg]);
  seat(p, 0);
}
const SEAT = -17;
function seat(p, bob) {
  const [rider, leg] = p.getData('rider') ?? [];
  if (!rider) return;
  rider.y = SEAT + bob * 2;
  leg.y = bob * 2;
}
const middle = ([x, y]) => ({ x: x * 16 + 8, y: y * 16 });
/** Walk a pony from point to point in the open, legs going and head the right way round. */
export async function trot(s, p, stops, speed = 70, ease = 'Sine.easeInOut') {
  for (const target of stops) {
    const dx = target.x - p.x,
      distance = Math.hypot(dx, target.y - p.y);
    if (Math.abs(dx) > 1) p.scaleX = dx < 0 ? -1 : 1;
    await new Promise((resolve) => {
      s.tweens.add({
        targets: p,
        ...target,
        duration: Math.max(80, (distance / speed) * 1000),
        ease,
        onUpdate: (t) => {
          const phase = (t.progress * distance) / 5;
          p.setDepth(p.y + 5);
          p.getData('legs').forEach((leg, i) => (leg.y = 3 + Math.sin(phase + i * Math.PI) * 2));
          p.getData('body').y = -Math.abs(Math.sin(phase)) * 0.7;
          seat(p, p.getData('body').y);
        },
        onComplete: resolve,
      });
    });
  }
  p.getData('legs').forEach((leg) => (leg.y = 3));
  p.getData('body').y = 0;
  seat(p, 0);
}
/** Let a pony stand where it is until whoever it follows has gone by. */
export function graze(p) {
  p.setData({ grazing: true, nearest: Infinity, entering: false, route: [], target: null });
  p.setData('heading', p.scaleX);
}
/** The five of them, coming over the hill one after another to where they will stand. */
export async function herdOver(s, way, marks) {
  const [start, ...rest] = way.map(middle);
  s.journey.ponies = colors.map((c) => makePony(s, start.x, start.y, c));
  await Promise.all(
    s.journey.ponies.map(async (p, i) => {
      // Those with furthest to go set off first, and so nobody is overtaken.
      await new Promise((go) => s.time.delayedCall((marks.length - i) * 330, go));
      await trot(s, p, [...rest, middle(marks[i])], 112, 'Linear');
      p.scaleX = i % 2 ? 1 : -1;
      graze(p);
    }),
  );
}
/** Off to one side, each to the nearest of the places, by open ground. */
export async function standAside(s, marks) {
  const ponies = s.journey.ponies ?? [];
  // One still coming in has the edge of the map to cross before anything else.
  const from = ponies.map((p) => (p.getData('entering') && p.getData('route')[0]) || p);
  const places = shareOut(s.zone.map, from, marks);
  await Promise.all(
    ponies.map(async (p, i) => {
      const [x, y] = places[i];
      const path = findWalkablePath(s.zone.map, from[i], (tx, ty) => tx === x && ty === y);
      // Straight runs in one piece, so that he does not halt at every tile.
      const stops = path.filter((q, n) => {
        const a = path[n - 1],
          b = path[n + 1];
        return !b || (a && (q.x - a.x !== b.x - q.x || q.y - a.y !== b.y - q.y));
      });
      await trot(s, p, from[i] === p ? stops : [from[i], ...stops], 82, 'Linear');
      p.scaleX = 1;
      graze(p);
    }),
  );
}
export function createPonies(s) {
  if (!poniesAlong(s.zoneKey, gameState.flags)) return;
  const pasture = s.zoneKey === 'crickhollow' || s.zoneKey === 'tomclearing';
  const entry = s.zone.exits.find(
    (e) =>
      Math.hypot(e.x * 16 + 8 - s.player.x, e.y * 16 - s.player.y) < 65 &&
      (e.x === 0 || e.y === 0 || e.x === s.mapWidth - 1 || e.y === s.mapHeight - 1),
  );
  const path = findWalkablePath(
    s.zone.map,
    s.player,
    (x, y) =>
      Math.abs(x - Math.floor(s.player.x / 16)) + Math.abs(y - Math.floor((s.player.y + 8) / 16)) >=
      15,
  );
  s.journey.ponies = colors.map((c, i) => {
    const pos = pasture
      ? {
          x: (s.zoneKey === 'crickhollow' ? 24 + i * 2.5 : 8 + i * 3) * 16,
          y: (s.zoneKey === 'crickhollow' ? 18 : 17) * 16,
        }
      : trailPosition(path.length ? path : [s.player], 90 + i * 30);
    const p = makePony(s, pos.x, pos.y, c);
    // The ponies stay with the party in the mist and vanish at the stones.
    if (s.zoneKey === 'downs' && gameState.flags.downsSeparated) p.setAlpha(0).setVisible(false);
    if (entry && !pasture) {
      const dx = entry.x === 0 ? -1 : entry.x === s.mapWidth - 1 ? 1 : 0;
      const dy = entry.y === 0 ? -1 : entry.y === s.mapHeight - 1 ? 1 : 0;
      const edge = { x: entry.x * 16 + 8, y: entry.y * 16 };
      p.setPosition(edge.x + dx * (30 + i * 30), edge.y + dy * (30 + i * 30));
      p.setData('entering', true).setData('route', [edge]);
    }
    return p;
  });
}
export function updatePonies(s, delta) {
  const ponies = s.journey.ponies;
  if (!ponies) return;
  const f = gameState.flags;
  // Waking into mist does not lose the ponies; separation at the stones does.
  const wanted = !(s.zoneKey === 'downs' && f.downsSeparated);
  const wait =
    (s.zoneKey === 'crickhollow' && !f.crickhollowReady && !f.chapter2) ||
    (s.zoneKey === 'tomclearing' && !f.learnedSong) ||
    (s.zoneKey === 'withywindle' && f.willowTrapped && !f.willowFreed);
  for (let i = 0; i < ponies.length; i++) {
    const p = ponies[i];
    const fade = Math.min(1, delta / 900);
    p.setAlpha(p.alpha + ((wanted ? 1 : 0) - p.alpha) * fade);
    p.setVisible(p.alpha > 0.02);
    if (!wanted || wait || s.storyBeat || s.dialogActive) continue;
    const leader = i ? ponies[i - 1] : s.followers.at(-1) || s.player;
    const distance = Math.hypot(leader.x - p.x, leader.y - p.y);
    const dt = Math.min(delta, 50);
    // Standing where a scene left it: the others go by before it falls in.
    if (p.getData('grazing')) {
      const nearest = Math.min(distance, p.getData('nearest'));
      p.setData('nearest', nearest);
      if (distance < Math.max(31, nearest + 10)) continue;
      // And turns to go after it, where it may have stood facing anyhow.
      p.scaleX = leader.x < p.x ? -1 : 1;
      p.setData({ grazing: false, heading: p.scaleX });
    }
    if (distance < 31) {
      p.getData('legs').forEach((l) => (l.y = 3));
      p.getData('body').y = 0;
      continue;
    }
    let clock = p.getData('clock') - dt,
      route = p.getData('route');
    const target = `${Math.floor(leader.x / 16)},${Math.floor((leader.y + 8) / 16)}`;
    if (!p.getData('entering') && clock <= 0 && (target !== p.getData('target') || !route.length)) {
      route = findWalkablePath(s.zone.map, p, (x, y) => `${x},${y}` === target).slice(1);
      p.setData('route', route).setData('target', target);
      clock = 250;
    }
    p.setData('clock', clock);
    const dest = route[0];
    if (!dest) continue;
    const dx = dest.x - p.x,
      dy = dest.y - p.y,
      d = Math.hypot(dx, dy),
      step = Math.min(d, (82 * (s.pace ?? 1) * dt) / 1000);
    if (d < 0.5) {
      route.shift();
      if (!route.length) p.setData('entering', false);
      continue;
    }
    p.x += (dx / d) * step;
    p.y += (dy / d) * step;
    p.setDepth(p.y + 5);
    // Face the way you are actually travelling. A route alternates axis-aligned
    // steps, so the instantaneous dx of a northward leg is noise: smooth it, and
    // only turn the pony round once the smoothed heading really has changed side.
    const heading = p.getData('heading') * 0.82 + (dx / d) * 0.18;
    p.setData('heading', heading);
    if (Math.abs(heading) > 0.28) p.scaleX = heading < 0 ? -1 : 1;
    const phase = p.getData('phase') + step / 5;
    p.setData('phase', phase);
    p.getData('legs').forEach((l, j) => (l.y = 3 + Math.sin(phase + j * Math.PI) * 2));
    p.getData('body').y = -Math.abs(Math.sin(phase)) * 0.7;
  }
}

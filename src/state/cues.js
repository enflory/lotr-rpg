// What is worth walking over to, and which way the story lies. Everything here
// is worked out from the zone data and the dialogue stages themselves: a stage
// that sets a flag nobody has set yet moves something on, and one that also
// hands out an objective moves the story on. No table of cues to keep in step.
import { DIALOGUES } from '../data/dialogues.js';
import { ZONES } from '../data/zones/index.js';

/**
 * @typedef {'story' | 'errand' | 'new' | 'heard'} CueKind
 * story: the tale goes on here. errand: something will come of it.
 * new: not yet looked at or listened to. heard: nothing more for now.
 */

/** The stage a dialogue is at, by number, or -1. */
export function stageOf(key, flags, count) {
  const dlg = DIALOGUES[key];
  if (!dlg) return -1;
  if (dlg.lines) return 0;
  return dlg.stages.findIndex((s) => !s.when || s.when(flags, count));
}

export const heardKey = (key, stage) => `heard:${key}:${stage}`;

/**
 * @param {string} key dialogue key
 * @param {{flags: Record<string, boolean>, collected: Record<string, boolean>, count: (item: string) => number}} state
 * @returns {CueKind}
 */
export function cueKind(key, { flags, collected, count }) {
  const i = stageOf(key, flags, count);
  if (i < 0) return 'heard';
  const dlg = DIALOGUES[key];
  const stage = dlg.stages?.[i];
  if (!stage) return collected[heardKey(key, i)] ? 'heard' : 'new'; // the same words always
  const moves = [].concat(stage.set ?? []).some((flag) => !flags[flag]);
  if (moves && (stage.objective || stage.leads) && !stage.aside) return 'story';
  if (moves) return 'errand';
  return collected[heardKey(key, i)] ? 'heard' : 'new';
}

const present = (def, flags) => !def.when || def.when(flags);

/** Everything in a zone that would carry the story on, in tiles. */
export function storyCues(zoneKey, state) {
  const zone = ZONES[zoneKey];
  const out = [];
  for (const p of zone.interactions ?? [])
    if (present(p, state.flags) && cueKind(p.dialogue, state) === 'story')
      out.push({ x: p.x, y: p.y });
  for (const n of zone.npcs)
    if (present(n, state.flags) && cueKind(n.key, state) === 'story') out.push({ x: n.x, y: n.y });
  // Scenes that begin by themselves have no cue to see, only a place.
  for (const w of zone.waymarks ?? []) if (w.when(state.flags)) out.push({ x: w.x, y: w.y });
  return out;
}

/** Ways out of a zone that are open just now. */
function waysOut(zoneKey, flags) {
  const zone = ZONES[zoneKey];
  return [
    ...zone.exits.filter((e) => !(e.requires && !flags[e.requires]) && !e.blockedWhen?.(flags)),
    ...zone.doors,
  ];
}

const nearest = (list, from) =>
  list.reduce(
    (best, p) => {
      const d = Math.hypot(p.x - from.x, p.y - from.y);
      return d < best.d ? { d, p } : best;
    },
    { d: Infinity, p: null },
  ).p;

/**
 * Where to go next: the nearest story cue here, else the way out that leads to
 * one, else the way out to somewhere never visited. Null when there is nothing
 * to point at, which is better than pointing at the wrong thing.
 * @param {string} zoneKey
 * @param {{x: number, y: number}} from the player, in tiles
 * @param {{flags: Record<string, boolean>, collected: Record<string, boolean>, count: (item: string) => number}} state
 * @returns {{x: number, y: number, way: boolean} | null}
 */
export function wayOn(zoneKey, from, state) {
  const here = nearest(storyCues(zoneKey, state), from);
  if (here) return { x: here.x, y: here.y, way: false };
  // Breadth first, remembering which way out of this zone each branch began by.
  const seen = new Set([zoneKey]);
  let edge = [];
  for (const w of waysOut(zoneKey, state.flags))
    if (!seen.has(w.zone)) {
      seen.add(w.zone);
      edge.push({ zone: w.zone, first: w.zone });
    }
  let unseen = null;
  let target = null;
  while (edge.length && !target) {
    const next = [];
    for (const { zone, first } of edge) {
      if (storyCues(zone, state).length) {
        target = first;
        break;
      }
      if (!unseen && !state.collected[`been:${zone}`]) unseen = first;
      for (const w of waysOut(zone, state.flags))
        if (!seen.has(w.zone)) {
          seen.add(w.zone);
          next.push({ zone: w.zone, first });
        }
    }
    edge = next;
  }
  const by = target ?? unseen;
  if (!by) return null;
  const way = nearest(
    waysOut(zoneKey, state.flags).filter((w) => w.zone === by),
    from,
  );
  return { x: way.x, y: way.y, way: true };
}

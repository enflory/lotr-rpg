// Tom's house, as tiles. The map's cues, the staging and the tests all read
// this one table, so a cue can never drift away from the person it belongs to.
import { nextHouseBeat } from '../state/tomHouseProgress.js';

/** @typedef {[number, number]} Mark */
/** @typedef {{ at: Mark, dir: string }} Post */

const at = (x, y, dir) => ({ at: /** @type {Mark} */ ([x, y]), dir });

/** Hosts on the hearth side, hobbits along the near side, and one beside Goldberry. */
export const HOUSE_TABLE = {
  tom: at(10, 7, 'down'),
  goldberry: at(13, 7, 'down'),
  /** @type {Post[]} */
  hobbits: [at(10, 10, 'up'), at(13, 10, 'up'), at(16, 10, 'up'), at(16, 7, 'down')],
};
export const BED_ROW = 15;
export const HOUSE_BEDS = [5, 8, 11, 14];
/** You get into a bed from the floor beside it, and out of it the same way. */
export const bedside = (bed) => /** @type {Mark} */ ([bed + 1, BED_ROW]);

const HEARTH = {
  host: 'tom',
  stands: at(6, 5, 'right'),
  frodo: /** @type {Mark} */ ([8, 5]),
  friends: /** @type {Mark[]} */ ([
    [9, 6],
    [8, 7],
    [6, 7],
  ]),
};
/**
 * Scenes that are a conversation: who is being talked to, where they stand for
 * it, and the marks the four of them take up round about.
 * @type {Record<string, { host: string, stands: Post, frodo: Mark, friends: Mark[] }>}
 */
export const HOUSE_SCENES = {
  house_welcome: {
    host: 'goldberry',
    stands: at(21, 8, 'down'),
    frodo: [21, 10],
    friends: [
      [20, 11],
      [22, 11],
      [21, 12],
    ],
  },
  house_stories: HEARTH,
  house_ring: HEARTH,
  house_farewell: {
    host: 'tom',
    stands: at(20, 14, 'left'),
    frodo: [18, 14],
    friends: [
      [17, 13],
      [16, 14],
      [17, 15],
    ],
  },
};

/**
 * Where the hosts are to be found between scenes. Always where the next thing
 * is going to happen, so that nobody has to cross the room to begin it.
 * @param {Record<string, boolean>} flags
 * @returns {{ tom: Post, goldberry: Post }}
 */
export function hostsAt(flags) {
  const next = nextHouseBeat(flags);
  if (next === 'house_supper') return { tom: HOUSE_TABLE.tom, goldberry: HOUSE_TABLE.goldberry };
  const byTheDoor = !next || next === 'house_farewell';
  return {
    tom: byTheDoor ? HOUSE_SCENES.house_farewell.stands : HEARTH.stands,
    goldberry: at(21, 7, 'down'),
  };
}

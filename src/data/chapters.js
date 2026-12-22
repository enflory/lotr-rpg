// The chapters of the book, as they begin in the game: each has a title card,
// shown once. Titles are Tolkien's; dates are from the Tale of Years.
import { councilNow } from '../state/rivendellProgress.js';

// Whole countries and not just their first zones: an older save has no cards,
// and may open anywhere in them.
const FOREST = ['hedgetunnel', 'forestgate', 'forestheart', 'withywindle', 'tomclearing'];
const DOWNS = ['downs', 'barrow', 'barrowhill', 'eastroad'];
const BREE = ['breegate', 'bree', 'ponycommon', 'ponyparlour', 'ponyrooms'];

/**
 * @typedef {Object} Chapter
 * @property {string} id
 * @property {string} book
 * @property {string} title
 * @property {string} when date under the title
 * @property {(f: Record<string, boolean>, zone: string) => boolean} begins
 */

/** @type {Chapter[]} in the order of the book */
export const CHAPTERS = [
  {
    id: 'b1c1',
    book: 'BOOK ONE ~ I',
    title: 'A Long-expected Party',
    when: '22 September 1401',
    begins: (f, z) => z === 'shire' && !f.prologueDone,
  },
  {
    id: 'b1c2',
    book: 'BOOK ONE ~ II',
    title: 'The Shadow of the Past',
    when: 'April 1418',
    begins: (f) => f.prologueDone && !f.samJoined,
  },
  {
    id: 'b1c3',
    book: 'BOOK ONE ~ III',
    title: 'Three is Company',
    when: '23 September 1418',
    begins: (f) => f.samJoined && f.pippinJoined,
  },
  {
    id: 'b1c4',
    book: 'BOOK ONE ~ IV',
    title: 'A Short Cut to Mushrooms',
    when: '25 September',
    begins: (f, z) => z === 'marish',
  },
  {
    id: 'b1c5',
    book: 'BOOK ONE ~ V',
    title: 'A Conspiracy Unmasked',
    when: '25 September, evening',
    begins: (f, z) => z === 'crickhollow' || z === 'crickhollowhouse',
  },
  {
    id: 'b1c6',
    book: 'BOOK ONE ~ VI',
    title: 'The Old Forest',
    when: '26 September',
    begins: (f, z) => FOREST.includes(z),
  },
  {
    id: 'b1c7',
    book: 'BOOK ONE ~ VII',
    title: 'In the House of Tom Bombadil',
    when: '26 to 28 September',
    begins: (f, z) => z === 'tomhouse' || (z === 'tomclearing' && f.houseSupper),
  },
  {
    id: 'b1c8',
    book: 'BOOK ONE ~ VIII',
    title: 'Fog on the Barrow-downs',
    when: '28 September',
    begins: (f, z) => DOWNS.includes(z),
  },
  {
    id: 'b1c9',
    book: 'BOOK ONE ~ IX',
    title: 'At the Sign of the Prancing Pony',
    when: '29 September',
    begins: (f, z) => BREE.includes(z),
  },
  {
    id: 'b1c10',
    book: 'BOOK ONE ~ X',
    title: 'Strider',
    when: '29 September, night',
    begins: (f) => f.breeRingSlip,
  },
  {
    id: 'b1c11',
    book: 'BOOK ONE ~ XI',
    title: 'A Knife in the Dark',
    when: '30 September',
    begins: (f) => f.breeMorning,
  },
  {
    id: 'b1c12',
    book: 'BOOK ONE ~ XII',
    title: 'Flight to the Ford',
    when: '7 to 20 October',
    begins: (f, z) => f.frodoWounded && (z === 'trollshaws' || z === 'bruinen'),
  },
  {
    id: 'b2c1',
    book: 'BOOK TWO ~ I',
    title: 'Many Meetings',
    when: '24 October',
    begins: (f) => f.rivendellWoke,
  },
  {
    id: 'b2c2',
    book: 'BOOK TWO ~ II',
    title: 'The Council of Elrond',
    when: '25 October',
    begins: (f, z) => z === 'rivendell' && councilNow(f),
  },
  {
    id: 'b2c3',
    book: 'BOOK TWO ~ III',
    title: 'The Ring Goes South',
    when: 'to 25 December',
    begins: (f) => f.ringBearerChosen,
  },
];

const key = (id) => `card:${id}`;

/**
 * The card due now, if the chapter the story has reached has not been
 * announced. Earlier ones are passed over quietly, so an old save opens on the
 * chapter it is in and does not leaf through the whole book.
 * @param {Record<string, boolean>} flags
 * @param {string} zone
 * @param {Record<string, boolean>} collected marked as a side effect
 * @returns {Chapter | null}
 */
export function dueChapter(flags, zone, collected) {
  let at = -1;
  CHAPTERS.forEach((c, i) => {
    if (c.begins(flags, zone)) at = i;
  });
  if (at < 0 || collected[key(CHAPTERS[at].id)]) return null;
  // Going back to an old place is not going back a chapter.
  if (CHAPTERS.slice(at + 1).some((c) => collected[key(c.id)])) return null;
  for (const c of CHAPTERS.slice(0, at + 1)) collected[key(c.id)] = true;
  return CHAPTERS[at];
}

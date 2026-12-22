// Whose face belongs beside a page of dialogue.
import { hasFace } from '../art/portraits.js';

const NAMES = {
  BARLIMAN: 'butterbur',
  ARAGORN: 'dunadan',
  GILDOR: 'gildor',
};
/** Those who look different under Elrond's roof than they did on the road. */
const AT_REST = { gandalf: 'gandalfrv', bilbo: 'bilboelder', strider: 'dunadan' };
const HOUSE =
  /^(rv_|gandalfrv|bilboelder|dunadan|elrond|arwen|glorfindel|lindir|erestor|galdor|legolas|gloin|gimli|boromir)/;

/** `SAM:`, wherever in the page it comes: narration often leads up to a speech. */
const TAG = /(?:^|\s)([A-Z]{3,}):/g;

/** Pages that carry on a speech begun on the page before: page text → face. */
const carried = new Map();
/** @param {string[]} pages one speech, split to fit the box */
export function carrySpeech(pages) {
  let who = null;
  for (const page of pages) {
    if (who) carried.set(page, who);
    for (const m of page.matchAll(TAG)) who = m[1];
  }
  return pages;
}

const faceOf = (name, dialogue) => {
  let key = NAMES[name] ?? name.toLowerCase();
  if (HOUSE.test(dialogue)) key = AT_REST[key] ?? key;
  return hasFace(key) ? key : null;
};

/**
 * The face for a page, as far as it has been typed out: whoever spoke last,
 * else whoever the page is about, else the person being talked to.
 * @param {string} dialogue dialogue key
 * @param {string} page
 * @param {number} [typed] how many letters are on screen
 * @returns {string | null}
 */
export function speakerOf(dialogue, page, typed = page.length) {
  let who = carried.get(page) ?? null;
  for (const m of page.matchAll(TAG)) if (m.index <= typed) who = m[1];
  if (who) return faceOf(who, dialogue);
  if (hasFace(dialogue)) return dialogue;
  if (dialogue === 'maggot_scold') return 'maggot';
  // Things looked at are things, whoever they once belonged to.
  if (/^(examine|sign|gift|fox|elf_feast|door)/.test(dialogue)) return null;
  const about = page.match(/^([A-Z][a-z]{2,})(?![a-z'’])/)?.[1];
  return about ? faceOf(about.toUpperCase(), dialogue) : null;
}

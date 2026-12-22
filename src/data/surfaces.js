// What it sounds like underfoot.
import { T } from './tileTypes.js';

/** @typedef {'grass' | 'path' | 'wood' | 'stone' | 'wet' | 'leaves'} Ground */

/** @type {Record<number, Ground>} */
const GROUND = {
  [T.PATH]: 'path',
  [T.CHALK]: 'path',
  [T.STONE]: 'stone',
  [T.RUBBLE]: 'stone',
  [T.ELF_FLOOR]: 'stone',
  [T.STEPS]: 'stone',
  [T.BARROW_FLOOR]: 'stone',
  [T.BRIDGE]: 'wood',
  [T.DOCK]: 'wood',
  [T.DOCK_S]: 'wood',
  [T.FLOOR]: 'wood',
  [T.DOOR]: 'wood',
  [T.BOG]: 'wet',
  [T.FORD]: 'wet',
  [T.FERN]: 'leaves',
  [T.LEAVES]: 'leaves',
  [T.HAY]: 'leaves',
  [T.FOREST_FLOOR]: 'leaves',
  [T.ROOTS]: 'leaves',
};

/** @param {number | undefined} tile @returns {Ground} */
export const groundOf = (tile) => GROUND[tile] ?? 'grass';

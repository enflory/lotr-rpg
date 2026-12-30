// Shared by map placement, scene staging and Continue checkpoints.
export const DOWNS_REST = { x: 43, y: 17 };
export const DOWNS_STONE = { x: 43, y: 15 };
export const BARROW_SONG = { x: 15, y: 13 };
export const BARROW_BREACH = { x: 18, y: 5 };
/** The ponies come back over the shoulder of the hill: from above the top of the
    screen, down between the two green mounds, and out to where they stand. */
export const HILL_OVER = [
  [29, 6],
  [29, 11],
];
export const HILL_LUMPKIN = [31, 15];
/** The five of them, in the order they will fall in. Each stands west of the one it
    follows, so that when the company goes east nobody sets off the wrong way.
    @type {[number, number][]} */
export const HILL_HERD = [
  [30, 13],
  [28, 14],
  [28, 12],
  [26, 13],
  [24, 14],
];
/** Tom's way down to the Road, past the hobbits and not through them, and on over
    the edge of the map. */
export const HILL_AWAY = [
  [31, 17],
  [35, 20],
  [41, 21],
  [44, 21],
];
/** Where Tom takes his leave, with Fatty Lumpkin cropping the grass beside him. */
export const ROAD_TOM = { x: 14, y: 10 };
export const ROAD_LUMPKIN = { x: 11, y: 10 };
/** The four of them before him. @type {[number, number][]} */
export const ROAD_FRIENDS = [
  [13, 13],
  [15, 13],
  [14, 14],
];
/** His way home: down to the near side of the Road, clear of the words on the
    screen, and west along it, out by the gap in the hedge and off the map. */
export const ROAD_HOME = [
  [10, 12],
  [6, 15],
  [2, 16],
  [-3, 16],
];
/** Where the five ponies draw off to the south of the Road, so that he does not
    ride home through the middle of them. @type {[number, number][]} */
export const ROAD_HERD = [
  [11, 16],
  [9, 17],
  [7, 18],
  [5, 19],
  [3, 20],
];

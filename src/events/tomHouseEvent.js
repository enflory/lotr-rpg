// The stay in Tom's house: seven scenes, each played where it belongs and left
// where it ends. Nobody is marched back to a mark afterwards. The hosts are
// always standing where the next thing will happen (houseMarks.js), and the
// companions fall in behind Frodo when he walks off (fallIn.js).
import { gameState, setObjective } from '../state/GameState.js';
import { nextHouseBeat, houseObjective } from '../state/tomHouseProgress.js';
import { shareOut } from '../state/partyMovement.js';
import {
  HOUSE_BEDS,
  BED_ROW,
  HOUSE_SCENES,
  HOUSE_TABLE,
  bedside,
  hostsAt,
} from '../data/houseMarks.js';
import { drawSleeper } from '../art/houseScenery.js';
import { openDream } from '../art/dreams.js';
import { tween, move, walk, halt } from './storyMotion.js';
import { face, gesture, pause } from './breeStoryMotion.js';
import { standEasy, fallIn } from './fallIn.js';

const party = (s) => [s.player, ...s.followers];
const DUSK = 0.18;
const NIGHT = 0.72;

/* ── who stands where ────────────────────────────────── */
function host(s, key, { at: [x, y], dir }) {
  const p = s.add
    .sprite(x * 16 + 8, y * 16, key, 1)
    .setData('key', key)
    .setScale(1.15)
    .setDepth(y * 16);
  face(p, dir);
  return p;
}
/** The way from one person to another, as a facing. */
function toward(p, q) {
  const dx = q.x - p.x,
    dy = q.y - p.y;
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
}
/** Go to a tile and look the right way there. Someone already on it only turns. */
async function go(s, p, [x, y], look, speed = 95) {
  if (Math.hypot(p.x - (x * 16 + 8), p.y - y * 16) > 1) await walk(s, p, x, y, speed);
  p.setDepth(p.y);
  if (look) face(p, typeof look === 'string' ? look : toward(p, look));
}
/** Send the hosts to where they will next be wanted, while the player walks about. */
function settleHosts(s) {
  const h = s.journey.house,
    posts = hostsAt(gameState.flags);
  for (const key of ['tom', 'goldberry']) {
    halt(s, h[key]);
    go(s, h[key], posts[key].at, posts[key].dir, 105);
  }
}
/** The same, without the walk: they were up before anyone else was. */
function placeHosts(s, posts) {
  const h = s.journey.house;
  for (const key of ['tom', 'goldberry']) {
    halt(s, h[key]);
    const { at, dir } = posts[key];
    h[key].setPosition(at[0] * 16 + 8, at[1] * 16).setDepth(at[1] * 16);
    face(h[key], dir);
  }
}
/** Frodo takes the place nearest to him, and his friends share out the others. */
function places(s, spots) {
  const [mine] = shareOut(s.zone.map, [s.player], spots);
  const rest = spots.filter((p) => p !== mine);
  return [mine, ...shareOut(s.zone.map, s.followers, rest)];
}

/* ── holding and letting go ──────────────────────────── */
function lock(s) {
  const h = s.journey.house;
  s.player.setVelocity(0);
  s.player.body.enable = false;
  for (const p of party(s)) {
    p.setData('held', true);
    // Whoever was in mid-stride stops there, rather than marching on the spot.
    if (p.anims.currentAnim?.key.includes('-walk-'))
      p.play(p.anims.currentAnim.key.replace('-walk-', '-idle-'));
  }
  s.hintIcon.setVisible(false);
  s.journey.markers.forEach(({ dot }) => dot.setVisible(false));
  h.cue.setVisible(false);
  h.cueText.setVisible(false);
  s.cameras.main.stopFollow();
}
function beat(s, run) {
  lock(s);
  const b = { busy: true };
  s.storyBeat = b;
  run()
    // A broken tableau must never freeze the stay: let the page carry on.
    .catch((err) => console.error('house beat failed', err))
    .then(() => {
      if (s.storyBeat === b) b.busy = false;
    });
}
/** Bring a tile to the middle of what the dialogue panel leaves clear. */
function look(s, x, y) {
  s.cameras.main.pan(x * 16 + 8, y * 16 + 28, 900, 'Sine.easeInOut');
}
function release(s) {
  const h = s.journey.house;
  s.journey.ring.setVisible(false).setAlpha(0);
  s.player.setData('cinematicAlpha', null);
  for (const p of party(s)) p.setAlpha(1).setAngle(0).setDepth(p.y);
  // He goes on looking the way the scene left him looking.
  s.lastDir = s.player.getData('dir') ?? s.lastDir;
  s.player.setData('held', false);
  s.player.body.reset(s.player.x, s.player.y);
  s.player.body.enable = true;
  standEasy(s);
  s.cameras.main.startFollow(s.player, true, 0.08, 0.08);
  settleHosts(s);
  h.active = false;
  h.closing = false;
  s.storyBeat = null;
  refresh(s);
}
async function closeBeat(s) {
  const h = s.journey.house;
  // Only the supper leaves anyone sitting down.
  if (!h.seated) return release(s);
  h.closing = true;
  lock(s);
  s.storyBeat = { busy: true };
  await rise(s);
  release(s);
  s.checkpoint();
}

/* ── the scenes ──────────────────────────────────────── */
/** Gather round whoever is speaking: everyone on a mark of their own, facing them. */
async function gather(s, scene) {
  const h = s.journey.house,
    who = h[scene.host];
  halt(s, who);
  const [x, y] = scene.stands.at,
    there = { x: x * 16 + 8, y: y * 16 };
  look(s, (x + scene.frodo[0]) / 2, (y + scene.frodo[1]) / 2);
  const marks = shareOut(s.zone.map, s.followers, scene.friends);
  await Promise.all([
    go(s, who, scene.stands.at, scene.stands.dir),
    go(s, s.player, scene.frodo, there),
    ...s.followers.map((p, i) => go(s, p, marks[i], there)),
  ]);
}

async function supper(s) {
  const h = s.journey.house;
  look(s, 12.5, 8.5);
  halt(s, h.tom);
  halt(s, h.goldberry);
  const spots = HOUSE_TABLE.hobbits;
  const taken = places(
    s,
    spots.map((p) => p.at),
  );
  const sit = async (p, { at, dir }) => {
    await go(s, p, at, dir);
    await tween(s, p, { y: p.y + 6 }, 260);
    p.setCrop(0, 0, 16, 19);
  };
  h.seated = true;
  await Promise.all([
    sit(h.tom, HOUSE_TABLE.tom),
    sit(h.goldberry, HOUSE_TABLE.goldberry),
    ...party(s).map((p, i) =>
      sit(
        p,
        spots.find((q) => q.at === taken[i]),
      ),
    ),
  ]);
}
async function rise(s) {
  const h = s.journey.house;
  h.seated = false;
  await Promise.all(
    [...party(s), h.tom, h.goldberry].map(async (p) => {
      p.setCrop();
      // Straight back from the board: a step out on this side, up on the other.
      const near = p.y > 9 * 16;
      await tween(s, p, { y: near ? 11 * 16 : 7 * 16 }, near ? 380 : 260);
      p.setDepth(p.y);
      if (near) face(p, 'down');
    }),
  );
}

async function sleep(s, second) {
  const h = s.journey.house;
  look(s, 9.5, 14);
  const beds = HOUSE_BEDS.map(bedside);
  const taken = places(s, beds);
  h.sleepers = party(s).map((p, i) => ({ p, bed: HOUSE_BEDS[beds.indexOf(taken[i])] }));
  await Promise.all(
    h.sleepers.map(async ({ p, bed }) => {
      await go(s, p, bedside(bed), 'left');
      p.setDepth(BED_ROW * 16 + 20);
      await tween(s, p, { x: bed * 16 + 8, y: BED_ROW * 16 + 3 }, 420);
      face(p, 'down');
      p.setCrop(0, 0, 16, 12);
      await tween(s, h.blankets[HOUSE_BEDS.indexOf(bed)], { alpha: 1 }, 300);
    }),
  );
  await Promise.all([
    tween(s, h.night, { alpha: NIGHT }, 1100),
    tween(s, [h.tom, h.goldberry], { alpha: 0 }, 900),
  ]);
  h.dream?.destroy();
  h.dream = openDream(s, second ? 'country' : 'tower');
  h.dream.play();
  // The page is not to be turned until the dream has shown what the words say:
  // the old man carried off, or the grey veil drawn back from the green land.
  await Promise.all([tween(s, h.dream, { alpha: 1 }, 800), pause(s, h.dream.shown)]);
}
/** The others' night: Pippin and Merry toss and turn, and Sam does not. */
async function stir(s) {
  const h = s.journey.house;
  await tween(s, h.dream, { alpha: 0 }, 900);
  h.dream.stop();
  for (const key of ['pippin', 'merry']) {
    const p = s.followers.find((q) => q.getData('key') === key);
    if (p) await tween(s, p, { x: p.x + 1, angle: 5, yoyo: true, repeat: 1 }, 170);
  }
}
async function wake(s, posts) {
  const h = s.journey.house;
  if (h.dream.alpha) await tween(s, h.dream, { alpha: 0 }, 900);
  h.dream.stop();
  placeHosts(s, posts);
  for (const p of [h.tom, h.goldberry]) p.setAlpha(1);
  await tween(s, h.night, { alpha: 0 }, 1200);
  await Promise.all(
    h.sleepers.map(async ({ p, bed }, i) => {
      await pause(s, i * 110);
      await tween(s, h.blankets[HOUSE_BEDS.indexOf(bed)], { alpha: 0 }, 260);
      p.setCrop();
      const [x, y] = bedside(bed);
      await move(s, p, { x: x * 16 + 8, y: y * 16 }, 70);
      p.setDepth(p.y);
      face(p, 'down');
    }),
  );
}

/* The Ring, handed to and fro. It is a prop of the page and never of the flags. */
const inHand = (p, side) => ({ x: p.x + side * 7, y: p.y + 2 });
async function showRing(s) {
  const h = s.journey.house,
    ring = s.journey.ring;
  await gather(s, HOUSE_SCENES.house_ring);
  const from = inHand(s.player, -1);
  ring.setPosition(from.x, from.y).setStrokeStyle(1, 0xebcc59).setVisible(true).setAlpha(1);
  await tween(s, ring, inHand(h.tom, 1), 800);
  // Up to his bright blue eye...
  await tween(s, ring, { x: h.tom.x + 3, y: h.tom.y - 7 }, 420);
  ring.setStrokeStyle(1, 0x7ec4ff);
  await tween(s, ring, { scale: 1.7, yoyo: true }, 300);
  ring.setStrokeStyle(1, 0xebcc59);
  // ...and on to his finger, and there he still is.
  await tween(s, ring, { ...inHand(h.tom, 1), scale: 0.5 }, 380);
  ring.setVisible(false);
  await gesture(s, h.tom);
}
async function tryRing(s) {
  const h = s.journey.house,
    ring = s.journey.ring;
  // Spun up in the air, and gone.
  ring
    .setPosition(h.tom.x + 7, h.tom.y - 2)
    .setVisible(true)
    .setScale(1)
    .setAlpha(1);
  await tween(s, ring, { y: h.tom.y - 24 }, 360);
  await tween(s, ring, { scale: 2.4, alpha: 0 }, 160);
  await gesture(s, h.tom);
  // Then it is in his hand after all, and he is holding it out.
  const from = inHand(h.tom, 1);
  ring.setPosition(from.x, from.y).setScale(1).setAlpha(1);
  await tween(s, ring, inHand(s.player, -1), 700);
  ring.setVisible(false);
  s.player.setData('cinematicAlpha', 0.25);
  await tween(s, s.player, { alpha: 0.25 }, 600);
  // His friends look about for him. Tom has no need to.
  const lost = { sam: 'down', pippin: 'right', merry: 'left' };
  for (const p of s.followers) {
    face(p, lost[p.getData('key')] ?? 'down');
    await pause(s, 130);
  }
  face(h.tom, toward(h.tom, s.player));
}
async function putAway(s) {
  const h = s.journey.house;
  s.player.setData('cinematicAlpha', null);
  await tween(s, s.player, { alpha: 1 }, 500);
  for (const p of s.followers) face(p, toward(p, s.player));
  await tween(s, h.night, { alpha: DUSK }, 700);
}

/** @type {Record<string, ((s: any, h: any) => Promise<any>)[]>} one entry to a page */
const SCENES = {
  house_welcome: [
    (s) => gather(s, HOUSE_SCENES.house_welcome),
    async (s, h) => {
      // A hand held out towards the board, and four hobbits looking along it.
      face(h.goldberry, 'left');
      await gesture(s, h.goldberry);
      for (const p of party(s)) face(p, 'left');
    },
  ],
  house_supper: [
    supper,
    (s, h) => Promise.all([gesture(s, h.tom), tween(s, h.night, { alpha: DUSK }, 900)]),
  ],
  house_stories: [
    (s) => gather(s, HOUSE_SCENES.house_stories),
    (s, h) => gesture(s, h.tom),
    (s) => gesture(s, s.player),
  ],
  house_ring: [showRing, tryRing, putAway],
  house_farewell: [
    (s) => gather(s, HOUSE_SCENES.house_farewell),
    (s, h) => gesture(s, h.tom),
    (s, h) => gesture(s, h.tom),
    async (s, h) => {
      await gesture(s, s.player);
      await gesture(s, h.tom);
    },
    async () => {},
  ],
};
const NIGHTS = {
  first: [
    (s) => sleep(s, false),
    stir,
    (s, h) => {
      h.rain.forEach((p) => p.setVisible(true));
      return wake(s, hostsAt({ houseNightOne: true }));
    },
  ],
  second: [(s) => sleep(s, true), (s) => wake(s, hostsAt({ houseRested: true }))],
};

/* ── the room itself ─────────────────────────────────── */
function refresh(s) {
  const h = s.journey.house,
    f = gameState.flags,
    next = nextHouseBeat(f);
  const p = s.zone.interactions.find((p) => p.dialogue === next);
  setObjective(houseObjective(f));
  // The pointer hangs over whoever is waiting to be spoken to, or over the
  // table and the beds; and gives way to the bubble once Frodo is close enough.
  const who = h[HOUSE_SCENES[next]?.host];
  const near = !!p && s.hintIcon.visible && s.hintIcon.owner === p;
  h.cue.setVisible(!!p && !near);
  h.cueText.setVisible(!!p);
  if (p) {
    const x = who ? who.x : p.x * 16 + 8,
      y = who ? (who.getData('ground')?.y ?? who.y) - 24 : p.y * 16 - 13;
    h.cue.setPosition(x, y);
    if (near && who) s.hintIcon.setPosition(x, y);
    h.cueText.setText(
      `NEXT · ${p.dialogue === 'house_bed' && f.houseRing ? 'The second night' : p.label}`,
    );
  }
  for (const { p: point, dot } of s.journey.markers) dot.setVisible(point.dialogue === next);
  h.night.setAlpha(
    f.houseRested || f.learnedSong
      ? 0
      : f.houseRing || (f.houseSupper && !f.houseNightOne)
        ? DUSK
        : 0,
  );
  h.rain.forEach((p) =>
    p.setVisible(!!f.houseNightOne && !f.houseRing && !f.houseRested && !f.learnedSong),
  );
}
export function createTomHouse(s) {
  const posts = hostsAt(gameState.flags);
  const tom = host(s, 'tom', posts.tom),
    goldberry = host(s, 'goldberry', posts.goldberry);
  const night = s.add
    .rectangle(480, 360, 320, 240, 0x142340, 1)
    .setAlpha(0)
    .setScrollFactor(0)
    .setDepth(820);
  const rain = [];
  for (let i = 0; i < 10; i++) {
    const p = s.add
      .rectangle(19 * 16 + 3 + ((i * 7) % 13), 3 * 16 + 3 + ((i * 3) % 10), 1, 3, 0xc5d9df, 0.7)
      .setDepth(820)
      .setVisible(false);
    s.tweens.add({ targets: p, y: p.y + 5, duration: 500 + i * 40, repeat: -1 });
    rain.push(p);
  }
  s.journey.ring = s.add
    .circle(0, 0, 2)
    .setStrokeStyle(1, 0xebcc59)
    .setDepth(850)
    .setVisible(false);
  const blankets = HOUSE_BEDS.map((bed) => drawSleeper(s, bed, BED_ROW));
  const cue = s.add
    .text(0, 0, '▼', { fontFamily: '"Press Start 2P"', fontSize: '7px', color: '#f2d782' })
    .setOrigin(0.5)
    .setDepth(910);
  const cueText = s.add
    .text(334, 252, '', {
      fontFamily: '"Press Start 2P"',
      fontSize: '5px',
      color: '#f2d782',
      backgroundColor: '#242b24',
      padding: { x: 4, y: 4 },
    })
    .setScrollFactor(0)
    .setDepth(910);
  s.tweens.add({ targets: cue, alpha: 0.5, duration: 900, yoyo: true, repeat: -1 });
  s.journey.house = {
    tom,
    goldberry,
    night,
    rain,
    blankets,
    dream: null,
    sleepers: [],
    cue,
    cueText,
    seated: false,
    active: false,
    closing: false,
  };
  refresh(s);
}
export function updateTomHouse(s, delta) {
  const h = s.journey.house;
  if (h.active) {
    if (!s.dialogActive && !h.closing) closeBeat(s);
    return;
  }
  fallIn(s, delta);
  refresh(s);
}
export function tomHouseDialogue(s) {
  const h = s.journey.house,
    f = gameState.flags,
    key = s.dialogKey;
  // Anything else in the room is only to be looked at, and moves nobody.
  if (key !== nextHouseBeat(f)) return;
  const pages = key === 'house_bed' ? NIGHTS[f.houseNightOne ? 'second' : 'first'] : SCENES[key];
  h.active = true;
  beat(s, async () => pages[s.dialogIndex]?.(s, h));
}

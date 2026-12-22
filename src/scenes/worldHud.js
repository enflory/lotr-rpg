// The parts of the screen that help the player and are not the story itself:
// faces beside the dialogue, gold and pale cues over the world, the arrow that
// Q shows, and the title card at the head of each chapter.
import { FACE_H, FACE_W, paintFace } from '../art/portraits.js';
import { speakerOf } from '../data/speakers.js';
import { dueChapter } from '../data/chapters.js';
import { cueKind, heardKey, stageOf, wayOn } from '../state/cues.js';
import { collect, gameState, itemCount } from '../state/GameState.js';
import { pagesWritten } from '../data/redBook.js';

const FONT = '"Press Start 2P"';
const OX = 320; // screen-fixed things are centred on the canvas, as in WorldScene
const OY = 240;
const RECHECK = 400; // ms between looks at what has become worth looking at

/** What dialogue conditions may count: items, and pages of the Red Book. */
export const countOf = (what) =>
  what === 'page' ? pagesWritten(gameState.collected) : itemCount(what);

const stateNow = () => ({
  flags: gameState.flags,
  collected: gameState.collected,
  count: countOf,
});

function bake(s, key, w, h, paint) {
  if (s.textures.exists(key)) return key;
  const tex = s.textures.createCanvas(key, w, h);
  paint(tex.getContext());
  tex.refresh();
  return key;
}
const pixels = (rows, colours) => (c) =>
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (!colours[ch]) return;
      c.fillStyle = colours[ch];
      c.fillRect(x, y, 1, 1);
    }),
  );

// A leaf-shaped lozenge of gold, dark-edged so that it reads on any ground.
const GOLD = pixels(
  [
    '....k....',
    '...kwk...',
    '..kwgyk..',
    '.kwgyyok.',
    'kwggyyook',
    '.kgyyook.',
    '..kyook..',
    '...kok...',
    '....k....',
  ],
  { k: '#2a1806', w: '#fff6cc', g: '#ffe07a', y: '#f2bd3c', o: '#b97a1c' },
);
const PALE = pixels(['..k..', '.kwk.', 'kwcck', '.kck.', '..k..'], {
  k: '#231d16',
  w: '#fffbe8',
  c: '#d9cfa6',
});
const ARROW = pixels(
  [
    'kk.......',
    'kykk.....',
    'kygykk...',
    'kyggwykk.',
    'kygggwwyk',
    'kyggwykk.',
    'kygykk...',
    'kykk.....',
    'kk.......',
  ],
  { k: '#2a1806', y: '#d99a2c', g: '#ffd75e', w: '#fff6cc' },
);

/* ── faces ───────────────────────────────────────────── */

export function createFace(s) {
  const x = 290 + OX;
  const y = 210 + OY;
  const frame = s.add
    .rectangle(x, y, FACE_W + 2, FACE_H + 2, 0x0a0806)
    .setStrokeStyle(1, 0xc8a84e)
    .setScrollFactor(0)
    .setDepth(1001)
    .setVisible(false);
  const image = s.add.image(x, y, 'hint').setScrollFactor(0).setDepth(1002).setVisible(false);
  s.face = { frame, image, key: null };
}

/** Show whoever is speaking on the page so far, or no one. */
export function updateFace(s, page, typed) {
  const key = page === null ? null : speakerOf(s.dialogKey, page, typed);
  if (key === s.face.key) return;
  s.face.key = key;
  if (key) {
    bake(s, `face-${key}`, FACE_W, FACE_H, (c) =>
      paintFace(key).forEach((colour, n) => {
        c.fillStyle = colour;
        c.fillRect(n % FACE_W, Math.floor(n / FACE_W), 1, 1);
      }),
    );
    s.face.image.setTexture(`face-${key}`);
  }
  s.face.frame.setVisible(!!key);
  s.face.image.setVisible(!!key);
  s.dialogArrow.setX((key ? 260 : 296) + OX);
}

/* ── cues ────────────────────────────────────────────── */

export function createCues(s) {
  bake(s, 'cue-gold', 9, 9, GOLD);
  bake(s, 'cue-pale', 5, 5, PALE);
  bake(s, 'cue-arrow', 9, 9, ARROW);
  s.cues = { marks: new Map(), wait: 0 };
}

/** Remember that this stage of a conversation has been heard out. */
export function heardOut(key, stage) {
  if (stage >= 0) collect(heardKey(key, stage));
}
export const currentStage = (key) => stageOf(key, gameState.flags, countOf);

function mark(s, owner) {
  let m = s.cues.marks.get(owner);
  if (!m) {
    m = {
      icon: s.add.image(0, 0, 'cue-pale').setDepth(899).setVisible(false),
      kind: 'heard',
      beat: Math.random() * 6,
    };
    s.cues.marks.set(owner, m);
  }
  return m;
}

export function updateCues(s, time, delta) {
  const { cues } = s;
  const quiet = s.dialogActive || s.storyBeat || s.inputLocked || s.transitioning;
  cues.wait -= delta;
  const look = cues.wait <= 0;
  if (look) cues.wait = RECHECK;
  const state = look ? stateNow() : null;
  // The stay in Tom's house has a cue of its own.
  const own = s.zoneKey === 'tomhouse';
  const show = (owner, key, x, y, visible, person) => {
    const m = mark(s, owner);
    if (look) {
      m.kind = cueKind(key, state);
      const gold = m.kind === 'story' || m.kind === 'errand';
      m.icon.setTexture(gold ? 'cue-gold' : 'cue-pale').setScale(m.kind === 'errand' ? 0.67 : 1);
    }
    const on = visible && !quiet && !own && m.kind !== 'heard' && s.hintIcon.owner !== owner;
    m.icon.setVisible(on);
    if (on) {
      const lift = person ? 21 : m.kind === 'new' ? 7 : 13;
      m.icon.setPosition(x, y - lift + Math.sin(time / 380 + m.beat) * 1.6);
      m.icon.setAlpha(m.kind === 'new' ? 0.62 + 0.28 * Math.sin(time / 520 + m.beat) : 1);
    }
  };
  for (const { p, dot } of s.interactionMarks) {
    show(p, p.dialogue, p.x * 16 + 8, p.y * 16 + 6, dot.visible, false);
    if (look && dot.active)
      dot.setFillStyle(
        cues.marks.get(p).kind === 'story' ? 0xffd75e : 0xd4c581,
        cues.marks.get(p).kind === 'heard' ? 0.22 : 0.6,
      );
  }
  for (const npc of s.npcs)
    show(npc, npc.getData('key'), npc.x, npc.y, npc.active && npc.visible && npc.alpha > 0.6, true);
  if (look)
    for (const [owner, m] of cues.marks)
      if (owner.scene === undefined && owner.dialogue === undefined) {
        // An NPC that has left takes its mark along.
        m.icon.destroy();
        cues.marks.delete(owner);
      }
}

/* ── the way on (Q) ──────────────────────────────────── */

export function pointTheWay(s) {
  s.compass?.destroy();
  s.compass = null;
  const from = { x: s.player.x / 16 - 0.5, y: s.player.y / 16 };
  const to = wayOn(s.zoneKey, from, stateNow());
  if (!to) return;
  const arrow = s.add.image(0, 0, 'cue-arrow').setDepth(901).setAlpha(0).setScale(1.34);
  arrow.setData('to', { x: to.x * 16 + 8, y: to.y * 16 + 8 });
  s.compass = arrow;
  s.tweens.add({
    targets: arrow,
    alpha: 1,
    duration: 250,
    hold: 3600,
    yoyo: true,
    onComplete: () => {
      arrow.destroy();
      if (s.compass === arrow) s.compass = null;
    },
  });
  placeCompass(s, 0);
}

export function placeCompass(s, time) {
  if (!s.compass?.active) return;
  const to = s.compass.getData('to');
  const dx = to.x - s.player.x;
  const dy = to.y - s.player.y;
  const far = Math.hypot(dx, dy);
  const reach = Math.min(Math.max(far - 14, 12), 30) + Math.sin(time / 140) * 2;
  const a = Math.atan2(dy, dx);
  s.compass
    .setPosition(s.player.x + Math.cos(a) * reach, s.player.y + 2 + Math.sin(a) * reach)
    .setRotation(a)
    .setVisible(!s.dialogActive && !s.storyBeat && far > 40);
}

/* ── chapter cards ───────────────────────────────────── */

/** @returns {boolean} whether a card went up (the place-name then waits) */
export function announceChapter(s) {
  const chapter = dueChapter(gameState.flags, s.zoneKey, gameState.collected);
  if (!chapter) return false;
  s.chapterCard?.destroy();
  const line = (y, text, size, color) =>
    s.add
      .text(0, y, text, {
        fontFamily: FONT,
        fontSize: `${size}px`,
        color,
        stroke: '#120a06',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
  const title = line(0, chapter.title, 10, '#ffe3a0');
  if (title.width > 296) title.setFontSize('8px');
  const wide = Math.min(150, title.width / 2 + 14);
  const g = s.add.graphics();
  // A band of shadow that thins out at either end, and two gold rules.
  for (let i = 0; i < 10; i++)
    g.fillStyle(0x0a0604, 0.09).fillRect(-160 + i * 7, -25, 320 - i * 14, 50);
  for (const y of [-11, 10]) {
    g.fillStyle(0x120a06, 0.8).fillRect(-wide - 1, y - 1, wide * 2 + 2, 3);
    g.fillStyle(0xc8a84e).fillRect(-wide, y, wide * 2, 1);
    g.fillStyle(0xffe3a0).fillRect(-2, y - 1, 4, 3);
  }
  const card = s.add
    .container(160 + OX, 86 + OY, [
      g,
      line(-18, chapter.book, 6, '#d8c08a'),
      title,
      line(18, chapter.when, 6, '#d8c08a'),
    ])
    .setScrollFactor(0)
    .setDepth(970)
    .setAlpha(0);
  s.chapterCard = card;
  s.tweens.add({
    targets: card,
    alpha: 1,
    delay: 500,
    duration: 900,
    hold: 3000,
    yoyo: true,
    onComplete: () => {
      card.destroy();
      if (s.chapterCard === card) s.chapterCard = null;
    },
  });
  return true;
}

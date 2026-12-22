// "The Shadow of the Past", staged by the parlour fire at Bag End. Gandalf is
// met on the doorstep, but what he has to say is said indoors with the shutters
// closed: the Ring goes into the fire and comes out cold, with letters of flame.
//
// The scene is one dialogue (shadowDialogues.js) and starts by itself, so that
// Continue finds its way back to it: nothing here is saved but the flags the
// conversation sets when it closes. Gandalf's walk to the door afterwards is
// gandalfEvent's, the same as his walk down the Hill used to be.

import { hasFlag } from '../state/GameState.js';
import { SHADOW } from '../data/shadowDialogues.js';
import { drawRingOfFire } from '../art/ringOfFire.js';
import { firelight } from '../art/firelight.js';
import { runBeat, restoreParty, placeActor } from './storyFlow.js';
import { tween, walk } from './storyMotion.js';
import { face, gesture, pause } from './breeStoryMotion.js';
import { sfx, playMusic } from '../audio/sound.js';

const TILE = 16;
/** Marks in the parlour, as tiles; tests prove each one is open floor. */
export const SHADOW_AT = {
  gandalf: { x: 17, y: 8 },
  frodo: { x: 14, y: 8 },
  window: { x: 17, y: 7 },
  sam: { x: 18, y: 8 },
  door: { x: 14, y: 18 },
};
const WINDOWS = [
  [13, 5],
  [17, 5],
];
const FIRE = { x: 16 * TILE, y: 6 * TILE + 10 };

const inside = () => hasFlag('gandalfInside') && !hasFlag('metGandalf');
const wizardOf = (s) => s.npcs.find((n) => n.getData('key') === 'gandalf');

export function shadowUpdate(s) {
  if (s.dialogActive || s.transitioning) return;
  if (s.zoneKey === 'shire') {
    if (inside()) s.goToZone('bagend', 'hearth');
    return;
  }
  const st = s.shadow;
  if (st?.active) {
    // The curtains are drawn back and the room is an ordinary room again.
    for (const o of [st.dark, st.glow, st.ring, ...(st.shutters ?? [])]) o?.destroy();
    st.sam?.destroy();
    restoreParty(s, st);
    playMusic('interior');
  }
  if (!inside() || s.shadow) return;
  s.shadow = { active: false };
  s.inputLocked = true;
  s.time.delayedCall(700, () => {
    s.inputLocked = false;
    if (inside() && !s.dialogActive) s.startDialogue('shadow_past');
  });
}

const beat = (s, run, prompt = '') => runBeat(s, s.shadow, run, prompt);

/** The Ring as a mote of gold on the map, small enough to be lost in a fire. */
const mote = (s, x, y) => s.add.circle(x, y, 2, 0xf4cf62).setDepth(700);

/** @type {Record<string, (s: any, st: any) => void>} */
const SCENE = {
  shutters: (s, st) =>
    beat(s, async () => {
      const g = wizardOf(s);
      await walk(s, g, SHADOW_AT.window.x, SHADOW_AT.window.y, 60);
      face(g, 'up');
      sfx.door();
      st.dark = s.add
        .rectangle(480, 360, 320, 240, 0x0a0608)
        .setScrollFactor(0)
        .setDepth(690)
        .setAlpha(0);
      st.glow = firelight(s, FIRE.x, FIRE.y + 18, 691, 0);
      // Board shutters over the two round windows, pulled to by an old hand.
      st.shutters = WINDOWS.map(([x, y]) => {
        const box = s.add.graphics({ x: x * TILE, y: y * TILE }).setDepth(7);
        const r = (dx, dy, w, h, c) => box.fillStyle(c).fillRect(dx, dy, w, h);
        r(1, 1, 14, 14, 0x2a1a0e);
        for (const dx of [2, 5, 8, 11]) {
          r(dx, 2, 2, 12, 0x6e4a28);
          r(dx, 2, 1, 12, 0x8c6236);
        }
        r(2, 4, 12, 1, 0x3e2814);
        r(2, 11, 12, 1, 0x3e2814);
        return box;
      });
      await Promise.all([
        tween(s, st.dark, { alpha: 0.62 }, 900),
        tween(s, st.glow, { alpha: 0.5 }, 900),
      ]);
      await walk(s, g, SHADOW_AT.gandalf.x, SHADOW_AT.gandalf.y, 60);
      face(g, 'left');
      face(s.player, 'right');
    }),
  ask: (s, st) =>
    beat(
      s,
      async () => {
        const g = wizardOf(s);
        st.mote = mote(s, s.player.x + 6, s.player.y);
        sfx.confirm();
        await tween(s, st.mote, { x: g.x - 6, y: g.y }, 700);
      },
      'Give him the ring',
    ),
  throw: (s, st) =>
    beat(s, async () => {
      const g = wizardOf(s);
      face(g, 'up');
      st.mote ??= mote(s, g.x - 6, g.y);
      await tween(s, st.mote, { x: FIRE.x, y: FIRE.y - 14 }, 260);
      await tween(s, st.mote, { y: FIRE.y }, 160);
      sfx.sting();
      st.mote.destroy();
      st.mote = null;
      await tween(s, st.glow, { alpha: 1, scale: 1.25 }, 180);
      s.player.play('frodo-walk-up', true);
      await tween(s, s.player, { y: s.player.y - 5 }, 160);
      face(s.player, 'up');
      await tween(s, st.glow, { alpha: 0.5, scale: 1 }, 700);
    }),
  cool: (s, st) =>
    beat(s, async () => {
      const g = wizardOf(s);
      face(g, 'left');
      const m = mote(s, FIRE.x, FIRE.y);
      await tween(s, m, { x: s.player.x + 5, y: s.player.y - 2 }, 800);
      m.destroy();
      st.ring = drawRingOfFire(s);
      await tween(s, st.ring, { alpha: 1 }, 700);
    }),
  letters: (s, st) =>
    beat(s, async () => {
      sfx.jingle();
      playMusic('barrow');
      await st.ring?.burn(2600);
    }),
  read: (s) =>
    beat(s, async () => {
      s.cameras.main.shake(700, 0.0016);
      await pause(s, 700);
    }),
  sauron: (s) => beat(s, () => pause(s, 500)),
  time: (s, st) =>
    beat(s, async () => {
      if (st.ring) await tween(s, st.ring, { alpha: 0 }, 700);
      st.ring?.destroy();
      st.ring = null;
      await gesture(s, s.player);
    }),
  pity: (s) => beat(s, () => gesture(s, wizardOf(s))),
  offer: (s, st) =>
    beat(
      s,
      async () => {
        await walk(s, s.player, SHADOW_AT.frodo.x + 1, SHADOW_AT.frodo.y, 60);
        face(s.player, 'right');
        st.mote = mote(s, s.player.x + 9, s.player.y - 1);
        await tween(s, st.mote, { scale: 1.6 }, 380);
      },
      'Offer him the Ring',
    ),
  tempt: (s, st) =>
    beat(s, async () => {
      const g = wizardOf(s);
      sfx.sting();
      await Promise.all([
        tween(s, g, { x: g.x + 7 }, 160),
        st.dark ? tween(s, st.dark, { alpha: 0.8 }, 260) : 0,
      ]);
      await pause(s, 350);
      st.mote?.destroy();
      st.mote = null;
      await Promise.all([
        tween(s, g, { x: g.x - 7 }, 500),
        st.dark ? tween(s, st.dark, { alpha: 0.62 }, 700) : 0,
      ]);
    }),
  listen: (s, st) =>
    beat(s, async () => {
      const g = wizardOf(s);
      await walk(s, g, SHADOW_AT.window.x, SHADOW_AT.window.y, 38);
      face(g, 'up');
      st.shutters?.forEach((o) => o.destroy());
      st.shutters = null;
      if (st.dark) await tween(s, st.dark, { alpha: 0 }, 500);
      if (st.glow) await tween(s, st.glow, { alpha: 0 }, 300);
    }),
  ear: (s, st) =>
    beat(s, async () => {
      const g = wizardOf(s);
      st.sam = placeActor(s, 'sam', SHADOW_AT.window.x, SHADOW_AT.window.y - 1, 'down');
      sfx.door();
      st.sam.setAngle(-14);
      const to = { x: SHADOW_AT.sam.x * TILE + 8, y: SHADOW_AT.sam.y * TILE };
      await tween(s, st.sam, { x: to.x, y: to.y - 10 }, 360);
      await tween(s, st.sam, { y: to.y, angle: 0 }, 200);
      st.sam.setDepth(to.y + 8);
      face(g, 'right');
      face(st.sam, 'left');
      playMusic('shire');
    }),
  toad: (s, st) => beat(s, () => (st.sam ? gesture(s, st.sam) : pause(s, 200))),
  runs: (s, st) =>
    beat(s, async () => {
      if (!st.sam) return;
      for (let n = 0; n < 2; n++) {
        await tween(s, st.sam, { y: st.sam.y - 6 }, 130);
        await tween(s, st.sam, { y: st.sam.y + 6 }, 130);
      }
      await walk(s, st.sam, SHADOW_AT.door.x, SHADOW_AT.door.y, 120);
      sfx.door();
      st.sam.destroy();
      st.sam = null;
      face(wizardOf(s), 'left');
    }),
  name: (s) => beat(s, () => gesture(s, wizardOf(s))),
};

export function shadowDialogue(s) {
  if (s.dialogKey !== 'shadow_past' || !s.dialogStage?.set) return;
  s.shadow ??= { active: false };
  const id = Object.keys(SHADOW).find((k) => SHADOW[k] === s.dialogIndex);
  SCENE[id]?.(s, s.shadow);
}

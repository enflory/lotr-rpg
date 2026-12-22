import { foamRank, riverInFlood } from '../art/flood.js';
import { bakeWild } from '../art/wildScenery.js';
import { gameState, setObjective } from '../state/GameState.js';
import {
  rvObjective,
  isRvBeat,
  skyFor,
  councilNow,
  winterNow,
} from '../state/rivendellProgress.js';
import { PAGE } from '../data/rivendellDialogues.js';
import { AT, WALKERS, FAREWELL, COUNCIL_SEATS } from './rivendellStaging.js';
import { drawRivendellScenery, drawCouncilSeats, turnToWinter } from '../art/rivendellScenery.js';
import { pause, face, gesture, focus, enter, leave, packBill } from './breeStoryMotion.js';
import { walk, tween } from './storyMotion.js';
import { makePony } from './ponyEvent.js';
import { runBeat, restoreParty, placeActor } from './storyFlow.js';
import { sfx, playMusic } from '../audio/sound.js';

// Chapter 6: the flood at the Ford, then the Last Homely House, the Council and
// the Company at the gate. Completed beats are flags; every tableau here is
// transient and rebuilt from those flags, so a reload never finds an animation
// half-way through. The Ring, the flood and the walkers' march are never saved.

const TILE = 16;
const beat = (s, run, prompt = '') => runBeat(s, s.rv, run, prompt);
const npcOf = (s, key) => s.npcs.find((n) => n.getData('key') === key);
const isRivendell = (s) => s.zoneKey.startsWith('rivendell');
/** The three Riders who ride into the water first, then the rest. */
const FRONT = [2, 5, 8];

/** A character that is part of this scene only; it fades out when its beat is over. */
function temp(s, beatKey, key, x, y, dir = 'down') {
  const p = placeActor(s, key, x, y, dir);
  p.setData('beat', beatKey);
  s.rv.temp.push(p);
  return p;
}
/** Draw the sprite exactly where an NPC of the same name would stand. */
const stand = (s, key, x, y, dir = 'down') =>
  placeActor(s, key, x, y + 6 / TILE, dir).setDepth(y * TILE + 6);

function stowParty(s) {
  s.followers.forEach((p) => p.setVisible(false).setData('held', true));
  s.trail = [{ x: s.player.x, y: s.player.y }];
}

/** Drop any NPC whose `when` no longer holds at its place, then admit new ones. */
function syncNpcs(s) {
  const f = gameState.flags;
  for (const n of [...s.npcs]) {
    const key = n.getData('key');
    const ok = s.zone.npcs.some(
      (d) =>
        d.key === key &&
        Math.abs(d.x * TILE + 8 - n.x) < 1 &&
        Math.abs(d.y * TILE + 6 - n.y) < 1 &&
        (!d.when || d.when(f)),
    );
    if (!ok) {
      n.destroy();
      s.npcs.splice(s.npcs.indexOf(n), 1);
    }
  }
  s.refreshSpawns();
}

/** Where Continue should bring the party back to: the story, not the door they came in by. */
function homeEntry(s, f) {
  switch (s.zoneKey) {
    case 'rivendellroom':
      return f.rivendellWoke && s.entryKey === 'bed' ? 'fromHall' : null;
    case 'rivendellhall':
      return f.feastHeld && !f.hallOfFire ? 'hearth' : null;
    case 'rivendell':
      return f.chapter6Complete ? 'gate' : councilNow(f) ? 'porch' : null;
    default:
      return null;
  }
}

function refresh(s) {
  const r = s.rv,
    f = gameState.flags;
  if (!f.chapter5Complete) return;
  if (r.active) restoreParty(s, r);
  stowParty(s);
  setObjective(rvObjective(f));
  for (const { p, dot } of s.interactionMarks) dot.setVisible(!p.when || p.when(f));
  const sky = skyFor(f, s.zoneKey);
  r.sky.setFillStyle(sky?.color ?? 0, 1).setAlpha(sky?.alpha ?? 0);
  for (const t of [...r.temp]) {
    if (isRvBeat(f, t.getData('beat'))) continue;
    r.temp.splice(r.temp.indexOf(t), 1);
    s.tweens.add({ targets: t, alpha: 0, duration: 500, onComplete: () => t.destroy() });
  }
  if (isRivendell(s)) {
    syncNpcs(s);
    const home = homeEntry(s, f);
    if (home && s.entryKey !== home) s.checkpoint(home);
  }
  if (s.zoneKey === 'rivendell') {
    // The Council's relics belong to the Council alone; the Ring itself is never drawn from a flag.
    r.shards?.setVisible(!!f.councilTales && !f.ringBearerChosen);
    if (winterNow(f)) turnToWinter(s, r.fx);
    if (r.walk) for (const p of Object.values(r.walk)) p.setVisible(!!f.chapter6Complete);
    r.bill?.setVisible(!!f.chapter6Complete);
    r.corner?.setVisible(councilNow(f));
    r.seats?.forEach((o) => o.setVisible(councilNow(f)));
  }
}

export function rvCreate(s) {
  s.rv = {
    active: false,
    releaseTrail: null,
    lastState: -1,
    temp: [],
    walk: null,
    born: s.time.now,
  };
  const r = s.rv,
    f = gameState.flags;
  r.sky = s.add
    .rectangle(480, 360, 320, 240, 0x000000, 1)
    .setAlpha(0)
    .setScrollFactor(0)
    .setDepth(848);
  r.fx = drawRivendellScenery(s);
  if (!f.chapter5Complete) return;
  if (s.zoneKey === 'rivendellroom' && isRvBeat(f, 'rv_wake')) {
    r.gandalf = temp(s, 'rv_wake', 'gandalfrv', AT.gandalfChair.x, AT.gandalfChair.y, 'left');
  }
  if (s.zoneKey === 'rivendell') {
    // The hobbits stand at the gate with the rest once the chapter is done.
    r.walk = {};
    for (const w of WALKERS.filter((w) => w.kind === 'actor'))
      r.walk[w.key] = stand(s, w.key, w.x, w.y, w.dir).setVisible(!!f.chapter6Complete);
    // Bill the pony goes with them, by his own wish and Sam's.
    r.bill = makePony(s, AT.billAtGate.x * TILE + 8, AT.billAtGate.y * TILE + 8, 0x806046);
    packBill(r.bill);
    r.corner = stand(s, 'sam', AT.samCorner.x, AT.samCorner.y, 'right').setScale(1, 0.86);
    r.seats = drawCouncilSeats(s, COUNCIL_SEATS);
    // Narsil: the hilt with a foot of blade, and the rest of it beside.
    r.shards = s.add.graphics({ x: 48 * TILE + 8, y: 20 * TILE + 6 }).setDepth(20 * TILE - 3);
    const steel = (x, y, w, h, c) => r.shards.fillStyle(c).fillRect(x, y, w, h);
    steel(-14, 0, 5, 2, 0x4a3420);
    steel(-15, 0, 2, 2, 0xd9b04a);
    steel(-9, -2, 2, 6, 0xd9b04a);
    steel(-7, 0, 8, 2, 0xeef4fa);
    steel(-7, 1, 8, 1, 0x8e9aac);
    steel(1, 0, 1, 1, 0xeef4fa);
    steel(4, -1, 10, 2, 0xeef4fa);
    steel(4, 0, 10, 1, 0x8e9aac);
    steel(14, -1, 1, 1, 0xeef4fa);
    r.shards.setVisible(false);
    if (f.chapter6Complete) playMusic('parting');
    else if (f.councilOpened && !f.weeksPassed) playMusic('council');
  }
  refresh(s);
}

export function rvUpdate(s) {
  const r = s.rv;
  if (!r || s.dialogActive || s.transitioning) return;
  const f = gameState.flags;
  if (!f.chapter5Complete) return;
  const state = Object.keys(f).length;
  if (state !== r.lastState || r.active) {
    r.lastState = state;
    refresh(s);
  }
  // The flood ends in darkness, and then in a bed in the house of Elrond.
  if (s.zoneKey === 'bruinen' && f.fordFlooded && !f.rivendellWoke && !r.leaving) {
    r.leaving = true;
    s.goToZone('rivendellroom', 'bed');
    return;
  }
  // Waking is not something the player does; it begins by itself.
  if (
    s.zoneKey === 'rivendellroom' &&
    isRvBeat(f, 'rv_wake') &&
    !s.storyBeat &&
    s.time.now - r.born > 900
  )
    s.startDialogue('rv_wake');
}

/** A rider at the Ford, by index into the nine standing on the western bank. */
const rider = (s, n) => s.road?.riders?.[n];

const act = (s, id, key) => PAGE[key][id];

const SCENES = {
  rv_flood(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_flood');
    if (i === at('turn'))
      beat(s, async () => {
        // He is still in the saddle: it is Asfaloth who will not run from them.
        const horse = s.road?.steed;
        if (horse) {
          // He comes back to Frodo's side before Frodo is in the saddle again.
          horse.setFlipX(horse.x > s.player.x);
          await tween(s, horse, { x: s.player.x, y: s.player.y + 12 }, 700);
          horse.anims.stop();
          horse
            .setFlipX(true)
            .setFrame(0)
            .setVisible(true)
            .setDepth(s.player.y + 14);
          s.player.setAlpha(0);
        }
        face(s.player, 'left');
        focus(s, 29, 11);
        await pause(s, 900);
        if (horse) {
          await tween(s, horse, { x: horse.x + 2 }, 90);
          await tween(s, horse, { x: horse.x - 2 }, 90);
        }
      });
    if (i === at('enter'))
      beat(s, async () => {
        sfx.sting();
        await Promise.all(
          FRONT.map((n, k) =>
            rider(s, n) ? tween(s, rider(s, n), { x: (29.4 + k * 0.5) * TILE }, 1500) : 0,
          ),
        );
      });
    if (i === at('sword'))
      beat(
        s,
        async () => {
          const y = s.player.y - 14;
          const blade = s.add.rectangle(s.player.x - 9, y, 11, 2, 0xdfeefa).setDepth(900);
          sfx.confirm();
          await tween(s, blade, { y: y - 5, angle: 24 }, 380);
          await pause(s, 380);
          // It snaps in his hand, and the halves drop into the shingle.
          sfx.sting();
          const half = s.add.rectangle(blade.x - 5, blade.y - 2, 5, 2, 0xdfeefa).setDepth(900);
          blade.setScale(0.5, 1);
          await Promise.all([
            tween(s, half, { x: half.x - 8, y: y + 24, angle: 220 }, 620),
            tween(s, blade, { y: y + 26, angle: -120 }, 700),
          ]);
          await tween(s, [half, blade], { alpha: 0 }, 400);
          half.destroy();
          blade.destroy();
        },
        'Draw your sword',
      );
    if (i === at('ride'))
      beat(s, async () => {
        await Promise.all([
          ...FRONT.map((n, k) =>
            rider(s, n) ? tween(s, rider(s, n), { x: (31.2 + k * 0.4) * TILE }, 1200) : 0,
          ),
          ...[0, 1, 3, 4, 6, 7].map((n) =>
            rider(s, n) ? tween(s, rider(s, n), { x: (26 + (n % 3) * 0.7) * TILE }, 1300) : 0,
          ),
        ]);
      });
    if (i === at('roar'))
      beat(s, async () => {
        sfx.sting();
        s.cameras.main.shake(900, 0.004);
        r.rise = riverInFlood(s).setAlpha(0);
        await tween(s, r.rise, { alpha: 1 }, 1300);
      });
    if (i === at('horses'))
      beat(s, async () => {
        // Wave after wave down the valley, over everything in the way.
        const wave = async (n) => {
          const run = { y: (2 - n * 3.6) * TILE };
          const rank = foamRank(s, run.y);
          const end = { y: s.zone.map.length * TILE, onUpdate: () => rank.ride(run.y) };
          await tween(s, run, end, 2300 + n * 450);
          rank.destroy();
        };
        // The Riders still on the bank are carried in by their own mad horses.
        const swept = async (p, k) => {
          if (!p) return;
          await pause(s, 150 + (k % 3) * 60);
          if (p.x < 28 * TILE) await tween(s, p, { x: (28.8 + (k % 4) * 1.2) * TILE }, 420);
          await tween(s, p, { y: p.y + 140 + k * 8, alpha: 0, angle: 80 }, 1500);
        };
        await Promise.all([...[0, 1, 2, 3].map(wave), ...(s.road?.riders ?? []).map(swept)]);
      });
    if (i === at('dark'))
      beat(s, async () => {
        s.cameras.main.flash(300, 255, 255, 255);
        sfx.sting();
        r.black = s.add
          .rectangle(480, 360, 320, 240, 0x000000, 1)
          .setAlpha(0)
          .setScrollFactor(0)
          .setDepth(860);
        // Frodo falls; the horse stands over him.
        const horse = s.road?.steed;
        if (horse?.visible) horse.play('steed-idle');
        s.player.setAlpha(1).setDepth(s.player.y + 20);
        await Promise.all([
          tween(s, s.player, { angle: 90, y: s.player.y + 6 }, 700),
          tween(s, r.black, { alpha: 1 }, 1500),
        ]);
      });
  },
  rv_wake(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_wake');
    if (i === at('open'))
      beat(s, async () => {
        s.player.setAngle(90);
        await pause(s, 900);
      });
    if (i === at('sit')) beat(s, () => tween(s, s.player, { angle: 0 }, 700));
    if (i === at('gandalf')) beat(s, () => gesture(s, r.gandalf));
    if (i === at('sam'))
      beat(s, async () => {
        r.sam = temp(s, 'rv_wake', 'sam', AT.samDoor.x, AT.samDoor.y, 'left');
        await enter(s, r.sam, AT.samBedside.x, AT.samBedside.y, AT.samDoor.x, AT.samDoor.y);
        face(r.sam, 'left');
        await gesture(s, r.sam);
      });
    if (i === at('rest'))
      beat(s, async () => {
        await Promise.all([
          leave(s, r.gandalf, AT.samDoor.x, AT.samDoor.y),
          r.sam ? leave(s, r.sam, AT.samDoor.x, AT.samDoor.y) : 0,
        ]);
      });
  },
  rv_feast(s, i) {
    const at = (id) => act(s, id, 'rv_feast');
    if (i === at('hall'))
      beat(s, async () => {
        focus(s, 15, 5);
        await pause(s, 1200);
      });
    if (i === at('welcome')) beat(s, () => gesture(s, npcOf(s, 'elrond')));
    if (i === at('arwen'))
      beat(s, async () => {
        focus(s, 15, 5);
        await pause(s, 900);
      });
    if (i === at('gloin')) beat(s, () => gesture(s, npcOf(s, 'gloin')));
    if (i === at('strider'))
      beat(s, async () => {
        focus(s, 9, 9);
        await pause(s, 900);
      });
    if (i === at('end')) beat(s, () => gesture(s, npcOf(s, 'gandalfrv')));
  },
  rv_song(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_song');
    if (i === at('fire')) {
      // Continue brings the party back to the hearth, not the door.
      s.entryKey = 'hearth';
      beat(s, async () => {
        focus(s, 3, 14);
        await pause(s, 1200);
      });
    }
    if (i === at('elrond'))
      beat(s, async () => {
        // The little figure by the pillar is asleep, with his chin on his chest.
        const bilbo = npcOf(s, 'bilboelder');
        bilbo.setAngle(12).setTint(0x8a7a70);
        s.rv.elrond = temp(s, 'rv_song', 'elrond', AT.elrondComes.x, AT.elrondComes.y, 'left');
        await walk(s, s.rv.elrond, AT.elrondWakes.x, AT.elrondWakes.y, 55);
        face(s.rv.elrond, 'left');
        await gesture(s, s.rv.elrond);
      });
    if (i === at('reunion'))
      beat(s, async () => {
        const bilbo = npcOf(s, 'bilboelder');
        bilbo.clearTint();
        await tween(s, bilbo, { angle: 0 }, 500);
        sfx.jingle();
        await gesture(s, bilbo);
        const e = s.rv.elrond;
        if (e) {
          await walk(s, e, AT.elrondComes.x, AT.elrondComes.y, 60);
          await tween(s, e, { alpha: 0 }, 400);
        }
      });
    if (i === at('strider'))
      beat(s, async () => {
        const st = temp(s, 'rv_song', 'dunadan', AT.hallDoor.x, AT.hallDoor.y, 'up');
        await enter(s, st, AT.striderComes.x, AT.striderComes.y, AT.hallDoor.x, AT.hallDoor.y);
        face(st, 'up');
      });
    if (i === at('recite'))
      beat(s, async () => {
        const bilbo = npcOf(s, 'bilboelder');
        await gesture(s, bilbo);
        // Notes of the song rise from the old hobbit and are gone.
        const notes = [-8, -2, 6, 12].map((dx, n) =>
          s.add.circle(bilbo.x + dx, bilbo.y - 10, 2, 0xf0d070, 0.8).setDepth(bilbo.y + 40 + n),
        );
        sfx.jingle();
        await Promise.all(
          notes.map((p, n) => tween(s, p, { y: p.y - 26 - n * 4, alpha: 0 }, 1800)),
        );
        notes.forEach((p) => p.destroy());
      });
    if (i === at('lindir')) beat(s, () => gesture(s, npcOf(s, 'lindir')));
    if (i === at('peep')) beat(s, () => pause(s, 500));
    if (i === at('shadow'))
      beat(s, async () => {
        const bilbo = npcOf(s, 'bilboelder');
        r.shade = s.add
          .rectangle(480, 360, 320, 240, 0x101018)
          .setAlpha(0)
          .setScrollFactor(0)
          .setDepth(851);
        sfx.sting();
        bilbo.setTint(0x6a5a50);
        await tween(s, r.shade, { alpha: 0.4 }, 500);
        await pause(s, 500);
        bilbo.clearTint();
        await tween(s, r.shade, { alpha: 0 }, 700);
        r.shade.destroy();
      });
    if (i === at('sleep'))
      beat(s, async () => {
        const sam = temp(s, 'rv_song', 'sam', AT.hallDoor.x, AT.hallDoor.y, 'up');
        await enter(s, sam, AT.samCalls.x, AT.samCalls.y, AT.hallDoor.x, AT.hallDoor.y);
        face(sam, 'left');
        await gesture(s, sam);
      });
  },
  rv_council1(s, i) {
    const at = (id) => act(s, id, 'rv_council1');
    if (i === at('dawn')) {
      playMusic('council');
      beat(s, async () => {
        focus(s, 48, 20);
        await pause(s, 1300);
      });
    }
    if (i === at('gloin')) beat(s, () => gesture(s, npcOf(s, 'gloin')));
    if (i === at('history')) beat(s, () => gesture(s, npcOf(s, 'elrond')));
    if (i === at('boromir'))
      beat(s, async () => {
        focus(s, 51, 21);
        await gesture(s, npcOf(s, 'boromir'));
      });
  },
  rv_council2(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_council2');
    if (i === at('boromir')) beat(s, () => gesture(s, npcOf(s, 'boromir')));
    if (i === at('aragorn'))
      beat(s, async () => {
        r.shards?.setVisible(true);
        sfx.jingle();
        await gesture(s, npcOf(s, 'dunadan'));
      });
    if (i === at('verse') || i === at('bilbo')) beat(s, () => gesture(s, npcOf(s, 'bilboelder')));
    if (i === at('ring'))
      beat(s, async () => {
        // Transient: Frodo holds it up on its chain for these pages alone.
        const { x, y } = s.player;
        r.ring = s.add.container(x + 7, y + 2).setDepth(y + 40);
        const chain = s.add.graphics();
        for (let n = 0; n < 5; n++) chain.fillStyle(0xb8bcc4).fillRect(0, -9 + n * 2, 1, 1);
        r.ring.add([
          chain,
          s.add.circle(0, 2, 7, 0xf0c850, 0.22),
          s.add.circle(0, 2, 2.5).setStrokeStyle(1.4, 0xf6d468),
        ]);
        sfx.sting();
        await tween(s, r.ring, { y: y - 9 }, 1100);
        await pause(s, 400);
      });
    if (i === at('bane'))
      beat(s, async () => {
        await gesture(s, npcOf(s, 'boromir'));
        for (let n = 0; n < 4; n++)
          await tween(s, r.ring, { x: r.ring.x + (n % 2 ? -1.5 : 1.5) }, 70);
      });
    if (i === at('saruman'))
      beat(s, async () => {
        if (r.ring) {
          await tween(s, r.ring, { alpha: 0 }, 600);
          r.ring.destroy();
          r.ring = null;
        }
        await gesture(s, npcOf(s, 'gandalfrv'));
      });
    if (i === at('legolas')) beat(s, () => gesture(s, npcOf(s, 'legolas')));
  },
  rv_council3(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_council3');
    if (i === at('debate')) beat(s, () => pause(s, 400));
    if (i === at('offer')) beat(s, () => gesture(s, npcOf(s, 'bilboelder')));
    if (i === at('silence'))
      beat(s, async () => {
        sfx.bell();
        r.hush = s.add
          .rectangle(480, 360, 320, 240, 0x101820)
          .setAlpha(0)
          .setScrollFactor(0)
          .setDepth(851);
        await tween(s, r.hush, { alpha: 0.3 }, 1500);
      });
    if (i === at('speak'))
      beat(
        s,
        async () => {
          sfx.confirm();
          const y0 = s.player.y;
          await tween(s, s.player, { y: y0 - 3 }, 200);
          await Promise.all([
            tween(s, s.player, { y: y0 }, 200),
            tween(s, r.hush, { alpha: 0 }, 900),
          ]);
          r.hush.destroy();
        },
        'Rise and speak',
      );
    if (i === at('sam'))
      beat(s, async () => {
        r.corner?.setVisible(false);
        r.sam = temp(s, 'rv_council3', 'sam', AT.samCorner.x, AT.samCorner.y, 'up');
        await tween(s, r.sam, { y: r.sam.y - 6 }, 120);
        await tween(s, r.sam, { y: r.sam.y + 6 }, 120);
        await walk(s, r.sam, AT.samSpeaks.x, AT.samSpeaks.y, 95);
        await gesture(s, r.sam);
      });
    if (i === at('end')) beat(s, () => gesture(s, npcOf(s, 'elrond')));
  },
  rv_weeks(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_weeks');
    if (i === at('fall'))
      beat(s, async () => {
        playMusic('rivendell');
        await tween(s, r.sky, { alpha: 0.3 }, 1600);
        bakeWild(s, true); // the snow, ready for the end of this scene
      });
    if (i === at('scouts'))
      beat(s, async () => {
        focus(s, 30, 38);
        await pause(s, 1300);
      });
    if (i === at('hobbits'))
      beat(s, async () => {
        const m = temp(s, 'rv_weeks', 'merry', AT.hobbitsFrom.x, AT.hobbitsFrom.y, 'right');
        const p = temp(s, 'rv_weeks', 'pippin', AT.hobbitsFrom.x - 1, AT.hobbitsFrom.y, 'right');
        s.cameras.main.startFollow(s.player, true, 0.08, 0.08);
        await Promise.all([
          walk(s, m, AT.hobbitsTo.x, AT.hobbitsTo.y, 70),
          walk(s, p, AT.hobbitsTo.x - 1, AT.hobbitsTo.y + 1, 70),
        ]);
        face(m, 'left');
        face(p, 'left');
        await gesture(s, p);
      });
    if (i === at('snow'))
      beat(s, async () => {
        await tween(s, r.sky, { alpha: 0.16 }, 1500);
      });
  },
  rv_gifts(s, i) {
    const at = (id) => act(s, id, 'rv_gifts');
    if (i === at('room'))
      beat(s, async () => {
        focus(s, 19, 6);
        await pause(s, 1000);
      });
    if (i === at('sting'))
      beat(s, async () => {
        const blade = s.add
          .rectangle(21 * TILE + 8, 5 * TILE + 4, 10, 2, 0xcfe4f4)
          .setDepth(5 * TILE + 12);
        s.rv.prop = blade;
        sfx.jingle();
        await gesture(s, npcOf(s, 'bilboelder'));
      });
    if (i === at('mail'))
      beat(s, async () => {
        const sparkle = [0, 1, 2].map((n) =>
          s.add
            .rectangle(21 * TILE + 3 + n * 5, 5 * TILE - 2, 2, 2, 0xffffff)
            .setDepth(5 * TILE + 20),
        );
        await Promise.all(
          sparkle.map((p, n) => tween(s, p, { y: p.y - 10, alpha: 0 }, 900 + n * 100)),
        );
        sparkle.forEach((p) => p.destroy());
        s.rv.prop?.destroy();
        s.rv.prop = null;
      });
    if (i === at('snow'))
      beat(s, async () => {
        const flakes = Array.from({ length: 10 }, (_, n) =>
          s.add
            .rectangle((20 + (n % 4) * 0.6) * TILE, 3 * TILE + n, 2, 2, 0xffffff, 0.9)
            .setDepth(4 * TILE),
        );
        await Promise.all(
          flakes.map((p, n) => tween(s, p, { y: p.y + 20, alpha: 0 }, 1400 + n * 80)),
        );
        flakes.forEach((p) => p.destroy());
      });
  },
  rv_company(s, i) {
    const r = s.rv;
    const at = (id) => act(s, id, 'rv_company');
    if (i === at('gather'))
      beat(s, async () => {
        playMusic('parting');
        r.bill?.setVisible(true);
        const from = AT.walkersFrom;
        const walkers = [...WALKERS, ...FAREWELL];
        await Promise.all(
          walkers.map(async (w, n) => {
            const key = w.key;
            const known = r.walk?.[key];
            const sprite = known
              ? known
                  .setVisible(true)
                  .setPosition(from.x * TILE + 8, from.y * TILE)
                  .setAlpha(1)
              : temp(s, 'rv_company', key, from.x, from.y, 'down');
            sprite.setAlpha(1);
            await pause(s, n * 180);
            await walk(s, sprite, w.x, w.y, 70);
            // Stand exactly where the same character stands after a reload.
            sprite.setY(w.y * TILE + 6).setDepth(w.y * TILE + 6);
            face(sprite, w.dir ?? 'down');
          }),
        );
        face(s.player, 'down');
      });
    if (i === at('names'))
      beat(s, () =>
        gesture(
          s,
          r.temp.find((t) => t.texture.key === 'elrond'),
        ),
      );
    if (i === at('sword'))
      beat(s, () =>
        gesture(
          s,
          r.temp.find((t) => t.texture.key === 'dunadan'),
        ),
      );
    if (i === at('horn'))
      beat(s, async () => {
        sfx.horn();
        await gesture(s, npcOf(s, 'boromir') ?? r.temp.find((t) => t.texture.key === 'boromir'));
      });
    if (i === at('depart'))
      beat(s, async () => {
        focus(s, 30, 41);
        await tween(s, r.sky, { alpha: 0.4 }, 1800);
      });
  },
};

export function rvDialogue(s) {
  // Revisited pages carry no effects and no choreography.
  if (!s.dialogStage?.set || !s.rv) return;
  SCENES[s.dialogKey]?.(s, s.dialogIndex);
}

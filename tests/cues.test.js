import { describe, expect, it } from 'vitest';
import { cueKind, heardKey, stageOf, wayOn } from '../src/state/cues.js';
import { ZONES } from '../src/data/zones/index.js';
import { DIALOGUES, resolveDialogue } from '../src/data/dialogues.js';
import { CHAPTERS, dueChapter } from '../src/data/chapters.js';
import { carrySpeech, speakerOf } from '../src/data/speakers.js';
import { FACE_H, FACE_KEYS, FACE_W, hasFace, paintFace } from '../src/art/portraits.js';

const fresh = () => {
  const items = {};
  return { flags: {}, collected: {}, items, count: (k) => items[k] ?? 0 };
};

describe('cues over the world', () => {
  it('tells the story from an errand, news and what has been heard', () => {
    const s = fresh();
    s.flags.prologueDone = true;
    expect(cueKind('gandalf', s)).toBe('story');
    expect(cueKind('examine_garden', s)).toBe('new');
    s.collected[heardKey('examine_garden', stageOf('examine_garden', s.flags, s.count))] = true;
    expect(cueKind('examine_garden', s)).toBe('heard');
    // Mrs. Maggot's dogs are an errand, though they have a banner of their own.
    expect(cueKind('mrsmaggot', s)).toBe('errand');
  });

  it('has something new to say when a character reaches another stage', () => {
    const s = fresh();
    s.flags.prologueDone = true;
    const before = stageOf('gaffer', s.flags, s.count);
    s.collected[heardKey('gaffer', before)] = true;
    expect(cueKind('gaffer', s)).toBe('heard');
    s.flags.samJoined = true;
    s.flags.escapedRider = true;
    expect(stageOf('gaffer', s.flags, s.count)).not.toBe(before);
    expect(cueKind('gaffer', s)).not.toBe('heard');
  });
});

describe('the arrow that Q shows', () => {
  // A player who does nothing but follow the arrow, with the scenes that play
  // by themselves stood in for by the flags they leave behind.
  const follow = () => {
    const s = fresh();
    const f = s.flags;
    const arrive = (z, entry) => {
      zone = z;
      const { spawns } = ZONES[z];
      at = { ...(spawns[entry] ?? spawns.default ?? Object.values(spawns)[0]) };
    };
    let zone, at;
    arrive('shire', 'party');
    const scenes = [
      [
        () => f.bilboFarewell && !f.prologueDone,
        () => ((f.prologueDone = f.timeskipShown = true), arrive('shire', 'default')),
      ],
      [
        () => f.gandalfInside && !f.gandalfLeft && zone === 'bagend',
        () => (f.metGandalf = f.gandalfLeft = f.gandalfGone = true),
      ],
      [() => f.samJoined && !f.pippinJoined, () => (f.pippinJoined = true)],
      [() => f.maggotRide && !f.rodeWaggon, () => (f.rodeWaggon = true)],
      [
        () => f.crickhollowSupper && !f.crickhollowReady,
        () => ((f.crickhollowMorning = f.crickhollowReady = true), arrive('crickhollow')),
      ],
      [() => f.barrowTaken && zone === 'downs', () => ((f.barrowWoke = true), arrive('barrow'))],
      [() => f.barrowRescued && zone === 'barrow', () => arrive('barrowhill')],
      [() => f.wraithsCame && !f.frodoWounded, () => (f.frodoWounded = true)],
      [
        () => f.fordFlooded && !f.rivendellWoke,
        () => ((f.rivendellWoke = true), arrive('rivendellroom')),
      ],
    ];
    const reached = {
      woodyend: 'escapedRider',
      marish: 'crossedFerry',
      withywindle: 'willowTrapped',
    };
    const trail = [];
    for (let step = 0; step < 200 && !f.chapter6Complete; step++) {
      s.collected[`been:${zone}`] = true;
      const scene = scenes.find(([due]) => due());
      if (scene) {
        scene[1]();
        continue;
      }
      const to = wayOn(zone, at, s);
      expect(to, `lost in ${zone} after ${trail.slice(-3).join(', ')}`).not.toBeNull();
      const z = ZONES[zone];
      if (to.way) {
        const out = [...z.exits, ...z.doors].find((e) => e.x === to.x && e.y === to.y);
        trail.push(`> ${out.zone}`);
        arrive(out.zone, out.entry);
        continue;
      }
      at = { x: to.x, y: to.y };
      if ((z.waymarks ?? []).some((w) => w.x === to.x && w.y === to.y && w.when(f))) {
        f[reached[zone]] = true;
        continue;
      }
      const spot = [...(z.interactions ?? []), ...z.npcs].find(
        (p) =>
          p.x === to.x &&
          p.y === to.y &&
          (!p.when || p.when(f)) &&
          cueKind(p.dialogue ?? p.key, s) === 'story',
      );
      const key = spot.dialogue ?? spot.key;
      const stage = resolveDialogue(key, f, s.count);
      for (const flag of [].concat(stage.set ?? [])) f[flag] = true;
      for (const item of [].concat(stage.give ?? [])) s.items[item] = (s.items[item] ?? 0) + 1;
      trail.push(key);
    }
    return { trail, flags: f };
  };

  it('leads from the Party to the gate of Rivendell', () => {
    const { trail, flags } = follow();
    expect(flags.chapter6Complete).toBe(true);
    const order = [
      'bilbo',
      'gandalf',
      'sam',
      'gildor',
      'maggot',
      'merry',
      'crickhollow_supper',
      'hedge_gate',
      'willow_tom',
      'house_farewell',
      'barrow_call',
      'bree_gate',
      'bree_strider',
      'bree_bill',
      'road_rune',
      'road_glorfindel',
      'road_ford',
      'rv_feast',
      'rv_council3',
      'rv_company',
    ];
    expect(trail.filter((k) => order.includes(k))).toEqual(order);
  });

  it('never sends anyone back the way they came', () => {
    const { trail } = follow();
    // Out and straight back in again would be the arrow changing its mind.
    trail.forEach((step, i) => {
      if (i > 1 && step.startsWith('>') && trail[i - 1].startsWith('>'))
        expect(step).not.toBe(trail[i - 2]);
    });
  });
});

describe('chapter cards', () => {
  it('shows each chapter once, in the order of the book', () => {
    const collected = {};
    const f = {};
    expect(dueChapter(f, 'shire', collected)?.id).toBe('b1c1');
    expect(dueChapter(f, 'shire', collected)).toBeNull();
    f.prologueDone = true;
    expect(dueChapter(f, 'shire', collected)?.id).toBe('b1c2');
    f.samJoined = f.pippinJoined = true;
    expect(dueChapter(f, 'woodyend', collected)?.id).toBe('b1c3');
    expect(dueChapter(f, 'marish', collected)?.id).toBe('b1c4');
    // Walking back up the road does not turn the book back.
    expect(dueChapter(f, 'woodyend', collected)).toBeNull();
  });

  it('knows the chapter of an older save in every country it may open in', () => {
    const hobbits = { prologueDone: true, samJoined: true, pippinJoined: true, chapter2: true };
    const road = { ...hobbits, breeRingSlip: true, breeMorning: true, frodoWounded: true };
    for (const [zone, flags, title] of [
      ['forestheart', hobbits, 'The Old Forest'],
      ['withywindle', hobbits, 'The Old Forest'],
      ['tomclearing', hobbits, 'The Old Forest'],
      ['tomclearing', { ...hobbits, houseSupper: true }, 'In the House of Tom Bombadil'],
      ['barrow', hobbits, 'Fog on the Barrow-downs'],
      ['barrowhill', hobbits, 'Fog on the Barrow-downs'],
      ['eastroad', hobbits, 'Fog on the Barrow-downs'],
      ['ponycommon', hobbits, 'At the Sign of the Prancing Pony'],
      ['bruinen', road, 'Flight to the Ford'],
    ])
      expect(dueChapter(flags, zone, {})?.title, zone).toBe(title);
  });

  it('opens an old save on its own chapter, not at the beginning', () => {
    const collected = {};
    const f = {
      prologueDone: true,
      samJoined: true,
      pippinJoined: true,
      breeRingSlip: true,
      breeMorning: true,
    };
    expect(dueChapter(f, 'midgewater', collected)?.title).toBe('A Knife in the Dark');
    expect(dueChapter(f, 'midgewater', collected)).toBeNull();
    expect(CHAPTERS).toHaveLength(15);
  });
});

describe('faces beside the dialogue', () => {
  it('follows whoever has spoken so far on the page', () => {
    const page = 'STRIDER: Wait here.\nSAM: Not I.';
    expect(speakerOf('road_fire', page, 3)).toBe('strider');
    expect(speakerOf('road_fire', page)).toBe('sam');
    expect(speakerOf('rv_council2', 'BILBO: Sit down.')).toBe('bilboelder');
    expect(speakerOf('gaffer', 'Mind my taters.')).toBe('gaffer');
    expect(speakerOf('examine_garden', 'Sam weeded it.')).toBeNull();
    expect(speakerOf('house_welcome', 'Goldberry welcomes you.')).toBe('goldberry');
    expect(speakerOf('house_welcome', 'The door closes.')).toBeNull();
  });

  it('keeps the face when a speech runs over the page', () => {
    const [, next] = carrySpeech([
      'ELROND: The tale is long.',
      'And it is not yet ended, he fears.',
    ]);
    expect(speakerOf('rv_council1', next)).toBe('elrond');
    // Whoever spoke last on the page before, though the page began with another.
    const [, more] = carrySpeech([
      'He looks up. FRODO: Bilbo! BILBO: There you',
      'are at last, my boy!',
    ]);
    expect(speakerOf('rv_song', more)).toBe('bilboelder');
  });

  it('finds a speaker in the middle of a line', () => {
    const page = 'Frodo speaks into\nthe silence. SAM: Not alone!';
    expect(speakerOf('rv_council3', page, 10)).toBe('frodo');
    expect(speakerOf('rv_council3', page)).toBe('sam');
  });

  it('knows every name the dialogues put before a speech', () => {
    for (const [key, d] of Object.entries(DIALOGUES))
      for (const stage of d.stages ?? [d])
        for (const page of stage.lines)
          for (const m of page.matchAll(/([A-Z]{3,}):/g)) {
            const upTo = page.slice(0, m.index + 1).length;
            expect(speakerOf(key, page, upTo), `${key}: ${page}`).not.toBeNull();
          }
  });

  it('has a face for everyone there is to talk to, except the beasts', () => {
    const people = new Set(Object.values(ZONES).flatMap((z) => z.npcs.map((n) => n.key)));
    const beasts = ['fox', 'grip', 'fang', 'wolf'];
    expect([...people].filter((k) => !hasFace(k) && !beasts.includes(k))).toEqual([]);
  });

  it('paints every face solid, the same way every time, and no two alike', () => {
    const seen = new Set();
    for (const key of FACE_KEYS) {
      const face = paintFace(key);
      expect(face).toHaveLength(FACE_W * FACE_H);
      expect(
        face.every((c) => /^#[0-9a-f]{6}$/.test(c)),
        key,
      ).toBe(true);
      expect(paintFace(key)).toEqual(face);
      seen.add(face.join());
    }
    expect(seen.size).toBe(FACE_KEYS.length);
  });
});

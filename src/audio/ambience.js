// The sound of a place: a bed of wind or water that never quite holds still,
// and the creatures that live in it. All of it is synthesised, kept well under
// the music, and silent until the first key press unlocks audio.
import { noise as rawNoise, output, tone } from './sound.js';

const pick = (a, b) => a + Math.random() * (b - a);

// Measured against the music: beds sit some 15 dB under it, voices a little nearer.
const BEDS = 3.2;
const NEAR = 2.3;

/** The bus every creature and footfall goes through. */
let bus = null;
function near() {
  const { ctx, master } = output();
  if (bus?.ctx !== ctx) {
    const gain = ctx.createGain();
    gain.gain.value = NEAR;
    gain.connect(master);
    bus = { ctx, gain };
  }
  return bus.gain;
}
const noise = (t, dur, hz, q, vol) => rawNoise(t, dur, hz, q, vol, near());

/** One slide of a pure tone: most small creatures are made of these. */
function slide(from, to, t, dur, vol, type = 'sine') {
  const { ctx } = output();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur / 3));
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(near());
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** @type {Record<string, (t: number) => void>} */
export const VOICES = {
  bird(t) {
    const base = pick(2300, 3700);
    const n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++)
      slide(base * pick(0.9, 1.2), base * pick(0.95, 1.35), t + i * 0.13, 0.08, 0.02);
  },
  cuckoo(t) {
    for (let i = 0; i < 3; i++) {
      slide(659, 652, t + i * 1.1, 0.2, 0.026);
      slide(523, 518, t + i * 1.1 + 0.3, 0.28, 0.026);
    }
  },
  // A lark goes on and on, and never comes down.
  lark(t) {
    for (let i = 0; i < 22; i++)
      slide(pick(2900, 4300), pick(3000, 4600), t + i * 0.085, 0.06, 0.011);
  },
  cricket(t) {
    for (let i = 0; i < 9; i++) slide(4350, 4300, t + i * 0.055, 0.028, 0.012, 'triangle');
  },
  // Neek-breek, breek-neek: they nearly drove the hobbits frantic.
  neekerbreeker(t) {
    const k = pick(0.92, 1.1);
    [
      [0, 3300, 0.09],
      [0.12, 2350, 0.12],
      [0.42, 2350, 0.12],
      [0.57, 3300, 0.09],
    ].forEach(([dt, hz, len]) => {
      for (let i = 0; i < 4; i++)
        slide(hz * k, hz * k * 0.97, t + dt + (i * len) / 4, len / 5, 0.017, 'sawtooth');
    });
  },
  frog(t) {
    for (let i = 0; i < 2; i++)
      for (let k = 0; k < 5; k++) slide(210, 150, t + i * 0.36 + k * 0.032, 0.028, 0.03, 'square');
  },
  owl(t) {
    slide(395, 370, t, 0.32, 0.03);
    [0, 0.2, 0.36].forEach((dt) => slide(385, 372, t + 0.85 + dt, dt === 0.36 ? 0.5 : 0.13, 0.028));
  },
  fly(t) {
    slide(178, 196, t, 1.1, 0.012, 'sawtooth');
    slide(196, 168, t + 1.1, 0.9, 0.009, 'sawtooth');
  },
  // Old wood leaning on older wood.
  creak(t) {
    const hz = pick(70, 105);
    for (let i = 0; i < 14; i++)
      slide(hz + i * 2.2, hz + i * 1.4, t + i * 0.07 + pick(0, 0.02), 0.05, 0.022, 'sawtooth');
  },
  rustle(t) {
    noise(t, 0.5, 3400, 0.7, 0.028);
    noise(t + 0.35, 0.7, 2700, 0.7, 0.02);
  },
  gust(t) {
    noise(t, 3.4, pick(300, 480), 0.9, 0.09);
    noise(t + 0.6, 2.4, pick(700, 900), 2.4, 0.025);
  },
  drip(t) {
    slide(1250, 640, t, 0.07, 0.035);
    slide(1250, 640, t + 0.24, 0.06, 0.012);
    slide(1250, 640, t + 0.48, 0.05, 0.005);
  },
  crackle(t) {
    const n = 2 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) noise(t + pick(0, 0.5), 0.018, pick(1500, 4200), 1.4, 0.09);
  },
  // Half a dozen conversations, none of them quite to be made out.
  murmur(t) {
    for (let i = 0; i < 7; i++) noise(t + i * pick(0.13, 0.2), 0.14, pick(240, 620), 5, 0.075);
  },
  mug(t) {
    slide(1900, 1840, t, 0.09, 0.02, 'triangle');
    slide(2500, 2450, t + 0.02, 0.07, 0.012, 'triangle');
  },
  harp(t) {
    const steps = [62, 66, 69, 74, 78, 81];
    const at = Math.floor(Math.random() * 3);
    for (let i = 0; i < 4; i++) tone(steps[(at + i) % 6], t + i * 0.24, 0.9, 'sine', 0.035, near());
  },
};

const wind = (vol, hz = 420) => ({ hz, q: 0.6, vol, sway: 0.09, depth: 0.55 });
const water = (vol, hz = 900) => ({ hz, q: 0.45, vol, sway: 0.4, depth: 0.16 });
const leaves = (vol) => ({ hz: 2600, q: 0.5, vol, sway: 0.13, depth: 0.7 });

/**
 * Zone → its beds, and its voices with the shortest and longest wait between.
 * @type {Record<string, {beds: {hz: number, q: number, vol: number, sway: number, depth: number}[], voices: [string, number, number][]}>}
 */
export const AMBIENCE = {
  shire: {
    beds: [wind(0.02), leaves(0.008)],
    voices: [
      ['bird', 1.4, 5],
      ['cuckoo', 24, 55],
    ],
  },
  bagend: { beds: [wind(0.006, 200)], voices: [['crackle', 0.5, 2.4]] },
  greendragon: {
    beds: [wind(0.008, 260)],
    voices: [
      ['murmur', 0.8, 2.2],
      ['mug', 2, 7],
      ['crackle', 1, 3],
    ],
  },
  woodyend: {
    beds: [leaves(0.018), wind(0.014)],
    voices: [
      ['bird', 3, 9],
      ['rustle', 5, 13],
    ],
  },
  marish: {
    beds: [wind(0.026), leaves(0.012)],
    voices: [
      ['frog', 5, 13],
      ['bird', 7, 16],
      ['cricket', 3, 8],
    ],
  },
  crickhollow: {
    beds: [wind(0.014)],
    voices: [
      ['cricket', 1.2, 3.4],
      ['owl', 14, 34],
    ],
  },
  crickhollowhouse: { beds: [wind(0.005, 200)], voices: [['crackle', 0.5, 2.2]] },
  hedgetunnel: { beds: [wind(0.018, 170)], voices: [['drip', 2, 6]] },
  // No birdsong at all: the hobbits noticed that first.
  forestgate: {
    beds: [wind(0.03, 170)],
    voices: [
      ['creak', 5, 13],
      ['rustle', 6, 15],
    ],
  },
  forestheart: {
    beds: [wind(0.036, 150)],
    voices: [
      ['creak', 3.5, 10],
      ['rustle', 5, 12],
    ],
  },
  withywindle: {
    beds: [water(0.024, 700), leaves(0.016)],
    voices: [
      ['fly', 3, 8],
      ['rustle', 3, 8],
      ['creak', 12, 26],
    ],
  },
  tomclearing: {
    beds: [water(0.018), wind(0.014)],
    voices: [
      ['bird', 1.2, 4],
      ['cuckoo', 26, 60],
    ],
  },
  tomhouse: { beds: [water(0.007)], voices: [['crackle', 0.6, 2.4]] },
  downs: { beds: [wind(0.05), wind(0.016, 900)], voices: [['gust', 6, 15]] },
  barrow: { beds: [wind(0.03, 110)], voices: [['drip', 4, 11]] },
  barrowhill: { beds: [wind(0.032)], voices: [['lark', 5, 14]] },
  eastroad: {
    beds: [wind(0.026)],
    voices: [
      ['bird', 4, 11],
      ['lark', 14, 30],
    ],
  },
  breegate: {
    beds: [wind(0.02)],
    voices: [
      ['cricket', 1.6, 4],
      ['owl', 16, 40],
    ],
  },
  bree: {
    beds: [wind(0.014)],
    voices: [
      ['cricket', 2, 5],
      ['murmur', 5, 12],
      ['owl', 22, 50],
    ],
  },
  ponycommon: {
    beds: [wind(0.012, 260)],
    voices: [
      ['murmur', 0.4, 1.3],
      ['mug', 1.4, 5],
      ['crackle', 1, 3],
    ],
  },
  ponyparlour: {
    beds: [wind(0.005, 200)],
    voices: [
      ['crackle', 0.6, 2.4],
      ['murmur', 6, 14],
    ],
  },
  ponyrooms: {
    beds: [wind(0.012, 240)],
    voices: [
      ['cricket', 3, 8],
      ['creak', 14, 34],
    ],
  },
  breeroad: { beds: [wind(0.026)], voices: [['bird', 3, 9]] },
  midgewater: {
    beds: [wind(0.024), leaves(0.01)],
    voices: [
      ['neekerbreeker', 0.5, 1.5],
      ['neekerbreeker', 0.9, 2.6],
      ['frog', 7, 17],
      ['fly', 5, 11],
    ],
  },
  weathertop: { beds: [wind(0.06), wind(0.02, 1000)], voices: [['gust', 4, 10]] },
  trollshaws: {
    beds: [leaves(0.02), wind(0.022)],
    voices: [
      ['rustle', 4, 10],
      ['bird', 9, 22],
    ],
  },
  bruinen: { beds: [water(0.07, 620), water(0.028, 1700)], voices: [] },
  rivendell: { beds: [water(0.034, 760), leaves(0.008)], voices: [['bird', 2.4, 7]] },
  rivendellroom: { beds: [water(0.014, 600)], voices: [['crackle', 1, 3.4]] },
  rivendellhall: {
    beds: [water(0.007, 600)],
    voices: [
      ['crackle', 0.4, 1.6],
      ['harp', 7, 16],
    ],
  },
};

let playing = { zone: null, stop: () => {} };

/** Let one place fade and the next come up. */
export function playAmbience(zone) {
  const out = output();
  if (!out || playing.zone === zone) return;
  stopAmbience();
  const { ctx, master } = out;
  const place = AMBIENCE[zone];
  if (!place) return;
  const t = ctx.currentTime;
  const all = ctx.createGain();
  all.gain.setValueAtTime(0, t);
  all.gain.linearRampToValueAtTime(BEDS, t + 1.6);
  all.connect(master);
  const running = [];
  for (const bed of place.beds) {
    const src = ctx.createBufferSource();
    src.buffer = out.hiss();
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = bed.hz;
    f.Q.value = bed.q;
    const g = ctx.createGain();
    g.gain.value = bed.vol;
    // A slow sway, so that wind comes and goes and water never repeats.
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = bed.sway * pick(0.8, 1.2);
    depth.gain.value = bed.vol * bed.depth;
    lfo.connect(depth);
    depth.connect(g.gain);
    src.connect(f);
    f.connect(g);
    g.connect(all);
    src.start(t, Math.random());
    lfo.start(t);
    running.push(src, lfo);
  }
  const timers = new Set();
  const call = (voice, from, to) => {
    const id = setTimeout(
      () => {
        timers.delete(id);
        // A hidden tab stops the clock; do not let creatures queue up behind it.
        if (ctx.state === 'running' && !globalThis.document?.hidden)
          VOICES[voice](ctx.currentTime + 0.02);
        call(voice, from, to);
      },
      pick(from, to) * 1000,
    );
    timers.add(id);
  };
  for (const [voice, from, to] of place.voices) call(voice, from, to);
  playing = {
    zone,
    stop: () => {
      for (const id of timers) clearTimeout(id);
      const now = ctx.currentTime;
      all.gain.cancelScheduledValues(now);
      all.gain.setValueAtTime(all.gain.value, now);
      all.gain.linearRampToValueAtTime(0, now + 0.5);
      for (const node of running) node.stop(now + 0.6);
    },
  };
}

export function stopAmbience() {
  playing.stop();
  playing = { zone: null, stop: () => {} };
}

/* ── footfalls ───────────────────────────────────────── */

/** Hobbits go quietly; the ground answers all the same. */
export function footfall(ground) {
  const out = output();
  if (!out || out.ctx.state !== 'running') return; // or they would all sound at once later
  const t = out.ctx.currentTime;
  const k = pick(0.85, 1.15);
  if (ground === 'wood') {
    slide(150 * k, 90, t, 0.06, 0.07, 'triangle');
    noise(t, 0.04, 900, 1, 0.03);
  } else if (ground === 'stone') {
    noise(t, 0.035, 2300 * k, 2, 0.07);
    slide(320 * k, 210, t, 0.03, 0.02, 'triangle');
  } else if (ground === 'wet') {
    noise(t, 0.12, 620 * k, 1.2, 0.09);
    slide(420 * k, 760, t + 0.05, 0.06, 0.012);
  } else if (ground === 'leaves') {
    noise(t, 0.09, 3300 * k, 0.8, 0.055);
    noise(t + 0.05, 0.06, 4600 * k, 1, 0.03);
  } else if (ground === 'path') noise(t, 0.05, 1300 * k, 1, 0.055);
  else noise(t, 0.07, 820 * k, 0.7, 0.05);
}

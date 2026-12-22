import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZONES } from '../src/data/zones/index.js';
import { T } from '../src/data/tileTypes.js';
import { groundOf } from '../src/data/surfaces.js';

// Just enough of WebAudio to count what is started and what is stopped.
const started = [];
const param = () => ({
  value: 0,
  setValueAtTime() {},
  linearRampToValueAtTime() {},
  exponentialRampToValueAtTime() {},
  cancelScheduledValues() {},
});
const node = (extra = {}) => ({ connect: vi.fn(), disconnect: vi.fn(), ...extra });
const source = (extra) => {
  const n = node({ start: vi.fn(), stop: vi.fn(), ...extra });
  started.push(n);
  return n;
};
class AudioContext {
  currentTime = 0;
  sampleRate = 100;
  state = 'running';
  destination = {};
  createGain = () => node({ gain: param() });
  createBiquadFilter = () => node({ frequency: param(), Q: param(), type: '' });
  createOscillator = () => source({ frequency: param(), type: '' });
  createBufferSource = () => source({ buffer: null, loop: false });
  createBuffer = () => ({ getChannelData: () => new Float32Array(200) });
}

describe('the sound of a place', () => {
  let sound, ambience;
  beforeEach(async () => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubGlobal('window', { AudioContext });
    started.length = 0;
    ambience = await import('../src/audio/ambience.js');
    sound = await import('../src/audio/sound.js');
  });
  afterEach(() => {
    ambience.stopAmbience();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('is described for every zone, in voices that exist', () => {
    for (const zone of Object.keys(ZONES)) {
      const place = ambience.AMBIENCE[zone];
      expect(place, zone).toBeTruthy();
      expect(place.beds.length, zone).toBeGreaterThan(0);
      for (const [voice, from, to] of place.voices) {
        expect(ambience.VOICES[voice], `${zone}: ${voice}`).toBeTypeOf('function');
        expect(from).toBeLessThan(to);
      }
    }
    // The hobbits hear no birds under the Old Forest.
    for (const zone of ['forestgate', 'forestheart'])
      expect(ambience.AMBIENCE[zone].voices.map(([v]) => v)).not.toContain('bird');
  });

  it('says nothing before a key press has unlocked audio', () => {
    ambience.playAmbience('shire');
    ambience.footfall('wood');
    vi.advanceTimersByTime(60000);
    expect(started).toHaveLength(0);
  });

  it('stops one place, and its creatures, when the next begins', () => {
    sound.initAudio();
    ambience.playAmbience('midgewater');
    const marsh = [...started];
    vi.advanceTimersByTime(6000);
    expect(started.length).toBeGreaterThan(marsh.length + 20);
    ambience.playAmbience('bruinen'); // water, and no voices at all
    for (const n of marsh) expect(n.stop).toHaveBeenCalled();
    const after = started.length;
    vi.advanceTimersByTime(30000);
    expect(started).toHaveLength(after);
    ambience.playAmbience('bruinen');
    expect(started).toHaveLength(after); // already there
  });

  it('can sound every voice and every footfall', () => {
    sound.initAudio();
    for (const voice of Object.values(ambience.VOICES)) {
      const before = started.length;
      voice(0);
      expect(started.length).toBeGreaterThan(before);
    }
    for (const tile of [T.GRASS, T.PATH, T.FLOOR, T.STONE, T.BOG, T.FERN, undefined]) {
      const before = started.length;
      ambience.footfall(groundOf(tile));
      expect(started.length).toBeGreaterThan(before);
    }
  });
});

import { describe, it, expect } from 'vitest';
import {
  DREAM_CLEAR,
  DREAM_H,
  DREAM_W,
  paintCountry,
  paintCurtain,
  paintDawnSky,
  paintEagle,
  paintMan,
  paintMoon,
  paintNightSky,
  paintRing,
  paintSun,
  paintTower,
  paintWall,
} from '../src/art/dreams.js';

const alphaAt = (p, x, y) => p.data[(y * p.w + x) * 4 + 3];
const colours = (p) => {
  const seen = new Set();
  for (let i = 0; i < p.data.length; i += 4)
    if (p.data[i + 3]) seen.add((p.data[i] << 16) | (p.data[i + 1] << 8) | p.data[i + 2]);
  return seen;
};
const painted = (p) => p.data.filter((v, i) => i % 4 === 3 && v).length;

describe('Frodo’s two dreams', () => {
  it('fills the whole view, so that the room never shows round the edge', () => {
    for (const paint of [
      paintNightSky,
      paintDawnSky,
      () => paintCurtain(false),
      () => paintCurtain(true),
    ]) {
      const p = paint();
      expect([p.w, p.h]).toEqual([DREAM_W, DREAM_H]);
      expect(painted(p)).toBe(DREAM_W * DREAM_H);
    }
  });
  it('is drawn as pixel art: hard edges and a small palette in every layer', () => {
    const layers = {
      night: paintNightSky(),
      moon: paintMoon(),
      ring: paintRing(),
      tower: paintTower(),
      wall: paintWall(),
      dawn: paintDawnSky(),
      sun: paintSun(),
      country: paintCountry(),
      eagle: paintEagle(1, 34, false),
      man: paintMan('stand'),
    };
    for (const [name, p] of Object.entries(layers)) {
      expect(painted(p), name).toBeGreaterThan(20);
      for (let i = 3; i < p.data.length; i += 4)
        if (p.data[i] !== 0 && p.data[i] !== 255) throw Error(`${name} has a soft edge`);
      expect(colours(p).size, name).toBeLessThanOrEqual(64);
    }
  });
  it('keeps the ground under the picture solid, down behind the words', () => {
    for (const p of [paintRing(), paintCountry()])
      for (let x = 0; x < DREAM_W; x += 7)
        for (let y = DREAM_CLEAR; y < DREAM_H; y += 5) expect(alphaAt(p, x, y)).toBe(255);
  });
  it('beats its wings: no two strokes of the eagle are the same drawing', () => {
    const strokes = [-1, -0.45, 0.15, 0.7, 1].map((b) => paintEagle(b, 34, false).data.join());
    expect(new Set(strokes).size).toBe(5);
    expect(paintMan('stand').data.join()).not.toBe(paintMan('raise').data.join());
  });
  it('turns the rain to silver: the second curtain is the brighter', () => {
    const light = (p) => p.data.reduce((n, v, i) => (i % 4 === 3 ? n : n + v), 0);
    expect(light(paintCurtain(true))).toBeGreaterThan(light(paintCurtain(false)) * 1.1);
  });
});

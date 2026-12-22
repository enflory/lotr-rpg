import { readFileSync, readdirSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { banksOf, FOAM_HORSE } from '../src/art/flood.js';
import { ZONES } from '../src/data/zones/index.js';
import { T } from '../src/data/tileTypes.js';

describe('the flood at the Ford', () => {
  const { map } = ZONES.bruinen;
  const banks = banksOf(map);

  it('keeps to the river at every row that has one', () => {
    let rows = 0;
    map.forEach((row, y) => {
      if (!row.some((t) => t === T.WATER || t === T.FORD)) return;
      const [from, to] = banks(y * 16 + 8);
      rows++;
      for (let x = Math.ceil(from / 16); x < Math.floor(to / 16); x++)
        expect([T.WATER, T.FORD], `row ${y}, column ${x}`).toContain(row[x]);
      expect(to - from).toBeGreaterThan(64);
    });
    expect(rows).toBeGreaterThan(18);
  });

  it('bends from row to row and never jumps', () => {
    let last = null;
    for (let y = 24; y < 22 * 16; y++) {
      const [from] = banks(y);
      if (last !== null) expect(Math.abs(from - last)).toBeLessThanOrEqual(2.01);
      last = from;
    }
  });

  it('has an even-sided horse', () => {
    expect(new Set(FOAM_HORSE.map((r) => r.length)).size).toBe(1);
  });
});

describe('fades', () => {
  // A shape's fill has an alpha of its own. Made at nought, no fade can show it:
  // the rising Ford, the shadow over Bilbo and the Council's hush were never seen.
  it('no shape is made with an invisible fill', () => {
    const found = [];
    for (const dir of ['src/events', 'src/scenes', 'src/art'])
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
        const text = readFileSync(`${dir}/${file}`, 'utf8');
        for (const m of text.matchAll(
          /\.(rectangle|ellipse|circle|triangle|star)\([^;]*?0x[0-9a-f]{6},\s*0,?\s*\)/g,
        ))
          found.push(`${file}: ${m[0].replace(/\s+/g, ' ').slice(0, 90)}`);
      }
    expect(found).toEqual([]);
  });
});

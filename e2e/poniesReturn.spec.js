import { test, expect } from '@playwright/test';
import { act, checkpoint, reload, walk, watchErrors, zone } from './journeyRoute.js';

const back = {
  chapter2: true,
  merryJoined: true,
  learnedSong: true,
  chapter3: true,
  downsSeparated: true,
  barrowTaken: true,
  barrowRescued: true,
  barrowBlades: true,
  hillRisen: true,
};
/** Where every pony is at the end of every frame, and whether it is on the screen. */
const watch = (page) =>
  page.evaluate(async () => {
    const { COLLISION_TILES } = await import('/src/data/tileTypes.js');
    const s = window.__game.scene.getScene('WorldScene');
    const log = (window.__herd = { popped: [], fastest: 0, blocked: [], closest: 1e9, went: [] });
    const known = new Map();
    let last = Date.now();
    s.events.on('postupdate', () => {
      const v = s.cameras.main.worldView,
        d = s.journey?.downs,
        now = Date.now(),
        ms = Math.max(17, now - last);
      last = now;
      const herd = s.journey?.ponies ?? [];
      for (const p of [...herd, d?.lumpkin].filter(Boolean)) {
        const seen = p.visible && p.alpha > 0.05;
        // Wholly inside the picture, by more than its own size.
        const inside =
          seen && p.x > v.x + 8 && p.x < v.right - 8 && p.y > v.y + 12 && p.y < v.bottom - 8;
        const was = known.get(p);
        // The Road is entered with Lumpkin already standing on it.
        if (inside && !was?.seen && !(s.zoneKey === 'eastroad' && p === d.lumpkin))
          log.popped.push([s.zoneKey, Math.round(p.x), Math.round(p.y)]);
        if (was) log.fastest = Math.max(log.fastest, Math.hypot(p.x - was.x, p.y - was.y) / ms);
        const tile = s.zone.map[Math.floor((p.y + 8) / 16)]?.[Math.floor(p.x / 16)];
        if (seen && tile !== undefined && COLLISION_TILES.includes(tile))
          log.blocked.push([s.zoneKey, Math.round(p.x), Math.round(p.y)]);
        known.set(p, { x: p.x, y: p.y, seen: seen || was?.seen });
      }
      if (d?.mounted && d.lumpkin.visible)
        for (const p of herd)
          log.closest = Math.min(log.closest, Math.hypot(p.x - d.lumpkin.x, p.y - d.lumpkin.y));
    });
  });
const herd = (page) => page.evaluate(() => window.__herd);
const count = (page) =>
  page.evaluate(
    () =>
      window.__game.scene.getScene('WorldScene').journey.ponies?.filter((p) => p.visible).length ??
      0,
  );

test('they come over the hill, stand while Tom speaks, and fall in behind the company', async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await checkpoint(page, 'barrowhill', 'default', back);
  expect(await count(page)).toBe(0);
  await watch(page);
  await act(page, 'barrow_ponies');
  // The ponies that came are the ponies that stay: none is put there at the end.
  const stood = await page.evaluate(() => {
    const s = window.__game.scene.getScene('WorldScene');
    s.herd = [...s.journey.ponies];
    return { free: s.player.body.enable && !s.storyBeat, x: s.journey.ponies.map((p) => p.x) };
  });
  expect(stood.free).toBe(true);
  await page.waitForTimeout(400);
  expect(
    await page.evaluate(() =>
      window.__game.scene.getScene('WorldScene').journey.ponies.map((p) => p.x),
    ),
  ).toEqual(stood.x);
  await walk(page, 38, 21);
  // One after another, and never back up the hill: the company has gone east.
  await page.waitForFunction(
    (x) => {
      const s = window.__game.scene.getScene('WorldScene');
      return s.journey.ponies.every((p, i) => p === s.herd[i] && p.x > x[i] + 16);
    },
    stood.x,
    { timeout: 15000 },
  );
  const log = await herd(page);
  expect(log.popped).toEqual([]);
  expect(log.blocked).toEqual([]);
  expect(log.fastest).toBeLessThan(0.2);
  await walk(page, 41, 21);
  await zone(page, 'eastroad');
  // They wait at his back, beyond the edge of the map, until he goes on.
  await walk(page, 8, 17);
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').journey.ponies[0].x > 0,
    null,
    { timeout: 15000 },
  );
  expect(await count(page)).toBe(5);
  expect(errors).toEqual([]);
});

test('they stand aside on the Road, and Tom does not ride home through them', async ({ page }) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await checkpoint(page, 'eastroad', 'west', { ...back, poniesRecovered: true });
  await watch(page);
  await act(page, 'road_farewell');
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').journey.downs.gone,
    null,
    { timeout: 15000 },
  );
  await walk(page, 24, 13);
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').journey.ponies[4].x > 6 * 16,
    null,
    { timeout: 15000 },
  );
  const log = await herd(page);
  expect(log.popped).toEqual([]);
  expect(log.blocked).toEqual([]);
  expect(log.fastest).toBeLessThan(0.2);
  expect(log.closest).toBeGreaterThan(40);
  await reload(page, 'eastroad');
  expect(await count(page)).toBe(5);
  expect(errors).toEqual([]);
});

test('they come through the gate to the inn, and are stabled once Butterbur has seen to them', async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  const arrived = { ...back, poniesRecovered: true, chapter3Complete: true, breeAdmitted: true };
  await checkpoint(page, 'breegate', 'west', arrived);
  await watch(page);
  await walk(page, 27, 14);
  await zone(page, 'bree');
  await walk(page, 12, 17);
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').journey.ponies[1].x > 0,
    null,
    { timeout: 15000 },
  );
  const log = await herd(page);
  expect(log.popped).toEqual([]);
  expect(log.blocked).toEqual([]);
  expect(log.fastest).toBeLessThan(0.2);
  await checkpoint(page, 'bree', 'inn', { ...arrived, ponyWelcomed: true });
  expect(await count(page)).toBe(0);
  expect(errors).toEqual([]);
});

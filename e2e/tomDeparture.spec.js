import { test, expect } from '@playwright/test';
const press = (page, key = 'Space') => page.keyboard.press(key, { delay: 60 });
const world = (page, read) => page.evaluate(read);
async function boot(page, flags = {}) {
  await page.goto('/');
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  await page.evaluate(
    (flags) =>
      localStorage.setItem(
        'lotr-rpg.save.v1',
        JSON.stringify({
          version: 1,
          savedAt: Date.now(),
          zone: 'eastroad',
          entry: 'west',
          follower: 'sam',
          objective: 'Say farewell to Tom at the East Road',
          items: {},
          collected: {},
          flags: {
            prologueDone: true,
            samJoined: true,
            pippinJoined: true,
            merryJoined: true,
            chapter2: true,
            learnedSong: true,
            tomCalled: true,
            poniesRecovered: true,
            ...flags,
          },
        }),
      ),
    flags,
  );
  await page.reload();
  await enter(page);
}
async function enter(page) {
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  await press(page, 'Enter');
  await page.waitForFunction(() => window.__game?.scene.isActive('WorldScene'));
}
const settle = (page) =>
  page.waitForFunction(() => !window.__game.scene.getScene('WorldScene').storyBeat?.busy, null, {
    timeout: 20000,
  });
const cue = (page) =>
  world(page, () => {
    const s = window.__game.scene.getScene('WorldScene');
    return s.zone.interactions.some(
      (p) => p.dialogue === 'road_farewell' && (!p.when || p.when(window.__state.flags)),
    );
  });

test('Tom mounts and rides west out of sight, and is never simply gone', async ({ page }) => {
  test.setTimeout(90000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await boot(page);
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('WorldScene'),
      p = s.zone.interactions.find((p) => p.dialogue === 'road_farewell'),
      d = s.journey.downs;
    s.player.setPosition(p.x * 16 + 8, p.y * 16);
    s.snapFollower();
    window.__ride = [];
    // Where he is to be seen, on foot or up, at the end of every frame.
    s.events.on('postupdate', () => {
      const seen = d.tom.visible ? d.tom : d.lumpkin.visible && d.mounted ? d.lumpkin : null;
      window.__ride.push({
        t: Date.now(),
        x: seen?.x ?? null,
        y: seen?.y ?? null,
        up: !!d.mounted,
      });
    });
  });
  await page.waitForTimeout(150);
  for (let i = 0; i < 12; i++) {
    await press(page);
    await settle(page);
    if (!(await world(page, () => window.__game.scene.getScene('WorldScene').dialogActive))) break;
  }
  // Frodo has his feet back at once: the ride is not something to be waited for.
  expect(
    await world(page, () => {
      const s = window.__game.scene.getScene('WorldScene');
      return s.player.body.enable && !s.storyBeat && !s.dialogActive;
    }),
  ).toBe(true);
  expect(await world(page, () => window.__state.flags.chapter3Complete)).toBe(true);
  expect(await cue(page)).toBe(false);
  await page.waitForFunction(() => window.__ride.at(-1).x === null, null, { timeout: 15000 });
  const ride = await world(page, () => window.__ride);
  const last = ride.findIndex((p) => p.x === null);
  expect(last).toBeGreaterThan(0);
  const seen = ride.slice(0, last);
  // He goes out over the edge of the map, and only there out of the scene.
  expect(seen.at(-1).x).toBeLessThan(0);
  const up = seen.filter((p) => p.up);
  expect(up[0].x).toBeGreaterThan(9 * 16);
  expect(up.length).toBeGreaterThan(20);
  up.slice(1).forEach((p, i) => {
    expect(p.x).toBeLessThanOrEqual(up[i].x + 0.01);
    // No jumps: a trot, however long the frame was.
    const ms = Math.max(17, p.t - up[i].t);
    expect(up[i].x - p.x).toBeLessThan(0.12 * ms + 6);
  });
  expect(errors).toEqual([]);
});

test('once he has gone home, Continue finds neither Tom nor his pony nor a farewell', async ({
  page,
}) => {
  await boot(page, { chapter3Complete: true });
  expect(await cue(page)).toBe(false);
  expect(
    await world(page, () => {
      const d = window.__game.scene.getScene('WorldScene').journey.downs;
      return !d.tom && !d.lumpkin;
    }),
  ).toBe(true);
  // And the Old Dike speaks of him as someone who has gone.
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('WorldScene'),
      p = s.zone.interactions.find((p) => p.dialogue === 'road_dike');
    s.player.setPosition(p.x * 16 + 8, p.y * 16);
  });
  await press(page);
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').dialogKey === 'road_dike',
  );
});

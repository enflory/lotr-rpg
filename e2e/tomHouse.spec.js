import { test, expect } from '@playwright/test';
const press = (page, key = 'Space') => page.keyboard.press(key, { delay: 60 });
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
          zone: 'tomhouse',
          entry: 'default',
          follower: 'sam',
          objective: 'Show Tom the Ring by the hearth',
          items: {},
          collected: {},
          flags: {
            prologueDone: true,
            samJoined: true,
            pippinJoined: true,
            merryJoined: true,
            chapter2: true,
            ...flags,
          },
        }),
      ),
    flags,
  );
  await page.reload();
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  await press(page, 'Enter');
  await page.waitForFunction(() => window.__game?.scene.isActive('WorldScene'));
}
const settle = (page) =>
  page.waitForFunction(() => !window.__game.scene.getScene('WorldScene').storyBeat?.busy, null, {
    timeout: 45000,
  });
async function finish(page) {
  for (let n = 0; n < 24; n++) {
    await settle(page);
    if (!(await page.evaluate(() => window.__game.scene.getScene('WorldScene').dialogActive)))
      return;
    await press(page);
  }
  throw Error('House scene did not complete');
}
async function cues(page) {
  return page.evaluate(() => {
    const s = window.__game.scene.getScene('WorldScene');
    return s.zone.interactions
      .filter((p) => !p.when || p.when(window.__state.flags))
      .map((p) => p.dialogue)
      .filter((key) => key !== 'house_lilies'); // only to be looked at
  });
}
async function act(page, key) {
  expect(await cues(page)).toEqual([key]);
  await page.evaluate((key) => {
    const s = window.__game.scene.getScene('WorldScene'),
      p = s.zone.interactions.find((p) => p.dialogue === key);
    s.player.setPosition(p.x * 16 + 8, p.y * 16);
  }, key);
  await press(page);
  await settle(page);
  expect(await page.evaluate(() => window.__game.scene.getScene('WorldScene').dialogActive)).toBe(
    true,
  );
}
test('one visible cue guides supper, beds, dreams, tales and the Ring to a working exit', async ({
  page,
}) => {
  test.setTimeout(240000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await boot(page);
  for (const key of [
    'house_welcome',
    'house_supper',
    'house_bed',
    'house_stories',
    'house_ring',
    'house_bed',
    'house_farewell',
  ]) {
    expect(
      await page.evaluate(
        () =>
          window.__game.scene.getScene('WorldScene').journey.markers.filter((m) => m.dot.visible)
            .length,
      ),
    ).toBe(1);
    await act(page, key);
    if (key === 'house_supper') {
      const seats = await page.evaluate(() => {
        const s = window.__game.scene.getScene('WorldScene'),
          h = s.journey.house;
        return [s.player, ...s.followers, h.tom, h.goldberry].map((p) => ({
          x: p.x,
          y: p.y,
          cropped: p.isCropped,
        }));
      });
      expect(seats).toHaveLength(6);
      expect(
        seats.every((p) => p.cropped && p.x >= 160 && p.x <= 272 && p.y >= 112 && p.y <= 176),
      ).toBe(true);
    }
    if (key === 'house_bed') {
      expect(
        await page.evaluate(() => {
          const s = window.__game.scene.getScene('WorldScene'),
            h = s.journey.house;
          return (
            h.night.alpha * h.night.fillAlpha > 0.6 &&
            h.dream.alpha === 1 &&
            h.blankets.every((b) => b.alpha === 1) &&
            [s.player, ...s.followers].every((p) => p.isCropped && p.y > 240)
          );
        }),
      ).toBe(true);
    }
    await finish(page);
    // The scene lets go where it ends: Frodo is free at once, on his own feet,
    // and nobody has been marched off anywhere to be given back to him.
    const after = await page.evaluate(() => {
      const s = window.__game.scene.getScene('WorldScene');
      return {
        free: s.player.body.enable && !s.storyBeat && !s.dialogActive,
        alphas: [s.player, ...s.followers].map((p) => p.alpha),
        cropped: [s.player, ...s.followers].some((p) => p.isCropped),
        ring: s.journey.ring.visible,
      };
    });
    expect(after).toEqual({ free: true, alphas: [1, 1, 1, 1], cropped: false, ring: false });
  }
  expect(await cues(page)).toEqual([]);
  expect(await page.evaluate(() => window.__state.items.tom_song)).toBe(1);
  // Walk through the actual doorway and then the now-open east exit.
  await page.evaluate(() =>
    window.__game.scene.getScene('WorldScene').player.setPosition(18 * 16 + 8, 17 * 16),
  );
  await page.keyboard.down('ArrowDown');
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').zoneKey === 'tomclearing',
  );
  await page.keyboard.up('ArrowDown');
  await page.evaluate(() =>
    window.__game.scene.getScene('WorldScene').player.setPosition(42 * 16, 16 * 16),
  );
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => window.__game.scene.getScene('WorldScene').zoneKey === 'downs');
  await page.keyboard.up('ArrowRight');
  expect(errors).toEqual([]);
});
test('a scene ends where it is played, and everyone in it faces whoever is speaking', async ({
  page,
}) => {
  test.setTimeout(90000);
  await boot(page, { houseWelcomed: true, houseSupper: true, houseNightOne: true });
  const where = () =>
    page.evaluate(() => {
      const s = window.__game.scene.getScene('WorldScene'),
        h = s.journey.house;
      return [s.player, ...s.followers, h.tom].map((p) => ({
        x: Math.round(p.x),
        y: Math.round(p.y),
        dir: p.getData('dir'),
      }));
    });
  await act(page, 'house_stories');
  const cast = await where(),
    tom = cast.at(-1);
  for (const p of cast.slice(0, 4)) {
    const dx = tom.x - p.x,
      dy = tom.y - p.y;
    const facing =
      Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    expect(p.dir).toBe(facing);
    expect(Math.hypot(dx, dy)).toBeLessThan(4 * 16);
  }
  await finish(page);
  // Nobody has moved, and the Ring is asked for on the very same spot.
  await page.waitForTimeout(400);
  expect((await where()).map(({ x, y }) => [x, y])).toEqual(cast.map(({ x, y }) => [x, y]));
  expect(await cues(page)).toEqual(['house_ring']);
  await press(page);
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').dialogKey === 'house_ring',
  );
  await finish(page);
  // Walk off, and they come along, a pace at a time, and are in line soon after.
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('WorldScene');
    window.__leap = 0;
    window.__turns = 0;
    let last = s.followers.map((p) => ({ x: p.x, y: p.y, dir: p.getData('dir') })),
      at = Date.now();
    s.events.on('postupdate', () => {
      const now = s.followers.map((p) => ({ x: p.x, y: p.y, dir: p.getData('dir') })),
        ms = Math.max(17, Date.now() - at);
      now.forEach((p, i) => {
        // How much further than a brisk walk would have taken them in the time.
        const moved = Math.hypot(p.x - last[i].x, p.y - last[i].y);
        window.__leap = Math.max(window.__leap, moved - 0.16 * ms);
        if (p.dir !== last[i].dir) window.__turns++;
      });
      last = now;
      at = Date.now();
    });
  });
  await page.keyboard.down('ArrowDown');
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').player.y > 11 * 16,
    null,
    { timeout: 10000 },
  );
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').followers.every((p) => !p.getData('held')),
    null,
    { timeout: 5000 },
  );
  await page.keyboard.up('ArrowDown');
  expect(await page.evaluate(() => window.__leap)).toBeLessThan(6);
  // Three of them, turning at corners and not at every step.
  expect(await page.evaluate(() => window.__turns)).toBeLessThanOrEqual(12);
});
test('a dream cannot be hurried past before it has shown what the words say', async ({ page }) => {
  test.setTimeout(90000);
  const asleep = async () => {
    await act(page, 'house_bed'); // to the first moment at which the page may be turned
    return page.evaluate(() => {
      const d = window.__game.scene.getScene('WorldScene').journey.house.dream,
        seen = (key) =>
          d.list.filter((p) => p.texture?.key?.startsWith(key) && p.visible && p.alpha > 0.5);
      return {
        shown: d.alpha,
        man: seen('dream-man').length,
        // How much of the middle of the picture the curtain still covers.
        veil:
          seen('dream-rain').length +
          seen('dream-glass').filter((p) => p.x > 60 && p.x < 260).length,
      };
    });
  };
  await boot(page, { houseWelcomed: true, houseSupper: true });
  expect(await asleep()).toEqual({ shown: 1, man: 0, veil: 0 });
  await boot(page, {
    houseWelcomed: true,
    houseSupper: true,
    houseNightOne: true,
    houseStories: true,
    houseRing: true,
  });
  expect(await asleep()).toEqual({ shown: 1, man: 0, veil: 0 });
});
test('looking at the lilies moves nobody', async ({ page }) => {
  await boot(page, { houseWelcomed: true, houseSupper: true });
  const still = () =>
    page.evaluate(() => {
      const s = window.__game.scene.getScene('WorldScene');
      return [s.player, ...s.followers].map((p) => [Math.round(p.x), Math.round(p.y)]);
    });
  await page.evaluate(() => {
    const s = window.__game.scene.getScene('WorldScene'),
      p = s.zone.interactions.find((p) => p.dialogue === 'house_lilies');
    s.player.setPosition(p.x * 16 + 8, p.y * 16);
    s.snapFollower();
  });
  await page.waitForTimeout(150);
  const before = await still();
  await press(page);
  await page.waitForFunction(
    () => window.__game.scene.getScene('WorldScene').dialogKey === 'house_lilies',
  );
  await page.waitForTimeout(500);
  expect(await still()).toEqual(before);
  await finish(page);
  expect(await cues(page)).toEqual(['house_bed']);
});
test('Continue after the old Ring encounter repairs guidance and never reveals a loose Ring', async ({
  page,
}) => {
  test.setTimeout(90000);
  await boot(page, {
    houseWelcomed: true,
    houseSupper: true,
    houseNightOne: true,
    houseStories: true,
    houseRing: true,
  });
  expect(await cues(page)).toEqual(['house_bed']);
  expect(await page.evaluate(() => window.__state.objective)).toContain('second night');
  expect(
    await page.evaluate(() => window.__game.scene.getScene('WorldScene').journey.ring.visible),
  ).toBe(false);
  await act(page, 'house_bed');
  await page.reload();
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  await press(page, 'Enter');
  await page.waitForFunction(() => window.__game?.scene.isActive('WorldScene'));
  expect(await cues(page)).toEqual(['house_bed']);
  await act(page, 'house_bed');
  await finish(page);
  await act(page, 'house_farewell');
  await finish(page);
  expect(await page.evaluate(() => window.__state.flags.learnedSong)).toBe(true);
});

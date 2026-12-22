// The Red Book and the quiet help round the edges of the screen: cues, the
// arrow, hurrying, faces and chapter cards. Everything is reached by keys and
// taps; flags only choose where in the story each test begins.
import { expect, test } from '@playwright/test';
import { PHONE, continueAt, holdPad } from './phone.js';

const SAVE = 'lotr-rpg.save.v1';
const world = (page, expr) =>
  page.evaluate(`((s) => (${expr}))(window.__game.scene.getScene('WorldScene'))`);
const book = (page, expr) =>
  page.evaluate(`((s) => (${expr}))(window.__game.scene.getScene('RedBookScene'))`);
const open = (page) => page.evaluate(() => window.__game.scene.isActive('RedBookScene'));

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

async function press(page, key, ms = 60) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
  await page.waitForTimeout(90);
}

async function resume(page, zone, entry, flags = {}, collected = {}) {
  await page.goto('/');
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  await page.evaluate(
    ([key, save]) => localStorage.setItem(key, JSON.stringify(save)),
    [
      SAVE,
      {
        version: 1,
        savedAt: 1,
        zone,
        entry,
        flags: { prologueDone: true, timeskipShown: true, ...flags },
        follower: flags.samJoined ? 'sam' : null,
        objective: 'Speak with Gandalf at the door',
        items: {},
        collected,
      },
    ],
  );
  await continueGame(page, zone);
}

async function continueGame(page, zone) {
  await page.reload();
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  await page.waitForTimeout(250);
  await press(page, 'Enter');
  await page.waitForFunction((z) => {
    const s = window.__game.scene.getScene('WorldScene');
    return window.__game.scene.isActive('WorldScene') && s.zoneKey === z && !s.transitioning;
  }, zone);
  await page.waitForTimeout(500);
}

async function readThrough(page) {
  for (let n = 0; n < 60 && (await world(page, 's.dialogActive')); n++) await press(page, 'Space');
  expect(await world(page, 's.dialogActive')).toBe(false);
}

test('a page is written by looking, read in the book, and still read after Continue', async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await resume(page, 'shire', 'default');
  expect(await page.evaluate(() => !!window.__state.collected['book:gaffer'])).toBe(false);
  // The Gaffer is at his own gate, a step to the right of where Frodo starts.
  await world(
    page,
    "s.player.setPosition(...((n) => [n.x + 14, n.y])(s.npcs.find((n) => n.getData('key') === 'gaffer')))",
  );
  await page.waitForTimeout(150);
  await press(page, 'Space');
  expect(await world(page, 's.dialogActive')).toBe(true);
  expect(await world(page, 's.face.key')).toBe('gaffer');
  await readThrough(page);
  expect(await world(page, 's.face.image.visible')).toBe(false);
  expect(await page.evaluate(() => !!window.__state.collected['book:gaffer'])).toBe(true);
  expect(await world(page, '!!s.pageNote?.active')).toBe(true);

  // The book opens at what has just been written, over a world that has stopped.
  await press(page, 'KeyB');
  await expect.poll(() => open(page)).toBe(true);
  expect(await world(page, 's.scene.isPaused()')).toBe(true);
  expect(await book(page, 's.leaf')).toBe(1);
  const row = await book(page, "s.rows.findIndex((r) => r.id === 'gaffer')");
  for (let n = 0; n < 20 && (await book(page, 's.row')) !== row; n++)
    await press(page, 'ArrowDown');
  expect(await book(page, 's.row')).toBe(row);

  // An unwritten page gives nothing away but where to look.
  const blank = await book(page, 's.rows.find((r) => r.blank).title');
  expect(blank).toMatch(/^[. ]+$/);

  // Back a leaf to the map, on through every leaf, and no further than the last.
  await press(page, 'ArrowLeft');
  expect(await book(page, 's.leaf')).toBe(0);
  expect(await book(page, 's.rows.length')).toBe(1); // only the Shire so far
  for (let n = 0; n < 10; n++) await press(page, 'ArrowRight');
  expect(await book(page, 's.leaf')).toBe(7);

  await press(page, 'KeyB');
  await expect.poll(() => open(page)).toBe(false);
  const x = await world(page, 's.player.x');
  await press(page, 'ArrowRight', 400);
  expect(await world(page, 's.player.x')).not.toBe(x);

  await continueGame(page, 'shire');
  expect(await page.evaluate(() => window.__state.collected['read:gaffer'])).toBe(true);
  expect(errors).toEqual([]);
});

test('the book stays shut while someone is talking', async ({ page }) => {
  await resume(page, 'shire', 'default');
  await world(page, "s.startDialogue('gaffer')");
  await press(page, 'KeyB');
  expect(await open(page)).toBe(false);
  await readThrough(page);
  await press(page, 'KeyB');
  await expect.poll(() => open(page)).toBe(true);
  await press(page, 'Escape');
  await expect.poll(() => open(page)).toBe(false);
});

test('a key held down opens the book once, and turns no pages by itself', async ({ page }) => {
  await resume(page, 'shire', 'default');
  // Playwright repeats a key that is pressed again before it is let go.
  const hold = async (key) => {
    for (let n = 0; n < 6; n++) {
      await page.keyboard.down(key);
      await page.waitForTimeout(60);
    }
    expect(await open(page)).toBe(true);
    await page.keyboard.up(key);
  };
  await hold('KeyB');
  const [leaf, row] = await book(page, '[s.leaf, s.row]');
  await hold('Space'); // one press, one step
  const after = await book(page, '[s.leaf, s.row]');
  expect(after[0] - leaf + (after[0] === leaf ? after[1] - row : 0)).toBe(1);
  await press(page, 'KeyB');
  await expect.poll(() => open(page)).toBe(false);
});

test('nobody outruns the Black Rider, and Q does not point back at him', async ({ page }) => {
  await resume(page, 'woodyend', 'west', {
    samJoined: true,
    pippinJoined: true,
    walkingSong: true,
  });
  const speed = () => world(page, 's.player.body.velocity.x');
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await expect.poll(speed).toBeCloseTo(108, 0);
  await page.waitForFunction(
    () => !!window.__game.scene.getScene('WorldScene').riderEvent?.rider,
    null,
    { timeout: 15000 },
  );
  await expect.poll(speed).toBeCloseTo(72, 0);
  await press(page, 'KeyQ');
  expect(await world(page, '!!s.compass')).toBe(false);
  for (const key of ['ArrowRight', 'Shift']) await page.keyboard.up(key);
});

test('gold leads the story on, and Q points along the road to it', async ({ page }) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await resume(page, 'shire', 'default');
  const kinds = `Object.fromEntries(s.npcs.map((n) => [n.getData('key'), s.cues.marks.get(n)?.kind]))`;
  await expect.poll(async () => (await world(page, kinds)).gandalf).toBe('story');
  expect((await world(page, kinds)).gaffer).toBe('new');
  await world(page, "s.startDialogue('gaffer')");
  await readThrough(page);
  await expect.poll(async () => (await world(page, kinds)).gaffer).toBe('heard');

  // From far down the Hill the arrow turns back up towards Gandalf.
  await world(page, '(s.player.setPosition(24 * 16, 30 * 16), true)');
  await press(page, 'KeyQ');
  const way = await world(
    page,
    "({ to: s.compass.getData('to'), g: s.npcs.find((n) => n.getData('key') === 'gandalf') && [s.npcs.find((n) => n.getData('key') === 'gandalf').x, s.npcs.find((n) => n.getData('key') === 'gandalf').y] })",
  );
  expect(Math.hypot(way.to.x - way.g[0], way.to.y - way.g[1])).toBeLessThan(12);
  expect(await world(page, 's.banner.text')).toContain('Gandalf');
  expect(await world(page, 'Math.sin(s.compass.rotation)')).toBeLessThan(0);
  await page.waitForTimeout(4700);
  expect(await world(page, '!!s.compass')).toBe(false); // and is gone again
  expect(errors).toEqual([]);
});

test('SHIFT hurries the whole party, and they keep together', async ({ page }) => {
  await resume(page, 'woodyend', 'west', {
    samJoined: true,
    pippinJoined: true,
    metGildor: true,
    walkingSong: true, // or Frodo stops on the road to sing it
    escapedRider: true,
  });
  // The speed the game has set, not a distance over time, so that a slow frame
  // rate cannot matter; polled, because a busy machine may take a while to
  // see the key at all.
  const speed = () => world(page, 's.player.body.velocity.x');
  const pace = async (keys, expected) => {
    for (const k of keys) await page.keyboard.down(k);
    await expect.poll(speed).toBeCloseTo(expected, 0);
    await page.waitForTimeout(350);
    const gaps = await world(
      page,
      's.followers.map((p) => Math.hypot(p.x - s.player.x, p.y - s.player.y))',
    );
    for (const k of keys) await page.keyboard.up(k);
    await expect.poll(speed).toBe(0);
    return Math.max(...gaps);
  };
  await pace(['ArrowRight'], 72);
  expect(await pace(['Shift', 'ArrowRight'], 108)).toBeLessThan(60);
  // Let go, and it is an ordinary walk again.
  await pace(['ArrowLeft'], -72);
});

test('a chapter is announced once, and an older save opens on its own', async ({ page }) => {
  await resume(page, 'bree', 'west', {
    samJoined: true,
    pippinJoined: true,
    merryJoined: true,
    chapter3Complete: true,
    breeAdmitted: true,
  });
  expect(
    await world(page, 's.chapterCard.list.filter((o) => o.text).map((o) => o.text)'),
  ).toContain('At the Sign of the Prancing Pony');
  await continueGame(page, 'bree');
  // Ask for a plain answer: handing a live game object to the test runner stalls it.
  expect(await world(page, '!!s.chapterCard')).toBe(false);
});

test('the title screen shows whoever has set out', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.__game?.scene.isActive('TitleScene'));
  const land = () =>
    page.evaluate(() =>
      window.__game.scene.getScene('TitleScene').land.map(([l]) => l.tilePositionX),
    );
  const before = await land();
  await page.waitForTimeout(600);
  (await land()).forEach((x, i) => expect(x).toBeGreaterThan(before[i]));
  const walkers = await page.evaluate(() =>
    window.__game.scene
      .getScene('TitleScene')
      .children.list.filter((o) => o.type === 'Sprite')
      .map((o) => o.texture.key),
  );
  expect(walkers).toEqual(['rider', 'frodo', 'sam', 'pippin']);
  expect(errors).toEqual([]);
});

test.describe('on a phone', () => {
  test.use(PHONE);

  test('B opens the book, the pad turns the leaves, A reads on and B shuts it', async ({
    page,
  }) => {
    test.setTimeout(90000);
    const errors = watchErrors(page);
    await continueAt(page, 'weathertop', 'west', { chapter4Complete: true });
    await page.getByLabel('book').tap();
    await expect.poll(() => open(page)).toBe(true);
    const at = await book(page, 's.leaf');
    await holdPad(page, at > 3 ? -45 : 45, 0, 200);
    expect(await book(page, 's.leaf')).toBe(at > 3 ? at - 1 : at + 1); // once for one push
    const row = await book(page, 's.row');
    await page.getByLabel('action').tap();
    await expect.poll(() => book(page, 's.row')).not.toBe(row);
    // A tap on a line of the list goes to it.
    const box = await page.locator('canvas').boundingBox();
    const k = box.width / 960;
    await page.touchscreen.tap(box.x + 160 * k, box.y + (54 + 74 + 24 * 3 + 6) * k);
    await expect.poll(() => book(page, 's.row')).toBe(3);
    await page.getByLabel('book').tap();
    await expect.poll(() => open(page)).toBe(false);
    // The buttons under the thumbs belong to the world again.
    const x = await world(page, 's.player.x');
    await holdPad(page, 45, 0, 400);
    expect(await world(page, 's.player.x')).toBeGreaterThan(x);
    expect(errors).toEqual([]);
  });
});

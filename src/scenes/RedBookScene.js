import Phaser from 'phaser';
import {
  BOOK_CHAPTERS,
  BOOK_ENTRIES,
  PLACES,
  layoutPage,
  pagesWritten,
  pageWritten,
  placesReached,
} from '../data/redBook.js';
import { ITEMS, ITEM_KEYS } from '../data/items.js';
import { QUESTS } from '../data/quests.js';
import { ZONES } from '../data/zones/index.js';
import { gameState, collect, isCollected, itemCount } from '../state/GameState.js';
import { save } from '../state/saveGame.js';
import { paintBook, paintEriador, MAP_W, MAP_H } from '../art/eriadorMap.js';
import { onTouchButton, touchControlsActive, touchDirection } from '../input/touchControls.js';
import { sfx } from '../audio/sound.js';

const FONT = '"Press Start 2P"';
const INK = '#3d2716';
const RED = '#8f2a1b';
const FADED = '#a08a5a';
const SCALE = 2;
const BOOK = { x: 24, y: 8 }; // the 456 × 344 cover, doubled
const LEFT = 64; // where the text starts on each leaf
const RIGHT = 496;
const TOP = 54;
const ROW = 24;
const LIST_TOP = TOP + 74;

const CARRIED = BOOK_CHAPTERS.length + 1;
const LAST = CARRIED;
const NUMERAL = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

let lastLeaf = null; // the book falls open where it was closed

/**
 * The Red Book: a map, six chapters and a list of what is carried, read over a
 * paused WorldScene. Left and right turn the leaves; up and down move the
 * finger down the list. Nothing in here changes the story.
 */
export class RedBookScene extends Phaser.Scene {
  constructor() {
    super('RedBookScene');
  }

  /** @param {{zone: string, entry: string, leaf?: number}} data */
  init(data) {
    this.zoneKey = data.zone;
    this.entryKey = data.entry;
    const unread = BOOK_ENTRIES.findLast?.((e) => this.isNew(e));
    this.leaf = data.leaf ?? unread?.ch ?? lastLeaf ?? 0;
    this.row = 0;
  }

  isNew(e) {
    return isCollected(`book:${e.id}`) && !isCollected(`read:${e.id}`);
  }

  create() {
    this.closing = false;
    this.add.rectangle(0, 0, 960, 720, 0x05040a, 0.74).setOrigin(0);
    this.bake('redbook-cover', 460, 350, paintBook);
    this.add.image(BOOK.x, BOOK.y, 'redbook-cover').setOrigin(0).setScale(SCALE);
    this.page = this.add.container(0, 0);
    this.turnTo(this.leaf);

    const keys = this.input.keyboard;
    keys.on('keydown-LEFT', () => this.turn(-1));
    keys.on('keydown-RIGHT', () => this.turn(1));
    keys.on('keydown-UP', () => this.move(-1));
    keys.on('keydown-DOWN', () => this.move(1));
    // The arrows may repeat while held. The rest may not: the B that opened the
    // book would shut it again, and a held SPACE would run to the last page.
    const press = (key, act) => keys.on(`keydown-${key}`, (e) => !e.repeat && act());
    press('SPACE', () => this.next());
    press('ENTER', () => this.next());
    press('B', () => this.close());
    press('ESC', () => this.close());

    // Touch: the same pad and buttons, and the page itself can be tapped.
    // A thumb already on the pad has not asked for anything yet.
    this.held = { ...touchDirection() };
    const off = onTouchButton((button) => {
      if (button === 'action') this.next();
      else if (button === 'book' || button === 'inventory') this.close();
    });
    this.events.once('shutdown', off);
    this.input.on('pointerdown', (p) => this.tap(p.worldX, p.worldY));
  }

  bake(key, w, h, paint) {
    if (this.textures.exists(key)) return;
    const tex = this.textures.createCanvas(key, w, h);
    paint(tex.getContext());
    tex.refresh();
  }

  update() {
    const pad = touchDirection();
    for (const [dir, act] of [
      ['left', () => this.turn(-1)],
      ['right', () => this.turn(1)],
      ['up', () => this.move(-1)],
      ['down', () => this.move(1)],
    ]) {
      if (pad[dir] && !this.held[dir]) act();
      this.held[dir] = pad[dir];
    }
  }

  tap(x, y) {
    if (y > 652) {
      if (x < 320) this.turn(-1);
      else if (x > 640) this.turn(1);
      else this.close();
      return;
    }
    const row = Math.floor((y - LIST_TOP + 6) / ROW);
    if (this.leaf > 0 && x < 480 && row >= 0 && row < this.rows.length) {
      this.row = row;
      this.draw();
    }
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    lastLeaf = this.leaf;
    save(this.zoneKey, this.entryKey); // which pages have been read
    sfx.page();
    this.scene.resume('WorldScene');
    this.scene.stop();
  }

  turn(by) {
    const to = Phaser.Math.Clamp(this.leaf + by, 0, LAST);
    if (to === this.leaf) return;
    sfx.page();
    this.turnTo(to);
  }

  turnTo(leaf) {
    this.leaf = leaf;
    this.rows =
      leaf === 0 ? this.mapRows() : leaf === CARRIED ? this.carriedRows() : this.tale(leaf);
    const unread = this.rows.findIndex((r) => r.fresh);
    this.row = unread >= 0 ? unread : leaf === 0 ? this.rows.length - 1 : 0;
    this.draw();
  }

  move(by) {
    if (!this.rows.length) return;
    this.row = Phaser.Math.Wrap(this.row + by, 0, this.rows.length);
    sfx.blip();
    this.draw();
  }

  /** Read on: down the list, then over the leaf, and shut the book at the end. */
  next() {
    if (this.leaf > 0 && this.row < this.rows.length - 1) this.move(1);
    else if (this.leaf < LAST) this.turn(1);
    else this.close();
  }

  /* ── what is on each leaf ──────────────────────────── */
  mapRows() {
    const n = placesReached(gameState.collected, this.zoneKey);
    return PLACES.slice(0, n).map((p) => ({ title: p.name, place: p }));
  }

  tale(ch) {
    return BOOK_ENTRIES.filter((e) => e.ch === ch).map((e) => {
      const written = pageWritten(e, gameState.flags, gameState.collected);
      return {
        id: e.id,
        title: written ? e.title : '. . . . . .',
        text: written ? e.text : e.clue,
        blank: !written,
        fresh: this.isNew(e),
      };
    });
  }

  carriedRows() {
    const rows = [];
    for (const key of ITEM_KEYS) {
      const n = itemCount(key);
      if (n)
        rows.push({
          title: ITEMS[key].name + (n > 1 ? ` x${n}` : ''),
          text: ITEMS[key].desc,
          icon: ITEM_KEYS.indexOf(key),
        });
    }
    for (const q of QUESTS) {
      const done = q.done(gameState.flags, itemCount);
      if (!done && !q.active(gameState.flags, itemCount)) continue;
      rows.push({
        title: q.title,
        text: done ? 'Done, and with thanks.' : q.hint,
        errand: done ? 1 : 0,
      });
    }
    for (const [item, where] of [
      [
        'mathom',
        'Bilbo labelled them all. Some lie about Hobbiton and the fields, and one never left Bag End.',
      ],
      ['mushroom', 'The best grow in the Marish, near Bamfurlong. A few come up in the Woody End.'],
    ]) {
      const all = Object.values(ZONES).flatMap((z) =>
        (z.pickups ?? []).filter((p) => p.item === item),
      );
      const found = all.filter((p) => isCollected(p.id)).length;
      rows.push({
        title: `${ITEMS[item].name}s ${found}/${all.length}`,
        text: found === all.length ? 'Every one of them found.' : where,
        errand: found === all.length ? 1 : 0,
      });
    }
    return rows;
  }

  /* ── setting the type ──────────────────────────────── */
  text(x, y, str, { size = 16, color = INK, origin = 0 } = {}) {
    const t = this.add
      .text(x, y, str, { fontFamily: FONT, fontSize: `${size}px`, color })
      .setOrigin(origin, 0);
    this.page.add(t);
    return t;
  }

  rule(x, y, w, color = 0x8f2a1b) {
    const g = this.add.graphics();
    g.fillStyle(color, 0.75).fillRect(x, y, w, 2);
    g.fillRect(x + w / 2 - 4, y - 3, 8, 8);
    g.fillStyle(0xe8d8ab).fillRect(x + w / 2 - 2, y - 1, 4, 4);
    this.page.add(g);
  }

  draw() {
    this.page.removeAll(true);
    if (this.leaf === 0) this.drawMap();
    else this.drawLeaves();
    const touch = touchControlsActive();
    const foot = { size: 12, color: '#e9cf8f' };
    if (this.leaf > 0) this.text(64, 666, '< turn back', foot);
    if (this.leaf < LAST) this.text(896, 666, 'turn over >', { ...foot, origin: 1 });
    this.text(480, 666, touch ? 'B ~ shut the book' : 'ARROWS read   B ~ shut the book', {
      ...foot,
      origin: 0.5,
    });
  }

  drawMap() {
    const reached = this.rows.length;
    const key = `redbook-map-${reached}`;
    this.bake(key, MAP_W, MAP_H, (c) => paintEriador(c, reached));
    const ox = 50;
    const oy = 36;
    this.page.add(this.add.image(ox, oy, key).setOrigin(0).setScale(SCALE));
    this.rows.forEach(({ place }, i) => {
      const here = i === this.row;
      this.text(
        ox + (place.x + place.label[0]) * SCALE,
        oy + (place.y + place.label[1]) * SCALE,
        place.name,
        {
          size: 12,
          color: here ? RED : INK,
        },
      ).setStroke('#e8d8ab', 6);
    });
    const at = this.rows[this.row]?.place;
    if (!at) return;
    const mark = this.add
      .rectangle(ox + at.x * SCALE + 1, oy + at.y * SCALE + 1, 18, 18)
      .setStrokeStyle(2, 0x8f2a1b);
    this.page.add(mark);
    this.tweens.add({
      targets: mark,
      scale: 1.5,
      alpha: 0.35,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });
    this.text(66, 572, at.name, { color: RED });
    this.text(66, 600, at.when);
    // The note goes on the right-hand leaf, clear of the fold.
    layoutPage(at.note).forEach((l, i) => this.text(RIGHT, 568 + i * 20, l));
  }

  drawLeaves() {
    const tale = this.leaf !== CARRIED;
    const ch = BOOK_CHAPTERS[this.leaf - 1];
    this.text(LEFT, TOP, tale ? `${NUMERAL[ch.n]}. ${ch.title}` : 'Things Carried', { color: RED });
    const total = this.rows.length;
    const sub = tale
      ? `${pagesWritten(gameState.collected, this.leaf)} of ${total} written ~ ${ch.date}`
      : 'and errands not to be forgotten';
    this.text(LEFT, TOP + 26, sub, { size: 12, color: '#6b5230' });
    this.rule(LEFT, TOP + 52, 392);

    this.rows.forEach((r, i) => {
      const y = LIST_TOP + i * ROW;
      const here = i === this.row;
      if (here) this.text(LEFT, y, '>', { color: RED });
      let x = LEFT + 28;
      if (r.icon !== undefined) {
        this.page.add(this.add.image(x + 6, y + 7, 'items', r.icon).setScale(1.25));
        x += 24;
      } else if (r.errand !== undefined) {
        const box = this.add.graphics();
        box.lineStyle(2, 0x3d2716).strokeRect(x, y + 1, 12, 12);
        if (r.errand) box.fillStyle(0x8f2a1b).fillRect(x + 3, y + 4, 6, 6);
        this.page.add(box);
        x += 24;
      }
      this.text(x, y, r.title, { color: here ? RED : r.blank ? FADED : INK });
      if (r.fresh) this.text(LEFT + 392, y, '*', { color: '#b8862a', origin: 1 });
    });

    const r = this.rows[this.row];
    if (!r) return;
    this.text(RIGHT, TOP, r.blank ? 'A blank page' : r.title, { color: r.blank ? FADED : RED });
    this.rule(RIGHT, TOP + 30, 392);
    if (r.blank) {
      layoutPage(r.text).forEach((l, i) =>
        this.text(RIGHT, TOP + 66 + i * ROW, l, { color: '#7d6840' }),
      );
    } else {
      const lines = layoutPage(r.text, true);
      // A red capital, as in the best books.
      this.text(RIGHT - 2, TOP + 64, r.text[0], { size: 40, color: RED });
      lines.forEach((l, i) => this.text(RIGHT + (i < 2 ? 42 : 0), TOP + 66 + i * ROW, l));
      if (r.id && !isCollected(`read:${r.id}`)) {
        collect(`read:${r.id}`);
        r.fresh = false;
      }
    }
    if (tale) {
      const n = BOOK_ENTRIES.findIndex((e) => e.id === r.id) + 1;
      this.text(RIGHT + 392, 616, String(n), { size: 12, color: '#6b5230', origin: 1 });
    }
  }
}

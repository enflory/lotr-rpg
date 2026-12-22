import { version } from '../../package.json';
import Phaser from 'phaser';
import { initAudio } from '../audio/sound.js';
import { hasFlag, setObjective } from '../state/GameState.js';
import { load, clearSave, applySave } from '../state/saveGame.js';
import {
  LAND_W,
  SICKLE,
  SKY_H,
  SKY_W,
  hillRidge,
  paintFarHills,
  paintRoad,
  paintShireHills,
  paintSky,
} from '../art/titleScenery.js';
import { setTouchControlsVisible, touchControlsActive } from '../input/touchControls.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;
    // The pad and action buttons belong to the world, not the menu —
    // here the whole screen is the button.
    setTouchControlsVisible(false);
    const touch = touchControlsActive();

    // Dark background
    this.cameras.main.setBackgroundColor('#0a0a12');

    // The title screen lays out at the full 960×720 canvas resolution
    // (WorldScene zooms 3×; here text stays native so it renders crisp).

    const saved = load();
    this.paintDusk(saved?.flags ?? {});

    // One gold ring, and the title written across it.
    const ring = this.add.graphics();
    const [rx, ry, r] = [cx, 172, 128];
    ring.lineStyle(16, 0x5a3a10, 1).strokeCircle(rx, ry, r);
    ring.lineStyle(10, 0xc8942e, 1).strokeCircle(rx, ry, r);
    ring.lineStyle(4, 0xf2cc66, 1).strokeCircle(rx, ry - 1, r + 1);
    ring.lineStyle(4, 0xfff3c4, 1);
    ring
      .beginPath()
      .arc(rx, ry, r, Math.PI * 1.12, Math.PI * 1.42)
      .strokePath();
    const words = (y, text, size, color, lineSpacing = 0) =>
      this.add
        .text(cx, y, text, {
          fontFamily: '"Press Start 2P"',
          fontSize: `${size}px`,
          color,
          align: 'center',
          lineSpacing,
          stroke: '#0b0d1c',
          strokeThickness: size > 20 ? 10 : 6,
        })
        .setOrigin(0.5);
    words(172, 'THE LORD\nOF THE RINGS', 48, '#ffdf8c', 22);
    words(336, 'The Fellowship of the Ring', 24, '#f0ead6');

    // Prompt
    const continueLabel = touch ? 'TAP ~ CONTINUE' : 'ENTER ~ CONTINUE';
    const prompt = this.add
      .text(cx, cy + 225, saved ? continueLabel : touch ? 'TAP TO BEGIN' : 'PRESS ENTER', {
        fontFamily: '"Press Start 2P"',
        fontSize: '24px',
        color: '#f0ead6',
        align: 'center',
      })
      .setOrigin(0.5);
    let newGameText = null;
    if (saved) {
      newGameText = this.add
        .text(cx, cy + 265, touch ? 'NEW GAME' : 'N ~ NEW GAME', {
          fontFamily: '"Press Start 2P"',
          fontSize: '14px',
          color: '#c8b890',
          align: 'center',
        })
        .setOrigin(0.5);
    }

    // Blink the prompt
    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Controls, then the small print.
    const small = (y, text, color) =>
      this.add
        .text(cx, y, text, { fontFamily: '"Press Start 2P"', fontSize: '12px', color })
        .setOrigin(0.5);
    small(
      654,
      touch
        ? 'PAD move ~ push past the rim to hurry   A talk'
        : 'ARROWS move   SHIFT hurry   SPACE talk',
      '#a89a7c',
    );
    small(674, 'B the Red Book   I pack   Q the way on   M sound', '#a89a7c');
    small(700, `An unaffiliated, non-commercial fan project ~ v${version}`, '#6e6858');

    // ENTER/SPACE continue a saved game if one exists; N always starts fresh.
    this.starting = false;
    const begin = saved ? () => this.continueGame(saved) : () => this.startGame();
    this.input.keyboard.on('keydown-ENTER', begin);
    this.input.keyboard.on('keydown-SPACE', begin);
    if (saved) this.input.keyboard.on('keydown-N', () => this.startGame(true));

    // Pointer/touch equivalents: a tap anywhere does what ENTER does, and on
    // touch (where there is no N key) the NEW GAME label gets its own target.
    // That target WIPES THE SAVE, so it hugs the label — a stray tap must land
    // on "continue", never on "discard"; e2e asserts it clears every
    // neighbouring line.
    //
    // The rectangle is tested by hand rather than through setInteractive():
    // Phaser's `currentlyOver` list is filled by the hit-test pass, which has
    // not run yet for the first touch of a tap, so a display-list hit area
    // would silently lose the race and continue instead.
    this.newGameArea =
      newGameText && touch
        ? new Phaser.Geom.Rectangle(
            cx - 240,
            newGameText.getBounds().centerY - (newGameText.getBounds().height + 16) / 2,
            480,
            newGameText.getBounds().height + 16,
          )
        : null;
    this.input.on('pointerdown', (pointer) => {
      if (this.newGameArea?.contains(pointer.worldX, pointer.worldY)) this.startGame(true);
      else begin();
    });
    // On a portrait phone the canvas only covers a band of the page, so
    // taps on the letterbox count too — Phaser only sees the canvas.
    const pageTap = (e) => {
      if (e.target !== this.game.canvas) begin();
    };
    window.addEventListener('pointerdown', pageTap);
    this.events.once('shutdown', () => window.removeEventListener('pointerdown', pageTap));
  }

  /** Dusk over the Shire, with whoever has set out so far walking through it. */
  paintDusk(flags) {
    const bake = (key, w, h, paint) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, w, h);
      paint(tex.getContext());
      tex.refresh();
    };
    bake('title-sky', SKY_W, SKY_H, paintSky);
    bake('title-far', LAND_W, 64, paintFarHills);
    bake('title-hills', LAND_W, 128, paintShireHills);
    bake('title-road', LAND_W, 128, paintRoad);
    this.add.image(0, 0, 'title-sky').setOrigin(0).setScale(3);
    for (const [i, [x, y]] of SICKLE.entries()) {
      const star = this.add.rectangle(x * 3 + 1.5, y * 3 + 1.5, 9, 9, 0xffffff, 0.5);
      this.tweens.add({
        targets: star,
        alpha: 0,
        duration: 1100 + i * 170,
        delay: i * 260,
        yoyo: true,
        repeat: -1,
      });
    }
    const layer = (key, y, h) =>
      this.add
        .tileSprite(0, y * 3, SKY_W, h, key)
        .setOrigin(0)
        .setScale(3);
    this.land = [
      [layer('title-far', 118, 64), 1.1],
      [layer('title-hills', 105, 128), 4],
    ];
    // Now and then something halts on the hill behind them.
    this.watcher = this.add
      .sprite(0, 0, 'rider', 0)
      .setOrigin(0.5, 1)
      .setScale(1.5)
      .setTint(0x05060c)
      .setAlpha(0);
    this.land.push([layer('title-road', 143, 128), 17]);
    const walkers = ['frodo', 'sam', 'pippin'];
    if (flags.merryJoined) walkers.push('merry');
    if (flags.striderJoined) walkers.push('strider');
    walkers.forEach((key, i) => {
      const w = this.add
        .sprite(560 - i * 58 - (key === 'strider' ? 14 : 0), 497 + (i % 2) * 8, key)
        .setScale(key === 'strider' ? 3.75 : 3)
        .setTint(0xb8a8bc);
      if (key === 'strider') w.y -= 9;
      w.play({ key: `${key}-walk-right`, startFrame: i % 3 });
    });
    this.time.addEvent({ delay: 17000, loop: true, callback: () => this.showWatcher() });
  }

  showWatcher() {
    const rider = this.watcher;
    rider.setData('at', this.land[1][0].tilePositionX + 74).setAlpha(0);
    this.tweens.add({ targets: rider, alpha: 1, duration: 1400, hold: 3600, yoyo: true });
  }

  update(_, delta) {
    for (const [land, speed] of this.land) {
      land.tilePositionX += (speed * Math.min(delta, 100)) / 1000;
    }
    if (this.watcher.alpha > 0) {
      const x = this.watcher.getData('at');
      this.watcher.setPosition(
        (x - this.land[1][0].tilePositionX) * 3,
        (105 + hillRidge(x % LAND_W) + 1) * 3,
      );
    }
  }

  /** @param {boolean} [fresh] true when N wipes an existing save */
  startGame(fresh = false) {
    if (this.starting) return;
    this.starting = true;
    if (fresh) clearSave();
    initAudio(); // must happen inside a user-gesture handler
    // A fresh game opens at Bilbo's farewell party; presetting
    // `prologueDone` (QA hooks) boots straight into the main story.
    const prologue = !hasFlag('prologueDone');
    if (prologue) setObjective('Speak with Bilbo beneath the Party Tree');
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('WorldScene', { zone: 'shire', entry: prologue ? 'party' : 'default' });
    });
  }

  /** @param {import('../state/saveGame.js').SavePayload} saved */
  continueGame(saved) {
    if (this.starting) return;
    this.starting = true;
    initAudio();
    applySave(saved); // restore state BEFORE WorldScene boots
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('WorldScene', { zone: saved.zone, entry: saved.entry });
    });
  }
}

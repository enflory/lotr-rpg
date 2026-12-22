// The fox-of-the-Woody-End one-shot event, driven through a fake Phaser
// scene in the style of riderEvent.test.js. HOLLOW comes from the real
// woodyend zone so the trigger bounds match production.

import { describe, it, expect, beforeEach } from 'vitest';
import { foxEventUpdate } from '../src/events/foxEvent.js';
import { DIALOGUES } from '../src/data/dialogues.js';
import { gameState } from '../src/state/GameState.js';
import { TILE_SIZE } from '../src/data/tileTypes.js';
import { HOLLOW, FOX_REST, FOX_ROUTE } from '../src/data/zones/woodyend.js';

const hobbit = (x, y) => ({
  x,
  y,
  angle: 0,
  setAngle(a) {
    this.angle = a;
    return this;
  },
});

function makeScene() {
  const scene = {
    zone: {},
    player: hobbit(0, 0),
    dialogActive: false,
    spritesAdded: [],
    add: {
      rectangle() {
        const self = {};
        for (const k of ['setScrollFactor', 'setDepth', 'setAlpha']) self[k] = () => self;
        return self;
      },
      sprite(x, y, key, frame) {
        const sprite = {
          x,
          y,
          key,
          frame,
          destroyed: false,
          setDepth() {
            return sprite;
          },
          anims: {
            plays: [],
            play(key) {
              this.plays.push(key);
            },
          },
          destroy() {
            this.destroyed = true;
          },
        };
        scene.spritesAdded.push(sprite);
        return sprite;
      },
    },
    tweensAdded: [],
    tweens: {
      add(cfg) {
        scene.tweensAdded.push(cfg);
      },
    },
    dialogues: [],
    startDialogue(key) {
      this.dialogues.push(key);
      this.dialogActive = true;
    },
  };
  return scene;
}

// The first press puts the company to sleep; the fox comes when they are.
function fallAsleep(scene) {
  foxEventUpdate(scene);
  scene.dialogActive = false;
  foxEventUpdate(scene);
}
/** Tweens that move the fox (the others only bring the dark over). */
const strides = (scene) => scene.tweensAdded.filter((t) => t.x !== undefined);

// Position the feet at the tile center, matching navigation and the trigger.
function placePlayer(scene, tx, ty) {
  scene.player.x = tx * TILE_SIZE + 8;
  scene.player.y = ty * TILE_SIZE;
}

beforeEach(() => {
  gameState.flags = {};
});

describe('foxEventUpdate', () => {
  it('does not trigger on the southern crossing lane', () => {
    const scene = makeScene();
    placePlayer(scene, 23, 22);
    foxEventUpdate(scene);
    expect(scene.spritesAdded).toHaveLength(0);
  });

  it('keeps the resting party clear of the fox and locked through its departure', () => {
    const scene = makeScene();
    placePlayer(scene, 23, 20);
    scene.followers = [hobbit(scene.player.x, scene.player.y - 18)];
    fallAsleep(scene);
    expect(scene.inputLocked).toBe(true);
    expect(scene.dialogues).toEqual(['fox_sleep']);
    expect(scene.player.angle).not.toBe(0);
    for (const hobbit of [scene.player, ...scene.followers]) {
      expect(Math.abs(hobbit.y - scene.foxEvent.fox.y)).toBeGreaterThanOrEqual(24);
    }
    strides(scene)[0].onComplete();
    foxEventUpdate(scene);
    scene.dialogActive = false;
    foxEventUpdate(scene);
    expect(scene.inputLocked).toBe(true);
    strides(scene)[1].onComplete();
    expect(scene.inputLocked).toBe(false);
    expect(scene.player.angle).toBe(0);
  });

  it('waits if a companion is still in the crossing lane', () => {
    const scene = makeScene();
    placePlayer(scene, 23, 20);
    scene.followers = [hobbit(24 * TILE_SIZE + 8, 22 * TILE_SIZE)];
    foxEventUpdate(scene);
    expect(scene.spritesAdded).toHaveLength(0);
    expect(gameState.flags.foxSeen).toBeUndefined();
  });

  it('does nothing while the player is outside the hollow', () => {
    const scene = makeScene();
    placePlayer(scene, HOLLOW.x0 - 5, HOLLOW.y0 - 5);
    foxEventUpdate(scene);
    expect(scene.spritesAdded).toHaveLength(0);
    expect(gameState.flags.foxSeen).toBeUndefined();
    expect(scene.foxEvent).toBeUndefined();
  });

  it('spawns the fox when the player steps into the hollow, and saves nothing yet', () => {
    const scene = makeScene();
    placePlayer(scene, FOX_REST.x, FOX_REST.y);
    fallAsleep(scene);

    // His thought sets the flag when it has been read; a reload before that
    // finds the hollow waiting, so neither the scene nor its page can be lost.
    expect(gameState.flags.foxSeen).toBeUndefined();
    expect(DIALOGUES.fox_thought.stages[0].set).toBe('foxSeen');
    expect(scene.spritesAdded).toHaveLength(1);
    expect(scene.spritesAdded[0].key).toBe('fox');
    expect(scene.spritesAdded[0].frame).toBe(7);
    expect(scene.foxEvent.fox).toBe(scene.spritesAdded[0]);
    expect(strides(scene)).toHaveLength(1);
  });

  it('does not spawn a second fox on subsequent updates', () => {
    const scene = makeScene();
    placePlayer(scene, FOX_REST.x, FOX_REST.y);
    fallAsleep(scene);
    foxEventUpdate(scene);
    foxEventUpdate(scene);

    expect(scene.spritesAdded).toHaveLength(1);
    expect(strides(scene)).toHaveLength(1);
  });

  it('does not re-trigger once foxSeen is already set, even outside a live event', () => {
    gameState.flags.foxSeen = true;
    const scene = makeScene();
    placePlayer(scene, FOX_REST.x, FOX_REST.y);
    foxEventUpdate(scene);
    expect(scene.spritesAdded).toHaveLength(0);
  });

  it('holds its thought until the walk-in finishes, then starts the dialogue', () => {
    const scene = makeScene();
    placePlayer(scene, FOX_REST.x, FOX_REST.y);
    fallAsleep(scene);

    // Still walking in — no dialogue yet.
    foxEventUpdate(scene);
    expect(scene.dialogues).toEqual(['fox_sleep']);

    strides(scene)[0].onComplete(); // walk-in arrives
    const fox = scene.foxEvent.fox;
    expect(fox.anims.plays).toContain('fox-idle-right');

    foxEventUpdate(scene);
    expect(scene.dialogues).toEqual(['fox_sleep', 'fox_thought']);
  });

  it('stays put through the dialogue and only walks away once it closes', () => {
    const scene = makeScene();
    placePlayer(scene, FOX_REST.x, FOX_REST.y);
    fallAsleep(scene);
    strides(scene)[0].onComplete();
    foxEventUpdate(scene); // starts fox_thought, dialogActive = true

    // Dialogue open — no exit tween appears.
    expect(strides(scene)).toHaveLength(1);

    scene.dialogActive = false; // player spaced through the last line
    foxEventUpdate(scene);
    expect(strides(scene)).toHaveLength(2);
    const exit = strides(scene)[1];
    expect(exit.x).toBe(FOX_ROUTE.x1 * TILE_SIZE + 8);

    const fox = scene.foxEvent.fox;
    expect(fox.anims.plays.at(-1)).toBe('fox-walk-right');
    exit.onComplete();
    expect(fox.destroyed).toBe(true);

    // Event is spent — further updates change nothing.
    foxEventUpdate(scene);
    expect(strides(scene)).toHaveLength(2);
    expect(scene.dialogues).toHaveLength(2);
  });
});

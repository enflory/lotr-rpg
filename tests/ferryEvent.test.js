// The Marish set-piece machine: the hand-off from Maggot's waggon ride and
// the Brandywine raft crossing with something searching on the bank. Driven through a
// fake Phaser scene.

import { describe, it, expect, beforeEach } from 'vitest';
import { ferryEventUpdate, ferryZoneCreate } from '../src/events/ferryEvent.js';
import { gameState } from '../src/state/GameState.js';
import { TILE_SIZE } from '../src/data/tileTypes.js';
import { PIER_X, LANE_ROW, RAFT_X, BANK_LAND_X } from '../src/data/zones/marish.js';

function makeSprite(key, x = 0, y = 0) {
  return {
    key,
    x,
    y,
    setPosition(nx, ny) {
      this.x = nx;
      this.y = ny;
    },
    setDepth() {
      return this;
    },
    getData() {
      return this.key;
    },
    play() {},
    anims: {
      paused: false,
      pause() {
        this.paused = true;
      },
    },
  };
}

function makeScene() {
  const scene = {
    ferryEvent: null,
    inputLocked: false,
    zone: { spawns: { landing: { x: PIER_X - 4, y: LANE_ROW } } },
    player: {
      ...makeSprite('frodo', (PIER_X - 4) * TILE_SIZE, LANE_ROW * TILE_SIZE),
      body: { enable: true },
    },
    follower: makeSprite('sam'),
    npcs: [],
    banners: [],
    showBanner(t) {
      this.banners.push(t);
    },
    removed: [],
    removeNpc(k) {
      this.removed.push(k);
    },
    spawned: [],
    spawnNpc(def) {
      const npc = makeSprite(def.key, def.x * TILE_SIZE, def.y * TILE_SIZE);
      this.npcs.push(npc);
      this.spawned.push(def.key);
      return npc;
    },
    snapFollower() {},
    images: [],
    sprites: [],
    add: {
      image: (x, y, tex, frame) => {
        const img = {
          x,
          y,
          tex,
          frame,
          setPosition(nx, ny) {
            img.x = nx;
            img.y = ny;
          },
          setDepth() {
            return img;
          },
        };
        scene.images.push(img);
        return img;
      },
      graphics: () => {
        const g = {
          ...makeSprite('bundle'),
          alpha: 0,
          setAlpha(a) {
            this.alpha = a;
            return this;
          },
          fillStyle() {
            return this;
          },
          fillEllipse() {
            return this;
          },
          fillRect() {
            return this;
          },
          destroy() {
            this.destroyed = true;
          },
        };
        scene.sprites.push(g);
        return g;
      },
    },
    cameras: {
      main: {
        flashes: [],
        flash(...a) {
          this.flashes.push(a);
        },
        fadedOut: false,
        fadeOut() {
          this.fadedOut = true;
        },
        fadeIn() {},
        once(evt, cb) {
          cb();
        },
      },
    },
  };
  return scene;
}

beforeEach(() => {
  gameState.flags = {};
  gameState.objective = '';
});

describe('the waggon ride hand-off', () => {
  it('waits at the farm until the ride has actually happened', () => {
    const scene = makeScene();
    ferryEventUpdate(scene, 16);
    expect(scene.ferryEvent.phase).toBe('idle');
    expect(scene.inputLocked).toBe(false);

    // Accepting the lift is waggonEvent.js's business, not the crossing's:
    // the raft stays asleep until the waggon has put them down at the landing.
    gameState.flags.maggotRide = true;
    ferryEventUpdate(scene, 16);
    expect(scene.ferryEvent.phase).toBe('idle');
    expect(scene.spawned).toEqual([]);
  });

  it('arms the crossing once the ride is done, without staging it again', () => {
    const scene = makeScene();
    gameState.flags.maggotRide = true;
    gameState.flags.rodeWaggon = true;
    ferryEventUpdate(scene, 16);
    expect(scene.ferryEvent.phase).toBe('armed');
    expect(scene.spawned).toEqual([]);
    expect(scene.removed).toEqual([]);
  });
});

describe('the moored raft', () => {
  it('waits beside the pier from zone creation, and in the shallows after', () => {
    const scene = makeScene();
    ferryZoneCreate(scene);
    expect(scene.images.length).toBe(4); // 2×2 raft, present before Merry
    expect(scene.images[0].x).toBe(RAFT_X * TILE_SIZE + 8);

    const after = makeScene();
    gameState.flags.crossedFerry = true;
    ferryZoneCreate(after);
    expect(after.images[0].x).toBe((RAFT_X + 3) * TILE_SIZE + 8); // eastern shallows
  });
});

describe('the ferry crossing', () => {
  function boardedScene() {
    const scene = makeScene();
    gameState.flags.maggotRide = true;
    gameState.flags.rodeWaggon = true;
    gameState.flags.merryMet = true;
    ferryZoneCreate(scene);
    ferryEventUpdate(scene, 16); // idle → armed
    scene.npcs.push(makeSprite('merry', (PIER_X - 2) * TILE_SIZE, (LANE_ROW - 1) * TILE_SIZE));
    scene.player.x = PIER_X * TILE_SIZE + 8; // step onto the pier
    return scene;
  }

  it('does not board before Merry readies the raft', () => {
    const scene = boardedScene();
    gameState.flags.merryMet = false;
    ferryEventUpdate(scene, 16);
    expect(scene.ferryEvent.phase).toBe('armed');
  });

  it('boards from the pier: locks input, disables the body, mans the raft', () => {
    const scene = boardedScene();
    scene.followers = [scene.follower, makeSprite('pippin')];
    ferryEventUpdate(scene, 16);
    expect(scene.ferryEvent.phase).toBe('crossing');
    expect(scene.inputLocked).toBe(true);
    expect(scene.player.body.enable).toBe(false);
    expect(scene.ferryEvent.crew.map(({ sprite }) => sprite.getData())).toEqual([
      'frodo',
      'sam',
      'pippin',
      'merry',
    ]);
  });

  it('keeps the raft over water for the whole crossing', () => {
    const scene = boardedScene();
    ferryEventUpdate(scene, 16); // board
    ferryEventUpdate(scene, 60_000); // run the tween to its end
    // Raft columns 38-39 at journey's end — the bank starts at 40
    const rightmost = Math.max(...scene.images.map((i) => i.x));
    expect(rightmost).toBeLessThan(BANK_LAND_X * TILE_SIZE);
  });

  it('shows a dark bundle searching the stage behind, and no galloping Rider', () => {
    const scene = boardedScene();
    ferryEventUpdate(scene, 16); // board
    ferryEventUpdate(scene, 3300); // p = 0.55
    expect(scene.sprites).toHaveLength(1);
    const bundle = scene.sprites[0];
    expect(bundle.alpha).toBe(1);
    expect(scene.banners.join(' ')).toMatch(/dark bundle/);
    // It creeps: it never leaves the bank, and never moves at a run.
    let last = bundle.x;
    for (let n = 0; n < 60; n++) {
      ferryEventUpdate(scene, 40);
      expect(bundle.x).toBeLessThan(PIER_X * TILE_SIZE);
      expect(Math.abs(bundle.x - last)).toBeLessThan(6);
      last = bundle.x;
    }
    expect(scene.cameras.main.flashes).toHaveLength(0);
    ferryEventUpdate(scene, 2500);
    expect(bundle.destroyed).toBe(true);
  });

  it('lands on the Buckland shore and points toward Crickhollow', () => {
    const scene = boardedScene();
    ferryEventUpdate(scene, 16);
    ferryEventUpdate(scene, 2600);
    ferryEventUpdate(scene, 1500);
    ferryEventUpdate(scene, 2500); // past CROSS_MS → landed

    expect(gameState.flags.crossedFerry).toBe(true);
    expect(gameState.objective).toMatch(/Crickhollow/);
    expect(scene.player.body.enable).toBe(true);
    expect(scene.player.x).toBe(BANK_LAND_X * TILE_SIZE + 8);
    expect(scene.inputLocked).toBe(false);

    ferryEventUpdate(scene, 16); // machine is now inert
    expect(scene.ferryEvent.phase).toBe('done');
  });
});

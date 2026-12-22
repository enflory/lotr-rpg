// The fox of the Woody End: it passes the sleeping hobbits and wonders. One-time
// trigger at the northern resting place in the fir hollow. The company lies down
// under the fir and the dark comes over; the fox trots into the meadow, stops
// while the player reads its thought, and only trots off once the dialogue is
// dismissed. Then it is morning, and nobody knows a thing about it.
import { TILE_SIZE } from '../data/tileTypes.js';
import { hasFlag } from '../state/GameState.js';
import { FOX_REST, FOX_ROUTE } from '../data/zones/woodyend.js';

const lie = (scene, down) =>
  [scene.player, ...(scene.followers ?? [])].forEach((p, n) =>
    p.setAngle(down ? (n % 2 ? -90 : 90) : 0),
  );
const dusk = (scene, alpha, duration) =>
  scene.tweens.add({ targets: scene.foxEvent.dark, alpha, duration });

function sendFox(scene) {
  const ev = scene.foxEvent;
  const y = FOX_ROUTE.y * TILE_SIZE;
  ev.phase = 'entering';
  const fox = (ev.fox = scene.add.sprite(FOX_ROUTE.x0 * TILE_SIZE + 8, y, 'fox', 7)); // right-facing
  fox.setDepth(y);
  fox.anims.play('fox-walk-right');
  scene.tweens.add({
    targets: fox,
    x: FOX_ROUTE.stopX * TILE_SIZE + 8,
    duration: (((FOX_ROUTE.stopX - FOX_ROUTE.x0) * TILE_SIZE) / 56) * 1000,
    onComplete: () => {
      fox.anims.play('fox-idle-right');
      ev.phase = 'arrived';
    },
  });
}

export function foxEventUpdate(scene) {
  const ev = scene.foxEvent;
  if (ev) {
    if (ev.phase === 'settling' && !scene.dialogActive) {
      lie(scene, true);
      dusk(scene, 0.42, 1100);
      sendFox(scene);
    }
    // onUpdate is skipped while a dialogue is open, so `!dialogActive`
    // here means the player has spaced through every line.
    if (ev.phase === 'arrived' && !scene.dialogActive) {
      ev.phase = 'talking';
      scene.startDialogue('fox_thought');
    } else if (ev.phase === 'talking' && !scene.dialogActive) {
      ev.phase = 'leaving';
      ev.fox.anims.play('fox-walk-right');
      scene.tweens.add({
        targets: ev.fox,
        x: FOX_ROUTE.x1 * TILE_SIZE + 8,
        duration: (((FOX_ROUTE.x1 - FOX_ROUTE.stopX) * TILE_SIZE) / 56) * 1000,
        onComplete: () => {
          ev.fox.destroy();
          ev.phase = 'done';
          dusk(scene, 0, 900);
          lie(scene, false);
          scene.inputLocked = false;
        },
      });
    }
    return;
  }

  if (hasFlag('foxSeen') || scene.inputLocked || scene.dialogActive || scene.storyBeat) return;
  const tx = Math.floor(scene.player.x / TILE_SIZE);
  const ty = Math.floor((scene.player.y + 8) / TILE_SIZE);
  if (Math.abs(tx - FOX_REST.x) > 1 || ty !== FOX_REST.y) return;

  const y = FOX_ROUTE.y * TILE_SIZE;
  // A returning party may approach from the south. Wait until every visible
  // companion is clear of the entire crossing, not just the fox's stop.
  const party = [scene.player, ...(scene.followers ?? [])];
  if (
    party.some(
      (hobbit) =>
        hobbit.visible !== false &&
        Math.abs(hobbit.y - y) < 24 &&
        hobbit.x > FOX_ROUTE.x0 * TILE_SIZE - 8 &&
        hobbit.x < FOX_ROUTE.x1 * TILE_SIZE + 24,
    )
  )
    return;

  // `foxSeen` is set by his thought (dialogues.js), so that a reload before it
  // has been read finds the hollow waiting and plays the night again.
  scene.inputLocked = true;
  const dark = scene.add
    .rectangle(480, 360, 320, 240, 0x0c1428)
    .setScrollFactor(0)
    .setDepth(850)
    .setAlpha(0);
  scene.foxEvent = { fox: null, dark, phase: 'settling' };
  scene.hintIcon?.setVisible(false);
  scene.startDialogue('fox_sleep');
}

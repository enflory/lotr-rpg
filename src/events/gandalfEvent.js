// Gandalf goes. He leaves Hobbiton for news from the south, promising to be
// back for Frodo's farewell party, and Frodo does not see him again before
// setting out: the whole of "Three is Company" is Frodo waiting for a wizard who
// never comes back. So once he has given his last counsel by the fire he walks
// out of the round door, and the Bag End doorstep is empty from then on. (An
// older save heard that counsel on the doorstep; from there he walks down off
// the Hill and away east.)
//
// The player watches him go, then has control back as soon as he is clear of
// the view: a long wait at the top of the Hill for a wizard's whole journey
// would be a worse scene than a short one. No banner — the objective banner
// from the conversation is still up, and a wizard walking away says the rest.

import { hasFlag, setFlag } from '../state/GameState.js';
import { walk } from './storyMotion.js';

// Down the lane from the door, then east on the Bywater Road — far enough
// past the bottom of the Hill that he is off camera when control returns.
const AWAY = { x: 26, y: 19 };
// From the parlour at Bag End he need only reach the round door.
const OUT = { x: 14, y: 18 };

export function gandalfEventUpdate(scene) {
  if (!hasFlag('gandalfLeft') || hasFlag('gandalfGone') || scene.gandalfLeaving) return;
  const wizard = scene.npcs.find((n) => n.getData('key') === 'gandalf');
  if (!wizard) {
    // Nothing to walk — a save restored between the farewell and the walk.
    setFlag('gandalfGone');
    return;
  }
  scene.gandalfLeaving = true;
  scene.inputLocked = true;
  // A static body would stay behind on the doorstep; the walk owns him now.
  if (wizard.body) wizard.body.enable = false;
  const to = scene.zoneKey === 'bagend' ? OUT : AWAY;
  walk(scene, wizard, to.x, to.y, 54).then(() => {
    scene.removeNpc('gandalf');
    setFlag('gandalfGone');
    scene.gandalfLeaving = false;
    scene.inputLocked = false;
    scene.checkpoint?.();
  });
}

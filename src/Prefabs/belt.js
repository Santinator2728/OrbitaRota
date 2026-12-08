import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider } from '../Scripts/Physics.js';

// G-belt Prefab (trigger). autoRun: true = runner, false = arena
export async function createBelt(physics, x, y, autoRun = true) {
  const belt = await createSprite('assets/Sprites/Objects/gravity_belt.png');
  belt.name = 'GravityBelt';
  belt.userData.tag = 'belt';
  belt.userData.autoRun = autoRun;
  belt.position.set(x, y, 1.5);
  belt.updateMatrixWorld();

  const collider = addBoxCollider(physics, belt, 0.8, 0.8);
  collider.setSensor(true); // Is Trigger

  return belt;
}

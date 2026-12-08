import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider } from '../Scripts/Physics.js';

// Boss power node (trigger). Touching it hurts the boss.
// onCeiling: true = ceiling, false = floor
export async function createWeakPoint(physics, x, y, onCeiling) {
  const node = await createSprite('assets/Sprites/Objects/boss_weak_point.png');
  node.name = 'PowerNode';
  node.userData.tag = 'weakpoint';
  if (onCeiling) {
    node.rotation.z = Math.PI; // upside down on the ceiling
    node.position.set(x, y - 0.25, 1.5);
  } else {
    node.position.set(x, y + 0.25, 1.5);
  }
  node.updateMatrixWorld();

  const collider = addBoxCollider(physics, node, 0.8, 0.8);
  collider.setSensor(true); // Is Trigger
  return node;
}

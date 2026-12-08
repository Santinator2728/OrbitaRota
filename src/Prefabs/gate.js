import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider } from '../Scripts/Physics.js';

// Gravity gate: turns off the G-belt (end of the runner)
export async function createGate(physics, x, y) {
  const gate = await createSprite('assets/Sprites/Objects/gravity_gate.png');
  gate.name = 'GravityGate';
  gate.userData.tag = 'gate';
  gate.position.set(x, y + 1, 1.5);
  gate.updateMatrixWorld();

  // tall trigger: works on the floor and on the ceiling
  const collider = addBoxCollider(physics, gate, 0.5, 4);
  collider.setSensor(true); // Is Trigger

  return gate;
}

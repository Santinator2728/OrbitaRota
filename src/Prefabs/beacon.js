import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider } from '../Scripts/Physics.js';

// Checkpoint beacon: Nova respawns here after losing a tank
export async function createBeacon(physics, x, y) {
  const beacon = await createSprite('assets/Sprites/Objects/checkpoint_beacon.png');
  beacon.name = 'Beacon';
  beacon.userData.tag = 'checkpoint';
  beacon.position.set(x, y, 1.5);
  beacon.updateMatrixWorld();

  const collider = addBoxCollider(physics, beacon);
  collider.setSensor(true); // Is Trigger

  return beacon;
}

import * as THREE from 'three';
import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider } from '../Scripts/Physics.js';

// Exit door: hidden until the boss dies, then loads the next scene
export async function createExitDoor(
  physics, x, y, nextScene,
  image = 'assets/Sprites/Objects/gravity_gate.png', tint = 0xffb070,
) {
  const door = await createSprite(image);
  door.name = 'ExitDoor';
  door.userData.tag = 'exit';
  door.userData.nextScene = nextScene;
  if (tint !== null) door.material.color = new THREE.Color(tint);
  door.position.set(x, y + 1, 1.5);
  door.updateMatrixWorld();

  const collider = addBoxCollider(physics, door, 0.5, 4);
  collider.setSensor(true); // Is Trigger

  door.visible = false;
  collider.setEnabled(false);
  return door;
}

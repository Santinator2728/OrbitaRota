import * as THREE from 'three';
import { addBoxCollider } from '../Scripts/Physics.js';

// Invisible wall that closes the boss arena (off until the fight starts)
export function createArenaLock(physics, x, y, height = 9) {
  const lock = new THREE.Mesh(new THREE.PlaneGeometry(0.6, height));
  lock.name = 'ArenaLock';
  lock.userData.tag = 'platform'; // solid
  lock.visible = false;
  lock.position.set(x, y - 0.5 + height / 2, 0);
  lock.updateMatrixWorld();

  const collider = addBoxCollider(physics, lock);
  collider.setEnabled(false); // the boss turns it on
  return lock;
}

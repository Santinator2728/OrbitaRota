import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider, addKinematicRigidbody } from '../Scripts/Physics.js';
import { Bullet } from '../Scripts/Bullet.js';

// Boss bullet Prefab. angle in radians (0 = right, PI = left)
export async function createBullet(physics, x, y, angle = Math.PI) {
  const bullet = await createSprite('assets/Sprites/Objects/plasma_bullet.png');
  bullet.name = 'Bullet';
  bullet.userData.tag = 'hazard'; // costs a tank
  bullet.position.set(x, y, 1.6);
  bullet.updateMatrixWorld();

  const body = addKinematicRigidbody(physics, bullet);
  const collider = addBoxCollider(physics, bullet, 0.6, 0.4);
  collider.setSensor(true); // Is Trigger
  // rotate the body so the image points where it flies
  body.setRotation(angle - Math.PI, true);

  new Bullet(bullet);
  return bullet;
}

import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider } from '../Scripts/Physics.js';
import { Animator } from '../Scripts/Animator.js';
import { Centinela } from '../Scripts/Centinela.js';
import { centinelaController } from '../Animation/centinelaController.js';

// Centinela Prefab: image + collider + script + animator
export async function createCentinela(physics, scene, x, y) {
  const boss = await createSprite('assets/Sprites/Bosses/Centinela/Idle (1).png');
  boss.name = 'Centinela';
  boss.userData.tag = 'boss'; // touching it costs a tank
  boss.scale.set(1.4, 1.4, 1); // bigger than Nova
  // move it up so the feet touch the floor
  boss.position.set(x, y - 0.5 + (42 / 32) * 1.4, 1.5);
  boss.updateMatrixWorld();

  addBoxCollider(physics, boss, 0.33, 0.7); // only the robot

  new Centinela(boss, scene);
  new Animator(boss, centinelaController);
  return boss;
}

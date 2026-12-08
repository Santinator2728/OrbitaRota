import { createSprite } from '../Materials/sprite.js';
import { addBoxCollider, addKinematicRigidbody } from '../Scripts/Physics.js';
import { Animator } from '../Scripts/Animator.js';
import { Atlas } from '../Scripts/Atlas.js';
import { atlasController } from '../Animation/atlasController.js';

// ATLAS Prefab: image + kinematic body + collider + script + animator
export async function createAtlas(physics, scene, x, y) {
  const boss = await createSprite('assets/Sprites/Bosses/Atlas/Idle (1).png');
  boss.name = 'Atlas';
  boss.userData.tag = 'boss'; // touching it costs a tank
  boss.scale.set(1.2, 1.2, 1);
  boss.position.set(x, y, 1.5);
  boss.updateMatrixWorld();

  addKinematicRigidbody(physics, boss); // kinematic: moved by its script
  addBoxCollider(physics, boss, 0.55, 0.55); // only the core

  new Atlas(boss, scene);
  new Animator(boss, atlasController);
  return boss;
}

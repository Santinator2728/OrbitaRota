import * as THREE from 'three';
import { createSprite } from '../Materials/sprite.js';
import { Enemy } from '../Scripts/Enemy.js';
import { Animator } from '../Scripts/Animator.js';
import { droneController } from '../Animation/droneController.js';
import { addBoxCollider, addKinematicRigidbody } from '../Scripts/Physics.js';

// red glow behind the drones (canvas texture), if not they can't be seen
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 70, 60, 0.9)');
  gradient.addColorStop(0.5, 'rgba(255, 40, 40, 0.35)');
  gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}
const glowMaterial = new THREE.MeshBasicMaterial({
  map: createGlowTexture(),
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

// Drone Prefab: image + glow + body + collider + script + animator
export async function createEnemy(physics, x, y) {
  const enemy = await createSprite('assets/Sprites/Enemies/Drone/Fly (1).png');
  enemy.name = 'Drone';
  enemy.userData.tag = 'enemy';
  enemy.scale.set(1.25, 1.25, 1); // a bit bigger
  enemy.position.set(x, y, 1.5); // in front of the background and the platforms
  enemy.updateMatrixWorld();

  addKinematicRigidbody(physics, enemy);
  addBoxCollider(physics, enemy, 0.7, 0.6); // only the body

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial);
  glow.name = 'DroneGlow';
  glow.position.z = -0.1;
  enemy.add(glow);

  new Enemy(enemy);
  new Animator(enemy, droneController);

  return enemy;
}

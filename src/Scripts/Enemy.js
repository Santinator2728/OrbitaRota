import * as THREE from 'three';

// Drone: patrols between two checkpoints. Nova kills it by landing on it.
export class Enemy {
  checkpoint1 = null;
  checkpoint2 = null;
  speed = 1;
  isMovingLeft = true;

  constructor(object) {
    this.object = object;
    this.object.userData.script = this;
  }

  start() {
    if (this.#positionX(this.checkpoint1) > this.#positionX(this.checkpoint2)) {
      const aux = this.checkpoint2;
      this.checkpoint2 = this.checkpoint1;
      this.checkpoint1 = aux;
    }
  }

  fixedUpdate(dt) {
    const body = this.object.userData.rigidBody;
    if (!body) return; // already destroyed

    // use the body position, not the image (interpolation)
    const position = body.translation();
    if (this.isMovingLeft) {
      if (position.x < this.#positionX(this.checkpoint1)) {
        this.isMovingLeft = !this.isMovingLeft;
      }
    } else {
      if (position.x > this.#positionX(this.checkpoint2)) {
        this.isMovingLeft = !this.isMovingLeft;
      }
    }

    const direction = this.isMovingLeft ? -1 : 1;

    // mirror the image when moving right
    this.object.scale.x = Math.abs(this.object.scale.x) * (this.isMovingLeft ? 1 : -1);

    body.setNextKinematicTranslation({ x: position.x + direction * this.speed * dt, y: position.y });
  }

  // X position of a checkpoint in the world (and not relative to the platform it belongs to)
  #positionX(checkpoint) {
    return checkpoint.getWorldPosition(new THREE.Vector3()).x;
  }
}

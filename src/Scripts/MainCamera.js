import * as THREE from 'three';

// Camera that follows Nova. In the runner it moves alone, in the arena it stays fixed.
export class MainCamera {
  #player;
  #offset;
  #targetY;
  #wasRunner = false; // was the runner on last frame?
  // limits of the level
  minX = -Infinity;
  maxX = Infinity;
  minY = -Infinity;
  maxY = Infinity;
  // higher = faster
  smoothness = 6;
  // Nova can move this much up/down without moving the camera
  deadZoneY = 1.5;
  // fixed x for the arena (null = follow Nova)
  lockX = null;
  // parallax background
  background = null;
  parallax = 0.8; // 0 = moves with the level, 1 = fixed

  constructor(object, scene) {
    this.object = object;
    this.scene = scene;
  }

  start() {
    this.#player = this.scene.getObjectByName('Player');
    this.#offset = new THREE.Vector3(0, 1, 10);
    this.#targetY = this.#player.position.y + this.#offset.y;

    // first frame: start on Nova
    const target = this.#getTarget();
    this.object.position.set(target.x, target.y, this.#offset.z);
  }

  lateUpdate(dt) {
    const target = this.#getTarget();

    // smooth movement
    const t = 1 - Math.exp(-this.smoothness * dt);
    this.object.position.y += (target.y - this.object.position.y) * t;

    const playerScript = this.#player.userData.script;
    if (playerScript.runnerActive) {
      // runner starts: keep the camera where it is
      // (only jump to Nova if she is too close to the edge)
      if (!this.#wasRunner) {
        const leftEdge = this.object.position.x + this.object.left;
        if (this.#player.position.x < leftEdge + 3) this.object.position.x = target.x;
      }

      // runner: the camera moves forward alone
      const x = this.object.position.x + playerScript.runnerSpeed * dt;
      this.object.position.x = Math.min(x, this.maxX - this.object.right);
    } else {
      this.object.position.x += (target.x - this.object.position.x) * t;
    }
    this.#wasRunner = playerScript.runnerActive;

    if (this.background) {
      this.background.position.x = this.object.position.x * this.parallax;
      this.background.position.y = this.object.position.y;
    }
  }

  // target: Nova, with the dead zone and the limits
  #getTarget() {
    const playerY = this.#player.position.y + this.#offset.y;
    if (playerY > this.#targetY + this.deadZoneY) this.#targetY = playerY - this.deadZoneY;
    if (playerY < this.#targetY - this.deadZoneY) this.#targetY = playerY + this.deadZoneY;

    const halfWidth = this.object.right;
    const halfHeight = this.object.top;
    return {
      x: THREE.MathUtils.clamp(this.lockX ?? this.#player.position.x + this.#offset.x, this.minX + halfWidth, this.maxX - halfWidth),
      y: THREE.MathUtils.clamp(this.#targetY, this.minY + halfHeight, this.maxY - halfHeight),
    };
  }
}

import { Boss } from './Boss.js';

// Final boss: ATLAS. Every few seconds it trembles and flies to where Nova was.
// It shoots from its eye while it waits. It never touches the floor or the ceiling.
export class Atlas extends Boss {
  shootInterval = 1.4; // seconds between shots
  bulletSpeed = 6;
  shootSound = 'shootAtlas';
  fireDelay = 0.5; // charge time before shooting
  droneInterval = 8;
  maxDrones = 2;
  highY = 3.9; // max height
  lowY = -0.6; // min height
  stayTime = 3; // seconds between moves
  warningTime = 0.8; // trembles before moving (warning)
  moveSpeed = 2.5; // move speed
  floatHeight = 0.25; // floating effect
  #time = 0;
  #moveTimer = 0;
  #x = 0;
  #y = 0;
  #targetX = 0; // target
  #targetY = 0;

  start() {
    super.start();
    this.#x = this.#targetX = this.object.position.x;
    this.#y = this.#targetY = this.object.position.y;
  }

  update(dt) {
    super.update(dt);
    if (this.lives === 0) {
      this.onHurtEnd(); // no red flash when it is dead
      return;
    }
    if (!this.active) return; // waits until the fight starts

    // choose Nova's position as the new target
    this.#moveTimer += dt;
    if (this.#moveTimer >= this.stayTime) {
      this.#moveTimer = 0;
      const margin = 3;
      this.#targetX = Math.min(Math.max(this.player.position.x, this.arena.minX + margin), this.arena.maxX - margin);
      this.#targetY = Math.min(Math.max(this.player.position.y, this.lowY), this.highY);
    }

    // smooth movement + floating
    const t = 1 - Math.exp(-this.moveSpeed * dt);
    this.#x += (this.#targetX - this.#x) * t;
    this.#y += (this.#targetY - this.#y) * t;
    this.#time += dt;
    const y = this.#y + Math.sin(this.#time * 2) * this.floatHeight;
    // tremble before moving
    const warning = this.#moveTimer > this.stayTime - this.warningTime;
    const x = this.#x + (warning ? Math.sin(this.#time * 60) * 0.2 : 0);
    this.object.userData.rigidBody.setNextKinematicTranslation({ x, y });
  }

  // shoots at Nova
  fire() {
    const x = this.object.position.x;
    const y = this.object.position.y;
    this.shootBullet(x, y, this.angleToPlayer(x, y));
  }

  // red flash when hurt (no hurt animation)
  onHurt() {
    this.object.material.color.set(0xff5050);
  }

  onHurtEnd() {
    this.object.material.color.set(0xffffff);
  }
}

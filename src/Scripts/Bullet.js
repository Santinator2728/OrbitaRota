import { destroyObject } from './Physics.js';
import { Player } from './Player.js';

// Boss bullet: flies in a straight line. Tag 'hazard' = Nova loses a tank.
export class Bullet {
  velocity = { x: -7, y: 0 }; // units per second
  // the arena: outside it the bullet is destroyed
  minX = -Infinity;
  maxX = Infinity;
  minY = -Infinity;
  maxY = Infinity;

  constructor(object) {
    this.object = object;
    this.object.userData.script = this;
  }

  fixedUpdate(dt) {
    const body = this.object.userData.rigidBody;
    if (!body) return;

    const p = body.translation();
    if (p.x < this.minX || p.x > this.maxX || p.y < this.minY || p.y > this.maxY) {
      destroyObject(this.object);
      return;
    }
    body.setNextKinematicTranslation({ x: p.x + this.velocity.x * dt, y: p.y + this.velocity.y * dt });
  }

  onTriggerEnter(other) {
    // hit Nova
    if (other.userData.script instanceof Player) destroyObject(this.object);
  }
}

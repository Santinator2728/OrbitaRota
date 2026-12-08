import { Boss } from './Boss.js';

// Boss of level 1: the Centinela. It looks at Nova and shoots from its arm.
export class Centinela extends Boss {
  cannonOffset = { x: -1.95, y: -0.1 }; // tip of the cannon

  update(dt) {
    super.update(dt);

    // look at Nova (the image looks left)
    if (this.active && this.lives > 0) {
      const facing = this.player.position.x < this.object.position.x ? 1 : -1;
      this.object.scale.x = Math.abs(this.object.scale.x) * facing;
    }
  }

  // one bullet from the cannon to Nova
  fire() {
    // cannon side
    const side = Math.sign(this.object.scale.x);
    const x = this.object.position.x + this.cannonOffset.x * side;
    const y = this.object.position.y + this.cannonOffset.y;
    this.shootBullet(x, y, this.angleToPlayer(x, y));
  }
}

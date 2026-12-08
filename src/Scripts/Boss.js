import { createBullet } from '../Prefabs/bullet.js';
import { createEnemy } from '../Prefabs/enemy.js';
import { createCheckpoint } from '../Prefabs/checkpoint.js';
import { destroyObject } from './Physics.js';
import { Sound } from './Sound.js';

// Base class of the bosses (Centinela and ATLAS). Each one has its own fire().
// Fight: Nova enters -> arena closes -> she breaks the nodes -> boss dies -> exit opens
export class Boss {
  nodes = []; // power nodes (in order)
  activationX = Infinity; // fight starts at this x
  shootInterval = 1.8; // seconds between shots
  fireDelay = 0.4; // delay of the bullet after the animation
  bulletSpeed = 7;
  shootSound = 'shootCentinela'; // shot sound
  droneInterval = 8; // seconds between drones
  maxDrones = 2; // max drones
  arena = { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity };
  scripts = null; // game loop scripts (to add bullets/drones)
  world = null; // where bullets and drones are added
  physics = null;
  healthBar = null; // HUD boss bar
  healthFill = null; // HUD bar fill
  exitDoor = null; // exit door
  arenaLock = null; // invisible wall of the arena
  mainCamera = null; // camera script
  arenaCenterX = 0; // camera x in the fight
  arenaRespawn = null; // respawn point in the arena
  lives = 0; // lives = number of nodes
  player = null;
  animator = null;
  active = false;
  #shootTimer = 0;
  #droneTimer = 0;
  #drones = [];
  #hurtTime = 0;
  #fireIn = -1; // -1 = no shot
  #openDoorIn = -1; // -1 = not yet

  constructor(object, scene) {
    this.object = object;
    this.scene = scene;
    this.object.userData.script = this;
  }

  start() {
    this.player = this.scene.getObjectByName('Player');
    this.animator = this.object.userData.animator;
    this.lives = this.nodes.length;
    this.nodes.forEach((node) => this.#showNode(node, false)); // hidden until the fight
    this.#droneTimer = this.droneInterval - 6; // first drone after 6 s
  }

  update(dt) {
    // dead: wait for the animation, then open the exit
    if (this.lives === 0) {
      if (this.#openDoorIn > 0) {
        this.#openDoorIn -= dt;
        if (this.#openDoorIn <= 0) {
          this.healthBar.hidden = true;
          this.exitDoor.visible = true;
          this.exitDoor.userData.collider.setEnabled(true);
          Sound.play('exitOpen');
        }
      }
      return;
    }

    // hurt effect: 0.5 s
    if (this.#hurtTime > 0) {
      this.#hurtTime -= dt;
      if (this.#hurtTime <= 0) this.onHurtEnd();
    }

    // waits for Nova
    if (!this.active) {
      if (this.player.position.x > this.activationX) this.#startFight();
      return;
    }

    // shoot: animation first, bullet later
    this.#shootTimer += dt;
    if (this.#shootTimer >= this.shootInterval) {
      this.#shootTimer = 0;
      this.animator.setFloat('shooting', 1);
      this.#fireIn = this.fireDelay;
    } else if (this.#shootTimer > 0.75) {
      this.animator.setFloat('shooting', 0);
    }
    if (this.#fireIn > 0) {
      this.#fireIn -= dt;
      if (this.#fireIn <= 0) this.fire();
    }

    // a new drone sometimes
    this.#droneTimer += dt;
    if (this.#droneTimer >= this.droneInterval) {
      this.#droneTimer = 0;
      this.#drones = this.#drones.filter((drone) => drone.userData.rigidBody);
      if (this.#drones.length < this.maxDrones) this.#callDrone();
    }
  }

  #startFight() {
    this.active = true;
    this.healthBar.hidden = false;
    // close the arena
    this.arenaLock.userData.collider.setEnabled(true);
    Sound.play('arenaClose');
    Sound.playMusic('boss'); // boss music
    // camera fixed on the arena
    this.mainCamera.lockX = this.arenaCenterX;
    // respawn inside the arena
    this.player.userData.script.setCheckpoint(this.arenaRespawn);
    // first node
    this.#showNode(this.nodes[0], true);
  }

  // each boss has its own fire()
  fire() {}

  // creates a bullet with an angle
  async shootBullet(x, y, angle) {
    Sound.play(this.shootSound, 0.5);
    const bullet = await createBullet(this.physics, x, y, angle);
    const script = bullet.userData.script;
    script.velocity = { x: Math.cos(angle) * this.bulletSpeed, y: Math.sin(angle) * this.bulletSpeed };
    Object.assign(script, this.arena); // destroyed when it leaves the arena
    this.world.add(bullet);
    this.scripts.push(script);
  }

  // angle to Nova
  angleToPlayer(x, y) {
    return Math.atan2(this.player.position.y - y, this.player.position.x - x);
  }

  // new drone in the middle of the arena
  async #callDrone() {
    const x = this.arena.minX + 5 + Math.random() * (this.arena.maxX - this.arena.minX - 14);
    const y = 0.5 + Math.random() * 2.5;
    const drone = await createEnemy(this.physics, x, y);
    drone.userData.script.checkpoint1 = createCheckpoint('DronePoint1', x - 3, y);
    drone.userData.script.checkpoint2 = createCheckpoint('DronePoint2', x + 3, y);
    drone.userData.script.start(); // new script: call start()
    this.world.add(drone);
    this.scripts.push(drone.userData.script, drone.userData.animator);
    this.#drones.push(drone);
  }

  // show/hide a node (and its collider)
  #showNode(node, visible) {
    node.visible = visible;
    node.userData.collider.setEnabled(visible);
  }

  // hurt effect (by default the hurt animation)
  onHurt() {
    this.animator.setFloat('hurt', 1);
  }

  onHurtEnd() {
    this.animator.setFloat('hurt', 0);
  }

  // called by Player when a node is broken
  takeDamage() {
    if (this.lives === 0) return;
    this.lives -= 1;
    this.healthFill.style.width = (this.lives / this.nodes.length) * 100 + '%';
    this.onHurt();
    this.#hurtTime = 0.5;
    Sound.play('bossHurt');

    if (this.lives > 0) {
      // show the next node
      this.#showNode(this.nodes[this.nodes.length - this.lives], true);
    } else {
      this.animator.setFloat('isDead', 1);
      Sound.play('bossDeath');
      this.object.userData.collider.setEnabled(false); // the wreck doesn't block
      this.#openDoorIn = 1.5; // open the exit after the animation
      // the drones die too
      for (const drone of this.#drones) {
        if (drone.userData.rigidBody) destroyObject(drone);
      }
    }
  }
}

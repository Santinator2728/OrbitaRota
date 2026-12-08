import { Input } from './Input.js';
import { SceneManager } from './SceneManager.js';
import { Time } from './Time.js';
import { destroyObject, raycast } from './Physics.js';
import { Sound } from './Sound.js';

// Nova: movement, jumps, G-belt, lives and respawn
export class Player {
  #playerRb;
  #horizontal = 0;
  #grounded;
  #canDoubleJump;
  #jumpPressed = false;
  #lifeImages;
  #startPosition;
  #lastGround; // last floor position (to respawn)
  #checkpoint;
  #myAnimation;
  #deadTime = 0;
  #invulnerableTime = 0; // time without damage
  #gravityScale = 1; // 1 = normal, -1 = inverted
  #beltPickup = null; // belt that was picked up
  #flipTime = -1; // -1 = not flipping
  #flipStartScaleY = 1; // scale.y at the start of the flip
  #flipFacing = 1; // direction at the start of the flip
  #autoRun = true; // true = runner, false = arena
  movementSpeed = 3.5;
  jumpPower = 36;
  lives = 3;
  invulnerableDuration = 2; // seconds blinking after respawn
  // G-belt
  beltActive = false;
  flipDuration = 0.3; // flip time (s)
  runnerSpeed = 4.5;
  camera = null; // to know if Nova falls behind the camera
  #alarmOn = false;

  // runner = belt on + auto run
  get runnerActive() {
    return this.beltActive && this.#autoRun;
  }

  constructor(object) {
    this.object = object;
    this.object.userData.script = this;
  }

  start() {
    this.#playerRb = this.object.userData.rigidBody;
    this.#grounded = true;
    this.#canDoubleJump = false;
    this.#lifeImages = document.querySelectorAll('.life');

    const position = this.#playerRb.translation();
    this.#startPosition = { x: position.x, y: position.y };

    this.#myAnimation = this.object.userData.animator;
  }

  update(dt) {
    // runner alarm (red light + sound)
    if (this.runnerActive !== this.#alarmOn) {
      this.#alarmOn = this.runnerActive;
      document.querySelector('#alarm').hidden = !this.#alarmOn;
      if (this.#alarmOn) Sound.playLoop('alarm', 0.9);
      else Sound.stopLoop();
    }

    if (Time.timeScale === 0) return; // paused: ignore the keyboard

    // blink while invulnerable
    if (this.#invulnerableTime > 0) {
      this.#invulnerableTime -= dt;
      const blinkOn = Math.floor(this.#invulnerableTime * 10) % 2 === 0;
      this.object.material.opacity = this.#invulnerableTime > 0 && blinkOn ? 0.3 : 1;
    }
    if (this.#flipTime >= 0) this.#flipTime += dt;

    // dead: counts the time of the "dead" animation and only then respawns
    if (this.#myAnimation.parameters.isDead === 1) {
      this.#horizontal = 0;
      this.#deadTime += dt;
      if (this.#deadTime >= 1.5) this.#respawn();
      return;
    }

    // with the belt, jump = flip gravity
    if (this.beltActive) {
      const flip = Input.getButton('Jump');
      if (flip && !this.#jumpPressed && this.#grounded) this.#flipGravity();
      this.#jumpPressed = flip;

      if (this.#autoRun) {
        // runner: moves right by itself
        this.#horizontal = 1;
        this.object.scale.x = Math.abs(this.object.scale.x);
        // fell behind the camera = lose a tank
        const cameraLeft = this.camera.position.x + this.camera.left;
        if (this.object.position.x < cameraLeft + 0.3) this.#loseLife();
      } else {
        // arena: moves with A/D
        this.#horizontal = Input.getAxis('Horizontal');
        if (this.#horizontal !== 0 && this.#flipTime < 0) this.object.scale.x = Math.sign(this.#horizontal);
      }
      return;
    }

    this.#horizontal = Input.getAxis('Horizontal');

    // the image faces the direction the player is moving in
    // (negative scale.x = mirrored image; when stopped, it keeps the last direction)
    if (this.#horizontal < 0) this.object.scale.x = -Math.abs(this.object.scale.x);
    else if (this.#horizontal > 0) this.object.scale.x = Math.abs(this.object.scale.x);

    const jump = Input.getButton('Jump');
    if (jump && !this.#jumpPressed) {
      if (this.#grounded) {
        this.#playerRb.setLinvel({ x: this.#playerRb.linvel().x, y: 0 }, true);
        this.#playerRb.applyImpulse({ x: 0, y: this.jumpPower }, true);
        this.#canDoubleJump = true;
        this.#grounded = false;
        Sound.play('jump');
      } else {
        if (this.#canDoubleJump) {
          this.#canDoubleJump = false;
          this.#playerRb.setLinvel({ x: this.#playerRb.linvel().x, y: 0 }, true);
          this.#playerRb.applyImpulse({ x: 0, y: this.jumpPower / 1.15 }, true);
          Sound.play('doubleJump');
        }
      }
    }
    this.#jumpPressed = jump;
  }

  fixedUpdate() {
    this.#grounded = this.#checkGround();
    // touching the floor resets the double jump
    if (this.#grounded) this.#canDoubleJump = true;
    this.#handleMovement();
  }

  // ground check: 2 short rays from the feet (raycast from Ficha 8)
  // (upside down the rays go up)
  #checkGround() {
    const collider = this.object.userData.collider;
    const center = collider.translation();
    const half = collider.halfExtents();
    const physics = this.object.userData.physics;
    const down = -this.#gravityScale; // -1 = down, 1 = up
    const feetY = center.y + down * (half.y + 0.02);

    for (const offsetX of [-half.x * 0.8, half.x * 0.8]) {
      const hit = raycast(physics, { x: center.x + offsetX, y: feetY }, { x: 0, y: down }, 0.1);
      if (hit?.userData.tag === 'platform') {
        // save position to respawn (only normal floor)
        if (!this.beltActive) this.#lastGround = { x: center.x, y: center.y };
        return true;
      }
    }
    return false;
  }

  // flips the gravity (belt)
  // animate = do the front flip
  #flipGravity(animate = true) {
    this.#gravityScale = -this.#gravityScale;
    this.#playerRb.setGravityScale(this.#gravityScale, true);
    // wake up the body, if not it stays stuck
    this.#playerRb.wakeUp();
    this.#grounded = false;

    if (animate) {
      Sound.play('flip', 0.7);
      this.#flipStartScaleY = this.object.scale.y;
      this.#flipFacing = Math.sign(this.object.scale.x);
      this.#flipTime = 0;
    } else {
      this.#flipTime = -1;
      this.object.rotation.z = 0;
      this.object.scale.y = this.#gravityScale;
    }
  }

  // front flip: half turn + mirror in the middle
  // (after syncPhysics)
  lateUpdate() {
    if (this.#flipTime < 0) return;
    const progress = Math.min(this.#flipTime / this.flipDuration, 1);
    const start = this.#flipStartScaleY;

    const facing = this.#flipFacing;

    this.object.rotation.z = -start * facing * Math.PI * progress;
    this.object.scale.x = progress < 0.5 ? facing : -facing;
    this.object.scale.y = start;

    if (progress === 1) {
      // end of the flip
      this.object.rotation.z = 0;
      this.object.scale.x = facing;
      this.object.scale.y = -start;
      this.#flipTime = -1;
    }
  }

  #setBelt(active) {
    this.beltActive = active;
    // normal gravity again
    if (!active && this.#gravityScale === -1) this.#flipGravity(false);
  }

  // show/hide the belt (and its collider)
  #showBeltPickup(visible) {
    this.#beltPickup.visible = visible;
    this.#beltPickup.userData.collider.setEnabled(visible);
  }

  onCollisionEnter(other) {
    // Challenge 3: landing on top of an enemy kills it (and the player bounces)
    if (other.userData.tag === 'enemy' && this.#isAbove(other)) {
      destroyObject(other);
      Sound.play('stomp');
      this.#playerRb.setLinvel({ x: this.#playerRb.linvel().x, y: 0 }, true);
      this.#playerRb.applyImpulse({ x: 0, y: this.jumpPower / 2 }, true);
      return;
    }
    const tag = other.userData.tag;
    // holes always hurt, the rest not while invulnerable
    const hurts = tag === 'limit' || ((tag === 'enemy' || tag === 'boss') && this.#invulnerableTime <= 0);
    if (hurts && this.lives > 0 && this.#myAnimation.parameters.isDead === 0) {
      this.#loseLife();
    }
  }

  // Challenge 3: is Nova on top of it?
  // (feet above the centre is enough)
  #isAbove(other) {
    const myCollider = this.object.userData.collider;
    const otherCollider = other.userData.collider;
    const myBottom = myCollider.translation().y - myCollider.halfExtents().y;
    return myBottom >= otherCollider.translation().y;
  }

  // new respawn point (used by the boss arena)
  setCheckpoint(position) {
    this.#checkpoint = position;
  }

  onTriggerEnter(other) {
    if (other.userData.tag === 'checkpoint' && this.#checkpoint !== other.position) {
      this.#checkpoint = other.position; // remembers where to restart
      Sound.play('checkpoint'); // only new beacons
    }
    // boss bullet = lose a tank
    if (other.userData.tag === 'hazard' && this.#invulnerableTime <= 0 && this.lives > 0 && this.#myAnimation.parameters.isDead === 0) {
      this.#loseLife();
    }
    // belt starts the runner, gate ends it
    if (other.userData.tag === 'belt' && !this.beltActive && this.#myAnimation.parameters.isDead === 0) {
      this.#beltPickup = other;
      this.#autoRun = other.userData.autoRun;
      this.#showBeltPickup(false); // hide the belt
      Sound.play('belt');
      this.#setBelt(true);
    }
    // boss node
    if (other.userData.tag === 'weakpoint') {
      destroyObject(other);
      Sound.play('nodeBroken');
      other.userData.boss.takeDamage();
    }
    // exit door: next level
    if (other.userData.tag === 'exit') {
      SceneManager.loadScene(other.userData.nextScene);
    }
    if (other.userData.tag === 'gate' && this.beltActive) {
      this.#setBelt(false);
      this.#beltPickup = null; // the belt is used up
      Sound.play('gate');
    }
  }

  #loseLife() {
    if (this.lives <= 0) return; // already dead
    if (this.runnerActive) {
      // lost in the runner: the belt comes back to try again
      if (this.#beltPickup) this.#showBeltPickup(true);
      this.#setBelt(false);
    } else if (this.#gravityScale === -1) {
      // arena: keep the belt, only reset gravity
      this.#flipGravity(false);
    }
    this.lives -= 1;
    Sound.play('hurt');
    this.#lifeImages[this.lives].style.opacity = 0.25; // empty tank

    // instead of respawning straight away, shows the "dead" animation first
    this.#deadTime = 0;
    this.#myAnimation.setFloat('isDead', 1);
  }

  #respawn() {
    this.#myAnimation.setFloat('isDead', 0);
    this.#invulnerableTime = this.invulnerableDuration; // time to get ready

    // no lives left: game over
    if (this.lives === 0) {
      SceneManager.loadScene('gameover');
      return;
    }

    // checkpoint reached: restart there instead of on the last platform
    if (this.#checkpoint) {
      this.#playerRb.setTranslation({ x: this.#checkpoint.x, y: this.#checkpoint.y + 1 }, true);
      this.#playerRb.setLinvel({ x: 0, y: 0 }, true);
      return;
    }

    // no checkpoint: last floor
    this.#playerRb.setTranslation({ x: this.#lastGround.x, y: this.#lastGround.y + 0.5 }, true);
    this.#playerRb.setLinvel({ x: 0, y: 0 }, true);
  }

  #handleMovement() {
    const speed = this.runnerActive ? this.runnerSpeed : this.movementSpeed;
    this.#playerRb.setLinvel({ x: this.#horizontal * speed, y: this.#playerRb.linvel().y }, true);
    this.#myAnimation.setFloat('speed', Math.abs(this.#horizontal));
    this.#myAnimation.setFloat('grounded', this.#grounded ? 1 : 0);
  }
}

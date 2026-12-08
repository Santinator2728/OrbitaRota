import { Sound } from './Sound.js';

// Terminal messages of level 1. When Nova passes the x of a message, its lines are
// written one at a time: write -> wait -> erase -> next line.
// messages: [{ x, text }] ('\n' separates the lines)
export class Tutorial {
  messages = [];
  writeSpeed = 50; // letters per second
  eraseSpeed = 120; // letters per second (erasing)
  readTime = 1; // seconds on screen...
  readTimePerLetter = 0.04; // ...+ a bit more per letter
  #player;
  #next = 0; // next message
  #lines = []; // lines left
  #line = '';
  #letters = 0;
  #state = 'idle'; // 'writing', 'reading', 'erasing' or 'idle'
  #readTimer = 0;

  constructor(element, scene) {
    this.element = element; // #terminal
    this.scene = scene;
  }

  start() {
    this.#player = this.scene.getObjectByName('Player');
  }

  // uses dt, so it stops in pause
  update(dt) {
    // new message
    const message = this.messages[this.#next];
    if (message && this.#player.position.x >= message.x) {
      this.#next += 1;
      this.#lines = message.text.split('\n');
      this.#nextLine();
    }

    if (this.#state === 'writing') {
      this.#letters = Math.min(this.#letters + this.writeSpeed * dt, this.#line.length);
      if (this.#letters === this.#line.length) {
        this.#state = 'reading';
        this.#readTimer = this.readTime + this.#line.length * this.readTimePerLetter;
      }
    } else if (this.#state === 'reading') {
      this.#readTimer -= dt;
      if (this.#readTimer <= 0) this.#state = 'erasing';
    } else if (this.#state === 'erasing') {
      this.#letters = Math.max(this.#letters - this.eraseSpeed * dt, 0);
      if (this.#letters === 0) this.#nextLine();
    }

    this.element.textContent = this.#line.slice(0, Math.floor(this.#letters));
  }

  // next line (or hide if there are no more)
  #nextLine() {
    if (this.#lines.length === 0) {
      this.#state = 'idle';
      this.#line = '';
      this.element.hidden = true;
      return;
    }
    this.#line = this.#lines.shift();
    this.#letters = 0;
    this.#state = 'writing';
    this.element.hidden = false;
    Sound.play('terminal', 0.4);
  }
}

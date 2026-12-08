import { destroyObject } from './Physics.js';
import { Player } from './Player.js';
import { ScoreManager } from './ScoreManager.js';
import { Sound } from './Sound.js';

// Energy cell (the coin of the Fichas): adds points and disappears
export class CoinPickup {
  pointToAdd = 10;

  constructor(object) {
    this.object = object;
    this.object.userData.script = this;
  }

  onTriggerEnter(other) {
    if (!(other.userData.script instanceof Player)) return;

    ScoreManager.addPoints(this.pointToAdd);
    Sound.play('energyCell'); // Plays the sound
    destroyObject(this.object); // Destroys the object
  }
}

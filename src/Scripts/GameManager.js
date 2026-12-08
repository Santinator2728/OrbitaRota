import { Input } from './Input.js';
import { Time } from './Time.js';
import { Sound } from './Sound.js';

// Pause: Esc stops the time, shows the menu and pauses the music
export class GameManager {
  isPaused = false;
  pauseMenu = null;
  #pausePressed = false;

  update() {
    const pause = Input.getButton('Pause');
    if (pause && !this.#pausePressed) {
      this.isPaused = !this.isPaused;
      if (this.isPaused) { this.pauseGame(); }
      else { this.resumeGame(); }
    }
    this.#pausePressed = pause;
  }

  pauseGame() {
    Time.timeScale = 0;
    if (this.pauseMenu) this.pauseMenu.hidden = false;
    Sound.pauseMusic();
  }

  resumeGame() {
    Time.timeScale = 1;
    if (this.pauseMenu) this.pauseMenu.hidden = true;
    Sound.resumeMusic();
  }
}

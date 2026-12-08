import { SceneManager } from './SceneManager.js';

// Main menu buttons (also used in Victory)
export class MainMenu {
  levelToLoad = 'level1';

  newGame() {
    localStorage.setItem('score', 0);
    SceneManager.loadScene(this.levelToLoad);
  }

  credits() {
    SceneManager.loadScene('credits');
  }

  quitGame() {
    window.close(); // only works if the window was opened by a script
    document.body.innerHTML = '<h1>Thanks for playing!</h1>';
  }
}

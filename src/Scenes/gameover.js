import './menu.css';
import { SceneManager } from '../Scripts/SceneManager.js';
import { Sound } from '../Scripts/Sound.js';
import { typeLines } from '../Scripts/typeLines.js';

// Game Over scene
const score = Number(localStorage.getItem('score'));
const buttons = document.querySelector('#buttons');

typeLines(
  document.querySelector('#message'),
  [
    "> SIGNAL LOST: Nova's oxygen ran out.",
    '> ATLAS has taken full control of Kepler-9.',
    '> The station drifts towards the planet...',
    '',
    `> Energy collected: ${score}`,
  ],
  () => (buttons.hidden = false), // show the buttons at the end
);

// Try Again: same level, with the energy it had at the start
document.querySelector('#btnRetry').addEventListener('click', () => {
  localStorage.setItem('score', localStorage.getItem('levelScore') ?? 0);
  SceneManager.loadScene(localStorage.getItem('level') ?? 'level1');
});
document.querySelector('#btnMenu').addEventListener('click', () => SceneManager.loadScene('index'));

Sound.playMusic('gameover');
for (const button of document.querySelectorAll('button')) {
  button.addEventListener('mouseenter', () => Sound.play('uiClick', 0.5));
}

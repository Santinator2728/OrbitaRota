import './menu.css';
import { MainMenu } from '../Scripts/MainMenu.js';
import { SceneManager } from '../Scripts/SceneManager.js';
import { Sound } from '../Scripts/Sound.js';
import { typeLines } from '../Scripts/typeLines.js';

// Victory scene
const score = Number(localStorage.getItem('score'));
const buttons = document.querySelector('#buttons');

typeLines(
  document.querySelector('#message'),
  [
    '> ESCAPE POD LAUNCHED.',
    '> ATLAS core: offline. Kepler-9 is falling apart.',
    '> Nova is safe. Course set for home.',
    '',
    `> Energy collected: ${score}`,
  ],
  () => (buttons.hidden = false), // show the buttons at the end
);

const menu = new MainMenu();
menu.levelToLoad = 'level1';

document.querySelector('#btnRetry').addEventListener('click', () => menu.newGame());
document.querySelector('#btnMenu').addEventListener('click', () => SceneManager.loadScene('index'));

Sound.playMusic('victory', false); // jingle, only once
for (const button of document.querySelectorAll('button')) {
  button.addEventListener('mouseenter', () => Sound.play('uiClick', 0.5));
}

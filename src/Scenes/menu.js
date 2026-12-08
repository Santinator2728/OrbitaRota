import './menu.css';
import { MainMenu } from '../Scripts/MainMenu.js';
import { Sound } from '../Scripts/Sound.js';

// Main menu
const menu = new MainMenu();
menu.levelToLoad = 'level1';

document.querySelector('#btnPlay').addEventListener('click', () => menu.newGame());
document.querySelector('#btnCredits').addEventListener('click', () => menu.credits());
document.querySelector('#btnQuit').addEventListener('click', () => menu.quitGame());

Sound.playMusic('menu');
// sound on hover
for (const button of document.querySelectorAll('button')) {
  button.addEventListener('mouseenter', () => Sound.play('uiClick', 0.5));
}

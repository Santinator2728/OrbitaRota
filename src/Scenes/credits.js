import './menu.css';
import './credits.css';
import { SceneManager } from '../Scripts/SceneManager.js';
import { Sound } from '../Scripts/Sound.js';

// Credits
document.querySelector('#btnBack').addEventListener('click', () => SceneManager.loadScene('index'));

// menu music
Sound.playMusic('menu');

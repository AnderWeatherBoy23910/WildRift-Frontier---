import {Game} from './Game.js';
const game=new Game();
window.__WILDRIFT__=game;
document.getElementById('gameHUD').classList.add('hidden');
game.start();

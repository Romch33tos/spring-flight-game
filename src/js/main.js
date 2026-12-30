import { ForestBirdGame } from './game/ForestBirdGame.js';
import { MenuUI } from './ui/MenuUI.js';
import { QuestsUI } from './ui/QuestsUI.js';
import { RecordsUI } from './ui/RecordsUI.js';
import { GameOverUI } from './ui/GameOverUI.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const game = new ForestBirdGame(canvas);

  game.questsUI = new QuestsUI(game);
  game.recordsUI = new RecordsUI(game);
  game.gameOverUI = new GameOverUI(game);
  game.menuUI = new MenuUI(game);

  game.menuUI.init();
  game.bindEvents();
  game.resize();
  game.initWorld();
  game.resetBirdToMenu();
  game.updateSelectorUI();
  requestAnimationFrame((t) => game.loop(t));
});

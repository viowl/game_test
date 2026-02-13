import { Game } from './game/Game.js';

function showBootError(message) {
  const overlay = document.getElementById('overlay');
  const title = document.getElementById('overlay-title');
  const text = document.getElementById('overlay-message');
  const button = document.getElementById('overlay-button');

  if (overlay) overlay.classList.add('visible');
  if (title) title.textContent = 'Launch Error';
  if (text) text.textContent = message;
  if (button) {
    button.textContent = 'Reload';
    button.onclick = () => window.location.reload();
  }
}

if (window.location.protocol === 'file:') {
  showBootError('Open this game via local server. Run: npm install, then npm run dev, and use the shown localhost URL.');
} else {
  try {
    const root = document.getElementById('game-root');
    const game = new Game(root);
    game.start();
  } catch (error) {
    console.error(error);
    showBootError('Game failed to start. Check browser console and run from npm run dev.');
  }
}

// Pardon Run bootstrap: find the canvas, build the game, and either show a
// deterministic screenshot state or start the live game loop.

import { PardonRunGame } from './game.js';

const canvas = document.getElementById('stage');
const game = new PardonRunGame(canvas);
window.__pardonRun = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || 7);
  game.buildShotState(shot, seed);
  document.title = `Pardon Run — shot ${shot}`;
} else {
  game.start();
}

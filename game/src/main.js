// TURNCOAT bootstrap: read the URL (?shot=start|play|end&seed=1 for the
// deterministic screenshot scenes, plain play otherwise), wire the screens,
// the keyboard and the input, and paint the first frame.
import { createGame, startGame, nextRound } from './game.js';
import { buildKeyboard, renderAll, loadBest, saveBest } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot');

const els = {
  hudRound: document.getElementById('hud-round'),
  hudScore: document.getElementById('hud-score'),
  hudStreak: document.getElementById('hud-streak'),
  hudLeft: document.getElementById('hud-left'),
  twinBanner: document.getElementById('twin-banner'),
  clueLabel: document.getElementById('clue-label'),
  clueText: document.getElementById('clue-text'),
  foundStrip: document.getElementById('found-strip'),
  grid: document.getElementById('grid'),
  message: document.getElementById('message'),
  nextBtn: document.getElementById('next-btn'),
  keyboard: document.getElementById('keyboard'),
  startScreen: document.getElementById('start-screen'),
  endScreen: document.getElementById('end-screen'),
  finalScore: document.getElementById('final-score'),
  finalPairs: document.getElementById('final-pairs'),
  finalWords: document.getElementById('final-words'),
  finalStreak: document.getElementById('final-streak'),
  bestLine: document.getElementById('best-line'),
};

let game = createGame(seed);

function render() {
  renderAll(game, els);
}

function onGameOver(score) {
  const best = saveBest(score);
  els.bestLine.textContent = `Best score: ${best}`;
}

const handleKey = attachInput({ getGame: () => game, render, onGameOver });
buildKeyboard(els.keyboard, handleKey);

document.getElementById('start-btn').addEventListener('click', () => {
  startGame(game);
  render();
});

els.nextBtn.addEventListener('click', () => {
  nextRound(game);
  if (game.screen === 'over') onGameOver(game.score);
  render();
});

document.getElementById('play-again-btn').addEventListener('click', () => {
  game = createGame(Date.now() % 2147483647);
  startGame(game);
  render();
});

if (shot) {
  stageShot(shot, game, { render, onGameOver });
} else {
  const best = loadBest();
  if (best > 0) els.bestLine.textContent = `Best score: ${best}`;
  render();
}

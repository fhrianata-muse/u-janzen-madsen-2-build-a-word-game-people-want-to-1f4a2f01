// Screenshot scenes for TURNCOAT: each one plays the real rules forward from a
// fresh game, so a screenshot is what a short game really looks like — never a
// mock-up. The same seed always gives the same frame.
import { startGame, submitGuess, nextRound, currentTarget, currentPair } from './game.js';

/** Swap the first two letters: a plausible wrong guess with real colour feedback. */
function scramble(word) {
  return word[1] + word[0] + word[2] + word[3];
}

/** Move the last letter to the front: a second, different wrong guess. */
function rotate(word) {
  return word[3] + word.slice(0, 3);
}

/**
 * Drive `game` to the named scene ('start' | 'play' | 'twin' | 'end'; anything
 * else is 'start'). `hooks` is { render, onGameOver }. Returns the screen to show.
 */
export function stageShot(name, game, hooks) {
  if (name !== 'play' && name !== 'twin' && name !== 'end') {
    return 'start';
  }
  startGame(game);
  if (name === 'play') {
    const target = currentTarget(game);
    submitGuess(game, scramble(target));
    submitGuess(game, rotate(target));
    hooks.render();
    return 'play';
  }
  if (name === 'twin') {
    // Solve the word, then make one wrong twin guess: the banner, the twin
    // clue and one coloured twin row are all on screen.
    const pair = currentPair(game);
    submitGuess(game, scramble(pair.word));
    submitGuess(game, pair.word);
    submitGuess(game, scramble(pair.twin));
    hooks.render();
    return 'twin';
  }
  // 'end': play a full 10-round game on autopilot — one wrong guess, then the
  // word, then its twin straight away — and stop on the results screen.
  for (let round = 0; round < 10; round += 1) {
    const pair = currentPair(game);
    submitGuess(game, scramble(pair.word));
    submitGuess(game, pair.word);
    submitGuess(game, pair.twin);
    nextRound(game);
  }
  if (game.screen === 'over') hooks.onGameOver(game.score);
  hooks.render();
  return 'over';
}

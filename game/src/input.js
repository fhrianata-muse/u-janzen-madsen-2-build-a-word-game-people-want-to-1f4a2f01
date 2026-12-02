// Input for TURNCOAT: physical keyboard and the on-screen keyboard share one
// handler, so a tap and a keypress can never disagree about the rules.
// The game object is read through `getGame()` on every key, because PLAY AGAIN
// swaps in a fresh game and the handler must follow it.
import { submitGuess, nextRound } from './game.js';

/**
 * Wire input to the game. `hooks` is { getGame, render, onGameOver }.
 * Returns a `handleKey` function the on-screen keyboard also calls.
 */
export function attachInput(hooks) {
  function handleKey(key) {
    const game = hooks.getGame();
    if (game.screen === 'start') return;
    if (game.screen === 'over') return;
    if (game.phase === 'done') {
      if (key === 'ENTER') {
        nextRound(game);
        if (game.screen === 'over') hooks.onGameOver(game.score);
        hooks.render();
      }
      return;
    }
    if (key === 'ENTER') {
      if (game.current.length === 4) {
        const report = submitGuess(game, game.current);
        if (report.accepted) game.current = '';
        hooks.render();
      } else {
        game.message = 'Type 4 letters first.';
        hooks.render();
      }
      return;
    }
    if (key === 'BACK') {
      game.current = game.current.slice(0, -1);
      hooks.render();
      return;
    }
    if (/^[A-Z]$/.test(key) && game.current.length < 4) {
      game.current += key;
      hooks.render();
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      handleKey('ENTER');
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      handleKey('BACK');
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      handleKey(event.key.toUpperCase());
    }
  });

  return handleKey;
}

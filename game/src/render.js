// Rendering TURNCOAT into the DOM: HUD, clue, guess grid, keyboard, messages.
// Every number on screen comes from the game object in game.js — nothing here
// invents a score, a clue or a colour.
import { WORD_GUESSES, TWIN_GUESSES, accuracy } from './game.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** Build the on-screen keyboard once; `onKey` gets 'A'..'Z', 'ENTER' or 'BACK'. */
export function buildKeyboard(keyboardEl, onKey) {
  keyboardEl.innerHTML = '';
  for (const row of KEY_ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'kb-key';
      key.textContent = letter;
      key.dataset.key = letter;
      key.setAttribute('aria-label', `letter ${letter}`);
      key.addEventListener('click', () => onKey(letter));
      rowEl.appendChild(key);
    }
    keyboardEl.appendChild(rowEl);
  }
  const actionRow = document.createElement('div');
  actionRow.className = 'kb-row';
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'kb-key kb-wide';
  enter.textContent = 'ENTER';
  enter.dataset.key = 'ENTER';
  enter.addEventListener('click', () => onKey('ENTER'));
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'kb-key kb-wide';
  back.textContent = '⌫';
  back.dataset.key = 'BACK';
  back.setAttribute('aria-label', 'delete letter');
  back.addEventListener('click', () => onKey('BACK'));
  actionRow.appendChild(enter);
  actionRow.appendChild(back);
  keyboardEl.appendChild(actionRow);
}

/** Best mark per letter across the current phase's guesses (hit beats present beats miss). */
function keyMarks(game) {
  const rank = { miss: 1, present: 2, hit: 3 };
  const best = {};
  for (const g of game.guesses) {
    for (let i = 0; i < 4; i += 1) {
      const letter = g.word[i];
      const mark = g.marks[i];
      if (!best[letter] || rank[mark] > rank[best[letter]]) best[letter] = mark;
    }
  }
  return best;
}

function renderGrid(game, gridEl) {
  // Done phase shows only the rows actually guessed: the twin phase holds at
  // most 3 guesses, so a 6-row grid would push the keyboard off a 720px screen.
  const maxRows = game.phase === 'done'
    ? Math.max(game.guesses.length, 1)
    : game.phase === 'twin' ? TWIN_GUESSES : WORD_GUESSES;
  gridEl.innerHTML = '';
  gridEl.classList.toggle('twin-grid', game.phase === 'twin');
  for (let r = 0; r < maxRows; r += 1) {
    const rowEl = document.createElement('div');
    rowEl.className = 'grid-row';
    const guess = game.guesses[r];
    for (let c = 0; c < 4; c += 1) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      if (guess) {
        tile.textContent = guess.word[c];
        tile.classList.add(guess.marks[c]);
      } else if (r === game.guesses.length && game.phase !== 'done') {
        tile.textContent = game.current[c] || '';
        tile.classList.add('typing');
      }
      rowEl.appendChild(tile);
    }
    gridEl.appendChild(rowEl);
  }
}

function renderKeyboardMarks(game, keyboardEl) {
  const best = keyMarks(game);
  for (const key of keyboardEl.querySelectorAll('.kb-key[data-key]')) {
    const letter = key.dataset.key;
    key.classList.remove('hit', 'present', 'miss');
    if (letter.length === 1 && best[letter]) key.classList.add(best[letter]);
  }
}

/** Repaint the whole play screen from the game object. */
export function renderAll(game, els) {
  const pair = game.rounds[game.roundIndex];
  els.hudRound.textContent = `Round ${Math.min(game.roundIndex + 1, 10)}/10`;
  els.hudScore.textContent = `Score ${game.score}`;
  els.hudStreak.textContent = `Streak ${game.streak}`;
  const max = game.phase === 'twin' ? TWIN_GUESSES : WORD_GUESSES;
  // Done phase: the count is stale (the round is over), so show a dash.
  els.hudLeft.textContent = game.phase === 'done'
    ? 'Guesses left —'
    : `Guesses left ${Math.max(0, max - game.guesses.length)}`;
  els.twinBanner.hidden = game.phase !== 'twin';
  // Done phase keeps the context it ended in: a finished twin stays a twin
  // (never falls back to the WORD label and clue while twin guesses show).
  if (game.phase === 'done') {
    if (game.foundTwin) {
      els.clueLabel.textContent = 'TWIN — pair complete';
      els.clueText.textContent = pair.twinClue;
    } else if (game.foundWord) {
      els.clueLabel.textContent = 'TWIN — out of guesses';
      els.clueText.textContent = pair.twinClue;
    } else {
      els.clueLabel.textContent = 'WORD — out of guesses';
      els.clueText.textContent = pair.wordClue;
    }
  } else {
    els.clueLabel.textContent = game.phase === 'twin' ? 'TWIN — find the reverse twin' : 'WORD — find this word';
    els.clueText.textContent = game.phase === 'twin' ? pair.twinClue : pair.wordClue;
  }
  els.foundStrip.hidden = !game.foundWord;
  if (game.foundWord) {
    els.foundStrip.textContent = game.foundTwin
      ? `Found: ${game.foundWord}  ↔  ${game.foundTwin}`
      : `Found: ${game.foundWord}  ↔  ? ? ? ?`;
  }
  renderGrid(game, els.grid);
  els.message.textContent = game.message;
  els.nextBtn.hidden = game.phase !== 'done' || game.screen !== 'play';
  els.nextBtn.textContent = game.roundIndex + 1 >= 10 ? 'See results →' : 'Next round →';
  renderKeyboardMarks(game, els.keyboard);
  els.startScreen.hidden = game.screen !== 'start';
  els.endScreen.hidden = game.screen !== 'over';
  if (game.screen === 'over') {
    els.finalScore.textContent = String(game.score);
    els.finalPairs.textContent = `${game.twinsFound} / 10 pairs complete`;
    els.finalWords.textContent = `${game.wordsFound + game.twinsFound} / 20 words found (${accuracy(game)}%)`;
    els.finalStreak.textContent = `Best streak ${game.bestStreak}`;
  }
}

/** Show the saved best score on the title screen (best effort; offline-safe). */
export function loadBest() {
  try {
    return Number(window.localStorage.getItem('turncoat-best') || 0) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    const best = loadBest();
    if (score > best) window.localStorage.setItem('turncoat-best', String(score));
    return Math.max(best, score);
  } catch {
    return score;
  }
}

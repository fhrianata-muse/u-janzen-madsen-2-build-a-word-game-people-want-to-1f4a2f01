// TURNCOAT state machine: 10 rounds, two answers a round (word, then its twin).
// Pure logic — no DOM here — so the screenshot scenes and the tests drive the
// exact same rules a player meets.
import { WORD_PAIRS } from './words.js';
import { scoreGuess, describeGuess } from './feedback.js';

export const ROUNDS = 10;
export const WORD_GUESSES = 6;
export const TWIN_GUESSES = 3;
export const WORD_POINTS = 100;
export const LEFTOVER_POINTS = 10;
export const STREAK_POINTS = 10;

/** Deterministic PRNG (mulberry32) so a seed always deals the same 10 rounds. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The 10 rounds for a seed: a shuffled draw from the 38 pairs, in play order. */
export function dealRounds(seed) {
  const rand = mulberry32(seed);
  const deck = WORD_PAIRS.slice();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck.slice(0, ROUNDS);
}

/** A fresh game at the title screen. `seed` picks the dealt rounds. */
export function createGame(seed) {
  return {
    seed,
    screen: 'start', // start | play | over
    rounds: dealRounds(seed),
    roundIndex: 0,
    phase: 'word', // word | twin | done (round over)
    guesses: [], // { word, marks } for the current phase
    current: '',
    foundWord: null,
    foundTwin: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    pairsDone: 0,
    twinsFound: 0,
    wordsFound: 0,
    totalGuesses: 0,
    message: '',
  };
}

export function currentPair(game) {
  return game.rounds[game.roundIndex];
}

export function currentTarget(game) {
  const pair = currentPair(game);
  return game.phase === 'twin' ? pair.twin : pair.word;
}

export function currentClue(game) {
  const pair = currentPair(game);
  return game.phase === 'twin' ? pair.twinClue : pair.wordClue;
}

export function guessesLeft(game) {
  const max = game.phase === 'twin' ? TWIN_GUESSES : WORD_GUESSES;
  return max - game.guesses.length;
}

/** Points for solving a phase with `left` guesses still unused. */
export function solvePoints(left) {
  return WORD_POINTS + LEFTOVER_POINTS * left;
}

export function startGame(game) {
  game.screen = 'play';
  game.roundIndex = 0;
  game.phase = 'word';
  game.guesses = [];
  game.current = '';
  game.foundWord = null;
  game.foundTwin = null;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.pairsDone = 0;
  game.twinsFound = 0;
  game.wordsFound = 0;
  game.totalGuesses = 0;
  game.message = 'Guess the word — the clue is your only hint.';
  return game;
}

function finishRound(game, pairComplete) {
  game.phase = 'done';
  game.pairsDone += 1;
  if (pairComplete) {
    game.streak += 1;
    if (game.streak > game.bestStreak) game.bestStreak = game.streak;
    const bonus = STREAK_POINTS * game.streak;
    game.score += bonus;
    game.message = `Pair complete! ${game.foundWord} ↔ ${game.foundTwin} — streak ${game.streak}, +${bonus} bonus.`;
  }
}

function advanceOrEnd(game) {
  if (game.roundIndex + 1 >= ROUNDS) {
    game.screen = 'over';
    game.message = '';
  } else {
    game.roundIndex += 1;
    game.phase = 'word';
    game.guesses = [];
    game.current = '';
    game.foundWord = null;
    game.foundTwin = null;
    game.message = 'Guess the word — the clue is your only hint.';
  }
  return game;
}

/**
 * Submit one 4-letter guess in the current phase. Returns a small report the
 * renderer shows; the game object itself holds the new state.
 */
export function submitGuess(game, rawGuess) {
  const guess = String(rawGuess).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  if (game.screen !== 'play' || game.phase === 'done') return { accepted: false, reason: 'not-playing' };
  if (guess.length !== 4) return { accepted: false, reason: 'need-4-letters' };
  const target = currentTarget(game);
  const marks = scoreGuess(guess, target);
  game.guesses.push({ word: guess, marks });
  game.totalGuesses += 1;
  const solved = guess === target;
  const left = guessesLeft(game);
  if (solved) {
    const points = solvePoints(left);
    game.score += points;
    if (game.phase === 'word') {
      game.wordsFound += 1;
      game.foundWord = guess;
      game.phase = 'twin';
      game.guesses = [];
      game.current = '';
      game.message = `Found it! ${guess} — +${points}. Now find its TWIN: the same letters backwards.`;
      return { accepted: true, marks, solved, points, phase: 'twin' };
    }
    game.twinsFound += 1;
    game.foundTwin = guess;
    game.message = `Twin found! ${guess} — +${points}.`;
    finishRound(game, true);
    return { accepted: true, marks, solved, points, phase: 'done', pairComplete: true };
  }
  if (left <= 0) {
    if (game.phase === 'word') {
      game.streak = 0;
      game.message = `Out of guesses — the word was ${target}.`;
      finishRound(game, false);
      return { accepted: true, marks, solved, points: 0, phase: 'done', revealed: target };
    }
    game.streak = 0;
    game.message = `Out of guesses — the twin was ${target}.`;
    finishRound(game, false);
    return { accepted: true, marks, solved, points: 0, phase: 'done', revealed: target };
  }
  game.message = describeGuess(marks);
  return { accepted: true, marks, solved, points: 0, phase: game.phase };
}

/** Move on after a round ends (its message was shown); returns the new state. */
export function nextRound(game) {
  if (game.phase !== 'done') return game;
  return advanceOrEnd(game);
}

/** Share of the 20 hidden words found, as a whole percent. */
export function accuracy(game) {
  return Math.round(((game.wordsFound + game.twinsFound) / (ROUNDS * 2)) * 100);
}

export { describeGuess };

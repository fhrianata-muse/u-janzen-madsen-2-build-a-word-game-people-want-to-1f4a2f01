// Scoring one guess against its target: honest Wordle-style colour feedback.
// Two passes so repeated letters are never over-counted: exact matches first,
// then "present" only while the target still has an unmatched copy of the letter.
export const MARK_HIT = 'hit'; // right letter, right spot — green
export const MARK_PRESENT = 'present'; // right letter, wrong spot — amber
export const MARK_MISS = 'miss'; // letter not in the word — grey

/** Marks for each letter of `guess` (4 capital letters) against `target`. */
export function scoreGuess(guess, target) {
  const marks = [MARK_MISS, MARK_MISS, MARK_MISS, MARK_MISS];
  const left = target.split('');
  for (let i = 0; i < 4; i += 1) {
    if (guess[i] === target[i]) {
      marks[i] = MARK_HIT;
      left[i] = null;
    }
  }
  for (let i = 0; i < 4; i += 1) {
    if (marks[i] !== MARK_HIT) {
      const at = left.indexOf(guess[i]);
      if (at !== -1) {
        marks[i] = MARK_PRESENT;
        left[at] = null;
      }
    }
  }
  return marks;
}

/** Counts of each mark, for the message line under the grid. */
export function countMarks(marks) {
  let hits = 0;
  let presents = 0;
  for (const m of marks) {
    if (m === MARK_HIT) hits += 1;
    else if (m === MARK_PRESENT) presents += 1;
  }
  return { hits, presents, misses: marks.length - hits - presents };
}

/** Plain-language feedback for one guess, e.g. "2 letters in place · 1 in the word". */
export function describeGuess(marks) {
  const { hits, presents } = countMarks(marks);
  if (hits === 4) return 'Exactly right!';
  const bits = [];
  if (hits > 0) bits.push(`${hits} letter${hits === 1 ? '' : 's'} in place`);
  if (presents > 0) bits.push(`${presents} in the word, wrong spot`);
  if (bits.length === 0) return 'No letters match — try a fresh word.';
  return `${bits.join(' · ')}.`;
}

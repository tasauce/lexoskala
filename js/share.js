// Κείμενο αποτελέσματος χωρίς spoilers: δείχνει θέσεις σωστών γραμμάτων, όχι λέξεις.

import { GAME_NAME } from './config.js';
import { countMoves } from './ui/text.js';

export function shareText({ day, puzzle, state, url }) {
  const score = state.status === 'solved' ? countMoves(state.moves) : 'παραίτηση';
  const rows = state.trail.map((word) =>
    [...word].map((letter, i) => (letter === puzzle.target[i] ? '🟪' : '⬜')).join(''));
  return [`${GAME_NAME} #${day}: ${score} (ελάχιστο ${puzzle.min})`, ...rows, url].filter(Boolean).join('\n');
}

/** Επιστρέφει 'shared', 'copied', 'cancelled' ή 'failed'. */
export async function share(text) {
  const isTouch = matchMedia('(pointer: coarse)').matches;
  if (isTouch && navigator.share) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

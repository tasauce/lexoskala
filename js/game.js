// Οι κανόνες του παιχνιδιού. Καθαρές συναρτήσεις: δεν αγγίζουν ούτε τη σελίδα ούτε την αποθήκευση.
//
// Κατάσταση: { trail, moves, status }
//   trail : οι λέξεις από την αρχή ως την τρέχουσα
//   moves : το σκορ, δηλαδή όλες οι έγκυρες αλλαγές, και όσες αναιρέθηκαν
//   status: 'playing' | 'solved' | 'gaveUp'

export const newGame = (puzzle) => ({ trail: [puzzle.start], moves: 0, status: 'playing' });

export const currentWord = (state) => state.trail.at(-1);

export const canUndo = (state) => state.status === 'playing' && state.trail.length > 1;

/** Επιστρέφει { state } αν η αλλαγή έγινε, αλλιώς { error, word }. Τα λάθη δεν χρεώνονται. */
export function changeLetter(state, puzzle, dictionary, index, letter) {
  if (state.status !== 'playing') return { error: 'finished' };
  const word = currentWord(state);
  if (word[index] === letter) return { error: 'sameLetter', word };

  const next = word.slice(0, index) + letter + word.slice(index + 1);
  if (!dictionary.has(next)) return { error: 'unknownWord', word: next };

  return {
    state: {
      trail: [...state.trail, next],
      moves: state.moves + 1,
      status: next === puzzle.target ? 'solved' : 'playing',
    },
  };
}

/** Γυρίζει μια λέξη πίσω. Η αλλαγή που αναιρείται παραμένει στο σκορ. */
export function undo(state) {
  return canUndo(state) ? { ...state, trail: state.trail.slice(0, -1) } : state;
}

export function giveUp(state) {
  return state.status === 'playing' ? { ...state, status: 'gaveUp' } : state;
}

/** Πόσες αλλαγές χρεώθηκαν αλλά δεν φαίνονται στο τελικό μονοπάτι. */
export const undoneMoves = (state) => state.moves - (state.trail.length - 1);

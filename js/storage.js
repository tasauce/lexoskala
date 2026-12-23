// Αποθήκευση στον browser του παίκτη. Αν το localStorage δεν είναι διαθέσιμο,
// το παιχνίδι συνεχίζει κανονικά με αποθήκευση στη μνήμη.

const PREFIX = 'lexoskala:v1:';
const memory = new Map();

function read(key, fallback) {
  try {
    const saved = localStorage.getItem(PREFIX + key);
    if (saved !== null) return JSON.parse(saved);
  } catch { /* πέφτουμε στη μνήμη */ }
  return memory.get(key) ?? fallback;
}

function write(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* η τιμή υπάρχει ήδη στη μνήμη */ }
}

/** Η παρτίδα της ημέρας, ή null αν δεν έχει ξεκινήσει ή αν στο μεταξύ άλλαξε η πίστα. */
export function loadGame(day, puzzle) {
  const saved = read('game', null);
  const matches = saved?.day === day && saved.start === puzzle.start && saved.target === puzzle.target;
  return matches ? saved.state : null;
}

export function saveGame(day, puzzle, state) {
  write('game', { day, start: puzzle.start, target: puzzle.target, state });
}

export const loadHistory = () => read('history', {});

export function saveResult(day, result) {
  write('history', { ...loadHistory(), [day]: result });
}

export const hasSeenHelp = () => read('seenHelp', false);
export const markHelpSeen = () => write('seenHelp', true);

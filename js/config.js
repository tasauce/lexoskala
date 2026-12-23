// Ρυθμίσεις του παιχνιδιού. Συνήθως αυτό είναι το μόνο αρχείο που χρειάζεται αλλαγή.

export const GAME_NAME = 'Λεξόσκαλα';

/** Ημέρα της πίστας #1 (τοπική ημερομηνία του παίκτη). */
export const START_DATE = { year: 2026, month: 12, day: 23 };

export const WORDS_URL = new URL('../data/words.json', import.meta.url);
export const PUZZLES_URL = new URL('../data/puzzles.json', import.meta.url);

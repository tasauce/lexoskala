// Ποια πίστα αντιστοιχεί σε ποια μέρα.

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Αριθμός ημέρας, με 1 την ημέρα έναρξης. Μετρά ημερολογιακές μέρες, άρα αντέχει την αλλαγή ώρας. */
export function dayNumber(date, startDate) {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const first = Date.UTC(startDate.year, startDate.month - 1, startDate.day);
  return Math.max(1, Math.round((today - first) / MS_PER_DAY) + 1);
}

/** Μετά την τελευταία πίστα ο κύκλος ξαναρχίζει από την πρώτη. */
export function puzzleForDay(puzzles, day) {
  return puzzles[(day - 1) % puzzles.length];
}

export function msUntilNextDay(now) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return midnight - now;
}

export function formatCountdown(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const parts = [seconds / 3600, (seconds % 3600) / 60, seconds % 60];
  return parts.map((part) => String(Math.floor(part)).padStart(2, '0')).join(':');
}

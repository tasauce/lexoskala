// Στατιστικά που υπολογίζονται από το ιστορικό: { [ημέρα]: { moves, min, solved } }.

export const EXTRA_BUCKETS = 5; // +0, +1, +2, +3, +4 και πάνω

export function summarize(history, today) {
  const results = Object.values(history);
  const solved = results.filter((result) => result.solved);
  const distribution = Array(EXTRA_BUCKETS).fill(0);
  for (const { moves, min } of solved) {
    distribution[Math.min(moves - min, EXTRA_BUCKETS - 1)]++;
  }
  return {
    played: results.length,
    solved: solved.length,
    perfect: distribution[0],
    gaveUp: results.length - solved.length,
    streak: currentStreak(history, today),
    distribution,
  };
}

/** Συνεχόμενες λυμένες μέρες. Το σερί δεν χάνεται όσο η σημερινή πίστα είναι ακόμη άπαιχτη. */
function currentStreak(history, today) {
  let day = history[today] ? today : today - 1;
  let streak = 0;
  while (history[day]?.solved) {
    streak++;
    day--;
  }
  return streak;
}

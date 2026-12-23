// Ανεξάρτητος έλεγχος του data/puzzles.json. Χρήση: node tools/verify-puzzles.mjs
// Δεν χρησιμοποιεί τον γράφο της γεννήτριας: ξαναβρίσκει το ελάχιστο δοκιμάζοντας
// κάθε γράμμα σε κάθε θέση, όπως ακριβώς μπορεί να παίξει ένας παίκτης.
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL(`../data/${path}`, import.meta.url), 'utf8'));
const ALPHABET = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
const EXPECTED_COUNT = 500;

const words = new Set(read('words.json'));
const puzzles = read('puzzles.json');
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };

function minimumMoves(start, target) {
  let frontier = new Set([start]);
  const seen = new Set(frontier);
  for (let moves = 0; frontier.size; moves++) {
    if (frontier.has(target)) return moves;
    const next = new Set();
    for (const word of frontier) {
      for (let i = 0; i < word.length; i++) {
        for (const letter of ALPHABET) {
          const changed = word.slice(0, i) + letter + word.slice(i + 1);
          if (words.has(changed) && !seen.has(changed)) {
            seen.add(changed);
            next.add(changed);
          }
        }
      }
    }
    frontier = next;
  }
  return Infinity;
}

const pairs = new Set();
puzzles.forEach((p, index) => {
  const name = `#${p.id} ${p.start}→${p.target}`;
  check(p.id === index + 1, `${name}: λάθος σειρά`);
  check(p.start.length === p.target.length, `${name}: διαφορετικό μήκος`);
  check(p.solution[0] === p.start && p.solution.at(-1) === p.target, `${name}: λάθος άκρα λύσης`);
  check(p.solution.length === p.min + 1, `${name}: λάθος μήκος λύσης`);
  check(p.solution.every((word) => words.has(word)), `${name}: άγνωστη λέξη στη λύση`);
  p.solution.slice(1).forEach((word, i) => {
    const changes = [...word].filter((letter, k) => letter !== p.solution[i][k]).length;
    check(changes === 1, `${name}: το βήμα ${p.solution[i]}→${word} δεν αλλάζει ένα γράμμα`);
  });
  const min = minimumMoves(p.start, p.target);
  check(min === p.min, `${name}: ελάχιστο ${min}, γράφει ${p.min}`);
  const pair = [p.start, p.target].sort().join();
  check(!pairs.has(pair), `${name}: διπλό ζευγάρι`);
  pairs.add(pair);
});
check(puzzles.length === EXPECTED_COUNT, `Βρέθηκαν ${puzzles.length} πίστες αντί για ${EXPECTED_COUNT}`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Και οι ${puzzles.length} πίστες είναι σωστές.`);

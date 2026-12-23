// Παράγει το data/puzzles.json. Χρήση: node tools/generate-puzzles.mjs
//
// Ένα ζευγάρι γίνεται υποψήφια πίστα μόνο αν:
//  1. οι δύο λέξεις είναι στη λίστα endpoints.txt,
//  2. υπάρχει βέλτιστη λύση (σε όλο το λεξικό) που περνά μόνο από γνωστές λέξεις,
//  3. ο «αφελής» παίκτης, που βάζει πάντα κατευθείαν γράμματα του στόχου, σπάνια πετυχαίνει.
import { writeFileSync } from 'node:fs';
import {
  buildGraph, differences, distancesFrom, readJson, readWordList, replaceAt, root,
} from './lib.mjs';

const PUZZLE_COUNT = 500;
const SEED = 20261223;
/** Κύκλος δυσκολίας: ελάχιστες αλλαγές ανά ημέρα. */
const DIFFICULTY_CYCLE = [4, 5, 4, 5, 6, 4, 5, 4, 6, 5, 4, 5, 4, 7];
const MAX_NAIVE_SUCCESS = 0.25;
const MIN_TRAP_SHARE = 0.75;
const MAX_ENDPOINT_USES = 6;
const ENDPOINT_GAP = 60; // ημέρες πριν ξαναεμφανιστεί μια λέξη ως αρχή ή στόχος
const INNER_WORD_GAP = 5; // ημέρες πριν ξαναεμφανιστεί μια λέξη μέσα σε λύση

const words = readJson('data/words.json');
const common = readJson('tools/lexicon/common.json');
const endpoints = readWordList('endpoints.txt');
const graph = buildGraph(words);
const random = mulberry32(SEED);

const candidates = findCandidates();
console.log('Υποψήφιες ανά ελάχιστο:', countBy(candidates, (c) => c.min));
const puzzles = selectPuzzles(candidates);
const file = puzzles.map(({ start, target, min, solution }, i) =>
  JSON.stringify({ id: i + 1, start, target, min, solution }));
writeFileSync(new URL('data/puzzles.json', root), `[\n${file.join(',\n')}\n]\n`);
report(puzzles);

function findCandidates() {
  const lengths = new Set(DIFFICULTY_CYCLE);
  const found = [];
  for (const target of endpoints) {
    const distance = distancesFrom(graph, target);
    const naive = naiveSuccess(target, distance);
    const solve = familiarSolutions(target, distance);
    for (const start of endpoints) {
      const min = distance.get(start);
      if (!lengths.has(min) || differences(start, target) < 3) continue;
      if (naive(start) > MAX_NAIVE_SUCCESS) continue;
      const solution = solve(start)?.path;
      if (!solution) continue;
      found.push({ start, target, min, solution, trap: hasTrap(start, target, distance) });
    }
  }
  return found;
}

/** Πιθανότητα να βρει βέλτιστη λύση όποιος βάζει τυχαία, αλλά πάντα κατευθείαν, γράμματα του στόχου. */
function naiveSuccess(target, distance) {
  const memo = new Map([[target, 1]]);
  return function chance(word) {
    if (memo.has(word)) return memo.get(word);
    const options = directMoves(word, target, distance);
    const total = options
      .filter((next) => distance.get(next) === distance.get(word) - 1)
      .reduce((sum, next) => sum + chance(next), 0);
    const result = options.length ? total / options.length : 0;
    memo.set(word, result);
    return result;
  };
}

/** Παγίδα: μια έγκυρη πρώτη κίνηση βάζει σωστό γράμμα του στόχου, αλλά δεν πλησιάζει τη λύση. */
function hasTrap(start, target, distance) {
  return directMoves(start, target, distance)
    .some((next) => distance.get(next) >= distance.get(start));
}

function directMoves(word, target, distance) {
  return [...target]
    .map((letter, i) => (letter === word[i] ? null : replaceAt(word, i, letter)))
    .filter((next) => next && distance.has(next));
}

/** Από τις βέλτιστες λύσεις με γνωστές λέξεις, διαλέγει εκείνη με τις πιο συχνές. */
function familiarSolutions(target, distance) {
  const memo = new Map([[target, { path: [target], score: 0 }]]);
  return function solve(word) {
    if (memo.has(word)) return memo.get(word);
    let best = null;
    for (const next of graph.get(word)) {
      if (!common[next] || distance.get(next) !== distance.get(word) - 1) continue;
      const rest = solve(next);
      if (!rest) continue;
      const score = rest.score + Math.min(Math.log(common[next]), 9);
      if (!best || score > best.score) best = { path: [word, ...rest.path], score };
    }
    memo.set(word, best);
    return best;
  };
}

function selectPuzzles(all) {
  const pools = new Map();
  for (const candidate of shuffle(all)) {
    if (!pools.has(candidate.min)) pools.set(candidate.min, []);
    pools.get(candidate.min).push(candidate);
  }
  const chosen = [];
  const usedPairs = new Set();
  const endpointUses = new Map();
  const uses = new Map(); // συνολικές εμφανίσεις, και μέσα σε λύσεις
  const lastEndpoint = new Map();
  const lastSeen = new Map();
  let traps = 0;

  for (let day = 0; day < PUZZLE_COUNT; day++) {
    const pool = pools.get(DIFFICULTY_CYCLE[day % DIFFICULTY_CYCLE.length]);
    const needsTrap = traps < MIN_TRAP_SHARE * (day + 1);
    let best = null;
    for (const c of pool) {
      if (needsTrap && !c.trap) continue;
      const ends = [c.start, c.target];
      if (usedPairs.has([...ends].sort().join())) continue;
      if (ends.some((w) => (endpointUses.get(w) ?? 0) >= MAX_ENDPOINT_USES)) continue;
      if (ends.some((w) => day - (lastEndpoint.get(w) ?? -Infinity) < ENDPOINT_GAP)) continue;
      if (c.solution.some((w) => day - (lastSeen.get(w) ?? -Infinity) < INNER_WORD_GAP)) continue;
      // Προτιμά λέξεις που δεν έχουν πολυχρησιμοποιηθεί.
      const cost = c.solution.reduce((sum, w) => sum + (uses.get(w) ?? 0), 0) / c.solution.length;
      if (!best || cost < best.cost) best = { ...c, cost };
      if (cost === 0) break;
    }
    if (!best) throw new Error(`Δεν βρέθηκε πίστα για την ημέρα ${day + 1}`);
    chosen.push(best);
    if (best.trap) traps++;
    usedPairs.add([best.start, best.target].sort().join());
    for (const w of [best.start, best.target]) {
      endpointUses.set(w, (endpointUses.get(w) ?? 0) + 1);
      lastEndpoint.set(w, day);
    }
    for (const w of best.solution) uses.set(w, (uses.get(w) ?? 0) + 1);
    for (const w of best.solution) lastSeen.set(w, day);
  }
  return chosen;
}

function report(list) {
  const share = (test) => `${Math.round((100 * list.filter(test).length) / list.length)}%`;
  console.log('Πίστες:', list.length, 'ανά ελάχιστο:', countBy(list, (p) => p.min));
  console.log('Με παγίδα στην πρώτη κίνηση:', share((p) => p.trap));
  console.log('Το προφανές γράμμα πρέπει να μπει τελευταίο:', share(temptingLetterGoesLast));
  console.log('Χρειάζονται παράκαμψη:', share((p) => p.min > differences(p.start, p.target)));
  console.log('Διαφορετικές λέξεις σε αρχή/στόχο:', new Set(list.flatMap((p) => [p.start, p.target])).size);
}

/** Η τελευταία αλλαγή της λύσης θα έδινε έγκυρη λέξη από την αρχή, αλλά εκεί είναι παγίδα. */
function temptingLetterGoesLast({ start, target, solution }) {
  const beforeLast = solution.at(-2);
  const i = [...target].findIndex((letter, k) => letter !== beforeLast[k]);
  const next = replaceAt(start, i, target[i]);
  const distance = distancesFrom(graph, target);
  return next !== start && distance.get(next) >= distance.get(start);
}

function countBy(list, key) {
  const counts = {};
  for (const item of list) counts[key(item)] = (counts[key(item)] ?? 0) + 1;
  return counts;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Γεννήτρια ψευδοτυχαίων με σπόρο, ώστε το αποτέλεσμα να είναι αναπαράξιμο. */
function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

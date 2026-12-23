// Κοινές βοηθητικές συναρτήσεις για τα εργαλεία παραγωγής.
import { readFileSync } from 'node:fs';

export const root = new URL('../', import.meta.url);

/** Διαβάζει λίστα λέξεων. Οι γραμμές που αρχίζουν με # είναι σχόλια. */
export function readWordList(name) {
  return readFileSync(new URL(`tools/lexicon/${name}`, root), 'utf8')
    .split('\n')
    .filter((line) => !line.startsWith('#'))
    .flatMap((line) => line.split(/\s+/))
    .filter(Boolean);
}

export const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

export const differences = (a, b) => [...a].filter((letter, i) => letter !== b[i]).length;

export const replaceAt = (word, i, letter) => word.slice(0, i) + letter + word.slice(i + 1);

/** Γράφος λέξεων: δύο λέξεις είναι γειτονικές αν διαφέρουν σε ένα γράμμα. */
export function buildGraph(words) {
  const buckets = new Map();
  for (const word of words) {
    for (let i = 0; i < word.length; i++) {
      const key = replaceAt(word, i, '_');
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(word);
    }
  }
  const graph = new Map(words.map((word) => [word, []]));
  for (const group of buckets.values()) {
    for (const a of group) for (const b of group) if (a !== b) graph.get(a).push(b);
  }
  return graph;
}

/** BFS: ελάχιστη απόσταση κάθε προσβάσιμης λέξης από την origin. */
export function distancesFrom(graph, origin) {
  const distance = new Map([[origin, 0]]);
  const queue = [origin];
  for (const word of queue) {
    for (const next of graph.get(word)) {
      if (!distance.has(next)) {
        distance.set(next, distance.get(word) + 1);
        queue.push(next);
      }
    }
  }
  return distance;
}

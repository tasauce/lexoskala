// Παράγει το data/words.json (δεκτές λέξεις) και το tools/lexicon/common.json (γνωστές λέξεις).
// Χρήση: node tools/build-dictionary.mjs <el_GR.dic> <el_full.txt>
//   el_GR.dic   : https://www.npmjs.com/package/dictionary-el (index.dic)
//   el_full.txt : https://github.com/hermitdave/FrequencyWords (content/2018/el)
import { readFileSync, writeFileSync } from 'node:fs';
import { readWordList, root } from './lib.mjs';

const WORD_LENGTH = 4;
const COMMON_THRESHOLD = 300; // ελάχιστες εμφανίσεις σε υπότιτλους

const [dictionaryPath, frequencyPath] = process.argv.slice(2);
if (!dictionaryPath || !frequencyPath) {
  console.error('Χρήση: node tools/build-dictionary.mjs <el_GR.dic> <el_full.txt>');
  process.exit(1);
}

const normalize = (word) =>
  word.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replaceAll('ς', 'Σ');
const isPlayable = (word) => word.length === WORD_LENGTH && /^[Α-Ω]+$/.test(word);
const greekOrder = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Μόνο πεζά λήμματα: όσα γράφονται με κεφαλαίο είναι κύρια ονόματα.
const lowercaseForms = new Set(
  readFileSync(dictionaryPath, 'utf8')
    .split('\n')
    .map((line) => line.trim().split('/')[0])
    .filter((word) => word && word === word.toLowerCase()),
);
const accepted = new Set([...lowercaseForms].map(normalize).filter(isPlayable));
for (const word of readWordList('extra-words.txt')) accepted.add(word);

const frequency = {};
for (const line of readFileSync(frequencyPath, 'utf8').split('\n')) {
  const [form, count] = line.split(' ');
  if (!form) continue;
  const word = normalize(form);
  // Οι λέξεις του extra-words.txt συχνά συμπίπτουν με ονόματα, άρα δεν μετριούνται ως συχνές.
  if (accepted.has(word) && lowercaseForms.has(form)) {
    frequency[word] = (frequency[word] ?? 0) + Number(count);
  }
}

const blocked = new Set(readWordList('blocklist.txt'));
const endpoints = new Set(readWordList('endpoints.txt'));
const common = {};
for (const word of [...accepted].sort(greekOrder)) {
  const count = frequency[word] ?? 0;
  if (!blocked.has(word) && (endpoints.has(word) || count >= COMMON_THRESHOLD)) {
    common[word] = Math.max(count, COMMON_THRESHOLD);
  }
}

const words = [...accepted].sort(greekOrder);
writeFileSync(new URL('data/words.json', root), JSON.stringify(words) + '\n');
writeFileSync(new URL('tools/lexicon/common.json', root), JSON.stringify(common) + '\n');
console.log(`Δεκτές λέξεις: ${words.length}, γνωστές: ${Object.keys(common).length}`);

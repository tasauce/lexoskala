// Σημείο εκκίνησης: φορτώνει τα δεδομένα και συνδέει κανόνες, αποθήκευση και οθόνη.

import { PUZZLES_URL, START_DATE, WORDS_URL } from './config.js';
import { dayNumber, puzzleForDay } from './daily.js';
import { canUndo, changeLetter, giveUp, newGame, undo } from './game.js';
import { share, shareText } from './share.js';
import { summarize } from './stats.js';
import * as storage from './storage.js';
import { createBoard } from './ui/board.js';
import { $ } from './ui/dom.js';
import { createKeyboard } from './ui/keyboard.js';
import { renderResult, startCountdown } from './ui/result.js';
import { renderStats } from './ui/stats-view.js';
import { countMoves } from './ui/text.js';
import { toast } from './ui/toast.js';

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

function startGame(words, puzzles) {
  const dictionary = new Set(words);
  const day = dayNumber(new Date(), START_DATE);
  const puzzle = puzzleForDay(puzzles, day);
  let state = storage.loadGame(day, puzzle) ?? newGame(puzzle);
  let selected = null; // θέση γράμματος που θα αλλάξει
  let cursor = -1; // από πού συνεχίζουν τα βελάκια

  const board = createBoard({ onSelect: (i) => select(i === selected ? null : i) });
  createKeyboard({
    onLetter: playLetter,
    onUndo: playUndo,
    onMove: (step) => select((Math.max(cursor, step > 0 ? -1 : 0) + step + puzzle.start.length) % puzzle.start.length),
    onCancel: () => select(null),
    isActive: () => state.status === 'playing' && !document.querySelector('dialog[open]'),
  });

  function select(index) {
    selected = index;
    if (index !== null) cursor = index;
    render();
  }

  function playLetter(letter) {
    if (selected === null) {
      toast('Διάλεξε πρώτα ποιο γράμμα θα αλλάξεις');
      return;
    }
    const outcome = changeLetter(state, puzzle, dictionary, selected, letter);
    if (outcome.error) {
      board.shake(selected);
      toast(outcome.error === 'sameLetter'
        ? `Εκεί είναι ήδη ${letter}`
        : `Το ${outcome.word} δεν υπάρχει στο λεξικό`);
      return;
    }
    const changed = selected;
    selected = null;
    update(outcome.state, changed);
  }

  function playUndo() {
    if (!canUndo(state)) return;
    selected = null;
    update(undo(state));
    toast('Γύρισες μια λέξη πίσω. Η αλλαγή μετράει στο σκορ.');
  }

  function update(next, changed) {
    state = next;
    storage.saveGame(day, puzzle, state);
    if (state.status !== 'playing') {
      storage.saveResult(day, { moves: state.moves, min: puzzle.min, solved: state.status === 'solved' });
    }
    render(changed);
    board.scrollToCurrent();
    if (state.status !== 'playing') $('#result-title').focus();
  }

  function render(changed) {
    const playing = state.status === 'playing';
    $('#play').hidden = !playing;
    $('#result').hidden = playing;
    $('#moves').textContent = countMoves(state.moves);
    $('#undo').disabled = !canUndo(state);
    $('#hint').textContent = selected === null
      ? 'Διάλεξε το γράμμα που θα αλλάξεις'
      : 'Τώρα πάτα το νέο γράμμα';
    if (playing) board.render({ puzzle, state, selected, changed });
    else renderResult({ puzzle, state });
  }

  $('#undo').addEventListener('click', playUndo);
  $('#confirm-give-up').addEventListener('click', () => {
    $('#give-up-dialog').close();
    update(giveUp(state));
  });
  $('#open-stats').addEventListener('click', () => {
    renderStats(summarize(storage.loadHistory(), dayNumber(new Date(), START_DATE)));
    $('#stats-dialog').showModal();
  });
  $('#share').addEventListener('click', async () => {
    // Μέσα σε iframe η διεύθυνση δεν είναι χρήσιμη σε όποιον λάβει το μήνυμα.
    const url = window === window.top ? location.origin + location.pathname : '';
    const text = shareText({ day, puzzle, state, url });
    const outcome = await share(text);
    if (outcome === 'copied') toast('Αντιγράφηκε. Επικόλλησέ το όπου θέλεις.');
    if (outcome === 'failed') {
      $('#share-text').value = text;
      $('#share-dialog').showModal();
      $('#share-text').select();
    }
  });

  $('#loading').hidden = true;
  render();
  startCountdown();
}

function setUpDialogs() {
  for (const opener of document.querySelectorAll('[data-opens]')) {
    opener.addEventListener('click', () => $(opener.dataset.opens).showModal());
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
  }
  $('#play-next').addEventListener('click', () => location.reload());
  if (!storage.hasSeenHelp()) {
    $('#help-dialog').showModal();
    storage.markHelpSeen();
  }
}

try {
  const [words, puzzles] = await Promise.all([loadJson(WORDS_URL), loadJson(PUZZLES_URL)]);
  startGame(words, puzzles);
  setUpDialogs();
} catch (error) {
  console.error(error);
  $('#loading').textContent = 'Η πίστα δεν φορτώθηκε. Έλεγξε τη σύνδεσή σου και άνοιξε ξανά τη σελίδα.';
}

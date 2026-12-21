// puzzles.js — hotspots and the rules that connect them.
// Every click answers at once: a sound, a message, and the objective moves.

import {
  SAFE_CODE, DOOR_CODE, SYMBOL_ORDER, hasItem, giveItem, spawnSparkles, finalScore,
} from './state.js';
import { sfx } from './audio.js';

export const HOTSPOTS = [
  { id: 'rug', name: 'curled rug corner', x: 318, y: 528, w: 170, h: 108 },
  { id: 'drawer', name: 'desk drawer', x: 600, y: 506, w: 150, h: 84 },
  { id: 'desk', name: 'keeper’s desk', x: 380, y: 452, w: 220, h: 60 },
  { id: 'chart', name: 'star chart painting', x: 474, y: 92, w: 202, h: 220 },
  { id: 'clock', name: 'stopped wall clock', x: 686, y: 92, w: 116, h: 240 },
  { id: 'shelf', name: 'bookshelf', x: 816, y: 98, w: 162, h: 364 },
  { id: 'safe', name: 'wall safe — keypad + dial', x: 486, y: 330, w: 162, h: 140 },
  { id: 'window', name: 'storm window + tide gauge', x: 204, y: 92, w: 262, h: 330 },
  { id: 'chain', name: 'chain padlock (lock 1)', x: 1000, y: 352, w: 208, h: 120 },
  { id: 'keyhole', name: 'door keyhole (lock 2)', x: 1016, y: 448, w: 70, h: 96 },
  { id: 'doorpad', name: 'tide keypad (lock 3)', x: 1118, y: 440, w: 82, h: 104 },
  { id: 'cat', name: 'sleeping cat', x: 44, y: 448, w: 180, h: 164 },
];

export function hotspotAt(x, y) {
  // Later entries win overlaps: door locks sit over the door, drawer over desk.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function say(state, message, objective) {
  state.message = message;
  if (objective) state.objective = objective;
}

export function activateHotspot(state, id) {
  const f = state.flags;
  state.clicks += 1;
  if (state.won || state.lost) return;

  if (id === 'rug') {
    if (!f.rugLifted) {
      f.rugLifted = true;
      giveItem(state, 'brassKey');
      sfx.pickup(); spawnSparkles(state, 400, 590, '#ffd98a');
      say(state, 'Under the rug: a small brass key, hidden in plain sight. +100',
        'A small key for a small lock. The desk drawer, perhaps.');
    } else { sfx.click(); say(state, 'Just floorboards and old dust now.'); }
    return;
  }

  if (id === 'drawer') {
    if (f.drawerOpen) {
      state.panel = 'log'; f.logRead = true; sfx.click();
      say(state, 'You read the tide log again.');
    } else if (hasItem(state, 'brassKey')) {
      f.drawerOpen = true;
      giveItem(state, 'log'); giveItem(state, 'crank');
      sfx.unlock(); setTimeout(() => sfx.drawer(), 120);
      spawnSparkles(state, 680, 545, '#ffd98a');
      state.panel = 'log'; f.logRead = true;
      say(state, 'The drawer slides open: the tide log and a crank handle. +200',
        'Read the log. Then find what stopped at the bell time.');
    } else {
      sfx.wrong(); state.shake = 0.35;
      say(state, 'Locked. A small brass lock — it wants a small brass key.');
    }
    return;
  }

  if (id === 'desk') {
    sfx.click();
    say(state, f.drawerOpen
      ? 'Charts, ink, a compass that will not settle in the storm.'
      : 'Charts and a compass. The drawer beneath is locked.');
    return;
  }

  if (id === 'chart') {
    if (hasItem(state, 'lens') && !f.lensUsed) {
      f.lensUsed = true; state.score += 100;
      sfx.pickup(); spawnSparkles(state, 575, 200, '#9fd0e8');
      say(state, 'Through the lens, faint ink wakes: 7 · 3 · 9 · 2. +100',
        'Two witnesses agree. The wall safe keypad is listening.');
    } else sfx.click();
    state.panel = 'chart';
    return;
  }

  if (id === 'clock') {
    if (!f.clockWound && hasItem(state, 'crank')) {
      f.clockWound = true;
      giveItem(state, 'lens');
      sfx.bell(); setTimeout(() => sfx.cuckoo(), 500);
      spawnSparkles(state, 744, 210, '#ffd98a');
      say(state, 'The crank winds the clock to 8:54 — the bell! A cuckoo drops a lens. +100',
        'A lens for faint ink. The star chart, again — closer this time.');
    } else if (!f.clockWound) {
      sfx.click();
      say(state, 'Stopped at 8:54. A square crank socket waits below the face.');
    } else {
      sfx.cuckoo();
      say(state, 'The clock ticks at 8:54, the bell minute, forever.');
    }
    return;
  }

  if (id === 'shelf') {
    state.panel = 'shelf'; sfx.click();
    say(state, 'Four spines carry tide marks: wave, moon, bell, star — in shelf order.');
    return;
  }

  if (id === 'safe') {
    if (f.safeOpen) {
      if (!hasItem(state, 'ironKey') || !hasItem(state, 'oilCan')) collectSafe(state);
      else say(state, 'The safe stands open and empty.');
    } else {
      state.panel = 'safe'; state.entry = ''; sfx.dial();
      say(state, 'A keypad and a dial. Four digits, and the room has said them twice.');
    }
    return;
  }

  if (id === 'window') {
    sfx.click();
    say(state, 'Storm sea, rising fast. The tide gauge already reads past the second mark.');
    return;
  }

  if (id === 'cat') {
    sfx.purr();
    if (!f.catPetted) {
      f.catPetted = true; state.score += 25;
      spawnSparkles(state, 140, 530, '#ffb37a');
      say(state, 'You pet the keeper’s cat. It approves of your escape plan. +25');
    } else say(state, 'Purr. The cat has seen keepers come and go.');
    return;
  }

  if (id === 'chain') {
    if (f.chainOpen) { say(state, 'The chain hangs open. One lock down.'); return; }
    if (!f.chainOiled) {
      if (hasItem(state, 'oilCan')) {
        f.chainOiled = true; state.score += 50;
        sfx.chain(); spawnSparkles(state, 1104, 400, '#9fd8a8');
        say(state, 'Oil sighs into the rust. Now the padlock will turn. +50',
          'Press the tide marks in shelf order: wave, moon, bell, star.');
        state.panel = 'symbols'; state.symbols = [];
      } else {
        sfx.wrong(); state.shake = 0.35;
        say(state, 'The chain is rusted solid. It needs oil before it needs a code.');
      }
      return;
    }
    state.panel = 'symbols'; state.symbols = []; sfx.click();
    return;
  }

  if (id === 'keyhole') {
    if (f.keyTurned) { say(state, 'The iron key has turned. One lock remains.'); return; }
    if (hasItem(state, 'ironKey')) {
      f.keyTurned = true; state.score += 150;
      sfx.unlock(); spawnSparkles(state, 1050, 490, '#d8dde2');
      say(state, 'The iron key turns with a deep, satisfying clunk. +150',
        'Last lock: the tide keypad. Bell 8:54, tide turns 47 minutes on.');
      checkEscape(state);
    } else {
      sfx.wrong(); state.shake = 0.35;
      say(state, 'A heavy keyhole. It wants a heavy iron key — perhaps in a safe.');
    }
    return;
  }

  if (id === 'doorpad') {
    if (f.keypadDone) { say(state, 'The keypad glows 9:41. The tide has turned.'); return; }
    state.panel = 'doorpad'; state.entry = ''; sfx.keypad();
    say(state, 'Three digits: the minute the tide turns. Work it out, do not guess it.');
    return;
  }
}

function collectSafe(state) {
  giveItem(state, 'ironKey'); giveItem(state, 'oilCan');
  sfx.pickup(); spawnSparkles(state, 567, 395, '#ffd98a');
  say(state, 'Inside: a heavy iron key and an oil can. +200',
    'Oil the rusted chain, then mind the shelf order of the marked books.');
}

export function pressDigit(state, digit) {
  if (digit === 'C') { state.entry = ''; sfx.click(); return; }
  if (digit === '⏎') { submitEntry(state); return; }
  const max = state.panel === 'safe' ? 4 : 3;
  if (state.entry.length >= max) return;
  state.entry += digit;
  sfx.keypad();
  if (state.entry.length === max) submitEntry(state);
}

function submitEntry(state) {
  const f = state.flags;
  if (state.panel === 'safe') {
    if (state.entry === SAFE_CODE) {
      f.safeOpen = true; state.score += 200; state.panel = null; state.entry = '';
      sfx.unlock(); spawnSparkles(state, 567, 395, '#9fd8a8');
      collectSafe(state);
      state.message = 'The safe swings open — iron key and oil can inside. +400 in all';
    } else {
      sfx.wrong(); state.shake = 0.5; state.entry = '';
      say(state, 'The dial spins back. Wrong heights — check the log’s circles.');
    }
  } else if (state.panel === 'doorpad') {
    if (state.entry === DOOR_CODE) {
      f.keypadDone = true; state.score += 200; state.panel = null; state.entry = '';
      sfx.bell(); spawnSparkles(state, 1158, 490, '#7fe8c8');
      say(state, '9:41. Somewhere below, the tide turns. The keypad releases. +200',
        f.chainOpen && f.keyTurned ? 'Every lock is open. Walk out into the dawn.'
          : 'The keypad is done. The other locks still hold.');
      checkEscape(state);
    } else {
      sfx.wrong(); state.shake = 0.5; state.entry = '';
      say(state, 'A flat buzz. Bell 8:54 plus 47 minutes — add it carefully.');
    }
  }
}

export function pressSymbol(state, symbol) {
  if (symbol === 'clear') { state.symbols = []; sfx.click(); return; }
  state.symbols.push(symbol);
  sfx.dial();
  const i = state.symbols.length - 1;
  if (SYMBOL_ORDER[i] !== symbol) {
    sfx.wrong(); state.shake = 0.5; state.symbols = [];
    say(state, 'The padlock snaps shut. Shelf order — wave first. Check the books.');
    return;
  }
  if (state.symbols.length === SYMBOL_ORDER.length) {
    state.flags.chainOpen = true; state.score += 200;
    state.panel = null; state.symbols = [];
    sfx.chain(); setTimeout(() => sfx.unlock(), 250);
    spawnSparkles(state, 1104, 400, '#ffd98a');
    say(state, 'Wave, moon, bell, star — the chain crashes to the floor. +200',
      state.flags.keyTurned ? 'Last lock: the tide keypad by the door.'
        : 'Now the iron key in the door plate.');
    checkEscape(state);
  }
}

export function checkEscape(state) {
  const f = state.flags;
  if (f.chainOpen && f.keyTurned && f.keypadDone && !state.won) {
    state.won = true;
    state.finalScore = finalScore(state);
    sfx.door(); setTimeout(() => sfx.win(), 450);
    say(state, 'Chain, key and turning tide — the door opens on the dawn.',
      'You escaped with ' + Math.ceil(state.timeLeft) + ' seconds to spare.');
  }
}

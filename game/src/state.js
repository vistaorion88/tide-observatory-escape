// state.js — the whole game state, the puzzle chain, and its hints.
// The Tide Observatory: the keeper locked you in with the storm tide rising.
// Three locks hold the door. Every answer is written somewhere in the room,
// but none of them is written down as an answer.

// The chain, in the order the room teaches it:
//  1. A curled rug corner hides a brass key.
//  2. The brass key opens the desk drawer: the tide log and a crank handle.
//  3. The crank winds the stopped clock to the bell time in the log; the
//     clock's cuckoo drops a lens, and through the lens the star chart's
//     faint numbers appear over the tide gauge marks.
//  4. The wall safe keypad wants the four tide heights the log circles.
//  5. The safe holds the iron door key and an oil can for the rusted chain.
//  6. The chain's symbol padlock wants the shelf order of the four
//     tide-marked books: wave, moon, bell, star.
//  7. The door keypad wants the minute the tide turns: bell time plus the
//     interval the log records. Understanding, not guessing.

export const SAFE_CODE = '7392';        // circled tide heights in the log
export const DOOR_CODE = '941';         // 8:54 bell + 47 minutes = 9:41
export const SYMBOL_ORDER = ['wave', 'moon', 'bell', 'star'];
export const TIME_LIMIT = 12 * 60;      // seconds before the tide reaches the door

export function createState() {
  return {
    started: true,
    won: false,
    lost: false,
    timeLeft: TIME_LIMIT,
    score: 0,
    hintsUsed: 0,
    clicks: 0,
    message: 'The storm door slammed shut. Three locks. The tide is rising.',
    objective: 'Search the room. Something here was hidden in plain sight.',
    inventory: [],            // 'brassKey' | 'crank' | 'lens' | 'ironKey' | 'oilCan' | 'log'
    flags: {
      rugLifted: false,
      drawerOpen: false,
      logRead: false,
      clockWound: false,
      lensUsed: false,
      safeOpen: false,
      chainOiled: false,
      chainOpen: false,
      keyTurned: false,
      keypadDone: false,
      catPetted: false,
    },
    panel: null,              // 'log' | 'chart' | 'safe' | 'symbols' | 'doorpad' | 'clock' | 'shelf'
    entry: '',                // digits typed into the open keypad
    symbols: [],              // symbols pressed on the chain padlock
    shake: 0,                 // wrong-code shake timer
    flash: 0,                 // success flash timer
    hover: null,              // hotspot id under the pointer
    focusIndex: -1,           // keyboard-focused hotspot
    particles: [],
    elapsed: 0,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item, label) {
  if (!hasItem(state, item)) {
    state.inventory.push(item);
    state.score += 100;
    spawnSparkles(state, 640, 640, '#ffd98a');
    return label;
  }
  return null;
}

export function spawnSparkles(state, x, y, color) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * (40 + (i % 5) * 22),
      vy: Math.sin(a) * (40 + (i % 3) * 26) - 30,
      life: 0.9, color,
    });
  }
}

export function currentStage(state) {
  const f = state.flags;
  if (state.won) return 'won';
  if (!f.rugLifted) return 'rug';
  if (!f.drawerOpen) return 'drawer';
  if (!f.clockWound) return 'clock';
  if (!f.safeOpen) return 'safe';
  if (!f.chainOpen) return 'chain';
  if (!f.keyTurned) return 'key';
  if (!f.keypadDone) return 'doorpad';
  return 'escape';
}

const HINTS = {
  rug: [
    'One corner of the rug does not lie flat.',
    'Click the curled corner of the rug, lower left of the desk.',
  ],
  drawer: [
    'The brass key is small. So is the desk drawer lock.',
    'Click the desk drawer to unlock it with the brass key.',
  ],
  clock: [
    'Read the tide log, then look at what stopped at 8:54.',
    'Use the crank handle on the wall clock. Something nests inside it.',
  ],
  safe: [
    'The log circles four tide heights. The chart lens confirms them.',
    'Safe code: the circled heights, in log order — 7, 3, 9, 2.',
  ],
  chain: [
    'Oil first: a rusted chain will not take the padlock kindly.',
    'Four books carry tide marks. Their shelf order is the padlock order.',
  ],
  key: [
    'The iron key from the safe fits the door plate.',
    'Click the door keyhole to turn the iron key.',
  ],
  doorpad: [
    'The log: bell at 8:54, tide turns 47 minutes after the bell.',
    '8:54 + 47 minutes = 9:41. Enter 941 on the door keypad.',
  ],
  escape: ['The door is open. Walk out.'],
  won: ['You are already out.'],
};

export function nextHint(state) {
  const stage = currentStage(state);
  const list = HINTS[stage] || HINTS.rug;
  const idx = Math.min(state.hintStage === stage ? state.hintIndex || 0 : 0, list.length - 1);
  state.hintStage = stage;
  state.hintIndex = idx + 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  return list[idx];
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function finalScore(state) {
  return state.score + Math.ceil(state.timeLeft) * 2 - state.hintsUsed * 25;
}

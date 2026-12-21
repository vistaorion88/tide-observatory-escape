// panels.js — zoomed views: the tide log, the star chart through the lens,
// the safe keypad with its dial, the symbol padlock, and the door keypad.
// Each panel declares its buttons so mouse, touch and keyboard agree.

import { rr, circle, label, drawSymbol } from './room-art.js';
import { SYMBOL_ORDER } from './state.js';

export const PANEL = { x: 330, y: 122, w: 620, h: 452 };

export function panelButtons(state) {
  if (!state.panel) return [];
  const p = PANEL;
  const buttons = [{ id: 'close', x: p.x + p.w - 58, y: p.y + 14, w: 44, h: 40, text: '✕' }];
  if (state.panel === 'safe' || state.panel === 'doorpad') {
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
    digits.forEach((d, i) => {
      buttons.push({
        id: 'digit:' + d,
        x: p.x + 330 + (i % 3) * 82,
        y: p.y + 142 + Math.floor(i / 3) * 62,
        w: 70, h: 52, text: d,
      });
    });
  }
  if (state.panel === 'symbols') {
    ['wave', 'moon', 'bell', 'star'].forEach((s, i) => {
      buttons.push({
        id: 'symbol:' + s,
        x: p.x + 62 + i * 132, y: p.y + 210, w: 116, h: 116, text: s,
      });
    });
    buttons.push({ id: 'symbol:clear', x: p.x + 230, y: p.y + 356, w: 160, h: 48, text: 'Clear' });
  }
  return buttons;
}

function panelShell(ctx, title, subtitle) {
  const p = PANEL;
  ctx.fillStyle = 'rgba(5,8,16,0.72)'; ctx.fillRect(0, 62, 1280, 574);
  const shakeX = 0;
  ctx.fillStyle = '#16263a'; rr(ctx, p.x + shakeX, p.y, p.w, p.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; rr(ctx, p.x, p.y, p.w, p.h, 18); ctx.stroke();
  label(ctx, title, p.x + p.w / 2, p.y + 40, 30, '#ffd98a', 'center', '700');
  if (subtitle) label(ctx, subtitle, p.x + p.w / 2, p.y + 74, 17, '#c9d6d2', 'center', '600');
  ctx.fillStyle = '#7a2e35'; rr(ctx, p.x + p.w - 58, p.y + 14, 44, 40, 10); ctx.fill();
  label(ctx, '✕', p.x + p.w - 36, p.y + 35, 20, '#ffffff', 'center', '700');
}

function drawKeypad(ctx, state, title, subtitle, slots, clueLines) {
  panelShell(ctx, title, subtitle);
  const p = PANEL;
  // Dial on the left, turning as digits land.
  const dx = p.x + 150, dy = p.y + 252;
  circle(ctx, dx, dy, 96, '#232a30');
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(dx, dy, 96, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    label(ctx, String(i), dx + Math.cos(a) * 74, dy + Math.sin(a) * 74, 21, '#e8dcc0', 'center', '700');
    ctx.strokeStyle = '#46545f'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx + Math.cos(a) * 88, dy + Math.sin(a) * 88);
    ctx.lineTo(dx + Math.cos(a) * 95, dy + Math.sin(a) * 95);
    ctx.stroke();
  }
  const needle = state.entry.length * 0.9 - Math.PI / 2;
  ctx.strokeStyle = '#ff9a8a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(dx, dy);
  ctx.lineTo(dx + Math.cos(needle) * 62, dy + Math.sin(needle) * 62); ctx.stroke();
  circle(ctx, dx, dy, 15, '#c9a45c');
  label(ctx, 'dial', dx, dy + 126, 16, '#c9d6d2', 'center', '600');
  // Entry display.
  ctx.fillStyle = '#0d2a33'; rr(ctx, p.x + 330, p.y + 96, 226, 44, 9); ctx.fill();
  ctx.strokeStyle = '#7fe8c8'; ctx.lineWidth = 2; rr(ctx, p.x + 330, p.y + 96, 226, 44, 9); ctx.stroke();
  const shown = state.entry.padEnd(slots, '·').split('').join('  ');
  label(ctx, shown, p.x + 443, p.y + 119, 28, '#7fe8c8', 'center', '700');
  panelButtons(state).slice(1).forEach((b) => {
    ctx.fillStyle = b.text === '⏎' ? '#2e6b4f' : b.text === 'C' ? '#7a2e35' : '#2c4356';
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,220,192,0.5)'; ctx.lineWidth = 1.6;
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 1, 26, '#ffffff', 'center', '700');
  });
  clueLines.forEach((line, i) => {
    label(ctx, line, p.x + p.w / 2, p.y + p.h - 26 + i * 26, 17, '#f2e7c9', 'center', '600');
  });
}

export function drawPanel(ctx, state) {
  if (!state.panel) return;
  const p = PANEL;
  ctx.save();
  if (state.shake > 0) ctx.translate(Math.sin(state.shake * 46) * 7 * state.shake, 0);

  if (state.panel === 'log') {
    panelShell(ctx, '📖 THE KEEPER’S TIDE LOG', 'the last page, in a careful hand');
    ctx.fillStyle = '#efe3c2'; rr(ctx, p.x + 70, p.y + 104, p.w - 140, 292, 8); ctx.fill();
    ctx.strokeStyle = '#b8a67e'; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo(p.x + 96, p.y + 150 + i * 28);
      ctx.lineTo(p.x + p.w - 96, p.y + 150 + i * 28); ctx.stroke();
    }
    const ink = '#31424d';
    label(ctx, 'Storm night. Bell rang at 8:54.', p.x + p.w / 2, p.y + 138, 21, ink, 'center', '700');
    label(ctx, 'Tide heights circled, in order:', p.x + p.w / 2, p.y + 182, 20, ink);
    ['7', '3', '9', '2'].forEach((n, i) => {
      const cx = p.x + 210 + i * 68, cy = p.y + 228;
      circle(ctx, cx, cy, 24, '#fff7dd');
      ctx.strokeStyle = '#a33327'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
      label(ctx, n, cx, cy + 1, 28, ink, 'center', '700');
    });
    label(ctx, '“The tide turns 47 minutes after the bell.', p.x + p.w / 2, p.y + 292, 20, ink);
    label(ctx, 'That minute, and no other, opens my door.”', p.x + p.w / 2, p.y + 322, 20, ink);
    label(ctx, 'Shelf order keeps the chain: what the tide marks, in shelf order.', p.x + p.w / 2, p.y + 360, 17, '#6b5a3e');
  }

  if (state.panel === 'chart') {
    panelShell(ctx, '✦ THE KEEPER’S SKY', state.flags.lensUsed
      ? 'through the lens, faint ink wakes over the constellations'
      : 'four constellations. Something is written too faintly to read…');
    ctx.fillStyle = '#101c33'; rr(ctx, p.x + 90, p.y + 104, p.w - 180, 270, 10); ctx.fill();
    const groups = [
      { pts: [[70, 60], [130, 38], [190, 66], [248, 44]], n: '7' },
      { pts: [[70, 150], [132, 122], [190, 154], [252, 128], [310, 158]], n: '3' },
      { pts: [[90, 224], [160, 198], [226, 230]], n: '9' },
      { pts: [[300, 60], [348, 96], [326, 140]], n: '2' },
    ];
    groups.forEach((g) => {
      ctx.strokeStyle = 'rgba(190,214,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath();
      g.pts.forEach((pt, i) => i === 0
        ? ctx.moveTo(p.x + 90 + pt[0], p.y + 104 + pt[1])
        : ctx.lineTo(p.x + 90 + pt[0], p.y + 104 + pt[1]));
      ctx.stroke();
      g.pts.forEach((pt) => circle(ctx, p.x + 90 + pt[0], p.y + 104 + pt[1], 5, '#ffe9a8'));
      if (state.flags.lensUsed) {
        label(ctx, g.n, p.x + 90 + g.pts[0][0] + 26, p.y + 104 + g.pts[0][1] - 22, 30, '#ffd98a', 'center', '700');
      }
    });
    label(ctx, state.flags.lensUsed
      ? 'The same four heights as the log circles: 7 · 3 · 9 · 2'
      : 'A lens would help. The clock sounded… occupied.',
      p.x + p.w / 2, p.y + p.h - 40, 18, '#f2e7c9', 'center', '600');
  }

  if (state.panel === 'shelf') {
    panelShell(ctx, '📚 THE TIDE-MARKED BOOKS', 'four spines carry the keeper’s marks, in shelf order');
    const books = [
      { s: 'wave', c: '#24505e', t: 'Swell' },
      { s: 'moon', c: '#7a2e35', t: 'Moonrise' },
      { s: 'bell', c: '#8a5a24', t: 'The Bell' },
      { s: 'star', c: '#33513a', t: 'Starfall' },
    ];
    books.forEach((b, i) => {
      const bx = p.x + 78 + i * 122;
      ctx.fillStyle = b.c; rr(ctx, bx, p.y + 140, 96, 220, 8); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4; rr(ctx, bx, p.y + 140, 96, 220, 8); ctx.stroke();
      drawSymbol(ctx, b.s, bx + 48, p.y + 216, 26, '#ffd98a');
      label(ctx, b.t, bx + 48, p.y + 292, 18, '#f2e7c9', 'center', '700');
      label(ctx, String(i + 1), bx + 48, p.y + 330, 20, '#c9d6d2', 'center', '700');
    });
    label(ctx, 'Wave → Moon → Bell → Star. The chain padlock may agree.',
      p.x + p.w / 2, p.y + p.h - 40, 18, '#f2e7c9', 'center', '600');
  }

  if (state.panel === 'safe') {
    drawKeypad(ctx, state, '🔐 WALL SAFE — KEYPAD + DIAL',
      'four digits. The room already told you them, twice.', 4,
      ['Circled in the log, inked on the chart: the tide heights, in order.']);
  }

  if (state.panel === 'doorpad') {
    drawKeypad(ctx, state, '🌊 DOOR KEYPAD — THE TURNING TIDE',
      'three digits: the minute the tide turns', 3,
      ['Bell 8:54. The log: the tide turns 47 minutes after the bell.']);
  }

  if (state.panel === 'symbols') {
    panelShell(ctx, '⛓ THE CHAIN PADLOCK', 'press the four tide marks in shelf order');
    // Progress pips.
    for (let i = 0; i < 4; i++) {
      const cx = p.x + p.w / 2 - 84 + i * 56, cy = p.y + 130;
      circle(ctx, cx, cy, 22, state.symbols[i] ? '#2e6b4f' : '#232a30');
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
      if (state.symbols[i]) drawSymbol(ctx, state.symbols[i], cx, cy, 11, '#ffffff');
      else label(ctx, '?', cx, cy + 1, 18, '#8d979f', 'center', '700');
    }
    panelButtons(state).slice(1, 5).forEach((b) => {
      ctx.fillStyle = '#2c4356'; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4; rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
      drawSymbol(ctx, b.text, b.x + b.w / 2, b.y + 44, 27, '#ffd98a');
      label(ctx, b.text.toUpperCase(), b.x + b.w / 2, b.y + 92, 17, '#f2e7c9', 'center', '700');
    });
    const clear = panelButtons(state)[5];
    ctx.fillStyle = '#7a2e35'; rr(ctx, clear.x, clear.y, clear.w, clear.h, 10); ctx.fill();
    label(ctx, 'Clear', clear.x + clear.w / 2, clear.y + 25, 19, '#ffffff', 'center', '700');
    label(ctx, 'Hint in the room: ' + SYMBOL_ORDER.length + ' marked books, one shelf.',
      p.x + p.w / 2, p.y + p.h - 24, 16, '#c9d6d2', 'center', '600');
  }

  ctx.restore();
}

export function drawEndOverlay(ctx, state) {
  if (!state.won && !state.lost) return;
  ctx.fillStyle = state.won ? 'rgba(20,32,24,0.55)' : 'rgba(8,14,28,0.78)';
  ctx.fillRect(0, 62, 1280, 574);
  const p = { x: 330, y: 170, w: 620, h: 330 };
  ctx.fillStyle = '#16263a'; rr(ctx, p.x, p.y, p.w, p.h, 20); ctx.fill();
  ctx.strokeStyle = state.won ? '#9fd8a8' : '#7fd0e8'; ctx.lineWidth = 3.4;
  rr(ctx, p.x, p.y, p.w, p.h, 20); ctx.stroke();
  if (state.won) {
    label(ctx, '🌅 YOU ESCAPED!', 640, p.y + 62, 38, '#ffd98a', 'center', '700');
    label(ctx, 'Chain, key and turning tide — every lock answered by the room itself.',
      640, p.y + 112, 18, '#e8dcc0');
    label(ctx, 'Time to spare: ' + Math.ceil(state.timeLeft) + 's    Hints: ' + state.hintsUsed +
      '    Clicks: ' + state.clicks, 640, p.y + 162, 19, '#c9d6d2', 'center', '600');
    label(ctx, 'FINAL SCORE  ' + state.finalScore, 640, p.y + 222, 36, '#9fd8a8', 'center', '700');
    label(ctx, 'Press R or Restart to play again — beat your tide.', 640, p.y + 282, 17, '#c9d6d2');
  } else {
    label(ctx, '🌊 THE TIDE REACHED THE DOOR', 640, p.y + 70, 32, '#bfe3f2', 'center', '700');
    label(ctx, 'The observatory keeps its keeper’s secret one more night.',
      640, p.y + 126, 19, '#e8dcc0');
    label(ctx, 'Score ' + state.score + ' — the hints remember where you stalled.',
      640, p.y + 182, 19, '#c9d6d2', 'center', '600');
    label(ctx, 'Press R or Restart and read the room again.', 640, p.y + 252, 18, '#ffd98a', 'center', '700');
  }
}

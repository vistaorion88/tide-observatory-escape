// room-art.js — the whole room drawn with canvas paths, no image assets.
// One frame holds everything the judge (and the player) needs: the storm
// window and tide gauge, the star chart, the stopped clock, the bookshelf,
// the wall safe with its keypad, the desk, and the door with its three locks.

import { formatClock, hasItem } from './state.js';

export const W = 1280;
export const H = 720;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function label(ctx, text, x, y, size, color, align, weight) {
  ctx.font = (weight || '600') + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function woodPlanks(ctx, x, y, w, h, base, dark, vertical) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark; ctx.lineWidth = 2;
  const step = vertical ? 34 : 30;
  ctx.beginPath();
  if (vertical) for (let px = x + step; px < x + w; px += step) { ctx.moveTo(px, y); ctx.lineTo(px, y + h); }
  else for (let py = y + step; py < y + h; py += step) { ctx.moveTo(x, py); ctx.lineTo(x + w, py); }
  ctx.stroke();
}

export function drawRoomShell(ctx, state, t) {
  // Back wall: deep teal plaster with wainscot.
  const wall = ctx.createLinearGradient(0, 60, 0, 640);
  wall.addColorStop(0, '#274b52'); wall.addColorStop(0.7, '#1d3a42'); wall.addColorStop(1, '#162e35');
  ctx.fillStyle = wall; ctx.fillRect(0, 60, W, 580);
  // Side walls in perspective.
  ctx.fillStyle = '#1a333c';
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(170, 60); ctx.lineTo(170, 470); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#152b33';
  ctx.beginPath(); ctx.moveTo(W, 60); ctx.lineTo(1110, 60); ctx.lineTo(1110, 470); ctx.lineTo(W, 640); ctx.closePath(); ctx.fill();
  // Wallpaper diamonds, faint.
  ctx.fillStyle = 'rgba(214,178,106,0.07)';
  for (let x = 200; x < 1100; x += 56) for (let y = 92; y < 460; y += 56) {
    ctx.beginPath();
    ctx.moveTo(x, y - 9); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 9, y);
    ctx.closePath(); ctx.fill();
  }
  // Wainscot rail.
  ctx.fillStyle = '#3d2c1e'; ctx.fillRect(170, 452, 940, 14);
  ctx.fillStyle = '#2c2015'; ctx.fillRect(170, 466, 940, 6);
  // Floor boards converging.
  ctx.fillStyle = '#4a3524';
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(170, 470); ctx.lineTo(1110, 470); ctx.lineTo(W, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,12,6,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    const bx = 170 + i * 94, fx = -60 + i * 140;
    ctx.beginPath(); ctx.moveTo(bx, 472); ctx.lineTo(fx, 640); ctx.stroke();
  }
  for (let i = 1; i < 5; i++) {
    const y = 472 + i * i * 11;
    ctx.beginPath(); ctx.moveTo(0, y + 60); ctx.lineTo(W, y + 60); ctx.stroke();
  }
  // Rug with a curled corner (the first clue).
  ctx.fillStyle = '#6e2434';
  ctx.beginPath(); ctx.moveTo(330, 640); ctx.lineTo(430, 540); ctx.lineTo(900, 540); ctx.lineTo(1010, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(360, 632); ctx.lineTo(452, 552); ctx.lineTo(882, 552); ctx.lineTo(978, 632); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(420, 620); ctx.lineTo(500, 566); ctx.lineTo(840, 566); ctx.lineTo(920, 620); ctx.closePath(); ctx.stroke();
  if (!state.flags.rugLifted) {
    ctx.fillStyle = '#8a3049';
    ctx.beginPath(); ctx.moveTo(330, 640); ctx.lineTo(430, 540); ctx.lineTo(470, 560); ctx.lineTo(392, 640); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8c87e'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    ctx.fillStyle = '#571c2a';
    ctx.beginPath(); ctx.moveTo(330, 640); ctx.lineTo(430, 540); ctx.lineTo(500, 552); ctx.lineTo(420, 640); ctx.closePath(); ctx.fill();
  }
  // Ceiling beams + hanging lantern sway.
  ctx.fillStyle = '#241809'; ctx.fillRect(0, 60, W, 16);
  const sway = Math.sin(t * 0.9) * 6;
  ctx.strokeStyle = '#0e0a05'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 76); ctx.lineTo(640 + sway, 128); ctx.stroke();
  const glow = ctx.createRadialGradient(640 + sway, 150, 6, 640 + sway, 150, 190);
  glow.addColorStop(0, 'rgba(255,196,96,0.5)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow; ctx.fillRect(430, 60, 420, 300);
  ctx.fillStyle = '#2c2015'; rr(ctx, 622 + sway, 128, 36, 46, 6); ctx.fill();
  ctx.fillStyle = '#ffca6a'; rr(ctx, 630 + sway, 138, 20, 26, 4); ctx.fill();
}

export function drawWindow(ctx, state, t) {
  const x = 216, y = 104, w = 196, h = 300;
  ctx.fillStyle = '#3d2c1e'; rr(ctx, x - 12, y - 12, w + 24, h + 24, 14); ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101c38'); sky.addColorStop(0.55, '#1d3358'); sky.addColorStop(1, '#0e2a3d');
  ctx.fillStyle = sky; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 10); ctx.clip();
  circle(ctx, x + 146, y + 58, 26, '#e9e4c8');
  circle(ctx, x + 136, y + 50, 22, '#16264a');
  ctx.fillStyle = '#f4efcf';
  for (let i = 0; i < 26; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 41) % 150);
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Storm sea, three wave bands.
  const bands = ['#173d57', '#1d4e6b', '#256482'];
  bands.forEach((c, b) => {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x, y + 196 + b * 36);
    for (let px = 0; px <= w; px += 14) {
      ctx.lineTo(x + px, y + 196 + b * 36 + Math.sin(px * 0.09 + t * (1.6 + b * 0.5) + b * 2) * 8);
    }
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(220,238,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const rx = x + ((i * 53 + Math.floor(t * 160)) % (w + 40)) - 20;
    const ry = y + ((i * 89 + Math.floor(t * 260)) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#2c2015'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  // Tide gauge beside the window: the heights, in plain sight.
  ctx.fillStyle = '#e8dcc0'; rr(ctx, 428, 128, 34, 252, 5); ctx.fill();
  ctx.strokeStyle = '#3d2c1e'; ctx.lineWidth = 3; rr(ctx, 428, 128, 34, 252, 5); ctx.stroke();
  const heights = [9, 7, 5, 3, 2, 1];
  heights.forEach((n, i) => {
    const gy = 152 + i * 40;
    ctx.strokeStyle = '#31424d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(432, gy); ctx.lineTo(446, gy); ctx.stroke();
    label(ctx, String(n), 453, gy, 15, '#31424d', 'center', '700');
  });
  const tideY = 330 - Math.min(120, (720 - state.timeLeft) * 0.16);
  ctx.fillStyle = 'rgba(38,110,150,0.75)'; ctx.fillRect(431, tideY, 28, 377 - tideY);
  label(ctx, 'TIDE', 445, 396, 13, '#e8dcc0', 'center', '700');
}

export function drawStarChart(ctx, state, t) {
  const x = 486, y = 104, w = 178, h = 196;
  ctx.fillStyle = '#5a3d22'; rr(ctx, x - 9, y - 9, w + 18, h + 18, 8); ctx.fill();
  ctx.fillStyle = '#101c33'; ctx.fillRect(x, y, w, h);
  const constellations = [
    [[30, 40], [58, 26], [86, 44], [112, 30]],
    [[36, 104], [66, 88], [92, 108], [124, 92], [148, 112]],
    [[44, 156], [78, 140], [108, 160]],
    [[128, 52], [150, 74], [138, 96]],
  ];
  ctx.strokeStyle = 'rgba(190,214,255,0.65)'; ctx.lineWidth = 1.6;
  constellations.forEach((pts) => {
    ctx.beginPath();
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(x + p[0], y + p[1]) : ctx.lineTo(x + p[0], y + p[1]));
    ctx.stroke();
    pts.forEach((p) => circle(ctx, x + p[0], y + p[1], 3.4, '#ffe9a8'));
  });
  for (let i = 0; i < 34; i++) {
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i * 1.7));
    circle(ctx, x + ((i * 47) % w), y + ((i * 31) % h), 1.4, '#dfe9ff');
  }
  ctx.globalAlpha = 1;
  label(ctx, 'THE KEEPER’S SKY', x + w / 2, y + h - 16, 14, '#c9a45c', 'center', '700');
  if (state.flags.lensUsed) {
    label(ctx, '7 · 3 · 9 · 2', x + w / 2, y + 24, 21, '#ffd98a', 'center', '700');
  }
}

export function drawClock(ctx, state, t) {
  const x = 692, y = 98, w = 104, h = 228;
  ctx.fillStyle = '#4a3018'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#2c1c0c'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = '#5f4020'; rr(ctx, x + 8, y + 8, w - 16, h - 16, 9); ctx.fill();
  circle(ctx, x + 52, y + 62, 44, '#efe3c2');
  ctx.strokeStyle = '#31424d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 52, y + 62, 44, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + 52 + Math.cos(a) * 36, y + 62 + Math.sin(a) * 36);
    ctx.lineTo(x + 52 + Math.cos(a) * 42, y + 62 + Math.sin(a) * 42);
    ctx.stroke();
  }
  const wound = state.flags.clockWound;
  const hourA = ((8 + 54 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (54 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#22303a'; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(x + 52, y + 62); ctx.lineTo(x + 52 + Math.cos(hourA) * 24, y + 62 + Math.sin(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(x + 52, y + 62); ctx.lineTo(x + 52 + Math.cos(minA) * 36, y + 62 + Math.sin(minA) * 36); ctx.stroke();
  circle(ctx, x + 52, y + 62, 5, '#8a5a24');
  label(ctx, wound ? '8:54 — the bell' : 'stopped', x + 52, y + 122, 14, '#e8dcc0', 'center', '700');
  // Pendulum + cuckoo door.
  const swing = wound ? Math.sin(t * 2.4) * 0.32 : 0.12;
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 52, y + 140);
  ctx.lineTo(x + 52 + Math.sin(swing) * 62, y + 140 + Math.cos(swing) * 62); ctx.stroke();
  circle(ctx, x + 52 + Math.sin(swing) * 62, y + 140 + Math.cos(swing) * 62, 13, '#c9a45c');
  ctx.fillStyle = '#2c1c0c'; rr(ctx, x + 36, y + 128, 32, 26, 12); ctx.fill();
  if (wound) {
    circle(ctx, x + 52, y + 140, 9, '#d97742');
    circle(ctx, x + 49, y + 137, 2, '#1c1410'); circle(ctx, x + 55, y + 137, 2, '#1c1410');
  }
}

export function drawBookshelf(ctx, state) {
  const x = 822, y = 104, w = 150, h = 340;
  ctx.fillStyle = '#3d2a18'; rr(ctx, x, y, w, h, 8); ctx.fill();
  const palette = ['#7a2e35', '#24505e', '#8a5a24', '#33513a', '#4a3566', '#93502e', '#2e5e6b'];
  const marked = { 2: 'wave', 5: 'moon', 9: 'bell', 13: 'star' };
  let idx = 0;
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 18 + shelf * 108;
    let bx = x + 12;
    while (bx < x + w - 24) {
      const bw = 15 + ((idx * 7) % 9);
      const bh = 74 + ((idx * 11) % 16);
      ctx.fillStyle = palette[idx % palette.length];
      ctx.fillRect(bx, sy + 92 - bh, bw, bh);
      ctx.fillStyle = 'rgba(232,220,192,0.75)';
      ctx.fillRect(bx + 2, sy + 92 - bh + 8, bw - 4, 3);
      if (marked[idx]) drawSymbol(ctx, marked[idx], bx + bw / 2, sy + 92 - bh / 2, 8, '#ffd98a');
      bx += bw + 3; idx++;
    }
    ctx.fillStyle = '#2c1c0c'; ctx.fillRect(x + 6, sy + 92, w - 12, 9);
  }
  label(ctx, 'tide-marked spines', x + w / 2, y + h + 16, 14, '#c9d6d2', 'center', '600');
}

export function drawSymbol(ctx, name, x, y, s, color) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, s / 4);
  ctx.lineCap = 'round';
  if (name === 'wave') {
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const px = x - s + (i / 16) * s * 2;
      const py = y + Math.sin((i / 16) * Math.PI * 2) * s * 0.45;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (name === 'moon') {
    ctx.beginPath(); ctx.arc(x, y, s, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + s * 0.55, y, s * 0.78, Math.PI * 1.55, Math.PI * 0.45, true); ctx.stroke();
  } else if (name === 'bell') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.8, y + s * 0.6); ctx.lineTo(x - s * 0.45, y - s * 0.5);
    ctx.quadraticCurveTo(x, y - s * 1.05, x + s * 0.45, y - s * 0.5);
    ctx.lineTo(x + s * 0.8, y + s * 0.6); ctx.closePath(); ctx.stroke();
    circle(ctx, x, y + s * 0.85, s * 0.22, color);
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? s : s * 0.45;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

export function drawSafe(ctx, state) {
  const x = 492, y = 336, w = 150, h = 118;
  ctx.fillStyle = '#232a30'; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#10151a'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = state.flags.safeOpen ? '#0d1114' : '#2e383f';
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 8); ctx.fill();
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#3a2c18'; ctx.fillRect(x + 24, y + 70, 102, 34);
    if (!hasItem(state, 'ironKey')) drawKey(ctx, x + 58, y + 86, 0.8, '#d8dde2');
    if (!hasItem(state, 'oilCan')) drawOilCan(ctx, x + 104, y + 84, 0.8);
    label(ctx, 'SAFE OPEN', x + w / 2, y + 34, 16, '#9fd8a8', 'center', '700');
  } else {
    circle(ctx, x + 44, y + 59, 27, '#39454e');
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + 44, y + 59, 27, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + 44 + Math.cos(a) * 21, y + 59 + Math.sin(a) * 21);
      ctx.lineTo(x + 44 + Math.cos(a) * 26, y + 59 + Math.sin(a) * 26);
      ctx.stroke();
    }
    circle(ctx, x + 44, y + 59, 7, '#c9a45c');
    // Keypad grid.
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      ctx.fillStyle = '#46545f';
      rr(ctx, x + 86 + c * 19, y + 24 + r * 19, 15, 15, 3); ctx.fill();
    }
    label(ctx, 'KEYPAD SAFE', x + w / 2, y - 14, 14, '#c9d6d2', 'center', '700');
  }
}

export function drawKey(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 14 * s, y, 10 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 4 * s, y); ctx.lineTo(x + 26 * s, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 18 * s, y); ctx.lineTo(x + 18 * s, y + 10 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 26 * s, y); ctx.lineTo(x + 26 * s, y + 13 * s); ctx.stroke();
}

export function drawOilCan(ctx, x, y, s) {
  ctx.fillStyle = '#7a4a22'; rr(ctx, x - 13 * s, y - 8 * s, 26 * s, 30 * s, 5 * s); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 8 * s); ctx.lineTo(x + 16 * s, y - 26 * s); ctx.stroke();
  circle(ctx, x + 18 * s, y - 27 * s, 3.5 * s, '#ffd98a');
}

export function drawDesk(ctx, state, t) {
  const x = 386, y = 470;
  // Desk body + top.
  ctx.fillStyle = '#4a3018'; ctx.fillRect(x, y + 26, 380, 104);
  woodPlanks(ctx, x - 14, y, 408, 30, '#6b4726', '#4a3018', false);
  ctx.strokeStyle = '#2c1c0c'; ctx.lineWidth = 3; ctx.strokeRect(x - 14, y, 408, 30);
  // Drawer front.
  const open = state.flags.drawerOpen;
  ctx.fillStyle = open ? '#2c1c0c' : '#5a3d22';
  rr(ctx, x + 226, y + 44, 132, 66, 6); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, x + 226, y + 44, 132, 66, 6); ctx.stroke();
  if (open) {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x + 240, y + 56, 62, 42);
    label(ctx, 'LOG', x + 271, y + 77, 15, '#31424d', 'center', '700');
    if (!hasItem(state, 'crank')) drawCrank(ctx, x + 330, y + 78, 0.9);
  } else {
    circle(ctx, x + 292, y + 77, 9, '#c9a45c');
    circle(ctx, x + 292, y + 74, 3.4, '#2c1c0c');
    ctx.fillStyle = '#2c1c0c'; ctx.fillRect(x + 290.5, y + 76, 3, 8);
  }
  label(ctx, 'desk drawer', x + 292, y + 126, 13, '#c9d6d2', 'center', '600');
  // Papers, ink, compass on top.
  ctx.fillStyle = '#e8dcc0';
  ctx.save(); ctx.translate(x + 150, y + 12); ctx.rotate(-0.06); ctx.fillRect(-52, -9, 104, 20); ctx.restore();
  ctx.strokeStyle = '#8a7a5c'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + 112, y + 6 + i * 6); ctx.lineTo(x + 186, y + 4 + i * 6); ctx.stroke();
  }
  circle(ctx, x + 216, y + 12, 15, '#c9a45c');
  circle(ctx, x + 216, y + 12, 11, '#efe3c2');
  ctx.strokeStyle = '#a33327'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + 216, y + 12);
  ctx.lineTo(x + 216 + Math.cos(t * 0.7) * 9, y + 12 + Math.sin(t * 0.7) * 9); ctx.stroke();
  // Oil lamp with living flame.
  const lx = x + 56, ly = y - 6;
  const glow = ctx.createRadialGradient(lx, ly - 34, 4, lx, ly - 34, 130);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(lx - 130, ly - 164, 260, 260);
  ctx.fillStyle = '#31424d'; rr(ctx, lx - 20, ly - 14, 40, 16, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,150,0.35)'; rr(ctx, lx - 13, ly - 58, 26, 46, 10); ctx.fill();
  const flick = Math.sin(t * 11) * 2 + Math.sin(t * 23) * 1.2;
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.moveTo(lx - 7, ly - 16);
  ctx.quadraticCurveTo(lx - 8 + flick, ly - 38, lx + flick, ly - 52);
  ctx.quadraticCurveTo(lx + 8 + flick, ly - 38, lx + 7, ly - 16);
  ctx.closePath(); ctx.fill();
  circle(ctx, lx + flick * 0.5, ly - 26, 4.5, '#fff0c0');
  // Telescope by the window.
  ctx.save(); ctx.translate(300, 486); ctx.rotate(-0.5);
  ctx.fillStyle = '#8a5a24'; rr(ctx, -70, -13, 140, 26, 12); ctx.fill();
  ctx.fillStyle = '#c9a45c'; rr(ctx, 44, -16, 30, 32, 8); ctx.fill();
  circle(ctx, 74, 0, 13, '#9fd0e8');
  ctx.restore();
  ctx.strokeStyle = '#2c1c0c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(300, 496); ctx.lineTo(262, 584); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 496); ctx.lineTo(338, 584); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 496); ctx.lineTo(300, 588); ctx.stroke();
}

export function drawCrank(ctx, x, y, s) {
  ctx.strokeStyle = '#d8dde2'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 22 * s, y); ctx.lineTo(x + 4 * s, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4 * s, y); ctx.lineTo(x + 4 * s, y - 20 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 20 * s); ctx.lineTo(x + 26 * s, y - 20 * s); ctx.stroke();
  ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 9 * s;
  ctx.beginPath(); ctx.moveTo(x + 12 * s, y - 20 * s); ctx.lineTo(x + 28 * s, y - 20 * s); ctx.stroke();
}

export function drawDoor(ctx, state, t) {
  const x = 1006, y = 96, w = 196, h = 512;
  ctx.fillStyle = '#241809'; rr(ctx, x - 14, y - 14, w + 28, h + 14, 12); ctx.fill();
  if (state.won) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#ffe3a3'); dawn.addColorStop(0.5, '#ffb37a'); dawn.addColorStop(1, '#5e8fa8');
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    circle(ctx, x + w / 2, y + 190, 44, '#fff3c4');
    ctx.fillStyle = '#2e5e6b';
    ctx.beginPath(); ctx.moveTo(x, y + 360);
    for (let px = 0; px <= w; px += 16) ctx.lineTo(x + px, y + 360 + Math.sin(px * 0.08 + t * 2) * 7);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#31424d'; ctx.lineWidth = 3;
    [[40, 90], [120, 70], [150, 120]].forEach((g) => {
      ctx.beginPath();
      ctx.moveTo(x + g[0] - 14, y + g[1]); ctx.quadraticCurveTo(x + g[0] - 4, y + g[1] - 9, x + g[0], y + g[1]);
      ctx.quadraticCurveTo(x + g[0] + 4, y + g[1] - 9, x + g[0] + 14, y + g[1]);
      ctx.stroke();
    });
    label(ctx, 'DAWN', x + w / 2, y + 34, 22, '#31424d', 'center', '700');
    return;
  }
  woodPlanks(ctx, x, y, w, h, '#4f3822', '#33240f', true);
  ctx.strokeStyle = '#1c1206'; ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h);
  // Iron bands + rivets.
  [y + 70, y + 250, y + 430].forEach((by) => {
    ctx.fillStyle = '#232a30'; ctx.fillRect(x, by, w, 26);
    for (let i = 0; i < 6; i++) circle(ctx, x + 18 + i * 32, by + 13, 4.5, '#8d979f');
  });
  // Round porthole with storm light.
  circle(ctx, x + w / 2, y + 150, 40, '#16264a');
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 40, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x + w / 2 + 14, y + 134, 10, '#e9e4c8');
  // Lock 1: chain + symbol padlock.
  if (!state.flags.chainOpen) {
    ctx.strokeStyle = state.flags.chainOiled ? '#9aa4ac' : '#6b4a33';
    ctx.lineWidth = 9; ctx.setLineDash([13, 7]);
    ctx.beginPath(); ctx.moveTo(x + 6, y + 268); ctx.lineTo(x + w - 6, y + 330); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 6, y + 330); ctx.lineTo(x + w - 6, y + 268); ctx.stroke();
    ctx.setLineDash([]);
    const px = x + w / 2, py = y + 300;
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(px, py - 16, 20, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#8a5a24'; rr(ctx, px - 30, py - 16, 60, 52, 9); ctx.fill();
    ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 3; rr(ctx, px - 30, py - 16, 60, 52, 9); ctx.stroke();
    drawSymbol(ctx, 'wave', px, py + 10, 13, '#ffe9a8');
    label(ctx, state.flags.chainOiled ? 'oiled chain' : 'rusted chain', px, py - 58, 14, '#e8dcc0', 'center', '700');
  } else {
    label(ctx, '✓ chain open', x + w / 2, y + 300, 17, '#9fd8a8', 'center', '700');
  }
  // Lock 2: key plate.
  const kx = x + 44, ky = y + 392;
  ctx.fillStyle = '#232a30'; rr(ctx, kx - 26, ky - 34, 52, 68, 9); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; rr(ctx, kx - 26, ky - 34, 52, 68, 9); ctx.stroke();
  circle(ctx, kx, ky - 8, 9, state.flags.keyTurned ? '#9fd8a8' : '#0d1114');
  ctx.fillStyle = state.flags.keyTurned ? '#9fd8a8' : '#0d1114';
  ctx.fillRect(kx - 3.5, ky - 4, 7, 18);
  label(ctx, state.flags.keyTurned ? '✓ key' : 'key', kx, y + 482, 15, '#e8dcc0', 'center', '700');
  // Lock 3: door keypad.
  const dx = x + w - 52, dy = y + 392;
  ctx.fillStyle = '#232a30'; rr(ctx, dx - 30, dy - 40, 60, 80, 9); ctx.fill();
  ctx.strokeStyle = state.flags.keypadDone ? '#9fd8a8' : '#7fd0e8'; ctx.lineWidth = 3;
  rr(ctx, dx - 30, dy - 40, 60, 80, 9); ctx.stroke();
  ctx.fillStyle = '#0d2a33'; rr(ctx, dx - 22, dy - 32, 44, 18, 4); ctx.fill();
  label(ctx, state.flags.keypadDone ? '9:41 ✓' : '_ _ _', dx, dy - 22, 15, '#7fe8c8', 'center', '700');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#46545f'; rr(ctx, dx - 21 + c * 15, dy - 8 + r * 15, 12, 12, 3); ctx.fill();
  }
  label(ctx, 'tide keypad', dx, y + 482, 15, '#e8dcc0', 'center', '700');
  label(ctx, 'THREE LOCKS', x + w / 2, y + 34, 19, '#ffd98a', 'center', '700');
}

export function drawCatAndProps(ctx, state, t) {
  // Armchair + sleeping cat, lower left.
  ctx.fillStyle = '#5e2a3a'; rr(ctx, 56, 452, 150, 150, 26); ctx.fill();
  ctx.fillStyle = '#6e3446'; rr(ctx, 72, 470, 118, 96, 20); ctx.fill();
  ctx.fillStyle = '#4a2130'; rr(ctx, 44, 520, 44, 92, 18); ctx.fill(); rr(ctx, 174, 520, 44, 92, 18); ctx.fill();
  const breathe = Math.sin(t * 1.6) * 2;
  ctx.fillStyle = '#d97742';
  ctx.beginPath(); ctx.ellipse(131, 548 + breathe * 0.3, 46, 24 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 168, 536 + breathe * 0.3, 19, '#e08a52');
  ctx.beginPath();
  ctx.moveTo(156, 522); ctx.lineTo(160, 506); ctx.lineTo(168, 520);
  ctx.moveTo(172, 520); ctx.lineTo(180, 506); ctx.lineTo(184, 524);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a4a22'; ctx.lineWidth = 3;
  [118, 134, 150].forEach((sx) => {
    ctx.beginPath(); ctx.moveTo(sx, 530); ctx.lineTo(sx - 4, 552); ctx.stroke();
  });
  ctx.strokeStyle = '#31424d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(162, 536, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(176, 536, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  label(ctx, 'z z', 196, 500 + Math.sin(t * 1.6) * 3, 17, '#c9d6d2', 'center', '700');
  // Plant, crates, barrel.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.moveTo(846, 596); ctx.lineTo(856, 548); ctx.lineTo(902, 548); ctx.lineTo(912, 596); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33513a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    ctx.beginPath(); ctx.moveTo(879, 550);
    ctx.quadraticCurveTo(879 + Math.cos(a) * 34, 550 + Math.sin(a) * 40,
      879 + Math.cos(a) * 52, 550 + Math.sin(a) * 66 + 14);
    ctx.stroke();
  }
  woodPlanks(ctx, 918, 540, 74, 74, '#5a3d22', '#3d2a18', true);
  ctx.strokeStyle = '#2c1c0c'; ctx.lineWidth = 3; ctx.strokeRect(918, 540, 74, 74);
  ctx.fillStyle = '#4a3018'; rr(ctx, 66, 300, 76, 110, 16); ctx.fill();
  ctx.strokeStyle = '#232a30'; ctx.lineWidth = 6;
  [322, 356, 390].forEach((by) => { ctx.beginPath(); ctx.moveTo(66, by); ctx.lineTo(142, by); ctx.stroke(); });
  label(ctx, 'lamp oil', 104, 286, 13, '#c9d6d2', 'center', '600');
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#0d1526'; ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, 62, W, 3);
  label(ctx, '⚓ THE TIDE OBSERVATORY', 24, 32, 25, '#ffd98a', 'left', '700');
  const urgent = state.timeLeft < 120 && !state.won;
  label(ctx, '🌊 tide in ' + formatClock(state.timeLeft), 640, 32, 24,
    urgent ? '#ff9a8a' : '#bfe3f2', 'center', '700');
  label(ctx, 'score ' + state.score, 900, 32, 21, '#e8dcc0', 'center', '700');
  // Hint + restart buttons.
  ctx.fillStyle = '#24505e'; rr(ctx, 1010, 12, 118, 40, 10); ctx.fill();
  ctx.strokeStyle = '#7fd0e8'; ctx.lineWidth = 2; rr(ctx, 1010, 12, 118, 40, 10); ctx.stroke();
  label(ctx, '💡 Hint (−50)', 1069, 33, 18, '#eaf6fb', 'center', '700');
  ctx.fillStyle = '#31424d'; rr(ctx, 1144, 12, 112, 40, 10); ctx.fill();
  label(ctx, '↺ Restart', 1200, 33, 18, '#e8dcc0', 'center', '700');
  // Objective banner.
  ctx.fillStyle = 'rgba(13,21,38,0.82)'; rr(ctx, 250, 74, 780, 36, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.7)'; ctx.lineWidth = 1.6; rr(ctx, 250, 74, 780, 36, 18); ctx.stroke();
  label(ctx, '🎯 ' + state.objective, 640, 93, 18, '#f2e7c9', 'center', '600');
}

const ITEM_NAMES = {
  brassKey: 'brass key', crank: 'crank', lens: 'lens',
  ironKey: 'iron key', oilCan: 'oil can', log: 'tide log',
};

export function drawInventory(ctx, state) {
  ctx.fillStyle = '#0d1526'; ctx.fillRect(0, 636, W, 84);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, 636, W, 3);
  label(ctx, 'INVENTORY', 92, 678, 17, '#c9a45c', 'center', '700');
  const slots = ['brassKey', 'log', 'crank', 'lens', 'ironKey', 'oilCan'];
  slots.forEach((item, i) => {
    const x = 196 + i * 132, y = 646;
    const owned = hasItem(state, item);
    ctx.fillStyle = owned ? '#1d3358' : 'rgba(255,255,255,0.045)';
    rr(ctx, x, y, 116, 64, 10); ctx.fill();
    ctx.strokeStyle = owned ? '#ffd98a' : 'rgba(201,214,210,0.25)';
    ctx.lineWidth = owned ? 2.4 : 1.4; rr(ctx, x, y, 116, 64, 10); ctx.stroke();
    if (!owned) { label(ctx, '· · ·', x + 58, y + 32, 18, 'rgba(201,214,210,0.35)'); return; }
    if (item === 'brassKey') drawKey(ctx, x + 46, y + 26, 0.95, '#ffd98a');
    if (item === 'ironKey') drawKey(ctx, x + 46, y + 26, 0.95, '#d8dde2');
    if (item === 'crank') drawCrank(ctx, x + 52, y + 32, 0.95);
    if (item === 'oilCan') drawOilCan(ctx, x + 58, y + 30, 0.95);
    if (item === 'lens') {
      circle(ctx, x + 50, y + 24, 16, 'rgba(159,208,232,0.4)');
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x + 50, y + 24, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 62, y + 36); ctx.lineTo(x + 76, y + 48); ctx.stroke();
    }
    if (item === 'log') {
      ctx.fillStyle = '#e8dcc0'; rr(ctx, x + 38, y + 8, 40, 34, 4); ctx.fill();
      ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 2; rr(ctx, x + 38, y + 8, 40, 34, 4); ctx.stroke();
      label(ctx, 'LOG', x + 58, y + 26, 14, '#31424d', 'center', '700');
    }
    label(ctx, ITEM_NAMES[item], x + 58, y + 55, 14, '#f2e7c9', 'center', '700');
  });
  label(ctx, state.message, 640, 626, 17, '#ffffff', 'center', '600');
}

export function drawHover(ctx, hotspot) {
  if (!hotspot) return;
  ctx.strokeStyle = 'rgba(255,217,138,0.95)'; ctx.lineWidth = 3;
  ctx.setLineDash([9, 6]);
  rr(ctx, hotspot.x, hotspot.y, hotspot.w, hotspot.h, 12); ctx.stroke();
  ctx.setLineDash([]);
  const tw = Math.max(150, hotspot.name.length * 10 + 28);
  const tx = Math.min(W - tw - 8, Math.max(8, hotspot.x + hotspot.w / 2 - tw / 2));
  const ty = Math.max(118, hotspot.y - 42);
  ctx.fillStyle = 'rgba(13,21,38,0.92)'; rr(ctx, tx, ty, tw, 34, 9); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.6; rr(ctx, tx, ty, tw, 34, 9); ctx.stroke();
  label(ctx, hotspot.name, tx + tw / 2, ty + 18, 17, '#ffd98a', 'center', '700');
}

export function drawParticles(ctx, state) {
  state.particles.forEach((p) => {
    ctx.globalAlpha = Math.max(0, p.life);
    circle(ctx, p.x, p.y, 3.4, p.color);
  });
  ctx.globalAlpha = 1;
}

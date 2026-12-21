// main.js — input (mouse, touch, keyboard), the clock, and frame composition.
// Playable from the first frame: the room is the menu.

import { createState, nextHint } from './state.js';
import {
  drawRoomShell, drawWindow, drawStarChart, drawClock, drawBookshelf,
  drawSafe, drawDesk, drawDoor, drawCatAndProps, drawHud, drawInventory,
  drawHover, drawParticles, W, H,
} from './room-art.js';
import { drawPanel, drawEndOverlay, panelButtons } from './panels.js';
import { HOTSPOTS, hotspotAt, activateHotspot, pressDigit, pressSymbol } from './puzzles.js';
import { ensureAudio, sfx } from './audio.js';

export function drawFrame(ctx, state, t) {
  ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, W, H);
  drawRoomShell(ctx, state, t);
  drawWindow(ctx, state, t);
  drawStarChart(ctx, state, t);
  drawClock(ctx, state, t);
  drawBookshelf(ctx, state);
  drawSafe(ctx, state);
  drawCatAndProps(ctx, state, t);
  drawDesk(ctx, state, t);
  drawDoor(ctx, state, t);
  drawHud(ctx, state);
  drawInventory(ctx, state);
  if (!state.panel && !state.won && !state.lost) {
    const focused = state.focusIndex >= 0 ? HOTSPOTS[state.focusIndex] : null;
    drawHover(ctx, HOTSPOTS.find((h) => h.id === state.hover) || focused);
  }
  drawParticles(ctx, state);
  drawPanel(ctx, state);
  drawEndOverlay(ctx, state);
}

export function tickState(state, dt) {
  state.elapsed += dt;
  if (!state.won && !state.lost) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.lost = true; state.panel = null;
      state.message = 'The tide reached the door.';
      sfx.door();
    }
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.6);
  state.particles = state.particles.filter((p) => {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt;
    return p.life > 0;
  });
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let state = createState();
  let last = performance.now();

  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * W,
      y: ((ev.clientY - r.top) / r.height) * H,
    };
  }

  function restart() {
    state = createState();
    sfx.click();
  }

  function useHint() {
    if (state.won || state.lost) return;
    state.message = '💡 ' + nextHint(state);
    sfx.click();
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    const h = state.panel ? null : hotspotAt(p.x, p.y);
    state.hover = h ? h.id : null;
    canvas.style.cursor = h || state.panel ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (ev) => {
    ensureAudio();
    const p = toGame(ev);
    if (p.x >= 1010 && p.x <= 1128 && p.y >= 12 && p.y <= 52) { useHint(); return; }
    if (p.x >= 1144 && p.x <= 1256 && p.y >= 12 && p.y <= 52) { restart(); return; }
    if (state.panel) {
      const b = panelButtons(state).find(
        (btn) => p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h);
      if (!b) return;
      if (b.id === 'close') { state.panel = null; state.entry = ''; state.symbols = []; sfx.click(); }
      else if (b.id.startsWith('digit:')) pressDigit(state, b.id.slice(6));
      else if (b.id.startsWith('symbol:')) pressSymbol(state, b.id.slice(7));
      return;
    }
    const h = hotspotAt(p.x, p.y);
    if (h) activateHotspot(state, h.id);
  });

  window.addEventListener('keydown', (ev) => {
    ensureAudio();
    if (ev.key === 'r' || ev.key === 'R') { restart(); return; }
    if (ev.key === 'h' || ev.key === 'H') { useHint(); return; }
    if (ev.key === 'Escape') { state.panel = null; state.entry = ''; state.symbols = []; return; }
    if (state.panel && /^[0-9]$/.test(ev.key)) { pressDigit(state, ev.key); return; }
    if (state.panel && ev.key === 'Enter') { pressDigit(state, '⏎'); return; }
    if (state.panel && ev.key === 'Backspace') { pressDigit(state, 'C'); return; }
    if (ev.key === 'Tab') {
      ev.preventDefault();
      state.focusIndex = (state.focusIndex + (ev.shiftKey ? -1 : 1) + HOTSPOTS.length) % HOTSPOTS.length;
      state.hover = HOTSPOTS[state.focusIndex].id;
      return;
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && state.focusIndex >= 0 && !state.panel) {
      ev.preventDefault();
      activateHotspot(state, HOTSPOTS[state.focusIndex].id);
    }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tickState(state, dt);
    drawFrame(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (typeof document !== 'undefined') boot();

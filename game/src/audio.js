// audio.js — every sound is synthesized with WebAudio; no audio files.
// Rain on the roof, a ticking clock, clicks with weight, a bell, a gull.

let ctx = null;
let rainNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  ctx = new AC();
  startRain(ctx);
  return ctx;
}

function startRain(ac) {
  const len = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.82 + white * 0.18;      // brown-ish: soft roof rain
    data[i] = last * 0.7;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 900;
  const gain = ac.createGain(); gain.gain.value = 0.045;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  rainNodes = { src, gain };
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, freq) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); noiseBurst(0.03, 0.05, 2400); },
  pickup() { tone(880, 0.12, 'sine', 0.12); setTimeout(() => tone(1320, 0.16, 'sine', 0.1), 70); },
  unlock() { noiseBurst(0.08, 0.16, 1200); tone(320, 0.14, 'square', 0.05, 520); },
  drawer() { noiseBurst(0.35, 0.1, 500); },
  wrong() { tone(160, 0.22, 'sawtooth', 0.07, 110); },
  keypad() { tone(1046, 0.07, 'sine', 0.09); },
  dial() { noiseBurst(0.04, 0.08, 3000); tone(440, 0.05, 'triangle', 0.05); },
  bell() {
    tone(784, 1.4, 'sine', 0.16); tone(1175, 1.1, 'sine', 0.07);
    tone(1568, 0.7, 'sine', 0.04);
  },
  cuckoo() { tone(740, 0.16, 'sine', 0.12, 620); setTimeout(() => tone(620, 0.2, 'sine', 0.12, 520), 190); },
  chain() { noiseBurst(0.5, 0.14, 2600); setTimeout(() => noiseBurst(0.4, 0.1, 1900), 160); },
  door() { noiseBurst(0.9, 0.12, 300); tone(98, 0.9, 'triangle', 0.1, 73); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.12), i * 150));
    setTimeout(() => tone(1568, 0.24, 'sine', 0.06, 2093), 700);   // a gull
  },
  purr() { tone(55, 0.7, 'sine', 0.14, 50); },
};

// Sound: every effect and the background music are made in the browser (Web Audio), so there are
// no sound files to load. Music and effects each have their own switch in the menu.
//   sfx(name): play one effect · music(kind): change the tune (by land, or 'tower', 'title', 'quiet')
//   weaponHit(look): the sound of your weapon striking
// Sound starts after the first tap, because browsers keep pages silent until the player acts.
// To add an effect: add an entry to FX that plays notes with tone() and noise().
let ctx = null, master = null, mBus = null, fBus = null, unlocked = false;
const KEY = 'jadecircuit.sound';
export const SOUND = (() => { try { return { music: true, fx: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { return { music: true, fx: true }; } })();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(SOUND)); } catch (e) {} };

function start() {
  if (ctx || typeof window === 'undefined') return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try { ctx = new AC(); } catch (e) { return null; }
  master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
  mBus = ctx.createGain(); mBus.gain.value = SOUND.music ? 0.32 : 0; mBus.connect(master);
  fBus = ctx.createGain(); fBus.gain.value = SOUND.fx ? 0.7 : 0; fBus.connect(master);
  return ctx;
}
// the first tap anywhere wakes the sound
export function unlock() {
  if (unlocked) return; if (!start()) return;
  ctx.resume?.().catch(() => {}); unlocked = true; if (want) music(want, true);
}
if (typeof document !== 'undefined' && document.addEventListener) for (const ev of ['pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, unlock, { capture: true });

export function setSound(kind, on) {
  SOUND[kind] = !!on; keep(); if (!ctx) return;
  const g = kind === 'music' ? mBus : fBus, v = on ? (kind === 'music' ? 0.32 : 0.7) : 0;
  g.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
}

// ---- building blocks ----
function tone(f, t0, dur, { type = 'triangle', vol = 0.3, to = null, bus = fBus, attack = 0.005, release = null } = {}) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + (release ?? dur));
  o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + (release ?? dur) + 0.05);
}
let noiseBuf = null;
function noise(t0, dur, { vol = 0.25, from = 3000, to = 400, q = 1, type = 'bandpass', bus = fBus } = {}) {
  if (!ctx) return;
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t0); s.stop(t0 + dur + 0.05);
}
// a plucked string, like a guzheng
const pluck = (f, t0, vol = 0.22, bus = fBus) => { tone(f, t0, 0.9, { type: 'triangle', vol, bus, release: 0.9 }); tone(f * 2, t0, 0.3, { type: 'sine', vol: vol * 0.3, bus, release: 0.3 }); };
const gong = (f, t0, vol = 0.3) => { tone(f, t0, 2.4, { type: 'sine', vol, release: 2.4 }); tone(f * 1.48, t0, 1.6, { type: 'sine', vol: vol * 0.4, release: 1.6 }); noise(t0, 0.25, { vol: vol * 0.4, from: 1200, to: 300 }); };
const drum = (t0, vol = 0.5, f = 90) => { tone(f, t0, 0.35, { type: 'sine', vol, to: f * 0.45 }); noise(t0, 0.08, { vol: vol * 0.3, from: 900, to: 200 }); };
const N = s => 220 * Math.pow(2, s / 12); // semitones above A3

// ---- effects ----
const FX = {
  encounter: t => { pluck(N(7), t); pluck(N(12), t + 0.09); },
  danger: t => { drum(t, 0.6); drum(t + 0.16, 0.45); tone(N(-5), t, 0.5, { type: 'sawtooth', vol: 0.06, to: N(-7) }); },
  boss: t => { gong(N(-12), t, 0.35); drum(t + 0.05, 0.7, 70); drum(t + 0.35, 0.6, 70); },
  mystery: t => { for (let i = 0; i < 4; i++) tone(N(19 + [0, 3, 7, 10][i]), t + i * 0.07, 0.6, { type: 'sine', vol: 0.06, release: 0.7 }); },
  talk: t => { pluck(N(14), t, 0.14); pluck(N(17), t + 0.07, 0.12); },
  dice: t => { for (let i = 0; i < 5; i++) noise(t + i * 0.055, 0.04, { vol: 0.18, from: 2500 + i * 300, to: 1500, q: 4 }); },
  win: t => { [0, 4, 7, 12].forEach((s, i) => pluck(N(12 + s), t + i * 0.07, 0.18)); },
  lose: t => { tone(N(0), t, 0.5, { type: 'triangle', vol: 0.2, to: N(-7) }); tone(N(-5), t + 0.12, 0.6, { type: 'triangle', vol: 0.15, to: N(-12) }); },
  hurt: t => { noise(t, 0.18, { vol: 0.4, from: 900, to: 120, type: 'lowpass' }); tone(110, t, 0.2, { type: 'square', vol: 0.06, to: 55 }); },
  level: t => { [0, 2, 4, 7, 9, 12].forEach((s, i) => pluck(N(12 + s), t + i * 0.06, 0.16)); },
  ascend: t => { gong(N(0), t, 0.3); [0, 4, 7, 11, 14, 19].forEach((s, i) => tone(N(12 + s), t + 0.2 + i * 0.1, 1.2, { type: 'sine', vol: 0.07, release: 1.4 })); },
  coin: t => { tone(N(24), t, 0.08, { type: 'square', vol: 0.05 }); tone(N(31), t + 0.06, 0.16, { type: 'square', vol: 0.05 }); },
  item: t => { tone(N(12), t, 0.3, { type: 'sine', vol: 0.12, to: N(24) }); noise(t, 0.2, { vol: 0.05, from: 6000, to: 3000 }); },
  click: t => { tone(N(19), t, 0.04, { type: 'square', vol: 0.03 }); },
  floor: t => { gong(N(5), t, 0.2); [0, 5, 7].forEach((s, i) => pluck(N(17 + s), t + 0.1 + i * 0.08, 0.14)); },
  death: t => { gong(N(-17), t, 0.35); tone(N(-5), t + 0.4, 2, { type: 'sine', vol: 0.08, to: N(-12), release: 2.2 }); },
  curse: t => { tone(N(-1), t, 0.9, { type: 'sawtooth', vol: 0.05, to: N(-13) }); tone(N(5), t, 0.9, { type: 'sawtooth', vol: 0.04, to: N(-7) }); noise(t, 0.6, { vol: 0.08, from: 400, to: 100 }); },
};
export function sfx(name) {
  if (!SOUND.fx || !unlocked || !ctx || !FX[name]) return;
  try { FX[name](ctx.currentTime + 0.01); } catch (e) {}
}
// each kind of weapon has its own sound when it lands
const HIT = {
  blade: t => noise(t, 0.16, { vol: 0.35, from: 6000, to: 1500, q: 2 }),
  spear: t => { noise(t, 0.1, { vol: 0.3, from: 2500, to: 900, q: 3 }); tone(300, t, 0.08, { type: 'square', vol: 0.04, to: 150 }); },
  staff: t => { noise(t, 0.2, { vol: 0.2, from: 800, to: 300 }); tone(N(7), t, 0.3, { type: 'sine', vol: 0.1, to: N(19) }); },
  glove: t => { noise(t, 0.08, { vol: 0.35, from: 700, to: 150, type: 'lowpass' }); tone(N(24), t, 0.1, { type: 'square', vol: 0.04 }); },
  bow: t => { tone(N(7), t, 0.12, { type: 'triangle', vol: 0.15, to: N(-5) }); noise(t + 0.05, 0.25, { vol: 0.12, from: 4000, to: 1200 }); },
  fan: t => noise(t, 0.35, { vol: 0.25, from: 1500, to: 4000, q: 0.7 }),
  whip: t => { noise(t, 0.05, { vol: 0.45, from: 7000, to: 3000, q: 1 }); },
  dagger: t => { noise(t, 0.07, { vol: 0.3, from: 7000, to: 2500, q: 3 }); noise(t + 0.09, 0.07, { vol: 0.25, from: 7000, to: 2500, q: 3 }); },
  gun: t => { tone(N(24), t, 0.18, { type: 'square', vol: 0.06, to: N(0) }); noise(t, 0.1, { vol: 0.2, from: 3000, to: 800 }); },
  hammer: t => { drum(t, 0.7, 60); noise(t, 0.12, { vol: 0.25, from: 2000, to: 300 }); },
  fist: t => noise(t, 0.08, { vol: 0.3, from: 600, to: 150, type: 'lowpass' }),
};
export function weaponHit(look) { if (!SOUND.fx || !unlocked || !ctx) return; try { (HIT[look] || HIT.fist)(ctx.currentTime + 0.01); } catch (e) {} }

// ---- background music: a slow tune made from a five-note scale, a drone and a soft drum ----
// each land has its own scale, speed and voice; the neon city gets a synth line
const TUNES = {
  title: { root: 0, scale: [0, 2, 4, 7, 9], bpm: 64, voice: 'pluck', drum: 0 },
  plains: { root: 0, scale: [0, 2, 4, 7, 9], bpm: 76, voice: 'pluck', drum: 1 },
  sects: { root: 2, scale: [0, 2, 5, 7, 9], bpm: 68, voice: 'pluck', drum: 1 },
  forest: { root: -3, scale: [0, 3, 5, 7, 10], bpm: 70, voice: 'flute', drum: 0 },
  coast: { root: 5, scale: [0, 2, 4, 7, 9], bpm: 72, voice: 'flute', drum: 1 },
  neon: { root: -2, scale: [0, 3, 5, 7, 10], bpm: 104, voice: 'synth', drum: 2 },
  west: { root: 1, scale: [0, 1, 5, 7, 8], bpm: 80, voice: 'pluck', drum: 1 },
  peaks: { root: 7, scale: [0, 2, 4, 7, 9], bpm: 58, voice: 'flute', drum: 0 },
  haunt: { root: -4, scale: [0, 1, 5, 6, 10], bpm: 56, voice: 'flute', drum: 0 },
  dark: { root: -6, scale: [0, 1, 3, 6, 7], bpm: 84, voice: 'synth', drum: 2 },
  heaven: { root: 9, scale: [0, 2, 4, 7, 9], bpm: 60, voice: 'flute', drum: 0 },
  tower: { root: -5, scale: [0, 1, 3, 7, 8], bpm: 96, voice: 'synth', drum: 2 },
};
let want = null, playing = null, timer = null, step = 0, nextAt = 0, phrase = [];
export function music(kind, force = false) {
  want = TUNES[kind] ? kind : 'plains';
  if (!unlocked || !ctx) return;
  if (playing === want && !force) return;
  playing = want; step = 0; phrase = []; nextAt = ctx.currentTime + 0.1;
  if (!timer) timer = setInterval(tick, 120);
}
function tick() {
  if (!ctx || !playing) return;
  if (!SOUND.music) { nextAt = ctx.currentTime + 0.2; return; }
  const T = TUNES[playing], beat = 60 / T.bpm / 2;
  while (nextAt < ctx.currentTime + 0.3) {
    const t = nextAt, s = step % 16;
    // a new phrase every 16 steps: a short walk over the scale, so the tune changes but stays calm
    if (s === 0) { let at = 2; phrase = Array.from({ length: 16 }, (_, i) => { if (i % 2 && Math.random() < 0.55) return null; at = Math.max(0, Math.min(9, at + Math.round((Math.random() - 0.5) * 3))); return at; }); }
    const deg = phrase[s];
    if (deg != null) {
      const sc = T.scale, semi = T.root + sc[deg % 5] + 12 * Math.floor(deg / 5), f = N(semi + 3);
      if (T.voice === 'pluck') pluck(f, t, 0.12, mBus);
      else if (T.voice === 'flute') tone(f, t, beat * 1.8, { type: 'sine', vol: 0.1, bus: mBus, attack: 0.06, release: beat * 1.9 });
      else tone(f, t, beat * 0.9, { type: 'square', vol: 0.035, bus: mBus, release: beat * 0.9 });
    }
    // a low drone on the first step of each bar
    if (s % 8 === 0) tone(N(T.root - 12 + 3), t, beat * 8, { type: 'sine', vol: 0.07, bus: mBus, attack: 0.4, release: beat * 8 });
    if (T.drum && (s % 4 === 0 || (T.drum > 1 && s % 4 === 2))) { tone(80, t, 0.25, { type: 'sine', vol: T.drum > 1 ? 0.16 : 0.1, to: 45, bus: mBus }); }
    nextAt += beat; step++;
  }
}

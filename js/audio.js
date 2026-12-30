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

// ---- background music: EDM made in the browser ----
// Sixteen tracks. The calm ones run at 120 BPM (one for each land, the title and the tower);
// when you face a foe a fight track kicks in at 180 BPM. Every track is a fixed song (its own key,
// chords, bass line, melody and drums, from its own seed), so it sounds the same each time.
//   music(kind): a land, 'title', 'tower', 'fight' or 'boss'      nowPlaying(): the track's name
// To add a track: add a line to TRACKS (name, bpm, key, scale, chords, style, seed) and point a kind at it.
const MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10], MAJOR = [0, 2, 4, 5, 7, 9, 11], PENTA = [0, 3, 5, 7, 10, 12, 15];
//              name                     bpm  key scale   chords (scale steps)  bass       lead     seed
const TR = (name, bpm, key, scale, chords, bass, lead, seed, extra = {}) => ({ name, bpm, key, scale, chords, bass, lead, seed, ...extra });
export const TRACKS = {
  title:  TR('Lotus Startup',            120, 0,  MINOR,  [0, 5, 3, 4], 'offbeat', 'pluck', 11, { soft: true }),
  plains: TR('Jade Dawn',                120, 3,  MAJOR,  [0, 4, 5, 3], 'offbeat', 'pluck', 21),
  sects:  TR('Bell Mountain',            120, 2,  DORIAN, [0, 3, 4, 3], 'offbeat', 'pluck', 32),
  forest: TR('Mossy Circuits',           120, -2, MINOR,  [0, 6, 5, 4], 'offbeat', 'flute', 43),
  coast:  TR('Salt Wind Drive',          120, 5,  MAJOR,  [5, 3, 0, 4], 'octave',  'pluck', 54),
  neon:   TR('Neon Rain',                120, -3, MINOR,  [0, 5, 2, 6], 'rolling', 'saw',   65),
  west:   TR('Dune Runner',              120, 1,  PHRYG,  [0, 1, 0, 6], 'octave',  'saw',   76),
  peaks:  TR('Cloud Step',               120, 7,  PENTA,  [0, 3, 4, 2], 'offbeat', 'flute', 87),
  haunt:  TR('Lantern Ghosts',           120, -4, PHRYG,  [0, 5, 1, 0], 'offbeat', 'flute', 98),
  dark:   TR('Ash Throne',               120, -6, PHRYG,  [0, 1, 5, 6], 'rolling', 'saw',   109),
  heaven: TR('Silver Sky',               120, 9,  MAJOR,  [0, 5, 3, 4], 'offbeat', 'flute', 120),
  tower:  TR('Spiral of a Thousand Floors', 120, -5, MINOR, [0, 6, 4, 5], 'rolling', 'saw', 131),
  fight1: TR('Blade Storm',              180, -3, MINOR,  [0, 5, 6, 4], 'rolling', 'saw',   142, { arp: true }),
  fight2: TR('Thunder Palm Rush',        180, 2,  PHRYG,  [0, 1, 6, 5], 'rolling', 'square', 153, { arp: true }),
  fight3: TR('Chrome Fury',              180, -1, MINOR,  [0, 3, 6, 4], 'rolling', 'saw',   164, { arp: true }),
  boss:   TR('Heaven Shatter',           180, -6, PHRYG,  [0, 1, 3, 1], 'rolling', 'square', 175, { arp: true, heavy: true }),
};
const FIGHTS = ['fight1', 'fight2', 'fight3'];
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// a voice through a low-pass filter (the classic EDM sound)
function synth(f, t0, dur, { type = 'sawtooth', vol = 0.05, cut = 1800, q = 4, to = null, attack = 0.004 } = {}) {
  if (!ctx) return; const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  fl.type = 'lowpass'; fl.Q.value = q; fl.frequency.setValueAtTime(cut, t0); fl.frequency.exponentialRampToValueAtTime(Math.max(80, to ?? cut * 0.35), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(fl); fl.connect(g); g.connect(mBus); o.start(t0); o.stop(t0 + dur + 0.05);
}
const kick = (t, v = 0.5) => tone(150, t, 0.22, { type: 'sine', vol: v, to: 42, bus: mBus });
const clap = (t, v = 0.14) => { noise(t, 0.12, { vol: v, from: 1800, to: 900, q: 1.2, bus: mBus }); noise(t + 0.012, 0.1, { vol: v * 0.7, from: 1600, to: 800, q: 1.2, bus: mBus }); };
const hat = (t, v = 0.05, open = false) => noise(t, open ? 0.16 : 0.035, { vol: v, from: 9000, to: 6000, q: 0.8, type: 'highpass', bus: mBus });
// each track's melody: two 32-step phrases (A and B) drawn once from its seed
function melody(T) {
  const R = rng(T.seed), make = () => { let at = 2 + Math.floor(R() * 3); return Array.from({ length: 32 }, (_, i) => {
    if (i % 2 && R() < 0.6) return null; if (R() < (T.bpm > 150 ? 0.18 : 0.3)) return null;
    at = Math.max(0, Math.min(9, at + Math.round((R() - 0.5) * 4))); return at; }); };
  return [make(), make()];
}
let want = null, playing = null, timer = null, step = 0, nextAt = 0, tunes = {}, fightPick = null;
export function music(kind, force = false) {
  let k = kind;
  if (k === 'fight') k = fightPick ||= FIGHTS[Math.floor(Math.random() * FIGHTS.length)];
  else if (k !== 'boss') fightPick = null;
  want = TRACKS[k] ? k : 'plains';
  if (!unlocked || !ctx) return;
  if (playing === want && !force) return;
  playing = want; step = 0; nextAt = ctx.currentTime + 0.1;
  if (!timer) timer = setInterval(tick, 100);
}
export const nowPlaying = () => TRACKS[playing || want]?.name || '';
const noteOf = (T, deg, oct = 0) => { const sc = T.scale, n = sc.length; return N(T.key + sc[((deg % n) + n) % n] + 12 * (Math.floor(deg / n) + oct)); };
function tick() {
  if (!ctx || !playing) return;
  if (!SOUND.music) { nextAt = ctx.currentTime + 0.2; return; }
  const T = TRACKS[playing], s16 = 60 / T.bpm / 4, M = (tunes[playing] ||= melody(T));
  while (nextAt < ctx.currentTime + 0.25) {
    const t = nextAt, s = step % 16, bar = Math.floor(step / 16), chord = T.chords[bar % 4], section = Math.floor(bar / 8) % 2;
    const intro = bar < 2 && !T.heavy, fast = T.bpm > 150;
    // drums: four on the floor, claps on two and four, hats between
    if (s % 4 === 0 && !(T.soft && bar % 8 === 7)) kick(t, fast ? 0.55 : 0.45);
    if (!intro && (s === 4 || s === 12)) clap(t);
    if (fast && s === 14 && bar % 2) kick(t, 0.35);
    if (!intro) { if (s % 4 === 2) hat(t, 0.06, bar % 4 === 3 && s === 14); else if (fast && s % 2) hat(t, 0.03); }
    // bass: on the off-beat at 120, rolling sixteenths at 180
    const root = noteOf(T, chord, -2);
    if (T.bass === 'offbeat' && s % 4 === 2) synth(root, t, s16 * 1.8, { vol: 0.09, cut: 700 });
    else if (T.bass === 'octave' && s % 2 === 0 && s % 4) synth(root * (s % 8 === 6 ? 2 : 1), t, s16 * 1.6, { vol: 0.08, cut: 900 });
    else if (T.bass === 'rolling' && s % 4) synth(root, t, s16 * 0.9, { vol: fast ? 0.08 : 0.06, cut: fast ? 1100 : 800, q: 6 });
    // pad: the chord at the start of every bar, ducked under the kick
    if (s === 0) for (const d of [0, 2, 4]) tone(noteOf(T, chord + d), t, s16 * 15, { type: 'triangle', vol: T.soft ? 0.03 : 0.022, bus: mBus, attack: 0.08, release: s16 * 15 });
    // arpeggio for the fight tracks
    if (T.arp && !intro) synth(noteOf(T, chord + [0, 2, 4, 7][s % 4], 1), t, s16 * 0.8, { type: 'square', vol: 0.018, cut: 3200, q: 2 });
    // the melody, after a short intro; section B from bar 9
    if (bar >= 2) { const deg = M[section][(step % 32)]; if (deg != null) {
      const f = noteOf(T, deg + chord % 2, 1);
      if (T.lead === 'pluck') pluck(f, t, 0.07, mBus);
      else if (T.lead === 'flute') tone(f, t, s16 * 3, { type: 'sine', vol: 0.06, bus: mBus, attack: 0.03, release: s16 * 3.2 });
      else synth(f, t, s16 * (fast ? 1.4 : 2.2), { type: T.lead === 'square' ? 'square' : 'sawtooth', vol: 0.035, cut: 2600, q: 3 });
    } }
    nextAt += s16; step++;
  }
}

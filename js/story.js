// Story staging: every event plays scene by scene, and the hero acts out the answer you pick.
//   Beats: the event's text is shown one sentence at a time under the picture, and each sentence
//   is staged from its words: danger makes the other figure rear up, sadness brings tears, joy
//   makes them hop with hearts, mystery brings a question mark, a find makes something glint.
//   Acts: the answer you pick sets what the hero does while the dice roll: strike, dash, gather
//   qi, bow and speak, read a scroll, think, hand over coins, sit, or turn to leave. After the roll
//   the other figure reacts to a win or a loss.
// At speed ×10 and faster a scene is a single short beat, so long lives stay quick.
import { G } from './state.js';
import { W, H, GY, HX, ZOOM, FONT } from './config.js';
import { L } from './i18n.js';

// ---- beats ----
const MOODS = [
  ['danger', /attack|leap|ambush|beast|monster|bandit|storm|flood|fire|ash|sandstorm|avalanche|blood|block|drone|raid|hunt|swept|break|demand|scream|roar|shake|poison|claw|sword/i],
  ['sad', /cry|crying|weep|lost|sick|fever|wound|dead|grave|grief|alone|lonely|debt|hungry|tears|hurt/i],
  ['joy', /laugh|festival|love|gift|celebrat|dance|friend|wedding|smile|feast|song|sing|lantern|lucky/i],
  ['mystery', /whisper|strange|secret|hidden|ghost|dream|curse|shadow|spirit|fox|omen|vision|no shadow|legend|story/i],
  ['find', /find|found|shin|buried|treasure|jade|coin|pearl|chip|scroll|manual|map|herb|lotus|seed/i],
];
const moodOf = s => (MOODS.find(([, re]) => re.test(s)) || ['talk'])[0];
// split a text into sentences; Thai has no full stops, so it splits at spaces into short pieces
function split(t, th) {
  const s = String(t || '').trim(); if (!s) return [];
  if (!th) return s.match(/[^.!?…]+[.!?…”"]*\s*/g)?.map(x => x.trim()).filter(Boolean) || [s];
  const parts = s.split(/\s+/), out = []; let cur = '';
  for (const p of parts) { if ((cur + ' ' + p).trim().length > 46 && cur) { out.push(cur); cur = p; } else cur = (cur + ' ' + p).trim(); }
  if (cur) out.push(cur);
  return out;
}
const fast = () => (G.S?.speed || 1) >= 10;
// sentences longer than two caption lines are cut at spaces into pieces
const fit = lines => lines.flatMap(l => { if (l.length <= 70) return [l]; const w = l.split(' '), out = []; let c = ''; for (const x of w) { if ((c + ' ' + x).length > 64 && c) { out.push(c); c = x; } else c = (c + ' ' + x).trim(); } if (c) out.push(c); return out; });
export function startBeats(ev) {
  if (!ev?.text) { G.beat = null; return; }
  const en = split(ev.text.en), lang = L({ en: 'en', th: 'th' }), lines = fit(lang === 'th' ? split(ev.text.th, true) : en);
  const moods = lines.map((_, i) => moodOf(en[Math.min(en.length - 1, Math.floor(i * en.length / lines.length))] || ''));
  const big = /attack|leap|ambush|bandit|boss|raid/i.test(ev.text.en) ? 'danger' : null;
  G.beat = { src: ev.text, lines: fast() ? [lines.join(' ')] : lines, moods: fast() ? [big || moods[0]] : moods, i: 0, t: 0 };
  if (moods.includes('danger') && !fast()) G.anim.shake = Math.max(G.anim.shake || 0, 0.25);
}
const beatLen0 = s => Math.max(1.3, Math.min(3.2, 0.9 + s.length / 26));
export function updateStory(realDt, dt) {
  const ev = G.event;
  if (!ev || (G.mode !== 'decide' && G.mode !== 'rolling')) { if (!ev) G.beat = null; }
  else if (!G.beat || G.beat.src !== ev.text) startBeats(ev);
  const B = G.beat;
  if (B) { B.t += realDt; if (B.i < B.lines.length - 1 && B.t >= beatLen(B.lines[B.i])) { B.i++; B.t = 0; } }
  if (G.act && G.act.ev !== G.event && !(G.act.after > 0)) G.act = null;
  const A = G.act;
  if (A) { A.t += dt; if (!G.roll && G.mode !== 'rolling') { A.after = (A.after || 0) + dt; if (A.after > 1.2) G.act = null; } }
}
const beatLen = s => beatLen0(s) * (G.S?.speed >= 5 ? 0.6 : 1);
const mood = () => G.beat ? G.beat.moods[G.beat.i] : null;

// ---- tiny glyphs for bubbles (5 × 5) ----
const GLYPH = {
  '!': ['..#..', '..#..', '..#..', '.....', '..#..'], '?': ['.###.', '...#.', '..#..', '.....', '..#..'],
  '…': ['.....', '.....', '.....', '.....', '#.#.#'], '♥': ['.#.#.', '#####', '#####', '.###.', '..#..'],
  '♪': ['..##.', '..#.#', '..#..', '###..', '##...'], '★': ['..#..', '.###.', '#####', '.#.#.', '#...#'],
  '#': ['.#.#.', '#####', '.#.#.', '#####', '.#.#.'], 'z': ['#####', '...#.', '..#..', '.#...', '#####'],
};
function bubble(cx, x, y, g, col = '#0b0d17', bg = '#f4f4f4', think = false) {
  x = Math.round(x); y = Math.round(y);
  cx.fillStyle = '#0b0d17'; cx.fillRect(x - 5, y - 4, 11, 9); cx.fillStyle = bg; cx.fillRect(x - 4, y - 3, 9, 7);
  if (think) { cx.fillStyle = bg; cx.fillRect(x - 6, y + 6, 2, 2); cx.fillRect(x - 8, y + 9, 1, 1); }
  else { cx.fillStyle = '#0b0d17'; cx.fillRect(x - 2, y + 5, 3, 2); cx.fillStyle = bg; cx.fillRect(x - 1, y + 4, 1, 2); }
  const G5 = GLYPH[g] || GLYPH['…']; cx.fillStyle = col;
  G5.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') cx.fillRect(x - 2 + i, y - 2 + j, 1, 1); }));
}

// ---- staging drawn into the scene ----
const entX = () => G.ent?.x ?? HX + 34;
export function drawStory(cx, t) {
  const ev = G.event, B = G.beat; if (!G.ent || (!ev && !G.act)) return;
  const m = mood(), ex = entX(), mid = (HX + ex) / 2, k = B ? Math.min(1, B.t / 0.25) : 1;
  const top = GY - 30;
  // beat staging (while you decide)
  if (ev && B && G.mode === 'decide' && !G.act) {
    const onEnt = B.i % 2 === 0;
    if (m === 'danger') { bubble(cx, ex + 2, top - 4 + Math.round(Math.sin(t * 20) * 1), '!', '#ff4d6d'); for (let i = 0; i < 4; i++) { cx.fillStyle = '#ff4d6d'; cx.globalAlpha = 0.5 * k; cx.fillRect(ex - 12 + i * 8, GY - 26 - ((t * 30 + i * 7) % 10), 1, 4); } cx.globalAlpha = 1; }
    else if (m === 'sad') { bubble(cx, onEnt ? ex + 2 : HX + 2, top - 2, '…', '#6fa8ff', '#dfe8ff'); cx.fillStyle = '#6fa8ff'; const ty = (t * 14) % 8; cx.fillRect(Math.round(ex - 2), Math.round(GY - 20 + ty), 1, 2); }
    else if (m === 'joy') { bubble(cx, onEnt ? ex + 2 : HX + 2, top - 3 - Math.abs(Math.round(Math.sin(t * 5) * 2)), onEnt ? '♥' : '♪', '#ff4d6d'); for (let i = 0; i < 3; i++) { cx.fillStyle = '#ff9ab0'; const py = (t * 12 + i * 9) % 24; cx.globalAlpha = 1 - py / 24; cx.fillRect(Math.round(mid - 8 + i * 8), Math.round(GY - 16 - py), 2, 2); } cx.globalAlpha = 1; }
    else if (m === 'mystery') { bubble(cx, onEnt ? ex + 2 : HX + 2, top - 3, '?', '#c084ff', '#efe6ff', !onEnt); for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.3; cx.fillStyle = '#c084ff'; cx.globalAlpha = 0.6; cx.fillRect(Math.round(mid + Math.cos(a) * 18), Math.round(GY - 18 + Math.sin(a * 1.3) * 8), 1, 1); } cx.globalAlpha = 1; }
    else if (m === 'find') { const gx = Math.round(mid), gy = GY - 3; cx.fillStyle = '#f2c14e'; cx.fillRect(gx - 1, gy - 1, 3, 2); if (Math.sin(t * 6) > 0.2) { cx.fillStyle = '#fff2b0'; cx.fillRect(gx, gy - 4, 1, 3); cx.fillRect(gx - 2, gy - 2, 5, 1); } bubble(cx, HX + 2, top - 3, '!', '#f2c14e', '#fff8e0', true); }
    else bubble(cx, onEnt ? ex + 2 : HX + 2, top - 3, '…');
  }
  // the answer's act (while the dice roll and just after)
  const A = G.act; if (!A) return;
  const R = G.roll, done = R?.done || A.after > 0, win = A.win ?? R?.win, s = A.t;
  const hx = HX + heroDx(), hy = GY - 12;
  if (A.kind === 'strike') { if (!done) { cx.strokeStyle = '#e8f1ff'; cx.globalAlpha = 0.7; cx.beginPath(); cx.arc(hx + 8, hy, 7, -1.2 + s * 9, -0.2 + s * 9); cx.stroke(); cx.globalAlpha = 1; } }
  if (A.kind === 'dash') for (let i = 1; i <= 3; i++) { cx.fillStyle = '#9fe8cf'; cx.globalAlpha = 0.25 / i; cx.fillRect(Math.round(hx - 6 - i * 5), GY - 20, 8, 18); cx.globalAlpha = 1; cx.fillStyle = '#e8f1ff'; cx.fillRect(Math.round(hx - 14 - i * 4), GY - 10 + i * 3, 4 + i, 1); }
  if (A.kind === 'qi') { const r = Math.min(4, 1 + s * 5); cx.fillStyle = '#7fffd4'; cx.globalAlpha = 0.8; cx.beginPath(); cx.arc(hx + 9, hy - 2, r, 0, 6.28); cx.fill(); cx.globalAlpha = 1;
    if (done && win) { cx.fillStyle = '#7fffd4'; cx.globalAlpha = 0.6; cx.fillRect(Math.round(hx + 9), Math.round(hy - 3), Math.round(entX() - hx - 12), 2); cx.globalAlpha = 1; } }
  if (A.kind === 'bow') bubble(cx, hx + 2, GY - 32, done ? (win ? '♥' : '…') : '♪', '#ff4d6d');
  if (A.kind === 'read') { cx.fillStyle = '#e9d8a8'; cx.fillRect(Math.round(hx + 3), GY - 15, 6, 4); cx.fillStyle = '#8a6a3a'; cx.fillRect(Math.round(hx + 3), GY - 15, 1, 4); cx.fillRect(Math.round(hx + 8), GY - 15, 1, 4); bubble(cx, hx - 2, GY - 33, done ? (win ? '!' : '?') : '…', '#0b0d17', '#f4f4f4', true); }
  if (A.kind === 'think') bubble(cx, hx - 2, GY - 33, done ? (win ? '!' : '?') : '…', '#0b0d17', '#f4f4f4', true);
  if (A.kind === 'give') for (let i = 0; i < 3; i++) { const p = Math.min(1, ((s * 1.4) + i * 0.2) % 1.2), x = hx + 6 + (entX() - hx - 10) * p, y = GY - 14 - Math.sin(p * Math.PI) * 10; cx.fillStyle = '#f2c14e'; cx.fillRect(Math.round(x), Math.round(y), 2, 2); }
  if (A.kind === 'sit') { bubble(cx, hx + 4, GY - 30 - Math.round(Math.sin(t * 2) * 2), 'z', '#6fa8ff', '#e8f1ff', true); }
  if (A.kind === 'pray') { cx.fillStyle = '#f2c14e'; cx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 4); cx.fillRect(Math.round(hx - 1), GY - 40, 2, 22); cx.globalAlpha = 1; }
  // after the roll: how the other figure takes it
  if (done) {
    const fight = ['strike', 'dash', 'qi'].includes(A.kind);
    if (win) bubble(cx, entX() + 2, GY - 34, fight ? '★' : '♥', fight ? '#f2c14e' : '#ff4d6d');
    else { bubble(cx, entX() + 2, GY - 34, fight ? '!' : '#', '#ff4d6d', '#ffe6ea'); cx.fillStyle = '#9fd8ff'; cx.fillRect(Math.round(hx + 4), GY - 24, 1, 2); }
  }
}
// how far the hero steps for the act (added to the hero's place)
export function heroDx() {
  const A = G.act; if (!A) return 0;
  const R = G.roll, done = R?.done || A.after > 0;
  if (A.kind === 'strike') return done ? 0 : Math.round(Math.sin(Math.min(1, A.t * 2.2) * Math.PI) * 16);
  if (A.kind === 'dash') return done ? 0 : Math.round(Math.sin(Math.min(1, A.t * 1.6) * Math.PI) * 16);
  if (A.kind === 'leave') return -Math.round(Math.min(14, A.t * 16));
  if (A.kind === 'give') return Math.round(Math.min(6, A.t * 10));
  return 0;
}
export const heroDy = () => { const A = G.act; if (!A) return 0; if (A.kind === 'bow') return Math.sin(Math.min(1, A.t * 2) * Math.PI) > 0.5 ? 2 : 0; if (A.kind === 'sit' || A.kind === 'pray') return 3; return 0; };
export const heroFlip = () => G.act?.kind === 'leave';
// the other figure: a hop for joy, a shake for anger, knocked back by a winning blow
export function entOffset(t) {
  const A = G.act, m = mood();
  if (A && (G.roll?.done || A.after > 0)) {
    const win = A.win ?? G.roll?.win, fight = ['strike', 'dash', 'qi'].includes(A.kind);
    if (win && fight) return [Math.round(Math.min(8, (A.after || 0) * 20 + 4)), 0];
    if (win) return [0, -Math.abs(Math.round(Math.sin(t * 10) * 3))];
    return [Math.round(Math.sin(t * 40) * 1.5), 0];
  }
  if (G.mode === 'decide' && !A && m === 'danger') return [Math.round(Math.sin(t * 30)), -Math.abs(Math.round(Math.sin(t * 6) * 2))];
  if (G.mode === 'decide' && !A && m === 'joy') return [0, -Math.abs(Math.round(Math.sin(t * 5) * 2))];
  return [0, 0];
}

// ---- the act an answer calls for ----
const GIVE = /pay|give|buy|share|bring|gift|offer|alms|feed|jade|lend|donat|sell/i, LEAVE = /leave|walk|go |goodbye|run|flee|escape|away|ignore|refuse|throw/i,
  SIT = /rest|sit|meditat|wait|sleep|tea|drink|eat|breath/i, PRAY = /pray|incense|bless|bow to|kneel/i;
export function setAct(c) {
  const t = (c.label?.en || '') + ' ' + (c.info?.en || ''), st = c.check?.stat || c.stat;
  const kind = c.fight || st === 'body' ? 'strike' : st === 'agi' ? (LEAVE.test(t) ? 'leave' : 'dash') : st === 'qi' ? (PRAY.test(t) ? 'pray' : SIT.test(t) ? 'sit' : 'qi')
    : st === 'charm' ? 'bow' : st === 'lore' ? 'read' : st === 'mind' ? 'think'
    : GIVE.test(t) ? 'give' : PRAY.test(t) ? 'pray' : SIT.test(t) ? 'sit' : LEAVE.test(t) ? 'leave' : 'bow';
  G.act = { kind, t: 0, ev: G.event };
}
export const endAct = win => { if (G.act) { G.act.win = win; G.act.after = G.act.after || 0.001; } };

// ---- the line of the current beat, under the picture ----
export function drawStoryText(sx) {
  const B = G.beat; if (!B || !G.event || G.mode !== 'decide' || G.act || G.cut) return;
  const s = B.lines[B.i]; if (!s) return;
  const k = Math.min(1, B.t / 0.25);
  sx.save(); sx.globalAlpha = k; sx.font = '26px ' + FONT; sx.textAlign = 'center';
  // wrap into at most two lines that fit the frame
  const maxW = W * ZOOM - 80, words = s.split(/(\s+)/), lines = []; let cur = '';
  for (const w of words) { if (sx.measureText(cur + w).width > maxW && cur.trim()) { lines.push(cur.trim()); cur = w.trimStart(); } else cur += w; }
  if (cur.trim()) lines.push(cur.trim());
  const show = lines.slice(0, 2), y0 = H * ZOOM - 30 - (show.length - 1) * 36;
  sx.fillStyle = 'rgba(5,7,15,.72)'; sx.fillRect(24, y0 - 32, W * ZOOM - 48, show.length * 36 + 16);
  show.forEach((ln, i) => { sx.fillStyle = '#0b0d17'; sx.fillText(ln, W * ZOOM / 2 + 2, y0 + i * 36 + 2); sx.fillStyle = '#e8f1ff'; sx.fillText(ln, W * ZOOM / 2, y0 + i * 36); });
  // little dots: which beat of how many
  if (B.lines.length > 1) B.lines.forEach((_, i) => { sx.fillStyle = i === B.i ? '#f2c14e' : 'rgba(232,241,255,.35)'; sx.fillRect(W * ZOOM / 2 - B.lines.length * 9 + i * 18, y0 - 44, 12, 5); });
  sx.restore();
}

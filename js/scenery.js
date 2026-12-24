// Background layers in game pixels: banded sky, moon, mountains, neon skyline,
// lanterns, bamboo, road and rain. Everything is whole-pixel rectangles.
import { W, H, GY } from './config.js';
import { rnd } from './util.js';

let seed = 7;
const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wrap = (off, span) => ((Math.round(off) % span) + span) % span;

// ---- sky, stars and moon (drawn once) ----
const SKY = ['#070b1a', '#0b1226', '#111a35', '#182244', '#21234a', '#2c1f4c', '#3a1b4a'];
let skyCanvas = null;
function buildSky() {
  const c = document.createElement('canvas'); c.width = W; c.height = GY;
  const x = c.getContext('2d'), band = Math.ceil(GY / SKY.length);
  SKY.forEach((col, i) => {
    x.fillStyle = col; x.fillRect(0, i * band, W, band);
    if (i > 0) { x.fillStyle = col; for (let px = 0; px < W; px += 2) x.fillRect(px + ((i % 2) ? 1 : 0), i * band - 1, 1, 1); }
  });
  x.fillStyle = '#cfe6ff';
  for (let i = 0; i < 30; i++) x.fillRect(Math.floor(sr() * W), Math.floor(sr() * GY * 0.5), 1, 1);
  // moon
  const mx = 190, my = 26, r = 13;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = i * i + j * j; if (d > r * r) continue;
    x.fillStyle = d > (r - 2) * (r - 2) ? '#9fe8cf' : '#dcfff2'; x.fillRect(mx + i, my + j, 1, 1);
  }
  x.fillStyle = '#a9dcc9'; [[-5, -3, 3], [4, 4, 2], [-2, 6, 2]].forEach(([a, b, s]) => x.fillRect(mx + a, my + b, s, s));
  x.fillStyle = '#3fe0a8';
  for (let q = 0; q < Math.PI * 2; q += 0.035) {
    const ex = Math.cos(q) * 22, ey = Math.sin(q) * 5;
    const px = mx + ex * Math.cos(-0.25) - ey * Math.sin(-0.25), py = my + ex * Math.sin(-0.25) + ey * Math.cos(-0.25);
    if (q > 0.2 && q < Math.PI - 0.2 || (px - mx) ** 2 + (py - my) ** 2 > r * r) x.fillRect(Math.round(px), Math.round(py), 1, 1);
  }
  return c;
}

// ---- generated layers ----
const SPAN_M = 640, SPAN_C = 480, SPAN_B = 520;
function heights(base, amp) {
  const pts = Array.from({ length: 17 }, () => base + sr() * amp), out = [];
  for (let x = 0; x < SPAN_M; x++) { const f = x / 40, i = Math.floor(f), t = f - i, a = pts[i % 16], b = pts[(i + 1) % 16]; out.push(Math.round(a + (b - a) * t * t * (3 - 2 * t))); }
  return out;
}
const farHills = heights(24, 26), nearHills = heights(12, 18);
const NEON = ['#3fe0a8', '#ff4d6d', '#f2c14e', '#6fa8ff'];
const city = [];
{ let x = 0; while (x < SPAN_C - 20) { const w = 12 + Math.floor(sr() * 18), h = 18 + Math.floor(sr() * 38); city.push({ x, w, h, roof: sr() < 0.45, sign: sr() < 0.45, c: NEON[Math.floor(sr() * 4)], win: Array.from({ length: 12 }, () => sr() < 0.35) }); x += w + 2 + Math.floor(sr() * 7); } }
const bamboo = Array.from({ length: 12 }, (_, i) => ({ x: i * 44 + Math.floor(sr() * 20), h: 52 + Math.floor(sr() * 40), w: 2 + Math.floor(sr() * 2) }));
const lanterns = Array.from({ length: 6 }, (_, i) => ({ x: i * 77 + 20, y: 38 + Math.floor(sr() * 22), p: sr() * 6 }));
const rain = Array.from({ length: 55 }, () => ({ x: rnd(0, W), y: rnd(0, H), s: rnd(120, 200) }));

function hills(cx, hs, off, base, col) {
  const o = wrap(off, SPAN_M); cx.fillStyle = col;
  for (let x = 0; x < W; x++) { const h = hs[(x + o) % SPAN_M]; cx.fillRect(x, base - h, 1, GY - base + h); }
}

function skyline(cx, off, t) {
  const o = wrap(off, SPAN_C);
  for (const b of city) for (const k of [0, SPAN_C]) {
    const x = b.x - o + k; if (x > W || x + b.w < 0) continue;
    const top = GY - 10 - b.h;
    cx.fillStyle = '#0c1426'; cx.fillRect(x, top, b.w, b.h + 10);
    cx.fillStyle = '#121d36'; cx.fillRect(x, top, 1, b.h + 10);
    if (b.roof) { // stepped pagoda eave
      cx.fillStyle = '#16223f';
      cx.fillRect(x - 3, top - 1, b.w + 6, 2); cx.fillRect(x - 1, top - 3, b.w + 2, 2); cx.fillRect(x + 2, top - 5, b.w - 4, 2);
      cx.fillStyle = b.c; cx.fillRect(x - 3, top - 1, 1, 1); cx.fillRect(x + b.w + 2, top - 1, 1, 1);
    }
    b.win.forEach((on, i) => {
      if (!on) return;
      const flick = Math.sin(t * 2 + i * 1.7 + b.x) > -0.6;
      cx.fillStyle = flick ? b.c : '#1a2540';
      cx.fillRect(x + 3 + (i % 2) * Math.max(4, b.w - 8), top + 5 + Math.floor(i / 2) * 7, 2, 3);
    });
    if (b.sign) { // vertical neon sign with blinking blocks
      const sx = x + b.w - 5, on = Math.sin(t * 3 + b.x) > -0.8;
      cx.fillStyle = on ? b.c : '#1a2540'; cx.fillRect(sx, top + 6, 4, 16);
      cx.fillStyle = '#0b0d17'; for (let j = 0; j < 3; j++) cx.fillRect(sx + 1, top + 8 + j * 5, 2, 2);
    }
  }
}

function holoLanterns(cx, off, t) {
  const span = 462, o = wrap(off, span);
  for (const l of lanterns) for (const k of [0, span]) {
    const x = l.x - o + k; if (x < -4 || x > W + 4) continue;
    const y = l.y + Math.round(Math.sin(t * 1.5 + l.p) * 2);
    cx.fillStyle = '#ff4d6d'; cx.fillRect(x - 2, y - 3, 4, 6); cx.fillRect(x - 3, y - 2, 6, 4);
    cx.fillStyle = '#ffd0a0'; cx.fillRect(x - 1, y - 1, 1, 2);
    cx.fillStyle = '#f2c14e'; cx.fillRect(x, y + 3, 1, 3);
  }
}

function bambooLayer(cx, off, t) {
  const o = wrap(off, SPAN_B);
  for (const b of bamboo) for (const k of [0, SPAN_B]) {
    const x = b.x - o + k; if (x < -8 || x > W + 8) continue;
    const sway = Math.round(Math.sin(t * 0.8 + b.x) * 1.5);
    cx.fillStyle = '#0c2a25'; cx.fillRect(x, GY - b.h, b.w, b.h);
    cx.fillStyle = '#16463d'; for (let y = GY - 14; y > GY - b.h; y -= 14) cx.fillRect(x - 1, y, b.w + 2, 1);
    cx.fillStyle = '#123b33';
    cx.fillRect(x + b.w + sway, GY - b.h + 3, 6, 1); cx.fillRect(x + b.w + 5 + sway, GY - b.h + 4, 3, 1);
    cx.fillRect(x - 6 + sway, GY - b.h + 9, 6, 1); cx.fillRect(x - 9 + sway, GY - b.h + 10, 3, 1);
  }
}

function road(cx, off) {
  cx.fillStyle = '#141b2e'; cx.fillRect(0, GY, W, H - GY);
  cx.fillStyle = '#1e2846'; cx.fillRect(0, GY, W, 3);
  cx.fillStyle = '#3fe0a8'; cx.fillRect(0, GY, W, 1);
  const o = wrap(off, 40);
  cx.fillStyle = '#0e1424';
  for (let x = -o; x < W + 40; x += 40) { cx.fillRect(x, GY + 3, 1, 10); cx.fillRect(x - 20, GY + 13, 1, 14); }
  cx.fillRect(0, GY + 13, W, 1);
  cx.fillStyle = '#1b2440'; for (let x = -o; x < W; x += 20) cx.fillRect(x + 6, GY + 20, 4, 1);
}

// Everything behind the characters
export function drawBackdrop(cx, scroll, t) {
  if (!skyCanvas) skyCanvas = buildSky();
  cx.drawImage(skyCanvas, 0, 0);
  hills(cx, farHills, scroll * 0.08, GY - 20, '#101a32');
  holoLanterns(cx, scroll * 0.2, t);
  hills(cx, nearHills, scroll * 0.16, GY - 6, '#15223c');
  skyline(cx, scroll * 0.32, t);
  bambooLayer(cx, scroll * 0.62, t);
  road(cx, scroll);
}

// Rain in front of everything
export function drawRain(cx, dt) {
  cx.fillStyle = 'rgba(170,200,255,.35)';
  for (const r of rain) {
    r.y += r.s * dt; r.x -= r.s * 0.25 * dt;
    if (r.y > H) { r.y = -4; r.x = rnd(0, W + 40); }
    cx.fillRect(Math.round(r.x), Math.round(r.y), 1, 3);
  }
}

// Sparks (drawn in game pixels) and floating numbers (drawn crisp on the screen layer).
import { rnd } from './util.js';
import { ZOOM, FONT } from './config.js';
import { L } from './i18n.js';

let sparksList = [], floats = [];

export function sparks(x, y, color, n = 12) {
  for (let i = 0; i < n; i++) sparksList.push({ x, y, vx: rnd(-45, 45), vy: rnd(-60, 8), c: color, a: 0, l: rnd(0.35, 0.7) });
}
export function addFloat(x, y, text, color) { floats.push({ x, y, t: text, c: color, a: 0 }); }
export function clearEffects() { sparksList = []; floats = []; }

// Pixel layer
export function drawSparks(cx, dt) {
  sparksList = sparksList.filter(p => (p.a += dt) < p.l);
  for (const p of sparksList) {
    p.vy += 140 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    cx.fillStyle = p.c; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
}

// Screen layer
export function drawFloats(sx, dt) {
  floats = floats.filter(f => (f.a += dt) < 1.2);
  sx.textAlign = 'center'; sx.font = '22px ' + FONT;
  for (const f of floats) {
    const x = Math.round(f.x * ZOOM), y = Math.round((f.y - f.a * 10) * ZOOM);
    sx.globalAlpha = 1 - f.a / 1.2;
    const t = L(f.t);
    sx.fillStyle = '#0b0d17'; sx.fillText(t, x + 3, y + 3);
    sx.fillStyle = f.c; sx.fillText(t, x, y);
  }
  sx.globalAlpha = 1;
}

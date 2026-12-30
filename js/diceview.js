// The die and the roll result. The panel and die are pixels; the text is on the screen layer.
import { G } from './state.js';
import { W, ZOOM, FONT, C } from './config.js';
import { STAT_NAMES } from './status.js';
import { L, UI } from './i18n.js';

// Shape for each die size: [corners, vertical stretch, start angle]; missing = round (d100)
const SHAPES = { 6: [4, 1, Math.PI / 4], 8: [4, 1, -Math.PI / 2], 10: [4, 1.3, -Math.PI / 2], 12: [5, 1, -Math.PI / 2], 20: [6, 1, -Math.PI / 2] };
const PX = W / 2, PY = 32, R = 13;   // die centre and size in game pixels
const BX = PX - 62, BY = 4, BW = 124, BH = 66;  // panel box

function corners(n, rot) {
  const sh = SHAPES[n]; if (!sh) return null;
  const [k, sq, a0] = sh;
  return Array.from({ length: k }, (_, i) => { const q = (i / k) * Math.PI * 2 + a0 + rot; return [Math.cos(q) * R, Math.sin(q) * R * sq]; });
}
const inside = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

function pixelDie(cx, n, rot) {
  const pts = corners(n, rot), lim = R + 6;
  const fillAt = (x, y) => (pts ? inside(pts, x + 0.5, y + 0.5) : x * x + y * y <= R * R);
  for (let y = -lim; y <= lim; y++) for (let x = -lim; x <= lim; x++) {
    if (!fillAt(x, y)) continue;
    const edge = !fillAt(x - 1, y) || !fillAt(x + 1, y) || !fillAt(x, y - 1) || !fillAt(x, y + 1);
    cx.fillStyle = edge ? C.jade : (y < -R / 3 ? '#16203c' : C.panel);
    cx.fillRect(PX + x, PY + y, 1, 1);
  }
}

// Pixel layer: panel and die
export function drawRollPixels(cx) {
  const Rl = G.roll; if (!Rl) return;
  const spinning = Rl.t < Rl.dur && !Rl.wait;
  cx.fillStyle = 'rgba(5,8,18,.86)'; cx.fillRect(BX, BY, BW, BH);
  cx.fillStyle = Rl.done ? (Rl.win ? C.jade : C.red) : '#2a3a5e';
  cx.fillRect(BX, BY, BW, 1); cx.fillRect(BX, BY + BH - 1, BW, 1); cx.fillRect(BX, BY, 1, BH); cx.fillRect(BX + BW - 1, BY, 1, BH);
  pixelDie(cx, Rl.n, spinning ? Math.round(Rl.t * 14 / 0.5) * 0.5 : 0);
}

// Screen layer: numbers and words
export function drawRollText(sx) {
  const Rl = G.roll; if (!Rl) return;
  const spinning = Rl.t < Rl.dur, x = PX * ZOOM;
  sx.textAlign = 'center';
  sx.font = '36px ' + FONT; sx.fillStyle = C.ink;
  sx.fillText(Rl.wait ? '?' : String(spinning ? 1 + Math.floor(Math.random() * Rl.n) : Rl.res.v), x, PY * ZOOM + 18);
}

// Words about the roll, for the HTML layer over the canvas (stays readable on phones)
export function rollWords(Rl = G.roll) {
  if (!Rl) return null;
  if (Rl.wait) return { head: 'd' + Rl.n + (Rl.bonus ? ' + ' + L(STAT_NAMES[Rl.stat]) + ' ' + Rl.bonus : '') + ' · ' + L(UI.need) + ' ' + Rl.T + '+', note: '', res: '', win: true, wait: true };
  const done = Rl.t >= Rl.dur;
  return {
    head: 'd' + Rl.n + (Rl.bonus ? ' + ' + L(STAT_NAMES[Rl.stat]) + ' ' + Rl.bonus : '') + ' · ' + L(UI.need) + ' ' + Rl.T + '+',
    note: done ? [L(Rl.res.note), Rl.bonus ? Rl.res.v + ' + ' + Rl.bonus + ' = ' + Rl.total : ''].filter(Boolean).join(' · ') : '',
    res: done ? L(Rl.win ? UI.success : UI.miss) + ' ' + Rl.total : '',
    win: Rl.win, done,
  };
}

// Background scenes in game pixels. Each scene has its own sky, hills, buildings, trees,
// ground and weather. The scene follows your path and the event you are in, and fades between.
// To add a scene: add an entry to SCENES using the parts below.
import { W, H, GY } from './config.js';
import { rnd } from './util.js';
import { PLACES } from './world.js';

export const SCENES = {
  village: { sky: ['#1a1030', '#2a1640', '#43204a', '#6a2c4a', '#8a3c3c', '#b05a34', '#d08a3c'], moon: ['#ffe9c0', '#f2c14e'], stars: 0.4, far: '#2a1a2e', near: '#20202a', mid: 'huts', neon: ['#f2c14e', '#ff9a4d'], trees: 'bamboo', tree: '#14261c', ground: ['#3a2a1e', '#4a3826', '#7a5a34', '#2e2218'], weather: 'fireflies' },
  sect: { sky: ['#0e1a2c', '#16263c', '#21344e', '#2e4562', '#3e5a78', '#5a7690', '#7f96a8'], moon: ['#f4f8ff', '#c9d8e8'], stars: 0.3, far: '#1c2c40', near: '#22364a', mid: 'pagodas', neon: ['#ff4d6d', '#f2c14e'], trees: 'pine', tree: '#14302a', ground: ['#3a4250', '#4a5466', '#8a94a8', '#2a303c'], weather: 'mist', amp: 1.6 },
  mountain: { sky: ['#0a1424', '#101e32', '#18293f', '#22364e', '#2e4660', '#3e5872', '#4e6a84'], moon: ['#dcfff2', '#9fe8cf'], stars: 0.6, far: '#16243a', near: '#1c2e44', mid: 'none', neon: ['#3fe0a8'], trees: 'pine', tree: '#12281f', ground: ['#2e3644', '#3a4456', '#6b7a8e', '#222834'], weather: 'mist', amp: 2 },
  academy: { sky: ['#0a0618', '#140a2a', '#1e0f3c', '#2a1650', '#381e62', '#46286e', '#563278'], moon: ['#efe0ff', '#c084ff'], stars: 1, far: '#1a1030', near: '#22163e', mid: 'spires', neon: ['#c084ff', '#6fa8ff', '#f2c14e'], trees: 'none', tree: '#000', ground: ['#2a2240', '#382e54', '#8a7ab8', '#1e1830'], weather: 'stars' },
  city: { sky: ['#070b1a', '#0b1226', '#111a35', '#182244', '#21234a', '#2c1f4c', '#3a1b4a'], moon: ['#ffe9c0', '#f2c14e'], stars: 0.4, far: '#101a32', near: '#15223c', mid: 'town', neon: ['#e84a3a', '#f2c14e', '#ff9a4d'], trees: 'willow', tree: '#0c2a25', ground: ['#2a2430', '#3a3240', '#8a7a62', '#1a1620'], weather: 'rain' },
  neoncity: { cyber: true, sky: ['#070b1a', '#0b1226', '#111a35', '#182244', '#21234a', '#2c1f4c', '#3a1b4a'], moon: ['#dcfff2', '#9fe8cf'], stars: 0.4, far: '#101a32', near: '#15223c', mid: 'neon', neon: ['#3fe0a8', '#ff4d6d', '#f2c14e', '#6fa8ff'], trees: 'bamboo', tree: '#0c2a25', ground: ['#141b2e', '#1e2846', '#3fe0a8', '#0e1424'], weather: 'rain' },
  lab: { cyber: true, sky: ['#03101a', '#061826', '#0a2232', '#0e2c3e', '#12364a', '#164054', '#1a4a5e'], moon: ['#c8f6ff', '#6fdcff'], stars: 0.2, far: '#0a1e2a', near: '#0e2634', mid: 'neon', neon: ['#6fdcff', '#3fe0a8', '#ffffff'], trees: 'none', tree: '#000', ground: ['#0e1a24', '#16283a', '#6fdcff', '#0a141c'], weather: 'rain' },
  market: { sky: ['#0e0816', '#1a0c22', '#28102c', '#361434', '#46183a', '#561c3e', '#662040'], moon: ['#ffe0d0', '#ff9a7a'], stars: 0.2, far: '#200c1e', near: '#2a1024', mid: 'town', neon: ['#ff4d6d', '#f2c14e', '#ff9a4d'], trees: 'lanterns', tree: '#000', ground: ['#2a1420', '#3a1c2c', '#f2c14e', '#1e0e16'], weather: 'rain' },
  neonmarket: { cyber: true, sky: ['#0e0816', '#1a0c22', '#28102c', '#361434', '#46183a', '#561c3e', '#662040'], moon: ['#ffe0d0', '#ff9a7a'], stars: 0.2, far: '#200c1e', near: '#2a1024', mid: 'neon', neon: ['#ff4d6d', '#f2c14e', '#ff9a4d'], trees: 'lanterns', tree: '#000', ground: ['#2a1420', '#3a1c2c', '#f2c14e', '#1e0e16'], weather: 'rain' },
  bamboo: { sky: ['#06140e', '#0a1c14', '#0e241a', '#122c20', '#163426', '#1a3c2c', '#1e4432'], moon: ['#eaffe0', '#b8f0a0'], stars: 0.5, far: '#0e2418', near: '#12301e', mid: 'none', neon: ['#3fe0a8'], trees: 'grove', tree: '#0e3a22', ground: ['#1a2a1a', '#243a22', '#4a7a3a', '#121e12'], weather: 'fireflies' },
  cemetery: { sky: ['#0a0e0c', '#101612', '#161e18', '#1c261e', '#222e24', '#28362a', '#2e3e30'], moon: ['#e0ffe8', '#8affb8'], stars: 0.2, far: '#141c18', near: '#1a241e', mid: 'tombs', neon: ['#8affb8', '#3fe0a8'], trees: 'dead', tree: '#141814', ground: ['#1c221e', '#262e28', '#4a5a4e', '#141814'], weather: 'wisps' },
  demon: { sky: ['#0e0204', '#1a0408', '#2a060c', '#3e0810', '#560a14', '#700e18', '#8a141c'], moon: ['#ffb0a0', '#ff4d6d'], stars: 0, far: '#200408', near: '#2a060a', mid: 'ruins', neon: ['#ff4d6d', '#ff8a3d'], trees: 'dead', tree: '#140204', ground: ['#1e0a0c', '#2e0e12', '#ff4d6d', '#140608'], weather: 'embers' },
  heaven: { sky: ['#fff6dc', '#ffeec4', '#fde4ac', '#f8d896', '#f2ca82', '#eabc70', '#e0ae60'], moon: ['#ffffff', '#fff2b0'], stars: 0, far: '#f4e4c0', near: '#efd8a8', mid: 'palace', neon: ['#f2c14e', '#ffffff'], trees: 'none', tree: '#000', ground: ['#f6eedc', '#fff8e8', '#f2c14e', '#e0d0b0'], weather: 'petals' },
};

// Build one scene for every place from its look (see world.js)
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, c, f) => '#' + hex(a).map((v, i) => Math.round(v + (hex(c)[i] - v) * f).toString(16).padStart(2, '0')).join('');
export function addPlaceScenes(places) {
  for (const p of places) {
    const L = p.look, cyb = p.region === 'neon', base = SCENES[cyb && L.b === 'city' ? 'neoncity' : cyb && L.b === 'market' ? 'neonmarket' : L.b] || SCENES.city, sc = { ...base };
    if (L.s) sc.sky = Array.from({ length: 7 }, (_, i) => mix(L.s[0], L.s[1], i / 6));
    if (L.s) { sc.far = mix(L.s[0], '#000000', 0.35); sc.near = mix(L.s[0], '#000000', 0.15); }
    if (L.m) sc.mid = L.m;
    if (L.t) sc.trees = L.t;
    if (L.w) sc.weather = L.w;
    if (L.cy) sc.mixNeon = ['#3fe0a8', '#ff4d6d', '#6fa8ff'];
    if (L.g) sc.ground = [L.g, mix(L.g, '#ffffff', 0.15), mix(L.g, '#ffffff', 0.4), mix(L.g, '#000000', 0.3)];
    SCENES[p.id] = sc;
  }
}

let seed = 7;
const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wrap = (off, span) => ((Math.round(off) % span) + span) % span;

// ---- shared random layout, coloured per scene ----
const SPAN_M = 640, SPAN_C = 480, SPAN_B = 520;
function heights(base, amp) {
  const pts = Array.from({ length: 17 }, () => base + sr() * amp), out = [];
  for (let x = 0; x < SPAN_M; x++) { const f = x / 40, i = Math.floor(f), t = f - i, a = pts[i % 16], c = pts[(i + 1) % 16]; out.push(Math.round(a + (c - a) * t * t * (3 - 2 * t))); }
  return out;
}
const farHills = heights(24, 26), nearHills = heights(12, 18);
const lots = [];
{ let x = 0; while (x < SPAN_C - 20) { const w = 12 + Math.floor(sr() * 18), h = 18 + Math.floor(sr() * 38); lots.push({ x, w, h, roof: sr() < 0.45, sign: sr() < 0.45, c: Math.floor(sr() * 4), win: Array.from({ length: 12 }, () => sr() < 0.35) }); x += w + 2 + Math.floor(sr() * 7); } }
const stalks = Array.from({ length: 12 }, (_, i) => ({ x: i * 44 + Math.floor(sr() * 20), h: 52 + Math.floor(sr() * 40), w: 2 + Math.floor(sr() * 2) }));
const lanterns = Array.from({ length: 6 }, (_, i) => ({ x: i * 77 + 20, y: 38 + Math.floor(sr() * 22), p: sr() * 6 }));
const parts = Array.from({ length: 55 }, () => ({ x: rnd(0, W), y: rnd(0, H), s: rnd(0.6, 1), p: rnd(0, 6) }));
const starPos = Array.from({ length: 60 }, () => [Math.floor(sr() * W), Math.floor(sr() * GY * 0.6)]);

// ---- sky (drawn once per scene) ----
const skies = {};
function buildSky(sc) {
  const c = document.createElement('canvas'); c.width = W; c.height = GY;
  const x = c.getContext('2d'), band = Math.ceil(GY / sc.sky.length);
  sc.sky.forEach((col, i) => {
    x.fillStyle = col; x.fillRect(0, i * band, W, band);
    if (i > 0) for (let px = 0; px < W; px += 2) x.fillRect(px + (i % 2), i * band - 1, 1, 1);
  });
  x.fillStyle = '#e8f0ff';
  starPos.slice(0, Math.round(60 * sc.stars)).forEach(([a, c2]) => x.fillRect(a, c2, 1, 1));
  const mx = 190, my = 26, r = 13;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = i * i + j * j; if (d > r * r) continue;
    x.fillStyle = d > (r - 2) * (r - 2) ? sc.moon[1] : sc.moon[0]; x.fillRect(mx + i, my + j, 1, 1);
  }
  return c;
}

function hills(cx, hs, off, base, col, amp = 1) {
  const o = wrap(off, SPAN_M); cx.fillStyle = col;
  for (let x = 0; x < W; x++) { const h = Math.round(hs[(x + o) % SPAN_M] * amp); cx.fillRect(x, base - h, 1, GY - base + h); }
}

// ---- middle layers ----
const MID = {
  none() {},
  neon(cx, sc, off, t) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k; if (x > W || x + b.w < 0) continue;
      const top = GY - 10 - b.h, col = sc.neon[b.c % sc.neon.length];
      cx.fillStyle = '#0c1426'; cx.fillRect(x, top, b.w, b.h + 10);
      if (b.roof) { cx.fillStyle = '#16223f'; cx.fillRect(x - 3, top - 1, b.w + 6, 2); cx.fillRect(x - 1, top - 3, b.w + 2, 2); cx.fillRect(x + 2, top - 5, b.w - 4, 2); }
      b.win.forEach((on, i) => { if (!on) return; cx.fillStyle = Math.sin(t * 2 + i * 1.7 + b.x) > -0.6 ? col : '#1a2540'; cx.fillRect(x + 3 + (i % 2) * Math.max(4, b.w - 8), top + 5 + Math.floor(i / 2) * 7, 2, 3); });
      if (b.sign) { cx.fillStyle = Math.sin(t * 3 + b.x) > -0.8 ? col : '#1a2540'; cx.fillRect(x + b.w - 5, top + 6, 4, 16); cx.fillStyle = '#0b0d17'; for (let j = 0; j < 3; j++) cx.fillRect(x + b.w - 4, top + 8 + j * 5, 2, 2); }
    }
  },
  // a wuxia town: wooden houses, curved tile roofs with upturned ends, paper lanterns, a watch tower now and then
  town(cx, sc, off, t) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k, w = Math.max(14, b.w), h = 12 + (b.h % 14) + (b.c === 3 ? 14 : 0); if (x > W + 6 || x + w < -6) continue;
      const top = GY - 6 - h;
      cx.fillStyle = '#2a1c18'; cx.fillRect(x, top, w, h + 6);
      cx.fillStyle = '#3a2620'; for (let j = 4; j < h; j += 6) cx.fillRect(x, top + j, w, 1);
      cx.fillStyle = '#20141a'; cx.fillRect(x + 2, top + 2, 1, h + 4); cx.fillRect(x + w - 3, top + 2, 1, h + 4);
      b.win.slice(0, 3).forEach((on, i) => { if (!on) return; cx.fillStyle = Math.sin(t * 1.2 + i + b.x) > -0.7 ? '#e8b060' : '#5a3a20'; cx.fillRect(x + 4 + i * Math.max(4, Math.floor((w - 8) / 3)), top + h - 6, 3, 3); });
      // roof: two tiers of dark tiles, ends turned up
      const roof = b.c % 2 ? '#1e2a3a' : '#2a1e2e', rim = b.c % 2 ? '#3a4a5e' : '#4a3448';
      cx.fillStyle = roof; for (let j = 0; j < 4; j++) cx.fillRect(x - 4 + j, top - j, w + 8 - j * 2, 1);
      cx.fillStyle = rim; cx.fillRect(x - 5, top, 2, 1); cx.fillRect(x + w + 3, top, 2, 1); cx.fillRect(x - 6, top - 1, 1, 1); cx.fillRect(x + w + 5, top - 1, 1, 1);
      if (b.roof) { const rw = Math.max(6, w - 8); cx.fillStyle = roof; for (let j = 0; j < 3; j++) cx.fillRect(x + (w - rw) / 2 - 2 + j, top - 6 - j, rw + 4 - j * 2, 1); cx.fillStyle = rim; cx.fillRect(x + (w - rw) / 2 - 3, top - 6, 1, 1); cx.fillRect(x + (w + rw) / 2 + 2, top - 6, 1, 1); cx.fillStyle = '#2a1c18'; cx.fillRect(x + (w - rw) / 2, top - 4, rw, 4); }
      if (b.sign && sc.mixNeon && b.c % 2) { cx.fillStyle = Math.sin(t * 3 + b.x) > -0.8 ? sc.mixNeon[b.c % sc.mixNeon.length] : '#1a2540'; cx.fillRect(x + w - 4, top + 3, 3, 12); cx.fillStyle = '#0b0d17'; for (let j = 0; j < 3; j++) cx.fillRect(x + w - 3, top + 5 + j * 4, 1, 2); }
      else if (b.sign) { const ly = top + 2 + Math.round(Math.sin(t * 1.5 + b.x) * 0.6), col = sc.neon[b.c % sc.neon.length];
        cx.fillStyle = '#20141a'; cx.fillRect(x + 1, top + 1, 1, 2); cx.fillStyle = col; cx.fillRect(x, ly + 2, 3, 4); cx.fillStyle = '#5a1a14'; cx.fillRect(x, ly + 3, 3, 1);
        cx.fillStyle = 'rgba(255,190,110,.12)'; cx.fillRect(x - 2, ly, 7, 8); }
    }
  },
  huts(cx, sc, off, t) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k, w = Math.min(20, b.w), h = 8 + (b.h % 8); if (x > W || x + w < 0) continue;
      const top = GY - 4 - h;
      cx.fillStyle = '#3a2418'; cx.fillRect(x, top, w, h + 4);
      cx.fillStyle = '#8a6a3a'; for (let j = 0; j < 5; j++) cx.fillRect(x - 3 + j, top - j, w + 6 - j * 2, 1);
      if (b.win[0]) { cx.fillStyle = Math.sin(t + b.x) > -0.5 ? sc.neon[0] : '#5a3a20'; cx.fillRect(x + Math.floor(w / 2) - 1, top + 3, 3, 3); }
    }
    cx.fillStyle = 'rgba(160,190,220,.15)'; for (let y = GY - 3; y < GY; y += 2) cx.fillRect(0, y, W, 1);
  },
  pagodas(cx, sc, off) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) if (b.roof) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k; if (x > W + 10 || x + b.w < -10) continue;
      const tiers = 2 + (b.h % 3), w = Math.max(10, b.w - 4); let y = GY - 14;
      for (let i = 0; i < tiers; i++) {
        const tw = w - i * 3; cx.fillStyle = '#1a2436'; cx.fillRect(x + i * 1.5, y - 8, tw, 8);
        cx.fillStyle = '#2a3a52'; cx.fillRect(x - 3 + i * 1.5, y - 9, tw + 6, 2);
        cx.fillStyle = sc.neon[0]; cx.fillRect(x - 3 + i * 1.5, y - 9, 1, 1); cx.fillRect(x + tw + 2 + i * 1.5, y - 9, 1, 1);
        y -= 10;
      }
      cx.fillStyle = sc.neon[1 % sc.neon.length]; cx.fillRect(x + w / 2 - 1, y - 2, 2, 4);
    }
  },
  spires(cx, sc, off, t) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k, w = Math.max(5, Math.floor(b.w / 3)), h = b.h + 10; if (x > W || x + w < 0) continue;
      const top = GY - 6 - h;
      cx.fillStyle = '#1e1438'; cx.fillRect(x, top, w, h + 6);
      for (let j = 0; j < 4; j++) cx.fillRect(x + j, top - 4 + j, w - j * 2, 1);
      cx.fillStyle = sc.neon[b.c % sc.neon.length]; cx.fillRect(x + Math.floor(w / 2), top - 6, 1, 2);
      if (b.win[1]) cx.fillRect(x + 1, top + 6, w - 2, 2);
      if (b.sign) { const yy = top - 14 + Math.round(Math.sin(t * 1.5 + b.x) * 3); cx.fillRect(x + w + 3, yy, 2, 3); cx.fillRect(x + w + 2, yy + 1, 4, 1); }
    }
  },
  tombs(cx, sc, off) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k; if (x > W || x < -10) continue;
      const h = 5 + (b.h % 6);
      cx.fillStyle = '#3a443e'; cx.fillRect(x, GY - h, 5, h); cx.fillRect(x + 1, GY - h - 1, 3, 1);
      cx.fillStyle = '#26302a'; cx.fillRect(x + 2, GY - h + 2, 1, 2);
      if (b.roof) { cx.fillStyle = '#3a443e'; cx.fillRect(x + 9, GY - 9, 2, 9); cx.fillRect(x + 7, GY - 7, 6, 1); }
    }
  },
  ruins(cx, sc, off, t) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k; if (x > W || x + b.w < 0) continue;
      const h = Math.floor(b.h * 0.8), top = GY - 8 - h;
      cx.fillStyle = '#120204'; cx.fillRect(x, top + (b.c * 3), b.w - (b.c % 2) * 4, h + 8 - b.c * 3);
      if (b.roof) { cx.fillStyle = '#1e0408'; cx.fillRect(x - 2, top - 1, b.w - 3, 2); cx.fillStyle = sc.neon[0]; cx.fillRect(x - 2, top - 1, 1, 1); }
      b.win.forEach((on, i) => { if (on && i < 6) { cx.fillStyle = Math.sin(t * 4 + i + b.x) > 0 ? '#ff4d6d' : '#5a0a14'; cx.fillRect(x + 3 + (i % 2) * 5, top + 6 + Math.floor(i / 2) * 7, 2, 2); } });
    }
  },
  walls(cx, sc, off, t) {
    const o = wrap(off, SPAN_C);
    cx.fillStyle = '#0e0c14'; cx.fillRect(0, GY - 22, W, 22);
    for (let x = -(o % 8); x < W; x += 8) cx.fillRect(x, GY - 26, 4, 4);
    for (const b of lots) if (b.roof) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k; if (x > W || x < -16) continue;
      const h = 30 + (b.h % 20);
      cx.fillStyle = '#16121e'; cx.fillRect(x, GY - h, 12, h);
      for (let j = 0; j < 3; j++) cx.fillRect(x - 1 + j * 5, GY - h - 3, 3, 3);
      cx.fillStyle = Math.sin(t * 2 + b.x) > -0.4 ? sc.neon[0] : '#2a1a1a'; cx.fillRect(x + 5, GY - h + 6, 2, 3);
    }
  },
  gate(cx, sc, off) {
    MID.pagodas(cx, sc, off);
    const o = wrap(off * 0.5, SPAN_C), x = 120 - (o % SPAN_C) + (o > 300 ? SPAN_C : 0);
    if (x > -60 && x < W + 10) {
      cx.fillStyle = '#2a1a1a'; cx.fillRect(x, GY - 40, 4, 40); cx.fillRect(x + 40, GY - 40, 4, 40);
      cx.fillStyle = sc.neon[0]; cx.fillRect(x - 6, GY - 44, 56, 3); cx.fillStyle = '#3a2420'; cx.fillRect(x - 3, GY - 38, 50, 2);
      cx.fillStyle = sc.neon[1 % sc.neon.length]; cx.fillRect(x + 18, GY - 37, 8, 5);
    }
  },
  temple(cx, sc, off, t) {
    const o = wrap(off * 0.6, SPAN_C);
    for (const k of [0, SPAN_C]) {
      const x = 150 - o + k; if (x < -70 || x > W + 10) continue;
      for (let i = 0; i < 5; i++) {
        const w = 56 - i * 9, y = GY - 10 - i * 11;
        cx.fillStyle = '#1e1a22'; cx.fillRect(x - w / 2, y - 9, w, 9);
        cx.fillStyle = '#3a3240'; cx.fillRect(x - w / 2 - 4, y - 10, w + 8, 2);
        cx.fillStyle = sc.neon[0]; cx.fillRect(x - w / 2 - 4, y - 10, 1, 1); cx.fillRect(x + w / 2 + 3, y - 10, 1, 1);
      }
      cx.fillStyle = Math.sin(t * 2) > 0 ? sc.neon[0] : '#5a4a2a'; cx.fillRect(x - 1, GY - 70, 2, 6);
    }
    MID.huts(cx, sc, off, t);
  },
  stalls(cx, sc, off, t) {
    MID[sc.cyber ? 'neon' : 'town'](cx, sc, off, t);
    const o = wrap(off * 1.5, 60);
    for (let x = -o; x < W + 60; x += 60) {
      cx.fillStyle = sc.neon[(x / 60 | 0) & 1 ? 0 : 1 % sc.neon.length]; cx.fillRect(x, GY - 16, 26, 3);
      cx.fillStyle = '#2a1a1a'; cx.fillRect(x + 1, GY - 13, 2, 13); cx.fillRect(x + 23, GY - 13, 2, 13); cx.fillRect(x + 1, GY - 6, 24, 2);
    }
  },
  tents(cx, sc, off) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k, w = Math.min(22, b.w); if (x > W || x + w < 0) continue;
      const h = 10 + (b.h % 6);
      cx.fillStyle = b.c % 2 ? '#c87a3a' : '#e0d0b0';
      for (let j = 0; j < h; j++) cx.fillRect(x + Math.floor(j * w / (2 * h)), GY - h + j, Math.max(1, w - Math.floor(j * w / h)), 1);
      cx.fillStyle = '#3a2418'; cx.fillRect(x + w / 2 - 1, GY - 5, 3, 5);
    }
  },
  docks(cx, sc, off, t) {
    MID[sc.mixNeon ? 'town' : 'huts'](cx, sc, off, t);
    cx.fillStyle = 'rgba(80,160,220,.25)'; cx.fillRect(0, GY - 8, W, 8);
    cx.fillStyle = 'rgba(200,230,255,.3)'; for (let x = -(wrap(off, 12)); x < W; x += 12) cx.fillRect(x + Math.round(Math.sin(t * 2 + x) * 2), GY - 5, 4, 1);
    const o = wrap(off * 0.5, 300);
    for (let x = -o; x < W + 300; x += 150) {
      cx.fillStyle = '#3a2418'; cx.fillRect(x, GY - 10, 24, 3); cx.fillRect(x + 3, GY - 7, 18, 2);
      cx.fillStyle = '#d8d0c0'; for (let j = 0; j < 10; j++) cx.fillRect(x + 12, GY - 20 + j, Math.floor(j / 1.5), 1);
      cx.fillStyle = '#3a2418'; cx.fillRect(x + 11, GY - 21, 1, 11);
    }
  },
  rocks(cx, sc, off) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k, w = Math.max(6, b.w - 6), h = b.h + 8; if (x > W || x + w < 0) continue;
      cx.fillStyle = '#1a1e28'; for (let j = 0; j < h; j++) { const ww = Math.max(2, Math.round(w * (0.5 + 0.5 * Math.sin((j / h) * 3 + b.x)))); cx.fillRect(x + (w - ww) / 2, GY - h + j, ww, 1); }
      cx.fillStyle = 'rgba(255,255,255,.08)'; cx.fillRect(x + 1, GY - h, 1, h);
    }
  },
  dunes(cx, sc, off) {
    const o = wrap(off * 0.5, SPAN_M);
    for (let x = 0; x < W; x++) { const h = 6 + Math.round(5 * Math.sin((x + o) / 30) + 3 * Math.sin((x + o) / 11)); cx.fillStyle = '#c8904a'; cx.fillRect(x, GY - h, 1, h); cx.fillStyle = '#e0b06a'; cx.fillRect(x, GY - h, 1, 1); }
  },
  isles(cx, sc, off, t) {
    const o = wrap(off * 0.4, SPAN_C);
    for (const b of lots) if (b.sign) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k, w = b.w + 10, y = 30 + (b.h % 40) + Math.round(Math.sin(t + b.x) * 2); if (x > W || x + w < 0) continue;
      cx.fillStyle = '#ffffff'; cx.fillRect(x, y, w, 3);
      cx.fillStyle = '#c8a878'; for (let j = 0; j < 6; j++) cx.fillRect(x + j * 2, y + 3 + j, w - j * 4, 1);
      cx.fillStyle = '#7ac06a'; cx.fillRect(x + 2, y - 2, w - 4, 2);
      if (b.roof) { cx.fillStyle = '#e0a83a'; cx.fillRect(x + w / 2 - 4, y - 8, 8, 6); cx.fillRect(x + w / 2 - 6, y - 9, 12, 2); }
    }
    MID.palace(cx, sc, off, t);
  },
  castle(cx, sc, off, t) {
    MID.walls(cx, sc, off, t);
    const o = wrap(off * 0.3, SPAN_C);
    for (const k of [0, SPAN_C]) {
      const x = 130 - o + k; if (x < -90 || x > W + 10) continue;
      cx.fillStyle = '#08030a';
      cx.fillRect(x - 30, GY - 62, 60, 62); cx.fillRect(x - 46, GY - 48, 14, 48); cx.fillRect(x + 32, GY - 48, 14, 48); cx.fillRect(x - 8, GY - 88, 16, 26);
      for (const [tx, ty, tw] of [[x - 46, GY - 48, 14], [x + 32, GY - 48, 14], [x - 30, GY - 62, 60], [x - 8, GY - 88, 16]]) for (let j = 0; j < tw; j += 4) cx.fillRect(tx + j, ty - 3, 2, 3);
      for (let j = 0; j < 10; j++) cx.fillRect(x - j / 2, GY - 98 + j, j + 1, 1);
      const on = Math.sin(t * 3) > -0.5;
      cx.fillStyle = on ? '#ff4d6d' : '#7a1020';
      for (const [wx, wy] of [[x - 18, GY - 50], [x + 14, GY - 50], [x - 2, GY - 78], [x - 41, GY - 38], [x + 37, GY - 38], [x - 18, GY - 30], [x + 14, GY - 30]]) cx.fillRect(wx, wy, 3, 4);
      cx.fillStyle = '#2a0408'; cx.fillRect(x - 6, GY - 16, 12, 16);
    }
  },
  palace(cx, sc, off) {
    const o = wrap(off, SPAN_C);
    for (const b of lots) if (b.roof || b.sign) for (const k of [0, SPAN_C]) {
      const x = b.x - o + k; if (x > W || x + b.w < 0) continue;
      const top = GY - 20 - b.h;
      cx.fillStyle = '#ffffff'; cx.fillRect(x - 6, top + 14, b.w + 12, 5); cx.fillRect(x - 2, top + 12, b.w + 4, 2);
      cx.fillStyle = '#f6e6c0'; cx.fillRect(x + 2, top + 4, b.w - 4, 10);
      cx.fillStyle = '#e0a83a'; cx.fillRect(x - 1, top + 2, b.w + 2, 2); cx.fillRect(x + 2, top, b.w - 4, 2);
    }
  },
};

// ---- trees ----
const TREES = {
  none() {},
  bamboo(cx, sc, off, t, dense = false) {
    const o = wrap(off, SPAN_B);
    for (const s of stalks) for (const k of [0, SPAN_B]) for (const d of dense ? [0, 22] : [0]) {
      const x = s.x - o + k + d; if (x < -8 || x > W + 8) continue;
      const sway = Math.round(Math.sin(t * 0.8 + s.x) * 1.5);
      cx.fillStyle = sc.tree; cx.fillRect(x, GY - s.h, s.w, s.h);
      cx.fillStyle = '#16463d'; for (let y = GY - 14; y > GY - s.h; y -= 14) cx.fillRect(x - 1, y, s.w + 2, 1);
      cx.fillStyle = sc.tree; cx.fillRect(x + s.w + sway, GY - s.h + 3, 6, 1); cx.fillRect(x - 6 + sway, GY - s.h + 9, 6, 1);
    }
  },
  grove(cx, sc, off, t) { TREES.bamboo(cx, sc, off, t, true); },
  pine(cx, sc, off) {
    const o = wrap(off, SPAN_B);
    for (const s of stalks) for (const k of [0, SPAN_B]) {
      const x = s.x - o + k; if (x < -12 || x > W + 12) continue;
      const h = Math.floor(s.h * 0.5);
      cx.fillStyle = '#2a1e16'; cx.fillRect(x, GY - 6, 2, 6);
      cx.fillStyle = sc.tree; for (let j = 0; j < h; j++) { const w = Math.floor((j % 10) / 2) + Math.floor(j / 10) * 2 + 1; cx.fillRect(x + 1 - w, GY - 6 - h + j, w * 2, 1); }
    }
  },
  dead(cx, sc, off) {
    const o = wrap(off, SPAN_B);
    for (const s of stalks) for (const k of [0, SPAN_B]) {
      const x = s.x - o + k; if (x < -10 || x > W + 10) continue;
      const h = Math.floor(s.h * 0.6);
      cx.fillStyle = sc.tree; cx.fillRect(x, GY - h, 2, h);
      cx.fillRect(x - 5, GY - h + 6, 5, 1); cx.fillRect(x - 6, GY - h + 4, 1, 2); cx.fillRect(x + 2, GY - h + 12, 6, 1); cx.fillRect(x + 7, GY - h + 10, 1, 2);
    }
  },
  forest(cx, sc, off, t) {
    const o = wrap(off, SPAN_B);
    for (const st of stalks) for (const k of [0, SPAN_B]) for (const d of [0, 21]) {
      const x = st.x - o + k + d; if (x < -14 || x > W + 14) continue;
      const h = Math.floor(st.h * 0.55), r = 6 + (st.w % 3) * 2;
      cx.fillStyle = '#2a1e14'; cx.fillRect(x, GY - h, 2, h);
      cx.fillStyle = sc.leaf || '#1a3a22';
      for (let j = -r; j <= r; j++) { const ww = Math.round(Math.sqrt(r * r - j * j)); cx.fillRect(x + 1 - ww, GY - h - r + j, ww * 2, 1); }
    }
  },
  cherry(cx, sc, off, t) { const keep = sc.leaf; sc.leaf = '#e890b0'; TREES.forest(cx, sc, off, t); sc.leaf = keep; },
  willow(cx, sc, off, t) {
    const o = wrap(off, SPAN_B);
    for (const st of stalks) for (const k of [0, SPAN_B]) {
      const x = st.x - o + k; if (x < -14 || x > W + 14) continue;
      const h = Math.floor(st.h * 0.6);
      cx.fillStyle = '#2a1e14'; cx.fillRect(x, GY - h, 2, h);
      cx.fillStyle = '#3a6a3a';
      for (let i = -8; i <= 8; i += 2) { const len = 10 + ((i + 8) % 5) * 3, sw = Math.round(Math.sin(t + i) * 1); cx.fillRect(x + i + sw, GY - h, 1, len); }
      cx.fillRect(x - 8, GY - h - 2, 18, 2);
    }
  },
  reeds(cx, sc, off, t) {
    const o = wrap(off, 30);
    for (let x = -o; x < W + 30; x += 3) { const h = 6 + ((x * 7) % 9 + 9) % 9; cx.fillStyle = '#3a5a2a'; cx.fillRect(x + Math.round(Math.sin(t + x) * 1), GY - h, 1, h); }
  },
  palm(cx, sc, off) {
    const o = wrap(off, SPAN_B);
    for (const st of stalks) for (const k of [0, SPAN_B]) {
      const x = st.x - o + k; if (x < -14 || x > W + 14) continue;
      const h = Math.floor(st.h * 0.5);
      cx.fillStyle = '#6a4a2a'; for (let j = 0; j < h; j++) cx.fillRect(x + Math.round(j / 8), GY - j, 2, 1);
      cx.fillStyle = '#2a7a3a'; const tx = x + Math.round(h / 8), ty = GY - h;
      for (let i = 0; i < 9; i++) { cx.fillRect(tx - i, ty + Math.floor(i / 2), 1, 1); cx.fillRect(tx + i, ty + Math.floor(i / 2), 1, 1); cx.fillRect(tx - i, ty - 1, 1, 1); cx.fillRect(tx + i, ty - 1, 1, 1); }
    }
  },
  cactus(cx, sc, off) {
    const o = wrap(off, SPAN_B);
    for (const st of stalks) for (const k of [0, SPAN_B]) {
      const x = st.x - o + k; if (x < -8 || x > W + 8) continue;
      const h = 8 + st.w * 3;
      cx.fillStyle = '#3a6a3a'; cx.fillRect(x, GY - h, 3, h); cx.fillRect(x - 3, GY - h + 4, 3, 2); cx.fillRect(x - 3, GY - h + 1, 2, 4); cx.fillRect(x + 3, GY - h + 6, 3, 2); cx.fillRect(x + 4, GY - h + 3, 2, 4);
    }
  },
  lanterns(cx, sc, off, t) {
    const o = wrap(off, 462);
    cx.fillStyle = '#3a2020'; cx.fillRect(0, 44, W, 1);
    for (const l of lanterns) for (const k of [0, 462]) for (const d of [0, 38]) {
      const x = l.x - o + k + d; if (x < -4 || x > W + 4) continue;
      cx.fillStyle = sc.neon[(l.x + d) % sc.neon.length | 0] || '#ff4d6d';
      cx.fillRect(x - 2, 46, 4, 5); cx.fillRect(x - 1, 45, 2, 1);
    }
  },
};

function lanternsAir(cx, off, t, col) {
  const o = wrap(off, 462);
  for (const l of lanterns) for (const k of [0, 462]) {
    const x = l.x - o + k; if (x < -4 || x > W + 4) continue;
    const y = l.y + Math.round(Math.sin(t * 1.5 + l.p) * 2);
    cx.fillStyle = col; cx.fillRect(x - 2, y - 3, 4, 6); cx.fillRect(x - 3, y - 2, 6, 4);
  }
}

function ground(cx, sc, off) {
  const [base, top, line, seam] = sc.ground;
  cx.fillStyle = base; cx.fillRect(0, GY, W, H - GY);
  cx.fillStyle = top; cx.fillRect(0, GY, W, 3);
  cx.fillStyle = line; cx.fillRect(0, GY, W, 1);
  const o = wrap(off, 40);
  cx.fillStyle = seam;
  for (let x = -o; x < W + 40; x += 40) { cx.fillRect(x, GY + 3, 1, 10); cx.fillRect(x - 20, GY + 13, 1, 14); }
  cx.fillRect(0, GY + 13, W, 1);
}

// Draw one scene's backdrop
function drawScene(cx, name, scroll, t) {
  const sc = SCENES[name] || SCENES.city;
  if (!skies[name]) skies[name] = buildSky(sc);
  cx.drawImage(skies[name], 0, 0);
  hills(cx, farHills, scroll * 0.08, GY - 20, sc.far, sc.amp || 1);
  if (name === 'city' || name === 'market') lanternsAir(cx, scroll * 0.2, t, '#ff4d6d');
  hills(cx, nearHills, scroll * 0.16, GY - 6, sc.near, sc.amp ? sc.amp * 0.8 : 1);
  MID[sc.mid](cx, sc, scroll * 0.32, t);
  TREES[sc.trees](cx, sc, scroll * 0.62, t);
  ground(cx, sc, scroll);
}

// Everything behind the characters, with a fade when the scene changes
let shown = null, prev = null, fade = 1;
export function drawBackdrop(cx, scroll, t, name, dt = 0.016) {
  if (name !== shown) { prev = shown; shown = name; fade = prev ? 0 : 1; }
  if (fade < 1 && prev) {
    drawScene(cx, prev, scroll, t);
    fade = Math.min(1, fade + dt * 1.2);
    cx.save(); cx.globalAlpha = fade; drawScene(cx, shown, scroll, t); cx.restore();
  } else drawScene(cx, shown, scroll, t);
}

// Weather in front of everything
export function drawWeather(cx, dt, t, name) {
  const kind = (SCENES[name] || SCENES.city).weather;
  for (const p of parts) {
    if (kind === 'rain') { p.y += 160 * p.s * dt; p.x -= 40 * p.s * dt; cx.fillStyle = 'rgba(170,200,255,.35)'; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 3); }
    else if (kind === 'embers') { p.y -= 20 * p.s * dt; p.x += Math.sin(t + p.p) * 6 * dt; cx.fillStyle = p.s > 0.8 ? '#ffb04d' : '#ff4d6d'; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    else if (kind === 'fireflies' || kind === 'wisps') { p.x += Math.sin(t * 0.7 + p.p) * 8 * dt; p.y += Math.cos(t * 0.5 + p.p) * 5 * dt; if (Math.sin(t * 3 + p.p * 5) > 0.3 && p.y > 40) { cx.fillStyle = kind === 'wisps' ? '#8affb8' : '#e8ff8a'; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); } }
    else if (kind === 'petals') { p.y += 14 * p.s * dt; p.x += Math.sin(t + p.p) * 10 * dt; cx.fillStyle = '#ffb0c8'; cx.fillRect(Math.round(p.x), Math.round(p.y), 2, 1); }
    else if (kind === 'stars') { if (Math.sin(t * 2 + p.p * 7) > 0.6 && p.y < GY) { cx.fillStyle = '#e8d8ff'; cx.fillRect(Math.round(p.x), Math.round(p.y * 0.7), 1, 1); } }
    else if (kind === 'snow') { p.y += 18 * p.s * dt; p.x += Math.sin(t + p.p) * 6 * dt; cx.fillStyle = '#f4f8ff'; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    else if (kind === 'leaves') { p.y += 16 * p.s * dt; p.x -= 12 * p.s * dt; cx.fillStyle = p.s > 0.8 ? '#e08a3a' : '#c05a2a'; cx.fillRect(Math.round(p.x), Math.round(p.y), 2, 1); }
    else if (kind === 'sand') { p.x -= 70 * p.s * dt; p.y += Math.sin(t + p.p) * 3 * dt; cx.fillStyle = 'rgba(240,200,140,.5)'; cx.fillRect(Math.round(p.x), Math.round(p.y), 2, 1); }
    else if (kind === 'mist') { p.x += 6 * p.s * dt; cx.fillStyle = 'rgba(220,230,240,.07)'; cx.fillRect(Math.round(p.x) - 20, GY - 30 + Math.round(p.y % 30), 40, 2); }
    if (p.y > H + 4) { p.y = -4; p.x = rnd(0, W + 40); }
    if (p.y < -6) { p.y = H; p.x = rnd(0, W); }
    if (p.x < -30) p.x = W + 20; if (p.x > W + 40) p.x = -20;
  }
}

addPlaceScenes(PLACES);

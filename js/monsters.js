// Monsters: 150 creatures, 15 for each land, each with its own pixel design.
// The designs are drawn from code: every monster has a body kind (beast, serpent, winged, bug, slime,
// ghost, golem, brute, mech, plant, fish) and a seed that fixes its shape, horns, tail, legs and colours,
// so the same monster always looks the same. Events call monsterOf(S) to meet one from where you are.
// To add a monster: add a line to LANDS under its land: 'kind|name|ชื่อ'.
import { b } from './i18n.js';

// ---- a small seeded random, so a design never changes ----
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const hsl = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))); return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); };

// ---- drawing into a grid of letters ----
// M body, m body shade, L body light, B belly, q horn/claw, Q horn shade, E eye, X pattern, k outline (added last)
function grid(w, h) { const g = Array.from({ length: h }, () => Array(w).fill('.')); g.w = w; g.h = h; return g; }
const put = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < g.w - 1 && y < g.h - 1) g[y][x] = c; };
const get = (g, x, y) => (g[y] && g[y][x]) || '.';
function ell(g, cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + 0.4)) ** 2 + ((y - cy) / (ry + 0.4)) ** 2 <= 1) put(g, x, y, c); }
function rect(g, x0, y0, w, h, c) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(g, x, y, c); }
function line(g, x0, y0, x1, y1, c, th = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; put(g, x, y, c); if (th > 1) put(g, x + 1, y, c); } }
function tri(g, ax, ay, bx, by, cx, cy, c) {
  const minX = Math.floor(Math.min(ax, bx, cx)), maxX = Math.ceil(Math.max(ax, bx, cx)), minY = Math.floor(Math.min(ay, by, cy)), maxY = Math.ceil(Math.max(ay, by, cy));
  const s = (px, py, x1, y1, x2, y2) => (px - x2) * (y1 - y2) - (x1 - x2) * (py - y2);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) { const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy), d3 = s(x, y, cx, cy, ax, ay);
    if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) put(g, x, y, c); }
}
const eye = (g, x, y, big) => { put(g, x, y, 'E'); if (big) put(g, x + 1, y, 'E'); };
// light from above, shade below, then a dark outline round everything
function finish(g) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g[y][x] === 'M') {
    if (get(g, x, y - 1) === '.') g[y][x] = 'L';
    else if (get(g, x, y + 1) === '.' || get(g, x, y + 2) === '.') g[y][x] = 'm';
  }
  const out = g.map(r => [...r]);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(g, x + dx, y + dy) !== '.')) out[y][x] = 'k';
  // trim empty rows and columns, keep the feet on the last row
  let rows = out.map(r => r.join(''));
  while (rows.length && /^\.+$/.test(rows[0])) rows.shift();
  while (rows.length && /^\.+$/.test(rows[rows.length - 1])) rows.pop();
  const used = rows.filter(r => /[^.]/.test(r)), left = Math.min(...used.map(r => r.search(/[^.]/))), right = Math.max(...used.map(r => r.length - [...r].reverse().join('').search(/[^.]/)));
  return rows.map(r => r.slice(left, right));
}

// ---- body kinds ----
const KINDS = {
  beast(g, R) { // four legs, a head in front, a tail behind
    const len = 6 + Math.floor(R() * 4), hgt = 3 + Math.floor(R() * 2), leg = 3 + Math.floor(R() * 3), cx = 13, base = g.h - 2, cy = base - leg - hgt;
    ell(g, cx, cy, len, hgt, 'M'); ell(g, cx, cy + 1, len - 2, hgt - 1, 'B');
    if (R() < 0.5) for (let x = cx - len + 2; x < cx + len - 1; x += 2) put(g, x, cy - hgt, 'X');
    for (const lx of [cx - len + 2, cx - len + 4, cx + len - 4, cx + len - 2]) rect(g, lx, cy + hgt - 1, 2, leg + 1, 'M');
    const hx = cx + len + 1, hy = cy - hgt + 1, hr = 2 + Math.floor(R() * 2);
    ell(g, hx, hy, hr + 1, hr, 'M'); ell(g, hx + hr, hy + 1, 2, 1, 'M'); eye(g, hx + 1, hy - 1, hr > 2);
    put(g, hx + hr + 2, hy + 2, 'q'); put(g, hx + hr, hy + 2, 'q');
    const horn = Math.floor(R() * 4);
    if (horn === 1) { line(g, hx - 1, hy - hr, hx - 2, hy - hr - 3, 'q'); line(g, hx + 1, hy - hr, hx + 2, hy - hr - 3, 'q'); }
    if (horn === 2) { line(g, hx, hy - hr, hx - 3, hy - hr - 2, 'q'); put(g, hx - 4, hy - hr - 1, 'Q'); }
    if (horn === 3) { tri(g, hx - 2, hy - hr, hx, hy - hr, hx - 1, hy - hr - 2, 'M'); tri(g, hx + 1, hy - hr, hx + 3, hy - hr, hx + 2, hy - hr - 2, 'M'); }
    const tail = Math.floor(R() * 3), tx = cx - len;
    if (tail === 0) line(g, tx, cy - 1, tx - 3, cy - 3, 'M');
    if (tail === 1) { line(g, tx, cy, tx - 4, cy - 1, 'M'); line(g, tx - 4, cy - 1, tx - 5, cy - 4, 'M'); }
    if (tail === 2) ell(g, tx - 2, cy - 2, 2, 2, 'X');
  },
  serpent(g, R) { // a coiling body that rises into a head
    const seg = 7 + Math.floor(R() * 4), base = g.h - 3, amp = 1 + R() * 1.5;
    for (let i = 0; i < seg; i++) { const x = 3 + i * 2, y = base - Math.sin(i * 0.9) * amp - (i > seg - 4 ? (i - seg + 4) * 3 : 0), r = 1.5 + i * 0.15; ell(g, x, y, r, r, i % 2 ? 'M' : 'X'); }
    const hx = 3 + seg * 2, hy = base - 12; ell(g, hx, hy, 3, 2, 'M'); ell(g, hx + 2, hy + 1, 2, 1, 'M'); eye(g, hx, hy - 1, true);
    put(g, hx + 4, hy + 2, 'q'); put(g, hx + 3, hy + 3, 'd');
    if (R() < 0.5) tri(g, hx - 4, hy + 3, hx - 2, hy - 4, hx + 1, hy + 4, 'B'); // hood
    if (R() < 0.5) { line(g, hx - 1, hy - 2, hx - 3, hy - 5, 'q'); line(g, hx + 1, hy - 2, hx + 1, hy - 5, 'q'); }
  },
  winged(g, R) { // a body with two wide wings
    const cx = 13, cy = g.h - 10, bat = g.v === 'bat' || (g.v !== 'bird' && R() < 0.4), span = 8 + Math.floor(R() * 4);
    tri(g, cx - 1, cy - 1, cx - span, cy - 6, cx - span + 3, cy + 3, 'm'); tri(g, cx + 1, cy - 1, cx + span, cy - 6, cx + span - 3, cy + 3, 'm');
    if (bat) for (let i = 0; i < 3; i++) { put(g, cx - span + 3 + i * 2, cy + 3, '.'); put(g, cx + span - 3 - i * 2, cy + 3, '.'); }
    else for (let i = 0; i < 4; i++) { line(g, cx - 3 - i * 2, cy, cx - 4 - i * 2, cy + 3, 'X'); line(g, cx + 3 + i * 2, cy, cx + 4 + i * 2, cy + 3, 'X'); }
    ell(g, cx, cy, 3, 4, 'M'); ell(g, cx, cy + 1, 2, 2, 'B'); ell(g, cx, cy - 5, 2, 2, 'M'); eye(g, cx - 1, cy - 5); eye(g, cx + 1, cy - 5);
    if (bat) { put(g, cx - 2, cy - 7, 'M'); put(g, cx + 2, cy - 7, 'M'); put(g, cx - 1, cy - 3, 'e'); put(g, cx + 1, cy - 3, 'e'); }
    else { put(g, cx, cy - 4, 'q'); put(g, cx, cy - 3, 'Q'); if (R() < 0.5) line(g, cx, cy - 7, cx + 1, cy - 9, 'X'); }
    line(g, cx - 1, cy + 4, cx - 2, cy + 7, 'q'); line(g, cx + 1, cy + 4, cx + 2, cy + 7, 'q');
    if (!bat) tri(g, cx - 2, cy + 4, cx + 2, cy + 4, cx, cy + 7, 'X');
    g.float = true;
  },
  bug(g, R) { // segments, many legs, pincers or a sting
    const cx = 13, base = g.h - 2, cy = base - 4, v = g.v, segs = v === 'crab' ? 1 : v === 'cent' ? 4 : 2 + Math.floor(R() * 2), legs = v === 'spider' ? 4 : v === 'cent' ? 5 : 3 + Math.floor(R() * 2);
    if (v === 'crab') { ell(g, cx, cy - 1, 6, 3, 'M'); for (let i = 0; i < 4; i++) { line(g, cx - 4 + i * 2, cy + 2, cx - 6 + i * 2, base, 'q'); line(g, cx + 4 - i * 2, cy + 2, cx + 6 - i * 2, base, 'q'); }
      for (const sd of [-1, 1]) { line(g, cx + sd * 5, cy - 3, cx + sd * 8, cy - 7, 'M'); ell(g, cx + sd * 9, cy - 8, 2, 2, 'X'); put(g, cx + sd * 10, cy - 10, 'q'); }
      line(g, cx - 2, cy - 4, cx - 2, cy - 6, 'q'); line(g, cx + 2, cy - 4, cx + 2, cy - 6, 'q'); eye(g, cx - 2, cy - 7); eye(g, cx + 2, cy - 7); return; }
    for (let i = 0; i < segs; i++) ell(g, cx - i * 5, cy - (i ? 1 : 0), 3 + (i === segs - 1 ? 1 : 0), 2 + (i ? 1 : 0), i % 2 ? 'X' : 'M');
    for (let i = 0; i < legs; i++) { const lx = cx - i * 3; line(g, lx, cy + 1, lx - 2, base, 'q'); line(g, lx, cy - 1, lx + 1, cy - 4, '.'); }
    const hx = cx + 4; ell(g, hx, cy - 1, 2, 2, 'M'); eye(g, hx + 1, cy - 2); eye(g, hx - 1, cy - 2);
    const tool = v === 'spider' ? 3 : v === 'scorp' ? 1 : v === 'beetle' ? 0 : Math.floor(R() * 3);
    if (tool === 0) { line(g, hx + 2, cy, hx + 5, cy - 2, 'q'); line(g, hx + 2, cy + 1, hx + 5, cy + 2, 'q'); }
    if (tool === 1) { ell(g, hx + 5, cy - 3, 2, 1, 'M'); line(g, hx + 2, cy - 1, hx + 4, cy - 3, 'M'); }
    if (tool === 2) { line(g, hx, cy - 3, hx + 2, cy - 7, 'q'); line(g, hx - 1, cy - 3, hx - 2, cy - 7, 'q'); }
    if (v === 'scorp' || (!['spider', 'cent', 'beetle'].includes(v) && R() < 0.5)) { const tx = cx - segs * 5 + 2; line(g, tx, cy - 2, tx - 1, cy - 8, 'M'); line(g, tx - 1, cy - 8, tx + 3, cy - 10, 'M'); put(g, tx + 4, cy - 10, 'q'); }
  },
  slime(g, R) { // a wobbling blob with a core
    const cx = 13, base = g.h - 2, r = 5 + Math.floor(R() * 4);
    ell(g, cx, base - r + 1, r + 2, r, 'M'); rect(g, cx - r - 2, base - 1, 2 * r + 5, 2, 'M');
    if (R() < 0.6) ell(g, cx - 1, base - r + 2, 2, 2, 'X');
    eye(g, cx - 2, base - r, true); eye(g, cx + 2, base - r, true);
    if (R() < 0.5) { put(g, cx, base - 2 * r - 1, 'M'); put(g, cx, base - 2 * r - 2, 'M'); }
    for (let i = 0; i < 3; i++) put(g, cx - r + i * r, base - 2, 'B');
  },
  ghost(g, R) { // a round head, a fading tail, reaching hands
    const cx = 13, cy = g.h - 12, r = 4 + Math.floor(R() * 2);
    ell(g, cx, cy, r, r, 'M'); rect(g, cx - r, cy, 2 * r + 1, r + 2, 'M');
    for (let x = cx - r; x <= cx + r; x += 2) { put(g, x, cy + r + 2, 'M'); put(g, x + 1, cy + r + 3, 'B'); }
    put(g, cx - 2, cy - 1, 'k'); put(g, cx + 2, cy - 1, 'k'); put(g, cx - 2, cy, 'E'); put(g, cx + 2, cy, 'E');
    if (R() < 0.5) rect(g, cx - 1, cy + 2, 3, 1, 'k');
    line(g, cx - r, cy + 2, cx - r - 4, cy - 1, 'M'); line(g, cx + r, cy + 2, cx + r + 4, cy - 1, 'M');
    if (R() < 0.5) { line(g, cx - 2, cy - r, cx - 3, cy - r - 2, 'X'); line(g, cx + 2, cy - r, cx + 3, cy - r - 2, 'X'); }
    g.float = true;
  },
  golem(g, R) { // blocks of stone, metal or ice
    const cx = 13, base = g.h - 2, tw = 4 + Math.floor(R() * 3), th = 5 + Math.floor(R() * 2), leg = 3;
    rect(g, cx - tw, base - leg - th, tw * 2 + 1, th, 'M'); rect(g, cx - 2, base - leg - th - 4, 5, 4, 'M');
    eye(g, cx - 1, base - leg - th - 3); eye(g, cx + 1, base - leg - th - 3);
    rect(g, cx - tw - 3, base - leg - th, 3, th + 2, 'M'); rect(g, cx + tw + 1, base - leg - th, 3, th + 2, 'M');
    rect(g, cx - tw + 1, base - leg, 3, leg + 1, 'M'); rect(g, cx + tw - 3, base - leg, 3, leg + 1, 'M');
    for (let i = 0; i < 3; i++) put(g, cx - tw + 2 + Math.floor(R() * tw * 2 - 2), base - leg - th + 1 + Math.floor(R() * (th - 2)), 'X');
    if (R() < 0.6) { tri(g, cx - tw, base - leg - th, cx - tw + 2, base - leg - th, cx - tw + 1, base - leg - th - 3, 'q'); tri(g, cx + tw - 2, base - leg - th, cx + tw, base - leg - th, cx + tw - 1, base - leg - th - 4, 'q'); }
  },
  brute(g, R) { // a horned giant with a club or claws
    const cx = 12, base = g.h - 2, leg = 4, th = 6, tw = 3 + Math.floor(R() * 2);
    ell(g, cx, base - leg - th / 2, tw + 1, th / 2 + 1, 'M'); ell(g, cx, base - leg - th / 2 + 1, tw - 1, th / 2 - 1, 'B');
    ell(g, cx, base - leg - th - 3, 3, 3, 'M'); eye(g, cx - 1, base - leg - th - 3); eye(g, cx + 1, base - leg - th - 3); put(g, cx, base - leg - th - 1, 'e');
    const horn = Math.floor(R() * 3);
    if (horn === 0) { line(g, cx - 2, base - leg - th - 5, cx - 4, base - leg - th - 8, 'q'); line(g, cx + 2, base - leg - th - 5, cx + 4, base - leg - th - 8, 'q'); }
    if (horn === 1) line(g, cx, base - leg - th - 6, cx, base - leg - th - 8, 'q');
    rect(g, cx - 2, base - leg, 2, leg + 1, 'M'); rect(g, cx + 1, base - leg, 2, leg + 1, 'M');
    line(g, cx - tw - 1, base - leg - th + 1, cx - tw - 3, base - leg, 'M', 2); line(g, cx + tw + 1, base - leg - th + 1, cx + tw + 3, base - leg - 2, 'M', 2);
    if (R() < 0.6) { line(g, cx + tw + 4, base - leg - 2, cx + tw + 7, base - leg - th - 3, 'Q', 2); ell(g, cx + tw + 7, base - leg - th - 4, 1, 2, 'q'); }
    else { put(g, cx - tw - 4, base - leg + 1, 'q'); put(g, cx + tw + 4, base - leg - 1, 'q'); }
    if (g.v === 'imp' || (g.v !== 'knight' && R() < 0.3)) { tri(g, cx - 3, base - leg - th, cx - 10, base - leg - th - 6, cx - 7, base - leg - 2, 'X'); tri(g, cx + 3, base - leg - th, cx + 10, base - leg - th - 7, cx + 8, base - leg - 3, 'X'); }
    if (g.v === 'knight') { rect(g, cx - 3, base - leg - th - 6, 7, 3, 'X'); put(g, cx - 1, base - leg - th - 4, 'E'); put(g, cx + 1, base - leg - th - 4, 'E');
      line(g, cx + tw + 4, base - leg - 1, cx + tw + 4, base - leg - th - 7, 'w'); put(g, cx + tw + 3, base - leg - 2, 'Q'); put(g, cx + tw + 5, base - leg - 2, 'Q'); }
    if (g.v === 'ape') { line(g, cx - tw - 3, base - leg, cx - tw - 3, base, 'M', 2); line(g, cx + tw + 3, base - leg - 2, cx + tw + 3, base, 'M', 2); }
  },
  mech(g, R) { // a war machine: a hull, a lens, legs or treads, a gun
    const cx = 13, base = g.h - 2, hw = 5 + Math.floor(R() * 3), hh = 4 + Math.floor(R() * 2), legs = g.v === 'drone' ? -1 : g.v === 'spider' ? 1 : g.v === 'tank' ? 2 : g.v === 'walker' ? 0 : Math.floor(R() * 3), lift = legs === 2 ? 1 : 4;
    rect(g, cx - hw, base - lift - hh, hw * 2 + 1, hh, 'M'); rect(g, cx - hw + 1, base - lift - 2, hw * 2 - 1, 1, 'X');
    rect(g, cx + 1, base - lift - hh + 1, 3, 2, 'E'); put(g, cx - 3, base - lift - hh + 1, 'E');
    line(g, cx - 2, base - lift - hh, cx - 3, base - lift - hh - 3, 'q'); put(g, cx - 3, base - lift - hh - 4, 'E');
    rect(g, cx + hw + 1, base - lift - hh + 1, 5, 2, 'Q');
    if (legs === 0) for (const lx of [cx - hw + 1, cx + hw - 1]) { line(g, lx, base - lift, lx - 1, base, 'q'); }
    if (legs === 1) for (let i = 0; i < 4; i++) { const lx = cx - hw + 1 + i * Math.ceil(hw / 1.5); line(g, lx, base - lift, lx + (i < 2 ? -2 : 2), base, 'q'); }
    if (legs === 2) { rect(g, cx - hw - 1, base - 1, hw * 2 + 3, 2, 'm'); for (let x = cx - hw; x < cx + hw + 2; x += 2) put(g, x, base, 'X'); }
    if (legs < 0) { line(g, cx - hw, base - lift - hh - 1, cx - hw - 3, base - lift - hh - 1, 'q'); line(g, cx + hw - 2, base - lift - hh - 1, cx + hw + 1, base - lift - hh - 1, 'q'); g.float = true; }
  },
  plant(g, R) { // a stalk or trunk crowned with leaves or a fanged flower
    const cx = 12, base = g.h - 2, tall = 8 + Math.floor(R() * 4), tree = g.v === 'tree' || (g.v !== 'flower' && R() < 0.5);
    rect(g, cx - (tree ? 2 : 1), base - tall, tree ? 4 : 2, tall + 1, 'Q');
    line(g, cx - 2, base, cx - 5, base, 'Q'); line(g, cx + 2, base, cx + 5, base, 'Q');
    if (tree) { ell(g, cx, base - tall - 3, 7, 4, 'M'); ell(g, cx - 4, base - tall - 1, 3, 2, 'M'); ell(g, cx + 4, base - tall - 1, 3, 2, 'M'); eye(g, cx - 1, base - tall + 2); eye(g, cx + 1, base - tall + 2); put(g, cx, base - tall + 4, 'k'); }
    else { ell(g, cx, base - tall - 3, 4, 4, 'X'); ell(g, cx + 2, base - tall - 3, 2, 3, 'M'); for (let i = 0; i < 3; i++) put(g, cx + 4, base - tall - 5 + i * 2, 'e'); eye(g, cx - 1, base - tall - 4); }
    tri(g, cx, base - tall / 2, cx - 6, base - tall / 2 - 3, cx - 5, base - tall / 2 + 1, 'M'); tri(g, cx, base - tall / 2 + 2, cx + 6, base - tall / 2 - 1, cx + 5, base - tall / 2 + 3, 'M');
  },
  fish(g, R) { // a fish, a shark, or many tentacles
    const cx = 12, base = g.h - 2;
    if (g.v === 'octo' || (g.v !== 'fish' && R() < 0.4)) { ell(g, cx, base - 9, 5, 5, 'M'); eye(g, cx - 2, base - 8, true); eye(g, cx + 2, base - 8, true);
      for (let i = 0; i < 5; i++) { const x = cx - 4 + i * 2; line(g, x, base - 5, x + (i % 2 ? 1 : -1), base, 'M'); put(g, x, base - 2, 'X'); } g.float = true; return; }
    const len = 7 + Math.floor(R() * 4); ell(g, cx, base - 6, len, 3, 'M'); ell(g, cx + 1, base - 5, len - 2, 1, 'B');
    tri(g, cx - len, base - 6, cx - len - 4, base - 10, cx - len - 4, base - 2, 'M');
    tri(g, cx - 1, base - 9, cx + 3, base - 9, cx, base - 13, 'm'); eye(g, cx + len - 3, base - 7);
    if (R() < 0.5) for (let x = cx + len - 3; x < cx + len; x++) put(g, x, base - 5, 'e'); else for (let x = cx - len + 3; x < cx + len - 4; x += 3) put(g, x, base - 7, 'X');
    g.float = true;
  },
};

// ---- the 110: 11 per land ----
const LANDS = {
  plains: { hue: [30, 100], sat: 45, l: 42, list: 'beast|Iron-Bristle Boar|หมูป่าขนเหล็ก,beast|Field-Wrecker Ox|วัวคลั่งทำลายนา,winged:bird|Grave Crow|อีกาสุสาน,bug:scorp|Locust King|ราชาตั๊กแตน,slime|Mud Slime|เมือกโคลน,plant:flower|Straw Effigy|หุ่นฟางผีสิง,beast|Hill Wolf|หมาป่าเนินเขา,brute|Road Ogre|ยักษ์ข้างทาง,serpent|Paddy Snake|งูนาข้าว,golem|Clay Watcher|ผู้เฝ้ามองดินเหนียว,ghost|Lantern Ghost|ผีโคมไฟ,beast|Thunder Ram|แกะฟ้าคำราม,bug:crab|Rice Field Crab|ปูนาเขี้ยวเหล็ก,winged:bat|Dusk Bat|ค้างคาวสนธยา,brute:imp|Scarecrow Imp|ภูตหุ่นไล่กา' },
  sects: { hue: [180, 240], sat: 50, l: 50, list: 'winged:bird|Spirit Crane|กระเรียนวิญญาณ,ghost|Lost Sword Soul|วิญญาณกระบี่หลงทาง,golem|Stone Gate Guardian|ทวารบาลประตูหิน,beast|Jade Horned Beast|อสูรเขาหยก,serpent|Azure Serpent|งูนภาคราม,brute:knight|Fallen Disciple|ศิษย์ผู้หลงผิด,slime|Qi Ooze|เมือกปราณ,plant:flower|Spirit Lotus|บัววิญญาณ,bug|Jade Mantis|ตั๊กแตนตำข้าวหยก,mech:walker|Wooden Puppet|หุ่นไม้ฝึกยุทธ์,fish:fish|Pond Koi Spirit|วิญญาณปลาคาร์ป,brute:knight|Fallen Disciple|ศิษย์ผู้หลงทาง,serpent|Ink Brush Serpent|งูพู่กันหมึก,slime|Pill Furnace Slime|เมือกเตายา,golem|Bronze Training Dummy|หุ่นฝึกทองสัมฤทธิ์' },
  forest: { hue: [80, 150], sat: 50, l: 36, list: 'beast|Striped Shadow Tiger|เสือลายเงา,beast|Moss Wolf|หมาป่ามอส,plant:tree|Old Root Treant|ต้นไม้รากเก่า,plant:flower|Fang Flower|ดอกไม้เขี้ยว,bug:spider|Web Queen|ราชินีใยแมงมุม,bug:cent|Hundred-Leg Centipede|ตะขาบร้อยขา,serpent|Vine Python|งูหลามเถาวัลย์,winged:bird|Night Owl Demon|ปีศาจนกฮูกรัตติกาล,slime|Mossling|ก้อนมอส,brute:ape|Grove Ape|วานรป่าลึก,ghost|Will-o-Wisp|แสงผีป่า,bug:spider|Silk Widow|แม่ม่ายใยไหม,winged:bird|Thorn Peacock|นกยูงหนาม,brute:ape|Bamboo Ape|วานรไผ่,ghost|Willow Wisp|ภูตต้นหลิว' },
  coast: { hue: [170, 215], sat: 55, l: 42, list: 'fish:fish|Reef Shark|ฉลามแนวปะการัง,fish:octo|Ink Octopus|ปลาหมึกหมึกดำ,bug:crab|Iron Claw Crab|ปูก้ามเหล็ก,serpent|Tide Serpent|งูทะเลกระแสน้ำ,winged:bird|Storm Gull|นกนางนวลพายุ,slime|Glass Jelly|แมงกะพรุนแก้ว,golem|Coral Golem|โกเลมปะการัง,brute|Deep One|ผู้มาจากห้วงลึก,ghost|Drowned Sailor|กะลาสีจมน้ำ,beast|Sea Lion Beast|อสูรสิงโตทะเล,plant:flower|Kelp Strangler|สาหร่ายรัดคอ,fish:fish|Lantern Angler|ปลาตกเบ็ดโคมไฟ,winged:bird|Storm Gull|นกนางนวลพายุ,slime|Brine Jelly|แมงกะพรุนน้ำเค็ม,brute|Drowned Pirate|โจรสลัดจมน้ำ' },
  neon: { hue: [270, 340], sat: 75, l: 50, list: 'mech:drone|Patrol Drone|โดรนลาดตระเวน,mech:tank|Walker Tank|รถถังเดินได้,mech:spider|Spider Bot|หุ่นแมงมุม,mech:walker|Riot Mech|หุ่นปราบจลาจล,beast|Chrome Hound|สุนัขโครเมียม,slime|Nano Goo|เมือกนาโน,bug|Circuit Roach|แมลงสาบวงจร,winged:bird|Neon Hawk Drone|โดรนเหยี่ยวนีออน,serpent|Cable Worm|หนอนสายเคเบิล,ghost|Glitch Phantom|ผีกลิตช์,brute|Cyber Ogre|ยักษ์ไซเบอร์,mech:drone|Ad Swarm|ฝูงโดรนโฆษณา,ghost|Glitch Phantom|ภูตกระพริบ,mech:spider|Cable Crawler|หุ่นคลานสายไฟ,brute:knight|Chrome Enforcer|ผู้คุมโครเมียม' },
  west: { hue: [18, 48], sat: 55, l: 46, list: 'bug:scorp|Sand Scorpion|แมงป่องทราย,serpent|Dune Worm|หนอนเนินทราย,beast|Bone Jackal|หมาจิ้งจอกกระดูก,winged:bird|Sky Vulture|อีแร้งฟ้า,golem|Sandstone Colossus|ยักษ์หินทราย,ghost|Wrapped Wanderer|วิญญาณผ้าห่อศพ,brute:imp|Mirage Djinn|ยักษ์มายาทะเลทราย,slime|Tar Pit Blob|ก้อนบ่อน้ำมันดิน,plant:flower|Thorn Cactus|กระบองเพชรหนาม,beast|Dune Camel Beast|อสูรอูฐเนินทราย,bug:beetle|Scarab Beetle|ด้วงแมลงปีกแข็ง,golem|Sandstone Colossus|ยักษ์หินทราย,ghost|Mirage Rider|อัศวินภาพลวงตา,winged:bat|Dust Bat|ค้างคาวฝุ่น,beast|Saber Camel|อูฐเขี้ยวดาบ' },
  peaks: { hue: [185, 230], sat: 30, l: 70, list: 'winged:bird|Frost Roc|นกยักษ์น้ำแข็ง,beast|Snow Wolf|หมาป่าหิมะ,beast|Iron-Horn Yak|จามรีเขาเหล็ก,brute:ape|Mountain Yeti|มนุษย์หิมะภูผา,golem|Ice Golem|โกเลมน้ำแข็ง,serpent|Frost Wyrm|มังกรน้ำแข็ง,ghost|Snow Maiden Spirit|วิญญาณสาวหิมะ,slime|Ice Slime|เมือกน้ำแข็ง,winged:bird|Thunder Hawk|เหยี่ยวอัสนี,bug|Frost Mantis|ตั๊กแตนน้ำแข็ง,plant:tree|Pine Spirit|วิญญาณต้นสน,golem|Ice Sentinel|ทหารยามน้ำแข็ง,serpent|Glacier Wyrm|หนอนธารน้ำแข็ง,ghost|Avalanche Spirit|วิญญาณหิมะถล่ม,winged:bird|Thunder Eagle|อินทรีอัสนี' },
  haunt: { hue: [90, 290], sat: 25, l: 55, list: 'ghost|Hungry Ghost|เปรตหิวโหย,ghost|Weeping Bride|เจ้าสาวร่ำไห้,ghost|Paper Lantern Wraith|ภูตโคมกระดาษ,brute|Grave Ghoul|กูลสุสาน,beast|Bone Hound|สุนัขกระดูก,winged:bat|Blood Bat|ค้างคาวโลหิต,bug:beetle|Corpse Beetle|ด้วงกินศพ,serpent|Bone Serpent|งูกระดูก,slime|Ectoplasm|เมือกวิญญาณ,plant:tree|Gallows Tree|ต้นไม้แขวนคอ,golem|Bone Colossus|ยักษ์กระดูก,brute:knight|Headless General|แม่ทัพไร้เศียร,bug:spider|Bone Spider|แมงมุมกระดูก,slime|Grave Ooze|เมือกสุสาน,winged:bat|Coffin Bat|ค้างคาวโลงศพ' },
  dark: { hue: [340, 375], sat: 65, l: 34, list: 'brute:imp|Pit Imp|ภูตหลุมนรก,brute|Red Oni|ยักษ์แดง,brute:knight|Demon Knight|อัศวินมาร,beast|Hellhound|สุนัขนรก,winged:bat|Gargoyle|การ์กอยล์,serpent|Abyss Eel|ปลาไหลห้วงลึก,bug:spider|Hell Spider|แมงมุมนรก,slime|Lava Slime|เมือกลาวา,golem|Obsidian Golem|โกเลมหินออบซิเดียน,ghost|Wraith Lord|เจ้าแห่งภูตพราย,plant:flower|Blood Thorn|หนามโลหิต,serpent|Abyss Naga|นาคาเหว,golem|Obsidian Titan|ยักษ์หินออบซิเดียน,ghost|Shadow Reaper|ผู้เก็บเกี่ยวเงา,beast|Nightmare Steed|อาชาฝันร้าย' },
  heaven: { hue: [38, 62], sat: 70, l: 66, list: 'winged:bird|Sun Phoenix|หงส์ไฟตะวัน,beast|Sky Lion|สิงโตฟ้า,serpent|Cloud Dragon|มังกรเมฆา,ghost|Celestial Spirit|วิญญาณสวรรค์,golem|Jade Warden|ผู้พิทักษ์หยก,brute:knight|Heaven General|แม่ทัพสวรรค์,winged:bird|Golden Crane|กระเรียนทอง,slime|Cloud Puff|ปุยเมฆ,fish:fish|Sky Whale|วาฬฟ้า,plant:tree|Peach Tree Spirit|วิญญาณต้นท้อ,mech:walker|Heaven Automaton|หุ่นกลสวรรค์,brute:knight|Jade Emperor Guard|องครักษ์หยกจักรพรรดิ,winged:bird|Crane of Dawn|กระเรียนรุ่งอรุณ,golem|Star Golem|โกเลมดารา,slime|Nectar Spirit|วิญญาณน้ำอมฤต' },
};

export const MONSTERS = {}, BY_LAND = {};
for (const [land, L] of Object.entries(LANDS)) {
  BY_LAND[land] = L.list.split(',').map((e, i) => {
    const [kv, en, th] = e.split('|'), [kind, variant] = kv.split(':'), id = 'mon_' + land + '_' + (i + 1), R = rng(hash(id));
    const h = (L.hue[0] + R() * (L.hue[1] - L.hue[0])) % 360, h2 = (h + 140 + R() * 80) % 360;
    const pal = { M: hsl(h, L.sat, L.l), L: hsl(h, L.sat, Math.min(88, L.l + 16)), m: hsl(h, L.sat, Math.max(10, L.l - 16)), B: hsl(h, L.sat - 10, Math.min(86, L.l + 24)),
      X: hsl(h2, L.sat + 10, Math.max(22, L.l - 6)), q: hsl(45, 30, 82), Q: hsl(30, 25, 50), E: R() < 0.5 ? '#ff4d6d' : R() < 0.5 ? '#fff2b0' : '#7fffd4' };
    const g = grid(30, 24); g.v = variant || ''; KINDS[kind](g, R);
    MONSTERS[id] = { id, land, kind, name: b(en, th), pal, rows: finish(g), float: !!g.float };
    return id;
  });
}
// Meet a monster of the land you are in
export const monsterOf = (land, R = Math.random) => { const list = BY_LAND[land] || BY_LAND.plains; return list[Math.floor(R() * list.length)]; };
// A monster of where you are, for an event: remembers it as seen (for the bestiary title)
const LAND_LVL = { plains: 1, forest: 5, coast: 8, sects: 10, west: 15, neon: 18, peaks: 22, haunt: 28, dark: 40, heaven: 60 };
export const levelOfMonster = id => { const m = MONSTERS[id]; return m ? (LAND_LVL[m.land] || 1) + BY_LAND[m.land].indexOf(id) : 1; };
// only beasts up to 10 levels above you come for you (or the weakest two of the land, if all are stronger)
export function nearMonster(S, land) {
  const list = BY_LAND[land] || BY_LAND.plains, near = list.filter(id => levelOfMonster(id) <= (S.lvl || 1) + 10);
  return (near.length ? near : list.slice(0, 2))[Math.floor(Math.random() * (near.length || 2))];
}
export function meetMonster(S, land) {
  const id = nearMonster(S, land); S.seenMon ||= []; if (!S.seenMon.includes(id)) S.seenMon.push(id); S.flags.mon = id; return id;
}
export const monName = id => { const n = (MONSTERS[id] || MONSTERS.mon_plains_1).name; return b((/^[AEIOU]/.test(n.en) ? 'an ' : 'a ') + n.en, n.th); };

// Event scenes. Big life moments get a staged scene instead of the running road:
//   while you decide, the road stops, the frame closes in (letterbox, spotlight, themed particles)
//   and after a life-changing result a short cutscene plays with a title card.
// To make an event "big", add its id to BIG. To add a cutscene look, add it to FX.
import { G } from './state.js';
import { W, H, GY, HX, ZOOM, FONT, C } from './config.js';
import { drawHero } from './actors.js';
import { L } from './i18n.js';

export const BIG = new Set(['birth', 'coming_of_age', 'late_master', 'wedding', 'heir', 'inheritance', 'breakthrough', 'tribulation', 'phylactery', 'upload', 'implant', 'ascension',
  'heart_shatters', 'devour', 'redemption', 'dragon_wake', 'fox_tail', 'fox_kiss', 'dragon_blood', 'spirit_merge', 'synth_rebuild', 'demon_blood', 'pure_spring', 'strange_star',
  'promotion', 'last_stand', 'immortal_peach', 'npc_dark_castle', 'npc_abyss_throne', 'npc_palace_clouds', 'way_cyber', 'way_retreat', 'way_xian', 'vampire_bite', 'wolf_bite', 'beast_core', 'corpse_qi', 'lotus_rebirth', 'endless_years', 'elf_tree', 'heaven_punish', 'age_tribulation']);
export const isBig = ev => !!ev && BIG.has(ev.id);

// Colour themes for each kind of moment
const THEME = {
  path: ['#3fe0a8', '#f2c14e'], rank: ['#f2c14e', '#fff2b0'], form: ['#c084ff', '#7ff0ff'], mutate: ['#ff9a4d', '#f2c14e'], dark: ['#ff4d6d', '#b4004e'],
  love: ['#ffb0c8', '#ff4d6d'], promote: ['#f2c14e', '#3fe0a8'], victory: ['#fff2b0', '#3fe0a8'], ascend: ['#ffffff', '#f2c14e'], fate: ['#6fa8ff', '#f2c14e'],
};
const themeFor = id => /heart_shatters|devour|demon|abyss|dark_castle/.test(id) ? 'dark' : /wedding|heir/.test(id) ? 'love' : /promotion|inheritance/.test(id) ? 'promote'
  : /phylactery|upload|implant|synth/.test(id) ? 'form' : /vampire|wolf|beast/.test(id) ? 'dark' : /fox|dragon|spirit|star|spring/.test(id) ? 'mutate' : /ascension|palace|peach/.test(id) ? 'ascend' : /breakthrough|tribulation/.test(id) ? 'rank' : 'fate';

// ---- cutscenes after the result ----
export function cutscene(kind, title, sub = '') {
  if (G.mode === 'title') return;
  G.cut = { kind, title, sub, t: 0, dur: G.S.speed >= 10 ? 1.6 : 3.2 };
}
export const skipCut = () => { if (G.cut) G.cut.t = G.cut.dur; };
export function tickCut(realDt) {
  if (!G.cut) return false;
  G.cut.t += realDt;
  if (G.cut.t >= G.cut.dur) { G.cut = null; return false; }
  return true;
}

// Particles shared by stage and cutscene
const P = Array.from({ length: 70 }, (_, i) => ({ a: Math.random() * 6.28, r: 10 + Math.random() * 70, s: 0.4 + Math.random(), y: Math.random() * H, x: Math.random() * W, k: i }));
function particles(cx, kind, t, cxX, cyY, power = 1) {
  const [c1, c2] = THEME[kind] || THEME.fate;
  for (const p of P) {
    cx.fillStyle = p.k % 2 ? c1 : c2;
    let x, y;
    if (kind === 'form' || kind === 'fate') { const a = p.a + t * p.s * 1.5; x = cxX + Math.cos(a) * p.r * 0.9; y = cyY + Math.sin(a) * p.r * 0.35; }
    else if (kind === 'dark') { x = p.x + Math.sin(t * 3 + p.k) * 3; y = ((p.y - t * 30 * p.s) % H + H) % H; }
    else if (kind === 'love') { x = p.x + Math.sin(t + p.k) * 6; y = ((p.y - t * 14 * p.s) % H + H) % H; }
    else if (kind === 'promote') { x = p.x; y = ((p.y + t * 40 * p.s) % H + H) % H; }
    else if (kind === 'mutate') { const r = (p.r * (t * 0.8 % 1)) * 1.2; x = cxX + Math.cos(p.a) * r; y = cyY + Math.sin(p.a) * r * 0.6; }
    else { x = p.x; y = ((p.y - t * 25 * p.s) % H + H) % H; }
    if (p.k / P.length < power) cx.fillRect(Math.round(x), Math.round(y), p.k % 5 ? 1 : 2, 1);
  }
}
function rays(cx, x, y, t, color, n = 10) {
  cx.save(); cx.globalAlpha = 0.18; cx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = t * 0.4 + i * 6.28 / n;
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(a) * 200, y + Math.sin(a) * 200); cx.lineTo(x + Math.cos(a + 0.12) * 200, y + Math.sin(a + 0.12) * 200); cx.closePath(); cx.fill();
  }
  cx.restore();
}
function letterbox(cx, k) { const h = Math.round(14 * k); cx.fillStyle = '#000'; cx.fillRect(0, 0, W, h); cx.fillRect(0, H - h, W, h); }
function vignette(cx, x, y, k, dark = 0.55) {
  const g = cx.createRadialGradient(x, y, 10, x, y, 150);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + dark * k + ')');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
}
function card(sx, title, sub, k, color) {
  sx.save(); sx.globalAlpha = Math.min(1, k); sx.textAlign = 'center';
  const y = 36 * ZOOM;
  sx.font = '28px ' + FONT; sx.fillStyle = '#0b0d17'; sx.fillText(L(title), W * ZOOM / 2 + 3, y + 3); sx.fillStyle = color; sx.fillText(L(title), W * ZOOM / 2, y);
  if (sub) { sx.font = '16px ' + FONT; sx.fillStyle = '#e8f1ff'; sx.fillText(L(sub), W * ZOOM / 2, y + 34); }
  sx.restore();
}

// While deciding a big event: the stage
export function drawStage(cx, t) {
  const ev = G.event; if (!isBig(ev)) return;
  const kind = themeFor(ev.id), mid = (HX + (G.ent?.x ?? HX + 40)) / 2;
  vignette(cx, mid, GY - 20, 1, 0.5);
  cx.save(); cx.globalAlpha = 0.25; cx.fillStyle = THEME[kind][0];
  cx.beginPath(); cx.ellipse(mid, GY + 2, 46, 6, 0, 0, 6.28); cx.fill(); cx.restore();
  particles(cx, kind, t, mid, GY - 22, 0.5);
  letterbox(cx, 1);
}

// After a life-changing result: the cutscene, hero in the middle of the frame
export function drawCut(cx, t) {
  const c = G.cut; if (!c) return;
  const k = Math.min(1, c.t / 0.4, (c.dur - c.t) / 0.4), [c1] = THEME[c.kind] || THEME.fate, x = W / 2, y = GY - 30;
  cx.save(); cx.globalAlpha = 0.6 * k; cx.fillStyle = '#05070f'; cx.fillRect(0, 0, W, H); cx.restore();
  if (c.kind === 'rank' || c.kind === 'ascend' || c.kind === 'path' || c.kind === 'victory' || c.kind === 'promote') rays(cx, x, y, t, c1);
  if (c.kind === 'dark') { cx.save(); cx.globalAlpha = 0.25 * k * (0.6 + 0.4 * Math.sin(t * 12)); cx.fillStyle = '#ff0030'; cx.fillRect(0, 0, W, H); cx.restore(); }
  particles(cx, c.kind, t, x, y, k);
  cx.save(); cx.imageSmoothingEnabled = false; cx.translate(Math.round(x), GY); cx.scale(2, 2); cx.translate(-HX, -GY); drawHero(cx, t, false); cx.restore();
  letterbox(cx, k);
}
// The title card, drawn crisp on the screen layer
export function drawCutText(sx) {
  const c = G.cut; if (!c) return;
  const k = Math.min(1, c.t / 0.4, (c.dur - c.t) / 0.4);
  card(sx, c.title, c.sub, k * 1.3, (THEME[c.kind] || THEME.fate)[0]);
}

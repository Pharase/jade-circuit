// Fight animations. A boss walks in to a "VS" intro; during a fight roll both sides clash,
// then a win plays a slash combo that knocks the foe back, and a loss has the foe strike you.
// To make an event a fight, add its id to FIGHTS (and to BOSSES for the VS intro),
// or give a choice fight: true.
import { sfx, weaponHit } from './audio.js';
import { G } from './state.js';
import { W, H, GY, HX, ZOOM, FONT, C } from './config.js';
import { sparks, ring, flash } from './effects.js';
import { WEAPONS } from './weapons.js';
import { L } from './i18n.js';

export const FIGHTS = new Set(['jiangshi_rising', 'assassin', 'drone_raid', 'hunters', 'last_stand', 'paladins', 'data_storm', 'tournament', 'bandits', 'rival', 'tribulation', 'devour', 'dark_manual']);
export const BOSSES = new Set(['vampire_bite', 'wolf_bite', 'last_stand', 'tournament', 'rival', 'assassin', 'hunters', 'paladins', 'tribulation', 'npc_dark_castle', 'npc_demon_gate']);
export const isFight = (ev, c) => !!ev && !!c && c.T > 0 && (c.fight || (FIGHTS.has(ev.id) && !ev.def.npc));

// ---- the VS intro, when a boss reaches you ----
export function bossArrives(ev) {
  if (!ev || !BOSSES.has(ev.id)) return;
  G.vs = { t: 0, dur: G.S.speed >= 10 ? 0.9 : 1.7, name: ev.title }; flash('#ff4d6d', 0.3, 0.5);
  G.anim.shake = 0.6;
}
export function drawVs(cx) {
  const v = G.vs; if (!v) return;
  const k = Math.min(1, v.t / 0.25), out = Math.max(0, (v.t - (v.dur - 0.3)) / 0.3), slide = (1 - k) * W;
  cx.save(); cx.globalAlpha = 1 - out;
  // two diagonal bands sweep in: jade for you, crimson for the boss
  cx.fillStyle = 'rgba(31,122,92,.85)';
  cx.beginPath(); cx.moveTo(-slide, 30); cx.lineTo(W * 0.55 - slide, 30); cx.lineTo(W * 0.45 - slide, 62); cx.lineTo(-slide, 62); cx.fill();
  cx.fillStyle = 'rgba(184,36,62,.9)';
  cx.beginPath(); cx.moveTo(W * 0.55 + slide, 30); cx.lineTo(W + slide, 30); cx.lineTo(W + slide, 62); cx.lineTo(W * 0.45 + slide, 62); cx.fill();
  if (v.t < 0.12) { cx.fillStyle = 'rgba(255,255,255,' + (0.7 - v.t * 5) + ')'; cx.fillRect(0, 0, W, H); }
  cx.restore();
}
export function drawVsText(sx) {
  const v = G.vs; if (!v) return;
  const k = Math.min(1, v.t / 0.25), out = Math.max(0, (v.t - (v.dur - 0.3)) / 0.3), s = 1 + (1 - k) * 1.5;
  sx.save(); sx.globalAlpha = k * (1 - out); sx.textAlign = 'center';
  sx.translate(W * ZOOM / 2, 52 * ZOOM); sx.scale(s, s);
  sx.font = '44px ' + FONT; sx.fillStyle = '#0b0d17'; sx.fillText('VS', 4, 4); sx.fillStyle = C.gold; sx.fillText('VS', 0, 0);
  sx.restore();
  sx.save(); sx.globalAlpha = k * (1 - out); sx.textAlign = 'right'; sx.font = '16px ' + FONT;
  sx.fillStyle = '#fff'; sx.fillText(L(v.name), W * ZOOM - 24, 70 * ZOOM);
  sx.textAlign = 'left'; sx.fillText(G.S.name, 24, 38 * ZOOM);
  sx.restore();
}

// ---- the fight itself ----
export function fightResult(won) { G.fight = { t: 0, won, hits: 0 }; }

export function updateCombat(dt) {
  const A = G.anim, R = G.roll, e = G.ent;
  if (G.vs && (G.vs.t += dt / Math.max(1, G.S.speed)) >= G.vs.dur) G.vs = null;
  A.shake = Math.max(0, (A.shake || 0) - dt * 2.5);
  let dx = 0, ex = 0;
  const fighting = R && !R.done && isFight(G.event, R.a);
  if (fighting) {
    // the clash: both sides lean in and steel meets steel
    const w = Math.sin(R.t * 26);
    dx = 6 + w * 3; ex = -(6 - w * 3);
    if (Math.random() < dt * 14 && e) sparks((HX + e.x) / 2 + 2, GY - 12 + Math.random() * 6, Math.random() < 0.5 ? C.gold : '#ffffff', 3);
  }
  const F = G.fight;
  if (F) {
    F.t += dt;
    const col = WEAPONS[G.S.weapon]?.color || C.jade;
    if (F.won) {
      // three quick slashes, each one pushing the foe back
      const hit = Math.floor(F.t / 0.22);
      if (hit > F.hits && hit <= 3) { F.hits = hit; weaponHit(WEAPONS[G.S.weapon]?.look || 'fist'); if (e) ring(e.x, GY - 12, hit === 3 ? C.gold : col, hit === 3 ? 20 : 10); if (hit === 3) flash('#ffffff', 0.22, 0.25); A.lunge = 1; A.foeHit = 1; A.shake = 0.35; if (e) sparks(e.x, GY - 12, hit === 3 ? C.gold : col, hit === 3 ? 18 : 8); }
      dx = Math.min(F.t, 0.66) * 30;
      ex = Math.min(F.t, 0.9) * 40;
    } else {
      // the foe lunges in and you are thrown back
      const p = Math.min(1, F.t / 0.35);
      ex = -Math.sin(p * Math.PI) * 26;
      if (F.t > 0.18 && !F.hits) { F.hits = 1; sfx('hurt'); flash('#ff4d6d', 0.25, 0.3); A.hurt = 1; A.shake = 1; sparks(HX + 4, GY - 12, C.red, 14); }
      dx = F.t > 0.18 ? -Math.min(1, (F.t - 0.18) * 4) * 10 : 0;
    }
    if (F.t > 1.2) G.fight = null;
  }
  A.dx = dx; A.ex = ex;
}

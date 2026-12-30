// Health for everything you fight: monsters, bosses, wardens of the tower and people who duel you.
// A fight is no longer one roll. Each roll you win strikes the foe for damage (more for a big win,
// a better weapon and a higher level); while it still stands you choose to strike again or fall back.
// A foe still standing may strike back, even in a round you win; a missed blow lets it hit you
// (the fight goes on unless that would bring you below 15 health). Weak foes still fall to one blow.
//   foeFor(ev): the foe of an event (made the first time it is needed)
//   strike(R): your winning roll hits; returns true when the foe falls
// The health bar is drawn over the foe in the scene, with its level and health under it.
import { G, say, tally, most } from './state.js';
import { GY, ZOOM, FONT } from './config.js';
import { WEAPONS } from './weapons.js';
import { MONSTERS, BY_LAND } from './monsters.js';
import { PLACE } from './world.js';
import { BOSSES } from './combat.js';
import { level, gainExp } from './growth.js';
import { L, b, cat } from './i18n.js';

const BASE = { plains: 1, forest: 5, coast: 8, sects: 10, west: 15, neon: 18, peaks: 22, haunt: 28, dark: 40, heaven: 60 };
const isBoss = ev => BOSSES.has(ev.id) || /boss|warden|eclipse_hunt|darklord/i.test(ev.id) || ev.def?.boss || /warden/i.test(String(ev.title?.en || ''));
function levelOf(ev) {
  const d = ev.def || {}, S = G.S;
  if (d.lvl) return d.lvl;
  const m = MONSTERS[d.sprite]; if (m) return (BASE[m.land] || 1) + BY_LAND[m.land].indexOf(d.sprite);
  const base = BASE[PLACE[S.place]?.region] || 1;
  if (d.npc) return Math.max(1, Math.max(base, level(S)) + 1);
  return base + 2;
}
export function foeFor(ev = G.event, lvlOf = 0) {
  if (!ev) return null;
  if (G.foe && G.foe.ev === ev) return G.foe;
  let lvl = lvlOf || levelOf(ev);
  const chosen = /^act_(tower|challenge|hunt)/.test(ev.id) || lvlOf;   // a hunt is already near your level
  if (!chosen) lvl = Math.min(lvl, (G.S.lvl || 1) + Math.floor(Math.random() * 11));
  const boss = isBoss(ev), max = Math.round((20 + lvl * 8) * (boss ? 2.5 : 1));
  G.foe = { ev, lvl, boss, max, hp: max, name: ev.title, hit: 0 };
  return G.foe;
}
// how hard a winning roll strikes
function damage(R) {
  const S = G.S, W = WEAPONS[S.weapon], margin = Math.max(0, R.total - R.T);
  return Math.round(10 + margin * 2 + (W?.tier || 0) * 4 + level(S) * 1.5 + (S.stats.body || 0) / 15);
}
export function strike(R) {
  let F = foeFor(G.event); if (!F) return true;
  // an answer can name its own foe (a rival or a master), with its own level
  if (R.a.foeLvl && F.lvl !== R.a.foeLvl && F.hp === F.max) { G.foe = null; F = foeFor(G.event, R.a.foeLvl); }
  const d = damage(R); F.hp = Math.max(0, F.hp - d); F.hit = 1; F.rounds = (F.rounds || 0) + 1;
  tally('blows'); tally('damage', d); most('bigHit', d);
  if (F.hp <= 0) { gainExp(F.lvl * (F.boss ? 4 : 1.5)); tally('kills'); if (F.boss) tally('bossFelled'); if (F.rounds >= 5) tally('longFight'); if (F.rounds === 1 && F.max >= 200) tally('oneBlow'); if (G.S.health <= 20) tally('closeCall'); most('topFoe', F.lvl); }
  if (F.hp > 0) say(cat(b('You strike for ', 'คุณโจมตีได้ '), String(d), b('. It still stands: ', ' มันยังยืนอยู่: '), String(F.hp), ' / ', String(F.max), '.'));
  return F.hp <= 0;
}
// a missed blow once the fight is under way: the foe strikes you; true if you are still standing
export function foeHits(R) {
  const S = G.S, F = foeFor(G.event); if (!F) return false;
  const d = Math.round((6 + F.lvl * 0.6) * (F.boss ? 1.6 : 1) * (1 - Math.min(0.5, level(S) / 200)));
  if (S.health - d < 15) return false;
  S.health -= d; tally('hitsTaken'); tally('dmgTaken', d);
  say(cat(b('It strikes back. You lose ', 'มันโต้กลับ คุณเสียสุขภาพ '), String(d), b(' health.', '')));
  G.event.round = nextRound(R.a);
  return true;
}
// even a round you win can cost you: a foe still standing may strike back (more often a boss)
export function counter(R) {
  const S = G.S, F = foeFor(G.event); if (!F || F.hp <= 0) return;
  if (Math.random() >= (F.boss ? 0.5 : 0.35)) return;
  const d = Math.round((6 + F.lvl * 0.6) * (F.boss ? 1.6 : 1) * (1 - Math.min(0.5, level(S) / 200)) * 0.6);
  if (S.health - d < 15) return;
  S.health -= d; tally('hitsTaken'); tally('dmgTaken', d); G.anim.hurt = 1;
  say(cat(b('It strikes back as you hit it. You lose ', 'มันโต้กลับขณะที่คุณโจมตี คุณเสียสุขภาพ '), String(d), b(' health.', '')));
}
// the two answers while the foe still stands
export function nextRound(c) {
  const S = G.S, F = foeFor(G.event), hurt = S.health < 35, strong = F.hp / F.max > 0.6;
  return [
    { ...c, label: b('Strike again', 'โจมตีต่อ'), info: c.info || '', keep: false, ai: hurt && strong ? 0.4 : 1.4 },
    { label: b('Fall back', 'ถอยกลับ'), info: b('End the fight, no reward', 'จบการต่อสู้ ไม่ได้รางวัล'), T: 0, ai: hurt && strong ? 1.5 : 0.3,
      win: () => { tally('fled'); if (S.tower?.inside) S.tower.inside = false; say(b('You fall back before it can finish you.', 'คุณถอยกลับก่อนที่มันจะเล่นงานคุณได้')); } },
  ];
}

// ---- drawing: a bar over the foe in the scene, and its level and health in sharp text ----
export function drawFoeBar(cx) {
  const F = G.foe, e = G.ent; if (!F || F.ev !== G.event || !e || G.cut) return;
  F.hit = Math.max(0, F.hit - 0.04);
  const w = F.boss ? 32 : 24, x = Math.round(e.x - w / 2 + 2), y = GY - (F.boss ? 44 : 38), k = F.hp / F.max;
  cx.fillStyle = '#0b0d17'; cx.fillRect(x - 1, y - 1, w + 2, 4);
  cx.fillStyle = '#3a1020'; cx.fillRect(x, y, w, 2);
  cx.fillStyle = F.hit > 0.5 ? '#ffffff' : k > 0.5 ? '#3fe0a8' : k > 0.25 ? '#f2c14e' : '#ff4d6d'; cx.fillRect(x, y, Math.max(F.hp > 0 ? 1 : 0, Math.round(w * k)), 2);
}
export function drawFoeText(sx) {
  const F = G.foe, e = G.ent; if (!F || F.ev !== G.event || !e || G.cut || G.mode === 'rolling') return;
  const x = Math.round((e.x + 2) * ZOOM), y = Math.round((GY - (F.boss ? 46 : 40)) * ZOOM);
  sx.save(); sx.font = '18px ' + FONT; sx.textAlign = 'center';
  const t = cat(b('Lv ', 'เลเวล '), String(F.lvl), ' · ', String(F.hp), '/', String(F.max)), s = L(t);
  sx.fillStyle = '#0b0d17'; sx.fillText(s, x + 2, y + 2); sx.fillStyle = F.boss ? '#ff9ab0' : '#e8f1ff'; sx.fillText(s, x, y);
  sx.restore();
}

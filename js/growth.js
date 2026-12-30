// Growth by effort: you do not get stronger by getting older, only by using yourself.
//   Every stat has its own experience. Using a stat in a roll teaches it (a loss still teaches a
//   little), and fights, hunts, hard training and practising arts teach the most. A full bar raises
//   the stat by one, and each point costs a little more than the last.
//   All that effort also adds to your overall level, which moves you through the realms of
//   cultivation. Each new level gives two points to spend on any stat and lifts every stat's limit.
// To change the pace: XP_ROLL, XP_FIGHT and the two need() curves below.
import { sfx } from './audio.js';
import { G, say, remember } from './state.js';
import { HX, GY, C } from './config.js';
import { addFloat, ring } from './effects.js';
import { b, cat } from './i18n.js';

export const XP_ROLL = { win: 3.5, lose: 1.5 }, XP_FIGHT = 2;
export const STATS = ['body', 'agi', 'lore', 'mind', 'qi', 'charm'];
export const REALMS = [
  [1, b('Mortal', 'ปุถุชน')], [10, b('Qi Gathering', 'รวบรวมลมปราณ')], [20, b('Foundation', 'สร้างรากฐาน')], [30, b('Golden Core', 'แก่นทอง')],
  [40, b('Nascent Soul', 'ทารกวิญญาณ')], [60, b('Transcendence', 'ข้ามพ้น')], [80, b('Immortal', 'เซียน')],
];
export const realmOf = lvl => [...REALMS].reverse().find(([m]) => lvl >= m)[1];
// experience for the next point of a stat, and for the next overall level
export const statNeed = v => Math.round(6 + v * 0.6);
export const levelNeed = lvl => Math.round(12 * Math.pow(lvl, 1.25));
export const level = S => S.lvl || 1;
// each level lifts every stat's limit by 2
export const levelCap = S => (level(S) - 1) * 2;
export const energyMax = S => 3 + Math.floor(level(S) / 10);

function init(S) {
  S.xp ||= {}; for (const k of STATS) S.xp[k] ??= 0;
  S.lvl ||= 1; S.exp ??= 0; S.points ??= 0; S.energy ??= energyMax(S);
}
// gain experience in a stat; returns how many points the stat rose
export function gainXp(stat, n, S = G.S) {
  if (!S || !STATS.includes(stat) || !(n > 0)) return 0;
  init(S);
  const cap = 100 + (S.capUp?.[stat] || 0) + levelCap(S);
  let up = 0;
  S.xp[stat] += n;
  while (S.xp[stat] >= statNeed(S.stats[stat]) && S.stats[stat] < cap) { S.xp[stat] -= statNeed(S.stats[stat]); S.stats[stat]++; up++; }
  if (S.stats[stat] >= cap) S.xp[stat] = Math.min(S.xp[stat], statNeed(S.stats[stat]) - 1);
  if (up && G.mode !== 'title') addFloat(HX + 8, GY - 40, cat('+' + up + ' ', STAT_SHORT[stat]), C.jade);
  // the same effort adds to your level
  S.exp += n;
  while (S.exp >= levelNeed(S.lvl)) { S.exp -= levelNeed(S.lvl); levelUp(S); }
  return up;
}
// Experience for living: every event gives some toward your level, more for harder and riskier
// moments (a fight, a boss, a high target, a win) and a little for the quiet ones (a talk, a purchase).
export function gainExp(n, S = G.S) {
  n = Math.round(n); if (!S || !(n > 0)) return 0;
  init(S); S.exp += n; S.expEarned = (S.expEarned || 0) + n;
  if (G.mode !== 'title') addFloat(HX + 8, GY - 30, '+' + n + ' EXP', C.gold);
  while (S.exp >= levelNeed(S.lvl)) { S.exp -= levelNeed(S.lvl); levelUp(S); }
  return n;
}
const EXP_KIND = { fight: 6, act: 4, life: 3, work: 3, dream: 3, talk: 1, shop: 1 };
export function eventExp(ev, c, roll, S = G.S) {
  if (!ev || !c) return 0;
  const kind = expKind(ev, c), boss = ev.def?.boss || /boss|warden/.test(ev.id) ? 3 : 1;
  let n = EXP_KIND[kind] ?? 2;
  if (roll) n *= roll.win ? 1 + Math.min(3, roll.T / 12) : 0.5;   // a high target is worth more, a loss still teaches
  else n *= 0.6;                                                    // an answer with no roll
  return gainExp(n * boss * (1 + (S.lvl || 1) / 25), S);
}
let expKind = () => 'life';
export const useExpKind = f => { expKind = f; };
const STAT_SHORT = { body: b('Body', 'กาย'), agi: b('Agility', 'ความว่องไว'), lore: b('Knowledge', 'ความรอบรู้'), mind: b('Analysis', 'การวิเคราะห์'), qi: b('Qi', 'ปราณ'), charm: b('Charm', 'เสน่ห์') };
function levelUp(S) {
  const before = realmOf(S.lvl);
  S.lvl++; S.points += 2; if ((S.energy || 0) < energyMax(S)) S.energy = (S.energy || 0) + 1;
  G.anim.glow = 1; sfx(realmOf(S.lvl) !== before ? 'ascend' : 'level'); if (G.mode !== 'title') ring(HX + 4, GY - 12, C.gold, 22);
  if (G.mode !== 'title') addFloat(HX + 8, GY - 52, cat(b('Level ', 'เลเวล '), String(S.lvl)), C.gold);
  const now = realmOf(S.lvl);
  if (now !== before) {
    remember(cat(b('You break through to the ', 'คุณทะลวงสู่ขั้น'), now, b(' realm.', '')));
    if (G.mode !== 'title') G.cut = { kind: 'ascend', title: now, sub: cat(b('Level ', 'เลเวล '), String(S.lvl)), t: 0, dur: S.speed >= 10 ? 1.6 : 3.2 };
  } else {
    say(cat(b('You reach level ', 'คุณขึ้นสู่เลเวล '), String(S.lvl), '.'));
    // a short scene for an ordinary level, unless a bigger one is already playing
    if (G.mode !== 'title' && !G.cut && S.speed < 10) G.cut = { kind: 'promote', title: cat(b('Level ', 'เลเวล '), String(S.lvl)), sub: cat(now, ' · +2 ', b('points', 'แต้ม')), t: 0, dur: 1.4 };
  }
}
// spend a level point on a stat (by hand, or by habit)
export function spendPoint(stat, S = G.S) {
  init(S);
  const cap = 100 + (S.capUp?.[stat] || 0) + levelCap(S);
  if (S.points <= 0 || !STATS.includes(stat) || S.stats[stat] >= cap) return false;
  S.points--; S.stats[stat]++; return true;
}
// left unspent too long, points go to your training focus and then to your weakest stat
export function autoSpend(S = G.S) {
  init(S);
  while (S.points > 0) { const k = S.points % 2 ? STATS.reduce((a, c) => (S.stats[c] < S.stats[a] ? c : a), 'body') : (S.focus || 'body'); if (!spendPoint(k, S)) { if (!spendPoint('body', S)) break; } }
}
// after a roll: the stat you used learns from it; a fight teaches double
export function learnFromRoll(stat, won, fight, S = G.S) {
  if (!stat) return;
  gainXp(stat, (won ? XP_ROLL.win : XP_ROLL.lose) * (fight ? XP_FIGHT : 1), S);
}
// once a year: energy comes back, and the daily practice of your focus counts for a little
export function growthYear(S = G.S) {
  init(S);
  S.energy = energyMax(S);
  if (S.age >= 6 && S.focus) gainXp(S.focus, 2.5, S);
  if (S.points > 0 && (S.auto || (S.pointsAge != null && S.age - S.pointsAge >= 3))) autoSpend(S);
  if (S.points > 0) S.pointsAge ??= S.age; else S.pointsAge = null;
}

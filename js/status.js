// The body and the life: stats, health, sickness, lifespan, paths, forms, death.
// Events change the life only through these helpers.
import { G, say, remember } from './state.js';
import { HX, GY, BASE_LIFESPAN, STAT_MAX, STAT_BONUS_DIV, LOOT, C } from './config.js';
import { sparks, addFloat } from './effects.js';
import { ITEMS } from './items.js';
import { PATHS, FORMS } from './paths.js';
import { SKILLS, skillBonus, skillYears } from './skills.js';
import { pick } from './util.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const STAT_NAMES = { body: 'Body', mind: 'Mind', qi: 'Qi', charm: 'Charm' };

// ---- reading the life ----
export function lifespan(S = G.S) {
  const sickYears = S.sick.reduce((s, x) => s + x.years, 0);
  return Math.max(1, BASE_LIFESPAN + PATHS[S.path].years(S.rank) + FORMS[S.form].years + skillYears(S) + S.bonusYears - sickYears);
}
export function decay(S = G.S) { return Math.min(PATHS[S.path].decay(S.rank), FORMS[S.form].decay); }
export function lifeStage(age = G.S.age) {
  if (age < 3) return 'baby';
  if (age < 13) return 'child';
  if (age < 18) return 'teen';
  if (age < 60) return 'adult';
  return 'elder';
}
export const STAGE_NAMES = { baby: 'Baby', child: 'Child', teen: 'Youth', adult: 'Adult', elder: 'Elder' };
export function title(S = G.S) {
  if (S.form !== 'human') return FORMS[S.form].name;
  const P = PATHS[S.path];
  return S.path === 'mortal' ? (S.flags.job || STAGE_NAMES[lifeStage(S.age)]) : P.ranks[Math.min(S.rank, P.ranks.length - 1)];
}
export const statBonus = (stat, S = G.S) => (stat ? Math.floor(S.stats[stat] / STAT_BONUS_DIV) + skillBonus(S, stat) : 0);
export const has = k => !!G.S.flags[k];

// ---- changing the life ----
export function add(stat, n) {
  const S = G.S, before = S.stats[stat];
  S.stats[stat] = clamp(before + n, 0, STAT_MAX);
  const d = S.stats[stat] - before;
  if (d) addFloat(HX, GY - 30, (d > 0 ? '+' : '') + d + ' ' + STAT_NAMES[stat], d > 0 ? C.jade : C.red);
}
export function health(n, why) {
  const S = G.S, before = S.health;
  S.health = clamp(S.health + n, 0, 100);
  const d = Math.round(S.health - before);
  if (d < 0) { G.anim.hurt = 1; sparks(HX, GY - 10, C.red, 8); }
  if (d) addFloat(HX, GY - 40, (d > 0 ? '+' : '') + d + ' health', d > 0 ? C.jade : C.red);
  if (why) say(why);
  if (S.health <= 0) die('Your body gave out.');
}
export function jade(n) {
  G.S.jade = Math.max(0, G.S.jade + n);
  if (n) addFloat(HX + 8, GY - 48, (n > 0 ? '+' : '') + n + ' jade', C.gold);
}
export function sicken(name, years) {
  G.S.sick.push({ name, years });
  remember('You fall ill with ' + name + '. It takes ' + years + ' years from your life.');
  checkDeath();
}
export function cure() {
  const x = G.S.sick.shift();
  if (x) say('You are cured of ' + x.name + ' and win back ' + x.years + ' years.');
  return !!x;
}
export function flag(k, v = true) { G.S.flags[k] = v; }
export function moreYears(n, why) { G.S.bonusYears += n; if (why) remember(why); }
export function setPath(id) {
  G.S.path = id; G.S.rank = 0;
  remember('You become a ' + PATHS[id].ranks[0] + ' on the path of the ' + PATHS[id].name.toLowerCase() + '.');
}
export function advance() {
  const S = G.S, P = PATHS[S.path];
  if (S.rank >= P.ranks.length - 1) return;
  S.rank++; G.anim.glow = 1;
  sparks(HX, GY - 14, C.gold, 20);
  remember('You reach ' + P.ranks[S.rank] + '. Your lifespan is now ' + lifespan() + ' years.');
}
export function learn(id) {
  if (G.S.skills.includes(id)) return;
  G.S.skills.push(id);
  remember('You learn ' + SKILLS[id].name + ' (' + SKILLS[id].desc + ').');
}
export function setForm(id) {
  G.S.form = id; G.anim.glow = 1;
  sparks(HX, GY - 14, C.violet, 26);
  remember('You become a ' + FORMS[id].name.toLowerCase() + '. Your lifespan is now ' + lifespan() + ' years.');
}
export function loot() {
  const k = pick(LOOT);
  G.S.bag[k]++;
  say('You find a ' + ITEMS[k].name + '.');
}
export function end(text) { G.S.ending = text; die(text); }

// ---- time ----
export function checkDeath() {
  if (G.mode !== 'dead' && G.S.age >= lifespan()) die('You reached the end of your years.');
}

// Called once for each year that passes
export function yearTick() {
  const S = G.S, age = Math.floor(S.age), stage = lifeStage(age);
  // growing up
  if (age < 20) for (const k of Object.keys(S.stats)) if (Math.random() < 0.55) S.stats[k] = clamp(S.stats[k] + 1, 0, STAT_MAX);
  // income
  if (age >= 14) S.jade += 2 + Math.floor(S.stats.mind / 20) + (S.flags.jobPay || 0);
  // old age wears the body down
  const wear = Math.max(0, 1 + (age - 50) / 15 - S.stats.body / 40) * decay();
  if (age >= 50 && wear > 0) S.health = clamp(S.health - wear, 0, 100);
  else if (S.health < 100 && stage !== 'elder') S.health = clamp(S.health + 2, 0, 100);
  if (S.health <= 0) die('Old age caught up with you.');
  checkDeath();
}

export function useInstant(k) {
  const S = G.S, I = ITEMS[k];
  if (!I?.instant || S.bag[k] <= 0 || G.mode === 'rolling' || G.mode === 'dead') return;
  S.bag[k]--;
  I.use();
  G.hooks.ui();
}

export function die(text) {
  if (G.mode === 'dead') return;
  const S = G.S;
  G.mode = 'dead'; G.pending = null; G.event = null;
  S.story.push('Age ' + Math.floor(S.age) + ': ' + text);
  if (S.age > G.best) { G.best = Math.floor(S.age); try { localStorage.setItem('jadecircuit.bestAge', G.best); } catch (e) {} }
  G.hooks.dead(text);
  G.hooks.ui();
}

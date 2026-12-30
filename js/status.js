// The body and the life: stats, health, sickness, lifespan, paths, forms, corruption,
// martial arts, weapons, money, quests and death. Events change the life only through these helpers.
import { sfx } from './audio.js';
import { G, say, remember } from './state.js';
import { HX, GY, BASE_LIFESPAN, STAT_MAX, STAT_BONUS_DIV, LOOT, C, CORRUPTION, HARD } from './config.js';
import { sparks, addFloat } from './effects.js';
import { ITEMS } from './items.js';
import { PATHS, FORMS } from './paths.js';
import { SKILLS, skillBonus, skillYears, comprehension, grade } from './skills.js';
import { SPECIES, kinds, blocked, speciesYears, speciesCorrupt, speciesName, BLOOD, perkSick, perkHeal } from './species.js';
import { WEAPONS } from './weapons.js';
import { CURSES, curseRoll, curseYears, mortalBound } from './curses.js';
import { DREAMS, snapshot, spiritWear, naturalSpan, despairChance } from './dreams.js';
import { rivalYear } from './rivals.js';
import { autoShop } from './market.js';
import { JOBS, BANK_RATE, income, upkeep } from './money.js';
import { jobRank } from './jobs.js';
import { checkTitles, breakthrough, statCap } from './titles.js';
import { sendLife } from './scoreboard.js';
import { save as saveNow } from './save.js';
import { gainXp, growthYear } from './growth.js';
import { eclipseYear } from './events/eclipse.js';
import { INV, gearBonus, gearCorrupt, findLoot, autoInventory, wornWith, beltGuard } from './inventory.js';
import { cutscene } from './cutscene.js';
import { QUESTS, currentQuest } from './quests.js';
import { ACHIEVEMENTS, useLifespan } from './achievements.js';
import { saveAchievements } from './save.js';
import { PLACE, HOME } from './world.js';
import { pick } from './util.js';
import { b, cat, L, UI } from './i18n.js';

const clamp = (v, a, c) => Math.max(a, Math.min(c, v));
// Six stats. 'mind' is kept as the key for Analysis so older events and saves still work.
export const STAT_NAMES = { body: b('Body', 'กาย'), agi: b('Agility', 'ความว่องไว'), lore: b('Knowledge', 'ความรอบรู้'), mind: b('Analysis', 'การวิเคราะห์'), qi: b('Qi', 'ปราณ'), charm: b('Charm', 'เสน่ห์') };
export const STAGE_NAMES = { baby: b('Baby', 'ทารก'), child: b('Child', 'เด็ก'), teen: b('Youth', 'วัยรุ่น'), adult: b('Adult', 'ผู้ใหญ่'), elder: b('Elder', 'ผู้เฒ่า') };

// ---- reading the life ----
// Some beings never grow old: vampires, jiangshi, liches, digital ghosts and true immortals
export const ageless = (S = G.S) => !mortalBound(S) && kinds(S).some(k => SPECIES[k]?.ageless) || !!FORMS[S.form]?.ageless;
export const lifeText = (S = G.S) => { const l = lifespan(S); return l === Infinity ? '∞' : String(l); };
export function lifespan(S = G.S) {
  if (ageless(S)) return Infinity;
  const sickYears = S.sick.reduce((s, x) => s + x.years, 0);
  return Math.max(1, BASE_LIFESPAN + speciesYears(S) + PATHS[S.path].years(S.rank) + FORMS[S.form].years + skillYears(S) + S.bonusYears + curseYears(S) + Math.floor(((S.spirit ?? 70) - 50) / 10) - sickYears);
}
useLifespan(S => lifespan(S));
export function decay(S = G.S) { if (ageless(S)) return 0; return Math.min(PATHS[S.path].decay(S.rank), FORMS[S.form].decay); }
export function lifeStage(age = G.S.age) {
  if (age < 3) return 'baby';
  if (age < 13) return 'child';
  if (age < 18) return 'teen';
  if (age < 60) return 'adult';
  return 'elder';
}
export function title(S = G.S) {
  if (S.form !== 'human') return FORMS[S.form].name;
  if (S.path === 'mortal') return S.job ? jobRank(S) : STAGE_NAMES[lifeStage(S.age)];
  const P = PATHS[S.path];
  return P.ranks[Math.min(S.rank, P.ranks.length - 1)];
}
const weaponBonus = (S, stat) => WEAPONS[S.weapon]?.bonus?.[stat] || 0;
export const statBonus = (stat, S = G.S) => (stat ? Math.floor(S.stats[stat] / STAT_BONUS_DIV) + skillBonus(S, stat) + weaponBonus(S, stat) + gearBonus(S, stat) + curseRoll(S, stat) : 0);
export const has = k => !!G.S.flags[k];

// ---- changing the life ----
export function add(stat, n) {
  const S = G.S, before = S.stats[stat];
  S.stats[stat] = clamp(before + n, 0, statCap(S, stat));
  const d = S.stats[stat] - before;
  if (d) addFloat(HX, GY - 30, cat(d > 0 ? '+' : '', String(d), ' ', STAT_NAMES[stat]), d > 0 ? C.jade : C.red);
}
export function health(n, why) {
  const S = G.S, before = S.health;
  S.health = clamp(S.health + n, 0, 100);
  const d = Math.round(S.health - before);
  if (d < 0) { G.anim.hurt = 1; sparks(HX, GY - 10, C.red, 8); }
  if (d) addFloat(HX, GY - 40, cat(d > 0 ? '+' : '', String(d), ' ', UI.health), d > 0 ? C.jade : C.red);
  if (why) say(why);
  if (S.health <= 0) die(b('Your body gave out.', 'ร่างกายของคุณทนไม่ไหวอีกต่อไป'));
}
export function jade(n) {
  G.S.jade = Math.max(0, G.S.jade + n);
  if (n) addFloat(HX + 8, GY - 48, cat(n > 0 ? '+' : '', String(n), ' ', UI.jade), C.gold);
}
export function sicken(name, years) {
  if (G.mode === 'dead') return;
  years = Math.max(1, Math.round(years * perkSick(G.S))); G.S.sick.push({ name, years }); G.S.flags.wasSick = true;
  remember(cat(b('You fall ill with ', 'คุณล้มป่วยด้วย'), name, b('. It takes ', ' ซึ่งพรากอายุไป '), String(years), b(' years from your life.', ' ปี')));
  checkDeath();
}
export function cure() {
  const x = G.S.sick.shift();
  if (x) say(cat(b('You are cured of ', 'คุณหายจาก'), x.name, b(' and win back ', ' และได้อายุคืน '), String(x.years), b(' years.', ' ปี')));
  return !!x;
}
export function flag(k, v = true) { G.S.flags[k] = v; }
// ---- spirit and dreams ----
export function spirit(n, why) {
  const S = G.S; S.spirit = clamp((S.spirit ?? 70) + n, 0, 100);
  if (why) say(why);
}
// Past your natural span, low spirit can end a life. A memory locket worn as a charm holds it off once.
export const pastNatural = (S = G.S) => S.age >= naturalSpan(S, speciesYears);
function despairCheck() {
  const S = G.S, p = despairChance(S.spirit ?? 70);
  if (!p || Math.random() >= p) return;
  // a memory locket can pull you back, but each new one means less than the last
  const slot = wornWith(S, 'anchor');
  if (slot && Math.random() < 1 / (1 + (S.anchors || 0))) { const id = S.gear[slot]; S.gear[slot] = null; if (S.inv[id] > 0) S.inv[id]--; S.anchors = (S.anchors || 0) + 1; spirit(25); say(b('Your will to live gives out, but the memory locket opens on a face you loved. You keep going. The locket is spent.', 'ความต้องการมีชีวิตของคุณหมดลง แต่ล็อกเก็ตความทรงจำเปิดออกเผยใบหน้าที่คุณเคยรัก คุณจึงก้าวต่อไป ล็อกเก็ตหมดพลังแล้ว')); return; }
  die(b('Your will to live gave out, and after so many years you let your life go.', 'ความต้องการมีชีวิตของคุณหมดสิ้น และหลังจากผ่านมาหลายปี คุณก็ปล่อยชีวิตไป'));
}
export function setDream(id) {
  const S = G.S; S.dream = { id, from: snapshot(S) }; spirit(12);
  remember(cat(b('A new dream: ', 'ความฝันใหม่: '), DREAMS[id].name, ' (', DREAMS[id].desc, ').'));
}
function checkDream() {
  const S = G.S, d = S.dream && DREAMS[S.dream.id];
  if (!d || !d.test(S, S.dream.from)) return;
  (S.dreamsDone ||= []).push(S.dream.id); S.dream = null;
  moreYears(d.years); spirit(35); G.anim.glow = 1;
  cutscene('rank', d.name, cat('+', String(d.years), b(' years of life', ' ปีแห่งชีวิต')));
  remember(cat(b('Your dream comes true: ', 'ความฝันเป็นจริง: '), d.name, b('. Lifespan: ', ' อายุขัย: '), lifeText()));
}
export function moreYears(n, why) { G.S.bonusYears += n; if (why) remember(why); }
// Joining a path or changing form takes you to its home place
function moveHome(id) {
  const S = G.S;
  if (!id || !PLACE[id] || S.place === id) return;
  S.place = id; S.visited[id] = true;
  say(cat(b('You make your home at ', 'คุณย้ายไปอยู่ที่ '), PLACE[id].name, '.'));
}
export function setPath(id) {
  G.S.path = id; G.S.rank = 0; G.S.quest = 0;
  cutscene(id === 'demonic' ? 'dark' : 'path', PATHS[id].name, PATHS[id].ranks[0]);
  moveHome(HOME[id]);
  remember(cat(b('You set out as ', 'คุณเริ่มต้นในฐานะ'), PATHS[id].ranks[0], ' · ', PATHS[id].name, '.'));
}
export function advance() {
  const S = G.S, P = PATHS[S.path];
  if (S.rank >= P.ranks.length - 1) return;
  S.rank++; G.anim.glow = 1;
  sparks(HX, GY - 14, C.gold, 20);
  cutscene('rank', P.ranks[S.rank], P.name);
  remember(cat(b('You reach ', 'คุณบรรลุ'), P.ranks[S.rank], b('. Your lifespan is now ', ' อายุขัยตอนนี้คือ '), lifeText(), b(' years.', ' ปี')));
}
export function setForm(id) {
  G.S.form = id; G.anim.glow = 1;
  cutscene('form', FORMS[id].name, b('A new form', 'ร่างใหม่'));
  moveHome(HOME[id]);
  sparks(HX, GY - 14, C.violet, 26);
  remember(cat(b('You become: ', 'คุณกลายเป็น: '), FORMS[id].name, b('. Your lifespan is now ', ' อายุขัยตอนนี้คือ '), lifeText(), b(' years.', ' ปี')));
}
export function loot() {
  if (Math.random() < 0.55 && findLoot(G.S)) return;
  const k = pick(LOOT);
  G.S.bag[k]++;
  say(cat(b('You find: ', 'คุณพบ: '), ITEMS[k].name));
}
// ---- curses ----
export function curse(id, why) {
  sfx('curse');
  const S = G.S, C2 = CURSES[id];
  S.curses ||= [];
  if (!C2 || S.curses.includes(id)) return false;
  if (wornWith(S, 'ward')) { say(b('Your ward charm cracks in two, and the curse slides off you.', 'เครื่องรางกันคุณแตกเป็นสองซีก คำสาปจึงไหลผ่านตัวคุณไป')); S.gear[wornWith(S, 'ward')] = null; return false; }
  S.curses.push(id); S.flags.everCursed = (S.flags.everCursed || 0) + 1;
  sparks(HX, GY - 14, C.red, 18);
  cutscene('dark', C2.name, C2.desc);
  remember(cat(why || '', why ? ' ' : '', b('You are cursed: ', 'คุณต้องคำสาป: '), C2.name, ' (', C2.desc, ').'));
  return true;
}
export function liftCurse(id) {
  const S = G.S;
  const gone = id === 'all' ? (S.curses || []) : (S.curses || []).filter(c => c === id);
  if (!gone.length) return false;
  S.curses = id === 'all' ? [] : S.curses.filter(c => c !== id);
  S.flags.cursesLifted = (S.flags.cursesLifted || 0) + gone.length;
  G.anim.glow = 1;
  remember(cat(b('The curse lifts: ', 'คำสาปถูกถอน: '), ...gone.flatMap((c, i) => i ? [', ', CURSES[c].name] : [CURSES[c].name]), '.'));
  return true;
}
export function end(text) { G.S.ending = text; die(text); }

// ---- martial arts ----
// Each lesson adds insight equal to your comprehension of the art; a full point of insight is a level.
// A gifted learner can jump two levels at once, a dull one needs several lessons for one.
export function learn(id) { return train(id); }
export function train(id) {
  const S = G.S, A = SKILLS[id];
  if (!A) return;
  const lv = S.skills[id] || 0;
  if (lv >= A.max) { say(cat(A.name, b(' is already at its peak.', ' ถึงขั้นสูงสุดแล้ว'))); return; }
  S.insight ||= {};
  const c = comprehension(S, id);
  let ins = (S.insight[id] || 0) + c;
  if (!lv && ins < 1 && c >= 0.5) ins = 1; // a teacher always gets a willing student through the first gate
  let gained = 0;
  while (ins >= 1 && lv + gained < A.max) { ins -= 1; gained++; }
  S.insight[id] = lv + gained >= A.max ? 0 : ins;
  if (!gained) { say(cat(b('You grasp only part of ', 'คุณเข้าใจ'), A.name, b(' (', ' เพียงบางส่วน ('), String(Math.round(ins * 100)), b('% of a level). Comprehension: ', '% ของหนึ่งขั้น) ความเข้าใจ: '), grade(c), '.')); return; }
  S.skills[id] = lv + gained;
  if (A.corrupt) corrupt(A.corrupt * gained);
  G.anim.glow = 1;
  if (!lv) remember(cat(b('You learn ', 'คุณได้เรียนรู้'), A.name, ' (', A.desc, b('). Comprehension: ', ') ความเข้าใจ: '), grade(c), '.'));
  else say(cat(A.name, b(' rises to level ', ' ขึ้นสู่ระดับ '), String(S.skills[id]), gained > 1 ? b(' in a flash of insight!', ' ด้วยการตรัสรู้ฉับพลัน!') : '.'));
}

// ---- weapons ----
export function gainWeapon(id, equipNow = true) {
  const S = G.S;
  if (!S.weapons.includes(id)) S.weapons.push(id);
  remember(cat(b('You take up the ', 'คุณได้'), WEAPONS[id].name, '.'));
  if (equipNow) equip(id);
}
export function equip(id) { if (G.S.weapons.includes(id)) { G.S.weapon = id; G.hooks.ui(); } }

// ---- money ----
export function getJob(id) {
  const S = G.S;
  if (S.job === id) return;
  S.job = id; S.jobRank = 0; S.jobXp = 0;
  (S.jobsHad ||= {})[id] = true;
  const prev = (S.jobLog ||= []).at(-1); if (prev && prev.to == null) prev.to = Math.floor(S.age);
  S.jobLog.push({ job: id, rank: 0, from: Math.floor(S.age), to: null });
  remember(cat(b('You start work as a ', 'คุณเริ่มทำงานเป็น'), JOBS[id].ranks[0], ' (', JOBS[id].name, ').'));
}
export function quitJob() {
  const S = G.S;
  if (!S.job) return;
  say(cat(b('You leave your work as a ', 'คุณลาออกจากงาน'), jobRank(S), '.'));
  const last = (S.jobLog || []).at(-1); if (last && last.to == null) last.to = Math.floor(S.age);
  S.job = null; S.jobRank = 0; S.jobXp = 0;
}
export function promote() {
  const S = G.S;
  if (!S.job || S.jobRank >= 3) return;
  S.jobRank++; S.jobXp = 0; G.anim.glow = 1;
  const last = (S.jobLog || []).at(-1); if (last) last.rank = Math.max(last.rank, S.jobRank);
  cutscene('promote', jobRank(S), JOBS[S.job].name);
  remember(cat(b('You are promoted to ', 'คุณได้เลื่อนตำแหน่งเป็น'), jobRank(S), '.'));
}
// A change of species in the middle of life. New blood is added on top of the old (S.traits);
// a few mixes are impossible (see blocked in species.js). 'human' washes every other blood away.
const stats = (id, sign) => { for (const [k, v] of Object.entries(SPECIES[id]?.stats || {})) add(k, sign * v); };
export function loseKind(id, why) {
  const S = G.S;
  if (!kinds(S).includes(id)) return;
  stats(id, -1);
  if (S.species === id) S.species = 'human'; else S.traits = S.traits.filter(k => k !== id);
  if (why) remember(why);
}
export function mutate(id) {
  const S = G.S, to = SPECIES[id];
  if (!to) return false;
  const no = blocked(S, id);
  if (no) { say(cat(b('The change does not take: ', 'การเปลี่ยนแปลงไม่เกิดขึ้น: '), no)); return false; }
  S.traits ||= [];
  if (id === 'human') { for (const k of kinds(S)) if (k !== 'human') stats(k, -1); S.species = 'human'; S.traits = []; }
  else { stats(id, 1); if (S.species === 'human' && !S.traits.length) S.species = id; else S.traits.push(id); }
  S.flags.mutations = (S.flags.mutations || 0) + 1;
  cutscene('mutate', to.name, b('Your blood changes', 'สายเลือดของคุณเปลี่ยนไป'));
  G.anim.glow = 1; sparks(HX, GY - 14, C.violet, 30);
  remember(cat(b('Your body changes. You are now ', 'ร่างกายของคุณเปลี่ยนไป ตอนนี้คุณคือ'), to.name, b('. Lifespan: ', ' อายุขัย: '), lifeText(), b(' years.', ' ปี')));
  return true;
}
// A fully steel body has no blood left for a vampire or a werewolf
export function steelBody() {
  for (const k of BLOOD) loseKind(k, b('The last of your blood is replaced with coolant. The old hunger is gone.', 'เลือดหยดสุดท้ายถูกแทนที่ด้วยน้ำยาหล่อเย็น ความหิวกระหายเดิมหายไป'));
}
export function deposit(n = Infinity) { const S = G.S; n = Math.max(0, Math.min(Math.floor(n), S.jade)); S.jade -= n; S.bank += n; G.hooks.ui(); }
export function withdraw(n = Infinity) { const S = G.S; n = Math.max(0, Math.min(Math.floor(n), S.bank)); S.jade += n; S.bank -= n; G.hooks.ui(); }

// ---- corruption ----
export function corrupt(n) {
  const S = G.S;
  S.corruption = clamp(S.corruption + n, 0, 100);
  if (n > 0 && S.path !== 'demonic') addFloat(HX, GY - 56, cat('+', String(Math.round(n)), ' ', UI.corruption), '#b4004e');
}
export const heartShattering = S => S.path !== 'demonic' && S.corruption >= CORRUPTION.shatterAt;

// Called by the game after every roll
export function afterRoll(won) {
  const S = G.S;
  if (won) { S.failStreak = 0; S.wins = (S.wins || 0) + 1; return; }
  S.failStreak++;
  const extra = S.failStreak >= CORRUPTION.streakFrom ? (S.failStreak - CORRUPTION.streakFrom + 1) * CORRUPTION.perStreak : 0;
  corrupt(CORRUPTION.perFail + extra);
}

// ---- quests and achievements ----
export function checkQuest() {
  const S = G.S, q = currentQuest(S);
  if (!q || !q.done(S)) return;
  S.quest++;
  jade(q.reward);
  remember(cat(b('Quest complete: ', 'ภารกิจสำเร็จ: '), q.goal, ' (+', String(q.reward), ' ', UI.jade, ')'));
  if (S.quest >= (QUESTS[S.path] || []).length) flag('questDone');
}
export function checkAchievements() {
  const S = G.S, c = (S.c ||= {});
  if ((S.jade || 0) <= 0) c.wasBroke = 1;
  if ((S.jade || 0) + (S.bank || 0) >= 10000) c.wasRich = 1;
  if ((S.lvl || 1) >= 10 && S.age < 70) c.lvl10Early = 1;
  let changed = false;
  for (const [id, a] of Object.entries(ACHIEVEMENTS)) {
    if (G.ach[id] || !a.test(S)) continue;
    G.ach[id] = true; changed = true;
    G.hooks.toast(cat(UI.unlocked, ': ', a.name));
  }
  if (changed) saveAchievements();
}

// ---- time ----
export function checkDeath() {
  if (G.mode !== 'dead' && G.mode !== 'title' && G.S.age >= lifespan()) die(b('You reached the end of your years.', 'คุณใช้อายุขัยจนหมดสิ้น'));
}

// Called once for each year that passes
export function yearTick() {
  const S = G.S, age = Math.floor(S.age), stage = lifeStage(age);
  // growing up, and training focus
  // no growth from age: stats rise only from effort (growth.js); this is the year's energy and practice
  growthYear(S);
  // work: experience, a little growth, and the cost to the heart of shady jobs
  const J = S.job && JOBS[S.job];
  if (J) { S.jobXp = (S.jobXp || 0) + 1 + S.stats[J.stat] / 50; if (J.grow) gainXp(J.grow, 3); if (J.stat) gainXp(J.stat, 2); if (J.corrupt) S.corruption = clamp(S.corruption + J.corrupt, 0, 100); }
  // money
  S.jade = Math.max(0, S.jade + income(S) - upkeep(S));
  if (S.bank > 0) S.bank = Math.floor(S.bank * (1 + BANK_RATE) + 0.5);
  // the heart heals slowly, a cursed weapon darkens it
  if (S.path !== 'demonic') S.corruption = clamp(S.corruption - CORRUPTION.fadePerYear + (WEAPONS[S.weapon]?.corrupt || 0) + speciesCorrupt(S) * 0.3 + gearCorrupt(S), 0, 100);
  // spirit: settles toward 60 within your natural span; past it the years wear it away and low spirit risks the end
  if (S.spirit == null) S.spirit = 70;
  if (!pastNatural(S)) S.spirit = clamp(S.spirit + (S.spirit < 60 ? 1 : S.spirit > 80 ? -0.5 : 0) + (S.dream ? 0.3 : 0), 0, 100);
  else { spirit(-spiritWear(S, naturalSpan(S, speciesYears))); despairCheck(); }
  if (G.mode === 'dead') return;
  checkDream();
  // curses bite every year
  for (const id of S.curses || []) {
    const y = CURSES[id]?.yearly; if (!y) continue;
    if (y.health) S.health = clamp(S.health + y.health, 0, 100); if (y.jade) S.jade = Math.floor(S.jade * (1 - y.jade)); if (y.corrupt) S.corruption = clamp(S.corruption + y.corrupt, 0, 100);
    if (y.stats) { const k = pick(Object.keys(S.stats)); S.stats[k] = Math.max(0, S.stats[k] - y.stats); }
    if (y.spirit) S.spirit = clamp((S.spirit ?? 70) - y.spirit, 0, 100);
    if (y.forget && Math.random() < y.forget) { const arts = Object.keys(S.skills).filter(a => S.skills[a] > 1); if (arts.length) { const a = pick(arts); S.skills[a]--; say(cat(b('The curse eats at your memory. Your ', 'คำสาปกัดกินความทรงจำ วิชา'), SKILLS[a].name, b(' slips a level.', ' ของคุณถดถอยไปหนึ่งขั้น'))); } }
  }
  // your blood heals or hurts you where you are
  { const h = perkHeal(S, PLACE[S.place]?.region || 'plains'); if (h) S.health = clamp(S.health + h, 0, 100); }
  // healing arts mend you every year
  { let h = 0; for (const [a, lv] of Object.entries(S.skills)) h += (SKILLS[a]?.heal || 0) * lv; if (h) { S.health = clamp(S.health + h, 0, 100); S.healed = (S.healed || 0) + h; } }
  // old age wears the body down
  const wear = Math.max(0, 1 + (age - 50) / 15 - S.stats.body / 40) * decay() * HARD.wear;
  if (age >= 50 && wear > 0) S.health = clamp(S.health - wear, 0, 100);
  else if (S.health < 100 && stage !== 'elder') S.health = clamp(S.health + 2, 0, 100);
  if (S.auto || (S.habits || {}).shop === 'auto') { autoShop(S); autoInventory(S); }
  beltGuard(S);
  checkTitles(S); breakthrough(S); eclipseYear(S);
  for (const n of rivalYear(S)) if (Math.random() < 0.6) say(n);
  checkQuest();
  checkAchievements();
  if (S.health <= 0) die(b('Old age caught up with you.', 'ความชราตามทันคุณ'));
  checkDeath();
}

export function useInstant(k) {
  const S = G.S, I = ITEMS[k];
  if (!I?.instant || S.bag[k] <= 0 || G.mode === 'rolling' || G.mode === 'dead' || G.mode === 'title') return;
  S.bag[k]--;
  I.use();
  G.hooks.ui();
}

// Keep the ten longest lives; returns this life's place (1 = longest) or 0
function recordLife(S, cause) {
  const who = cat(title(), ' · ', speciesName(S));
  const rec = { name: S.name, age: Math.floor(S.age), who, cause, at: Date.now() };
  G.records = [...(G.records || []), rec].sort((a, c) => c.age - a.age).slice(0, 10);
  try { localStorage.setItem('jadecircuit.records', JSON.stringify(G.records)); } catch (e) {}
  sendLife(S, rec); // to the online scoreboard, when one is set up
  return G.records.indexOf(rec) + 1;
}
export function die(text) {
  sfx('death');
  if (G.mode === 'dead') return;
  const S = G.S;
  G.mode = 'dead'; G.event = null;
  S.dead = true;
  S.story.push(cat({ en: 'Age ', th: 'อายุ ' }, String(Math.floor(S.age)), ': ', text));
  checkAchievements();
  S.flags.rank = recordLife(S, text);
  saveNow();   // kept as ended: Continue then starts a new life, it never brings this one back
  if (S.age > G.best) { G.best = Math.floor(S.age); try { localStorage.setItem('jadecircuit.bestAge', G.best); } catch (e) {} }
  G.hooks.dead(text);
  G.hooks.ui();
}

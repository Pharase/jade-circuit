// The inventory: everything you carry besides the dice items.
//   potion: used from the inventory for an effect
//   gear: worn in a slot (head, body, legs or left hand; the right hand holds your weapon) and adds to rolls on a stat
//   potions can sit in the five belt slots: quick to use, and a belt potion is drunk on its own in an emergency
//   treasure: worth jade; sell it from the inventory
// You can carry INV_MAX things. Finds come from events, NPC rewards and shops.
// To add an item: add an entry here with kind, value and tier (1 common to 5 heavenly).
import { useInv } from './achievements2.js';
import { sfx } from './audio.js';
import { G, say, tally } from './state.js';
import { add, health, cure, moreYears, corrupt, jade, liftCurse, spirit, train, STAT_NAMES } from './status.js';
import { SKILLS } from './skills.js';
import { naturalSpan } from './dreams.js';
import { speciesYears } from './species.js';
import { PLACE } from './world.js';
import { pick } from './util.js';
import { gainXp } from './growth.js';
import { ITEMS } from './items.js';
import { b, cat } from './i18n.js';

export const INV_MAX = 24;
export const SLOTS = { head: b('Head', 'ศีรษะ'), body: b('Body', 'ลำตัว'), legs: b('Legs', 'ขา'), left: b('Left hand', 'มือซ้าย') };
export const RIGHT = b('Right hand', 'มือขวา');
export const BELT = 5;
const P = (en, th, den, dth, value, tier, use) => ({ kind: 'potion', name: b(en, th), desc: b(den, dth), value, tier, use });
const OLD = { armor: 'body', charm: 'left' };
const E = (en, th, slot, bonus, value, tier, opt = {}) => ({ kind: 'gear', slot: OLD[slot] || slot, name: b(en, th), bonus, value, tier, ...opt });
const T = (en, th, value, tier) => ({ kind: 'treasure', name: b(en, th), value, tier });

export const INV = {
  // potions
  ginseng: P('Mountain ginseng', 'โสมภูเขา', '+15 health, +1 Body', '+15 สุขภาพ +1 กาย', 12, 1, () => { health(15); add('body', 1); }),
  calmTea: P('Calm-heart tea', 'ชาสงบใจ', 'Lightens the heart: −12 corruption', 'ใจเบาลง: −12 ความมืด', 14, 1, () => corrupt(-12)),
  sagePill: P('Sage pill', 'ยาปราชญ์', '+3 Analysis', '+3 การวิเคราะห์', 25, 2, () => add('mind', 3)),
  spiritPill: P('Spirit gathering pill', 'ยารวมปราณ', '+3 Qi', '+3 ปราณ', 25, 2, () => add('qi', 3)),
  tigerBone: P('Tiger bone wine', 'เหล้ากระดูกเสือ', '+3 Body', '+3 กาย', 25, 2, () => add('body', 3)),
  roseDew: P('Rose dew', 'น้ำค้างกุหลาบ', '+3 Charm', '+3 เสน่ห์', 25, 2, () => add('charm', 3)),
  nanoShot: P('Nano repair shot', 'เข็มซ่อมแซมนาโน', 'Full health', 'สุขภาพเต็ม', 40, 3, () => health(100)),
  peach: P('Peach of long life', 'ลูกท้ออายุวัฒนะ', '+8 years of life', 'อายุขัย +8 ปี', 90, 5, () => moreYears(8, b('The peach tastes of spring. You feel years return.', 'ลูกท้อมีรสแห่งฤดูใบไม้ผลิ คุณรู้สึกถึงอายุที่กลับคืนมา'))),
  exorcism: P('Exorcism scroll', 'คัมภีร์ขับไล่', 'Breaks your newest curse', 'ถอนคำสาปล่าสุดของคุณ', 70, 3, () => { const c = G.S.curses || []; if (c.length) liftCurse(c[c.length - 1]); else say(b('The scroll finds no curse to burn.', 'คัมภีร์ไม่พบคำสาปให้เผาผลาญ')); }),
  longPill: P('Long-life pill', 'ยาอายุยืน', '+5 years of life', 'อายุขัย +5 ปี', 150, 4, () => moreYears(5)),
  marrowPill: P('Marrow-washing pill', 'ยาล้างไขกระดูก', '+2 Body, +2 Qi', '+2 กาย +2 ปราณ', 70, 3, () => { add('body', 2); add('qi', 2); }),
  joyPill: P('Joy pill', 'ยาแห่งความสุข', '+15 spirit', '+15 จิตใจ', 30, 2, () => spirit(15 * joyFades())),
  heartLantern: P('Heart lantern', 'โคมหัวใจ', '+35 spirit', '+35 จิตใจ', 80, 4, () => spirit(35 * joyFades())),
  // more pills
  jadeDew: P('Jade dew pill', 'ยาน้ำค้างหยก', '+30 health', '+30 สุขภาพ', 18, 1, () => health(30)),
  windPill: P('Wind-step pill', 'ยาก้าวลม', '+3 Agility', '+3 ความว่องไว', 25, 2, () => add('agi', 3)),
  inkPill: P("Scholar's ink pill", 'ยาหมึกบัณฑิต', '+3 Knowledge', '+3 ความรอบรู้', 25, 2, () => add('lore', 3)),
  dreamIncense: P('Dream incense', 'ธูปฝันดี', '+20 spirit', '+20 จิตใจ', 30, 2, () => spirit(20 * joyFades())),
  vigorPill: P('Vigor pill', 'ยาเพิ่มพลัง', '+1 energy this year', 'พลังงาน +1 ในปีนี้', 35, 2, () => { G.S.energy = (G.S.energy || 0) + 1; }),
  purityPill: P('Pure-heart pill', 'ยาใจบริสุทธิ์', '−25 corruption, +10 spirit', '−25 ความมืด +10 จิตใจ', 55, 3, () => { corrupt(-25); spirit(10); }),
  insightPill: P('Enlightenment pill', 'ยาตรัสรู้', 'Much experience for your focus', 'ประสบการณ์มากสำหรับด้านที่ฝึก', 60, 3, () => gainXp(G.S.focus || 'body', 40)),
  neuralStim: P('Neural stim', 'เข็มกระตุ้นประสาท', '+3 Analysis, +1 energy', '+3 การวิเคราะห์ พลังงาน +1', 70, 3, () => { add('mind', 3); G.S.energy = (G.S.energy || 0) + 1; }),
  bloodLotus: P('Blood lotus pill', 'ยาบัวโลหิต', '+4 Body, +4 Qi, the heart darkens', '+4 กาย +4 ปราณ หัวใจมืดลง', 120, 4, () => { add('body', 4); add('qi', 4); corrupt(5); }),
  foundationPill: P('Foundation pill', 'ยาสร้างรากฐาน', 'Experience for every stat', 'ประสบการณ์ให้ทุกด้าน', 140, 4, () => { for (const k of ['body', 'agi', 'lore', 'mind', 'qi', 'charm']) gainXp(k, 25); }),
  phoenixAsh: P('Phoenix-ash pill', 'ยาเถ้าหงส์', 'Full health, cures every sickness', 'สุขภาพเต็ม รักษาทุกโรค', 160, 4, () => { health(100); for (let i = 0; i < 9; i++) cure(); }),
  nineTurn: P('Nine-turn golden pill', 'ยาทองเก้ารอบ', '+15 years of life', 'อายุขัย +15 ปี', 400, 5, () => moreYears(15, b('Nine turns of the furnace burn in your blood.', 'ไฟเตาเก้ารอบเผาผลาญในสายเลือดของคุณ'))),
  // healing
  herbPoultice: P('Herb poultice', 'ยาพอกสมุนไพร', '+12 health', '+12 สุขภาพ', 8, 1, () => health(12)),
  redPotion: P('Red healing potion', 'โอสถแดงสมานแผล', '+25 health', '+25 สุขภาพ', 15, 1, () => health(25)),
  springWater: P('Spring-of-life water', 'น้ำพุชีวิต', '+40 health, +5 spirit', '+40 สุขภาพ +5 จิตใจ', 30, 2, () => { health(40); spirit(5); }),
  boneMend: P('Bone-mending pill', 'ยาต่อกระดูก', '+50 health, +1 Body', '+50 สุขภาพ +1 กาย', 45, 2, () => { health(50); add('body', 1); }),
  medGel: P('Med-gel injector', 'เข็มเจลรักษา', '+45 health, cures sickness', '+45 สุขภาพ รักษาโรค', 50, 3, () => { health(45); cure(); }),
  greaterPotion: P('Greater healing potion', 'โอสถสมานแผลขั้นสูง', '+70 health, cures sickness', '+70 สุขภาพ รักษาโรค', 75, 3, () => { health(70); cure(); }),
  lotusElixir: P('Hundred-lotus elixir', 'น้ำอมฤตร้อยบัว', 'Full health, cures, +10 spirit, +2 years', 'สุขภาพเต็ม รักษาโรค +10 จิตใจ อายุ +2 ปี', 220, 4, () => { health(100); cure(); spirit(10); moreYears(2, b('The elixir renews your body.', 'น้ำอมฤตฟื้นฟูร่างกายของคุณ')); }),
  starMarrow: P('Star-marrow pill', 'ยาไขดารา', '+2 points to spend', 'แต้มให้แจก +2', 500, 5, () => { G.S.points = (G.S.points || 0) + 2; }),
  // gear
  silkRobe: E('Silk robe', 'ชุดผ้าไหม', 'armor', { charm: 1 }, 20, 1),
  leather: E('Leather jerkin', 'เสื้อหนัง', 'armor', { body: 1 }, 20, 1),
  ironMail: E('Iron scale mail', 'เกราะเกล็ดเหล็ก', 'armor', { body: 2 }, 55, 2),
  taoistRobe: E('Taoist robe', 'ชุดนักพรต', 'armor', { qi: 2 }, 55, 2),
  nanoWeave: E('Nano-weave coat', 'เสื้อคลุมนาโน', 'armor', { body: 2, mind: 1 }, 110, 3),
  dragonScale: E('Dragon scale armor', 'เกราะเกล็ดมังกร', 'armor', { body: 4 }, 220, 4),
  cloudRobe: E('Robe of clouds', 'อาภรณ์เมฆา', 'armor', { qi: 3, charm: 2 }, 300, 5),
  jadePendant: E('Jade pendant', 'จี้หยก', 'charm', { qi: 1 }, 20, 1),
  memoryLocket: E('Memory locket', 'ล็อกเก็ตความทรงจำ', 'charm', { charm: 1 }, 120, 4, { anchor: true }),
  wardCharm: E('Peach-wood ward', 'เครื่องรางไม้ท้อกันคุณ', 'charm', { qi: 1 }, 65, 3, { ward: true }),
  luckyCoin: E('Lucky copper coin', 'เหรียญทองแดงนำโชค', 'charm', { charm: 1 }, 18, 1),
  foxCharm: E('Fox-tail charm', 'เครื่องรางหางจิ้งจอก', 'charm', { charm: 2 }, 60, 2),
  neuralCrown: E('Neural crown', 'มงกุฎประสาท', 'head', { mind: 2 }, 70, 3),
  ghostLantern: E('Ghost lantern', 'โคมผี', 'charm', { qi: 2, mind: 1 }, 90, 3),
  demonMask: E('Demon mask', 'หน้ากากมาร', 'head', { body: 3 }, 120, 4, { corrupt: 2 }),
  starSeal: E('Seal of the stars', 'ตราดารา', 'charm', { mind: 2, qi: 2 }, 260, 5),
  // head
  bambooHat: E('Bamboo hat', 'หมวกงอบไม้ไผ่', 'head', { body: 1 }, 15, 1),
  jadeHairpin: E('Jade hairpin', 'ปิ่นหยก', 'head', { charm: 1, qi: 1 }, 45, 2),
  ironHelm: E('Iron helm', 'หมวกเหล็ก', 'head', { body: 2 }, 50, 2),
  cyberVisor: E('Cyber visor', 'แว่นไซเบอร์', 'head', { mind: 2, body: 1 }, 110, 3),
  phoenixCrown: E('Phoenix crown', 'มงกุฎหงส์ไฟ', 'head', { qi: 3, charm: 1 }, 280, 5),
  // legs
  strawSandals: E('Straw sandals', 'รองเท้าฟาง', 'legs', { body: 1 }, 12, 1),
  clothLeggings: E('Wrapped leggings', 'สนับแข้งผ้าพัน', 'legs', { qi: 1 }, 18, 1),
  ironGreaves: E('Iron greaves', 'สนับแข้งเหล็ก', 'legs', { body: 2 }, 50, 2),
  servoLegs: E('Servo leg braces', 'โครงขากลเสริมแรง', 'legs', { body: 2, mind: 1 }, 115, 3),
  windBoots: E('Wind-walker boots', 'รองเท้าเหินลม', 'legs', { qi: 2, charm: 1 }, 200, 4),
  // left hand
  rattanShield: E('Rattan shield', 'โล่หวาย', 'left', { body: 1 }, 18, 1),
  ironFan: E('Iron fan', 'พัดเหล็ก', 'left', { charm: 2 }, 55, 2),
  bronzeMirror: E('Bronze demon mirror', 'กระจกทองแดงส่องมาร', 'left', { qi: 2, mind: 1 }, 120, 3),
  // impossible: almost never found
  heavenCrown: E('Crown Above the Heavens', 'มงกุฎเหนือฟ้า', 'head', { qi: 5, mind: 5, charm: 3 }, 900, 6),
  eternalRobe: E('Robe of Ten Thousand Years', 'อาภรณ์หมื่นปี', 'body', { body: 4, qi: 4, mind: 3, charm: 3 }, 900, 6),
  timeBoots: E('Boots That Outrun Time', 'รองเท้าวิ่งแซงกาลเวลา', 'legs', { qi: 5, body: 4 }, 900, 6),
  allMirror: E('Mirror of Every Path', 'กระจกส่องทุกมรรคา', 'left', { mind: 5, qi: 5 }, 900, 6),
  // treasures
  pearl: T('Sea pearl', 'ไข่มุกทะเล', 15, 1),
  oldCoin: T('Ancient coin', 'เหรียญโบราณ', 12, 1),
  spiritStone: T('Spirit stone', 'หินวิญญาณ', 30, 2),
  dataShard: T('Data shard', 'ชิ้นส่วนข้อมูล', 30, 2),
  goldIngot: T('Gold ingot', 'ทองแท่ง', 50, 3),
  dragonPearl: T('Dragon pearl', 'ไข่มุกมังกร', 120, 4),
  starIron: T('Star iron', 'เหล็กดารา', 160, 5),
};
// Joy from pills and lanterns fades over the centuries past your natural span: little feels new after a thousand years
const joyFades = () => { const S = G.S, past = Math.max(0, S.age - naturalSpan(S, speciesYears)); return Math.max(0.25, 1 - past / 1500); };
// Arts manuals: reading one is a lesson in that art (your comprehension decides how far it takes you)
// martial arts scriptures: the newer arts, read the same way as a manual
const SCRIPTURE = { spearWheel: 2, arrowRain: 2, willowShadow: 2, fanWind: 3, goldenBell: 3, thunderPalm: 3, mirrorMind: 3, circuitSutra: 3, bloodBoil: 4, heavenGate: 5, endlessTower: 6 };
const MANUAL = { ironBody: 2, cloudStep: 2, flowingPalm: 3, nineDragons: 4, swordHeart: 3, turtleBreath: 2, arcaneSight: 3, necromancy: 3, silverTongue: 2, hackDeck: 3, nanoReflex: 4, xianArt: 5, heartDevour: 4 };
for (const [art, tier] of Object.entries(MANUAL)) INV['book_' + art] = { kind: 'potion', art, name: cat(b('Manual: ', 'คัมภีร์: '), SKILLS[art].name), desc: cat(b('A lesson in ', 'บทเรียนวิชา'), SKILLS[art].name), value: 35 * tier, tier: Math.min(4, tier + 1), market: true, use: () => train(art) };
for (const [art, tier] of Object.entries(SCRIPTURE)) INV['scr_' + art] = { kind: 'potion', art, name: cat(b('Scripture: ', 'คัมภีร์ยุทธ์: '), SKILLS[art].name), desc: cat(b('A lesson in ', 'บทเรียนวิชา'), SKILLS[art].name), value: 35 * tier, tier: Math.min(4, tier + 1), market: true, use: () => train(art) };

// What each region tends to give
const TIER = { plains: 1, sects: 2, forest: 2, neon: 2, coast: 2, peaks: 3, west: 3, haunt: 3, dark: 4, heaven: 5 };
export const placeTier = (S = G.S) => TIER[PLACE[S.place]?.region] || 1;
export const invCount = (S = G.S) => Object.values(S.inv || {}).reduce((a, n) => a + n, 0);

export function gain(id, n = 1, quiet = false) {
  const S = G.S, I = INV[id];
  if (!I) return false;
  S.inv ||= {};
  if (invCount(S) + n > INV_MAX) { say(cat(b('Your pack is full. You leave the ', 'กระเป๋าเต็ม คุณจำต้องทิ้ง'), I.name, b(' behind.', ' ไว้'))); return false; }
  S.inv[id] = (S.inv[id] || 0) + n;
  if (!quiet) say(cat(b('You get: ', 'คุณได้รับ: '), I.name, n > 1 ? ' ×' + n : ''));
  if (I.kind === 'gear' && (!S.gear[I.slot] || worth(id) > worth(S.gear[I.slot]))) wear(id);
  return true;
}
const worth = id => Object.values(INV[id]?.bonus || {}).reduce((a, v) => a + v, 0) - (INV[id]?.corrupt || 0);

// A random find that fits where you are
export function findLoot(S = G.S, tierBoost = 0) {
  const t = Math.min(5, placeTier(S) + tierBoost);
  // the higher the rarity, the rarer the find: each step up is about four times less likely.
  // Myth and impossible things are never found lying around: only the hardest bosses and deeds give them.
  const pool = Object.keys(INV).filter(k => !INV[k].market && INV[k].tier <= Math.min(t, 4) && INV[k].tier >= t - 2);
  const weighted = pool.flatMap(k => Array(Math.max(1, Math.round((INV[k].kind === 'gear' ? 8 : 24) / Math.pow(4, INV[k].tier - 1) * 4))).fill(k));
  return gain(pick(weighted));
}

export function use(id) {
  sfx('item');
  const S = G.S, I = INV[id];
  if (!I || I.kind !== 'potion' || !(S.inv[id] > 0) || G.mode === 'rolling' || G.mode === 'dead' || G.mode === 'title') return;
  S.inv[id]--; I.use(); tally('used'); if (/health/i.test(I.desc?.en || '')) tally('healItems');
  say(cat(b('You use: ', 'คุณใช้: '), I.name));
  G.hooks.ui();
}
export function wear(id) {
  const S = G.S, I = INV[id];
  if (!I || I.kind !== 'gear' || !(S.inv[id] > 0)) return;
  S.gear[I.slot] = id;
  say(cat(b('You wear the ', 'คุณสวม'), I.name, '.'));
}
export function unwear(slot) { G.S.gear[slot] = null; }
// Old saves had two slots (armor and charm); move what they wore to the new ones, and add the belt
export function fixGear(S) {
  const g = S.gear || {};
  S.gear = { head: g.head || null, body: g.body || g.armor || null, legs: g.legs || null, left: g.left || null };
  if (g.charm && INV[g.charm]) S.gear[INV[g.charm].slot] ||= g.charm;
  S.belt = Array.from({ length: BELT }, (_, i) => S.belt?.[i] || null);
  return S;
}
// The gear slot that holds something special (the memory locket's anchor, a ward)
export const wornWith = (S, prop) => Object.keys(S.gear || {}).find(k => INV[S.gear[k]]?.[prop]);
// The belt (medicine pouch): five slots for potions and dice items. You can only use what is on it.
// A slot keeps its item while you carry any.
export const beltCount = (S, id) => (INV[id] ? S.inv?.[id] || 0 : ITEMS[id] ? S.bag?.[id] || 0 : 0);
export const beltable = id => INV[id]?.kind === 'potion' || !!ITEMS[id];
export function beltPut(id) {
  const S = fixGear(G.S);
  if (!beltable(id) || S.belt.includes(id)) return false;
  const i = S.belt.findIndex(x => !x || !(beltCount(S, x) > 0)); if (i < 0) return false;
  S.belt[i] = id; return true;
}
export function beltOff(i) { const S = fixGear(G.S); if (S.sel === S.belt[i]) S.sel = null; S.belt[i] = null; }
export const onBelt = (S, id) => (S.belt || []).includes(id);
// A belt potion is drunk on its own when things turn bad, even when you choose by hand
const HEAL = ['nanoShot', 'ginseng'], JOY = ['heartLantern', 'joyPill'];
export function beltGuard(S = G.S) {
  if (!S.belt) return;
  const has = id => onBelt(S, id) && beltCount(S, id) > 0;
  if (S.health < 25) { const id = HEAL.find(has); if (id) use(id); }
  if ((S.spirit ?? 70) < 45 && pastSpan(S)) { const id = JOY.find(has); if (id) use(id); }
  if (S.corruption > 70 && S.path !== 'demonic' && has('calmTea')) use('calmTea');
}
const pastSpan = S => S.age > naturalSpan(S, speciesYears);
export const sellPrice = id => Math.max(1, Math.round(INV[id].value * (INV[id].kind === 'treasure' ? 1 : 0.6)));
export function sell(id) {
  const S = G.S, I = INV[id];
  if (!I || !(S.inv[id] > 0) || G.mode === 'rolling' || G.mode === 'dead' || G.mode === 'title') return;
  S.inv[id]--;
  if (I.kind === 'gear' && S.gear[I.slot] === id && !S.inv[id]) S.gear[I.slot] = null;
  jade(sellPrice(id));
  G.hooks.ui();
}
// A short line on what an item does
export const itemInfo = id => { const I = INV[id]; return I.kind === 'gear' ? cat(SLOTS[I.slot], ...Object.entries(I.bonus).map(([s, v]) => cat(' +' + v + ' ', STAT_NAMES[s])), I.corrupt ? b(' · darkens the heart', ' · ใจมืดลง') : '') : I.kind === 'potion' ? I.desc : b('Treasure to sell', 'ของมีค่าไว้ขาย'); };
export const gearBonus = (S, stat) => Object.values(S.gear || {}).reduce((a, id) => a + (INV[id]?.bonus?.[stat] || 0), 0);
export const gearCorrupt = S => Object.values(S.gear || {}).reduce((a, id) => a + (INV[id]?.corrupt || 0), 0);
// On Auto: sell treasures when the pack is nearly full, drink potions that help now
export function autoInventory(S = G.S) {
  for (const id of Object.keys(S.inv || {})) {
    const I = INV[id];
    if (!(S.inv[id] > 0)) continue;
    if (I.kind === 'treasure' && invCount(S) > INV_MAX - 6) while (S.inv[id] > 0) { const n = S.inv[id]; sell(id); if (S.inv[id] >= n) break; }   // sell can refuse (mid-roll): never spin
    if (id === 'ginseng' && S.health < 60) use(id);
    if (id === 'nanoShot' && S.health < 35) use(id);
    if (id === 'calmTea' && S.corruption > 50 && S.path !== 'demonic') use(id);
    if (id === 'joyPill' && (S.spirit ?? 70) < 55) use(id);
    if (INV[id].art && (S.skills[INV[id].art] || 0) < 5) use(id);
    if (id === 'heartLantern' && (S.spirit ?? 70) < 40) use(id);
    if (id === 'memoryLocket' && !wornWith(S, 'anchor')) wear(id);
    if (['sagePill', 'spiritPill', 'tigerBone', 'roseDew', 'peach'].includes(id)) use(id);
  }
  // keep the belt stocked with what helps in a bad moment
  for (const id of [...HEAL, ...JOY, 'calmTea', 'exorcism']) if (S.inv[id] > 0) beltPut(id);
  for (const id of ['lotus', 'chip', 'eye', 'tali', 'mirror', 'pill']) if (S.bag?.[id] > 0) beltPut(id);
}
useInv(INV);

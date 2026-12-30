// Your own actions: things you choose to do, when you choose, from the Play tab.
//   Explore here · Hunt a monster · Journey to a new place · Train hard · Challenge someone
// Each costs one energy; energy refills every year (more at higher levels), so the story still
// comes between your own choices. A tap while a decision is open waits in the queue.
// On auto (habit "Your own actions"), your personality picks the action now and then.
// To add an action: add it to ACTIONS with a name, when it can be done, and the event it opens.
import { G, say, remember, tally } from './state.js';
import { health, jade, spirit, loot, add } from './status.js';
import { gainXp, level, realmOf, energyMax, STATS } from './growth.js';
import { PLACE, PLACES, REGIONS, travelCost } from './world.js';
import { BY_LAND, MONSTERS } from './monsters.js';
import { reachable, travel } from './npcs.js';
import { pairUp, openEvent } from './map.js';
import { persona } from './habits.js';
import { b, cat } from './i18n.js';
import { enterTower, towerDone, inTower } from './tower.js';
import { SKILLS } from './skills.js';
export const healPower = S => Object.entries(S.skills || {}).reduce((t, [a, lv]) => t + (SKILLS[a]?.heal || 0) * lv, 0);

const land = S => PLACE[S.place]?.region || 'plains';
// how strong the beasts of each land are: the first of a land's 11 is at the base level, the last 10 higher
const BASE = { plains: 1, forest: 5, coast: 8, sects: 10, west: 15, neon: 18, peaks: 22, haunt: 28, dark: 40, heaven: 60 };
export const monLevel = id => { const m = MONSTERS[id]; if (!m) return 1; return (BASE[m.land] || 1) + BY_LAND[m.land].indexOf(id); };
// a fight against something of level L: the number to beat on the dice
const fightDC = L => Math.round(4 + L * 0.5);
const lvTag = L => cat(b(' · Lv ', ' · เลเวล '), String(L));
const STAT_N = { body: b('Body', 'กาย'), agi: b('Agility', 'ความว่องไว'), lore: b('Knowledge', 'ความรอบรู้'), mind: b('Analysis', 'การวิเคราะห์'), qi: b('Qi', 'ปราณ'), charm: b('Charm', 'เสน่ห์') };
const withLvl = (lvl, e) => ({ ...e, lvl });
const ev = (id, sprite, title, text, choices) => ({ id: 'act_' + id, age: [0, 99999], sprite, scene: G.S.place, title, text, choices });

// ---- the five actions (and the tower, climbed from World › Tower) ----
export const ACTIONS = {
  tower: { name: b('Climb the tower', 'ปีนหอคอย'), info: b("One floor of the Tower of World's End", 'หนึ่งชั้นของหอคอยสิ้นโลกา'), icon: '▲', row: false, ok: S => S.age >= 16 && !towerDone(S), open: S => enterTower(S) },
  explore: { name: b('Explore', 'สำรวจ'), info: b('Look for something here', 'ค้นหาบางอย่างที่นี่'), icon: '◎', ok: S => S.age >= 6, open: S => {
    const L = land(S), mon = BY_LAND[L][Math.floor(Math.random() * 4)];
    const list = [
      { label: b('Look for trouble', 'หาเรื่องตื่นเต้น'), info: b('A story of this land, or a beast', 'เรื่องราวของดินแดนนี้ หรือสัตว์ร้าย'), keep: false, ai: 1.1, T: 0,
        win: () => { G.after = () => { const st = pickStory(G.S); if (st) openEvent(st); else openEvent(huntEvent(G.S, mon)); }; } },
      { label: b('Search for herbs and treasure', 'ค้นหาสมุนไพรและสมบัติ'), check: { stat: 'lore', dc: 'medium' }, ai: 1, risk: 0.5,
        win: () => { loot(); jade(5 + level(G.S)); gainXp('lore', 4); }, lose: () => { health(-5, b('You slip on a slope and come back empty-handed.', 'คุณลื่นไถลลงเนินและกลับมามือเปล่า')); } },
      { label: b('Seek out a master', 'ตามหาปรมาจารย์'), check: { stat: 'charm', dc: 'hard' }, ai: 0.9, risk: 0.4,
        win: () => { const k = STATS[Math.floor(Math.random() * STATS.length)]; gainXp(k, 14 + level(G.S)); remember(cat(b('A wandering master shows you a secret of ', 'ปรมาจารย์พเนจรแสดงเคล็ดลับด้าน'), STAT_N[k], '.')); },
        lose: () => say(b('The master you hear of has moved on.', 'ปรมาจารย์ที่ได้ยินมาเดินทางจากไปแล้ว')) },
      { label: b('Listen for rumours', 'ฟังข่าวลือ'), check: { stat: 'mind', dc: 'easy' }, ai: 0.7,
        win: () => { const o = PLACES[Math.floor(Math.random() * PLACES.length)]; gainXp('mind', 4); jade(3); say(cat(b('People say treasure waits at ', 'ผู้คนลือกันว่ามีสมบัติรออยู่ที่'), o.name, ' (', REGIONS[o.region], ').')); },
        lose: () => say(b('Nobody tells you anything useful.', 'ไม่มีใครบอกอะไรที่เป็นประโยชน์')) },
    ];
    return ev('explore', 'orb', b('Exploring', 'ออกสำรวจ'), cat(b('You set out to explore ', 'คุณออกสำรวจ'), PLACE[S.place].name, b('. What do you look for?', ' จะมองหาอะไรดี')), () => pairUp(G.event, list.slice(0, -1), list[list.length - 1]));
  } },
  heal: { name: b('Heal', 'รักษา'), info: b('Tend the sick and hurt of this place', 'รักษาคนเจ็บไข้ที่นี่'), icon: '✚', hideOff: true,
    ok: S => S.age >= 14 && (healPower(S) > 0 || (PLACE[S.place]?.tags || []).includes('healer') || PLACE[S.place]?.npc?.role === 'healer'), open: S => {
    const p = healPower(S), gain = 6 + level(S);
    return ev('heal', 'healer', b('The sick come to you', 'ผู้ป่วยมาหาคุณ'), cat(b('A line of sick and wounded people waits at ', 'ผู้ป่วยและผู้บาดเจ็บต่อแถวรออยู่ที่ '), PLACE[S.place].name, b('. How will you treat them?', ' คุณจะรักษาพวกเขาอย่างไร')), [
      { label: b('Treat the poor for nothing', 'รักษาคนยากไร้โดยไม่คิดเงิน'), check: { stat: 'lore', dc: p >= 10 ? 'easy' : 'medium' }, ai: 1.2, virtue: 4,
        win: () => { gainXp('lore', gain); gainXp('charm', gain / 2); spirit(6); G.S.cured = (G.S.cured || 0) + 3 + Math.floor(p / 4); say(b('Family after family thanks you. Word of your kindness spreads.', 'ครอบครัวแล้วครอบครัวเล่าขอบคุณคุณ ข่าวความเมตตาของคุณแพร่ไป')); },
        lose: () => { gainXp('lore', gain / 2); spirit(-2); say(b('One patient is beyond your skill. You do what you can.', 'ผู้ป่วยรายหนึ่งเกินความสามารถของคุณ คุณทำได้เพียงเท่าที่ทำได้')); } },
      { label: b('Charge a fair fee', 'คิดค่ารักษาตามสมควร'), check: { stat: 'charm', dc: 'easy' }, ai: 1, virtue: 1,
        win: () => { gainXp('lore', gain / 2); jade(8 + level(G.S) * 2 + p); G.S.cured = (G.S.cured || 0) + 2; },
        lose: () => { jade(3); say(b('Few can pay today.', 'วันนี้มีคนจ่ายไหวไม่กี่คน')); } },
    ]);
  } },
  hunt: { name: b('Hunt', 'ล่า'), info: b('Go after a monster of this land', 'ออกล่าสัตว์ประหลาดของดินแดนนี้'), icon: '⚔', ok: S => S.age >= 12, open: S => {
    const L = land(S), list = BY_LAND[L], my = level(S);
    // the beasts near your level are easiest to find
    const near = list.filter(id => monLevel(id) <= my + 6);
    return huntEvent(S, (near.length ? near : list.slice(0, 2))[Math.floor(Math.random() * (near.length || 2))]);
  } },
  journey: { name: b('Journey', 'เดินทาง'), info: b('Travel the road to a new place', 'เดินทางไปยังที่ใหม่'), icon: '➶', ok: S => S.age >= 12 && reachable(S).length > 0, open: S => {
    const all = reachable(S).filter(p => S.jade >= Math.ceil(travelCost(S.place, p.id).jade / 2)), fresh = all.filter(p => !S.visited[p.id]);
    const pool = fresh.length ? fresh : all, to = (pool.length ? pool : reachable(S))[Math.floor(Math.random() * (pool.length || reachable(S).length))];
    const cost = Math.ceil(travelCost(S.place, to.id).jade / 2), go = () => { G.S.jade += Math.max(0, travelCost(G.S.place, to.id).jade - cost); travel(to.id); };
    return ev('journey', 'merchant', cat(b('The road to ', 'เส้นทางสู่'), to.name), cat(b('You take the long road to ', 'คุณเลือกเดินทางไกลไปยัง'), to.name, ' · ', REGIONS[to.region], b('. On foot it costs half the fare, but anything can happen on the way. A stranger offers a shortcut over the hills.', ' การเดินเท้าเสียค่าเดินทางครึ่งเดียว แต่อะไรก็เกิดขึ้นได้ระหว่างทาง คนแปลกหน้าเสนอทางลัดข้ามเนินเขา')), [
      { label: b('Take the shortcut', 'ไปทางลัด'), check: { stat: 'agi', dc: 'hard' }, ai: 1, risk: 0.8,
        win: () => { go(); gainXp('agi', 8); spirit(3); say(b('The shortcut is steep but quick, and the view is worth it.', 'ทางลัดสูงชันแต่รวดเร็ว และวิวก็คุ้มค่า')); },
        lose: () => { go(); health(-10, b('Bandits wait on the shortcut. You get through, bruised.', 'มีโจรดักอยู่บนทางลัด คุณผ่านมาได้แม้จะฟกช้ำ')); gainXp('body', 4); } },
      { label: b('Keep to the main road', 'ใช้ถนนสายหลัก'), check: { stat: 'charm', dc: 'easy' }, ai: 1, risk: 0.2,
        win: () => { go(); gainXp('charm', 5); jade(4); say(b('You walk with a caravan and earn a little helping them.', 'คุณเดินไปกับกองคาราวานและได้เงินเล็กน้อยจากการช่วยงาน')); },
        lose: () => { go(); gainXp('body', 3); say(b('A long, dusty walk, but you arrive.', 'การเดินทางยาวไกลและเต็มไปด้วยฝุ่น แต่คุณก็มาถึง')); } },
    ]);
  } },
  train: { name: b('Train', 'ฝึกหนัก'), info: b('Push one stat for a season', 'ฝึกค่าสถานะหนึ่งอย่างเต็มที่'), icon: '✊', ok: S => S.age >= 6, open: S => {
    const gain = 10 + level(S);
    const list = STATS.map(k => ({ label: cat(b('Train ', 'ฝึก'), STAT_N[k]), info: b('Costs health and spirit', 'แลกด้วยสุขภาพและจิตใจ'), check: { stat: k, dc: 'medium' }, ai: (k === S.focus ? 1.3 : 1) - S.stats[k] / 300, risk: 0.3,
      win: () => { health(-4); spirit(-2); gainXp(k, gain * 1.5); }, lose: () => { health(-7); spirit(-3); gainXp(k, gain * 0.7); } }));
    return ev('train', 'master', b('Hard training', 'การฝึกอย่างหนัก'), b('You set aside a season for nothing but training. What will you push?', 'คุณแบ่งเวลาหนึ่งฤดูไว้เพื่อฝึกฝนอย่างเดียว จะฝึกด้านไหน'), () => pairUp(G.event, list.slice(0, -1), list[list.length - 1]));
  } },
  challenge: { name: b('Duel', 'ท้าดวล'), info: b('Duel a rival or the master here', 'ท้าดวลคู่แข่งหรือปรมาจารย์ที่นี่'), icon: '⚑', ok: S => S.age >= 14, open: S => {
    const p = PLACE[S.place], r = (S.rivals || []).find(x => x.alive), my = level(S);
    const rl = r ? Math.max(1, Math.round(r.power / 12)) : 0, ml = Math.round((BASE[p.region] || 1) * 1.2 + 4);
    return ev('challenge', p.npc.sprite, b('A challenge', 'คำท้า'), cat(b('You are level ', 'คุณอยู่เลเวล '), String(my), ' (', realmOf(my), b('). Who will you test yourself against?', ') จะทดสอบฝีมือกับใคร')), [
      r ? { foeLvl: rl, label: cat(b('Duel your rival ', 'ดวลกับคู่แข่ง '), r.name, lvTag(rl)), check: { stat: 'body', dc: fightDC(rl) }, fight: true, ai: rl <= my + 3 ? 1.2 : 0.6, risk: 1.2,
        win: () => { gainXp('body', 12 + rl * 2); gainXp('agi', 6 + rl); r.power *= 0.97; remember(cat(b('You beat your rival ', 'คุณเอาชนะคู่แข่ง '), r.name, b(' in a duel.', ' ในการดวล'))); },
        lose: () => { health(-14, cat(r.name, b(' beats you, and laughs.', ' เอาชนะคุณและหัวเราะเยาะ'))); gainXp('body', 5); } }
        : { label: b('Look for a sparring partner', 'หาคู่ซ้อม'), check: { stat: 'body', dc: 'medium' }, fight: true, ai: 1, win: () => gainXp('body', 10), lose: () => { health(-6); gainXp('body', 4); } },
      { foeLvl: ml, label: cat(b('Challenge ', 'ท้าประลองกับ'), p.npc.name, lvTag(ml)), check: { stat: 'qi', dc: fightDC(ml) }, fight: true, ai: ml <= my + 3 ? 1.1 : 0.5, risk: 1,
        win: () => { gainXp('qi', 12 + ml * 2); gainXp('body', 6 + ml); jade(ml); remember(cat(b('You win a duel against ', 'คุณชนะการดวลกับ'), p.npc.name, '.')); },
        lose: () => { health(-12, cat(p.npc.name, b(' puts you on the ground, kindly.', ' ล้มคุณลงกับพื้นอย่างมีเมตตา'))); gainXp('qi', 5); } },
    ]);
  } },
};
// A hunt for one monster, with its level beside yours
export function huntEvent(S, id) {
  const M = MONSTERS[id], L = monLevel(id), my = level(S), dc = fightDC(L), reward = 6 + L * 2;
  return withLvl(L, ev('hunt', id, cat(b('Hunt: ', 'ล่า: '), M.name, lvTag(L)), cat(b('You track down ', 'คุณตามรอย'), M.name, b(' (level ', ' (เลเวล '), String(L), b(', you are ', ' คุณอยู่เลเวล '), String(my), b(').', ')'), L > my + 5 ? b(' It looks far stronger than you.', ' มันดูแข็งแกร่งกว่าคุณมาก') : L < my - 5 ? b(' It looks easy prey.', ' ดูเป็นเหยื่อที่ง่าย') : ''), [
    { label: b('Fight it head on', 'สู้ซึ่งหน้า'), check: { stat: 'body', dc }, fight: true, ai: 1 + (my - L) * 0.05, risk: 1 + Math.max(0, L - my) * 0.1,
      win: () => { gainXp('body', reward); jade(L * 3); if (Math.random() < 0.4) loot(); G.S.bossKills = G.S.bossKills || 0; remember(cat(b('You hunt down ', 'คุณล่า'), M.name, b('.', 'ได้สำเร็จ'))); },
      lose: () => { health(-(8 + Math.max(0, L - my) * 2), cat(M.name, b(' mauls you and escapes.', ' ขย้ำคุณแล้วหนีไป'))); gainXp('body', reward * 0.3); } },
    { label: b('Strike from hiding', 'ซุ่มโจมตี'), check: { stat: 'agi', dc: dc + 2 }, fight: true, ai: 1 + (my - L) * 0.05, risk: 0.8 + Math.max(0, L - my) * 0.08,
      win: () => { gainXp('agi', reward); jade(L * 2); if (Math.random() < 0.5) loot(); remember(cat(b('You ambush ', 'คุณซุ่มโจมตี'), M.name, b(' and take it down.', ' และล้มมันได้'))); },
      lose: () => { health(-(5 + Math.max(0, L - my)), b('It hears you coming.', 'มันได้ยินเสียงคุณเข้ามา')); gainXp('agi', reward * 0.3); } },
  ]));
}
// one of this land's everyday stories you have not lived yet
let EVENTS = [];
export const setEvents = list => { EVENTS = list; };
function pickStory(S) {
  const L = land(S), list = EVENTS.filter(e => e.id.startsWith('rnd_') && e.id.endsWith('_' + L) && S.seen[e.id] === undefined && S.age >= e.age[0] && S.age <= e.age[1]);
  return list[Math.floor(Math.random() * list.length)];
}

// ---- doing an action ----
// energy not yet spent or held by an action waiting in the queue: you can never line up more than you have
export const queuedActs = () => (G.queue || []).filter(x => String(x.key || '').startsWith('act:')).length;
export const energyLeft = (S = G.S) => (S.energy ?? energyMax(S)) - queuedActs();
export const canAct = (k, S = G.S) => !!ACTIONS[k] && G.mode !== 'dead' && G.mode !== 'title' && energyLeft(S) > 0 && !inTower(S) && ACTIONS[k].ok(S);
export function doAction(k, S = G.S) {
  if (!canAct(k, S) || G.event || G.mode !== 'live') return false;
  S.energy = (S.energy ?? energyMax(S)) - 1;
  tally('act_' + k); tally('acts');
  openEvent(ACTIONS[k].open(S));
  return true;
}
// on auto: now and then your personality picks an action
export function aiAction(S = G.S) {
  const P = persona(S), w = { hunt: P.brave, challenge: P.brave * 0.6 + P.dark * 0.3, explore: P.curious, train: 60 - P.greedy * 0.3, journey: P.curious * 0.6, tower: P.brave * 0.7 + 10 };
  const ok = Object.keys(ACTIONS).filter(k => canAct(k, S));
  if (!ok.length) return false;
  let r = Math.random() * ok.reduce((a, k) => a + Math.max(5, w[k] || 30), 0);
  for (const k of ok) { r -= Math.max(5, w[k] || 30); if (r <= 0) return doAction(k, S); }
  return doAction(ok[0], S);
}

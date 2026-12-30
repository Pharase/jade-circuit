// NPCs: every place has someone to talk to. What they offer depends on their role:
//   talk, a task (quest) with a reward, and a service (shop, healing, training, bounty, pact...).
// NPC quests: deliver a letter to another place, raise a stat, win rolls, or bring jade.
// To add a role: add its quest kinds to KINDS, its reward to REWARD and its service to SERVICE.
import { cost, payMul, refuses, leanOf, shiftVirtue } from './karma.js';
import { pairUp, tradeChoice } from './map.js';
import { G, say, remember , tally } from './state.js';
import { add, health, jade, cure, learn, gainWeapon, moreYears, corrupt, flag, setPath, STAT_NAMES } from './status.js';
import { ITEMS } from './items.js';
import { WEAPONS, SHOP_WEAPONS } from './weapons.js';
import { SKILLS } from './skills.js';
import { PLACES, PLACE, REGIONS, travelCost, ZONE } from './world.js';
import { pick } from './util.js';
import { b, cat } from './i18n.js';
import { hireChoices } from './events/work.js';
import { cutscene } from './cutscene.js';
import { INV, gain, findLoot, invCount, INV_MAX, itemInfo } from './inventory.js';
import { LADDER, SECT_SECRET } from './sectarts.js';
import { hasNewStory, talkChoices, openStory, line, greeting, rememberVisit, mem, befriend, BOND } from './dialogue.js';

export const MAX_TASKS = 3;
const TIER = { plains: 1, sects: 2, forest: 2, neon: 2, coast: 2, peaks: 3, west: 3, haunt: 3, dark: 4, heaven: 5 };
export const tier = id => TIER[PLACE[id].region] || 1;
const mainStat = id => Object.entries(SKILLS[id]?.per || {}).sort((a, c) => c[1] - a[1])[0]?.[0] || 'qi';
const ROLE_STAT = { elder: 'charm', guard: 'body', merchant: 'charm', smith: 'body', healer: 'body', master: 'qi', monk: 'body', mage: 'mind', scientist: 'mind', hermit: 'qi', spirit: 'mind', demon: 'body' };
const statOf = p => (p.npc.art ? mainStat(p.npc.art) : ROLE_STAT[p.npc.role] || 'body');
// Jobs each kind of NPC can hire you for
const WORK = { guard: ['guard', 'hunter'], merchant: ['merchant', 'innkeeper'], smith: ['smith', 'engineer'], healer: ['doctor', 'herbalist'], elder: ['farmer', 'fisher'], master: ['teacher'], monk: ['teacher'], mage: ['teacher'], scientist: ['engineer', 'hacker'], demon: ['assassin', 'thief'], hermit: ['herbalist', 'courier'], spirit: ['performer'] };
const KINDS = {
  elder: ['deliver', 'deliver', 'jade'], guard: ['wins', 'deliver'], merchant: ['jade', 'deliver', 'deliver'], smith: ['jade', 'wins'],
  healer: ['deliver', 'stat'], master: ['stat', 'wins'], monk: ['stat', 'wins'], mage: ['stat', 'deliver'], scientist: ['stat', 'jade'],
  hermit: ['stat', 'deliver'], spirit: ['stat', 'deliver'], demon: ['wins'], darklord: [],
};

// ---- the world as you see it ----
export const canGo = (p, S = G.S) => S.age >= 12 && (S.lvl || 1) >= (ZONE[p.region] || 1) && (!p.need || p.need(S));
export const reachable = (S = G.S) => PLACES.filter(p => p.id !== S.place && canGo(p, S));
export const here = (S = G.S) => PLACE[S.place] || PLACE.rice_village;

// ---- quests ----
export function questText(q) {
  const g = PLACE[q.giver];
  const k = q.kind === 'deliver' ? cat(b('Take a letter to ', 'นำจดหมายไปให้ '), PLACE[q.target].npc.name, b(' at ', ' ที่ '), PLACE[q.target].name)
    : q.kind === 'stat' ? cat(b('Raise ', 'เพิ่ม'), STAT_NAMES[q.stat], b(' to ', ' ให้ถึง '), String(q.goal), ' (' + G.S.stats[q.stat] + ')')
    : q.kind === 'wins' ? cat(b('Win ', 'ทอยชนะ '), String(q.goal), b(' rolls', ' ครั้ง'), ' (' + Math.min(q.goal, G.S.wins - q.base) + '/' + q.goal + ')')
    : cat(b('Bring ', 'นำหยก '), String(q.goal), b(' jade', ' ก้อนมาให้'));
  return cat(k, ' · ', g.npc.name);
}
export const questReady = (q, S = G.S) =>
  q.kind === 'stat' ? S.stats[q.stat] >= q.goal : q.kind === 'wins' ? S.wins - q.base >= q.goal : q.kind === 'jade' ? S.jade >= q.goal : false;

function makeQuest(p, S) {
  const t = tier(p.id), kinds = KINDS[p.npc.role] || ['wins'];
  let kind = pick(kinds);
  const far = reachable(S).filter(x => x.id !== p.id && x.region !== p.region && x.npc.role !== 'darklord');
  if (kind === 'deliver' && !far.length) kind = 'wins';
  const q = { giver: p.id, kind, t };
  if (kind === 'deliver') q.target = pick(far).id, q.t = Math.max(t, tier(q.target));
  if (kind === 'stat') { q.stat = statOf(p); q.goal = Math.min(100, S.stats[q.stat] + 3 + t * 2); }
  if (kind === 'wins') { q.base = S.wins; q.goal = 2 + t; }
  if (kind === 'jade') q.goal = 15 + t * 15;
  return q;
}

// What finishing a task for this NPC gives you
function reward(p, q) {
  const S = G.S, t = q.t, role = p.npc.role;
  if (q.kind === 'jade') jade(-q.goal);
  const warm = mem(q.giver).friend >= 30 ? 1.5 : 1;
  befriend(q.giver, 8);
  jade(Math.round(((q.kind === 'jade' ? q.goal * 1.5 : 0) + 10 + t * 8) * warm * payMul(p)));
  shiftVirtue(S, role === 'demon' || leanOf(p) < 0 ? -3 : 3);
  if (p.npc.art && SKILLS[p.npc.art] && (S.skills[p.npc.art] || 0) < SKILLS[p.npc.art].max) learn(p.npc.art);
  else if (role === 'smith') { const w = SHOP_WEAPONS.filter(x => !S.weapons.includes(x)); if (w.length) gainWeapon(pick(w)); else jade(20 * t); }
  else if (role === 'merchant') { const k = pick(Object.keys(ITEMS)); S.bag[k]++; say(cat(b('You get: ', 'คุณได้รับ: '), ITEMS[k].name)); findLoot(S, 1); }
  else if (role === 'healer') { cure(); health(30); }
  else if (role === 'elder') { add('charm', 2); add('mind', 2); }
  else if (role === 'spirit') moreYears(2 + t, cat(p.npc.name, b(' blesses you with longer life.', ' อวยพรให้คุณมีอายุยืนยาวขึ้น')));
  else if (role === 'guard') add('body', 2 + t);
  else if (role === 'demon') { add('body', 3); add('qi', 3); corrupt(12); }
  else add(statOf(p), 2 + t);
  S.npcDone[q.giver] = (S.npcDone[q.giver] || 0) + 1;
  S.npcTasks = (S.npcTasks || 0) + 1;
  S.npcRest[q.giver] = S.age + 2;
}

// ---- one visit ----
// Each choice can be used once per visit. Leave ends the visit.
function once(ev, id, c) {
  const mark = f => (...a) => { ev.used[id] = true; return f?.(...a); };
  return { ...c, keep: true, win: mark(c.win), lose: mark(c.lose) };
}
const leave = { label: b('Say goodbye', 'ลาก่อน'), info: '', ai: 0.3, T: 0, win: () => {} };

// The art a sect elder offers now: the newest rung you have opened, else the one you know least.
// A rung opens once the one before it is Lv 2; rungs 6+ and 9+ need the elder's trust; the secret art
// needs every rung learned and a close bond.
const DCS = ['easy', 'medium', 'hard', 'heroic', 'legendary', 'mythic', 'divine'];
export function sectArt(S, sect, first) {
  const lad = [...(first ? [first] : []), ...LADDER[sect]], f = mem(sect).friend, off = first ? 1 : 0;
  const lv = id => S.skills[id] || 0;
  const open = lad.filter((id, j) => (j === 0 || lv(lad[j - 1]) >= 2) && f >= (j - off >= 8 ? 40 : j - off >= 5 ? 20 : -100));
  const sec = SECT_SECRET[sect];
  if (LADDER[sect].every(id => lv(id) >= 1) && f >= 60) open.push(sec);
  const todo = open.filter(id => lv(id) < SKILLS[id].max);
  return todo.filter(id => !lv(id)).pop() || todo.sort((a, c) => lv(a) - lv(c))[0];
}
const artDC = (id, lv) => { const A = SKILLS[id], up = A.secret ? 3 : (A.rung || 0) >= 9 ? 2 : (A.rung || 0) >= 5 ? 1 : 0;
  return DCS[Math.min(DCS.length - 1, [1, 1, 2, 2, 3][Math.min(lv, 4)] + up)]; };

function services(p, S, ev) {
  const n = p.npc, t = tier(p.id), out = [];
  const artId = LADDER[p.id] ? sectArt(S, p.id, n.art) : n.art;
  const art = artId && SKILLS[artId];
  if (art) {
    const lv = S.skills[artId] || 0;
    if (lv < art.max) out.push(['art', {
      label: cat(lv ? b('Train ', 'ฝึก') : b('Learn ', 'เรียน'), art.name, lv ? ' (Lv ' + lv + ')' : ''), info: art.desc,
      check: { stat: mainStat(artId), dc: artDC(artId, lv) }, ai: 2, risk: 0.6,
      win: () => { learn(artId); if (LADDER[p.id]) befriend(p.id, 3); }, lose: () => say(cat(n.name, b(': “Not yet. Come back stronger.”', ': “ยังก่อน กลับมาเมื่อเจ้าแข็งแกร่งกว่านี้”'))),
    }]);
  }
  const work = WORK[n.role]?.filter(k => !S.job || k !== S.job);
  if (work?.length && S.age >= 14 && !ev.used.hire && !refuses(p, S)) hireChoices(S, work).slice(0, 2).forEach((c, i) => out.push(['hire', { ...c, label: cat(b('Work here: ', 'ทำงานที่นี่: '), c.label) }]));
  if (n.role === 'merchant') for (const k of ev.goods) out.push(['buy_' + k, {
    label: cat(b('Buy ', 'ซื้อ'), ITEMS[k].name), info: cat(String(cost(p, ITEMS[k].cost)), ' ', b('jade', 'หยก'), ' · ', ITEMS[k].desc),
    need: s => s.jade >= cost(p, ITEMS[k].cost), ai: S.jade - cost(p, ITEMS[k].cost) >= 25 && S.bag[k] < 2 ? 0.9 : 0,
    win: () => { S.jade -= cost(p, ITEMS[k].cost); S.bag[k]++; tally('buys'); say(cat(b('You buy: ', 'คุณซื้อ: '), ITEMS[k].name)); },
  }]);
  if ((n.role === 'merchant' || n.role === 'smith' || n.role === 'healer') && ev.wares) for (const k of ev.wares) out.push(['ware_' + k, {
    label: cat(b('Buy ', 'ซื้อ'), INV[k].name), info: cat(String(cost(p, INV[k].value)), ' ', b('jade', 'หยก'), ' · ', itemInfo(k)),
    need: s => s.jade >= cost(p, INV[k].value) && invCount(s) < INV_MAX, ai: S.jade - cost(p, INV[k].value) >= 40 ? 0.8 : 0,
    win: () => { S.jade -= cost(p, INV[k].value); gain(k); tally('buys'); },
  }]);
  if (n.role === 'smith') for (const w of ev.arms) out.push(['arm_' + w, {
    label: cat(b('Buy ', 'ซื้อ'), WEAPONS[w].name), info: cat(String(cost(p, WEAPONS[w].price)), ' ', b('jade', 'หยก')),
    need: s => s.jade >= cost(p, WEAPONS[w].price), ai: S.jade - cost(p, WEAPONS[w].price) >= 20 && WEAPONS[w].price > (WEAPONS[S.weapon]?.price || 0) ? 1.5 : 0,
    win: () => { S.jade -= cost(p, WEAPONS[w].price); gainWeapon(w); tally('buys'); },
  }]);
  if (n.role === 'healer') out.push(['heal', {
    label: b('Treatment · 20 jade', 'รักษา · 20 หยก'), info: b('Cure one sickness, +25 health', 'หายจากโรคหนึ่งอย่าง +25 สุขภาพ'),
    need: s => s.jade >= 20 && (s.sick.length > 0 || s.health < 90), ai: S.sick.length || S.health < 60 ? 3 : 0.2,
    win: () => { jade(-20); cure(); health(25); },
  }]);
  if (n.role === 'guard') out.push(['bounty', {
    label: b('Take a bounty', 'รับงานล่าค่าหัว'), info: cat(b('Body roll · win ', 'ทอยกาย · ชนะได้ '), String(15 * t), ' ', b('jade', 'หยก')),
    check: { stat: 'body', dc: t >= 3 ? 'heroic' : 'hard' }, ai: 1, risk: 1, fight: true,
    win: () => jade(15 * t), lose: () => health(-12, b('The outlaw gets away and leaves you bleeding.', 'คนร้ายหนีไปได้ และทิ้งบาดแผลไว้ให้คุณ')),
  }]);
  if (n.role === 'elder') out.push(['story', {
    label: b('Listen to their stories', 'ฟังเรื่องเล่า'), info: b('+Analysis', '+การวิเคราะห์'), ai: 0.8, win: () => add('mind', 2),
  }]);
  if (n.role === 'spirit') out.push(['riddle', {
    label: b('Answer a riddle', 'ไขปริศนา'), info: b('Analysis roll · win: +5 years', 'ทอยการวิเคราะห์ · ชนะ: +5 ปี'),
    check: { stat: 'mind', dc: 'heroic' }, ai: 1.5, risk: 0.5,
    win: () => moreYears(5, cat(n.name, b(' laughs and grants you five more years.', ' หัวเราะและมอบอายุเพิ่มให้ห้าปี'))), lose: () => health(-5, b('The wrong answer stings.', 'คำตอบที่ผิดทำให้เจ็บแสบ')),
  }]);
  if (n.role === 'demon') out.push(['pact', {
    label: b('Make a dark pact', 'ทำสัญญามืด'), info: b('+Body +Qi, darkens the heart a lot', '+กาย +ปราณ ใจมืดลงมาก'), ai: S.path === 'demonic' ? 2 : 0.1,
    win: () => { add('body', 4); add('qi', 4); corrupt(25); remember(cat(b('You make a pact with ', 'คุณทำสัญญากับ'), n.name, '.')); },
  }]);
  if (n.role === 'darklord') {
    out.push(['duel', {
      label: b('Challenge the Dark Lord', 'ท้าดวลจอมมาร'), info: b('The hardest fight in the land', 'ศึกที่ยากที่สุดในแผ่นดิน'),
      check: { stat: 'body', dc: 'mythic' }, ai: 1, risk: 5, fight: true,
      win: () => { flag('darklordSlain'); gainWeapon('daoSword', false); cutscene('victory', b('The Dark Lord falls', 'จอมมารล่มสลาย'), b('The land is free', 'แผ่นดินเป็นอิสระ')); jade(500); add('body', 8); add('qi', 8); corrupt(-50); G.anim.glow = 1; remember(b('You defeat the Dark Lord. The castle falls silent.', 'คุณปราบจอมมารได้ ปราสาทเงียบสงัดลง')); },
      lose: () => { corrupt(15); health(-55, b('The Dark Lord throws you from the castle walls.', 'จอมมารเหวี่ยงคุณตกจากกำแพงปราสาท')); },
    }]);
    if (S.path !== 'demonic') out.push(['kneel', {
      label: b('Kneel and serve him', 'คุกเข่ารับใช้'), info: b('Join the demonic path', 'เข้าสู่วิถีมาร'), ai: 0.05,
      win: () => { corrupt(40); setPath('demonic'); learn('heartDevour'); },
    }]);
  }
  return out.filter(([id]) => !ev.used[id]).map(([id, c]) => ({ ...once(ev, id, c), sid: id }));
}
const isTrade = c => /^(buy_|ware_|arm_)/.test(c.sid || '');

export function npcChoices(p, S, ev) {
  if (ev.talk) return talkChoices(p, S, ev);
  const n = p.npc, out = [];
  // letters other NPCs asked you to bring here
  for (const q of S.npcQ.filter(q => q.kind === 'deliver' && q.target === p.id)) out.push({
    label: cat(b('Hand over the letter from ', 'มอบจดหมายจาก'), PLACE[q.giver].npc.name), info: b('Task done · reward', 'ภารกิจสำเร็จ · รับรางวัล'), ai: 6, keep: true,
    win: () => { S.npcQ.splice(S.npcQ.indexOf(q), 1); remember(cat(b('You deliver a letter to ', 'คุณส่งจดหมายถึง'), n.name, '.')); reward(PLACE[q.giver], q); },
  });
  // this NPC's own task
  const mine = S.npcQ.find(q => q.giver === p.id && q.kind !== 'deliver');
  if (mine) out.push({
    label: b('Report back', 'รายงานผล'), info: questText(mine), need: s => questReady(mine, s), ai: 6, keep: true,
    win: () => { S.npcQ.splice(S.npcQ.indexOf(mine), 1); remember(cat(b('Task done for ', 'ทำภารกิจให้'), n.name, '.')); reward(p, mine); },
  });
  else if (KINDS[n.role]?.length && mem(p.id).friend <= -30) out.push({ label: b('Ask for a task', 'ขอรับภารกิจ'), info: b('They do not like you enough to give you work', 'เขาไม่ชอบคุณพอจะให้งาน'), need: () => false });
  else if (KINDS[n.role]?.length && !refuses(p, S) && !S.npcQ.some(q => q.giver === p.id) && !ev.used.task && S.age >= 10 && S.age >= (S.npcRest[p.id] || 0)) {
    const q = ev.offer || (ev.offer = makeQuest(p, S));
    out.push(once(ev, 'task', {
      label: b('Ask for a task', 'ขอรับภารกิจ'), info: questText(q), need: s => s.npcQ.length < MAX_TASKS, ai: 2,
      win: () => { S.npcQ.push(q); say(cat(b('New task: ', 'ภารกิจใหม่: '), questText(q))); },
    }));
  }
  // Two choices at every step, and the talk only goes forward:
  //   meeting:   Talk · Goodbye
  //   Talk:      Hear their stories (a story tree) · Ask (what they sell and what they need)
  //   Ask:       trade (a popup of what they sell), their tasks and services, two at a time, then That is all
  //   after any of these the NPC asks "Anything else?":  There is more · Goodbye
  // A path you have taken is not offered again in this visit.
  const all = services(p, S, ev), trade = all.filter(isTrade), needs = [...out, ...all.filter(c => !isTrade(c))];
  ev.trade = trade;
  const can = c => !c.need || c.need(S);
  const toRoot = () => { ev.nav = 'more'; ev.page = 0; ev.askMore = true; };
  if (ev.afterTalk) { ev.afterTalk = false; toRoot(); }
  if (ev.askMore) { ev.askMore = false; if (ev.text === ev.lastMore) ev.text = ev.moreBase; ev.moreBase = ev.text; ev.text = ev.lastMore = cat(ev.text || '', '\n', n.name, b(': “Is there anything else?”', ': “มีอะไรอีกไหม”')); }
  const K = c => ({ T: 0, keep: true, info: '', ...c });
  const asks = [...(trade.length && !ev.used.trade ? [tradeChoice(ev, b('Trade', 'ซื้อขาย'), () => { ev.used.trade = true; toRoot(); })] : []), ...needs.map(c => ({ ...c, win: (...a) => { c.win?.(...a); toRoot(); }, lose: (...a) => { c.lose?.(...a); toRoot(); } }))];
  const left = () => !ev.used.talk || asks.some(can);
  if (ev.nav === 'ask') return pairUp(ev, asks, K({ label: b('That is all', 'แค่นี้แหละ'), ai: 0.3, win: toRoot }));
  if (ev.nav === 'talk') return [
    K({ label: b('Hear their stories', 'ฟังเรื่องเล่า'), info: ev.used.talk ? b('Already heard this visit', 'ฟังไปแล้วในครั้งนี้') : hasNewStory(p) ? '' : b('Nothing new; they will pass on news', 'ไม่มีเรื่องใหม่ จะเล่าข่าวคราวให้ฟัง'), need: () => !ev.used.talk, ai: hasNewStory(p) ? 1.1 : 0.3, win: () => { ev.used.talk = true; ev.nav = null; openStory(p, ev); } }),
    K({ label: b('Ask', 'ถาม'), info: asks.length ? '' : b('Nothing left to ask', 'ไม่มีอะไรให้ถามแล้ว'), need: () => asks.length > 0, ai: asks.some(c => (c.ai || 0) >= 0.8 && can(c)) ? 1.5 : 0.6,
      win: () => { ev.nav = 'ask'; ev.page = 0; } }),
  ];
  const wants = needs.some(c => (c.ai || 0) >= 1 && can(c)) || trade.some(c => (c.ai || 0) >= 0.8 && can(c));
  if (ev.nav === 'more') return [
    K({ label: b('There is more', 'มีอีก'), info: left() ? '' : b('Nothing left to talk about', 'ไม่มีเรื่องให้คุยแล้ว'), need: left, ai: (ev.rounds || 0) >= 4 ? 0 : wants ? 0.9 : !ev.used.talk ? 0.6 : 0.05,
      win: () => { ev.rounds = (ev.rounds || 0) + 1; ev.nav = 'talk'; } }),
    { ...leave }];
  // auto mode talks while there is something worth doing, and never circles forever
  const talkAi = (ev.rounds || 0) >= 4 ? 0 : !ev.used.talk ? 0.9 : wants ? 0.8 : 0.05;
  return [K({ label: b('Talk', 'พูดคุย'), ai: talkAi, win: () => { ev.rounds = (ev.rounds || 0) + 1; ev.nav = 'talk'; } }), { ...leave }];
}

// An NPC visit as an event: it walks up like any other event
export function npcEvent(id, arriving = false) {
  const p = PLACE[id], n = p.npc;
  const goods = Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 2);
  const arms = SHOP_WEAPONS.filter(w => !G.S.weapons.includes(w)).sort(() => Math.random() - 0.5).slice(0, 2);
  const def = {
    id: 'npc_' + id, npc: id, sprite: n.sprite, scene: id, title: cat(n.name, ' · ', p.name, ' · ', BOND(mem(id).friend)),
    text: cat(arriving ? cat(b('You arrive at ', 'คุณมาถึง'), p.name, '. ') : '', n.name, ': “', greeting(p, G.S), '”'),
    choices: S => npcChoices(p, S, G.event),
  };
  rememberVisit(p, G.S);
  const t = tier(id), kind = n.role === 'smith' ? ['gear'] : n.role === 'healer' ? ['potion'] : ['potion', 'gear'];
  const wares = Object.keys(INV).filter(k => kind.includes(INV[k].kind) && INV[k].tier <= Math.min(4, t + 1) && INV[k].tier >= t - 1).sort(() => Math.random() - 0.5).slice(0, 2);
  return { def, goods, arms, wares };
}

// Travelling costs jade and takes you there at once; the local NPC comes to greet you.
export function travel(to) {
  const S = G.S, p = PLACE[to], c = travelCost(S.place, to);
  if (!p || to === S.place || !canGo(p, S) || S.jade < c.jade) return false;
  S.jade -= c.jade; tally('travels');
  S.place = to;
  S.visited[to] = true;
  say(cat(b('You travel to ', 'คุณเดินทางไป'), p.name, ' · ', REGIONS[p.region], '.'));
  return true;
}

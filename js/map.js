// The road of life: when the next event comes, which one, the choices it offers, and where it happens.
import { sfx } from './audio.js';
import { habitOn } from './habits.js';
import { G, say } from './state.js';
import { W, DC, EVENT_GAP } from './config.js';
import { scaleT, dieScale } from './dice.js';
import { curseLure } from './curses.js';
import { eclipseWeight } from './events/eclipse.js';
import { rnd, pickWeighted } from './util.js';
import { EVENTS } from './events/index.js';
import { ITEMS } from './items.js';
import { WEAPONS, SHOP_WEAPONS } from './weapons.js';
import { SKILLS } from './skills.js';
import { PATHS, FORMS } from './paths.js';
import { train, gainWeapon } from './status.js';
import { aiAction } from './actions.js';
import { inTower, restEvent } from './tower.js';
import { MONSTERS } from './monsters.js';
// names for figures that speak inside a story without saying who they are
const WHO = { bandit: b('Bandit', 'โจร'), master: b('Master', 'ปรมาจารย์'), merchant: b('Merchant', 'พ่อค้า'), monk: b('Monk', 'พระ'), elder: b('Elder', 'ผู้อาวุโส'), child: b('Child', 'เด็ก'), cultist: b('Cultist', 'สาวกลัทธิ'), guard: b('Guard', 'ทหารยาม'), beggar: b('Beggar', 'ขอทาน'), scholar: b('Scholar', 'บัณฑิต'), ghost: b('Ghost', 'ผี'), fox: b('Fox spirit', 'ปีศาจจิ้งจอก'), drone: b('Drone', 'โดรน'), rival: b('Rival', 'คู่แข่ง'), healer: b('Healer', 'หมอ'), smith: b('Smith', 'ช่างตีเหล็ก'), villager: b('Villager', 'ชาวบ้าน'), crane: b('Crane', 'นกกระเรียน'), spirit: b('Spirit', 'วิญญาณ'), scientist: b('Scientist', 'นักวิทยาศาสตร์'), mage: b('Mage', 'จอมเวท'), boss: b('Boss', 'บอส'), werewolf: b('Werewolf', 'มนุษย์หมาป่า'), jiangshi: b('Jiangshi', 'ผีกระโดด'), yaoguai: b('Yaoguai', 'ปีศาจ'), vampire: b('Vampire', 'แวมไพร์'), elf: b('Elf', 'เอลฟ์'), darklord: b('Dark Lord', 'จอมมาร') };
import { b, cat } from './i18n.js';
import { PLACE, travelCost } from './world.js';
import { npcEvent, travel, reachable, here } from './npcs.js';
import { WAYS, startWay } from './longevity.js';

export const dcValue = dc => scaleT(typeof dc === 'number' ? dc : DC[dc] ?? 0, G.S);
export { dieScale };

// After age 150 the years pass faster, so very long lives still play at a good pace.
export const yearScale = age => Math.max(1, age / 150);

export function scheduleNext(S = G.S) {
  S.nextEvent = S.age + rnd(EVENT_GAP[0], EVENT_GAP[1]) * yearScale(S.age);
}

// An event happens once in a life. It can come again only from someone new: another place's
// person brings it, and the story opens differently (see retell). The steady rhythms of a life
// (work, training, hunger of the blood, rivals, bosses, the Eclipse) keep their own timing.
const ALWAYS = new Set(['vampire_thirst', 'full_moon', 'beast_hunger', 'work_day', 'job_board', 'promotion', 'practice', 'seclusion', 'breakthrough', 'circle',
  'eclipse_task', 'eclipse_plot', 'eclipse_hunt', 'field_boss', 'heart_shatters', 'devour', 'rival_meet', 'rival_funeral', 'midnight_experiment', 'implant',
  'forbidden_library', 'kin_art', 'new_dream', 'aching_bones', 'grey_days', 'age_tribulation', 'endless_years', 'tribulation', 'redemption', 'hunters', 'data_storm', 'corpse_qi', 'sticky_rice']);
export const isRetold = (e, S = G.S) => S.seen[e.id] !== undefined && !ALWAYS.has(e.id);
function eligible(e, S) {
  if (S.age < e.age[0] || S.age > e.age[1]) return false;
  const last = S.seen[e.id];
  if (last !== undefined) {
    if (!e.repeat || S.age - last < (e.gap || 1)) return false;
    if (!ALWAYS.has(e.id) && (S.seenWith?.[e.id] || []).includes(S.place)) return false;
  }
  return !e.when || e.when(S);
}
// The same thing again, from someone else: a new opening names who brings it this time
const RETELL = [
  [(n, p) => n + ' of ' + p + ' brings it to you this time.', (n, p) => 'ครั้งนี้ ' + n + ' แห่ง' + p + ' เป็นผู้นำเรื่องนี้มาหาคุณ'],
  [(n, p) => 'This time it is ' + n + ' who comes to you, worried.', (n, p) => 'ครั้งนี้ ' + n + ' มาหาคุณด้วยสีหน้ากังวล'],
  [(n, p) => 'In ' + p + ', ' + n + ' pulls you aside. It is happening again.', (n, p) => 'ที่' + p + ' ' + n + ' ดึงคุณไปคุยส่วนตัว เรื่องเดิมกำลังเกิดขึ้นอีก'],
  [(n, p) => 'You have seen this before, but never with ' + n + ' beside you.', (n, p) => 'คุณเคยเจอเรื่องนี้มาก่อน แต่ไม่เคยมี ' + n + ' อยู่ข้าง ๆ'],
  [(n, p) => n + ' tells it differently from the last time you heard it.', (n, p) => n + ' เล่าเรื่องนี้ต่างจากครั้งก่อนที่คุณได้ยิน'],
];
function retell(S, text) {
  const p = PLACE[S.place]; if (!p || !text) return text;
  const r = RETELL[Math.floor(Math.random() * RETELL.length)], n = p.npc.name, nm = p.name;
  return cat(b(r[0](n.en, nm.en), r[1](n.th, nm.th)), ' ', text);
}

// Pick the next event, or null for a quiet year. Events that move your main quest come more often.
export function pickEvent(S = G.S) {
  const list = EVENTS.filter(e => eligible(e, S));
  if (!list.length) return null;
  const forced = list.find(e => (e.weight || 1) >= 9999);
  if (forced) return forced;
  const p = here(S), local = e => e.scene && (e.scene === p.look.b || p.tags?.includes(e.scene)) ? 2 : 1;
  return EVENTS[pickWeighted(list.map(e => [EVENTS.indexOf(e), (e.weight || 1) * (e.quest ? 3 : 1) * (e.lure ? curseLure(G.S) * eclipseWeight(G.S) : 1) * local(e)]))];
}

// Where you live now, when no event sets the scene
export function homeScene(S = G.S) {
  if (PLACE[S.place]) return S.place;
  if (S.path === 'demonic' || S.corruption >= 70) return 'demon';
  if (S.form !== 'human' && FORMS[S.form].scene) return FORMS[S.form].scene;
  if (S.age < 15) return S.flags.noble ? 'city' : 'village';
  if (S.path === 'mortal') return S.flags.poor && !S.job ? 'village' : 'city';
  return PATHS[S.path].scene;
}
export const currentScene = () => G.event?.def.scene || homeScene();

// Open an event: it walks in from the right as a figure on the road
export function openEvent(def) {
  const S = G.S;
  if (typeof def.sprite === 'function' || typeof def.scene === 'function') def = { ...def, sprite: typeof def.sprite === 'function' ? def.sprite(S) : def.sprite, scene: typeof def.scene === 'function' ? def.scene(S) : def.scene };
  const again = !def.npc && !def.id.startsWith('way_') && !def.id.startsWith('act_') && isRetold(def, S);
  S.seen[def.id] = S.age; ((S.seenWith ||= {})[def.id] ||= []).includes(S.place) || S.seenWith[def.id].push(S.place);
  const shop = def.shop === 'weapons'
    ? SHOP_WEAPONS.filter(w => !S.weapons.includes(w)).sort(() => Math.random() - 0.5).slice(0, 3)
    : def.shop ? Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 3) : null;
  G.event = { def, id: def.id, title: typeof def.title === 'function' ? def.title(S) : def.title, text: (t => again ? retell(S, t) : t)(typeof def.text === 'function' ? def.text(S) : def.text), stock: shop, used: {} };
  // who the figure is, so a line it speaks in the chat carries its name
  // the sound of the meeting: a boss, danger, a mystery, a talk or just something happening
  { const en = String(G.event.text?.en || ''); sfx(/boss/i.test(def.id) || def.boss ? 'boss' : /attack|ambush|bandit|raid|beast|monster|hunt|blood|claw/i.test(en) || /^act_hunt/.test(def.id) ? 'danger' : def.npc ? 'talk' : /strange|secret|ghost|spirit|dream|curse|shadow|whisper|legend/i.test(en) ? 'mystery' : 'encounter'); }
  G.ent = { sprite: def.sprite || 'orb', x: W + 20, who: def.who || MONSTERS[def.sprite]?.name || WHO[String(def.sprite || '').split(':')[0]] || null };
  return G.event;
}

// Meet the NPC of a place (the one you are in, or the one you just reached)
export function openNpc(id = G.S.place, arriving = false) {
  const { def, goods, arms, wares } = npcEvent(id, arriving);
  openEvent(def);
  Object.assign(G.event, { goods, arms, wares });
  return G.event;
}
export function goTo(id) {
  if (G.mode !== 'live' || G.event || !travel(id)) return false;
  openNpc(id, true);
  return true;
}

// When the time comes: a life event, a visit from the local NPC, or (on Auto) a journey
export function nextHappening(S = G.S) {
  // inside the tower nothing else happens: you are on the stairs until you leave
  if (inTower(S)) { const e = restEvent(S); if (e) { openEvent(e); return true; } }
  if (habitOn(S, 'talk') && S.age >= 14 && Math.random() < 0.14) {
    const opts = reachable(S).filter(p => S.jade - travelCost(S.place, p.id).jade >= 15);
    const letters = opts.filter(p => S.npcQ.some(q => q.kind === 'deliver' && q.target === p.id));
    const near = opts.filter(p => p.region === PLACE[S.place]?.region || travelCost(S.place, p.id).jade <= 9);
    const list = letters.length ? letters : Math.random() < 0.6 && near.length ? near : opts;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick && travel(pick.id)) { openNpc(pick.id, true); return true; }
  }
  if (habitOn(S, 'dream') && Math.random() < 0.12) { const w = Object.keys(WAYS).filter(k => WAYS[k].open(S) && WAYS[k].where(S)); if (w.length && startWay(w[Math.floor(Math.random() * w.length)], openEvent)) return true; }
  if (habitOn(S, 'act') && (S.energy || 0) > 0 && S.age >= 12 && Math.random() < 0.3 && aiAction(S)) return true;
  if (S.age >= 6 && Math.random() < 0.24) { openNpc(); return true; }
  const def = pickEvent(S);
  if (def) { openEvent(def); return true; }
  return false;
}

const leave = { label: b('Leave', 'จากไป'), info: b('Keep walking', 'เดินต่อไป'), T: 0, win: () => {} };
const mainStat = id => Object.entries(SKILLS[id].per || {}).sort((a, c) => c[1] - a[1])[0]?.[0] || 'qi';

// NPCs and shops always offer exactly two choices: one thing you can do, and either "something else"
// (to see the next thing) or, on the last one, the way out. ev.page remembers where you are.
export function pairUp(ev, list, out) {
  const S = G.S;
  if (!list.length) return [out, { ...out, label: b('Walk on', 'เดินต่อไป'), info: '' }];
  ev.page = Math.min(ev.page || 0, list.length - 1);
  const here = list[ev.page], rest = list.slice(ev.page + 1);
  if (!rest.length) return [here, out];
  const best = Math.max(0.3, ...rest.filter(c => !c.need || c.need(S)).map(c => c.ai ?? 0.5));
  return [here, { label: b('Something else', 'เรื่องอื่น'), info: '', keep: true, ai: best * 0.95, win: () => { ev.page = (ev.page || 0) + 1; } }];
}
// The choice that opens the trade popup. On auto shopping it just buys the best thing it can afford.
export function tradeChoice(ev, label = b('Trade', 'ซื้อขาย'), after) {
  const S = G.S, useful = (ev.trade || []).filter(c => (c.ai || 0) >= 0.8 && (!c.need || c.need(S)));
  return { label, info: '', T: 0, keep: true, ai: useful.length ? 1.3 : 0.4, win: () => {
    if (habitOn(S, 'shop')) { const c = useful.sort((a, x) => (x.ai || 0) - (a.ai || 0))[0]; if (c) c.win(); } else ev.wantTrade = true;
    after?.();
  } };
}
// Since 2.0 there are six stats. Older checks on Body or Analysis move to Agility or Knowledge when the choice is about that:
// running, climbing, dodging and sneaking use Agility; reading, studying, recalling and herb lore use Knowledge.
const AGI = /\b(run|flee|dodge|escape|climb|leap|jump|chase|sneak|steal|slip|swift|quick|race|catch|pickpocket|tumble|balance|evade|outrun)/i;
const LORE = /\b(read|study|book|library|manual|scholar|school|exam|history|recall|riddle|lore|teach|memoir|herb|medicine|scripture|sutra|learn|remember|map|name the)/i;
function restat(c) {
  if (!c?.stat) return c;
  const t = (c.label?.en || '') + ' ' + (c.info?.en || '');
  if ((c.stat === 'body' || c.stat === 'qi') && AGI.test(t)) return { ...c, stat: 'agi' };
  if (c.stat === 'mind' && LORE.test(t)) return { ...c, stat: 'lore' };
  return c;
}
export function choicesFor(ev = G.event) { return choicesRaw(ev).map(restat); }
// The choices of the open event, with roll targets worked out
function choicesRaw(ev = G.event) {
  if (!ev) return [];
  // in the middle of a fight: strike again or fall back
  if (ev.round) return ev.round;
  const S = G.S;
  if (ev.def.shop === 'weapons') {
    ev.trade = ev.stock.map(w => ({
      label: cat(b('Buy ', 'ซื้อ'), WEAPONS[w].name), info: cat(String(WEAPONS[w].price), ' ', b('jade', 'หยก')), weapon: w, T: 0,
      need: s => s.jade >= WEAPONS[w].price, ai: 0.2,
      win: () => { S.jade -= WEAPONS[w].price; gainWeapon(w); }, ai: S.jade - WEAPONS[w].price >= 20 && WEAPONS[w].price > (WEAPONS[S.weapon]?.price || 0) ? 1.5 : 0,
    }));
    return [tradeChoice(ev, b('Look at the weapons', 'ดูอาวุธ')), { ...leave, T: 0 }];
  }
  if (ev.def.shop) {
    ev.trade = ev.stock.map(k => ({
      label: cat(b('Buy ', 'ซื้อ'), ITEMS[k].name), info: cat(String(ITEMS[k].cost), ' ', b('jade', 'หยก'), ' · ', ITEMS[k].desc), item: k, keep: true, T: 0,
      need: s => s.jade >= ITEMS[k].cost,
      win: () => { S.jade -= ITEMS[k].cost; S.bag[k]++; say(cat(b('You buy: ', 'คุณซื้อ: '), ITEMS[k].name)); }, ai: S.jade - ITEMS[k].cost >= 25 && S.bag[k] < 2 ? 0.9 : 0,
    }));
    return [tradeChoice(ev, b('Look at the wares', 'ดูสินค้า')), { ...leave, T: 0 }];
  }
  const raw = typeof ev.def.choices === 'function' ? ev.def.choices(S) : ev.def.choices;
  return raw.map(c => {
    if (c.train) {
      const id = c.art, lv = S.skills[id] || 0, stat = mainStat(id);
      return {
        ...c, stat, T: dcValue(['easy', 'medium', 'medium', 'hard', 'heroic'][Math.min(lv, 4)]),
        label: cat(b('Train ', 'ฝึก'), SKILLS[id].name, ' (Lv ' + lv + ')'), info: cat(SKILLS[id].desc, b(' · level up', ' · เพิ่มระดับ')),
        win: () => train(id), lose: () => say(b('The form slips away from you today.', 'วันนี้ท่าวิชาหลุดลอยไป')),
      };
    }
    const ck = typeof c.check === 'function' ? c.check(S) : c.check;
    return { ...c, stat: ck?.stat || null, T: ck ? dcValue(ck.dc) : 0 };
  });
}

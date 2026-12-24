// The road of life: when the next event comes, which one, the choices it offers, and where it happens.
import { G, say } from './state.js';
import { W, DC, EVENT_GAP } from './config.js';
import { rnd, pickWeighted } from './util.js';
import { EVENTS } from './events/index.js';
import { ITEMS } from './items.js';
import { WEAPONS, SHOP_WEAPONS } from './weapons.js';
import { SKILLS } from './skills.js';
import { PATHS, FORMS } from './paths.js';
import { train, gainWeapon } from './status.js';
import { b, cat } from './i18n.js';

export const dcValue = dc => (typeof dc === 'number' ? dc : DC[dc] ?? 0);

// After age 150 the years pass faster, so very long lives still play at a good pace.
export const yearScale = age => Math.max(1, age / 150);

export function scheduleNext(S = G.S) {
  S.nextEvent = S.age + rnd(EVENT_GAP[0], EVENT_GAP[1]) * yearScale(S.age);
}

function eligible(e, S) {
  if (S.age < e.age[0] || S.age > e.age[1]) return false;
  const last = S.seen[e.id];
  if (last !== undefined && (!e.repeat || S.age - last < (e.gap || 1))) return false;
  return !e.when || e.when(S);
}

// Pick the next event, or null for a quiet year. Events that move your main quest come more often.
export function pickEvent(S = G.S) {
  const list = EVENTS.filter(e => eligible(e, S));
  if (!list.length) return null;
  const forced = list.find(e => (e.weight || 1) >= 9999);
  if (forced) return forced;
  return EVENTS[pickWeighted(list.map(e => [EVENTS.indexOf(e), (e.weight || 1) * (e.quest ? 3 : 1)]))];
}

// Where you live now, when no event sets the scene
export function homeScene(S = G.S) {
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
  S.seen[def.id] = S.age;
  const shop = def.shop === 'weapons'
    ? SHOP_WEAPONS.filter(w => !S.weapons.includes(w)).sort(() => Math.random() - 0.5).slice(0, 3)
    : def.shop ? Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 3) : null;
  G.event = { def, id: def.id, title: def.title, text: typeof def.text === 'function' ? def.text(S) : def.text, stock: shop };
  G.ent = { sprite: def.sprite || 'orb', x: W + 20 };
  return G.event;
}

const leave = { label: b('Leave', 'จากไป'), info: b('Keep walking', 'เดินต่อไป'), T: 0, win: () => {} };
const mainStat = id => Object.entries(SKILLS[id].per || {}).sort((a, c) => c[1] - a[1])[0]?.[0] || 'qi';

// The choices of the open event, with roll targets worked out
export function choicesFor(ev = G.event) {
  if (!ev) return [];
  const S = G.S;
  if (ev.def.shop === 'weapons') {
    return [...ev.stock.map(w => ({
      label: cat(b('Buy ', 'ซื้อ'), WEAPONS[w].name), info: cat(String(WEAPONS[w].price), ' ', b('jade', 'หยก')), weapon: w, T: 0,
      need: s => s.jade >= WEAPONS[w].price, ai: 0.2,
      win: () => { S.jade -= WEAPONS[w].price; gainWeapon(w); },
    })), leave];
  }
  if (ev.def.shop) {
    return [...ev.stock.map(k => ({
      label: cat(b('Buy ', 'ซื้อ'), ITEMS[k].name), info: cat(String(ITEMS[k].cost), ' ', b('jade', 'หยก'), ' · ', ITEMS[k].desc), item: k, keep: true, T: 0,
      need: s => s.jade >= ITEMS[k].cost,
      win: () => { S.jade -= ITEMS[k].cost; S.bag[k]++; say(cat(b('You buy: ', 'คุณซื้อ: '), ITEMS[k].name)); },
    })), leave];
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

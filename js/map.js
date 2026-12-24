// The road of life: when the next event comes, which one, and the choices it offers.
import { G, say } from './state.js';
import { W, DC, EVENT_GAP } from './config.js';
import { rnd, pickWeighted } from './util.js';
import { EVENTS } from './events/index.js';
import { ITEMS } from './items.js';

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

// Pick the next event, or null for a quiet year
export function pickEvent(S = G.S) {
  const list = EVENTS.filter(e => eligible(e, S));
  if (!list.length) return null;
  const forced = list.find(e => (e.weight || 1) >= 9999);
  if (forced) return forced;
  return EVENTS[pickWeighted(list.map(e => [EVENTS.indexOf(e), e.weight || 1]))];
}

// Open an event: it walks in from the right as a figure on the road
export function openEvent(def) {
  const S = G.S;
  S.seen[def.id] = S.age;
  const ev = {
    def, id: def.id, title: def.title,
    text: typeof def.text === 'function' ? def.text(S) : def.text,
    stock: def.shop ? Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 3) : null,
  };
  G.event = ev;
  G.ent = { sprite: def.sprite || 'orb', x: W + 20 };
  return ev;
}

// The choices of the open event, with roll targets worked out
export function choicesFor(ev = G.event) {
  if (!ev) return [];
  const S = G.S;
  if (ev.def.shop) {
    const buys = ev.stock.map(k => ({
      label: 'Buy ' + ITEMS[k].name, info: ITEMS[k].cost + ' jade · ' + ITEMS[k].desc, item: k, keep: true, T: 0,
      need: s => s.jade >= ITEMS[k].cost,
      win: () => { S.jade -= ITEMS[k].cost; S.bag[k]++; say('You buy a ' + ITEMS[k].name + '.'); },
    }));
    return [...buys, { label: 'Leave the stall', info: 'Keep walking', T: 0, win: () => {} }];
  }
  return ev.def.choices.map(c => {
    const ck = typeof c.check === 'function' ? c.check(S) : c.check;
    return { ...c, stat: ck?.stat || null, T: ck ? dcValue(ck.dc) : 0 };
  });
}

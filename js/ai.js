// Auto decide: pick the move and item with the best expected outcome.
import { G, die } from './state.js';
import { ITEMS } from './items.js';
import { expect } from './dice.js';
import { actionsFor } from './map.js';
import { useInstant } from './status.js';

const MARKET_RESERVE = 10;   // jade Auto keeps after shopping
const MAX_STACK = 3;         // Auto stops buying an item at this count

export function aiPick() {
  const S = G.S, e = G.ent, n = die();
  if (S.hp <= S.maxHp * 0.4 && S.bag.lotus > 0) useInstant('lotus');
  const acts = actionsFor(e).filter(a => !a.need || a.need());
  if (e.type === 'market') {
    const buy = acts.find(a => a.item && S.jade - ITEMS[a.item].cost >= MARKET_RESERVE && S.bag[a.item] < MAX_STACK);
    return { a: buy || acts.find(a => a.id === 'pass'), it: null };
  }
  const items = [null, ...Object.keys(S.bag).filter(k => !ITEMS[k].instant && S.bag[k] > 0)];
  const urgent = e.boss || S.hp < S.maxHp * 0.5;
  let best = null;
  for (const a of acts) for (const it of items) {
    if (a.T <= 0 && it) continue;
    let sc = a.T <= 0 ? a.score(0, true) : expect(n, it, a.T, a.score);
    if (it) sc -= ITEMS[it].cost * (urgent ? 0.05 : 0.2);
    if (!best || sc > best.sc) best = { a, it, sc };
  }
  return best;
}

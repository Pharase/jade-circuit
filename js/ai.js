// Auto decide: pick the choice and item with the best expected outcome.
import { G } from './state.js';
import { DICE } from './config.js';
import { ITEMS } from './items.js';
import { WEAPONS } from './weapons.js';
import { chance, scaleB } from './dice.js';
import { onBelt } from './inventory.js';
import { steer } from './personality.js';
import { rollDie } from './curses.js';
import { choicesFor } from './map.js';
import { statBonus, useInstant } from './status.js';
import { likes } from './habits.js';

export function aiPick() {
  const S = G.S, n = DICE[rollDie(S)];
  if (S.bag.lotus > 0 && onBelt(S, 'lotus') && (S.health < 40 || (S.sick.length && S.health < 75))) useInstant('lotus');
  const cs = choicesFor().filter(c => !c.need || c.need(S));
  if (G.event?.def.shop === 'weapons') {
    const best = cs.filter(c => c.weapon && S.jade - WEAPONS[c.weapon].price >= 20).sort((a, c) => WEAPONS[c.weapon].price - WEAPONS[a.weapon].price)[0];
    const cur = WEAPONS[S.weapon]?.price || 0;
    return { c: best && WEAPONS[best.weapon].price > cur ? best : cs[cs.length - 1], it: null };
  }
  if (G.event?.def.shop) {
    const buy = cs.find(c => c.item && S.bag[c.item] < 2 && S.jade - ITEMS[c.item].cost >= 15);
    return { c: buy || cs[cs.length - 1], it: null };
  }
  // only dice items on the belt can be used
  const items = [null, ...Object.keys(S.bag).filter(k => !ITEMS[k].instant && S.bag[k] > 0 && onBelt(S, k))];
  // personality narrows and colours the choice (a reckless madman mostly skips choices that need thinking)
  const { list, bonus } = steer(S, cs);
  let best = null;
  for (const c of list) for (const it of items) {
    if (c.T <= 0 && it) continue;
    let sc;
    if (c.T <= 0) sc = c.ai ?? 0.5;
    else {
      const p = chance(n, it, c.T - scaleB(statBonus(c.stat), S));
      sc = p * (c.ai ?? 1) - (1 - p) * (c.risk ?? 1);
      if (it) sc -= ITEMS[it].cost * 0.03 * (p > 0.9 ? 3 : 1);
    }
    sc += likes(S, c) * 0.6 + bonus(c) * 0.6 + Math.random() * 0.4 * Math.max(1, c.ai ?? 1);
    if (!best || sc > best.sc) best = { c, it, sc };
  }
  return best;
}

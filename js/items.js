// Items. A roll item changes a die result:
//   rolls: how many dice it throws (default 1)
//   value(raw, n): the final result from the raw dice
//   note(raw, n, v): the line shown under the die
// An instant item has instant: true and use() instead.
// To add an item: add an entry here and a starting count in START.bag (config.js).
import { health, cure } from './status.js';

export const ITEMS = {
  pill: {
    name: 'Qi Pill', cost: 15, desc: '+3 to the roll',
    value: ([a]) => a + 3,
    note: ([a]) => `Qi Pill: ${a} + 3`,
  },
  eye: {
    name: 'Cyber Eye', cost: 30, desc: 'Roll twice, keep the higher', rolls: 2,
    value: ([a, b]) => Math.max(a, b),
    note: ([a, b]) => `Cyber Eye: ${a} and ${b}`,
  },
  tali: {
    name: 'Iron Talisman', cost: 25, desc: 'Roll can’t fall below half the die',
    value: ([a], n) => Math.max(a, Math.ceil(n / 2)),
    note: ([a], n, v) => (v > a ? `Talisman lifts ${a} to ${v}` : 'Talisman held'),
  },
  mirror: {
    name: 'Mirror Coin', cost: 35, desc: 'A low roll flips to its mirror face',
    value: ([a], n) => Math.max(a, n + 1 - a),
    note: ([a], n, v) => (v > a ? `Mirror flips ${a} to ${v}` : `Mirror kept ${a}`),
  },
  chip: {
    name: 'Overclock Chip', cost: 60, desc: 'Doubles the roll',
    value: ([a]) => a * 2,
    note: ([a]) => `Overclock: ${a} × 2`,
  },
  lotus: {
    name: 'Lotus Elixir', cost: 20, desc: 'Cures one sickness and heals 25 health', instant: true,
    use: () => { cure(); health(25, 'The lotus elixir warms your blood.'); },
  },
};

export const rollItems = () => Object.keys(ITEMS).filter(k => !ITEMS[k].instant);

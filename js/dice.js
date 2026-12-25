// Dice maths: exact odds for any die and item, and the actual roll.
import { ITEMS } from './items.js';

const cache = new Map();
// A bigger die reaches further, but its reach grows more slowly than its size:
// d6 rolls 1-6, d20 rolls 1-15, d100 rolls 1-49. Stats, arts and gear make up the rest.
export const REACH_POWER = 0.75;
export const faces = n => (n <= 6 ? n : Math.round(6 * Math.pow(n / 6, REACH_POWER)));

// All possible final results as [value, probability]
export function outcomes(n, it) {
  const key = n + '|' + (it || '');
  if (cache.has(key)) return cache.get(key);
  const I = it ? ITEMS[it] : null, k = I?.rolls || 1, val = I?.value || (r => r[0]);
  const m = new Map(), p = 1 / Math.pow(n, k);
  const walk = arr => {
    if (arr.length === k) { const v = val(arr, n); m.set(v, (m.get(v) || 0) + p); return; }
    for (let r = 1; r <= n; r++) walk([...arr, r]);
  };
  walk([]);
  const out = [...m];
  cache.set(key, out);
  return out;
}

export const chance = (n, it, T) => (T <= 0 ? 1 : outcomes(n, it).reduce((s, [v, p]) => s + (v >= T ? p : 0), 0));
export const expect = (n, it, T, f) => outcomes(n, it).reduce((s, [v, p]) => s + p * f(v, v >= T), 0);

export function roll(n, it) {
  const I = it ? ITEMS[it] : null;
  const raw = Array.from({ length: I?.rolls || 1 }, () => 1 + Math.floor(Math.random() * n));
  const v = I ? I.value(raw, n) : raw[0];
  return { raw, v, note: I ? I.note(raw, n, v) : '' };
}

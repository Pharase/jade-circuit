// Dice maths: exact odds for any die and item, and the actual roll.
import { ITEMS } from './items.js';
import { DICE, TARGET_POWER } from './config.js';

const cache = new Map();
// Rolls use the whole die. Targets and your stat bonus are set for a d6 and grow with the die you own,
// more slowly than the die (× (n/6)^TARGET_POWER), so a bigger die helps a little, not a lot.
// A curse can make you roll a smaller die than the one you own; targets still follow the one you own.
export const dieScale = S => Math.pow(DICE[S?.die ?? 1] / 6, TARGET_POWER);
export const scaleT = (T, S) => (T <= 0 ? T : Math.max(1, Math.round(T * dieScale(S))));
export const scaleB = (v, S) => Math.round(v * dieScale(S));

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

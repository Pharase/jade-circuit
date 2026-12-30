// Saving: the life saves itself to this browser every year and after each event.
const KEY = 'jadecircuit.save.v2';
import { G, fresh } from './state.js';
import { fixGear } from './inventory.js';

export function save() {
  if (!G.S || G.mode === 'title') return;
  try { localStorage.setItem(KEY, JSON.stringify(G.S)); G.hooks.saved(); } catch (e) {}
}
// a saved life you can go on living
export function hasSave() {
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(d && d.v === 2 && d.health > 0 && !d.ending && !d.dead); } catch (e) { return false; }
}
// any saved life, still going or ended (the title page shows Continue for either)
export function anySave() {
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(d && d.v === 2); } catch (e) { return false; }
}
export function loadSave() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && d.v === 2) {
      if (!d.diceV && d.die === 5) d.die = 8;   // old saves: d100 moved from slot 5 to slot 8
      if ((d.diceV || 0) < 3) d.die += 1;   // the d4 was added in front of the d6
      d.diceV = 3;
      if (d.stats && d.stats.agi == null) { d.stats.agi = Math.round((d.stats.body || 0) * 0.8); d.stats.lore = Math.round((d.stats.mind || 0) * 0.8); }   // six stats since 2.0
      return fixGear(Object.assign(fresh({ species: d.species }), d));
    }
  } catch (e) {}
  return null;
}
export function clearSave() { try { localStorage.removeItem(KEY); } catch (e) {} }
export function saveAchievements() { try { localStorage.setItem('jadecircuit.ach', JSON.stringify(G.ach)); } catch (e) {} }

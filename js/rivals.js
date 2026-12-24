// Rivals: three people born around the same time as you, who live their own lives.
// Each year they train, choose paths, sometimes fall to darkness, and grow toward your strength;
// some die young, in duels, sickness or tribulations, and you hear of it. You meet them in events.
//   power: roughly comparable to your own (power(S) below)
import { G, randomName } from './state.js';
import { SPECIES } from './species.js';
import { b, cat } from './i18n.js';
import { pick } from './util.js';

const PATHS = ['cultivator', 'wizard', 'scientist', 'mortal', 'demonic'];
export const RIVAL_PATH = { cultivator: b('cultivator', 'ผู้บำเพ็ญ'), wizard: b('wizard', 'จอมเวท'), scientist: b('scientist', 'นักวิทยาศาสตร์'), mortal: b('merchant', 'พ่อค้า'), demonic: b('demonic cultivator', 'ผู้บำเพ็ญมาร') };
// Your own strength, to measure rivals against
export const power = S => Object.values(S.stats).reduce((a, v) => a + v, 0) + Object.values(S.skills || {}).reduce((a, v) => a + v * 6, 0) + (S.rank || 0) * 15;

export function makeRivals(S) {
  const sp = Object.keys(SPECIES).filter(k => SPECIES[k].start !== false);
  S.rivals = [0, 1, 2].map(() => ({ name: randomName(), species: pick(sp), path: 'mortal', power: 30 + Math.random() * 20, alive: true, met: 0, life: 70 + Math.random() * 60 + (SPECIES[sp[0]]?.years || 0), mood: 0 }));
  for (const r of S.rivals) r.life = 70 + Math.random() * 70 + (SPECIES[r.species]?.years || 0) * (0.5 + Math.random() * 0.5);
}
// One year in each rival's life. Returns news worth telling, if any
export function rivalYear(S) {
  if (!S.rivals) makeRivals(S);
  const news = [], you = power(S);
  for (const r of S.rivals) {
    if (!r.alive) continue;
    if (S.age >= 15 && r.path === 'mortal' && Math.random() < 0.08) { r.path = pick(PATHS); news.push(cat(r.name, b(' became a ', ' กลายเป็น'), RIVAL_PATH[r.path], '.')); }
    // they grow toward you, with luck either way
    r.power = Math.max(10, r.power + (you - r.power) * 0.06 + (Math.random() - 0.4) * 6 + (r.path === 'mortal' ? 0 : 1.5));
    if (r.path === 'cultivator' && Math.random() < 0.02) { r.life += 60; news.push(cat(r.name, b(' broke through to a higher realm and will live much longer.', ' ทะลวงสู่ขั้นที่สูงขึ้นและจะมีอายุยืนยาวขึ้นมาก'))); }
    if (r.path !== 'demonic' && Math.random() < 0.006) { r.path = 'demonic'; news.push(cat(r.name, b(' fell to the demonic path.', ' ตกสู่วิถีมาร'))); }
    // they can die before you
    const risk = (S.age > r.life ? 0.25 : 0) + (r.path === 'demonic' ? 0.02 : 0.008);
    if (Math.random() < risk) { r.alive = false; r.died = Math.floor(S.age); news.push(cat(r.name, S.age > r.life ? b(' died of old age.', ' ตายด้วยความชรา') : pick([b(' died in a duel.', ' ตายในการประลอง'), b(' was lost to a tribulation.', ' สิ้นชีพในทัณฑ์สวรรค์'), b(' died of a fever.', ' ตายด้วยไข้')]))); }
  }
  return news;
}
export const livingRivals = S => (S.rivals || []).filter(r => r.alive);

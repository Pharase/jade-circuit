// Markets, the black market and auctions. What a market sells depends on where it is:
// sects sell manuals and pills, the neon city sells chrome, haunted towns sell wards, heaven sells long life.
// The black market (in the slums, the haunted lands and the Dark Lands) sells forbidden things cheaply,
// with a chance of a fake or a guard's fine. Stock changes every few years.
// To change what a region sells: edit STOCK. Prices: an item's value times the region's markup.
import { G, say } from './state.js';
import { jade, curse } from './status.js';
import { INV, gain, invCount, INV_MAX, wornWith } from './inventory.js';
import { cursePrice } from './curses.js';
import { PLACE } from './world.js';
import { b, cat } from './i18n.js';

export const STOCK = {
  plains: ['herbPoultice', 'redPotion', 'ginseng', 'calmTea', 'joyPill', 'leather', 'silkRobe', 'luckyCoin', 'bambooHat', 'strawSandals', 'rattanShield', 'book_ironBody', 'book_silverTongue', 'jadeDew', 'scr_willowShadow'],
  sects: ['redPotion', 'boneMend', 'spiritPill', 'sagePill', 'tigerBone', 'marrowPill', 'taoistRobe', 'jadePendant', 'jadeHairpin', 'clothLeggings', 'ironFan', 'book_cloudStep', 'book_flowingPalm', 'book_swordHeart', 'book_turtleBreath', 'book_nineDragons', 'windPill', 'inkPill', 'insightPill', 'scr_spearWheel', 'scr_thunderPalm', 'scr_goldenBell'],
  forest: ['herbPoultice', 'springWater', 'ginseng', 'calmTea', 'roseDew', 'foxCharm', 'joyPill', 'book_turtleBreath', 'jadeDew', 'dreamIncense', 'scr_arrowRain'],
  peaks: ['greaterPotion', 'peach', 'longPill', 'marrowPill', 'cloudRobe', 'windBoots', 'heartLantern', 'book_xianArt', 'book_arcaneSight', 'purityPill', 'foundationPill', 'scr_heavenGate', 'nineTurn'],
  neon: ['medGel', 'nanoShot', 'nanoWeave', 'neuralCrown', 'cyberVisor', 'servoLegs', 'sagePill', 'joyPill', 'book_hackDeck', 'book_nanoReflex', 'neuralStim', 'vigorPill', 'scr_circuitSutra'],
  coast: ['redPotion', 'roseDew', 'ginseng', 'ironMail', 'luckyCoin', 'memoryLocket', 'book_silverTongue', 'dreamIncense', 'vigorPill', 'scr_fanWind'],
  west: ['boneMend', 'tigerBone', 'ironMail', 'dragonScale', 'ironHelm', 'ironGreaves', 'calmTea', 'book_nineDragons', 'windPill', 'vigorPill', 'scr_spearWheel'],
  haunt: ['springWater', 'exorcism', 'wardCharm', 'ghostLantern', 'bronzeMirror', 'calmTea', 'memoryLocket', 'book_arcaneSight', 'purityPill', 'dreamIncense', 'scr_mirrorMind'],
  dark: ['demonMask', 'tigerBone', 'exorcism', 'marrowPill', 'bloodLotus', 'scr_bloodBoil'],
  heaven: ['lotusElixir', 'greaterPotion', 'peach', 'longPill', 'heartLantern', 'cloudRobe', 'starSeal', 'phoenixCrown', 'book_xianArt', 'phoenixAsh', 'foundationPill', 'nineTurn', 'scr_heavenGate'],
};
const MARKUP = { plains: 1.1, sects: 1.25, forest: 1.1, peaks: 1.5, neon: 1.3, coast: 1.15, west: 1.2, haunt: 1.3, dark: 1.4, heaven: 1.6 };
const BLACK = ['book_necromancy', 'book_heartDevour', 'demonMask', 'longPill', 'nanoShot', 'starSeal', 'dragonScale', 'memoryLocket', 'book_xianArt', 'heartLantern', 'bloodLotus', 'starMarrow', 'scr_bloodBoil', 'nineTurn'];
const BLACK_AT = ['lower_slums', 'ghost_village', 'bone_pagoda', 'demon_gate', 'blood_wastes', 'neon_docks', 'buried_tomb'];

const region = S => PLACE[S.place]?.region || 'plains';
// A stable shuffle for this place and this stretch of years, so stock does not change on every look
function seeded(list, seed, n) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return [...list].map((x, i) => [x, ((h ^ (i * 2654435761)) >>> 0) % 1000]).sort((a, c) => a[1] - c[1]).slice(0, n).map(x => x[0]);
}
export const hasMarket = S => S.age >= 10 && !!STOCK[region(S)];
export const hasBlack = S => S.age >= 16 && (BLACK_AT.includes(S.place) || ['dark', 'haunt'].includes(region(S)));
export function marketStock(S = G.S) {
  const r = region(S), list = STOCK[r] || STOCK.plains;
  // myth and impossible things are never sold in a market
  return seeded(list.filter(k => INV[k]?.tier < 5), S.place + ':' + Math.floor(S.age / 4), 6).filter(k => INV[k]).map(k => ({ id: k, price: Math.round(INV[k].value * (MARKUP[r] || 1.2) * cursePrice(S)) }));
}
export function blackStock(S = G.S) {
  return seeded(BLACK.filter(k => INV[k]?.tier < 5), 'black:' + S.place + ':' + Math.floor(S.age / 3), 4).filter(k => INV[k]).map(k => ({ id: k, price: Math.round(INV[k].value * 0.75 * cursePrice(S)) }));
}
// On auto: now and then buy what you need here (low spirit, a manual for an art you have, long life)
export function autoShop(S = G.S) {
  if (!hasMarket(S) || S.jade < 150 || Math.random() > 0.25) return;
  const want = marketStock(S).filter(x => S.jade - x.price >= 60).sort((a, c) => score(S, c.id) - score(S, a.id))[0];
  if (want && score(S, want.id) > 0) buy(want.id, want.price);
}
const score = (S, id) => {
  const I = INV[id];
  if (I.art) return (S.skills[I.art] || 0) < 5 ? 2 + (S.skills[I.art] ? 1 : 0) : -1;
  if (id === 'joyPill' || id === 'heartLantern') return (S.spirit ?? 70) < 60 ? 4 : 0;
  if (id === 'longPill' || id === 'peach') return 3;
  if (id === 'memoryLocket') return S.age > 150 && !wornWith(S, 'anchor') ? 3 : 0;
  if (I.kind === 'gear') { const cur = INV[S.gear[I.slot]], val = x => Object.values(x?.bonus || {}).reduce((a, v) => a + v, 0); return !(S.inv[id] > 0) && val(I) > val(cur) ? 1 : -1; }
  return 0;
};
export function buy(id, price, black = false) {
  const S = G.S;
  if (S.jade < price || invCount(S) >= INV_MAX) return false;
  jade(-price);
  if (black) {
    const r = Math.random();
    if (r < 0.1) { say(b('It was a fake. The seller is long gone.', 'มันเป็นของปลอม คนขายหายไปนานแล้ว')); return true; }
    if (r < 0.18) { jade(-Math.min(S.jade, 40)); say(b('A guard saw the trade and fined you 40 jade, but you kept the goods.', 'ยามเห็นการซื้อขายและปรับคุณ 40 หยก แต่คุณยังได้ของไว้')); }
    else if (r < 0.24) curse('black_cat', b('The goods carried a curse.', 'สินค้านั้นติดคำสาปมาด้วย'));
  }
  gain(id);
  return true;
}

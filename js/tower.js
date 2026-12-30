// The Tower of World's End: 1,000 floors that you climb one floor at a time, for one energy each.
//   Most floors hold a monster of the tower's height (lands get harder every 100 floors).
//   Every 10th floor is a warden (a boss) with loot; every 5th is a training hall; every 7th a trial of the mind.
//   Every 100 floors gives a great reward, and the 1,000th floor gives the greatest of all.
//   Going in costs one energy; inside you climb floor after floor, a month passing for each, until you
//   choose to leave or a defeat throws you out, hurt. You keep the floors you have cleared.
//   When you are far stronger than the next floors, one climb clears up to five of them.
// To change a reward: edit MILESTONES. To change how hard it is: edit floorLevel.
import { G, say, remember } from './state.js';
import { health, jade, loot, moreYears, gainWeapon, yearTick } from './status.js';
import { openEvent } from './map.js';
import { gain, findLoot } from './inventory.js';
import { gainXp, level, STATS } from './growth.js';
import { MONSTERS, BY_LAND } from './monsters.js';
import { b, cat } from './i18n.js';

export const FLOORS = 1000;
const LANDS = ['plains', 'forest', 'coast', 'sects', 'west', 'neon', 'peaks', 'haunt', 'dark', 'heaven'];
const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; return h >>> 0; };
export const tower = (S = G.S) => (S.tower ||= { floor: 0, best: 0, inside: false });
export const inTower = (S = G.S) => !!S.tower?.inside;
export const kindOf = f => f % 10 === 0 ? 'warden' : f % 10 === 5 ? 'hall' : f % 10 === 7 ? 'trial' : 'fight';
// a floor's level: about one level every eight floors, wardens a little more, every hundredth floor much more
export const floorLevel = f => 1 + Math.floor(f * 0.12) + (f % 10 === 0 ? 3 : 0) + (f % 100 === 0 ? 6 : 0);
const dcOf = L => Math.round(4 + L * 0.5);
// the monster that waits on a floor: the land climbs with the tower, wardens are the land's strongest
export function floorMonster(f) {
  const land = LANDS[Math.min(9, Math.floor((f - 1) / 100))], list = BY_LAND[land];
  return f % 10 === 0 ? list[10 + hash(f) % 5] : list[hash(f) % 10];
}
// the great rewards every hundred floors
const MILESTONES = {
  100: { text: b('+5 years of life and a rare find', 'อายุขัย +5 ปี และของหายาก'), give: S => { moreYears(5); findLoot(S, 2); } },
  200: { text: b('The Thunderstorm bow', 'ธนูพายุอัสนี'), give: () => gainWeapon('stormBow') },
  300: { text: b('+10 years and 2 points to spend', 'อายุขัย +10 ปี และแต้มให้แจก 2'), give: S => { moreYears(10); S.points = (S.points || 0) + 2; } },
  400: { text: b('The Void-silk whip', 'แส้ไหมสุญตา'), give: () => gainWeapon('voidWhip') },
  500: { text: b('Two nine-turn golden pills', 'ยาทองเก้ารอบ 2 เม็ด'), give: () => gain('nineTurn', 2) },
  600: { text: b('Phoenix-ash and foundation pills', 'ยาเถ้าหงส์และยาสร้างรากฐาน'), give: () => { gain('phoenixAsh', 3); gain('foundationPill', 2); } },
  700: { text: b('+25 years of life', 'อายุขัย +25 ปี'), give: () => moreYears(25) },
  800: { text: b("The World's End Scripture", 'คัมภีร์สิ้นโลกา'), give: () => gain('scr_endlessTower') },
  900: { text: b('+30 years and 4 points to spend', 'อายุขัย +30 ปี และแต้มให้แจก 4'), give: S => { moreYears(30); S.points = (S.points || 0) + 4; } },
  1000: { text: b("World's End Edge, +100 years and 100,000 jade", 'กระบี่สิ้นโลกา อายุขัย +100 ปี และหยก 100,000'), give: S => { gainWeapon('worldsEnd'); moreYears(100); jade(100000); } },
};
export const nextMilestone = (S = G.S) => { const f = tower(S).floor; const m = (Math.floor(f / 100) + 1) * 100; return m <= FLOORS ? { floor: m, ...MILESTONES[m] } : null; };
export const towerDone = (S = G.S) => tower(S).floor >= FLOORS;

// what clearing a floor gives
function clear(S, f, stat) {
  const T = tower(S), L = floorLevel(f);
  T.floor = Math.max(T.floor, f); T.best = Math.max(T.best || 0, T.floor);
  gainXp(stat, 6 + L * 2); jade(L * 3);
  if (f % 10 === 0) findLoot(S, Math.floor(f / 250));
  const M = MILESTONES[f];
  if (M) { M.give(S); remember(cat(b('You clear floor ', 'คุณผ่านชั้น '), String(f), b(" of the Tower of World's End: ", ' ของหอคอยสิ้นโลกา: '), M.text, '.')); G.cut = { kind: f === FLOORS ? 'victory' : 'rank', title: cat(b('Floor ', 'ชั้น '), String(f)), sub: M.text, t: 0, dur: S.speed >= 10 ? 1.6 : 3.4 }; }
  else say(cat(b('Floor ', 'ชั้น '), String(f), b(' cleared.', ' ผ่านแล้ว')));
  passMonth(S);
  // you stay inside: the next thing is a breath on the stairs, then the next floor if you climb on
  if (T.inside && G.mode !== 'dead') G.after = () => { if (G.mode === 'live' && T.inside) openEvent(restEvent(S)); };
}
// a month passes for each floor; a new year brings its usual changes
function passMonth(S) { const y = Math.floor(S.age); S.age += 1 / 12; if (Math.floor(S.age) > y && G.mode !== 'dead') yearTick(); }
export function leaveTower(S = G.S, why) { tower(S).inside = false; if (why) say(why); }
// between floors: climb on, or leave with what you have
export function restEvent(S = G.S) {
  const T = tower(S), f = T.floor + 1, my = level(S);
  if (T.floor >= FLOORS) { T.inside = false; return null; }
  const kind = kindOf(f), L = floorLevel(f), mon = (kind === 'fight' || kind === 'warden') ? MONSTERS[floorMonster(f)]?.name : null;
  const KIND = { fight: b('a monster', 'สัตว์ประหลาด'), warden: b('the warden', 'ผู้พิทักษ์'), hall: b('a training hall', 'ห้องฝึก'), trial: b('a trial of the mind', 'บททดสอบปัญญา') };
  return { id: 'act_tower_rest', age: [0, 99999], sprite: 'orb', scene: S.place, title: cat(b('Stairs to floor ', 'บันไดสู่ชั้น '), String(f)),
    text: cat(b('You catch your breath on the stairs. Health ', 'คุณพักหายใจบนบันได สุขภาพ '), String(Math.round(S.health)), b('. Above waits ', ' ข้างบนมี'), KIND[kind], mon ? cat(' · ', mon) : '', b(' (level ', ' (เลเวล '), String(L), b(', you are ', ' คุณอยู่เลเวล '), String(my), b(').', ')')),
    choices: [
      { label: b('Climb on', 'ปีนต่อ'), info: cat(b('Floor ', 'ชั้น '), String(f)), T: 0, ai: S.health > 45 && L <= my + 8 ? 1.4 : 0.2, win: () => { G.after = () => { if (G.mode === 'live' && T.inside) openEvent(floorEvent(S)); }; } },
      { label: b('Leave the tower', 'ออกจากหอคอย'), info: b('Keep what you have won', 'เก็บสิ่งที่ได้มา'), T: 0, ai: S.health > 45 && L <= my + 8 ? 0.3 : 1.4, win: () => leaveTower(S, cat(b('You leave the tower after floor ', 'คุณออกจากหอคอยหลังชั้น '), String(T.floor), '.')) },
    ] };
}
// when you are far stronger, the floors after it fall quickly too
function sweep(S, stat) {
  const T = tower(S); let n = 0;
  while (n < 4 && T.floor < FLOORS) { const f = T.floor + 1; if (MILESTONES[f] || kindOf(f) !== 'fight' || floorLevel(f) > level(S) - 10) break; T.floor = f; T.best = Math.max(T.best || 0, f); gainXp(stat, 3 + floorLevel(f)); n++; }
  if (n) say(cat(b('You sweep through ', 'คุณกวาดผ่านอีก '), String(n), b(' more floors.', ' ชั้น')));
}
const thrown = (S, f, L) => { tower(S).inside = false; passMonth(S); const gap = Math.max(0, L - level(S)); health(-(8 + gap * 2), cat(b('You are thrown out of the tower from floor ', 'คุณถูกเหวี่ยงออกจากหอคอยที่ชั้น '), String(f), '.')); };

// the event of the next floor
export function enterTower(S = G.S) { tower(S).inside = true; return floorEvent(S); }
export function floorEvent(S = G.S) {
  const T = tower(S), f = T.floor + 1, L = floorLevel(f), my = level(S), kind = kindOf(f), dc = dcOf(L);
  const head = cat(b("Tower of World's End · floor ", 'หอคอยสิ้นโลกา · ชั้น '), String(f));
  const ev = (sprite, text, choices) => ({ id: 'act_tower', lvl: L, boss: kind === 'warden', age: [0, 99999], sprite, scene: S.place, title: cat(head, kind === 'warden' ? b(' · warden', ' · ผู้พิทักษ์') : ''), text, choices });
  if (kind === 'hall') {
    const weak = STATS.slice().sort((a, c) => S.stats[a] - S.stats[c])[0], focus = S.focus || 'body';
    return ev('master', b('A quiet hall with training posts and a waterfall of qi. Masters long gone left their marks on the walls.', 'ห้องโถงเงียบสงบมีหลักฝึกและน้ำตกแห่งปราณ ปรมาจารย์ที่จากไปนานแล้วทิ้งร่องรอยไว้บนผนัง'), [
      { label: b('Train what you focus on', 'ฝึกด้านที่ตั้งใจ'), check: { stat: focus, dc: 'medium' }, ai: 1.1, win: () => { gainXp(focus, 20 + L * 2); clear(S, f, focus); }, lose: () => { gainXp(focus, 8 + L); clear(S, f, focus); } },
      { label: b('Train your weakest side', 'ฝึกด้านที่อ่อนที่สุด'), check: { stat: weak, dc: 'medium' }, ai: 1, win: () => { gainXp(weak, 24 + L * 2); clear(S, f, weak); }, lose: () => { gainXp(weak, 10 + L); clear(S, f, weak); } },
    ]);
  }
  if (kind === 'trial') return ev('orb', b('The door is sealed by a riddle carved in old script, and the floor tiles shift under your feet.', 'ประตูถูกผนึกด้วยปริศนาที่สลักด้วยอักษรโบราณ และพื้นกระเบื้องเลื่อนไปมาใต้เท้าคุณ'), [
    { label: b('Read the old script', 'อ่านอักษรโบราณ'), check: { stat: 'lore', dc }, ai: 1, risk: 0.6, win: () => { clear(S, f, 'lore'); loot(); }, lose: () => thrown(S, f, L) },
    { label: b('Work out the pattern', 'หาแบบแผนของมัน'), check: { stat: 'mind', dc }, ai: 1, risk: 0.6, win: () => { clear(S, f, 'mind'); loot(); }, lose: () => thrown(S, f, L) },
  ]);
  const id = floorMonster(f), M = MONSTERS[id], name = M?.name || b('a beast', 'สัตว์ร้าย');
  const text = cat(kind === 'warden' ? b('The warden of this floor rises: ', 'ผู้พิทักษ์ชั้นนี้ลุกขึ้น: ') : b('Something waits on this floor: ', 'บางสิ่งรออยู่บนชั้นนี้: '), name, b(' (level ', ' (เลเวล '), String(L), b(', you are ', ' คุณอยู่เลเวล '), String(my), b(').', ')'));
  const fightOpt = (label, stat, extra) => ({ label, check: { stat, dc: dc + extra }, fight: true, ai: 1 + (my - L) * 0.05, risk: 1 + Math.max(0, L - my) * 0.1,
    win: () => { clear(S, f, stat); if (kind !== 'warden') sweep(S, stat); }, lose: () => { thrown(S, f, L); gainXp(stat, 2 + L * 0.5); } });
  return ev(id, text, [fightOpt(b('Fight it head on', 'สู้ซึ่งหน้า'), 'body', 0), fightOpt(b('Strike with qi', 'โจมตีด้วยปราณ'), 'qi', 1)]);
}

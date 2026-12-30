// Good and evil. Every choice you make nudges your virtue (คุณธรรม) between -100 (a demon in human skin)
// and +100 (a saint). Kind, generous choices raise it; cruel, dark ones lower it, and corruption of the
// heart drags it down too. People lean one way or the other as well, and they treat you by it:
// those on your side greet you warmly, charge you less and pay you more; those on the other side
// keep their guard up, charge more, and at the extremes will not give you work at all.
//   virtue(S): your standing now, -100..100       standing(S): its name and colour
//   moralOf(c): how much a choice moves it         shiftVirtue(S, n): move it
//   leanOf(p): +1 righteous, 0 plain, -1 wicked    attitude(p, S): 'ally', 'foe' or 'plain'
import { G, say } from './state.js';
import { traitsOf } from './habits.js';
import { b, cat } from './i18n.js';

const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
export const virtue = S => clamp(Math.round((S.virtue || 0) - (S.corruption || 0) * 0.4), -100, 100);
export const STANDING = [
  [60, 'saint', b('Saint', 'นักบุญ'), '#9fe8ff'],
  [20, 'righteous', b('Righteous', 'ฝ่ายธรรมะ'), '#3fe0a8'],
  [-19, 'plain', b('Neutral', 'เป็นกลาง'), '#c8d0e0'],
  [-59, 'wicked', b('Wicked', 'ฝ่ายอธรรม'), '#ff9a5a'],
  [-101, 'demonic', b('Demonic', 'มารร้าย'), '#ff4d6d'],
];
export const standing = S => STANDING.find(r => virtue(S) >= r[0]);
export const side = S => { const v = virtue(S); return v >= 20 ? 1 : v <= -20 ? -1 : 0; };

// a choice can say how good or evil it is (virtue: n); otherwise its words and nature tell
export function moralOf(c) {
  if (c.virtue != null) return c.virtue;
  const t = traitsOf(c); let v = 0;
  if (t.kind > 0) v += 2;
  if (t.kind < 0) v -= 3;
  if (t.dark > 0) v -= 2;
  return v;
}
export function shiftVirtue(S, n) {
  if (!n) return;
  const before = side(S);
  S.virtue = clamp((S.virtue || 0) + n, -100, 100);
  S.virtueHi = Math.max(S.virtueHi || 0, virtue(S)); S.virtueLo = Math.min(S.virtueLo || 0, virtue(S));
  const after = side(S);
  if (after > before) say(after > 0 ? b('People start to speak of you as a righteous soul.', 'ผู้คนเริ่มพูดถึงคุณว่าเป็นคนฝ่ายธรรมะ') : b('Your dark name begins to fade.', 'ชื่อเสียงด้านมืดของคุณเริ่มจางลง'));
  else if (after < before) say(after < 0 ? b('Whispers spread: you walk the wicked road.', 'มีข่าวลือแพร่ไปว่าคุณเดินบนเส้นทางอธรรม') : b('Your good name is not what it was.', 'ชื่อเสียงดีงามของคุณไม่เหมือนเดิมแล้ว'));
}

// ---- how people lean ----
const GOOD_PLACES = new Set(['stone_bell', 'azure_sword', 'heavenly_peak', 'beggars_hall', 'jade_spring', 'celestial_stairs', 'peach_garden', 'palace_clouds', 'floating_isles', 'tea_terraces', 'bell_town']);
const EVIL_PLACES = new Set(['moonshadow', 'pirate_isle', 'hex_lab', 'zaibatsu', 'bone_pagoda', 'buried_tomb', 'lower_slums']);
export function leanOf(p) {
  if (!p) return 0;
  const role = p.npc?.role;
  if (role === 'demon' || role === 'darklord' || p.region === 'dark' || EVIL_PLACES.has(p.id)) return -1;
  if (role === 'monk' || role === 'healer' || role === 'spirit' || p.region === 'heaven' || GOOD_PLACES.has(p.id)) return 1;
  return 0;
}
export const LEAN_N = { 1: b('Righteous', 'ฝ่ายธรรมะ'), 0: b('Neither side', 'เป็นกลาง'), [-1]: b('Wicked', 'ฝ่ายอธรรม') };
export function attitude(p, S = G.S) {
  const a = leanOf(p), me = side(S);
  if (!a || !me) return 'plain';
  return a === me ? 'ally' : 'foe';
}
// prices and pay, by attitude
export const priceMul = (p, S = G.S) => ({ ally: 0.85, foe: 1.3, plain: 1 })[attitude(p, S)];
export const payMul = (p, S = G.S) => ({ ally: 1.3, foe: 0.7, plain: 1 })[attitude(p, S)];
// at the extremes, the other side will not hire you or give you tasks
export const refuses = (p, S = G.S) => attitude(p, S) === 'foe' && Math.abs(virtue(S)) >= 60;
export const cost = (p, n, S = G.S) => Math.max(1, Math.round(n * priceMul(p, S)));

// the line a person adds when they greet you
export function moralGreeting(p, S = G.S) {
  const a = attitude(p, S), lean = leanOf(p), me = side(S);
  if (a === 'ally' && me > 0) return virtue(S) >= 60 ? b('Your kindness is known even here. You honour us.', 'ความเมตตาของท่านเลื่องลือมาถึงที่นี่ ท่านให้เกียรติพวกเรา') : b('It is good to meet someone with a clean heart.', 'ดีใจที่ได้พบคนที่มีใจบริสุทธิ์');
  if (a === 'ally') return virtue(S) <= -60 ? b('Ha! The one the righteous fear. Welcome, friend.', 'ฮ่า! คนที่พวกฝ่ายธรรมะหวาดกลัว ยินดีต้อนรับสหาย') : b('You have the look of one of us.', 'ท่าทางเจ้าเป็นพวกเดียวกับเรา');
  if (a === 'foe' && lean > 0) return refuses(p, S) ? b('I know what you have done. I will not work with you.', 'ข้ารู้ว่าเจ้าทำอะไรไว้ ข้าจะไม่ร่วมงานกับเจ้า') : b('Your name is spoken with fear here. Behave yourself.', 'ที่นี่ผู้คนเอ่ยชื่อเจ้าด้วยความหวาดกลัว ทำตัวดี ๆ ล่ะ');
  if (a === 'foe') return refuses(p, S) ? b('A saint, here? Get out before my people see you.', 'นักบุญมาที่นี่หรือ ไปเสียก่อนที่ลูกน้องข้าจะเห็น') : b('Spare me your righteous airs.', 'เก็บท่าทีผู้ทรงธรรมของเจ้าไว้เถอะ');
  return null;
}

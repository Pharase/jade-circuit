// Martial arts and techniques. Each can be trained up to max level.
//   per: roll bonus for each stat, per level (rounded down)
//   years: lifespan added per level
//   corrupt: corruption added when you train it
// Events teach them with learn('id') and train them with train('id').
// To add an art: add an entry, then teach it in an event.
import { b } from './i18n.js';

export const SKILLS = {
  ironBody: { name: b('Iron Body', 'กายเหล็ก'), desc: b('Body rolls', 'การทอยกาย'), max: 5, per: { body: 1 } },
  cloudStep: { name: b('Cloud Step', 'ก้าวเมฆา'), desc: b('Body and Qi rolls', 'การทอยกายและปราณ'), max: 5, per: { body: 0.5, qi: 0.5 } },
  flowingPalm: { name: b('Flowing Palm', 'ฝ่ามือสายน้ำ'), desc: b('Body and Qi rolls', 'การทอยกายและปราณ'), max: 5, per: { body: 1, qi: 1 } },
  nineDragons: { name: b('Nine Dragons Fist', 'หมัดเก้ามังกร'), desc: b('Strong Body rolls', 'การทอยกายอย่างแรง'), max: 5, per: { body: 2 } },
  swordHeart: { name: b('Sword Heart', 'จิตกระบี่'), desc: b('Body rolls', 'การทอยกาย'), max: 5, per: { body: 1.5 } },
  turtleBreath: { name: b('Turtle Breathing', 'ลมหายใจเต่า'), desc: b('+5 years a level', 'อายุ +5 ปีต่อระดับ'), max: 5, per: {}, years: 5 },
  arcaneSight: { name: b('Arcane Sight', 'เนตรเวท'), desc: b('Mind and Qi rolls', 'การทอยปัญญาและปราณ'), max: 5, per: { mind: 1, qi: 0.5 } },
  necromancy: { name: b('Necromancy', 'วิชาปลุกศพ'), desc: b('Qi rolls', 'การทอยปราณ'), max: 5, per: { qi: 1.5 }, corrupt: 5 },
  silverTongue: { name: b('Silver Tongue', 'ลิ้นเงิน'), desc: b('Charm rolls', 'การทอยเสน่ห์'), max: 5, per: { charm: 1.5 } },
  hackDeck: { name: b('Neural Hack', 'แฮกประสาท'), desc: b('Mind rolls', 'การทอยปัญญา'), max: 5, per: { mind: 1.5 } },
  nanoReflex: { name: b('Nano Reflex', 'ปฏิกิริยานาโน'), desc: b('Every roll', 'ทุกการทอย'), max: 3, per: { body: 0.5, mind: 0.5, qi: 0.5, charm: 0.5 } },
  xianArt: { name: b('Immortal Arts', 'วิชาเซียน'), desc: b('+20 years a level, Qi rolls', 'อายุ +20 ปีต่อระดับ การทอยปราณ'), max: 5, per: { qi: 0.5 }, years: 20 },
  heartDevour: { name: b('Heart-Devouring Claw', 'กรงเล็บกลืนหัวใจ'), desc: b('Huge Body and Qi, darkens the heart', 'กายและปราณแรงมาก แต่ใจมืดลง'), max: 5, per: { body: 2, qi: 2 }, corrupt: 8 },
};

export const skillLevel = (S, id) => S.skills[id] || 0;
export const skillBonus = (S, stat) => Object.entries(S.skills).reduce((s, [id, lv]) => s + Math.floor((SKILLS[id]?.per?.[stat] || 0) * lv), 0);
export const skillYears = S => Object.entries(S.skills).reduce((s, [id, lv]) => s + (SKILLS[id]?.years || 0) * lv, 0);

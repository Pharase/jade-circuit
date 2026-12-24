// Curses: harm that stays with you until someone breaks it.
//   roll: added to rolls on a stat ('all' for every roll)
//   years: added to your lifespan (negative)
//   yearly: health, share of jade lost and corruption each year
//   comp: multiplies your comprehension of every art
//   mortal: an ageless being grows old and can die of age again
// Curses come from events (events/curses.js). Monks, the pure spring and the lotus rebirth break them.
// To add a curse: add an entry here and give it out with curse('id') in an event.
import { b } from './i18n.js';

export const CURSES = {
  black_cat: { name: b('Black-cat curse', 'คำสาปแมวดำ'), desc: b('−2 on every roll', 'ทุกการทอย −2'), roll: { all: -2 } },
  withering: { name: b('Withering curse', 'คำสาปเหี่ยวเฉา'), desc: b('−25 years of life, health fades each year', 'อายุขัย −25 ปี สุขภาพลดทุกปี'), years: -25, yearly: { health: -2 } },
  hungry_ghost: { name: b('Hungry ghost curse', 'คำสาปเปรตหิวโหย'), desc: b('A tenth of your jade vanishes every year', 'หยกหายไปหนึ่งในสิบทุกปี'), yearly: { jade: 0.1 } },
  blood_moon: { name: b('Blood moon curse', 'คำสาปจันทร์เลือด'), desc: b('Mind rolls −3, the heart darkens every year', 'การทอยปัญญา −3 ใจมืดลงทุกปี'), roll: { mind: -3 }, yearly: { corrupt: 3 } },
  solitude: { name: b('Curse of solitude', 'คำสาปความโดดเดี่ยว'), desc: b('Charm rolls −4', 'การทอยเสน่ห์ −4'), roll: { charm: -4 } },
  sealed: { name: b('Sealed meridians', 'คำสาปผนึกเส้นลมปราณ'), desc: b('Qi rolls −3, half comprehension of every art', 'การทอยปราณ −3 ความเข้าใจในวิชาเหลือครึ่ง'), roll: { qi: -3 }, comp: 0.5 },
  setting_sun: { name: b('Curse of the setting sun', 'คำสาปตะวันลับ'), desc: b('Your endless life ends: you age and can die of old age', 'ชีวิตไร้สิ้นสุดสิ้นลง คุณแก่และตายด้วยความชราได้'), mortal: true },
};

const list = S => (S.curses || []).filter(id => CURSES[id]);
export const cursed = (S, id) => list(S).includes(id);
export const curseRoll = (S, stat) => list(S).reduce((s, id) => s + (CURSES[id].roll?.all || 0) + (CURSES[id].roll?.[stat] || 0), 0);
export const curseYears = S => list(S).reduce((s, id) => s + (CURSES[id].years || 0), 0);
export const curseComp = S => list(S).reduce((s, id) => s * (CURSES[id].comp || 1), 1);
export const mortalBound = S => list(S).some(id => CURSES[id].mortal);

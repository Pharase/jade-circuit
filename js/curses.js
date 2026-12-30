// Curses: harm that stays with you until someone breaks it.
//   roll: added to rolls on a stat ('all' for every roll)
//   years: added to your lifespan (negative)
//   yearly: health, share of jade lost and corruption each year
//   comp: multiplies your comprehension of every art
//   mortal: an ageless being grows old and can die of age again
//   die: your die rolls this many sizes smaller (a d6 becomes a d4)
//   pay: multiplies your income · price: multiplies what markets charge you
//   stats: lost from a random stat each year · forget: chance each year to lose a level of an art
//   lure: how much more often monsters and bosses find you · spiritDrain: spirit lost each year
// Curses come from events (events/curses.js). Monks, the pure spring and the lotus rebirth break them.
// To add a curse: add an entry here and give it out with curse('id') in an event.
import { b } from './i18n.js';
import { perkRoll, perkPay, perkPrice, perkLure } from './species.js';

export const CURSES = {
  iron_shackles: { name: b('Iron shackle curse', 'คำสาปตรวนเหล็ก'), desc: b('Body rolls −3, Agility rolls −2', 'การทอยกาย −3 ความว่องไว −2'), roll: { body: -3, agi: -2 } },
  crow_omen: { name: b("Crow's omen", 'ลางอีกา'), desc: b('−15 years of life', 'อายุขัย −15 ปี'), years: -15 },
  thousand_needles: { name: b('Thousand-needle curse', 'คำสาปพันเข็ม'), desc: b('Health falls a little every year', 'สุขภาพลดลงทีละน้อยทุกปี'), yearly: { health: -4 } },
  greedy_spirit: { name: b('Greedy spirit curse', 'คำสาปวิญญาณโลภ'), desc: b('Markets charge you double', 'ตลาดคิดราคาคุณสองเท่า'), price: 2 },
  moth_heart: { name: b('Moth-heart curse', 'คำสาปใจผีเสื้อกลางคืน'), desc: b('Spirit drains every year, Charm rolls −2', 'จิตใจลดลงทุกปี การทอยเสน่ห์ −2'), roll: { charm: -2 }, yearly: { spirit: 3 } },
  broken_dice: { name: b('Broken-dice curse', 'คำสาปลูกเต๋าแตก'), desc: b('Your die rolls one size smaller, every roll −1', 'ลูกเต๋าทอยเล็กลงหนึ่งขนาด ทุกการทอย −1'), die: 1, roll: { all: -1 } },
  tainted_blood: { name: b('Tainted blood curse', 'คำสาปเลือดมัวหมอง'), desc: b('The heart darkens every year', 'หัวใจมืดลงทุกปี'), yearly: { corrupt: 3 } },
  dull_mind: { name: b('Clouded-mind curse', 'คำสาปจิตขุ่นมัว'), desc: b('Knowledge rolls −2, arts learned more slowly', 'การทอยความรอบรู้ −2 เรียนวิชาช้าลง'), roll: { lore: -2 }, comp: 0.6 },
  black_cat: { name: b('Black-cat curse', 'คำสาปแมวดำ'), desc: b('−2 on every roll', 'ทุกการทอย −2'), roll: { all: -2 } },
  withering: { name: b('Withering curse', 'คำสาปเหี่ยวเฉา'), desc: b('−25 years of life, health fades each year', 'อายุขัย −25 ปี สุขภาพลดทุกปี'), years: -25, yearly: { health: -2 } },
  hungry_ghost: { name: b('Hungry ghost curse', 'คำสาปเปรตหิวโหย'), desc: b('A tenth of your jade vanishes every year', 'หยกหายไปหนึ่งในสิบทุกปี'), yearly: { jade: 0.1 } },
  blood_moon: { name: b('Blood moon curse', 'คำสาปจันทร์เลือด'), desc: b('Analysis rolls −3, the heart darkens every year', 'การทอยการวิเคราะห์ −3 ใจมืดลงทุกปี'), roll: { mind: -3 }, yearly: { corrupt: 3 } },
  solitude: { name: b('Curse of solitude', 'คำสาปความโดดเดี่ยว'), desc: b('Charm rolls −4', 'การทอยเสน่ห์ −4'), roll: { charm: -4 } },
  sealed: { name: b('Sealed meridians', 'คำสาปผนึกเส้นลมปราณ'), desc: b('Qi rolls −3, half comprehension of every art', 'การทอยปราณ −3 ความเข้าใจในวิชาเหลือครึ่ง'), roll: { qi: -3 }, comp: 0.5 },
  shrunken_fate: { name: b('Curse of the shrunken fate', 'คำสาปชะตาหด'), desc: b('Your die rolls one size smaller', 'ลูกเต๋าของคุณทอยเล็กลงหนึ่งขนาด'), die: 1 },
  beggar_luck: { name: b('Beggar\'s luck', 'คำสาปดวงขอทาน'), desc: b('Your income is halved', 'รายได้ของคุณเหลือครึ่งเดียว'), pay: 0.5 },
  outcast: { name: b('Mark of the outcast', 'ตราผู้ถูกขับไล่'), desc: b('Markets charge you half again as much', 'ตลาดคิดราคาคุณแพงขึ้นครึ่งหนึ่ง'), price: 1.5 },
  wasting_body: { name: b('Wasting curse', 'คำสาปร่างทรุดโทรม'), desc: b('A stat wastes away every year', 'ค่าสถานะหนึ่งลดลงทุกปี'), yearly: { stats: 1 } },
  fading_arts: { name: b('Curse of forgetting', 'คำสาปหลงลืม'), desc: b('Your arts slip away over the years, and you learn them more slowly', 'วิชาของคุณค่อย ๆ เลือนหาย และเรียนรู้ได้ช้าลง'), yearly: { forget: 0.15 }, comp: 0.75 },
  beast_lure: { name: b('Beast-calling curse', 'คำสาปเรียกอสูร'), desc: b('Monsters and bosses find you three times as often', 'ปีศาจและบอสหาคุณเจอบ่อยขึ้นสามเท่า'), lure: 3 },
  hollow_heart: { name: b('Hollow-heart curse', 'คำสาปใจกลวง'), desc: b('Your spirit drains every year', 'จิตใจของคุณลดลงทุกปี'), yearly: { spirit: 2 } },
  setting_sun: { name: b('Curse of the setting sun', 'คำสาปตะวันลับ'), desc: b('Your endless life ends: you age and can die of old age', 'ชีวิตไร้สิ้นสุดสิ้นลง คุณแก่และตายด้วยความชราได้'), mortal: true },
};

const list = S => (S.curses || []).filter(id => CURSES[id]);
export const cursed = (S, id) => list(S).includes(id);
export const curseRoll = (S, stat) => list(S).reduce((s, id) => s + (CURSES[id].roll?.all || 0) + (CURSES[id].roll?.[stat] || 0), 0) + perkRoll(S, stat); // curses and the strengths and weaknesses of your blood
export const curseYears = S => list(S).reduce((s, id) => s + (CURSES[id].years || 0), 0);
export const curseComp = S => list(S).reduce((s, id) => s * (CURSES[id].comp || 1), 1);
export const mortalBound = S => list(S).some(id => CURSES[id].mortal);
export const curseDie = S => list(S).reduce((s, id) => s + (CURSES[id].die || 0), 0);
export const cursePay = S => list(S).reduce((s, id) => s * (CURSES[id].pay || 1), 1) * perkPay(S);
export const cursePrice = S => list(S).reduce((s, id) => s * (CURSES[id].price || 1), 1) * perkPrice(S);
export const curseLure = S => list(S).reduce((s, id) => s * (CURSES[id].lure || 1), 1) * perkLure(S);
// The die you actually roll: a curse can shrink it, down to the d4
export const rollDie = S => Math.max(0, (S.die ?? 1) - curseDie(S));

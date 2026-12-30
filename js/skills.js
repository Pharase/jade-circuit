// Martial arts and techniques. Each can be trained up to max level.
//   per: roll bonus for each stat, per level (rounded down)
//   years: lifespan added per level
//   corrupt: corruption added when you train it
// Events teach them with learn('id') and train them with train('id').
// To add an art: add an entry, then teach it in an event.
import { b } from './i18n.js';
import { SPECIES } from './species.js';
import { curseComp } from './curses.js';
import { SECT_SKILLS } from './sectarts.js';

export const SKILLS = {
  ironBody: { school: 'martial', name: b('Iron Body', 'กายเหล็ก'), desc: b('Body rolls', 'การทอยกาย'), max: 5, per: { body: 1 } },
  cloudStep: { school: 'martial', name: b('Cloud Step', 'ก้าวเมฆา'), desc: b('Agility and Qi rolls', 'การทอยความว่องไวและปราณ'), max: 5, per: { agi: 1, qi: 0.5 } },
  flowingPalm: { school: 'martial', name: b('Flowing Palm', 'ฝ่ามือสายน้ำ'), desc: b('Body and Qi rolls', 'การทอยกายและปราณ'), max: 5, per: { body: 1, qi: 1 } },
  nineDragons: { school: 'martial', name: b('Nine Dragons Fist', 'หมัดเก้ามังกร'), desc: b('Strong Body rolls', 'การทอยกายอย่างแรง'), max: 5, per: { body: 2 } },
  swordHeart: { school: 'martial', name: b('Sword Heart', 'จิตกระบี่'), desc: b('Body rolls', 'การทอยกาย'), max: 5, per: { body: 1.5 } },
  turtleBreath: { school: 'immortal', name: b('Turtle Breathing', 'ลมหายใจเต่า'), desc: b('+5 years a level', 'อายุ +5 ปีต่อระดับ'), max: 5, per: {}, years: 5 },
  arcaneSight: { school: 'arcane', name: b('Arcane Sight', 'เนตรเวท'), desc: b('Knowledge and Qi rolls', 'การทอยความรอบรู้และปราณ'), max: 5, per: { lore: 1, qi: 0.5 } },
  necromancy: { school: 'dark', name: b('Necromancy', 'วิชาปลุกศพ'), desc: b('Qi rolls', 'การทอยปราณ'), max: 5, per: { qi: 1.5 }, corrupt: 5 },
  silverTongue: { school: 'charm', name: b('Silver Tongue', 'ลิ้นเงิน'), desc: b('Charm rolls', 'การทอยเสน่ห์'), max: 5, per: { charm: 1.5 } },
  hackDeck: { school: 'tech', name: b('Neural Hack', 'แฮกประสาท'), desc: b('Analysis rolls', 'การทอยการวิเคราะห์'), max: 5, per: { mind: 1.5 } },
  nanoReflex: { school: 'tech', name: b('Nano Reflex', 'ปฏิกิริยานาโน'), desc: b('Every roll', 'ทุกการทอย'), max: 3, per: { body: 0.5, agi: 0.5, lore: 0.5, mind: 0.5, qi: 0.5, charm: 0.5 } },
  xianArt: { school: 'immortal', name: b('Immortal Arts', 'วิชาเซียน'), desc: b('+20 years a level, Qi rolls', 'อายุ +20 ปีต่อระดับ การทอยปราณ'), max: 5, per: { qi: 0.5 }, years: 20 },
  // Arts of one blood: only a teacher of your own kind can show them (events/kin.js)
  bloodMoon: { school: 'kin', kin: 'vampire', name: b('Blood Moon Scripture', 'คัมภีร์จันทร์โลหิต'), desc: b('Cultivate with blood instead of breath. Qi and Charm', 'บำเพ็ญด้วยโลหิตแทนลมหายใจ ปราณและเสน่ห์'), max: 5, per: { qi: 1, charm: 1 }, years: 15, corrupt: 3 },
  moonHowl: { school: 'kin', kin: 'werewolf', name: b('Moon-Howl Body', 'กายหอนจันทรา'), desc: b('The wolf inside, tamed. Body', 'หมาป่าในกายที่ถูกฝึกให้เชื่อง กาย'), max: 5, per: { body: 1.5, qi: 0.5 }, years: 5 },
  beastRefine: { school: 'kin', kin: 'yaoguai', name: b('Beast-Refining Furnace', 'เตาหลอมกายอสูร'), desc: b('Burn away the beast to climb toward immortality. Qi', 'เผาความเป็นอสูรทิ้งเพื่อไต่สู่ความเป็นเซียน ปราณ'), max: 5, per: { qi: 1.5 }, years: 20 },
  circuitMeridian: { school: 'kin', kin: 'cyborg', name: b('Circuit Meridians', 'เส้นลมปราณวงจร'), desc: b('Run qi through wires and chrome. Analysis and Qi', 'เดินลมปราณผ่านสายไฟและโครม การวิเคราะห์และปราณ'), max: 5, per: { mind: 1, qi: 1 }, years: 10 },
  nineTailCharm: { school: 'kin', kin: 'foxkin', name: b('Nine-Tail Allure', 'มนตร์เก้าหาง'), desc: b('Fox magic of mist and desire. Charm and Qi', 'เวทจิ้งจอกแห่งหมอกและความปรารถนา เสน่ห์และปราณ'), max: 5, per: { charm: 1.5, qi: 0.5 }, years: 10 },
  dragonBreath: { school: 'kin', kin: 'dragon', name: b('Dragon Breath Canon', 'คัมภีร์ลมหายใจมังกร'), desc: b('Breathe like your ancestors. Body and Qi', 'หายใจดั่งบรรพบุรุษ กายและปราณ'), max: 5, per: { body: 1, qi: 1 }, years: 15 },
  mistSutra: { school: 'kin', kin: 'spirit', name: b('Mountain Mist Sutra', 'สูตรหมอกภูผา'), desc: b('Become the mist you were born from. Qi', 'กลายเป็นหมอกที่ให้กำเนิดเจ้า ปราณ'), max: 5, per: { qi: 2 }, years: 15 },
  hellfire: { school: 'kin', kin: 'demonkin', name: b('Hellfire Meridians', 'เส้นลมปราณไฟนรก'), desc: b('Your dark blood burns as qi. Body and Qi', 'เลือดมารลุกไหม้เป็นปราณ กายและปราณ'), max: 5, per: { body: 1, qi: 1.5 }, corrupt: 4 },
  synthLogic: { school: 'kin', kin: 'synth', name: b('Lab-Born Logic Dao', 'เต๋าตรรกะห้องแล็บ'), desc: b('Treat the Dao as code. Analysis', 'มองเต๋าเป็นรหัสโปรแกรม การวิเคราะห์'), max: 5, per: { mind: 2 } },
  moonleafSong: { school: 'kin', kin: 'elf', name: b('Moonleaf Song', 'บทเพลงใบจันทรา'), desc: b('Elven song that talks to trees and stars. Analysis, Qi and Charm', 'บทเพลงเอลฟ์ที่พูดกับต้นไม้และดวงดาว การวิเคราะห์ ปราณและเสน่ห์'), max: 5, per: { mind: 1, qi: 1, charm: 0.5 }, years: 20 },
  corpseQi: { school: 'kin', kin: 'jiangshi', name: b('Corpse Qi Refinement', 'วิชากลั่นปราณศพ'), desc: b('Turn the cold of the grave into strength. Body and Qi', 'เปลี่ยนความเย็นของหลุมศพเป็นพลัง กายและปราณ'), max: 5, per: { body: 1.5, qi: 1 }, years: 10, corrupt: 2 },
  boneSutra: { school: 'kin', kin: 'lich', name: b('Sutra of the Undying Bone', 'สูตรกระดูกอมตะ'), desc: b('A lich’s cultivation, through the phylactery. Analysis and Qi', 'การบำเพ็ญของลิชผ่านโถวิญญาณ การวิเคราะห์และปราณ'), max: 5, per: { mind: 1, qi: 1.5 }, years: 30, corrupt: 3 },
  heartDevour: { school: 'dark', name: b('Heart-Devouring Claw', 'กรงเล็บกลืนหัวใจ'), desc: b('Huge Body and Qi, darkens the heart', 'กายและปราณแรงมาก แต่ใจมืดลง'), max: 5, per: { body: 2, qi: 2 }, corrupt: 8 },
};

Object.assign(SKILLS, SECT_SKILLS);

export const skillLevel = (S, id) => S.skills[id] || 0;
// ---- comprehension (ความเข้าใจในวิชา) ----
// Anyone can cultivate, but how well an art is understood depends on your blood and your stats.
// A score of 1 is ordinary. It sets how fast you learn (each lesson adds that much insight,
// a full point is a level) and how much power and life each level gives.
export const SCHOOLS = {
  martial: b('Martial', 'ยุทธ์'), immortal: b('Immortal', 'เซียน'), arcane: b('Arcane', 'เวท'), dark: b('Dark', 'มาร'),
  charm: b('Charm', 'เสน่ห์'), tech: b('Tech', 'เทค'), kin: b('Bloodline', 'สายเลือด'),
};
const AFF = {
  human: { martial: 1.1 },
  foxkin: { charm: 1.5, arcane: 1.2, martial: 0.8 },
  dragon: { martial: 1.4, immortal: 1.2, tech: 0.7 },
  spirit: { immortal: 1.5, arcane: 1.3, martial: 0.8, tech: 0.4 },
  demonkin: { dark: 1.6, martial: 1.2, immortal: 0.6 },
  vampire: { dark: 1.4, arcane: 1.2, charm: 1.2, immortal: 0.5 },
  werewolf: { martial: 1.5, arcane: 0.5, immortal: 0.7, tech: 0.6 },
  yaoguai: { immortal: 1.3, martial: 1.2, charm: 0.6, tech: 0.5 },
  synth: { tech: 1.6, arcane: 0.8, immortal: 0.5 },
  jiangshi: { martial: 1.3, dark: 1.3, immortal: 0.6, arcane: 0.7, charm: 0.4 },
  elf: { arcane: 1.6, immortal: 1.3, charm: 1.2, martial: 0.8, tech: 0.7, dark: 0.4 },
};
const FORM_AFF = { lich: { dark: 1.3, arcane: 1.4, immortal: 0.6, martial: 0.6 }, digital: { tech: 1.5, martial: 0.2, immortal: 0.4 }, immortal: { immortal: 1.6, dark: 0.3 } };
const STAT_OF = { martial: 'body', immortal: 'qi', arcane: 'mind', dark: 'qi', charm: 'charm', tech: 'mind', kin: 'qi' };
export const kinOf = S => [S.species, ...(S.traits || []), ...((S.cyber || 0) >= 1 ? ['cyborg'] : []), ...(S.form === 'lich' ? ['lich'] : [])];
// How well your blood, cyber parts and form suit a school
export function affinity(S, school, kin) {
  if (school === 'kin') return kinOf(S).includes(kin) ? 1.6 : 0;
  let f = AFF[S.species]?.[school] ?? 1;
  for (const k of S.traits || []) f *= 1 + ((AFF[k]?.[school] ?? 1) - 1) * 0.6;
  const c = S.cyber || 0;
  if (school === 'tech') f *= 1 + 0.12 * c;
  if (school === 'immortal' || school === 'arcane') f *= 1 - 0.1 * c;
  if (school === 'martial') f *= 1 + 0.04 * c;
  return f * (FORM_AFF[S.form]?.[school] ?? 1);
}
// Comprehension of one art (or of a whole school when id is a school name)
export function comprehension(S, id) {
  const A = SKILLS[id], school = A ? A.school : id;
  const per = A && Object.keys(A.per).length ? A.per : { [STAT_OF[school]]: 1 };
  const w = Object.values(per).reduce((a, v) => a + v, 0);
  const avg = Object.entries(per).reduce((a, [k, v]) => a + (S.stats[k] || 0) * v, 0) / w;
  const statF = Math.min(2, 0.6 + avg / 50 + (S.stats.mind || 0) * 0.004);
  return Math.max(0.2, Math.min(3, affinity(S, school, A?.kin) * statF * curseComp(S)));
}
const GRADES = [[0.6, b('Dull', 'ทึบ')], [0.9, b('Slow', 'ช้า')], [1.2, b('Fair', 'พอใช้')], [1.6, b('Keen', 'เฉียบแหลม')], [2.2, b('Gifted', 'พรสวรรค์')], [99, b('Genius', 'อัจฉริยะ')]];
export const grade = c => GRADES.find(([m]) => c < m)[1];
// Power and life from each level follow how well you understand the art
export const mastery = (S, id) => 0.6 + 0.4 * Math.min(2, comprehension(S, id));
// Kinds of qi: you hold a kind once you train an art that runs on it. Each kind adds to Qi rolls:
// +1 for every 4 levels of arts of that kind.
export const QI_TYPES = {
  internal: b('Inner qi', 'ปราณภายใน'), demonic: b('Demonic qi', 'ปราณมาร'), blood: b('Blood qi', 'ปราณโลหิต'), nature: b('Nature qi', 'ปราณธรรมชาติ'),
};
const QI_OF = { necromancy: 'demonic', heartDevour: 'demonic', hellfire: 'demonic', corpseQi: 'demonic', boneSutra: 'demonic',
  bloodMoon: 'blood', moonHowl: 'blood', beastRefine: 'blood',
  turtleBreath: 'nature', moonleafSong: 'nature', mistSutra: 'nature', nineTailCharm: 'nature', dragonBreath: 'nature' };
export const qiTypeOf = id => SKILLS[id]?.qiType || QI_OF[id] || ((SKILLS[id]?.per?.qi || SKILLS[id]?.years) ? 'internal' : null);
export function qiTypes(S) {
  const out = {};
  for (const [id, lv] of Object.entries(S.skills || {})) { const q = qiTypeOf(id); if (q && lv > 0) out[q] = (out[q] || 0) + lv; }
  return out;
}
const qiBonus = S => Object.values(qiTypes(S)).reduce((a, lv) => a + Math.floor(lv / 4), 0);
export const skillBonus = (S, stat) => Object.entries(S.skills).reduce((s, [id, lv]) => s + Math.floor((SKILLS[id]?.per?.[stat] || 0) * lv * mastery(S, id)), 0) + (stat === 'qi' ? qiBonus(S) : 0);
export const skillYears = S => Object.entries(S.skills).reduce((s, [id, lv]) => s + Math.round((SKILLS[id]?.years || 0) * lv * mastery(S, id)), 0);

// Martial arts scriptures: arts learned from a scripture found in markets, on the road and in the Tower
// of World's End (inventory.js turns each into a "Scripture" you can read). Weapon arts help most
// with the weapon they are written for.
Object.assign(SKILLS, {
  // healing arts: each level heals you every year (heal), and they help the people you treat
  healingHands: { school: 'charm', name: b('Hands of Spring', 'หัตถ์วสันต์'), desc: b('Knowledge and Charm rolls, heals 4 a level each year', 'การทอยความรอบรู้และเสน่ห์ ฟื้นสุขภาพ 4 ต่อระดับทุกปี'), max: 5, per: { lore: 0.7, charm: 0.5 }, heal: 4, years: 1, qiType: 'nature' },
  lotusRenewal: { school: 'immortal', name: b('Lotus Renewal Sutra', 'สูตรบัวฟื้นชีวิต'), desc: b('Qi rolls, heals 6 a level each year, +3 years a level', 'การทอยปราณ ฟื้นสุขภาพ 6 ต่อระดับทุกปี อายุ +3 ปีต่อระดับ'), max: 5, per: { qi: 0.8 }, heal: 6, years: 3, qiType: 'nature' },
  needleArt: { school: 'arcane', name: b('Ninefold Needle Craft', 'วิชาเข็มเก้าชั้น'), desc: b('Analysis and Knowledge rolls, heals 3 a level each year', 'การทอยการวิเคราะห์และความรอบรู้ ฟื้นสุขภาพ 3 ต่อระดับทุกปี'), max: 5, per: { mind: 0.7, lore: 0.6 }, heal: 3 },
  nanoMend: { school: 'tech', name: b('Nano-Mend Protocol', 'โปรโตคอลซ่อมนาโน'), desc: b('Analysis rolls, heals 5 a level each year', 'การทอยการวิเคราะห์ ฟื้นสุขภาพ 5 ต่อระดับทุกปี'), max: 5, per: { mind: 0.8 }, heal: 5 },
  bloodRestore: { school: 'dark', name: b('Blood-Drinking Restoration', 'วิชาดื่มโลหิตฟื้นกาย'), desc: b('Body rolls, heals 8 a level each year, darkens the heart', 'การทอยกาย ฟื้นสุขภาพ 8 ต่อระดับทุกปี หัวใจมืดลง'), max: 5, per: { body: 0.8 }, heal: 8, corrupt: 3, qiType: 'blood' },
  spearWheel: { school: 'martial', name: b('Seven-Star Spear Wheel', 'หอกวงล้อเจ็ดดารา'), desc: b('Body and Agility rolls', 'การทอยกายและความว่องไว'), max: 5, per: { body: 1, agi: 0.5 } },
  arrowRain: { school: 'martial', name: b('Falling Rain Archery', 'ศรห่าฝน'), desc: b('Strong Agility rolls', 'การทอยความว่องไวอย่างแรง'), max: 5, per: { agi: 1.5 } },
  fanWind: { school: 'martial', name: b('Fan of the Nine Winds', 'พัดเก้าวายุ'), desc: b('Qi and Charm rolls', 'การทอยปราณและเสน่ห์'), max: 5, per: { qi: 1, charm: 0.5 }, qiType: 'nature' },
  willowShadow: { school: 'martial', name: b('Willow Shadow Steps', 'ก้าวเงาหลิว'), desc: b('Agility rolls', 'การทอยความว่องไว'), max: 5, per: { agi: 1 } },
  goldenBell: { school: 'martial', name: b('Golden Bell Cover', 'ระฆังทองครอบกาย'), desc: b('Body rolls, +3 years a level', 'การทอยกาย อายุ +3 ปีต่อระดับ'), max: 5, per: { body: 1 }, years: 3 },
  thunderPalm: { school: 'martial', name: b('Thunder Step Palm', 'ฝ่ามืออัสนีก้าว'), desc: b('Body and Qi rolls', 'การทอยกายและปราณ'), max: 5, per: { body: 1, qi: 1 } },
  mirrorMind: { school: 'arcane', name: b('Still Water Mirror Mind', 'จิตกระจกน้ำนิ่ง'), desc: b('Analysis and Knowledge rolls', 'การทอยการวิเคราะห์และความรอบรู้'), max: 5, per: { mind: 1, lore: 0.5 } },
  bloodBoil: { school: 'dark', name: b('Boiling Blood Art', 'วิชาโลหิตเดือด'), desc: b('Strong Body rolls, darkens the heart', 'การทอยกายอย่างแรง หัวใจมืดลง'), max: 5, per: { body: 2 }, corrupt: 4, qiType: 'blood' },
  circuitSutra: { school: 'tech', name: b('Circuit Meridian Sutra', 'สูตรเส้นลมปราณวงจร'), desc: b('Analysis and Qi rolls', 'การทอยการวิเคราะห์และปราณ'), max: 5, per: { mind: 1, qi: 0.5 } },
  heavenGate: { school: 'immortal', name: b('Heaven Gate Scripture', 'คัมภีร์ประตูสวรรค์'), desc: b('+12 years a level, Qi rolls', 'อายุ +12 ปีต่อระดับ การทอยปราณ'), max: 5, per: { qi: 1 }, years: 12 },
  endlessTower: { school: 'immortal', name: b("World's End Scripture", 'คัมภีร์สิ้นโลกา'), desc: b('+25 years a level, every roll', 'อายุ +25 ปีต่อระดับ ทุกการทอย'), max: 5, per: { body: 1, agi: 1, lore: 1, mind: 1, qi: 1, charm: 1 }, years: 25 },
});

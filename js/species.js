// Species chosen on the title page. Each changes lifespan, starting stats and look.
//   years: added to the human limit of 120
//   stats: added to starting stats
//   mark: a small detail drawn on the hero (ears, horns, glow, visor)
//   ageless: never dies of old age (only of wounds, sickness, hunters or choosing to rest)
// To add a species: add an entry here (and a mark in actors.js if it needs a new one).
import { b } from './i18n.js';

export const SPECIES = {
  human: { name: b('Human', 'มนุษย์'), desc: b('Balanced. A healthy body reaches 120.', 'สมดุล ร่างกายแข็งแรงอยู่ได้ถึง 120 ปี'), years: 0, stats: {}, mark: null },
  foxkin: { name: b('Fox-kin', 'เผ่าจิ้งจอก'), desc: b('Charming and clever. +180 years, frail body.', 'มีเสน่ห์และเฉลียวฉลาด อายุ +180 ปี ร่างกายบอบบาง'), years: 180, stats: { charm: 8, qi: 3, body: -4 }, mark: 'ears', marks: ['foxtail'] },
  dragon: { name: b('Dragon-blooded', 'สายเลือดมังกร'), desc: b('Mighty body. +380 years, hot temper.', 'ร่างกายทรงพลัง อายุ +380 ปี อารมณ์ร้อน'), years: 380, stats: { body: 8, charm: -4 }, mark: 'horns', marks: ['dragontail'], corrupt: 1 },
  spirit: { name: b('Spirit-born', 'เกิดจากวิญญาณ'), desc: b('Born of mountain mist. Strong qi, +80 years.', 'เกิดจากหมอกภูเขา ลมปราณแรงกล้า อายุ +80 ปี'), years: 80, stats: { qi: 10, body: -5 }, mark: 'glow' },
  demonkin: { name: b('Demon-blooded', 'สายเลือดมาร'), desc: b('Fierce and strong. +60 years, a dark heart.', 'ดุดันและแข็งแกร่ง อายุ +60 ปี หัวใจมืดมน'), years: 60, stats: { body: 6, qi: 4, charm: -6 }, mark: 'demonhorns', corrupt: 2 },
  // Monster forms: only reached through events, never picked at birth (start: false)
  vampire: { name: b('Vampire', 'แวมไพร์'), desc: b('Ageless and pale. +480 years, thirsts for blood.', 'ไม่แก่และซีดเซียว อายุ +480 ปี กระหายเลือด'), years: 480, stats: { charm: 6, body: 4, qi: 2 }, mark: 'fangs', marks: ['cape'], corrupt: 2, start: false, ageless: true },
  werewolf: { name: b('Werewolf', 'มนุษย์หมาป่า'), desc: b('A beast under the full moon. +90 years, huge strength.', 'กลายเป็นสัตว์ร้ายในคืนจันทร์เต็มดวง อายุ +90 ปี พละกำลังมหาศาล'), years: 90, stats: { body: 10, mind: -3, charm: -2 }, mark: 'wolfears', marks: ['wolftail'], corrupt: 1, start: false },
  yaoguai: { name: b('Beast demon', 'อสูรปีศาจ'), desc: b('A thousand-year beast in human skin. +250 years.', 'สัตว์อสูรพันปีในร่างมนุษย์ อายุ +250 ปี'), years: 250, stats: { body: 7, qi: 6, charm: -5 }, mark: 'tusks', marks: ['wolftail'], corrupt: 1.5, start: false },
  elf: { name: b('Elf', 'เอลฟ์'), desc: b('Born under ancient trees. Gifted at magic and immortal arts, +260 years, light body.', 'เกิดใต้ต้นไม้โบราณ มีพรสวรรค์ด้านเวทและวิชาเซียน อายุ +260 ปี ร่างกายเบาบาง'), years: 260, stats: { mind: 5, qi: 5, charm: 4, body: -5 }, mark: 'elfears' },
  jiangshi: { name: b('Jiangshi', 'ผีดิบ'), desc: b('A risen corpse that feeds on qi. +300 years, stiff and strong.', 'ศพคืนชีพที่กินปราณเป็นอาหาร อายุ +300 ปี แข็งทื่อแต่แข็งแรง'), years: 300, stats: { body: 6, qi: 3, mind: -2, charm: -6 }, mark: 'talisman', marks: ['arms'], corrupt: 1, start: false, ageless: true },
  synth: { name: b('Synth-born', 'กำเนิดสังเคราะห์'), desc: b('Grown in a lab. Sharp mind, +40 years, weak qi.', 'ถูกเพาะในห้องแล็บ สมองเฉียบคม อายุ +40 ปี ลมปราณอ่อน'), years: 40, stats: { mind: 8, qi: -4 }, mark: 'visor' },
};

// ---- mixing species ----
// You keep your birth species and gain others on top (S.traits). Some mixes are impossible:
// a steel body has no blood for a vampire or werewolf, the two bloods reject each other,
// the dead and the digital cannot change, and metal keeps the mountain mist out.
export const BLOOD = ['vampire', 'werewolf'];
export const UNDEAD = ['vampire', 'jiangshi'];
export const kinds = S => [S.species, ...(S.traits || [])];
export const hasKind = (S, id) => kinds(S).includes(id);
export const steel = S => (S.cyber || 0) >= 5 || S.form === 'digital';
export function blocked(S, id) {
  if (id === 'human') return S.species === 'human' && !(S.traits || []).length ? b('You are already human.', 'คุณเป็นมนุษย์อยู่แล้ว') : null;
  if (hasKind(S, id)) return b('That blood already runs in you.', 'สายเลือดนี้อยู่ในตัวคุณแล้ว');
  if (S.form === 'digital') return b('A mind in the net has no body to change.', 'จิตในเครือข่ายไม่มีร่างให้เปลี่ยน');
  if (BLOOD.includes(id) && steel(S)) return b('Your steel body has no blood to turn.', 'ร่างเหล็กของคุณไม่มีเลือดให้เปลี่ยน');
  if (BLOOD.includes(id) && S.form === 'lich') return b('Dead flesh cannot be bitten into new life.', 'ร่างที่ตายแล้วไม่อาจถูกกัดให้มีชีวิตใหม่');
  if (id === 'jiangshi' && (steel(S) || S.form === 'lich' || hasKind(S, 'vampire'))) return b('There is no flesh here for corpse qi to raise.', 'ไม่มีเนื้อหนังให้ปราณศพปลุกขึ้นมา');
  if (id === 'vampire' && hasKind(S, 'jiangshi')) return b('A corpse already walks in your skin.', 'ร่างของคุณเป็นศพเดินได้อยู่แล้ว');
  if ((id === 'vampire' && hasKind(S, 'werewolf')) || (id === 'werewolf' && hasKind(S, 'vampire'))) return b('Vampire and wolf blood reject each other.', 'เลือดแวมไพร์และหมาป่าไม่อาจอยู่ร่วมกัน');
  if (id === 'spirit' && (S.cyber || 0) >= 3) return b('Too much metal in you for the mist to take hold.', 'โลหะในร่างมากเกินกว่าที่หมอกจะซึมเข้า');
  if (id === 'spirit' && hasKind(S, 'synth')) return b('A lab-grown body cannot hold a mountain spirit.', 'ร่างเพาะเลี้ยงไม่อาจรับวิญญาณภูเขา');
  if (id === 'elf' && (S.cyber || 0) >= 3) return b('The old trees will not sing to so much metal.', 'ต้นไม้โบราณจะไม่ร้องเพลงให้โลหะมากขนาดนี้');
  if (id === 'synth' && hasKind(S, 'spirit')) return b('Spirit flesh will not take a grown body.', 'ร่างวิญญาณไม่รับร่างเพาะเลี้ยง');
  return null;
}
// The strongest blood counts in full, every other one adds half its years
export const speciesYears = S => Math.round(kinds(S).map(k => SPECIES[k]?.years || 0).sort((a, c) => c - a).reduce((s, y, i) => s + (i ? y / 2 : y), 0));
export const speciesCorrupt = S => kinds(S).reduce((s, k) => s + (SPECIES[k]?.corrupt || 0), 0);
export function speciesName(S) {
  const ks = kinds(S).filter((k, i) => i === 0 || k !== 'human'), parts = ks.map(k => SPECIES[k].name);
  if (S.cyber) parts.push(b('Cyborg ' + S.cyber + '/5', 'ไซบอร์ก ' + S.cyber + '/5'));
  return parts.reduce((a, p, i) => (i ? { en: a.en + ' · ' + p.en, th: a.th + ' · ' + (p.th || p.en) } : { en: p.en, th: p.th || p.en }), { en: '', th: '' });
}

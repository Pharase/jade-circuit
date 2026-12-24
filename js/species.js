// Species chosen on the title page. Each changes lifespan, starting stats and look.
//   years: added to the human limit of 120
//   stats: added to starting stats
//   mark: a small detail drawn on the hero (ears, horns, glow, visor)
// To add a species: add an entry here (and a mark in actors.js if it needs a new one).
import { b } from './i18n.js';

export const SPECIES = {
  human: { name: b('Human', 'มนุษย์'), desc: b('Balanced. A healthy body reaches 120.', 'สมดุล ร่างกายแข็งแรงอยู่ได้ถึง 120 ปี'), years: 0, stats: {}, mark: null },
  foxkin: { name: b('Fox-kin', 'เผ่าจิ้งจอก'), desc: b('Charming and clever. +180 years, frail body.', 'มีเสน่ห์และเฉลียวฉลาด อายุ +180 ปี ร่างกายบอบบาง'), years: 180, stats: { charm: 8, qi: 3, body: -4 }, mark: 'ears' },
  dragon: { name: b('Dragon-blooded', 'สายเลือดมังกร'), desc: b('Mighty body. +380 years, hot temper.', 'ร่างกายทรงพลัง อายุ +380 ปี อารมณ์ร้อน'), years: 380, stats: { body: 8, charm: -4 }, mark: 'horns', corrupt: 1 },
  spirit: { name: b('Spirit-born', 'เกิดจากวิญญาณ'), desc: b('Born of mountain mist. Strong qi, +80 years.', 'เกิดจากหมอกภูเขา ลมปราณแรงกล้า อายุ +80 ปี'), years: 80, stats: { qi: 10, body: -5 }, mark: 'glow' },
  demonkin: { name: b('Demon-blooded', 'สายเลือดมาร'), desc: b('Fierce and strong. +60 years, a dark heart.', 'ดุดันและแข็งแกร่ง อายุ +60 ปี หัวใจมืดมน'), years: 60, stats: { body: 6, qi: 4, charm: -6 }, mark: 'demonhorns', corrupt: 2 },
  synth: { name: b('Synth-born', 'กำเนิดสังเคราะห์'), desc: b('Grown in a lab. Sharp mind, +40 years, weak qi.', 'ถูกเพาะในห้องแล็บ สมองเฉียบคม อายุ +40 ปี ลมปราณอ่อน'), years: 40, stats: { mind: 8, qi: -4 }, mark: 'visor' },
};

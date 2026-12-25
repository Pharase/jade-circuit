// Items. A roll item changes a die result:
//   rolls: how many dice it throws (default 1)
//   value(raw, n): the final result from the raw dice
//   note(raw, n, v): the line shown under the die
// An instant item has instant: true and use() instead.
// To add an item: add an entry here and a starting count in START.bag (config.js).
import { health, cure } from './status.js';
import { b } from './i18n.js';

export const ITEMS = {
  pill: {
    tier: 1, name: b('Qi Pill', 'ยาลมปราณ'), cost: 15, desc: b('+3 to the roll', '+3 แต้ม'),
    value: ([a], n) => a + Math.max(3, Math.round(3 * Math.pow(n / 6, 0.8))),
    note: ([a], n, v) => b(`Qi Pill: ${a} + ${v - a}`, `ยาลมปราณ: ${a} + ${v - a}`),
  },
  eye: {
    tier: 2, name: b('Cyber Eye', 'ตาไซเบอร์'), cost: 30, desc: b('Roll twice, keep the higher', 'ทอยสองครั้ง เก็บค่าสูง'), rolls: 2,
    value: ([a, b]) => Math.max(a, b),
    note: ([x, y]) => b(`Cyber Eye: ${x} and ${y}`, `ตาไซเบอร์: ${x} และ ${y}`),
  },
  tali: {
    tier: 2, name: b('Iron Talisman', 'ยันต์เหล็ก'), cost: 25, desc: b('Roll can’t fall below half the die', 'แต้มไม่ต่ำกว่าครึ่งลูกเต๋า'),
    value: ([a], n) => Math.max(a, Math.ceil(n / 2)),
    note: ([a], n, v) => (v > a ? b(`Talisman lifts ${a} to ${v}`, `ยันต์ยก ${a} เป็น ${v}`) : b('Talisman held', 'ยันต์ไม่ได้ช่วย')),
  },
  mirror: {
    tier: 2, name: b('Mirror Coin', 'เหรียญกระจก'), cost: 35, desc: b('A low roll flips to its mirror face', 'แต้มต่ำพลิกเป็นด้านตรงข้าม'),
    value: ([a], n) => Math.max(a, n + 1 - a),
    note: ([a], n, v) => (v > a ? b(`Mirror flips ${a} to ${v}`, `กระจกพลิก ${a} เป็น ${v}`) : b(`Mirror kept ${a}`, `กระจกคง ${a}`)),
  },
  chip: {
    tier: 3, name: b('Overclock Chip', 'ชิปโอเวอร์คล็อก'), cost: 60, desc: b('Doubles the roll', 'แต้มคูณสอง'),
    value: ([a]) => a * 2,
    note: ([a]) => b(`Overclock: ${a} × 2`, `โอเวอร์คล็อก: ${a} × 2`),
  },
  lotus: {
    tier: 1, name: b('Lotus Elixir', 'ยาบัวทิพย์'), cost: 20, desc: b('Cures one sickness and heals 25 health', 'รักษาโรคหนึ่งอย่างและฟื้นสุขภาพ 25'), instant: true,
    use: () => { cure(); health(25, b('The lotus elixir warms your blood.', 'ยาบัวทิพย์อุ่นซ่านไปทั่วเลือด')); },
  },
};

export const rollItems = () => Object.keys(ITEMS).filter(k => !ITEMS[k].instant);

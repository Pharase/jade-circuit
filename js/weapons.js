// Weapons. The one you hold adds to your rolls. Buy them at the smithy or find them.
//   bonus: added to rolls of each stat
//   corrupt: corruption added each year you hold it
//   look: how it is drawn in the hero's hand (blade, staff, glove)
// To add a weapon: add an entry; it can then appear at the smithy.
import { b } from './i18n.js';

export const WEAPONS = {
  fists: { name: b('Bare fists', 'มือเปล่า'), bonus: {}, price: 0, look: null },
  woodSword: { name: b('Wooden sword', 'ดาบไม้'), bonus: { body: 1 }, price: 10, look: 'blade', color: '#a07a3a' },
  ironSaber: { name: b('Iron saber', 'ดาบเหล็ก'), bonus: { body: 2 }, price: 35, look: 'blade', color: '#c9d2e3' },
  runeStaff: { name: b('Rune staff', 'คทารูน'), bonus: { mind: 2, qi: 2 }, price: 70, look: 'staff', color: '#c084ff' },
  teslaGlove: { name: b('Tesla gauntlet', 'ถุงมือเทสลา'), bonus: { body: 2, mind: 2 }, price: 80, look: 'glove', color: '#6fa8ff' },
  jadeSword: { name: b('Jade spirit sword', 'กระบี่หยกวิญญาณ'), bonus: { body: 3, qi: 2 }, price: 140, look: 'blade', color: '#3fe0a8' },
  plasmaBlade: { name: b('Plasma blade', 'ดาบพลาสมา'), bonus: { body: 5 }, price: 200, look: 'blade', color: '#ff4d6d' },
  bloodBlade: { name: b('Blood-drinking blade', 'ดาบดื่มโลหิต'), bonus: { body: 6, qi: 2 }, price: 0, look: 'blade', color: '#8a0f2a', corrupt: 3 },
};
export const SHOP_WEAPONS = ['woodSword', 'ironSaber', 'runeStaff', 'teslaGlove', 'jadeSword', 'plasmaBlade'];

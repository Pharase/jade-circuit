// Weapons. The one you hold adds to your rolls. Buy them at the smithy or find them.
//   bonus: added to rolls of each stat
//   corrupt: corruption added each year you hold it
//   look: how it is drawn in the hero's hand (blade, staff, glove)
// To add a weapon: add an entry; it can then appear at the smithy.
import { b } from './i18n.js';

export const WEAPONS = {
  fists: { tier: 1, name: b('Bare fists', 'มือเปล่า'), bonus: {}, price: 0, look: null },
  woodSword: { tier: 1, name: b('Wooden sword', 'ดาบไม้'), bonus: { body: 1 }, price: 10, look: 'blade', color: '#a07a3a' },
  ironSaber: { tier: 2, name: b('Iron saber', 'ดาบเหล็ก'), bonus: { body: 2 }, price: 35, look: 'blade', color: '#c9d2e3' },
  runeStaff: { tier: 3, name: b('Rune staff', 'คทารูน'), bonus: { mind: 2, qi: 2 }, price: 70, look: 'staff', color: '#c084ff' },
  teslaGlove: { tier: 3, name: b('Tesla gauntlet', 'ถุงมือเทสลา'), bonus: { body: 2, mind: 2 }, price: 80, look: 'glove', color: '#6fa8ff' },
  jadeSword: { tier: 4, name: b('Jade spirit sword', 'กระบี่หยกวิญญาณ'), bonus: { body: 3, qi: 2 }, price: 140, look: 'blade', color: '#3fe0a8' },
  plasmaBlade: { tier: 4, name: b('Plasma blade', 'ดาบพลาสมา'), bonus: { body: 5 }, price: 200, look: 'blade', color: '#ff4d6d' },
  daoSword: { tier: 6, name: b('Dao-Splitting Sword', 'กระบี่ผ่ามรรค'), bonus: { body: 7, qi: 5 }, price: 0, look: 'blade', color: '#fff2b0' },
  bloodBlade: { tier: 5, name: b('Blood-drinking blade', 'ดาบดื่มโลหิต'), bonus: { body: 6, qi: 2 }, price: 0, look: 'blade', color: '#8a0f2a', corrupt: 3 },
};
export const SHOP_WEAPONS = ['woodSword', 'ironSaber', 'runeStaff', 'teslaGlove', 'jadeSword', 'plasmaBlade'];

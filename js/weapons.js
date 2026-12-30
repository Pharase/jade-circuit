// Weapons. The one you hold adds to your rolls. Buy them at the smithy or find them.
//   bonus: added to rolls of each stat
//   corrupt: corruption added each year you hold it
//   look: how it is drawn in the hero's hand and how it strikes:
//     blade, staff, glove, spear, bow, fan, whip, dagger, gun, hammer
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
  // spears and glaives: a long thrust
  bambooSpear: { tier: 1, name: b('Bamboo spear', 'หอกไม้ไผ่'), bonus: { body: 1 }, price: 12, look: 'spear', color: '#b8a060' },
  tigerSpear: { tier: 3, name: b('Tiger-tooth spear', 'หอกเขี้ยวเสือ'), bonus: { body: 2, agi: 1 }, price: 90, look: 'spear', color: '#e0c070' },
  dragonGlaive: { tier: 4, name: b('Green dragon glaive', 'ง้าวมังกรเขียว'), bonus: { body: 4, qi: 1 }, price: 220, look: 'spear', color: '#3fe0a8' },
  // bows: an arrow flies to the foe
  huntingBow: { tier: 1, name: b('Hunting bow', 'ธนูล่าสัตว์'), bonus: { agi: 1 }, price: 14, look: 'bow', color: '#8a6a3a' },
  moonBow: { tier: 3, name: b('Crescent moon bow', 'ธนูจันทร์เสี้ยว'), bonus: { agi: 3 }, price: 95, look: 'bow', color: '#cfe0ff' },
  stormBow: { tier: 5, name: b('Thunderstorm bow', 'ธนูพายุอัสนี'), bonus: { agi: 5, qi: 2 }, price: 0, look: 'bow', color: '#6fa8ff' },
  // fans: a gust of wind and qi
  craneFan: { tier: 2, name: b('Crane-feather fan', 'พัดขนกระเรียน'), bonus: { charm: 1, mind: 1 }, price: 40, look: 'fan', color: '#f4f4f4' },
  phoenixFan: { tier: 4, name: b('Phoenix-fire fan', 'พัดไฟหงส์'), bonus: { qi: 3, charm: 2 }, price: 230, look: 'fan', color: '#ff8a3d' },
  // whips: a long crack
  chainWhip: { tier: 2, name: b('Nine-section chain whip', 'แส้โซ่เก้าข้อ'), bonus: { agi: 2 }, price: 40, look: 'whip', color: '#a8b0c0' },
  voidWhip: { tier: 5, name: b('Void-silk whip', 'แส้ไหมสุญตา'), bonus: { agi: 4, mind: 3 }, price: 0, look: 'whip', color: '#c084ff', corrupt: 1 },
  // daggers: two quick cuts
  twinDaggers: { tier: 2, name: b('Twin willow daggers', 'มีดคู่ใบหลิว'), bonus: { agi: 2, body: 1 }, price: 55, look: 'dagger', color: '#dfe8ff' },
  // the neon city's guns: a bolt of light
  railPistol: { tier: 3, name: b('Rail pistol', 'ปืนพกเรลกัน'), bonus: { mind: 2, agi: 1 }, price: 110, look: 'gun', color: '#7ff0ff' },
  ionRifle: { tier: 4, name: b('Ion lance rifle', 'ปืนไรเฟิลไอออน'), bonus: { mind: 3, agi: 2 }, price: 240, look: 'gun', color: '#ff4dd2' },
  // hammers: a heavy blow that shakes the ground
  meteorHammer: { tier: 3, name: b('Meteor hammer', 'ค้อนดาวตก'), bonus: { body: 3 }, price: 100, look: 'hammer', color: '#9a8a7a' },
  // the reward at the top of the Tower of World's End
  worldsEnd: { tier: 6, name: b("World's End Edge", 'กระบี่สิ้นโลกา'), bonus: { body: 9, qi: 7, agi: 4 }, price: 0, look: 'blade', color: '#ffffff' },
};
export const SHOP_WEAPONS = ['woodSword', 'ironSaber', 'runeStaff', 'teslaGlove', 'jadeSword', 'plasmaBlade', 'bambooSpear', 'tigerSpear', 'dragonGlaive', 'huntingBow', 'moonBow', 'craneFan', 'phoenixFan', 'chainWhip', 'twinDaggers', 'railPistol', 'ionRifle', 'meteorHammer'];

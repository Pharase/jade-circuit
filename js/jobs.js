// Occupations. Each job has four ranks with their own pay, a main stat, the regions where it is
// offered and how hard it is to get hired. Working a year builds experience; with enough of it a
// promotion review comes. Shady jobs darken the heart a little each year.
//   ranks: four titles, pay: jade per year at each rank, stat: what the job uses,
//   dc: hiring roll, at: regions that offer it, age: minimum age, corrupt: per year, grow: stat that may rise each year
// To add a job: add an entry. It shows up on job boards and with NPCs in its regions.
import { b } from './i18n.js';

const J = (en, th, ranks, pay, stat, dc, at, opt = {}) => ({ name: b(en, th), ranks: ranks.map(([e, t]) => b(e, t)), pay, stat, dc, at, age: 14, ...opt });
export const JOBS = {
  farmer: J('Farmer', 'ชาวนา', [['Field hand', 'ลูกจ้างนา'], ['Rice farmer', 'ชาวนา'], ['Landowner', 'เจ้าของที่นา'], ['Rice baron', 'เจ้าพ่อข้าว']], [3, 5, 8, 12], 'body', 'easy', ['plains', 'forest'], { grow: 'body' }),
  fisher: J('Fisher', 'ชาวประมง', [['Deckhand', 'ลูกเรือ'], ['Fisher', 'ชาวประมง'], ['Boat owner', 'เจ้าของเรือ'], ['Fleet master', 'เจ้าของกองเรือ']], [3, 5, 8, 12], 'body', 'easy', ['coast', 'plains'], { grow: 'body' }),
  merchant: J('Merchant', 'พ่อค้า', [['Noodle-stall keeper', 'คนขายบะหมี่'], ['Merchant', 'พ่อค้า'], ['Trader', 'นักค้าขาย'], ['Merchant prince', 'เจ้าพ่อการค้า']], [5, 8, 12, 18], 'charm', 'easy', ['plains', 'neon', 'west'], { grow: 'charm' }),
  smith: J('Blacksmith', 'ช่างตีเหล็ก', [['Apprentice smith', 'ช่างฝึกหัด'], ['Smith', 'ช่างตีเหล็ก'], ['Master smith', 'ช่างใหญ่'], ['Legendary forger', 'ช่างหลอมในตำนาน']], [4, 7, 11, 16], 'body', 'medium', ['plains', 'sects'], { grow: 'body' }),
  guard: J('Guard', 'ผู้คุ้มกัน', [['Caravan guard', 'ผู้คุ้มกันกองคาราวาน'], ['Escort captain', 'หัวหน้าคุ้มกัน'], ['Garrison commander', 'ผู้บัญชาการป้อม'], ['General', 'แม่ทัพ']], [6, 9, 13, 19], 'body', 'medium', ['plains', 'neon', 'west']),
  hunter: J('Bounty hunter', 'นักล่าค่าหัว', [['Tracker', 'นักแกะรอย'], ['Bounty hunter', 'นักล่าค่าหัว'], ['Famed hunter', 'นักล่าชื่อดัง'], ['Legend of the hunt', 'ตำนานนักล่า']], [5, 9, 14, 20], 'body', 'medium', ['forest', 'peaks', 'haunt'], { age: 16 }),
  doctor: J('Doctor', 'หมอ', [['Street doctor', 'หมอข้างถนน'], ['Clinic doctor', 'หมอประจำคลินิก'], ['Royal physician', 'หมอหลวง'], ['Divine healer', 'หมอเทวดา']], [8, 12, 17, 24], 'mind', 'hard', ['plains', 'neon'], { age: 16 }),
  herbalist: J('Herbalist', 'หมอสมุนไพร', [['Herb picker', 'คนเก็บสมุนไพร'], ['Herbalist', 'หมอสมุนไพร'], ['Alchemist', 'นักเล่นแร่แปรธาตุ'], ['Pill sage', 'ปราชญ์โอสถ']], [4, 7, 12, 18], 'mind', 'medium', ['forest', 'peaks'], { grow: 'qi' }),
  teacher: J('Teacher', 'ครู', [['Village tutor', 'ครูประจำหมู่บ้าน'], ['Sect teacher', 'อาจารย์สำนัก'], ['Senior instructor', 'อาจารย์อาวุโส'], ['Grand tutor', 'ราชครู']], [6, 9, 13, 18], 'mind', 'medium', ['sects', 'plains'], { age: 18, grow: 'mind' }),
  official: J('Official', 'ขุนนาง', [['Clerk', 'เสมียน'], ['Magistrate', 'ผู้พิพากษา'], ['Minister', 'เสนาบดี'], ['Chancellor', 'อัครมหาเสนาบดี']], [6, 10, 16, 25], 'mind', 'heroic', ['plains'], { age: 18 }),
  courier: J('Courier', 'คนส่งสาร', [['Runner', 'คนวิ่งส่งของ'], ['Courier', 'คนส่งสาร'], ['Swift courier', 'คนส่งสารเร็วดุจลม'], ['Wind-walker', 'ผู้เดินบนสายลม']], [4, 7, 10, 14], 'qi', 'easy', ['plains', 'neon', 'peaks'], { grow: 'qi' }),
  innkeeper: J('Innkeeper', 'เจ้าของโรงเตี๊ยม', [['Server', 'เด็กเสิร์ฟ'], ['Innkeeper', 'ผู้ดูแลโรงเตี๊ยม'], ['Inn owner', 'เจ้าของโรงเตี๊ยม'], ['Guild master of inns', 'นายกสมาคมโรงเตี๊ยม']], [4, 7, 11, 16], 'charm', 'easy', ['plains', 'coast', 'west']),
  performer: J('Performer', 'นักแสดง', [['Street singer', 'นักร้องข้างถนน'], ['Opera actor', 'นักแสดงงิ้ว'], ['Star of the stage', 'ดาราเวที'], ['Living legend', 'ตำนานที่ยังมีชีวิต']], [3, 7, 13, 20], 'charm', 'medium', ['plains', 'neon'], { grow: 'charm' }),
  hacker: J('Netrunner', 'นักเจาะระบบ', [['Script kid', 'มือใหม่หัดเจาะ'], ['Netrunner', 'นักเจาะระบบ'], ['Ghost runner', 'นักเจาะไร้ร่องรอย'], ['Legend of the net', 'ตำนานแห่งเครือข่าย']], [8, 12, 18, 26], 'mind', 'heroic', ['neon'], { grow: 'mind' }),
  engineer: J('Engineer', 'วิศวกร', [['Mechanic', 'ช่างซ่อม'], ['Engineer', 'วิศวกร'], ['Chief engineer', 'หัวหน้าวิศวกร'], ['Arch-builder', 'สถาปนิกใหญ่']], [7, 10, 15, 21], 'mind', 'hard', ['neon', 'west']),
  thief: J('Thief', 'หัวขโมย', [['Pickpocket', 'นักล้วงกระเป๋า'], ['Thief', 'หัวขโมย'], ['Master thief', 'จอมโจร'], ['Shadow king', 'ราชาแห่งเงา']], [5, 9, 14, 20], 'charm', 'medium', ['neon', 'haunt', 'coast'], { corrupt: 1.5 }),
  assassin: J('Assassin', 'นักฆ่า', [['Blade for hire', 'มือดาบรับจ้าง'], ['Assassin', 'นักฆ่า'], ['Night blade', 'ดาบรัตติกาล'], ['Hand of death', 'หัตถ์มัจจุราช']], [8, 13, 19, 27], 'body', 'hard', ['dark', 'neon'], { age: 18, corrupt: 3 }),
};

// Experience needed for the next promotion review
export const PROMOTE_AT = [4, 9, 16];
export const jobRank = S => JOBS[S.job]?.ranks[Math.min(S.jobRank || 0, 3)];
export const jobPay = S => (S.job ? JOBS[S.job].pay[Math.min(S.jobRank || 0, 3)] : 0);
export const offeredIn = region => Object.keys(JOBS).filter(k => JOBS[k].at.includes(region));

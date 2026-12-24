// Main quests. Each path has a chain of goals. The current goal shows on screen,
// events that help it come more often, and finishing one gives a reward.
//   goal: what to do, done(S): is it done, reward(S): what you get
// To add a goal: add it to the path's list.
import { b } from './i18n.js';

export const QUESTS = {
  mortal: [
    { goal: b('Find work you can live on', 'หางานเลี้ยงชีพ'), done: S => !!S.job, reward: 15 },
    { goal: b('Marry the one you love', 'แต่งงานกับคนที่รัก'), done: S => S.flags.married, reward: 20 },
    { goal: b('Save 200 jade', 'เก็บหยกให้ได้ 200'), done: S => S.jade + S.bank >= 200, reward: 30 },
    { goal: b('See your grandchildren', 'ได้เห็นหน้าหลาน'), done: S => S.flags.grand, reward: 30 },
    { goal: b('Live to 100', 'มีชีวิตถึง 100 ปี'), done: S => S.age >= 100, reward: 50 },
  ],
  cultivator: [
    { goal: b('Reach Qi Gathering', 'บรรลุขั้นรวบรวมปราณ'), done: S => S.rank >= 1, reward: 20 },
    { goal: b('Lay your Foundation', 'สร้างรากฐาน'), done: S => S.rank >= 2, reward: 40 },
    { goal: b('Form a Golden Core', 'หลอมแก่นทองคำ'), done: S => S.rank >= 3, reward: 80 },
    { goal: b('Birth a Nascent Soul', 'ให้กำเนิดวิญญาณแรกกำเนิด'), done: S => S.rank >= 4, reward: 150 },
    { goal: b('Become the Void Sovereign', 'เป็นจักรพรรดิแห่งความว่างเปล่า'), done: S => S.rank >= 5, reward: 300 },
  ],
  wizard: [
    { goal: b('Pass the First Circle', 'ผ่านวงเวทที่หนึ่ง'), done: S => S.rank >= 1, reward: 20 },
    { goal: b('Pass the Second Circle', 'ผ่านวงเวทที่สอง'), done: S => S.rank >= 2, reward: 40 },
    { goal: b('Decide on the phylactery', 'ตัดสินใจเรื่องพิธีโถวิญญาณ'), done: S => S.form === 'lich' || S.flags.refusedLich, reward: 50 },
    { goal: b('Become an Archmage', 'เป็นอัครจอมเวท'), done: S => S.rank >= 4, reward: 120 },
  ],
  scientist: [
    { goal: b('Install a cyber heart', 'ติดตั้งหัวใจไซเบอร์'), done: S => S.rank >= 1, reward: 20 },
    { goal: b('Flood your veins with nano blood', 'เติมเลือดนาโนในเส้นเลือด'), done: S => S.rank >= 2, reward: 40 },
    { goal: b('Build a chrome spine', 'สร้างกระดูกสันหลังโครม'), done: S => S.rank >= 3, reward: 70 },
    { goal: b('Upload your mind to the grid', 'อัปโหลดจิตเข้าสู่เครือข่าย'), done: S => S.form === 'digital' || S.rank >= 4, reward: 150 },
  ],
  demonic: [
    { goal: b('Devour a rival', 'กลืนกินคู่แข่ง'), done: S => S.rank >= 1, reward: 30 },
    { goal: b('Raise the blood moon', 'ปลุกจันทร์โลหิต'), done: S => S.rank >= 2, reward: 80 },
    { goal: b('Become the Heavenly Demon, or find redemption', 'เป็นมารสวรรค์ หรือกลับใจ'), done: S => S.rank >= 3 || S.flags.redeemed, reward: 200 },
  ],
};

export function currentQuest(S) {
  const list = QUESTS[S.path] || [];
  return list[S.quest] || null;
}

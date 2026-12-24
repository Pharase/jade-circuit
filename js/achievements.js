// Achievements stay with you across every life (saved in this browser).
//   test(S): true when earned. Checked every year and at death.
// To add one: add an entry.
import { b } from './i18n.js';

export const ACHIEVEMENTS = {
  firstBreath: { name: b('First breath', 'ลมหายใจแรก'), desc: b('Be born.', 'ถือกำเนิด'), test: S => S.age >= 0.5 },
  grownUp: { name: b('Coming of age', 'บรรลุนิติภาวะ'), desc: b('Reach 18.', 'อายุถึง 18 ปี'), test: S => S.age >= 18 },
  centenarian: { name: b('Centenarian', 'ร้อยปี'), desc: b('Live to 100.', 'มีชีวิตถึง 100 ปี'), test: S => S.age >= 100 },
  fullLife: { name: b('The full span', 'อายุขัยเต็ม'), desc: b('Live to 120.', 'มีชีวิตถึง 120 ปี'), test: S => S.age >= 120 },
  millennium: { name: b('A thousand years', 'พันปี'), desc: b('Live to 1000.', 'มีชีวิตถึง 1000 ปี'), test: S => S.age >= 1000 },
  goldenCore: { name: b('Golden Core', 'แก่นทองคำ'), desc: b('Form a golden core.', 'หลอมแก่นทองคำ'), test: S => S.path === 'cultivator' && S.rank >= 3 },
  immortal: { name: b('Beyond death', 'เหนือความตาย'), desc: b('Become an immortal.', 'กลายเป็นเซียนอมตะ'), test: S => S.form === 'immortal' },
  lich: { name: b('Undying', 'ไม่มีวันตาย'), desc: b('Become a lich.', 'กลายเป็นลิช'), test: S => S.form === 'lich' },
  ghost: { name: b('Ghost in the grid', 'ผีในเครือข่าย'), desc: b('Upload your mind.', 'อัปโหลดจิต'), test: S => S.form === 'digital' },
  fallen: { name: b('Broken heart', 'ใจแตกสลาย'), desc: b('Fall to the demonic path.', 'ตกสู่วิถีมาร'), test: S => S.path === 'demonic' },
  heavenlyDemon: { name: b('Heavenly Demon', 'มารสวรรค์'), desc: b('Rise to the top of the demonic path.', 'ขึ้นสู่จุดสูงสุดของวิถีมาร'), test: S => S.path === 'demonic' && S.rank >= 3 },
  redeemed: { name: b('Redeemed', 'กลับใจ'), desc: b('Return from darkness.', 'กลับจากความมืด'), test: S => S.flags.redeemed },
  ascended: { name: b('Ascension', 'บรรลุเซียน'), desc: b('Ascend beyond the world.', 'ขึ้นสู่สวรรค์'), test: S => !!S.ending },
  rich: { name: b('Jade mountain', 'ภูเขาหยก'), desc: b('Hold 500 jade.', 'มีหยก 500'), test: S => S.jade + S.bank >= 500 },
  d100: { name: b('Master of fate', 'เจ้าแห่งโชคชะตา'), desc: b('Grow your die to d100.', 'อัปเกรดลูกเต๋าเป็น d100'), test: S => S.die >= 8 },
  family: { name: b('Three generations', 'สามรุ่น'), desc: b('Meet your grandchildren.', 'ได้พบหลาน'), test: S => S.flags.grand },
  armsMaster: { name: b('Grandmaster', 'ปรมาจารย์'), desc: b('Train a martial art to its peak.', 'ฝึกวิชายุทธ์จนถึงขั้นสูงสุด'), test: S => Object.values(S.skills).some(l => l >= 5) },
  dragonBlood: { name: b('Dragon awakened', 'มังกรตื่น'), desc: b('Awaken your dragon blood.', 'ปลุกสายเลือดมังกร'), test: S => S.flags.dragonAwake },
  nineTails: { name: b('Nine tails', 'เก้าหาง'), desc: b('Grow your ninth fox tail.', 'งอกหางจิ้งจอกที่เก้า'), test: S => S.flags.nineTails },
  traveller: { name: b('Wanderer', 'ผู้พเนจร'), desc: b('Visit 15 places.', 'ไปเยือน 15 สถานที่'), test: S => Object.keys(S.visited || {}).length >= 15 },
  worldWalker: { name: b('Walker of the world', 'ผู้ท่องทั่วหล้า'), desc: b('Visit 40 places.', 'ไปเยือน 40 สถานที่'), test: S => Object.keys(S.visited || {}).length >= 40 },
  sectTour: { name: b('Guest of every sect', 'แขกของทุกสำนัก'), desc: b('Visit all ten sects of the Sect Mountains.', 'ไปเยือนสำนักทั้งสิบแห่งเทือกเขาสำนัก'), test: S => ['azure_sword', 'stone_bell', 'crimson_lotus', 'flowing_cloud', 'thunder_palm', 'moonshadow', 'beggars_hall', 'iron_mountain', 'heavenly_peak', 'starfall'].every(k => S.visited?.[k]) },
  helper: { name: b('Helping hand', 'มือที่ยื่นให้'), desc: b('Finish 5 tasks for people.', 'ทำภารกิจให้ผู้คน 5 ครั้ง'), test: S => (S.npcTasks || 0) >= 5 },
  hero: { name: b('Hero of the land', 'วีรชนแห่งแผ่นดิน'), desc: b('Finish 20 tasks for people.', 'ทำภารกิจให้ผู้คน 20 ครั้ง'), test: S => (S.npcTasks || 0) >= 20 },
  darkLordSlain: { name: b('The Dark Lord falls', 'จอมมารล่มสลาย'), desc: b('Defeat the Dark Lord in his castle.', 'ปราบจอมมารในปราสาทของเขา'), test: S => S.flags.darklordSlain },
  changeling: { name: b('Changeling', 'ผู้แปรเปลี่ยน'), desc: b('Change your species during a life.', 'เปลี่ยนเผ่าพันธุ์ระหว่างชีวิต'), test: S => (S.flags.mutations || 0) >= 1 },
  manyFaces: { name: b('A thousand faces', 'พันใบหน้า'), desc: b('Change your species three times in one life.', 'เปลี่ยนเผ่าพันธุ์สามครั้งในชีวิตเดียว'), test: S => (S.flags.mutations || 0) >= 3 },
  topTrade: { name: b('Top of the trade', 'สุดยอดในวงการ'), desc: b('Reach the highest rank of a job.', 'ไต่ถึงตำแหน่งสูงสุดของอาชีพ'), test: S => S.job && S.jobRank >= 3 },
  manyJobs: { name: b('Jack of all trades', 'รอบรู้ทุกอาชีพ'), desc: b('Work five different jobs in one life.', 'ทำงานห้าอาชีพในชีวิตเดียว'), test: S => Object.keys(S.jobsHad || {}).length >= 5 },
  fullChrome: { name: b('Full chrome', 'โครมทั้งร่าง'), desc: b('Finish all five cyborg surgeries.', 'ผ่าตัดไซบอร์กครบทั้งห้าขั้น'), test: S => (S.cyber || 0) >= 5 },
  xianMaster: { name: b('Breath of immortals', 'ลมหายใจเซียน'), desc: b('Master the immortal arts.', 'ฝึกวิชาเซียนจนสำเร็จ'), test: S => (S.skills?.xianArt || 0) >= 5 },
  questDone: { name: b('Path complete', 'สำเร็จเส้นทาง'), desc: b('Finish every goal of a main quest.', 'ทำภารกิจหลักครบทุกขั้น'), test: S => S.flags.questDone },
};

// Life paths. Each path can stretch the lifespan and gives a title.
//   ranks: names of each step on the path
//   years(rank): lifespan added at that rank
//   decay(rank): how fast old age wears the body (1 = mortal pace, 0 = never)
//   scene: the place you live while on this path (see scenery.js)
// To add a path: add an entry, a quest list in quests.js, and events that call setPath() and advance().
import { b } from './i18n.js';

export const PATHS = {
  mortal: {
    name: b('Mortal', 'ปุถุชน'), ranks: [b('Commoner', 'สามัญชน')], scene: 'city',
    years: () => 0, decay: () => 1,
  },
  cultivator: {
    name: b('Martial cultivator', 'ผู้บำเพ็ญเพียรวิถียุทธ์'), scene: 'sect',
    ranks: [b('Outer disciple', 'ศิษย์นอก'), b('Qi Gathering', 'รวบรวมปราณ'), b('Foundation', 'สร้างรากฐาน'), b('Golden Core', 'แก่นทองคำ'), b('Nascent Soul', 'วิญญาณแรกกำเนิด'), b('Void Sovereign', 'จักรพรรดิแห่งความว่างเปล่า')],
    years: r => [0, 20, 80, 300, 1000, 5000][r] || 0,
    decay: r => [1, 0.7, 0.4, 0.15, 0, 0][r] ?? 0,
  },
  wizard: {
    name: b('Wizard', 'จอมเวท'), scene: 'academy',
    ranks: [b('Apprentice', 'ศิษย์ฝึกหัด'), b('First Circle', 'วงเวทที่หนึ่ง'), b('Second Circle', 'วงเวทที่สอง'), b('Third Circle', 'วงเวทที่สาม'), b('Archmage', 'อัครจอมเวท')],
    years: r => [0, 10, 20, 40, 80][r] || 0,
    decay: r => [1, 0.9, 0.8, 0.7, 0.5][r] ?? 0.5,
  },
  scientist: {
    name: b('Mad scientist', 'นักวิทยาศาสตร์บ้า'), scene: 'city',
    ranks: [b('Lab assistant', 'ผู้ช่วยแล็บ'), b('Cyber heart', 'หัวใจไซเบอร์'), b('Nano blood', 'เลือดนาโน'), b('Chrome spine', 'กระดูกสันหลังโครม'), b('Synthetic brain', 'สมองสังเคราะห์')],
    years: r => [0, 15, 35, 60, 100][r] || 0,
    decay: r => [1, 0.8, 0.6, 0.45, 0.3][r] ?? 0.3,
  },
  demonic: {
    name: b('Demonic path', 'วิถีมาร'), scene: 'demon',
    ranks: [b('Fallen', 'ผู้ตกต่ำ'), b('Blood Devourer', 'ผู้กลืนโลหิต'), b('Demon Lord', 'เจ้ามาร'), b('Heavenly Demon', 'มารสวรรค์')],
    years: r => [10, 60, 250, 900][r] || 0,
    decay: r => [0.8, 0.5, 0.2, 0][r] ?? 0,
  },
};

// Forms you can become. They replace the body's limits.
export const FORMS = {
  human: { name: b('Living', 'มีชีวิต'), years: 0, decay: 1, sprite: null },
  lich: { ageless: true, name: b('Lich', 'ลิช'), years: 2000, decay: 0, sprite: 'lich', scene: 'cemetery' },
  digital: { ageless: true, name: b('Digital ghost', 'วิญญาณดิจิทัล'), years: 600, decay: 0, sprite: 'digital', scene: 'city' },
  immortal: { ageless: true, name: b('Immortal', 'เซียนอมตะ'), years: 0, decay: 0, sprite: 'immortal', scene: 'heaven' },
};

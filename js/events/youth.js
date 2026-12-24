// Life events from 13 to about 30, including choosing your path and your work.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, loot, setPath, learn, getJob, corrupt, gainWeapon } from '../status.js';
import { b } from '../i18n.js';

export default [
  {
    id: 'coming_of_age', age: [15, 17], weight: 9999, sprite: 'orb', scene: 'village',
    title: b('Coming of age', 'บรรลุนิติภาวะ'),
    text: b('You are fifteen. Three roads leave the village, and one stays.', 'คุณอายุสิบห้าแล้ว มีสามเส้นทางออกจากหมู่บ้าน และอีกหนึ่งทางที่อยู่ที่เดิม'),
    choices: [
      { label: b('Climb to the Azure Sword Sect', 'ปีนขึ้นสำนักกระบี่นภาคราม'), info: b('Martial path, long life', 'วิถียุทธ์ อายุยืน'), check: { stat: 'body', dc: 'medium' },
        win: () => { setPath('cultivator'); learn('ironBody'); }, lose: () => { add('body', 2); say(b('The sect turns you away this time.', 'สำนักปฏิเสธคุณในครั้งนี้')); }, ai: 3 },
      { label: b('Sit the Starfall Academy exam', 'สอบเข้าสถาบันดาราตก'), info: b('Wizard path, maybe lich', 'วิถีจอมเวท อาจกลายเป็นลิช'), check: { stat: 'mind', dc: 'medium' },
        win: () => { setPath('wizard'); learn('arcaneSight'); }, lose: () => { add('mind', 2); say(b('The academy rejects your essay.', 'สถาบันปฏิเสธเรียงความของคุณ')); }, ai: 3 },
      { label: b("Talk into Doctor Hex's lab", 'พูดจนได้เข้าแล็บดอกเตอร์เฮ็กซ์'), info: b('Mad scientist path, cyber body', 'วิถีนักวิทยาศาสตร์บ้า ร่างไซเบอร์'), check: { stat: 'charm', dc: 'medium' },
        win: () => { setPath('scientist'); learn('hackDeck'); }, lose: () => { add('charm', 1); say(b('The lab door stays shut.', 'ประตูแล็บยังปิดสนิท')); }, ai: 3 },
      { label: b('Stay and learn a trade', 'อยู่บ้านและเรียนอาชีพ'), info: b('Mortal life, steady jade', 'ชีวิตปุถุชน มีหยกสม่ำเสมอ'), win: () => getJob('merchant') },
    ],
  },
  {
    id: 'job_board', age: [16, 90], repeat: true, gap: 12, sprite: 'villager', scene: 'city', when: S => S.path === 'mortal' || !S.job,
    title: b('The job board', 'กระดานหางาน'),
    text: b('Paper notes and holo ads flicker on the wall of the guild hall.', 'ใบประกาศกระดาษและโฆษณาโฮโลกะพริบบนผนังหอสมาคม'),
    choices: [
      { label: b('Caravan guard', 'ผู้คุ้มกันกองคาราวาน'), info: b('7 jade a year', '7 หยกต่อปี'), check: { stat: 'body', dc: 'medium' }, win: () => getJob('guard'), lose: () => say(b('The captain picks someone stronger.', 'หัวหน้าเลือกคนที่แข็งแรงกว่า')), ai: 2 },
      { label: b('Street doctor', 'หมอข้างถนน'), info: b('9 jade a year', '9 หยกต่อปี'), check: { stat: 'mind', dc: 'hard' }, win: () => getJob('doctor'), lose: () => say(b('You fail the clinic test.', 'คุณสอบคลินิกไม่ผ่าน')), ai: 2.5 },
      { label: b('Netrunner', 'นักเจาะระบบ'), info: b('11 jade a year', '11 หยกต่อปี'), check: { stat: 'mind', dc: 'heroic' }, win: () => getJob('hacker'), lose: () => health(-5, b('Black ice burns your fingers.', 'ไฟร์วอลล์ดำเผามือคุณ')), ai: 3 },
      { label: b('Keep what you have', 'ทำงานเดิมต่อไป'), info: b('Nothing changes', 'ไม่มีอะไรเปลี่ยน'), win: () => {} },
    ],
  },
  {
    id: 'late_master', age: [18, 32], sprite: 'master', scene: 'sect', when: S => S.path === 'mortal',
    title: b('A second chance', 'โอกาสครั้งที่สอง'),
    text: b('The wandering master from your childhood returns. “It is not too late.”', 'ปรมาจารย์พเนจรในวัยเด็กกลับมา "ยังไม่สายเกินไป"'),
    choices: [
      { label: b('Train with the master', 'ฝึกกับปรมาจารย์'), info: b('Martial path', 'วิถียุทธ์'), check: { stat: 'qi', dc: 'hard' }, win: () => setPath('cultivator'), lose: () => add('qi', 2), ai: 2 },
      { label: b('Keep your quiet life', 'ใช้ชีวิตสงบต่อไป'), info: b('Stay mortal', 'เป็นปุถุชนต่อไป'), win: () => add('charm', 1) },
    ],
  },
  {
    id: 'tournament', age: [16, 40], repeat: true, gap: 6, sprite: 'crane', scene: 'city',
    title: b('Jade City tournament', 'ศึกประลองนครหยก'),
    text: b('Fighters from every sect and street gang gather under the holo banners.', 'นักสู้จากทุกสำนักและแก๊งข้างถนนมารวมตัวใต้ธงโฮโลแกรม'),
    choices: [
      { label: b('Enter the ring', 'ขึ้นเวที'), info: b('Fame and jade, or injury', 'ชื่อเสียงและหยก หรือบาดเจ็บ'), check: { stat: 'body', dc: 'heroic' }, win: () => { jade(40); add('charm', 5); remember(b('You win the Jade City tournament.', 'คุณชนะศึกประลองนครหยก')); }, lose: () => health(-15, b('You are knocked out in the third round.', 'คุณถูกน็อกในยกที่สาม')), ai: 3, risk: 2 },
      { label: b('Watch from the stands', 'นั่งดูบนอัฒจันทร์'), info: b('+Mind', '+ปัญญา'), win: () => add('mind', 1) },
    ],
  },
  {
    id: 'bandits', age: [13, 50], repeat: true, gap: 8, sprite: 'bandit', scene: 'mountain',
    title: b('Bandits on the mountain road', 'โจรภูเขา'),
    text: b('Masked bandits step out of the reeds. “Your jade, or your life.”', 'โจรสวมหน้ากากก้าวออกจากพงหญ้า "หยกหรือชีวิต"'),
    choices: [
      { label: b('Fight', 'สู้'), info: b('Jade and loot, or wounds', 'ได้หยกและของ หรือบาดเจ็บ'), check: { stat: 'body', dc: 'medium' }, win: () => { jade(15); loot(); if (Math.random() < 0.2) gainWeapon('ironSaber', false); }, lose: () => health(-20, b('They beat you and take what they can.', 'พวกมันซ้อมคุณและเอาของไป')), ai: 2, risk: 2 },
      { label: b('Pay 10 jade', 'จ่าย 10 หยก'), info: b('Safe', 'ปลอดภัย'), need: S => S.jade >= 10, win: () => jade(-10) },
      { label: b('Vanish into the mist', 'หายตัวไปในหมอก'), info: b('Qi escape', 'หนีด้วยปราณ'), check: { stat: 'qi', dc: 'easy' }, win: () => say(b('You slip away.', 'คุณหลบหนีไปได้')), lose: () => { jade(-Math.ceil(G.S.jade / 2)); say(b('They catch you and empty your purse.', 'พวกมันจับคุณได้และเอาหยกไปครึ่งหนึ่ง')); } },
    ],
  },
  {
    id: 'lantern_festival', age: [16, 32], sprite: 'villager', scene: 'city', when: S => !S.flags.partner,
    title: b('The lantern festival', 'เทศกาลโคมลอย'),
    text: b('Someone smiles at you across the river of floating lanterns.', 'มีใครบางคนยิ้มให้คุณข้ามสายน้ำที่เต็มไปด้วยโคมลอย'),
    choices: [
      { label: b('Write them a poem', 'เขียนกลอนให้'), info: b('Love, +Charm', 'ความรัก +เสน่ห์'), check: { stat: 'charm', dc: 'medium' }, win: () => { flag('partner'); add('charm', 3); remember(b('You fall in love at the lantern festival.', 'คุณตกหลุมรักในเทศกาลโคมลอย')); }, lose: () => { add('charm', -1); corrupt(3); }, ai: 2 },
      { label: b('Keep training', 'ฝึกต่อไป'), info: b('+Qi', '+ปราณ'), win: () => add('qi', 2) },
    ],
  },
  {
    id: 'rival', age: [18, 45], sprite: 'crane', scene: 'sect',
    title: b('A rival’s challenge', 'คำท้าของคู่ปรับ'),
    text: b('A chrome-visored rival plants a blade in the dirt before you.', 'คู่ปรับสวมหน้ากากโครมปักดาบลงดินตรงหน้าคุณ'),
    choices: [
      { label: b('Accept the duel', 'รับคำท้า'), info: b('Maybe learn Sword Heart', 'อาจได้วิชาจิตกระบี่'), check: { stat: 'body', dc: 'hard' }, win: () => { add('charm', 3); jade(10); if (Math.random() < 0.5) learn('swordHeart'); }, lose: () => { health(-25); corrupt(6); if (Math.random() < 0.5) sicken(b('old sword wound', 'แผลดาบเก่า'), 5); }, ai: 2, risk: 3 },
      { label: b('Decline', 'ปฏิเสธ'), info: b('-Charm', '-เสน่ห์'), win: () => add('charm', -2) },
    ],
  },
  {
    id: 'lab_accident', age: [16, 45], sprite: 'scientist', scene: 'lab', when: S => S.flags.chip || S.path === 'scientist',
    title: b('The experiment glows', 'การทดลองเรืองแสง'),
    text: b('A canister of nanites starts to boil and glow violet.', 'กระป๋องนาโนไบต์เริ่มเดือดและเรืองแสงสีม่วง'),
    choices: [
      { label: b('Contain it', 'ควบคุมมัน'), info: b('Learn Nano Reflex, or radiation', 'ได้วิชาปฏิกิริยานาโน หรือรับรังสี'), check: { stat: 'mind', dc: 'hard' }, win: () => { add('mind', 5); learn('nanoReflex'); }, lose: () => sicken(b('radiation sickness', 'โรคจากรังสี'), 12), ai: 3, risk: 3 },
      { label: b('Run', 'วิ่งหนี'), info: b('Safe', 'ปลอดภัย'), win: () => say(b('The lab is a crater, but you are fine.', 'แล็บกลายเป็นหลุม แต่คุณไม่เป็นไร')) },
    ],
  },
  {
    id: 'silver_tongue', age: [16, 60], sprite: 'villager', scene: 'city',
    title: b('The teahouse storyteller', 'นักเล่าเรื่องในโรงน้ำชา'),
    text: b('A famous storyteller offers to teach you the art of the tongue.', 'นักเล่าเรื่องชื่อดังเสนอจะสอนศิลปะแห่งวาจาให้คุณ'),
    choices: [
      { label: b('Learn from the storyteller', 'เรียนกับนักเล่าเรื่อง'), info: b('Learn Silver Tongue', 'ได้วิชาลิ้นเงิน'), check: { stat: 'charm', dc: 'hard' }, win: () => learn('silverTongue'), lose: () => add('charm', 1), ai: 2 },
      { label: b('Just listen', 'แค่ฟัง'), info: b('+Mind', '+ปัญญา'), win: () => add('mind', 1) },
    ],
  },
];

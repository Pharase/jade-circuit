// Life events for the grown-up years, roughly 22 to 70, plus shops.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, loot, learn, corrupt, mutate } from '../status.js';
import { blocked } from '../species.js';
import { b } from '../i18n.js';
import { cutscene } from '../cutscene.js';
import { PLACE } from '../world.js';

export default [
  {
    id: 'wedding', age: [20, 50], sprite: 'villager', scene: 'village', when: S => S.flags.partner && !S.flags.married,
    title: b('Red lanterns', 'โคมแดง'),
    text: b('Your love asks you to light the wedding lanterns together.', 'คนรักชวนคุณจุดโคมวิวาห์ด้วยกัน'),
    choices: [
      { label: b('Marry', 'แต่งงาน'), info: b('+Charm, a family', '+เสน่ห์ มีครอบครัว'), win: () => { flag('married'); cutscene('love', b('Married', 'แต่งงาน'), b('Under red lanterns', 'ใต้โคมแดง')); add('charm', 5); health(10); remember(b('You marry under red lanterns and falling petals.', 'คุณแต่งงานใต้โคมแดงและกลีบดอกไม้ที่ร่วงโปรย')); }, ai: 3 },
      { label: b('Not yet', 'ยังก่อน'), info: b('Keep your freedom', 'รักษาอิสรภาพ'), win: () => add('qi', 1) },
    ],
  },
  {
    id: 'heartbreak', age: [18, 60], sprite: 'villager', scene: 'city', when: S => S.flags.partner && !S.flags.married && Math.random() < 0.5,
    title: b('A letter in the rain', 'จดหมายกลางสายฝน'),
    text: b('Your love has left with a rival from another sect. The letter is three lines long.', 'คนรักของคุณหนีไปกับคู่ปรับจากสำนักอื่น จดหมายยาวเพียงสามบรรทัด'),
    choices: [
      { label: b('Let them go', 'ปล่อยเขาไป'), info: b('Qi roll to keep your heart whole', 'ทอยปราณเพื่อรักษาจิตใจ'), check: { stat: 'qi', dc: 'hard' }, win: () => { flag('partner', false); add('qi', 3); say(b('You let the pain pass like rain.', 'คุณปล่อยความเจ็บปวดผ่านไปเหมือนสายฝน')); }, lose: () => { flag('partner', false); corrupt(25); remember(b('Your heart cracks.', 'หัวใจของคุณร้าว')); }, ai: 1, risk: 3 },
      { label: b('Hunt them down', 'ตามล่าพวกเขา'), info: b('Revenge, darkens the heart', 'แก้แค้น ใจมืดลง'), check: { stat: 'body', dc: 'hard' }, win: () => { flag('partner', false); corrupt(30); add('body', 3); remember(b('You take your revenge.', 'คุณแก้แค้นสำเร็จ')); }, lose: () => { flag('partner', false); corrupt(20); health(-25, b('The rival cuts you down.', 'คู่ปรับฟันคุณล้มลง')); }, ai: 0.5, risk: 3 },
    ],
  },
  {
    id: 'heir', age: [22, 55], sprite: 'villager', scene: 'village', when: S => S.flags.married && !S.flags.heir,
    title: b('A child is born', 'ลูกน้อยถือกำเนิด'),
    text: b('A small voice cries out in the night. Your family grows.', 'เสียงร้องเล็ก ๆ ดังขึ้นกลางดึก ครอบครัวของคุณใหญ่ขึ้น'),
    choices: [{ label: b('Hold your child', 'อุ้มลูก'), info: b('Joy', 'ความสุข'), win: () => { flag('heir'); cutscene('love', b('A child is born', 'ลูกน้อยถือกำเนิด')); health(10); corrupt(-15); remember(b('Your first child is born.', 'ลูกคนแรกของคุณถือกำเนิด')); } }],
  },
  {
    id: 'plague', age: [18, 200], repeat: true, gap: 15, sprite: 'healer', scene: 'city',
    title: b('The grey plague', 'โรคระบาดสีเทา'),
    text: b('A grey cough spreads through the lower city. The clinics are full.', 'อาการไอสีเทาระบาดไปทั่วนครชั้นล่าง คลินิกแน่นขนัด'),
    choices: [
      { label: b('Endure it', 'อดทนสู้'), info: b('Fail: lose years', 'พลาด: เสียอายุขัย'), check: { stat: 'body', dc: 'hard' }, win: () => add('body', 2), lose: () => { health(-20); sicken(b('grey plague', 'โรคระบาดสีเทา'), 15); }, risk: 4 },
      { label: b('Flee to the mountains', 'หนีขึ้นเขา'), info: b('Qi roll', 'ทอยปราณ'), check: { stat: 'qi', dc: 'medium' }, win: () => say(b('The mountain air keeps you well.', 'อากาศบนเขาทำให้คุณแข็งแรง')), lose: () => sicken(b('grey plague', 'โรคระบาดสีเทา'), 10), risk: 3 },
      { label: b('Buy a cure · 30 jade', 'ซื้อยา · 30 หยก'), info: b('Safe', 'ปลอดภัย'), need: S => S.jade >= 30, win: () => jade(-30) },
    ],
  },
  {
    id: 'venture', age: [24, 70], repeat: true, gap: 10, sprite: 'villager', scene: 'market',
    title: b('A merchant’s venture', 'การลงทุนของพ่อค้า'),
    text: b('A merchant wants partners for a caravan of cyber-silk to the western deserts.', 'พ่อค้าต้องการหุ้นส่วนสำหรับกองคาราวานผ้าไหมไซเบอร์ไปยังทะเลทรายตะวันตก'),
    choices: [
      { label: b('Invest 20 jade', 'ลงทุน 20 หยก'), info: b('Triple it, or lose it', 'ได้สามเท่า หรือเสียหมด'), need: S => S.jade >= 20, check: { stat: 'mind', dc: 'medium' }, win: () => jade(40), lose: () => { jade(-20); say(b('The caravan never returns.', 'กองคาราวานไม่กลับมาอีกเลย')); }, ai: 3, risk: 1.5 },
      { label: b('Pass', 'ผ่าน'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'jiangshi_rising', age: [22, 400], repeat: true, gap: 12, sprite: 'jiangshi', scene: 'cemetery',
    title: b('Jiangshi in the cemetery', 'ผีกระโดดในสุสาน'),
    text: b('Hopping corpses with glowing talismans pour out of the old cemetery.', 'ศพกระโดดติดยันต์เรืองแสงหลั่งไหลออกมาจากสุสานเก่า'),
    choices: [
      { label: b('Seal them', 'ผนึกพวกมัน'), info: b('Jade and fame, or wounds', 'หยกและชื่อเสียง หรือบาดเจ็บ'), check: { stat: 'qi', dc: 'hard' }, win: () => { add('qi', 4); jade(25); add('charm', 2); }, lose: () => { health(-25, b('A jiangshi bites deep.', 'ผีกระโดดกัดคุณอย่างแรง')); if (G.mode !== 'dead' && Math.random() < 0.3 && (G.S.flags.mutations || 0) < 3 && !blocked(G.S, 'jiangshi')) { mutate('jiangshi'); remember(b('The bite goes cold, then colder. By morning your heart has stopped, and you are still walking.', 'แผลกัดเย็นลงเรื่อย ๆ พอรุ่งเช้าหัวใจคุณหยุดเต้น แต่คุณยังเดินอยู่')); } }, ai: 2, risk: 2.5 },
      { label: b('Bar your door', 'ลงกลอนประตู'), info: b('Safe', 'ปลอดภัย'), win: () => say(b('You wait out the night.', 'คุณรอจนผ่านพ้นค่ำคืน')) },
    ],
  },
  {
    id: 'assassin', age: [22, 400], repeat: true, gap: 14, sprite: 'crane', scene: 'lab', when: S => S.path === 'scientist' || S.flags.chip,
    title: b('A corporate assassin', 'มือสังหารบรรษัท'),
    text: b('A crane-masked assassin from the Zaibatsu has come for your research.', 'มือสังหารหน้ากากกระเรียนจากไซบัตสึมาเพื่อชิงงานวิจัยของคุณ'),
    choices: [
      { label: b('Fight', 'สู้'), info: b('Body roll', 'ทอยกาย'), check: { stat: 'body', dc: 'hard' }, win: () => { jade(30); loot(); }, lose: () => health(-35, b('The blade finds you.', 'ใบมีดหาคุณจนเจอ')), ai: 2, risk: 3 },
      { label: b('Hack their visor', 'แฮกหน้ากาก'), info: b('Analysis roll', 'ทอยการวิเคราะห์'), check: { stat: 'mind', dc: 'hard' }, win: () => { add('mind', 3); jade(20); }, lose: () => health(-30, b('Your hack fails.', 'การแฮกล้มเหลว')), ai: 2, risk: 3 },
    ],
  },
  {
    id: 'inheritance', age: [30, 60], sprite: 'merchant', scene: 'city', when: S => S.flags.noble,
    title: b('The family estate', 'มรดกตระกูล'),
    text: b('Your parents pass on, and the noble estate comes to you.', 'พ่อแม่ของคุณจากไป และมรดกของตระกูลตกเป็นของคุณ'),
    choices: [{ label: b('Accept it', 'รับมรดก'), info: b('+80 jade', '+80 หยก'), win: () => { jade(80); remember(b('You inherit the family estate.', 'คุณได้รับมรดกของตระกูล')); } }],
  },
  {
    id: 'disciple', age: [35, 900], repeat: true, gap: 20, sprite: 'villager', scene: 'sect',
    title: b('A disciple at the gate', 'ศิษย์ที่หน้าประตู'),
    text: b('A young one kneels in the rain and asks to learn from you.', 'เด็กหนุ่มสาวคุกเข่ากลางสายฝนขอเป็นศิษย์ของคุณ'),
    choices: [
      { label: b('Teach them', 'สอนเขา'), info: b('+Charm, heals the heart', '+เสน่ห์ เยียวยาจิตใจ'), check: { stat: 'charm', dc: 'medium' }, win: () => { add('charm', 4); corrupt(-10); remember(b('You take on a disciple.', 'คุณรับศิษย์คนหนึ่ง')); }, lose: () => say(b('They give up after a week.', 'เขายอมแพ้หลังผ่านไปหนึ่งสัปดาห์')), ai: 2 },
      { label: b('Send them away', 'ไล่ไป'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'dice_den', age: [18, 9999], repeat: true, gap: 8, sprite: 'market', scene: 'market',
    title: b('The dice den', 'บ่อนลูกเต๋า'),
    text: b('In a lantern-lit gambling den, a crowd shouts over a table of tumbling dice.', 'ในบ่อนพนันใต้แสงโคม ฝูงชนตะโกนรอบโต๊ะลูกเต๋าที่กลิ้งไปมา'),
    choices: [
      { label: b('Bet 10 jade', 'เดิมพัน 10 หยก'), info: b('Pure luck: double or lose', 'ดวงล้วน ๆ ได้สองเท่าหรือเสีย'), need: S => S.jade >= 10, check: { dc: 'medium' }, win: () => jade(10), lose: () => jade(-10), ai: 1, risk: 1 },
      { label: b('Walk away', 'เดินจากไป'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'drone_raid', age: [20, 9999], repeat: true, gap: 11, sprite: 'drone', scene: 'neoncity',
    when: S => PLACE[S.place]?.region === 'neon' || Math.random() < 0.15,
    title: b('Drone raid', 'โดรนบุก'),
    text: b('Temple security drones sweep your street, scanning faces.', 'โดรนรักษาความปลอดภัยของวิหารกวาดไปทั่วถนน สแกนใบหน้าทุกคน'),
    choices: [
      { label: b('Smash them', 'ทุบมัน'), info: b('Body roll', 'ทอยกาย'), check: { stat: 'body', dc: 'hard' }, win: () => { jade(15); loot(); }, lose: () => health(-20, b('Their beads cut you.', 'ลูกประคำของมันบาดคุณ')), ai: 1.5, risk: 2 },
      { label: b('Blend into the crowd', 'กลมกลืนไปกับฝูงชน'), info: b('Charm roll', 'ทอยเสน่ห์'), check: { stat: 'charm', dc: 'medium' }, win: () => say(b('They pass you by.', 'พวกมันผ่านคุณไป')), lose: () => health(-10, b('A drone clips you.', 'โดรนเฉี่ยวคุณ')) },
    ],
  },
  {
    id: 'hermit', age: [28, 120], sprite: 'master', scene: 'mountain',
    title: b('The hermit of Cloud Peak', 'ฤๅษีแห่งยอดเมฆา'),
    text: b('A hermit breathing in rhythm with the waterfall offers to teach you.', 'ฤๅษีที่หายใจเป็นจังหวะเดียวกับน้ำตกเสนอจะสอนคุณ'),
    choices: [
      { label: b('Learn the breathing', 'เรียนวิชาลมหายใจ'), info: b('Turtle Breathing (+5 years a level)', 'ลมหายใจเต่า (+5 ปีต่อระดับ)'), check: { stat: 'qi', dc: 'medium' }, win: () => learn('turtleBreath'), lose: () => add('qi', 1), ai: 4 },
      { label: b('Climb back down', 'ลงเขากลับไป'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'rooftop_fall', age: [18, 75], repeat: true, gap: 12, sprite: 'orb', scene: 'city',
    title: b('A slip on wet tiles', 'ลื่นบนกระเบื้องเปียก'),
    text: b('You slip while running across wet temple roofs.', 'คุณลื่นขณะวิ่งข้ามหลังคาวิหารที่เปียกฝน'),
    choices: [{ label: b('Catch yourself', 'คว้าไว้ให้ทัน'), info: b('Fail: a lasting injury', 'พลาด: บาดเจ็บเรื้อรัง'), check: { stat: 'body', dc: 'medium' }, win: () => add('body', 1), lose: () => { health(-15); sicken(b('bad knee', 'เข่าเสีย'), 3); }, risk: 2 }],
  },
  {
    id: 'night_market', age: [4, 9999], repeat: true, gap: 4, sprite: 'market', scene: 'market', weight: 1.2,
    title: b('Night market', 'ตลาดกลางคืน'),
    text: b('A lantern cart sells charms, pills and black-market chips.', 'รถเข็นโคมไฟขายเครื่องราง ยาเม็ด และชิปตลาดมืด'),
    shop: 'items',
  },
  {
    id: 'smithy', age: [12, 9999], repeat: true, gap: 6, sprite: 'master', scene: 'market',
    title: b('The mountain smithy', 'โรงตีเหล็กบนเขา'),
    text: b('A one-eyed smith hammers jade into steel beside a roaring forge.', 'ช่างตีเหล็กตาเดียวตีหยกผสมเหล็กข้างเตาหลอมที่ลุกโชน'),
    shop: 'weapons',
  },
];

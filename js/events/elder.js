// Life events for old age, from 60 on.
import { G, remember, say } from '../state.js';
import { add, health, jade, flag, moreYears, decay, corrupt } from '../status.js';
import { b } from '../i18n.js';

export default [
  {
    id: 'aching_bones', age: [60, 9999], repeat: true, gap: 4, sprite: 'healer', scene: 'village', when: () => decay() > 0,
    title: b('Aching bones', 'กระดูกปวดร้าว'),
    text: b('The cold rain gets into your bones these days.', 'ช่วงนี้ฝนเย็นซึมเข้าไปถึงกระดูก'),
    choices: [
      { label: b('Morning exercises', 'ออกกำลังยามเช้า'), info: b('Body roll for health', 'ทอยกายเพื่อสุขภาพ'), check: { stat: 'body', dc: 'medium' }, win: () => health(10), lose: () => health(-10, b('Your back gives out for a week.', 'หลังของคุณเจ็บไปทั้งสัปดาห์')), ai: 1, risk: 1 },
      { label: b('Rest by the stove', 'พักข้างเตา'), info: b('A little health', 'สุขภาพเล็กน้อย'), win: () => health(3) },
    ],
  },
  {
    id: 'grandchildren', age: [55, 120], sprite: 'villager', scene: 'village', when: S => S.flags.heir,
    title: b('Grandchildren', 'หลาน ๆ'),
    text: b('Small hands pull at your sleeves, begging for a story about the old days.', 'มือเล็ก ๆ ดึงแขนเสื้อคุณ ขอให้เล่าเรื่องเมื่อครั้งอดีต'),
    choices: [{ label: b('Tell them a story', 'เล่าเรื่องให้ฟัง'), info: b('Joy', 'ความสุข'), win: () => { flag('grand'); health(10); add('charm', 2); corrupt(-15); remember(b('You meet your grandchildren.', 'คุณได้พบหลาน ๆ')); } }],
  },
  {
    id: 'memoir', age: [60, 9999], sprite: 'orb', scene: 'city',
    title: b('Your memoir', 'บันทึกความทรงจำ'),
    text: b('A publisher in the upper city wants the story of your life.', 'สำนักพิมพ์ในนครชั้นบนอยากได้เรื่องราวชีวิตของคุณ'),
    choices: [
      { label: b('Write it', 'เขียน'), info: b('Analysis roll for jade', 'ทอยการวิเคราะห์เพื่อหยก'), check: { stat: 'mind', dc: 'medium' }, win: () => { jade(30); remember(b('Your memoir becomes a bestseller.', 'บันทึกของคุณกลายเป็นหนังสือขายดี')); }, lose: () => say(b('Nobody buys it.', 'ไม่มีใครซื้อเลย')) },
      { label: b('Keep your secrets', 'เก็บความลับไว้'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'immortal_peach', age: [50, 9999], repeat: true, gap: 30, sprite: 'spirit', scene: 'heaven',
    title: b('The Peach of Ten Thousand Years', 'ท้อหมื่นปี'),
    text: b('Rumor says a peach of long life ripens in a garden guarded by spirits.', 'ข่าวลือว่าลูกท้ออายุยืนกำลังสุกในสวนที่วิญญาณเฝ้า'),
    choices: [
      { label: b('Seek it', 'ออกตามหา'), info: b('+25 years, or injury', '+25 ปี หรือบาดเจ็บ'), check: { stat: 'qi', dc: 'heroic' }, win: () => moreYears(25, b('You eat the peach of ten thousand years. +25 years.', 'คุณกินท้อหมื่นปี อายุ +25 ปี')), lose: () => health(-20, b('The garden spirits drive you off.', 'วิญญาณเฝ้าสวนขับไล่คุณ')), ai: 5, risk: 2 },
      { label: b('Ignore the rumor', 'ไม่สนใจข่าวลือ'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'last_stand', age: [65, 9999], repeat: true, gap: 25, sprite: 'boss', scene: 'village',
    title: b('The Warden of the Ninth Gate', 'ผู้คุมประตูที่เก้า'),
    text: b('A towering warden marches on the village where you live.', 'ผู้คุมร่างยักษ์เดินทัพมายังหมู่บ้านของคุณ'),
    choices: [
      { label: b('Face him', 'เผชิญหน้า'), info: b('Legend, or grave wounds', 'เป็นตำนาน หรือบาดเจ็บสาหัส'), check: { stat: 'body', dc: 'heroic' }, win: () => { add('charm', 10); jade(60); remember(b('You defeat the Warden of the Ninth Gate.', 'คุณเอาชนะผู้คุมประตูที่เก้า')); }, lose: () => health(-40, b('The warden crushes you.', 'ผู้คุมบดขยี้คุณ')), ai: 3, risk: 4 },
      { label: b('Rally the young ones', 'ปลุกใจคนหนุ่มสาว'), info: b('Charm roll', 'ทอยเสน่ห์'), check: { stat: 'charm', dc: 'medium' }, win: () => say(b('The village drives him off together.', 'ชาวบ้านร่วมกันขับไล่เขา')), lose: () => health(-15, b('The village burns.', 'หมู่บ้านถูกเผา')) },
    ],
  },
];

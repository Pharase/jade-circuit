// Dreams and the spirit: choosing what to live for, and what lifts or wears down the will to go on.
import { G, say } from '../state.js';
import { add, health, jade, corrupt, spirit, setDream } from '../status.js';
import { DREAMS } from '../dreams.js';
import { pick } from '../util.js';
import { b, cat } from '../i18n.js';

// Three dreams you have not fulfilled yet, chosen when the event opens
const offer = S => (S.flags.dreamOffer ||= Object.keys(DREAMS).filter(k => !(S.dreamsDone || []).includes(k)).sort(() => Math.random() - 0.5).slice(0, 3));

export default [
  {
    id: 'new_dream', age: [16, 99999], repeat: true, gap: 6, weight: 2, sprite: 'orb', scene: 'mountain',
    when: S => !S.dream && Object.keys(DREAMS).some(k => !(S.dreamsDone || []).includes(k)) && (S.age < 500 || S.spirit < 90 || Math.random() < 0.5),
    title: b('A new dream', 'ความฝันใหม่'),
    text: S => (S.flags.dreamOffer = null, cat(b('Lying awake one night, you feel something stir: a want, a reason to see tomorrow. Spirit now: ', 'คืนหนึ่งที่นอนไม่หลับ คุณรู้สึกถึงบางอย่างที่ก่อตัว ความปรารถนา เหตุผลที่จะรอพรุ่งนี้ สภาพจิตใจตอนนี้: '), String(Math.round(S.spirit ?? 70)))),
    choices: S => [...offer(S).map(id => ({ label: DREAMS[id].name, info: cat(DREAMS[id].desc, b(' · fulfil it: +', ' · ทำสำเร็จ: +'), String(DREAMS[id].years), b(' years, +spirit', ' ปี +จิตใจ')), ai: 1.4, win: () => { S.flags.dreamOffer = null; setDream(id); } })),
      { label: b('Dream of nothing', 'ไม่ฝันถึงสิ่งใด'), info: b('Let the night pass', 'ปล่อยคืนนี้ผ่านไป'), ai: 0.1, win: () => { S.flags.dreamOffer = null; spirit(-3); } }],
  },
  {
    id: 'old_friend', age: [30, 99999], repeat: true, gap: 15, sprite: 'villager', scene: 'village',
    title: b('A letter from an old friend', 'จดหมายจากเพื่อนเก่า'),
    text: b('A letter arrives from someone you had almost forgotten. They remember you fondly.', 'จดหมายฉบับหนึ่งมาจากคนที่คุณแทบลืมไปแล้ว เขายังจำคุณได้ด้วยความรัก'),
    choices: [
      { label: b('Visit them', 'ไปเยี่ยม'), info: b('+Spirit, a little jade for the road', '+จิตใจ ใช้หยกเล็กน้อยเป็นค่าเดินทาง'), ai: 1.4, win: () => { jade(-10); spirit(15, b('You laugh until your sides hurt.', 'คุณหัวเราะจนท้องแข็ง')); } },
      { label: b('Write back', 'เขียนตอบ'), info: b('+Spirit', '+จิตใจ'), ai: 1, win: () => spirit(8) },
    ],
  },
  {
    id: 'grey_days', age: [40, 99999], repeat: true, gap: 12, sprite: 'orb', scene: 'village', when: S => (S.spirit ?? 70) < 50 || S.age >= 300,
    title: b('Grey days', 'วันสีเทา'),
    text: b('For weeks nothing tastes of anything. The days look the same.', 'หลายสัปดาห์แล้วที่ทุกอย่างจืดชืด ทุกวันดูเหมือนกันไปหมด'),
    choices: [
      { label: b('Take up something new', 'ลองทำสิ่งใหม่'), info: b('Analysis roll · +Spirit', 'ทอยการวิเคราะห์ · +จิตใจ'), check: { stat: 'mind', dc: 'medium' }, ai: 1.5, risk: 0.5, win: () => { add('mind', 2); spirit(18); }, lose: () => spirit(-6) },
      { label: b('Seek out people', 'ออกไปหาผู้คน'), info: b('Charm roll · +Spirit', 'ทอยเสน่ห์ · +จิตใจ'), check: { stat: 'charm', dc: 'medium' }, ai: 1.4, risk: 0.5, win: () => { add('charm', 2); spirit(18); }, lose: () => spirit(-6) },
      { label: b('Drown it in wine', 'จมอยู่กับสุรา'), info: b('+5 spirit now, hurts health', '+5 จิตใจตอนนี้ แต่เสียสุขภาพ'), ai: 0.3, win: () => { spirit(5); health(-10); corrupt(4); } },
    ],
  },
];

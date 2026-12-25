// The undead: rising as a jiangshi, the road back to a living human body,
// and what endless years do to those who never grow old.
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, mutate, moreYears, loseKind, liftCurse, curse, spirit, setForm, end, lifespan, ageless, lifeText } from '../status.js';
import { hasKind, blocked, UNDEAD } from '../species.js';
import { b, cat } from '../i18n.js';

const at = (...ids) => S => ids.includes(S.place);
const undead = S => S.form === 'lich' || UNDEAD.some(k => hasKind(S, k));

// Back to a living human body: the dead blood and the lich form go, and you get a fresh mortal span
function reborn() {
  const S = G.S;
  for (const k of UNDEAD) loseKind(k);
  if (S.form === 'lich') setForm('human');
  const need = S.age + 40 - lifespan(S);
  if (need > 0) moreYears(need);
  liftCurse('all'); corrupt(-40); health(40); add('charm', 4);
  S.flags.reborn = true;
  remember(cat(b('Your heart beats again. You are alive, and mortal. Lifespan: ', 'หัวใจของคุณกลับมาเต้นอีกครั้ง คุณมีชีวิตและกลับเป็นปุถุชน อายุขัย: '), lifeText()));
}

export default [
  {
    id: 'corpse_qi', age: [18, 99999], repeat: true, gap: 50, weight: 1.2, sprite: 'jiangshi', scene: 'cemetery',
    when: S => (S.flags.mutations || 0) < 3 && !blocked(S, 'jiangshi') && (at('old_cemetery', 'ghost_village', 'bone_pagoda', 'buried_tomb')(S) || Math.random() < 0.04),
    title: b('Corpse qi', 'ปราณศพ'),
    text: b('A Taoist corpse-herder rings his bell over a line of hopping dead. “Breathe their qi and you will never age,” he says. “You will never be warm again, either.”', 'นักพรตต้อนศพสั่นกระดิ่งเหนือแถวศพกระโดด "สูดปราณของพวกมันแล้วเจ้าจะไม่มีวันแก่" เขาว่า "แต่เจ้าก็จะไม่มีวันอบอุ่นอีกเช่นกัน"'),
    choices: [
      { label: b('Breathe the corpse qi', 'สูดปราณศพ'), info: b('Qi roll · become a jiangshi (never ages)', 'ทอยปราณ · กลายเป็นผีดิบ (ไม่มีวันแก่)'), check: { stat: 'qi', dc: 'medium' }, ai: 0.8, risk: 1,
        win: () => mutate('jiangshi'), lose: () => health(-20, b('The cold qi tears through your meridians.', 'ปราณเย็นฉีกผ่านเส้นลมปราณของคุณ')) },
      { label: b('Help herd the dead home', 'ช่วยต้อนศพกลับบ้าน'), info: b('+Jade, +Qi', '+หยก +ปราณ'), ai: 1.2, win: () => { jade(20); add('qi', 2); } },
    ],
  },
  {
    id: 'sticky_rice', age: [18, 99999], repeat: true, gap: 10, sprite: 'monk', scene: 'village', when: S => hasKind(S, 'jiangshi'),
    title: b('Sticky rice and mirrors', 'ข้าวเหนียวกับกระจก'),
    text: b('A Taoist priest has hung mirrors on every door and scattered sticky rice in the street. He knows what you are.', 'นักพรตแขวนกระจกไว้ทุกประตูและโปรยข้าวเหนียวไว้ทั่วถนน เขารู้ว่าคุณคืออะไร'),
    choices: [
      { label: b('Fight the priest', 'สู้กับนักพรต'), info: b('Body roll', 'ทอยกาย'), check: { stat: 'body', dc: 'hard' }, fight: true, ai: 1, risk: 1.5, win: () => { add('body', 2); corrupt(5); }, lose: () => health(-30, b('The rice burns like coals.', 'ข้าวเหนียวแผดเผาดั่งถ่านไฟ')) },
      { label: b('Hold your breath and slip past', 'กลั้นหายใจแล้วแอบผ่านไป'), info: b('Analysis roll', 'ทอยการวิเคราะห์'), check: { stat: 'mind', dc: 'medium' }, ai: 1.2, risk: 0.8, win: () => say(b('Jiangshi find living breath. Holding yours, you pass like a shadow.', 'ผีดิบหาคนจากลมหายใจ เมื่อคุณกลั้นไว้ก็ผ่านไปดั่งเงา')), lose: () => health(-15, b('A mirror catches you and you stagger back.', 'กระจกจับภาพคุณได้ คุณเซถอยหลัง')) },
    ],
  },
  {
    id: 'lotus_rebirth', age: [20, 99999], repeat: true, gap: 40, weight: 1.4, sprite: 'spirit', scene: 'heaven',
    when: S => undead(S) && (at('peach_garden', 'celestial_stairs', 'palace_clouds', 'floating_isles', 'bell_town')(S) || Math.random() < 0.05),
    title: b('The lotus rebirth', 'กายบัวคืนชีพ'),
    text: S => cat(b('A celestial holds out a red lotus. “I once rebuilt a dead boy from lotus roots. I can give ', 'เทพองค์หนึ่งยื่นดอกบัวแดงให้ "ข้าเคยสร้างเด็กที่ตายแล้วขึ้นใหม่จากรากบัว ข้ามอบ'), S.form === 'lich' ? b('a lich', 'ลิช') : b('the dead', 'ผู้ตาย'), b(' a living body too. You will be human, warm, and mortal again.”', 'ร่างที่มีชีวิตได้เช่นกัน เจ้าจะเป็นมนุษย์ อบอุ่น และกลับเป็นปุถุชนอีกครั้ง"')),
    choices: S => [
      { label: b('Be reborn in the lotus', 'คืนชีพในดอกบัว'), info: b('Qi roll · become a living human again (+40 years from now)', 'ทอยปราณ · กลับเป็นมนุษย์ที่มีชีวิต (+40 ปีนับจากนี้)'), check: { stat: 'qi', dc: S.form === 'lich' ? 'heroic' : 'hard' }, ai: 0.3 + Math.min(2, S.age / 600), risk: 0.6,
        win: reborn, lose: () => { health(-15, b('The lotus wilts in your cold hands. Not yet.', 'ดอกบัวเหี่ยวในมือเย็นเฉียบของคุณ ยังไม่ถึงเวลา')); corrupt(-5); } },
      { label: b('Pay the temple for the rite', 'ถวายวัดเพื่อประกอบพิธี'), info: b('300 jade · no roll', '300 หยก · ไม่ต้องทอย'), need: s => s.jade >= 300, ai: 0.2 + Math.min(1.5, S.age / 800), win: () => { jade(-300); reborn(); } },
      { label: b('Stay as you are', 'คงเป็นแบบเดิม'), info: b('Keep your endless years', 'รักษาชีวิตไร้สิ้นสุดไว้'), ai: 1, win: () => say(b('The celestial lets the lotus fall into the pond.', 'เทพปล่อยดอกบัวลงในสระ')) },
    ],
  },
  {
    // Heaven tests those who refuse to die, harder every century: the price of an endless life
    id: 'age_tribulation', age: [300, 99999], repeat: true, gap: 90, weight: 4, sprite: 'orb', scene: 'heaven', when: S => ageless(S),
    title: b('Heavenly tribulation', 'ทัณฑ์สวรรค์'),
    text: S => cat(b('Black clouds coil over you. Heaven sends lightning to those who live too long, and at ', 'เมฆดำม้วนตัวเหนือคุณ สวรรค์ส่งสายฟ้าลงมายังผู้มีชีวิตยาวเกินไป และเมื่ออายุ '), String(Math.floor(S.age)), b(' years, it sends a great deal.', ' ปี สายฟ้าก็มามากเหลือเกิน')),
    choices: S => { const dc = S.age < 600 ? 'hard' : S.age < 1200 ? 'heroic' : S.age < 2500 ? 'legendary' : 'mythic', hit = 30 + Math.floor(S.age / 60); return [
      { label: b('Endure the lightning', 'รับสายฟ้า'), info: cat(b('Qi roll · fail: −', 'ทอยปราณ · พลาด: −'), String(hit), b(' health', ' สุขภาพ')), check: { stat: 'qi', dc }, fight: true, ai: 1.5, risk: 1,
        win: () => { add('qi', 3); health(10); say(b('The last bolt fades. Heaven will try again in a century.', 'สายฟ้าสุดท้ายจางหาย สวรรค์จะลองอีกครั้งในศตวรรษหน้า')); }, lose: () => health(-hit, b('The lightning tears through you.', 'สายฟ้าฉีกผ่านร่างคุณ')) },
      { label: b('Hide deep underground', 'หลบลึกใต้ดิน'), info: cat(b('Body roll · fail: −', 'ทอยกาย · พลาด: −'), String(Math.round(hit * 0.7)), b(' health, the heart darkens', ' สุขภาพ ใจมืดลง')), check: { stat: 'body', dc }, ai: 1.2, risk: 0.8,
        win: () => corrupt(5), lose: () => { health(-Math.round(hit * 0.7), b('The earth cracks and the lightning finds you anyway.', 'แผ่นดินแยกและสายฟ้าก็ยังตามหาคุณจนเจอ')); corrupt(8); } },
    ]; },
  },
  {
    id: 'endless_years', age: [400, 99999], repeat: true, gap: 60, weight: 2, sprite: 'orb', scene: 'heaven', when: S => ageless(S),
    title: b('The weight of endless years', 'น้ำหนักของกาลเวลาไร้สิ้นสุด'),
    text: S => cat(b('You have lived ', 'คุณมีชีวิตมาแล้ว '), String(Math.floor(S.age)), b(' years. Everyone you knew as a child is dust. Your body will never fail you, but your heart is tired.', ' ปี ทุกคนที่คุณรู้จักตอนเด็กกลายเป็นธุลีไปแล้ว ร่างกายจะไม่มีวันทรยศคุณ แต่หัวใจของคุณเหนื่อยล้า')),
    choices: S => [
      { label: b('Go on living', 'มีชีวิตต่อไป'), info: b('Charm roll · find something new to love', 'ทอยเสน่ห์ · หาสิ่งใหม่ให้รัก'), check: { stat: 'charm', dc: 'hard' }, ai: 2, risk: 0.5,
        win: () => { add('charm', 3); health(10); spirit(10); say(b('A student, a garden, a new city. There is always one more thing to see.', 'ลูกศิษย์ สวน เมืองใหม่ ยังมีบางสิ่งให้ดูอีกเสมอ')); }, lose: () => { health(-20, b('The years press down on you.', 'กาลเวลากดทับคุณ')); spirit(-10); corrupt(8); } },
      { label: b('Lay down and rest at last', 'นอนลงพักผ่อนในที่สุด'), info: b('End this life in peace (the goal is a long life)', 'จบชีวิตนี้อย่างสงบ (เป้าหมายคือการมีชีวิตยืนยาว)'), ai: 0.02, win: () => end(cat(b('After ', 'หลังจาก '), String(Math.floor(S.age)), b(' years, you lay down your endless life and rest.', ' ปี คุณวางชีวิตไร้สิ้นสุดลงและพักผ่อนในที่สุด'))) },
    ],
  },
];

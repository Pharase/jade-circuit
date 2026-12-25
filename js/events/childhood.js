// Life events from birth to age 12.
// Event fields: id, title, text, age [min, max], weight, sprite, scene, when(S), repeat, gap, choices.
// Choice fields: label, info, check { stat, dc }, need(S), win(v), lose(v), ai, risk.
// Every text is b(english, thai).
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, loot } from '../status.js';
import { b } from '../i18n.js';

export default [
  {
    id: 'birth', age: [0, 0.6], weight: 9999, sprite: 'orb', scene: 'village',
    title: b('Born under the jade moon', 'ถือกำเนิดใต้จันทร์หยก'),
    text: S => b(`Rain drums on the tiled roofs as ${S.name} takes a first breath. Fate rolls the dice for your family.`, `สายฝนกระทบหลังคากระเบื้อง ขณะที่ ${S.name} สูดลมหายใจแรก ชะตาทอยลูกเต๋าเลือกครอบครัวให้คุณ`),
    choices: [{
      label: b('Take your first breath', 'สูดลมหายใจแรก'), info: b('High rolls mean a richer house', 'แต้มสูงได้เกิดในบ้านที่ร่ำรวย'), check: { dc: 'medium' },
      win: () => { flag('noble'); const lab = ['synth', 'machine'].includes(G.S.species); G.S.place = lab ? 'upper_spire' : 'jade_city'; jade(30); add('mind', 3); add('charm', 2); remember(lab ? b('You wake in a gleaming tower of the upper city, made to order for a rich house.', 'คุณตื่นขึ้นในหอคอยแวววาวแห่งนครชั้นบน ถูกสร้างตามสั่งให้ตระกูลร่ำรวย') : b('You are born into a noble house of Jade City.', 'คุณเกิดในตระกูลขุนนางแห่งนครหยก')); },
      lose: () => { flag('poor'); add('body', 3); add('qi', 1); remember(b('You are born to rice farmers under the city wall.', 'คุณเกิดในครอบครัวชาวนาใต้กำแพงเมือง')); },
    }],
  },
  {
    id: 'first_steps', age: [1, 2.5], sprite: 'orb', scene: 'village',
    title: b('First steps', 'ก้าวแรก'),
    text: b('You pull yourself up and wobble across the room. Three things catch your eye.', 'คุณพยุงตัวลุกขึ้นและเดินโซเซข้ามห้อง มีสามสิ่งที่สะดุดตา'),
    choices: [
      { label: b('Toddle to the sword rack', 'เตาะแตะไปที่ชั้นวางดาบ'), info: b('+Body', '+กาย'), check: { stat: 'body', dc: 'easy' }, win: () => add('body', 3), lose: () => health(-5, b('You bump your head on the rack.', 'คุณหัวโขกชั้นวาง')) },
      { label: b('Toddle to the scrolls', 'เตาะแตะไปที่คัมภีร์'), info: b('+Analysis', '+การวิเคราะห์'), check: { stat: 'mind', dc: 'easy' }, win: () => add('mind', 3), lose: () => say(b('You chew on a scroll instead.', 'คุณเอาคัมภีร์เข้าปากแทน')) },
      { label: b('Toddle to the glowing chip', 'เตาะแตะไปที่ชิปเรืองแสง'), info: b('+Analysis, a strange future', '+การวิเคราะห์ อนาคตแปลกประหลาด'), check: { stat: 'mind', dc: 'easy' }, win: () => { flag('chip'); add('mind', 2); remember(b('You find a humming data chip and refuse to let go of it.', 'คุณพบชิปข้อมูลที่ส่งเสียงหึ่ง และไม่ยอมปล่อยมือ')); }, lose: () => health(-3, b('The chip gives you a tiny shock.', 'ชิปช็อตคุณเบา ๆ')) },
    ],
  },
  {
    id: 'spirit_fever', age: [2, 9], sprite: 'orb', scene: 'village',
    title: b('Spirit fever', 'ไข้วิญญาณ'),
    text: b('A burning fever comes with the monsoon. The herbalist shakes their head.', 'ไข้ร้อนรุมมากับมรสุม หมอสมุนไพรส่ายหน้า'),
    choices: [
      { label: b('Fight it off', 'ต่อสู้กับไข้'), info: b('Fail: a lasting sickness', 'พลาด: ป่วยเรื้อรัง'), check: { stat: 'body', dc: 'medium' }, win: () => { add('body', 2); say(b('You sweat the fever out.', 'คุณขับไข้ออกมาทางเหงื่อ')); }, lose: () => { health(-15); sicken(b('weak lungs', 'ปอดอ่อนแอ'), 8); }, risk: 3 },
      { label: b('Drink bitter tea · 5 jade', 'ดื่มชาขม · 5 หยก'), info: b('Safe, costs jade', 'ปลอดภัย เสียหยก'), need: S => S.jade >= 5, win: () => { jade(-5); health(-5, b('The tea is foul, but it works.', 'ชาขมปี๋ แต่ได้ผล')); } },
    ],
  },
  {
    id: 'wandering_master', age: [5, 12], sprite: 'master', scene: 'village',
    title: b('A wandering master watches', 'ปรมาจารย์พเนจรเฝ้ามอง'),
    text: b('An old master in an orange robe stops to watch you play at fighting with a stick.', 'ปรมาจารย์ชราในชุดคลุมสีส้มหยุดดูคุณเล่นฟันดาบด้วยกิ่งไม้'),
    choices: [
      { label: b('Show your stance', 'แสดงท่าตั้งรับ'), info: b('+Qi, talent', '+ปราณ พรสวรรค์'), check: { stat: 'qi', dc: 'medium' }, win: () => { flag('talent'); add('qi', 8); remember(b('A wandering master sees talent in you.', 'ปรมาจารย์พเนจรเห็นพรสวรรค์ในตัวคุณ')); }, lose: () => { add('charm', 1); say(b('The master smiles and walks on.', 'ปรมาจารย์ยิ้มแล้วเดินจากไป')); }, ai: 3 },
      { label: b('Hide behind the well', 'แอบหลังบ่อน้ำ'), info: b('Nothing happens', 'ไม่มีอะไรเกิดขึ้น'), win: () => say(b('The master laughs and leaves a sweet bun.', 'ปรมาจารย์หัวเราะแล้ววางซาลาเปาไว้ให้')) },
    ],
  },
  {
    id: 'bully', age: [6, 12], sprite: 'villager', scene: 'village',
    title: b('Mud and pride', 'โคลนกับศักดิ์ศรี'),
    text: b("The magistrate's child shoves you into the mud in front of everyone.", 'ลูกของนายอำเภอผลักคุณล้มลงโคลนต่อหน้าทุกคน'),
    choices: [
      { label: b('Push back', 'ผลักกลับ'), info: b('+Body or a bruise', '+กาย หรือฟกช้ำ'), check: { stat: 'body', dc: 'medium' }, win: () => { add('body', 2); add('charm', 1); }, lose: () => health(-10, b('You lose the scuffle.', 'คุณแพ้การตะลุมบอน')) },
      { label: b('Talk your way out', 'พูดเอาตัวรอด'), info: b('+Charm', '+เสน่ห์'), check: { stat: 'charm', dc: 'medium' }, win: () => add('charm', 3), lose: () => add('charm', -1) },
      { label: b('Walk away', 'เดินหนี'), info: b('+Analysis', '+การวิเคราะห์'), win: () => add('mind', 1) },
    ],
  },
  {
    id: 'fox_riddle', age: [5, 12], sprite: 'spirit', scene: 'bamboo',
    title: b('The fox spirit’s riddle', 'ปริศนาของวิญญาณจิ้งจอก'),
    text: b('A nine-tailed fox with LED eyes blocks the bamboo path. “Answer, little one.”', 'จิ้งจอกเก้าหางดวงตาไฟ LED ขวางทางในป่าไผ่ "ตอบมาสิ เจ้าตัวน้อย"'),
    choices: [
      { label: b('Answer the riddle', 'ตอบปริศนา'), info: b('Fail: a curse', 'พลาด: ต้องคำสาป'), check: { stat: 'mind', dc: 'hard' }, win: () => { add('qi', 5); add('mind', 3); loot(); }, lose: () => sicken(b('fox curse', 'คำสาปจิ้งจอก'), 5), ai: 2, risk: 2 },
      { label: b('Run home', 'วิ่งกลับบ้าน'), info: b('Safe', 'ปลอดภัย'), win: () => say(b('You run all the way home.', 'คุณวิ่งกลับบ้านไม่หยุด')) },
    ],
  },
  {
    id: 'village_school', age: [6, 12], sprite: 'master', scene: 'village',
    title: b('The village school exam', 'สอบโรงเรียนประจำหมู่บ้าน'),
    text: b('The teacher holds up a scroll of characters and a cracked tablet of code.', 'ครูชูคัมภีร์ตัวอักษรกับแท็บเล็ตโค้ดที่แตกร้าว'),
    choices: [
      { label: b('Sit the exam', 'เข้าสอบ'), info: b('+Analysis', '+การวิเคราะห์'), check: { stat: 'mind', dc: 'medium' }, win: () => { add('mind', 5); flag('school'); remember(b('You top the village school exam.', 'คุณสอบได้ที่หนึ่งของหมู่บ้าน')); }, lose: () => add('mind', 1) },
      { label: b('Skip and climb trees', 'โดดเรียนไปปีนต้นไม้'), info: b('+Body', '+กาย'), win: () => add('body', 2) },
    ],
  },
  {
    id: 'fallen_drone', age: [6, 12], sprite: 'drone', scene: 'village',
    title: b('A drone in the rice field', 'โดรนตกในนาข้าว'),
    text: b('A broken courier drone sputters in the mud, its belly full of parts.', 'โดรนส่งของพังเสียงดังแปร่งอยู่ในโคลน ท้องของมันเต็มไปด้วยชิ้นส่วน'),
    choices: [
      { label: b('Repair it', 'ซ่อมมัน'), info: b('+Analysis, jade', '+การวิเคราะห์ ได้หยก'), check: { stat: 'mind', dc: 'hard' }, win: () => { flag('chip'); add('mind', 4); jade(10); }, lose: () => health(-5, b('It zaps you.', 'มันช็อตคุณ')) },
      { label: b('Sell it for scrap', 'ขายเป็นเศษเหล็ก'), info: b('+8 jade', '+8 หยก'), win: () => jade(8) },
    ],
  },
  {
    id: 'wooden_sword', age: [7, 12], sprite: 'villager', scene: 'village',
    title: b('A gift from grandfather', 'ของขวัญจากคุณปู่'),
    text: b('Your grandfather carves you a wooden sword from peach wood.', 'คุณปู่แกะสลักดาบไม้จากไม้ท้อให้คุณ'),
    choices: [{ label: b('Take it', 'รับไว้'), info: b('Wooden sword, +1 Body rolls', 'ดาบไม้ +1 การทอยกาย'), win: () => { G.S.weapons.includes('woodSword') || G.S.weapons.push('woodSword'); G.S.weapon = 'woodSword'; remember(b('Grandfather gives you a peach-wood sword.', 'คุณปู่มอบดาบไม้ท้อให้คุณ')); } }],
  },
];

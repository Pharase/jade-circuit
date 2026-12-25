// Events for each path: breakthroughs, the lich ritual, implants, mind upload, ascension.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, learn, advance, setForm, moreYears, end, lifespan, corrupt, gainWeapon } from '../status.js';
import { PATHS } from '../paths.js';
import { b, cat } from '../i18n.js';

const TIER = ['medium', 'hard', 'heroic', 'legendary', 'divine', 'divine'];
const nextRank = S => PATHS[S.path].ranks[S.rank + 1];

export default [
  // ---- martial cultivator ----
  {
    id: 'seclusion', age: [15, 99999], repeat: true, gap: 2, sprite: 'master', scene: 'sect', when: S => S.path === 'cultivator',
    title: b('Closed-door training', 'เก็บตัวฝึกวิชา'),
    text: b('You sit beneath a waterfall and draw qi through your meridians.', 'คุณนั่งใต้น้ำตกและดึงปราณผ่านเส้นลมปราณ'),
    choices: [
      { label: b('Train', 'ฝึก'), info: b('+Qi, maybe Flowing Palm', '+ปราณ อาจได้ฝ่ามือสายน้ำ'), check: { stat: 'qi', dc: 'medium' }, win: () => { add('qi', 4); if (Math.random() < 0.3) learn('flowingPalm'); }, lose: () => add('qi', 1), ai: 2 },
      { label: b('Spar with juniors', 'ประลองกับรุ่นน้อง'), info: b('+Body', '+กาย'), win: () => add('body', 2) },
    ],
  },
  {
    id: 'breakthrough', age: [16, 99999], repeat: true, gap: 4, sprite: 'orb', scene: 'mountain', quest: true,
    when: S => S.path === 'cultivator' && S.rank < PATHS.cultivator.ranks.length - 1 && S.stats.qi >= 15 + S.rank * 17,
    title: b('A breakthrough calls', 'ถึงคราวทะลวงขั้น'),
    text: S => cat(b('Your qi presses against its limit. You could break through to ', 'ปราณของคุณกดดันถึงขีดจำกัด คุณอาจทะลวงสู่ขั้น'), nextRank(S), '.'),
    choices: [
      { label: b('Break through', 'ทะลวงขั้น'), info: b('Fail: qi deviation, darkens the heart', 'พลาด: ธาตุไฟเข้าแทรก ใจมืดลง'), check: S => ({ stat: 'qi', dc: TIER[S.rank] }),
        win: () => { advance(); add('qi', 3); if (G.S.rank >= PATHS.cultivator.ranks.length - 1) setForm('immortal'); },
        lose: () => { health(-20 - 8 * G.S.rank); corrupt(10 + 5 * G.S.rank); sicken(b('qi deviation', 'ธาตุไฟเข้าแทรก'), 8 + 8 * G.S.rank); }, ai: 6, risk: 3 + G.S.rank },
      { label: b('Wait and steady your qi', 'รอและทำปราณให้นิ่ง'), info: b('+Qi', '+ปราณ'), win: () => add('qi', 2) },
    ],
  },
  {
    id: 'tribulation', age: [150, 99999], repeat: true, gap: 60, sprite: 'orb', scene: 'heaven', when: S => S.path === 'cultivator' && S.rank >= 3,
    title: b('Heavenly tribulation', 'ทัณฑ์สวรรค์'),
    text: b('Black clouds gather and nine bolts of lightning hunt for you.', 'เมฆดำรวมตัว และสายฟ้าเก้าสายตามล่าคุณ'),
    choices: [{ label: b('Endure the lightning', 'รับสายฟ้า'), info: b('+200 years, or near death', '+200 ปี หรือเฉียดตาย'), check: { stat: 'qi', dc: 'legendary' }, win: () => moreYears(200, b('You survive the heavenly tribulation. +200 years.', 'คุณรอดจากทัณฑ์สวรรค์ อายุ +200 ปี')), lose: () => health(-55, b('The lightning burns you to the bone.', 'สายฟ้าเผาคุณถึงกระดูก')), risk: 3 }],
  },
  // ---- martial arts for everyone ----
  {
    id: 'practice', age: [10, 99999], repeat: true, gap: 3, sprite: 'master', scene: 'sect', weight: 1.3, when: S => Object.keys(S.skills).length > 0,
    title: b('Practice at dawn', 'ฝึกยามรุ่งอรุณ'),
    text: b('Mist hangs over the training yard. Which art will you polish today?', 'หมอกปกคลุมลานฝึก วันนี้คุณจะขัดเกลาวิชาใด'),
    choices: S => [
      ...Object.keys(S.skills).filter(id => S.skills[id] < 5).slice(0, 3).map(id => ({
        art: id, label: { en: 'Train ' + id, th: id }, info: b('Raise its level', 'เพิ่มระดับ'), check: { stat: 'body', dc: 'medium' }, train: true, ai: 2,
      })),
      { label: b('Rest instead', 'พักแทน'), info: b('A little health', 'สุขภาพเล็กน้อย'), win: () => health(5) },
    ],
  },
  {
    id: 'manual', age: [12, 99999], repeat: true, gap: 15, sprite: 'chest', scene: 'cemetery',
    title: b('A manual in an old tomb', 'คัมภีร์ในสุสานเก่า'),
    text: b('Behind a cracked tomb door lies a bamboo manual, glowing faintly.', 'หลังประตูสุสานที่แตกร้าว มีคัมภีร์ไม้ไผ่เรืองแสงจาง ๆ'),
    choices: [
      { label: b('Study the Nine Dragons Fist', 'ศึกษาหมัดเก้ามังกร'), info: b('A strong Body art', 'วิชากายทรงพลัง'), check: { stat: 'body', dc: 'hard' }, win: () => learn('nineDragons'), lose: () => health(-10, b('You tear a muscle.', 'คุณกล้ามเนื้อฉีก')), ai: 3 },
      { label: b('Study the Cloud Step', 'ศึกษาก้าวเมฆา'), info: b('A light-foot art', 'วิชาตัวเบา'), check: { stat: 'qi', dc: 'medium' }, win: () => learn('cloudStep'), lose: () => add('qi', 1), ai: 2 },
      { label: b('Leave the dead in peace', 'ปล่อยให้คนตายได้พัก'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  // ---- wizard ----
  {
    id: 'forbidden_library', age: [15, 99999], repeat: true, gap: 3, sprite: 'mage', scene: 'academy', when: S => S.path === 'wizard',
    title: b('The forbidden library', 'หอสมุดต้องห้าม'),
    text: b('Glowing glyphs crawl across the pages of a book chained to the wall.', 'อักษรเรืองแสงคลานไปทั่วหน้าหนังสือที่ถูกล่ามโซ่ไว้กับผนัง'),
    choices: [
      { label: b('Read it', 'อ่าน'), info: b('+Analysis, or spell burn', '+การวิเคราะห์ หรือเวทเผาไหม้'), check: { stat: 'mind', dc: 'medium' }, win: () => add('mind', 4), lose: () => sicken(b('spell burn', 'แผลเวทเผาไหม้'), 3), ai: 2 },
      { label: b('Practise simple spells', 'ฝึกเวทง่าย ๆ'), info: b('+Qi', '+ปราณ'), win: () => add('qi', 2) },
    ],
  },
  {
    id: 'circle', age: [16, 99999], repeat: true, gap: 4, sprite: 'mage', scene: 'academy', quest: true,
    when: S => S.path === 'wizard' && S.rank < PATHS.wizard.ranks.length - 1 && S.stats.mind >= 18 + S.rank * 16,
    title: b('The circle trial', 'การทดสอบวงเวท'),
    text: S => cat(b('The archmages will test you for ', 'เหล่าอัครจอมเวทจะทดสอบคุณสู่ '), nextRank(S), '.'),
    choices: [
      { label: b('Take the trial', 'เข้ารับการทดสอบ'), info: b('Fail: injury', 'พลาด: บาดเจ็บ'), check: S => ({ stat: 'mind', dc: TIER[S.rank] }), win: () => { advance(); add('qi', 3); if (G.S.rank >= 4) gainWeapon('runeStaff'); }, lose: () => { corrupt(8); health(-15, b('Your spell rebounds.', 'เวทของคุณสะท้อนกลับ')); }, ai: 6, risk: 2 },
      { label: b('Study more first', 'ศึกษาเพิ่มก่อน'), info: b('+Analysis', '+การวิเคราะห์'), win: () => add('mind', 2) },
    ],
  },
  {
    id: 'phylactery', age: [45, 99999], sprite: 'mage', scene: 'cemetery', quest: true, when: S => S.path === 'wizard' && S.rank >= 2 && S.form === 'human',
    title: b('The phylactery ritual', 'พิธีโถวิญญาณ'),
    text: b('In a jade jar, you can bind your soul and cheat death forever. The cost is your warmth.', 'ในโถหยก คุณสามารถผนึกวิญญาณและโกงความตายได้ตลอดกาล ราคาคือความอบอุ่นในใจ'),
    choices: [
      { label: b('Become a lich', 'กลายเป็นลิช'), info: b('+2000 years, -Charm, darkens the heart', '+2000 ปี -เสน่ห์ ใจมืดลง'), check: { stat: 'qi', dc: 'legendary' }, win: () => { setForm('lich'); add('charm', -20); learn('necromancy'); corrupt(20); }, lose: () => { health(-30); sicken(b('soul rot', 'วิญญาณเน่า'), 25); }, ai: 8, risk: 4 },
      { label: b('Stay alive and mortal', 'มีชีวิตแบบมนุษย์ต่อไป'), info: b('Refuse', 'ปฏิเสธ'), win: () => { flag('refusedLich'); remember(b('You refuse to become a lich.', 'คุณปฏิเสธที่จะเป็นลิช')); } },
    ],
  },
  {
    id: 'paladins', age: [60, 99999], repeat: true, gap: 25, sprite: 'crane', scene: 'cemetery', when: S => S.form === 'lich',
    title: b('Paladins at the crypt', 'อัศวินศักดิ์สิทธิ์บุกสุสาน'),
    text: b('Holy warriors with plasma halberds storm your tower.', 'นักรบศักดิ์สิทธิ์ถือง้าวพลาสมาบุกหอคอยของคุณ'),
    choices: [{ label: b('Raise the dead', 'ปลุกคนตาย'), info: b('Qi roll', 'ทอยปราณ'), check: { stat: 'qi', dc: 'hard' }, win: () => { jade(50); add('qi', 3); }, lose: () => health(-40, b('Holy fire scorches your bones.', 'ไฟศักดิ์สิทธิ์แผดเผากระดูกของคุณ')), risk: 3 }],
  },
  // ---- mad scientist ----
  {
    id: 'midnight_experiment', age: [15, 99999], repeat: true, gap: 3, sprite: 'scientist', scene: 'lab', when: S => S.path === 'scientist',
    title: b('Midnight experiment', 'การทดลองเที่ยงคืน'),
    text: b('Sparks fly as you splice a frog with a quantum battery.', 'ประกายไฟแตกกระจายขณะคุณผสมกบเข้ากับแบตเตอรี่ควอนตัม'),
    choices: [
      { label: b('Push the voltage', 'เพิ่มแรงดันไฟ'), info: b('+Analysis, jade', '+การวิเคราะห์ ได้หยก'), check: { stat: 'mind', dc: 'medium' }, win: () => { add('mind', 3); jade(10); }, lose: () => health(-8, b('It explodes.', 'มันระเบิด')), ai: 2 },
      { label: b('Write up your notes', 'จดบันทึก'), info: b('+Analysis', '+การวิเคราะห์'), win: () => add('mind', 1) },
    ],
  },
  {
    id: 'implant', age: [18, 99999], repeat: true, gap: 4, sprite: 'scientist', scene: 'lab', quest: true,
    when: S => S.path === 'scientist' && S.rank < PATHS.scientist.ranks.length - 1 && S.stats.mind >= 18 + S.rank * 15,
    title: b('The next implant', 'อวัยวะเทียมชิ้นต่อไป'),
    text: S => cat(b('Your lab has built the next implant: ', 'แล็บของคุณสร้างอวัยวะเทียมชิ้นต่อไปแล้ว: '), nextRank(S), b('. Installing it costs 40 jade.', ' การติดตั้งมีค่า 40 หยก')),
    choices: [
      { label: b('Install it · 40 jade', 'ติดตั้ง · 40 หยก'), info: b('Fail: rejection', 'พลาด: ร่างกายต่อต้าน'), need: S => S.jade >= 40, check: S => ({ stat: 'mind', dc: TIER[S.rank] }),
        win: () => { jade(-40); advance(); add('body', 5); add('charm', -2); if (G.S.rank === 2) gainWeapon('teslaGlove'); }, lose: () => { jade(-40); corrupt(8); sicken(b('implant rejection', 'ร่างกายต่อต้านอวัยวะเทียม'), 8); }, ai: 6, risk: 2 },
      { label: b('Not yet', 'ยังก่อน'), info: b('Nothing', 'ไม่มีอะไร'), win: () => {} },
    ],
  },
  {
    id: 'upload', age: [50, 99999], sprite: 'scientist', scene: 'lab', quest: true, when: S => S.path === 'scientist' && S.rank >= 3 && S.form === 'human',
    title: b('Upload your mind', 'อัปโหลดจิต'),
    text: b('The city grid can hold a copy of you, free of flesh. If the copy survives.', 'เครือข่ายเมืองสามารถเก็บสำเนาของคุณโดยไม่มีเนื้อหนัง ถ้าสำเนารอด'),
    choices: [
      { label: b('Upload', 'อัปโหลด'), info: b('+600 years as a digital ghost', '+600 ปี เป็นวิญญาณดิจิทัล'), check: { stat: 'mind', dc: 'legendary' }, win: () => setForm('digital'), lose: () => { health(-40); sicken(b('neural burn', 'ประสาทไหม้'), 20); }, ai: 8, risk: 4 },
      { label: b('Stay in your body', 'อยู่ในร่างเดิม'), info: b('Refuse', 'ปฏิเสธ'), win: () => remember(b('You choose to stay in your body.', 'คุณเลือกที่จะอยู่ในร่างของตัวเอง')) },
    ],
  },
  {
    id: 'data_storm', age: [60, 99999], repeat: true, gap: 20, sprite: 'drone', scene: 'city', when: S => S.form === 'digital',
    title: b('Data storm', 'พายุข้อมูล'),
    text: b('A virus storm tears through the city grid where you live.', 'พายุไวรัสฉีกทะลุเครือข่ายเมืองที่คุณอาศัยอยู่'),
    choices: [{ label: b('Firewall yourself', 'ตั้งไฟร์วอลล์'), info: b('Analysis roll', 'ทอยการวิเคราะห์'), check: { stat: 'mind', dc: 'hard' }, win: () => add('mind', 3), lose: () => health(-30, b('Corruption eats part of you.', 'ไวรัสกัดกินบางส่วนของคุณ')), risk: 3 }],
  },
  // ---- ending for the very long-lived ----
  {
    id: 'ascension', age: [300, 99999], sprite: 'orb', scene: 'heaven', when: S => lifespan(S) >= 1000 && S.path !== 'demonic',
    title: b('The gate of heaven', 'ประตูสวรรค์'),
    text: b('After centuries, a gate of light opens above the neon clouds.', 'หลังผ่านไปหลายศตวรรษ ประตูแห่งแสงเปิดออกเหนือเมฆนีออน'),
    choices: [
      { label: b('Ascend', 'ขึ้นสู่สวรรค์'), info: b('End this life in glory', 'จบชีวิตนี้อย่างรุ่งโรจน์'), win: () => end(b('You ascended beyond the world.', 'คุณขึ้นสู่สวรรค์เหนือโลกนี้')), ai: 0.5 },
      { label: b('Stay among mortals', 'อยู่กับมนุษย์ต่อ'), info: b('Keep living', 'มีชีวิตต่อไป'), win: () => remember(b('You turn away from heaven to stay in the world.', 'คุณหันหลังให้สวรรค์เพื่ออยู่ในโลกนี้')) },
    ],
  },
];

// Monster transformations: vampire, werewolf and beast demon, and the life that comes after.
// They happen in fitting places (haunted lands, deep forests, peaks and desert) or, rarely, anywhere.
// A pure spring in heaven (change.js) can still make you human again.
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, mutate, moreYears, loot, sicken } from '../status.js';
import { SPECIES, hasKind, blocked } from '../species.js';
import { b, cat } from '../i18n.js';

const at = (...ids) => S => ids.includes(S.place);
const can = S => (S.flags.mutations || 0) < 3;
const is = id => S => hasKind(S, id);
const becomes = (id, how) => () => { mutate(id); remember(how); };

export default [
  // ---- vampire ----
  {
    id: 'vampire_bite', age: [16, 99999], repeat: true, gap: 50, weight: 1.5, sprite: 'vampire', scene: 'old_cemetery',
    when: S => can(S) && !blocked(S, 'vampire') && (at('old_cemetery', 'ghost_village', 'bone_pagoda', 'blood_wastes', 'lower_slums')(S) || Math.random() < 0.04),
    title: b('A pale stranger', 'คนแปลกหน้าผู้ซีดเซียว'),
    text: b('A noble in black silk steps out of the fog. “Eternity is so lonely. Let me share it with you.” His smile shows two long fangs.', 'ขุนนางในชุดไหมดำก้าวออกจากหมอก "นิรันดร์ช่างเปล่าเปลี่ยว ให้ข้าแบ่งปันมันกับเจ้าเถิด" รอยยิ้มของเขาเผยเขี้ยวยาวสองซี่'),
    choices: [
      { label: b('Offer your neck', 'ยื่นลำคอให้'), info: cat(b('Become a ', 'กลายเป็น'), SPECIES.vampire.name, b(' (+480 years, thirst for blood)', ' (+480 ปี กระหายเลือด)')), ai: 0.7,
        win: becomes('vampire', b('You die in the fog and wake up hungry. You are a vampire.', 'คุณตายกลางหมอกและตื่นขึ้นมาพร้อมความหิวโหย คุณกลายเป็นแวมไพร์')) },
      { label: b('Fight him off', 'สู้ขับไล่'), info: b('Body roll · lose: you are bitten anyway', 'ทอยกาย · แพ้: ถูกกัดอยู่ดี'), check: { stat: 'body', dc: 'heroic' }, ai: 1, risk: 2, fight: true,
        win: () => { jade(40); loot(); say(b('He bursts into bats and is gone. He left his purse.', 'เขาแตกกระจายเป็นฝูงค้างคาวแล้วหายไป ทิ้งถุงเงินไว้')); },
        lose: () => { health(-20); mutate('vampire'); remember(b('He bites you as you fall. You wake up a vampire.', 'เขากัดคุณขณะล้มลง คุณตื่นขึ้นมาเป็นแวมไพร์')); } },
      { label: b('Run for the dawn', 'วิ่งหนีไปหาแสงอรุณ'), info: b('Qi roll', 'ทอยปราณ'), check: { stat: 'qi', dc: 'hard' }, ai: 0.8, risk: 1,
        win: () => say(b('The sun rises just in time.', 'ดวงอาทิตย์ขึ้นทันเวลาพอดี')), lose: () => health(-15, b('His claws catch your back as you run.', 'กรงเล็บของเขาข่วนหลังคุณขณะวิ่งหนี')) },
    ],
  },
  {
    id: 'vampire_thirst', age: [0, 99999], repeat: true, gap: 6, weight: 2, sprite: 'villager',
    when: is('vampire'),
    title: b('The thirst', 'ความกระหาย'),
    text: b('Your veins burn. You have not fed in a long time, and the night market is full of warm people.', 'เส้นเลือดของคุณแผดเผา คุณไม่ได้ดื่มเลือดมานาน และตลาดกลางคืนก็เต็มไปด้วยผู้คนที่อบอุ่น'),
    choices: [
      { label: b('Hunt a criminal', 'ล่าคนร้าย'), info: b('Body roll · +Health, darkens the heart', 'ทอยกาย · +สุขภาพ ใจมืดลง'), check: { stat: 'body', dc: 'medium' }, ai: 1.3, risk: 1, fight: true,
        win: () => { health(25); corrupt(6); }, lose: () => { health(-10); corrupt(4); } },
      { label: b('Drink animal blood', 'ดื่มเลือดสัตว์'), info: b('Safe, but you stay weak', 'ปลอดภัย แต่ยังอ่อนแอ'), ai: 1, win: () => { health(8); add('body', -1); } },
      { label: b('Buy from the blood bank · 30 jade', 'ซื้อจากธนาคารเลือด · 30 หยก'), info: b('Neon-city style', 'แบบชาวมหานคร'), need: S => S.jade >= 30, ai: 1.1, win: () => { jade(-30); health(20); } },
      { label: b('Starve the thirst', 'อดทนต่อความกระหาย'), info: b('Qi roll · win: a calmer heart', 'ทอยปราณ · ชนะ: ใจสงบลง'), check: { stat: 'qi', dc: 'hard' }, ai: 0.6, risk: 1,
        win: () => { corrupt(-8); add('qi', 2); }, lose: () => health(-15, b('The hunger tears at you.', 'ความหิวฉีกทึ้งคุณ')) },
    ],
  },
  // ---- werewolf ----
  {
    id: 'wolf_bite', age: [12, 99999], repeat: true, gap: 50, weight: 1.5, sprite: 'werewolf', scene: 'ancient_pines',
    when: S => can(S) && !blocked(S, 'werewolf') && (at('ancient_pines', 'rot_swamp', 'fern_valley', 'whisper_bamboo', 'eagle_cliff')(S) || Math.random() < 0.04),
    title: b('Howling under the full moon', 'เสียงหอนใต้จันทร์เต็มดวง'),
    text: b('Something huge and grey crashes out of the trees, half man and half wolf, eyes like lanterns.', 'บางสิ่งขนาดใหญ่สีเทาพุ่งออกจากแนวไม้ ครึ่งคนครึ่งหมาป่า ดวงตาดั่งโคมไฟ'),
    choices: [
      { label: b('Stand and fight', 'ยืนหยัดสู้'), info: b('Body roll · lose: you are bitten', 'ทอยกาย · แพ้: ถูกกัด'), check: { stat: 'body', dc: 'hard' }, ai: 1.2, risk: 2, fight: true,
        win: () => { add('body', 3); jade(20); say(b('You drive the beast back into the dark.', 'คุณขับไล่สัตว์ร้ายกลับเข้าสู่ความมืด')); },
        lose: () => { health(-25); mutate('werewolf'); remember(b('The bite heals by morning. Next full moon, you howl too.', 'แผลกัดหายภายในเช้า และคืนจันทร์เต็มดวงถัดไป คุณก็หอนด้วย')); } },
      { label: b('Climb a tree', 'ปีนต้นไม้'), info: b('Body roll', 'ทอยกาย'), check: { stat: 'body', dc: 'medium' }, ai: 1, risk: 1,
        win: () => say(b('It circles until dawn, then slinks away.', 'มันวนเวียนจนรุ่งสางแล้วจึงย่องจากไป')), lose: () => health(-12) },
      { label: b('Let the wild take you', 'ปล่อยให้ความดิบเถื่อนกลืนกิน'), info: cat(b('Become a ', 'กลายเป็น'), SPECIES.werewolf.name, b(' (+90 years, huge strength)', ' (+90 ปี พละกำลังมหาศาล)')), ai: 0.5,
        win: becomes('werewolf', b('You let it bite you, and you run with the pack till dawn.', 'คุณยอมให้มันกัด แล้ววิ่งไปกับฝูงจนรุ่งสาง')) },
    ],
  },
  {
    id: 'full_moon', age: [0, 99999], repeat: true, gap: 5, weight: 2, sprite: 'werewolf',
    when: is('werewolf'),
    title: b('Full moon', 'คืนจันทร์เต็มดวง'),
    text: b('Your bones crack and stretch. The beast wants out tonight.', 'กระดูกของคุณลั่นและยืดออก คืนนี้สัตว์ร้ายต้องการออกมา'),
    choices: [
      { label: b('Chain yourself in the cellar', 'ล่ามตัวเองไว้ในห้องใต้ดิน'), info: b('Qi roll · win: control', 'ทอยปราณ · ชนะ: ควบคุมได้'), check: { stat: 'qi', dc: 'hard' }, ai: 1.4, risk: 1,
        win: () => { add('qi', 2); corrupt(-5); }, lose: () => { corrupt(10); health(-8, b('You break the chains and wake in a field of feathers.', 'คุณกระชากโซ่ขาดและตื่นขึ้นกลางทุ่งที่เต็มไปด้วยขนนก')); } },
      { label: b('Run wild in the forest', 'วิ่งอย่างอิสระในป่า'), info: b('+Body, darkens the heart', '+กาย ใจมืดลง'), ai: 0.9, win: () => { add('body', 3); corrupt(8); } },
      { label: b('Drink wolfsbane tea · 25 jade', 'ดื่มชาว่านหมาป่า · 25 หยก'), info: b('Sleep through the night', 'หลับไปทั้งคืน'), need: S => S.jade >= 25, ai: 1, win: () => jade(-25) },
    ],
  },
  // ---- beast demon (yaoguai) ----
  {
    id: 'beast_core', age: [16, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'yaoguai', scene: 'dragon_spine',
    when: S => can(S) && !blocked(S, 'yaoguai') && (at('dragon_spine', 'west_desert', 'buried_tomb', 'rot_swamp', 'demon_gate')(S) || Math.random() < 0.03),
    title: b('The thousand-year beast', 'อสูรพันปี'),
    text: b('A great beast lies dead in the rocks, and in its chest glows a beast core, the crystal of a thousand years of demonic qi.', 'อสูรร่างยักษ์นอนตายอยู่ท่ามกลางโขดหิน ในอกของมันเรืองแสงด้วยแก่นอสูร ผลึกปราณปีศาจที่สั่งสมมาพันปี'),
    choices: [
      { label: b('Swallow the beast core', 'กลืนแก่นอสูร'), info: cat(b('Qi roll · become a ', 'ทอยปราณ · กลายเป็น'), SPECIES.yaoguai.name, b(' (+250 years)', ' (+250 ปี)')), check: { stat: 'qi', dc: 'hard' }, ai: 1.2, risk: 2,
        win: becomes('yaoguai', b('The core melts into your blood. Tusks push from your jaw. You are a beast demon now.', 'แก่นอสูรละลายเข้าสู่เลือดของคุณ เขี้ยวงอกจากขากรรไกร ตอนนี้คุณคืออสูรปีศาจ')),
        lose: () => { health(-30, b('The core burns through you and you vomit black blood.', 'แก่นอสูรแผดเผาภายในและคุณอาเจียนเลือดดำ')); corrupt(12); } },
      { label: b('Sell it to an alchemist', 'ขายให้นักเล่นแร่แปรธาตุ'), info: b('+120 jade', '+120 หยก'), ai: 1.3, win: () => jade(120) },
      { label: b('Bury the beast', 'ฝังศพอสูร'), info: b('A calmer heart', 'ใจสงบลง'), ai: 0.6, win: () => { corrupt(-10); add('qi', 1); } },
    ],
  },
  {
    id: 'beast_hunger', age: [0, 99999], repeat: true, gap: 7, weight: 1.5, sprite: 'master',
    when: is('yaoguai'),
    title: b('Demon hunters at the gate', 'นักล่าปีศาจที่ประตู'),
    text: b('Monks from the Stone Bell Temple have heard a beast demon lives here. They ring their bells at your door.', 'พระจากวัดระฆังหินได้ยินว่ามีอสูรปีศาจอาศัยอยู่ที่นี่ พวกเขามาตีระฆังที่หน้าประตูของคุณ'),
    choices: [
      { label: b('Fight them', 'สู้กับพวกเขา'), info: b('Body roll · darkens the heart', 'ทอยกาย · ใจมืดลง'), check: { stat: 'body', dc: 'heroic' }, ai: 1, risk: 2, fight: true,
        win: () => { add('body', 3); corrupt(8); loot(); }, lose: () => health(-25, b('Their bells shake your bones.', 'เสียงระฆังสั่นสะเทือนกระดูกของคุณ')) },
      { label: b('Show them your human heart', 'แสดงหัวใจมนุษย์ให้เห็น'), info: b('Charm roll · win: they leave in peace', 'ทอยเสน่ห์ · ชนะ: พวกเขาจากไปอย่างสงบ'), check: { stat: 'charm', dc: 'hard' }, ai: 1.2, risk: 1,
        win: () => { corrupt(-10); add('charm', 2); }, lose: () => health(-10) },
      { label: b('Flee to another town', 'หนีไปเมืองอื่น'), info: b('Lose some jade', 'เสียหยกบางส่วน'), ai: 0.6, win: () => jade(-Math.ceil(G.S.jade * 0.2)) },
    ],
  },
];

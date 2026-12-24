// Corruption and the demonic path: temptation, the shattered heart, devouring, hunters, redemption.
import { G, remember, say } from '../state.js';
import { add, health, jade, flag, learn, advance, setPath, moreYears, corrupt, gainWeapon, heartShattering } from '../status.js';
import { PATHS } from '../paths.js';
import { hasKind } from '../species.js';
import { b, cat } from '../i18n.js';

export default [
  {
    id: 'dark_manual', age: [16, 99999], repeat: true, gap: 20, sprite: 'chest', scene: 'demon', when: S => S.path !== 'demonic' && S.corruption >= 25,
    title: b('A whisper in the dark', 'เสียงกระซิบในความมืด'),
    text: b('A black manual bound in human skin opens itself on your table.', 'คัมภีร์สีดำเย็บด้วยหนังมนุษย์เปิดออกเองบนโต๊ะของคุณ'),
    choices: [
      { label: b('Read the Heart-Devouring Claw', 'อ่านกรงเล็บกลืนหัวใจ'), info: b('Great power, darkens the heart', 'พลังมหาศาล ใจมืดลง'), win: () => { learn('heartDevour'); corrupt(20); }, ai: 1.5 },
      { label: b('Burn it', 'เผามันทิ้ง'), info: b('Qi roll, heals the heart', 'ทอยปราณ เยียวยาจิตใจ'), check: { stat: 'qi', dc: 'medium' }, win: () => { corrupt(-15); say(b('The manual screams as it burns.', 'คัมภีร์กรีดร้องขณะถูกเผา')); }, lose: () => corrupt(10), ai: 1 },
    ],
  },
  {
    id: 'cursed_blade', age: [18, 99999], sprite: 'chest', scene: 'demon', when: S => S.corruption >= 40 && !S.weapons.includes('bloodBlade'),
    title: b('A blade that drinks blood', 'ดาบที่ดื่มโลหิต'),
    text: b('In a burned shrine, a red blade hums your name.', 'ในศาลเจ้าที่ถูกเผา ดาบสีแดงเปล่งเสียงเรียกชื่อคุณ'),
    choices: [
      { label: b('Take it', 'หยิบมัน'), info: b('+6 Body rolls, darkens the heart each year', '+6 การทอยกาย ใจมืดลงทุกปี'), win: () => gainWeapon('bloodBlade'), ai: 1.5 },
      { label: b('Walk away', 'เดินจากไป'), info: b('Heals the heart a little', 'เยียวยาจิตใจเล็กน้อย'), win: () => corrupt(-5) },
    ],
  },
  {
    id: 'heart_shatters', age: [10, 99999], repeat: true, gap: 0.5, weight: 9999, sprite: 'orb', scene: 'demon', when: S => heartShattering(S),
    title: b('Your heart shatters', 'จิตใจแตกสลาย'),
    text: b('Failure upon failure. Something inside you breaks, and a cold voice offers to fill the hole.', 'ความล้มเหลวซ้ำแล้วซ้ำเล่า บางอย่างในตัวคุณแตกสลาย และเสียงเย็นเยียบเสนอจะเติมเต็มช่องว่างนั้น'),
    choices: [
      { label: b('Embrace the darkness', 'โอบรับความมืด'), info: b('Fall to the demonic path', 'ตกสู่วิถีมาร'), win: () => { setPath('demonic'); learn('heartDevour'); add('body', 5); add('qi', 5); add('charm', -10); }, ai: 1 },
      { label: b('Hold on to who you are', 'ยึดมั่นในตัวตน'), info: b('Qi roll: fail and you fall', 'ทอยปราณ พลาดแล้วจะตกต่ำ'), check: { stat: 'qi', dc: 'heroic' }, win: () => { G.S.corruption = 60; remember(b('You hold your heart together by a thread.', 'คุณประคองหัวใจไว้ได้ด้วยเส้นด้ายเส้นเดียว')); }, lose: () => { setPath('demonic'); learn('heartDevour'); }, ai: 2 },
    ],
  },
  {
    id: 'devour', age: [10, 99999], repeat: true, gap: 4, sprite: 'master', scene: 'demon', quest: true,
    when: S => S.path === 'demonic' && S.rank < PATHS.demonic.ranks.length - 1,
    title: b('A master to devour', 'ปรมาจารย์ให้กลืนกิน'),
    text: S => cat(b('A righteous master meditates alone. Their cultivation could carry you to ', 'ปรมาจารย์ฝ่ายธรรมะนั่งสมาธิอยู่ลำพัง พลังของเขาพาคุณไปสู่ '), PATHS.demonic.ranks[S.rank + 1], '.'),
    choices: [
      { label: b('Devour them', 'กลืนกินพวกเขา'), info: b('Rank up, or be wounded', 'เลื่อนขั้น หรือบาดเจ็บ'), check: S => ({ stat: 'qi', dc: ['hard', 'heroic', 'legendary', 'legendary'][S.rank] }), win: () => { advance(); add('qi', 5); add('body', 3); jade(30); }, lose: () => health(-30, b('The master fights back.', 'ปรมาจารย์ต่อสู้กลับ')), ai: 5, risk: 3 },
      { label: b('Spare them', 'ไว้ชีวิต'), info: b('A spark of light returns', 'แสงสว่างกลับคืนมาเล็กน้อย'), win: () => { G.S.corruption = Math.max(0, G.S.corruption - 10); say(b('Your hand stops. You do not know why.', 'มือของคุณหยุดเอง คุณไม่รู้ว่าทำไม')); } },
    ],
  },
  {
    id: 'hunters', age: [10, 99999], repeat: true, gap: 8, sprite: 'crane', scene: 'demon', when: S => S.path === 'demonic',
    title: b('Righteous hunters', 'ผู้ล่าฝ่ายธรรมะ'),
    text: b('An alliance of sects has put a price on your head.', 'พันธมิตรสำนักต่าง ๆ ตั้งค่าหัวคุณไว้'),
    choices: [
      { label: b('Slaughter them', 'สังหารพวกมัน'), info: b('Body roll', 'ทอยกาย'), check: { stat: 'body', dc: 'hard' }, win: () => { jade(40); moreYears(5); }, lose: () => health(-35, b('Their swords find you.', 'ดาบของพวกมันหาคุณจนเจอ')), ai: 2, risk: 3 },
      { label: b('Hide in the shadows', 'ซ่อนในเงามืด'), info: b('Qi roll', 'ทอยปราณ'), check: { stat: 'qi', dc: 'medium' }, win: () => say(b('They pass your hiding place.', 'พวกมันผ่านที่ซ่อนของคุณไป')), lose: () => health(-20, b('They flush you out.', 'พวกมันไล่คุณออกมาได้')) },
    ],
  },
  {
    id: 'redemption', age: [20, 99999], repeat: true, gap: 12, sprite: 'master', scene: 'sect', when: S => S.path === 'demonic',
    title: b('The old master’s hand', 'มือของปรมาจารย์เฒ่า'),
    text: b('The master who first saw your talent stands in the rain, hand held out.', 'ปรมาจารย์ที่เคยเห็นพรสวรรค์ของคุณยืนกลางสายฝน ยื่นมือมาให้'),
    choices: [
      { label: b('Take the hand', 'จับมือนั้น'), info: b('Charm roll: return to the light', 'ทอยเสน่ห์ กลับสู่แสงสว่าง'), check: { stat: 'charm', dc: 'heroic' }, win: () => { flag('redeemed'); G.S.corruption = 20; setPath('cultivator'); remember(b('You walk back into the light.', 'คุณเดินกลับสู่แสงสว่าง')); }, lose: () => say(b('You cannot. Not yet.', 'คุณทำไม่ได้ ยังไม่ใช่ตอนนี้')), ai: 1.5 },
      { label: b('Turn away', 'หันหลังให้'), info: b('Stay in the dark', 'อยู่ในความมืดต่อไป'), win: () => {} },
    ],
  },
  // ---- species ----
  {
    id: 'fox_tail', age: [30, 99999], repeat: true, gap: 30, sprite: 'spirit', scene: 'bamboo', when: S => hasKind(S, 'foxkin') && !S.flags.nineTails,
    title: b('A new tail', 'หางใหม่'),
    text: b('Every few decades a fox-kin may grow another tail, if their spirit is strong.', 'ทุกไม่กี่ทศวรรษ เผ่าจิ้งจอกอาจงอกหางใหม่ หากวิญญาณแข็งแกร่ง'),
    choices: [{ label: b('Meditate under the moon', 'ทำสมาธิใต้แสงจันทร์'), info: b('Qi roll: +Charm, years', 'ทอยปราณ +เสน่ห์ +อายุ'), check: { stat: 'qi', dc: 'hard' }, win: () => { const t = (G.S.flags.tails || 1) + 1; flag('tails', t); add('charm', 4); moreYears(30); if (t >= 9) { flag('nineTails'); remember(b('You grow your ninth tail.', 'คุณงอกหางที่เก้า')); } else say(cat(b('You now have ', 'ตอนนี้คุณมี '), String(t), b(' tails.', ' หาง'))); }, lose: () => add('qi', 1), ai: 3 }],
  },
  {
    id: 'dragon_wake', age: [25, 99999], sprite: 'boss', scene: 'mountain', when: S => hasKind(S, 'dragon') && !S.flags.dragonAwake,
    title: b('The dragon stirs', 'มังกรตื่น'),
    text: b('Scales rise along your arms. The blood of your ancestors wants out.', 'เกล็ดผุดขึ้นตามแขน สายเลือดบรรพบุรุษต้องการออกมา'),
    choices: [
      { label: b('Let the dragon wake', 'ปล่อยให้มังกรตื่น'), info: b('Body roll: huge power, a hot heart', 'ทอยกาย พลังมหาศาล ใจร้อนรุ่ม'), check: { stat: 'body', dc: 'hard' }, win: () => { flag('dragonAwake'); add('body', 15); corrupt(10); remember(b('Your dragon blood awakens.', 'สายเลือดมังกรของคุณตื่นขึ้น')); }, lose: () => { health(-20); corrupt(15); }, ai: 3 },
      { label: b('Chain it down', 'ล่ามมันไว้'), info: b('+Qi', '+ปราณ'), win: () => add('qi', 3) },
    ],
  },
];

// Rare events that change your species during a life. Most happen in a fitting place;
// a few strange ones can happen anywhere. Your stats shift and your lifespan follows the new blood.
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, mutate, moreYears, liftCurse } from '../status.js';
import { SPECIES, blocked } from '../species.js';
import { b, cat } from '../i18n.js';

const at = (...ids) => S => ids.includes(S.place);
const not = id => S => !blocked(S, id);
const rare = (p = 0.35) => () => Math.random() < p;
const and = (...fs) => S => (S.flags.mutations || 0) < 3 && fs.every(f => f(S));
const resist = (txt = b('You hold on to who you are.', 'คุณยึดมั่นในตัวตนเดิม')) => ({ label: b('Refuse the change', 'ปฏิเสธการเปลี่ยนแปลง'), info: b('Stay as you are', 'คงเป็นตัวเดิม'), ai: 0.8, win: () => say(txt) });

export default [
  {
    id: 'elf_tree', age: [10, 99999], repeat: true, gap: 60, weight: 1.3, sprite: 'elf', scene: 'ancient_pines',
    when: and(not('elf'), S => at('ancient_pines', 'fern_valley', 'whisper_bamboo', 'floating_isles')(S) || rare(0.05)()),
    title: b('The singing tree', 'ต้นไม้ร้องเพลง'),
    text: b('An elf with green eyes sits in the roots of a tree older than any empire. “The tree remembers you,” she says. “It would make you one of us, if you let it.”', 'เอลฟ์ตาสีเขียวนั่งอยู่บนรากของต้นไม้ที่เก่าแก่กว่าทุกจักรวรรดิ "ต้นไม้นี้จำเจ้าได้" นางว่า "มันจะทำให้เจ้าเป็นหนึ่งในพวกเรา หากเจ้ายอม"'),
    choices: [
      { label: b('Sleep in the roots', 'หลับในรากไม้'), info: cat(b('Qi roll · become ', 'ทอยปราณ · กลายเป็น'), SPECIES.elf.name, b(' (+260 years)', ' (+260 ปี)')), check: { stat: 'qi', dc: 'medium' }, ai: 1.3, risk: 0.5, win: () => mutate('elf'), lose: () => { add('qi', 2); say(b('You wake with leaves in your hair and a song you cannot quite remember.', 'คุณตื่นขึ้นพร้อมใบไม้ในผมและบทเพลงที่จำได้ไม่ชัด')); } },
      resist(b('The elf shrugs and goes back to listening to the tree.', 'เอลฟ์ยักไหล่แล้วหันกลับไปฟังต้นไม้ต่อ')),
    ],
  },
  {
    id: 'fox_kiss', age: [12, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'spirit', scene: 'fox_grove',
    when: and(not('foxkin'), S => at('fox_grove', 'cherry_hills', 'firefly_marsh')(S) || rare(0.08)()),
    title: b('A fox spirit’s kiss', 'จุมพิตจิ้งจอก'),
    text: b('A fox with silver eyes touches its nose to your brow. Warmth runs down your spine, and something like a tail begins to stir.', 'จิ้งจอกตาสีเงินแตะจมูกที่หน้าผากคุณ ความอบอุ่นไหลลงตามกระดูกสันหลัง และบางอย่างคล้ายหางเริ่มขยับ'),
    choices: [
      { label: b('Let the fox blood in', 'รับสายเลือดจิ้งจอก'), info: cat(b('Charm roll · become ', 'ทอยเสน่ห์ · กลายเป็น'), SPECIES.foxkin.name, b(' (+180 years)', ' (+180 ปี)')), check: { stat: 'charm', dc: 'medium' }, ai: 1.2, risk: 0.5, win: () => mutate('foxkin'), lose: () => { add('charm', 2); say(b('The fox laughs and runs off with only a little of your luck.', 'จิ้งจอกหัวเราะแล้ววิ่งหนีไป พาโชคของคุณไปเล็กน้อย')); } },
      resist(),
    ],
  },
  {
    id: 'dragon_blood', age: [16, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'boss', scene: 'dragon_spine',
    when: and(not('dragon'), S => at('dragon_spine', 'frozen_summit', 'eagle_cliff')(S) || rare(0.05)()),
    title: b('The dying dragon', 'มังกรใกล้ตาย'),
    text: b('An ancient dragon lies dying in the snow. “Drink, little one, and carry me on.”', 'มังกรโบราณนอนรอความตายบนหิมะ "ดื่มเถิดเจ้าตัวน้อย แล้วพาข้าไปต่อ"'),
    choices: [
      { label: b('Drink the dragon’s blood', 'ดื่มเลือดมังกร'), info: cat(b('Body roll · become ', 'ทอยกาย · กลายเป็น'), SPECIES.dragon.name, b(' (+380 years)', ' (+380 ปี)')), check: { stat: 'body', dc: 'hard' }, ai: 1.5, risk: 2,
        win: () => mutate('dragon'), lose: () => { health(-25, b('The blood burns like molten jade.', 'เลือดแผดเผาดั่งหยกหลอมเหลว')); corrupt(8); } },
      { label: b('Sit with it until the end', 'นั่งเฝ้าจนวาระสุดท้าย'), info: b('+Qi, a quiet heart', '+ปราณ ใจสงบ'), ai: 1, win: () => { add('qi', 4); corrupt(-10); remember(b('You stay with a dragon as it dies.', 'คุณอยู่เคียงข้างมังกรจนสิ้นใจ')); } },
    ],
  },
  {
    id: 'spirit_merge', age: [14, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'spirit', scene: 'cloud_peak',
    when: and(not('spirit'), S => at('cloud_peak', 'fern_valley', 'ghost_village', 'sunken_temple', 'floating_isles')(S) || rare(0.06)()),
    title: b('The mist calls your name', 'หมอกเรียกชื่อคุณ'),
    text: b('The mountain mist pours into your lungs and does not leave. You could let it become you.', 'หมอกภูเขาไหลเข้าสู่ปอดของคุณและไม่ยอมจากไป คุณอาจปล่อยให้มันกลายเป็นตัวคุณ'),
    choices: [
      { label: b('Become one with the mist', 'หลอมรวมกับหมอก'), info: cat(b('Qi roll · become ', 'ทอยปราณ · กลายเป็น'), SPECIES.spirit.name, b(' (+80 years)', ' (+80 ปี)')), check: { stat: 'qi', dc: 'hard' }, ai: 1, risk: 1,
        win: () => mutate('spirit'), lose: () => health(-12, b('You cough the mist out, half drowned.', 'คุณไอหมอกออกมาแทบจมน้ำ')) },
      resist(),
    ],
  },
  {
    id: 'synth_rebuild', age: [18, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'scientist', scene: 'hex_lab',
    when: and(not('synth'), S => at('hex_lab', 'zaibatsu', 'chrome_market', 'data_shrine')(S) || S.health < 30 || rare(0.04)()),
    title: b('A body made new', 'ร่างใหม่'),
    text: b('A surgeon in a white coat taps your chart. “Full synthetic rebuild. Grown cells, new nerves. 80 jade, or a favour.”', 'ศัลยแพทย์ในชุดกาวน์ขาวเคาะแฟ้มของคุณ "สร้างร่างสังเคราะห์ใหม่ทั้งหมด เซลล์เพาะ เส้นประสาทใหม่ 80 หยก หรือแลกด้วยการช่วยงาน"'),
    choices: [
      { label: b('Pay 80 jade', 'จ่าย 80 หยก'), info: cat(b('Safe · become ', 'ปลอดภัย · กลายเป็น'), SPECIES.synth.name, b(' (+40 years, full health)', ' (+40 ปี สุขภาพเต็ม)')), need: S => S.jade >= 80, ai: 1.5, win: () => { jade(-80); mutate('synth'); health(100); } },
      { label: b('Be their test subject', 'เป็นหนูทดลอง'), info: b('Analysis roll · free, but risky', 'ทอยการวิเคราะห์ · ฟรี แต่เสี่ยง'), check: { stat: 'mind', dc: 'hard' }, ai: 1, risk: 2,
        win: () => { mutate('synth'); health(60); }, lose: () => { health(-20, b('The rebuild is rejected by your body.', 'ร่างกายปฏิเสธการสร้างใหม่')); } },
      resist(b('You keep your flesh, scars and all.', 'คุณเก็บเนื้อหนังเดิมไว้ ทั้งรอยแผลเป็น')),
    ],
  },
  {
    id: 'demon_blood', age: [16, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'darklord', scene: 'blood_wastes',
    when: and(not('demonkin'), S => at('blood_wastes', 'demon_gate', 'dark_castle', 'abyss_throne')(S) || S.corruption >= 70),
    title: b('Black blood', 'เลือดดำ'),
    text: b('Your veins darken. Two small horns push through your skin. The darkness offers to finish what it started.', 'เส้นเลือดของคุณดำคล้ำ เขาเล็ก ๆ สองข้างดันผ่านผิวหนังขึ้นมา ความมืดเสนอจะทำให้เสร็จสิ้น'),
    choices: [
      { label: b('Embrace the demon blood', 'ยอมรับสายเลือดมาร'), info: cat(b('Become ', 'กลายเป็น'), SPECIES.demonkin.name, b(' (+60 years, strong, dark heart)', ' (+60 ปี แข็งแกร่ง ใจมืด)')), ai: 0.6, win: () => { mutate('demonkin'); corrupt(15); } },
      { label: b('Burn it out of you', 'เผามันออกไป'), info: b('Qi roll · win: the darkness fades', 'ทอยปราณ · ชนะ: ความมืดจางลง'), check: { stat: 'qi', dc: 'hard' }, ai: 1.5, risk: 1,
        win: () => { corrupt(-25); say(b('You burn the black blood away.', 'คุณเผาเลือดดำออกไปจนหมด')); }, lose: () => { mutate('demonkin'); corrupt(10); } },
    ],
  },
  {
    id: 'pure_spring', age: [10, 99999], repeat: true, gap: 60, weight: 1.5, sprite: 'spirit', scene: 'peach_garden',
    when: and(not('human'), S => at('peach_garden', 'celestial_stairs', 'tea_terraces', 'bell_town')(S) || rare(0.05)()),
    title: b('The spring of first forms', 'น้ำพุแห่งรูปเดิม'),
    text: b('A clear spring shows your face as it might have been: plainly human.', 'น้ำพุใสสะท้อนใบหน้าของคุณอย่างที่มันอาจเคยเป็น มนุษย์ธรรมดา'),
    choices: [
      { label: b('Bathe and become human', 'อาบน้ำแล้วกลับเป็นมนุษย์'), info: b('Lose your blood’s gifts, break every curse, heal your heart', 'สูญเสียพรของสายเลือด ถอนทุกคำสาป หัวใจได้รับการเยียวยา'), ai: 0.3, win: () => { mutate('human'); liftCurse('all'); corrupt(-20); health(20); } },
      { label: b('Drink a single sip', 'จิบเพียงอึกเดียว'), info: b('+Health, +3 years', '+สุขภาพ +3 ปี'), ai: 1.2, win: () => { health(15); moreYears(3); } },
    ],
  },
  {
    id: 'strange_star', age: [8, 99999], repeat: true, gap: 80, weight: 0.3, sprite: 'orb', scene: 'academy', when: S => (S.flags.mutations || 0) < 3,
    title: b('A falling star', 'ดาวตก'),
    text: b('A star falls in a field near you. Its light is warm and humming, and it seems to be waiting for you.', 'ดาวดวงหนึ่งตกลงในทุ่งใกล้ตัวคุณ แสงของมันอบอุ่นและส่งเสียงฮัม ราวกับกำลังรอคุณอยู่'),
    choices: S => {
      const to = Object.keys(SPECIES).filter(k => k !== 'human' && SPECIES[k].start !== false && !blocked(S, k)).sort(() => Math.random() - 0.5)[0];
      return [
        { label: b('Touch the star', 'สัมผัสดวงดาว'), info: b('Luck roll · your blood may change into something new', 'ทอยโชค · สายเลือดอาจเปลี่ยนเป็นสิ่งใหม่'), check: { dc: 'medium' }, ai: 1, risk: 0.5,
          win: () => mutate(to), lose: () => { health(-8); add('mind', 2); say(b('The star burns your hand and fades.', 'ดาวเผามือคุณแล้วดับไป')); } },
        resist(b('You leave the star to cool in the field.', 'คุณปล่อยให้ดาวเย็นลงกลางทุ่ง')),
      ];
    },
  },
];

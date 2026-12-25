// The Crimson Eclipse (สมาคมสุริยคราสโลหิต): a dark-side organisation that means to conquer the world.
// Its grip on the world (S.eclipse.power, 0-100) grows every year. You may swear to it and help it rise,
// or stand against it and break its plots. Every step is your choice; on auto, your personality decides
// (the words in the choices carry their nature: dark and greedy lean in, kind and upright refuse).
//   S.eclipse: { stance: null | 'member' | 'foe', rank 0-5, power 0-100, refused, foiled, done }
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, spirit, flag, curse } from '../status.js';
import { gain } from '../inventory.js';
import { pick } from '../util.js';
import { b, cat } from '../i18n.js';

export const ECLIPSE = b('the Crimson Eclipse', 'สมาคมสุริยคราสโลหิต');
const RANKS = [b('Ash Novice', 'สาวกเถ้าถ่าน'), b('Red Hand', 'มือแดง'), b('Shadow Captain', 'หัวหน้าเงา'), b('Blood Envoy', 'ทูตโลหิต'), b('Eclipse Marshal', 'จอมพลสุริยคราส'), b('Eclipse Sovereign', 'จักรพรรดิแห่งสุริยคราส')];
export const eclipse = S => (S.eclipse ||= { stance: null, rank: 0, power: 10, refused: 0, foiled: 0, done: null });
export const eclipseRank = S => RANKS[Math.min(5, eclipse(S).rank)];
const grip = (n) => { const E = eclipse(G.S); E.power = Math.max(0, Math.min(100, E.power + n)); };

// Every year the Eclipse grows a little on its own, faster with you inside it
export function eclipseYear(S) {
  const E = eclipse(S);
  if (E.done || S.age < 12) return;
  grip(E.stance === 'member' ? 0.8 + E.rank * 0.2 : 0.6);
  if (E.power >= 100 && E.stance !== 'member' && !E.done) { E.done = 'conquered'; say(b('The Crimson Eclipse rules the world now. Its red banners hang in every city.', 'สมาคมสุริยคราสโลหิตครองโลกแล้ว ธงสีแดงของมันแขวนอยู่ทุกเมือง')); }
}
// While the Eclipse holds the world, life is harder for everyone outside it
export const eclipseWeight = S => { const E = eclipse(S); return E.done === 'conquered' && E.stance !== 'member' ? 1.6 : E.power >= 60 ? 1.25 : 1; };

const PLOTS = [b('poison the city wells', 'วางยาบ่อน้ำของเมือง'), b('burn the sect archives', 'เผาหอคัมภีร์ของสำนัก'), b('raise an army of corpses', 'ปลุกกองทัพศพ'), b('kidnap the magistrate', 'ลักพาตัวขุนนาง'), b('open a gate to the abyss', 'เปิดประตูสู่ห้วงลึก'), b('crash the neon grid', 'ทำลายระบบไฟนีออน')];
const TASKS = [b('steal a sect relic', 'ขโมยวัตถุโบราณของสำนัก'), b('silence a witness', 'ปิดปากพยาน'), b('collect tribute from a village', 'เก็บส่วยจากหมู่บ้าน'), b('carry a sealed letter past the guards', 'ส่งจดหมายลับผ่านยาม'), b('turn a sect elder to the cause', 'ชักชวนผู้อาวุโสของสำนักเข้าพวก')];
const cult = 'cultist';

export default [
  {
    id: 'eclipse_recruit', age: [16, 99999], repeat: true, gap: 15, weight: 1.2, sprite: cult, scene: 'city',
    when: S => { const E = eclipse(S); return !E.stance && !E.done && E.refused < 3; },
    title: b('A stranger in red', 'คนแปลกหน้าในชุดแดง'),
    text: S => cat(b('A masked stranger finds you alone. “', 'คนสวมหน้ากากเข้ามาหาคุณตอนอยู่คนเดียว "'), ECLIPSE, b(' will rule this broken world, and it rewards those who help it rise. Swear to us, and you will never be weak again.”', ' จะครองโลกที่แตกสลายใบนี้ และจะตอบแทนผู้ที่ช่วยให้มันรุ่งเรือง สาบานตนกับพวกเรา แล้วเจ้าจะไม่มีวันอ่อนแออีก"')),
    choices: [
      { label: b('Swear to the dark cause', 'สาบานตนต่อสมาคมมืด'), info: b('Power, jade and a darker heart', 'อำนาจ หยก และใจที่มืดลง'), ai: 0.7,
        win: () => { const E = eclipse(G.S); E.stance = 'member'; E.rank = 0; corrupt(10); jade(60); grip(3); remember(cat(b('You swear yourself to ', 'คุณสาบานตนต่อ'), ECLIPSE, b('.', ''))); } },
      { label: b('Refuse and protect the people', 'ปฏิเสธและปกป้องผู้คน'), info: b('They will remember this', 'พวกเขาจะจดจำเรื่องนี้'), ai: 0.9,
        win: () => { const E = eclipse(G.S); E.refused++; if (E.refused >= 2) { E.stance = 'foe'; say(cat(b('You have made an enemy of ', 'คุณกลายเป็นศัตรูของ'), ECLIPSE, b('.', ''))); } else say(b('The stranger bows and melts into the crowd.', 'คนแปลกหน้าโค้งคำนับแล้วหายไปในฝูงชน')); spirit(3); } },
    ],
  },
  {
    id: 'eclipse_task', age: [16, 99999], repeat: true, gap: 4, weight: 1.6, sprite: cult, scene: 'demon',
    when: S => eclipse(S).stance === 'member' && !eclipse(S).done,
    title: S => (S.flags.eTask = Math.floor(Math.random() * TASKS.length), cat(ECLIPSE, b(' gives an order', ' ออกคำสั่ง'))),
    text: S => cat(b('As ', 'ในฐานะ'), eclipseRank(S), b(', you are ordered to ', ' คุณได้รับคำสั่งให้'), TASKS[S.flags.eTask || 0], b('. Fail, and the Eclipse does not forgive.', ' หากล้มเหลว สมาคมจะไม่ให้อภัย')),
    choices: S => [
      { label: b('Carry out the dark order', 'ทำตามคำสั่งมืด'), check: { stat: pick(['body', 'agi', 'mind', 'charm']), dc: ['medium', 'hard', 'hard', 'heroic', 'legendary', 'legendary'][Math.min(5, eclipse(S).rank)] }, ai: 1.2, risk: 1.2,
        win: () => { const E = eclipse(G.S); E.tasks = (E.tasks || 0) + 1; jade(40 + E.rank * 40); corrupt(6); grip(4); if (E.tasks % 3 === 0 && E.rank < 5) { E.rank++; remember(cat(b('The Eclipse raises you to ', 'สมาคมยกคุณขึ้นเป็น'), eclipseRank(G.S), b('.', ''))); } },
        lose: () => { health(-20, b('The order goes wrong, and the Eclipse punishes you for it.', 'คำสั่งผิดพลาด และสมาคมลงโทษคุณ')); corrupt(4); } },
      { label: b('Refuse, it goes too far', 'ปฏิเสธ มันเกินไปแล้ว'), info: b('They may turn on you', 'พวกเขาอาจหันมาเล่นงานคุณ'), ai: 0.6,
        win: () => { const E = eclipse(G.S); E.refused++; if (E.refused >= 3) { E.stance = 'foe'; E.rank = 0; say(b('You walk out of the Eclipse for good. Now they will hunt you.', 'คุณเดินออกจากสมาคมไปตลอดกาล ตอนนี้พวกมันจะตามล่าคุณ')); } else say(b('Your masters note your refusal.', 'เจ้านายจดจำการปฏิเสธของคุณไว้')); } },
    ],
  },
  {
    id: 'eclipse_plot', age: [16, 99999], repeat: true, gap: 5, weight: 1.5, sprite: cult, scene: 'city',
    when: S => eclipse(S).stance !== 'member' && !eclipse(S).done && eclipse(S).power > 0,
    title: S => (S.flags.ePlot = Math.floor(Math.random() * PLOTS.length), b('A plot in the dark', 'แผนร้ายในความมืด')),
    text: S => cat(b('You overhear agents of ', 'คุณได้ยินสายลับของ'), ECLIPSE, b(' planning to ', ' วางแผนจะ'), PLOTS[S.flags.ePlot || 0], b('. Their grip on the world: ', ' อำนาจของพวกมันเหนือโลก: '), String(Math.round(eclipse(S).power)), '%.'),
    choices: S => [
      { label: b('Stop them, protect the people', 'หยุดพวกมัน ปกป้องผู้คน'), check: { stat: pick(['body', 'agi', 'mind', 'qi']), dc: eclipse(S).power > 60 ? 'legendary' : 'heroic' }, fight: true, ai: 1, risk: 1.3,
        win: () => { const E = eclipse(G.S); E.foiled++; E.stance ||= 'foe'; grip(-10); spirit(8); add('charm', 1); jade(30);
          if (E.power <= 0 && E.foiled >= 3) { E.done = 'broken'; remember(cat(ECLIPSE, b(' is broken. Its last banner burns, and the world breathes again.', ' ล่มสลายแล้ว ธงผืนสุดท้ายถูกเผา และโลกได้หายใจอีกครั้ง'))); gain(pick(['starSeal', 'cloudRobe', 'phoenixCrown'])); } },
        lose: () => { health(-25, b('Their agents beat you back.', 'สายลับของพวกมันซัดคุณถอยกลับ')); grip(3); } },
      { label: b('Look away and stay safe', 'ทำเป็นไม่เห็นและอยู่อย่างปลอดภัย'), ai: 0.7, win: () => { grip(4); say(b('You keep walking. Later you hear what they did.', 'คุณเดินต่อไป ภายหลังคุณได้ยินว่าพวกมันทำอะไรลงไป')); } },
    ],
  },
  {
    id: 'eclipse_hunt', age: [16, 99999], repeat: true, gap: 8, weight: 1.1, sprite: cult, scene: 'cemetery', lure: true,
    when: S => eclipse(S).stance === 'foe' && !eclipse(S).done,
    title: b('Eclipse assassins', 'นักฆ่าแห่งสุริยคราส'),
    text: b('Red masks step out of the dark around you. The Eclipse has sent its knives.', 'หน้ากากแดงก้าวออกมาจากความมืดล้อมรอบคุณ สมาคมส่งมีดของมันมาแล้ว'),
    choices: [
      { label: b('Fight them off', 'สู้ขับไล่พวกมัน'), check: { stat: 'body', dc: 'heroic' }, fight: true, ai: 1, risk: 1.4, win: () => { jade(40); grip(-3); add('body', 1); }, lose: () => { health(-30, b('A blade finds you before they flee.', 'ใบมีดเฉือนคุณก่อนพวกมันหนีไป')); if (Math.random() < 0.15) curse('hollow_heart', b('Their blades were cursed.', 'ใบมีดของพวกมันต้องคำสาป')); } },
      { label: b('Run and hide', 'วิ่งหนีและซ่อนตัว'), check: { stat: 'agi', dc: 'hard' }, ai: 0.9, risk: 0.9, win: () => say(b('You lose them in the alleys.', 'คุณสลัดพวกมันหลุดในตรอก')), lose: () => health(-20, b('They catch you at the edge of the alleys.', 'พวกมันตามทันที่ปลายตรอก')) },
    ],
  },
  {
    id: 'eclipse_throne', age: [30, 99999], repeat: false, weight: 9999, sprite: cult, scene: 'demon',
    when: S => { const E = eclipse(S); return E.stance === 'member' && E.rank >= 5 && E.power >= 80 && !E.done; },
    title: b('The Eclipse crowns its sovereign', 'สุริยคราสสวมมงกุฎให้จักรพรรดิ'),
    text: b('Every city bows. The marshals kneel before you and hold out a crown of red iron.', 'ทุกเมืองก้มหัว เหล่าจอมพลคุกเข่าต่อหน้าคุณและยื่นมงกุฎเหล็กแดงให้'),
    choices: [
      { label: b('Take the crown and rule the world', 'รับมงกุฎและครองโลก'), ai: 1.3, win: () => { const E = eclipse(G.S); E.done = 'ruled'; E.power = 100; flag('eclipseSovereign'); corrupt(20); jade(2000); add('charm', 6); add('mind', 6); remember(b('You rule the world under the red sun.', 'คุณครองโลกใต้ดวงอาทิตย์สีแดง')); } },
      { label: b('Tear the banner down from inside', 'ฉีกธงลงจากภายใน'), check: { stat: 'charm', dc: 'mythic' }, ai: 0.5, risk: 1.5,
        win: () => { const E = eclipse(G.S); E.done = 'broken'; E.power = 0; E.stance = 'foe'; corrupt(-40); spirit(30); remember(b('On the day of your crowning you turn the Eclipse against itself. It never rises again.', 'ในวันสวมมงกุฎ คุณทำให้สุริยคราสหันมาทำลายตัวเอง มันไม่อาจลุกขึ้นได้อีก')); },
        lose: () => { const E = eclipse(G.S); E.stance = 'foe'; E.rank = 0; health(-50, b('The marshals see through you and turn their blades on you.', 'เหล่าจอมพลมองทะลุแผนของคุณและหันดาบมาที่คุณ')); } },
    ],
  },
];

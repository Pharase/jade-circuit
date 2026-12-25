// Hidden arts: a sect's secret art can turn up in an old tomb or a dead master's cave, and the
// immortal arts are found only carved in caves high in the mountains or in heaven itself.
import { G, say } from '../state.js';
import { spirit, health, learn } from '../status.js';
import { SKILLS } from '../skills.js';
import { SECT_SECRET, IMMORTAL_ARTS } from '../sectarts.js';
import { PLACE } from '../world.js';
import { pick } from '../util.js';
import { b, cat } from '../i18n.js';

const region = S => PLACE[S.place]?.region || 'plains';
const notDone = (S, ids) => ids.filter(id => (S.skills[id] || 0) < SKILLS[id].max);
const pickArt = (S, ids, key) => { S.flags[key] ||= pick(notDone(S, ids)); return S.flags[key]; };

export default [
  {
    id: 'lost_manual', age: [16, 99999], repeat: true, gap: 18, weight: 0.35, sprite: 'master', scene: 'cemetery',
    when: S => ['forest', 'west', 'haunt', 'sects', 'peaks'].includes(region(S)) && notDone(S, Object.values(SECT_SECRET)).length > 0,
    title: b('A dead master’s manual', 'คัมภีร์ของปรมาจารย์ผู้ล่วงลับ'),
    text: S => cat(b('In a collapsed cave you find bones still sitting in meditation, and on their lap a manual: ', 'ในถ้ำที่พังทลาย คุณพบโครงกระดูกที่ยังนั่งสมาธิอยู่ และบนตักมีคัมภีร์: '), SKILLS[pickArt(S, Object.values(SECT_SECRET), 'manualPick')].name, '.'),
    choices: S => [
      { label: b('Study the manual', 'ศึกษาคัมภีร์'), check: { stat: 'lore', dc: 'legendary' }, ai: 1.6, risk: 0.5,
        win: () => { const id = G.S.flags.manualPick; delete G.S.flags.manualPick; learn(id); },
        lose: () => { delete G.S.flags.manualPick; spirit(-6); health(-6); say(b('The words twist in your head, and your meridians burn. You put it down before it breaks you.', 'ตัวอักษรบิดเบี้ยวในหัว เส้นลมปราณร้อนผ่าว คุณวางมันลงก่อนที่มันจะทำลายคุณ')); } },
      { label: b('Bury the master and leave it', 'ฝังศพปรมาจารย์แล้วจากไป'), ai: 0.6,
        win: () => { delete G.S.flags.manualPick; spirit(5); say(b('You give the old master a grave. It feels like the right thing.', 'คุณฝังศพให้ปรมาจารย์ผู้เฒ่า รู้สึกว่าเป็นสิ่งที่ถูกต้อง')); } },
    ],
  },
  {
    id: 'immortal_cave', age: [40, 99999], repeat: true, gap: 25, weight: 0.3, sprite: 'crane', scene: 'mountain',
    when: S => ['peaks', 'heaven', 'sects'].includes(region(S)) && ((S.skills.xianArt || 0) >= 2 || S.stats.qi >= 40) && notDone(S, IMMORTAL_ARTS).length > 0,
    title: b('Carvings of an immortal', 'ศิลาจารึกของเซียน'),
    text: S => cat(b('Behind a frozen waterfall the cave walls are carved with a way to outlive the sky: ', 'หลังน้ำตกที่แข็งเป็นน้ำแข็ง ผนังถ้ำสลักวิธีมีชีวิตยืนยาวกว่าท้องฟ้า: '), SKILLS[pickArt(S, IMMORTAL_ARTS, 'cavePick')].name, '.'),
    choices: S => [
      { label: b('Sit and comprehend it', 'นั่งลงทำความเข้าใจ'), check: { stat: 'qi', dc: 'mythic' }, ai: 1.8, risk: 0.4,
        win: () => { const id = G.S.flags.cavePick; delete G.S.flags.cavePick; learn(id); },
        lose: () => { delete G.S.flags.cavePick; spirit(-4); say(b('Years pass in what feels like an afternoon, and the carvings stay closed to you.', 'หลายปีผ่านไปในสิ่งที่รู้สึกเหมือนบ่ายเดียว แต่จารึกก็ยังปิดตายสำหรับคุณ')); G.S.age += 1; } },
      { label: b('Mark the cave and go', 'ทำเครื่องหมายถ้ำแล้วไป'), ai: 0.5,
        win: () => { delete G.S.flags.cavePick; say(b('You remember the way. Maybe one day you will be ready.', 'คุณจำทางไว้ สักวันคุณอาจพร้อม')); } },
    ],
  },
];

// Cultivation for every kind of being. A teacher of your own blood can show you its bloodline art,
// and a sect elder can take in a vampire, a cyborg or a beast demon who comes late to the Dao.
// How fast you learn depends on your comprehension (skills.js).
import { G, say, remember } from '../state.js';
import { add, corrupt, learn, setPath } from '../status.js';
import { SKILLS, SCHOOLS, comprehension, grade, kinOf } from '../skills.js';
import { SPECIES } from '../species.js';
import { b, cat } from '../i18n.js';

const KIN_ART = Object.fromEntries(Object.entries(SKILLS).filter(([, A]) => A.kin).map(([id, A]) => [A.kin, id]));
const TEACHER = { vampire: 'vampire', werewolf: 'werewolf', yaoguai: 'yaoguai', cyborg: 'scientist', foxkin: 'spirit', dragon: 'boss', spirit: 'spirit', demonkin: 'darklord', synth: 'scientist', elf: 'elf', jiangshi: 'jiangshi', lich: 'mage' };
const SCENE = { vampire: 'cemetery', werewolf: 'bamboo', yaoguai: 'mountain', cyborg: 'lab', foxkin: 'bamboo', dragon: 'mountain', spirit: 'mountain', demonkin: 'cemetery', synth: 'lab', elf: 'bamboo', jiangshi: 'cemetery', lich: 'cemetery' };
const KIN_NAME = k => k === 'cyborg' ? b('cyborg', 'ไซบอร์ก') : k === 'lich' ? b('lich', 'ลิช') : SPECIES[k].name;
// The first of your kinds whose bloodline art you have not mastered
const openKin = S => kinOf(S).find(k => KIN_ART[k] && (S.skills[KIN_ART[k]] || 0) < SKILLS[KIN_ART[k]].max);
// The kind this lesson is about, fixed when the teacher appears so it stays the same while you choose
const now = S => KIN_ART[S.flags.kinNow] ? S.flags.kinNow : openKin(S);
const mainStat = id => Object.entries(SKILLS[id].per).sort((a, c) => c[1] - a[1])[0][0];
const STAT_SCENE_DC = lv => ['medium', 'medium', 'hard', 'hard', 'heroic'][lv] || 'heroic';

export default [
  {
    id: 'kin_art', age: [14, 99999], repeat: true, gap: 9, weight: 1.6,
    when: S => !!openKin(S),
    sprite: S => TEACHER[S.flags.kinNow = openKin(S)] || 'master', scene: S => SCENE[now(S)] || 'mountain',
    title: S => cat(b('A teacher of your blood', 'อาจารย์ร่วมสายเลือด'), ' · ', SKILLS[KIN_ART[now(S)]].name),
    text: S => { const k = now(S), id = KIN_ART[k]; return cat(b('An old ', 'ผู้เฒ่า'), KIN_NAME(k), b(' has watched you for a while. “Every kind has its own road to the Dao. Ours is ', ' เฝ้ามองคุณมาพักหนึ่ง "ทุกเผ่ามีหนทางสู่เต๋าของตน ของพวกเราคือ'), SKILLS[id].name, b('.” Your comprehension of it: ', '" ความเข้าใจของคุณต่อวิชานี้: '), grade(comprehension(S, id)), '.'); },
    choices: S => { const id = KIN_ART[now(S)], lv = S.skills[id] || 0; return [
      { label: cat(lv ? b('Train ', 'ฝึก') : b('Learn ', 'เรียน'), SKILLS[id].name), info: cat(b('Comprehension ', 'ความเข้าใจ '), grade(comprehension(S, id)), ' ×', comprehension(S, id).toFixed(1)), check: { stat: mainStat(id), dc: STAT_SCENE_DC(lv) }, ai: 1.7, risk: 0.6,
        win: () => learn(id), lose: () => { add(mainStat(id), 1); say(b('The teaching slips through your fingers this time.', 'คำสอนครั้งนี้หลุดลอยจากมือคุณไป')); } },
      { label: b('Not now', 'ยังไม่ใช่ตอนนี้'), info: b('Walk on', 'เดินต่อไป'), ai: 0.4, win: () => {} },
    ]; },
  },
  {
    id: 'late_dao', age: [20, 99999], gap: 30, repeat: true, weight: 1.2, sprite: 'master', scene: 'sect',
    when: S => S.path !== 'cultivator' && S.path !== 'demonic' && S.form !== 'digital' && (kinOf(S).some(k => k !== 'human')),
    title: b('The Dao does not ask your blood', 'เต๋าไม่ถามถึงสายเลือด'),
    text: S => cat(b('A sect elder stops you on the road. “Cyborg, vampire, corpse, lich or man, heaven and earth give qi to all. Your comprehension of the immortal road is ', 'ผู้อาวุโสสำนักหนึ่งหยุดคุณกลางทาง "ไซบอร์ก แวมไพร์ ผีดิบ ลิช หรือมนุษย์ ฟ้าดินมอบปราณแก่ทุกผู้ ความเข้าใจในวิถีเซียนของเจ้าอยู่ระดับ'), grade(comprehension(S, 'immortal')), b('. Will you cultivate with us?”', ' จะมาบำเพ็ญกับพวกเราหรือไม่"')),
    choices: [
      { label: b('Join the sect', 'เข้าสำนัก'), info: b('Qi roll · switch to the cultivator path', 'ทอยปราณ · เปลี่ยนสู่วิถีผู้บำเพ็ญ'), check: { stat: 'qi', dc: 'medium' }, ai: 0.9, risk: 0.5,
        win: () => { setPath('cultivator'); learn('ironBody'); }, lose: () => { add('qi', 2); say(b('“Not yet. Come back when your qi settles.”', '"ยังก่อน กลับมาเมื่อปราณของเจ้านิ่งแล้ว"')); } },
      { label: b('Keep your own road', 'ยึดหนทางของตน'), info: b('Stay on your path', 'อยู่บนเส้นทางเดิม'), ai: 1, win: () => say(b('The elder bows and walks on.', 'ผู้อาวุโสคำนับแล้วเดินจากไป')) },
    ],
  },
];

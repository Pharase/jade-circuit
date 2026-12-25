// Ways to extend your life that you choose yourself, any time you are free:
//   cyborg surgery (neon city), secluded cultivation (sects, peaks, forests, heaven)
//   and the immortal arts (high peaks and heaven). Each opens as a scene with a roll.
// To add one: add an entry to WAYS with where(S), info(S) and choices(S).
import { G, say, remember } from './state.js';
import { add, health, jade, corrupt, moreYears, learn, yearTick, lifespan, lifeText, steelBody } from './status.js';
import { SKILLS, comprehension } from './skills.js';
import { PLACE, REGIONS } from './world.js';
import { cutscene } from './cutscene.js';
import { b, cat } from './i18n.js';

const region = S => PLACE[S.place]?.region;
const CYBER = [[10, 'medium'], [15, 'hard'], [20, 'hard'], [30, 'heroic'], [40, 'legendary']];
const CYBER_NAME = [b('Cyber heart', 'หัวใจไซเบอร์'), b('Carbon bones', 'กระดูกคาร์บอน'), b('Nano blood', 'เลือดนาโน'), b('Synthetic organs', 'อวัยวะสังเคราะห์'), b('Full chrome body', 'ร่างโครมทั้งตัว')];
const RETREAT_DC = ['medium', 'hard', 'hard', 'heroic', 'heroic', 'legendary'];
const XIAN_DC = ['hard', 'heroic', 'heroic', 'legendary', 'mythic'];
const leave = { label: b('Not now', 'ยังไม่ใช่ตอนนี้'), info: b('Keep your life as it is', 'ใช้ชีวิตแบบเดิมต่อไป'), ai: 0.5, win: () => {} };

// Spend years in seclusion: the world goes on without you
function passYears(n) { for (let i = 0; i < n && G.mode !== 'dead'; i++) { G.S.age += 1; yearTick(); } }

export const WAYS = {
  cyber: {
    name: b('Cyborg surgery', 'ผ่าตัดไซบอร์ก'), sprite: 'scientist',
    where: S => region(S) === 'neon', whereText: REGIONS.neon,
    open: S => (S.cyber || 0) < CYBER.length && S.age >= 18,
    info: S => { const l = S.cyber || 0; return l >= CYBER.length ? b('Your body is fully chrome.', 'ร่างของคุณเป็นโครมทั้งตัวแล้ว') : cat(CYBER_NAME[l], ' · +', String(CYBER[l][0]), b(' years · ', ' ปี · '), String(80 * (l + 1)), b(' jade', ' หยก')); },
    text: S => cat(b('A street surgeon lays out gleaming parts. “Next upgrade: ', 'ศัลยแพทย์ข้างถนนวางชิ้นส่วนเงาวับ "อัปเกรดถัดไป: '), CYBER_NAME[Math.min(S.cyber || 0, 4)], b('. It will hurt.”', ' จะเจ็บนะ"')),
    choices: S => {
      const l = S.cyber || 0;
      if (l >= CYBER.length) return [leave];
      const [yrs, dc] = CYBER[l], cost = 80 * (l + 1);
      return [{
        label: cat(b('Undergo surgery: ', 'เข้ารับการผ่าตัด: '), CYBER_NAME[l]), info: cat(String(cost), b(' jade · Analysis roll · +', ' หยก · ทอยการวิเคราะห์ · +'), String(yrs), b(' years', ' ปี')),
        check: { stat: 'mind', dc }, need: s => s.jade >= cost, ai: 1.6, risk: 1.5,
        win: () => { jade(-cost); S.cyber = l + 1; if (S.cyber >= CYBER.length) steelBody(); moreYears(yrs); add('body', 2); add('charm', -1); corrupt(3); cutscene('form', CYBER_NAME[l], cat('+', String(yrs), b(' years of life', ' ปีแห่งชีวิต'))); remember(cat(b('You get ', 'คุณได้รับ'), CYBER_NAME[l], b('. Lifespan: ', ' อายุขัย: '), lifeText())); },
        lose: () => { jade(-Math.floor(cost / 2)); health(-18, b('Your body rejects the part.', 'ร่างกายของคุณปฏิเสธชิ้นส่วนนั้น')); },
      }, leave];
    },
  },
  retreat: {
    name: b('Secluded cultivation', 'บำเพ็ญเพียร'), sprite: 'master',
    where: S => ['sects', 'peaks', 'forest', 'heaven'].includes(region(S)), whereText: cat(REGIONS.sects, ', ', REGIONS.peaks, ', ', REGIONS.forest),
    open: S => S.age >= 16,
    info: S => cat(b('Spend years alone · +Qi and years · done ', 'ใช้เวลาหลายปีอย่างสันโดษ · +ปราณและอายุ · ทำแล้ว '), String(S.retreats || 0), b(' times', ' ครั้ง')),
    text: () => b('A quiet cave, a spring and nothing else. The world will go on without you for a while.', 'ถ้ำสงบ ธารน้ำ และไม่มีสิ่งใดอีก โลกจะดำเนินไปโดยไม่มีคุณสักพัก'),
    choices: S => {
      const n = S.retreats || 0, dc = RETREAT_DC[Math.min(n, RETREAT_DC.length - 1)];
      const go = (years, gain, harder) => ({
        label: cat(b('Meditate for ', 'บำเพ็ญ '), String(years), b(' years', ' ปี')), info: cat(b('Qi roll · win: +', 'ทอยปราณ · ชนะ: +'), String(gain), b(' years of life, +Qi, calmer heart', ' ปีแห่งชีวิต +ปราณ ใจสงบขึ้น')),
        check: { stat: 'qi', dc: harder ? RETREAT_DC[Math.min(n + 2, RETREAT_DC.length - 1)] : dc }, ai: harder ? 0.9 : 1.4, risk: 1,
        win: () => { passYears(years); if (G.mode === 'dead') return; S.retreats = n + 1; moreYears(gain); add('qi', harder ? 8 : 4); corrupt(-15); cutscene('rank', b('Seclusion ends', 'ออกจากการบำเพ็ญ'), cat('+', String(gain), b(' years of life', ' ปีแห่งชีวิต'))); },
        lose: () => { passYears(Math.ceil(years / 2)); if (G.mode === 'dead') return; health(-20, b('Your qi turns against you. You come out early, shaking.', 'ลมปราณย้อนกลับ คุณต้องออกมาก่อนกำหนดตัวสั่นเทา')); corrupt(10); },
      });
      const k = 0.6 + 0.4 * Math.min(2, comprehension(S, 'immortal'));
      return [go(3, Math.round((6 + n * 2) * k)), go(10, Math.round((20 + n * 5) * k), true), leave];
    },
  },
  xian: {
    name: b('Immortal arts', 'วิชาเซียน'), sprite: 'master',
    where: S => ['peaks', 'heaven'].includes(region(S)), whereText: cat(REGIONS.peaks, ', ', REGIONS.heaven),
    open: S => S.age >= 20 && (S.skills.xianArt || 0) < SKILLS.xianArt.max,
    info: S => cat(SKILLS.xianArt.name, ' Lv ', String(S.skills.xianArt || 0), '/', String(SKILLS.xianArt.max), b(' · +20 years a level', ' · +20 ปีต่อระดับ')),
    text: S => (S.skills.xianArt ? b('You return to the cloud-cliff where the immortal scripts are carved into the stone.', 'คุณกลับมายังหน้าผาเมฆที่สลักคัมภีร์เซียนไว้บนศิลา')
      : b('On a cliff above the clouds, someone has carved the breathing of immortals into the rock.', 'บนหน้าผาเหนือเมฆ มีผู้สลักวิธีหายใจของเหล่าเซียนไว้บนศิลา')),
    choices: S => {
      const lv = S.skills.xianArt || 0;
      if (lv >= SKILLS.xianArt.max) return [leave];
      return [{
        label: cat(lv ? b('Train ', 'ฝึก') : b('Learn ', 'เรียน'), SKILLS.xianArt.name, ' (Lv ' + (lv + 1) + ')'), info: b('Qi roll · win: +20 years of life', 'ทอยปราณ · ชนะ: อายุ +20 ปี'),
        check: { stat: 'qi', dc: XIAN_DC[lv] }, ai: 1.8, risk: 1,
        win: () => { learn('xianArt'); cutscene('ascend', SKILLS.xianArt.name, cat('Lv ', String(lv + 1), ' · +20', b(' years', ' ปี'))); },
        lose: () => { add('qi', 1); health(-8, b('The script blurs before your eyes. Not yet.', 'อักขระพร่ามัวต่อหน้าคุณ ยังไม่ถึงเวลา')); },
      }, leave];
    },
  },
};

// Open one as a scene, if you are free and in the right place
export function startWay(id, openEvent) {
  const S = G.S, w = WAYS[id];
  if (!w || G.mode !== 'live' || G.event || !w.open(S) || !w.where(S)) return false;
  openEvent({ id: 'way_' + id, title: w.name, text: w.text(S), sprite: w.sprite, scene: S.place, choices: s => w.choices(s) });
  return true;
}

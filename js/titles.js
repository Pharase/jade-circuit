// Titles (ฉายา): names the world gives you for what you have done.
// Each title adds stat points once, when you earn it, and raises that stat's limit for good.
// The newest title you earned is shown next to your name.
// To add a title: add an entry with a name, a test on the life, and bonus points per stat.
import { LADDER, SECT_SECRET, IMMORTAL_ARTS } from './sectarts.js';
import { G, say } from './state.js';
import { b, cat } from './i18n.js';
import { kinds } from './species.js';

const t = (en, th, test, bonus) => ({ name: b(en, th), test, bonus });
const st = (S, k) => S.stats?.[k] || 0;
const arts = S => Object.values(S.skills || {});
export const TITLES = {
  ironFist: t('Iron Fist', 'หมัดเหล็ก', S => st(S, 'body') >= 40, { body: 3 }),
  mountainBody: t('Body Like a Mountain', 'กายดุจขุนเขา', S => st(S, 'body') >= 90, { body: 6 }),
  clearMind: t('Sharp Eye', 'ตาคมกริบ', S => st(S, 'mind') >= 40, { mind: 3 }),
  thousandBooks: t('Reader of a Thousand Books', 'ผู้อ่านพันคัมภีร์', S => st(S, 'lore') >= 90, { lore: 6 }),
  quickHands: t('Quick Hands', 'มือไว', S => st(S, 'agi') >= 40, { agi: 3 }),
  shadowStep: t('Shadow Step', 'ก้าวเงา', S => st(S, 'agi') >= 90, { agi: 6 }),
  bookworm: t('Bookworm', 'หนอนหนังสือ', S => st(S, 'lore') >= 40, { lore: 3 }),
  strategist: t('Grand Strategist', 'ยอดกุนซือ', S => st(S, 'mind') >= 90, { mind: 6 }),
  flowingQi: t('Flowing Qi', 'ปราณไหลเวียน', S => st(S, 'qi') >= 40, { qi: 3 }),
  heavenQi: t('Sea of Qi', 'มหาสมุทรปราณ', S => st(S, 'qi') >= 90, { qi: 6 }),
  silverVoice: t('Silver Voice', 'วาจาเงิน', S => st(S, 'charm') >= 40, { charm: 3 }),
  cityBeauty: t('Beauty Who Topples Cities', 'งามล่มเมือง', S => st(S, 'charm') >= 90, { charm: 6 }),
  hundredWins: t('Victor of a Hundred Rolls', 'ผู้ชนะร้อยครา', S => (S.wins || 0) >= 100, { body: 2, qi: 2 }),
  helper: t('Friend of the Common Folk', 'มิตรของชาวบ้าน', S => (S.npcTasks || 0) >= 10, { charm: 3, mind: 1 }),
  wanderer: t('Wanderer of the Realm', 'ผู้ท่องยุทธภพ', S => Object.keys(S.visited || {}).length >= 25, { lore: 2, agi: 2 }),
  grandmaster: t('Grandmaster', 'ปรมาจารย์', S => arts(S).some(l => l >= 5), { qi: 3, body: 2 }),
  manyArts: t('Master of Many Arts', 'ผู้รอบรู้หลายวิชา', S => arts(S).filter(l => l >= 3).length >= 4, { mind: 3, qi: 2 }),
  richHand: t('Golden Hand', 'มือทอง', S => (S.jade || 0) + (S.bank || 0) >= 2000, { charm: 2, mind: 2 }),
  dreamer: t('Keeper of Dreams', 'ผู้รักษาความฝัน', S => (S.dreamsDone || []).length >= 3, { charm: 2, qi: 2 }),
  centenarian: t('Elder of a Hundred Years', 'ผู้เฒ่าร้อยปี', S => S.age >= 100, { lore: 3 }),
  ancient: t('The Ancient One', 'ผู้โบราณ', S => S.age >= 500, { lore: 4, qi: 4 }),
  ageless: t('Older Than Kingdoms', 'เก่าแก่กว่าแผ่นดิน', S => S.age >= 2000, { mind: 6, qi: 6, body: 4, charm: 4 }),
  cursedOne: t('The Cursed Who Endures', 'ผู้ทนคำสาป', S => (S.curses || []).length >= 2, { body: 3 }),
  heartDemon: t('Heart Demon', 'มารในใจ', S => S.path === 'demonic', { body: 4, qi: 2 }),
  sage: t('Sage of the Way', 'ปราชญ์แห่งมรรค', S => S.path === 'cultivator' && (S.rank || 0) >= 3, { qi: 4, mind: 2 }),
  archmage: t('Archmage', 'จอมเวท', S => S.path === 'wizard' && (S.rank || 0) >= 3, { mind: 4, qi: 2 }),
  madGenius: t('Mad Genius', 'อัจฉริยะบ้าคลั่ง', S => S.path === 'scientist' && (S.rank || 0) >= 3, { mind: 6 }),
  steelSoul: t('Soul of Steel', 'วิญญาณเหล็กกล้า', S => (S.cyber || 0) >= 3, { body: 3, mind: 2 }),
  nightBlood: t('Child of the Night', 'บุตรแห่งรัตติกาล', S => kinds(S).includes('vampire'), { charm: 3, body: 2 }),
  manyBloods: t('Blood of Many Peoples', 'สายเลือดหลายเผ่า', S => kinds(S).length >= 3, { qi: 3, charm: 2 }),
  bossSlayer: t('Slayer of Great Beasts', 'ผู้สังหารอสูรใหญ่', S => (S.bossKills || 0) >= 5, { body: 4, qi: 2 }),
  towerClimber: t('Climber of the Tower', 'ผู้ปีนหอคอย', S => (S.tower?.floor || 0) >= 100, { body: 3, agi: 3 }),
  towerHalf: t("Halfway to World's End", 'กึ่งทางสู่สิ้นโลกา', S => (S.tower?.floor || 0) >= 500, { body: 6, qi: 6, agi: 4 }),
  towerConqueror: t("Conqueror of World's End", 'ผู้พิชิตหอสิ้นโลกา', S => (S.tower?.floor || 0) >= 1000, { body: 15, agi: 12, lore: 10, mind: 10, qi: 15, charm: 10 }),
  beastScholar: t('Keeper of the Bestiary', 'ผู้บันทึกสัตว์ประหลาด', S => (S.seenMon || []).length >= 40, { lore: 5, mind: 2 }),
  sectMaster: t('Master of a Whole Sect', 'ผู้สำเร็จวิชาทั้งสำนัก', S => Object.values(LADDER).some(l => l.every(id => (S.skills[id] || 0) >= 1)), { body: 2, qi: 2, mind: 2 }),
  sectHeir: t('Heir to a Secret Art', 'ทายาทวิชาลับ', S => Object.values(SECT_SECRET).some(id => S.skills[id] > 0), { qi: 3, charm: 2 }),
  immortalSage: t('Sage of the Immortal Way', 'ปราชญ์แห่งวิถีอมตะ', S => IMMORTAL_ARTS.some(id => (S.skills[id] || 0) >= 3), { qi: 5, mind: 3 }),
  eclipseSovereign: t('Sovereign of the Red Sun', 'จักรพรรดิแห่งตะวันแดง', S => !!S.flags?.eclipseSovereign, { charm: 5, mind: 3 }),
  eclipseBane: t('Bane of the Eclipse', 'ผู้ทำลายสุริยคราส', S => S.eclipse?.done === 'broken', { body: 3, qi: 3, charm: 3 }),
  deathless: t('The One Death Forgot', 'ผู้ที่ความตายลืม', S => S.form && S.form !== 'human', { qi: 5 }),
};

// The limit a stat can grow to: 100 at the start, raised by titles and by breaking through
export const statCap = (S, k) => 100 + (S.capUp?.[k] || 0) + ((S.lvl || 1) - 1) * 2; // titles, breakthroughs and your level

// Earn any title the life now deserves (checked every year)
export function checkTitles(S = G.S) {
  S.titles ||= [];
  for (const [id, T] of Object.entries(TITLES)) {
    if (S.titles.includes(id) || !T.test(S)) continue;
    S.titles.push(id);
    S.capUp ||= {};
    for (const [k, v] of Object.entries(T.bonus)) { S.capUp[k] = (S.capUp[k] || 0) + v * 3; S.stats[k] = (S.stats[k] || 0) + v; }
    say(cat(b('People start to call you ', 'ผู้คนเริ่มเรียกคุณว่า '), T.name, '. ', bonusText(T)));
  }
}
// Every year at a stat's limit, the stat you focus on may break through it
export function breakthrough(S = G.S) {
  const k = S.focus;
  if (!k || st(S, k) < statCap(S, k) || Math.random() > 0.06) return;
  S.capUp ||= {}; S.capUp[k] = (S.capUp[k] || 0) + 25;
  say(b('You push past what you thought was your limit. You can grow further now.', 'คุณก้าวข้ามสิ่งที่เคยคิดว่าเป็นขีดจำกัด ตอนนี้คุณเติบโตได้อีก'));
}
const NAMES = { body: b('Body', 'กาย'), agi: b('Agility', 'ความว่องไว'), lore: b('Knowledge', 'ความรอบรู้'), mind: b('Analysis', 'การวิเคราะห์'), qi: b('Qi', 'ปราณ'), charm: b('Charm', 'เสน่ห์') };
export const bonusText = T => cat(...Object.entries(T.bonus).flatMap(([k, v], i) => [i ? ' ' : '', '+' + v + ' ', NAMES[k]]));
// The title shown next to your name: the newest one
export const epithet = S => (S.titles?.length ? TITLES[S.titles[S.titles.length - 1]]?.name : null);

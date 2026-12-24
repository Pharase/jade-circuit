// Spirit (สภาพจิตใจ) and dreams. Spirit is the will to keep living, from 0 to 100.
// A dream is an ambition you choose; fulfilling it lifts your spirit and adds years.
// Until you outlive your species' natural span (120 plus its years) spirit drifts gently. After that the
// years wear it down, faster each century, and every year spirit under 50 risks losing the will to live:
// the lower it is, the likelier (99.99% at 0). A dream you are chasing halves the wear; some items help.
// To add a dream: add an entry with name, desc, test(S) and years.
import { b } from './i18n.js';

const visited = S => Object.keys(S.visited || {}).length;
const arts = S => Object.keys(S.skills || {}).length;
export const DREAMS = {
  master: { name: b('Master an art', 'ฝึกวิชาให้ถึงขั้นสูงสุด'), desc: b('Raise any art to its last level', 'ฝึกวิชาใดก็ได้จนถึงขั้นสุดท้าย'), years: 15, test: (S, from) => Object.entries(S.skills).some(([id, lv]) => lv >= 5 && (from.skills[id] || 0) < 5) },
  wander: { name: b('See the world', 'ท่องโลกกว้าง'), desc: b('Visit 10 new places', 'ไปเยือนสถานที่ใหม่ 10 แห่ง'), years: 12, test: (S, from) => visited(S) >= from.visited + 10 },
  fortune: { name: b('Build a fortune', 'สร้างความมั่งคั่ง'), desc: b('Gain 1000 jade', 'มีหยกเพิ่มขึ้น 1000'), years: 10, test: (S, from) => S.jade + S.bank >= from.jade + 1000 },
  helper: { name: b('Be needed', 'เป็นที่พึ่งของผู้คน'), desc: b('Finish 10 tasks for people', 'ทำภารกิจให้ผู้คน 10 ครั้ง'), years: 15, test: (S, from) => (S.npcTasks || 0) >= from.tasks + 10 },
  scholar: { name: b('Learn three new arts', 'เรียนวิชาใหม่สามอย่าง'), desc: b('Learn 3 arts you do not know', 'เรียนวิชาที่ยังไม่รู้ 3 อย่าง'), years: 15, test: (S, from) => arts(S) >= from.arts + 3 },
  climber: { name: b('Rise in your trade', 'ก้าวหน้าในอาชีพ'), desc: b('Reach the top rank of a job', 'ไต่ถึงตำแหน่งสูงสุดของงาน'), years: 12, test: S => !!S.job && S.jobRank >= 3 },
  champion: { name: b('Win 30 trials', 'ชนะการทดสอบ 30 ครั้ง'), desc: b('Win 30 more rolls', 'ชนะการทอยเพิ่มอีก 30 ครั้ง'), years: 10, test: (S, from) => (S.wins || 0) >= from.wins + 30 },
  pure: { name: b('Clear your heart', 'ชำระใจให้ใส'), desc: b('Bring your darkness under 5', 'ลดความมืดในใจให้ต่ำกว่า 5'), years: 12, test: S => S.corruption < 5 },
  freedom: { name: b('Break every curse', 'ปลดทุกคำสาป'), desc: b('Carry no curse', 'ไม่มีคำสาปติดตัว'), years: 15, test: (S, from) => from.curses > 0 && !(S.curses || []).length },
  legacy: { name: b('Leave a legacy', 'สร้างมรดกไว้'), desc: b('Have an heir', 'มีทายาท'), years: 20, test: S => !!S.flags.heir || !!S.flags.grand },
  century: { name: b('Another hundred years', 'อีกร้อยปี'), desc: b('Live 100 more years', 'มีชีวิตต่ออีก 100 ปี'), years: 25, test: (S, from) => S.age >= from.age + 100 },
};
// What the world looked like when the dream began, so progress is measured from there
export const snapshot = S => ({ age: S.age, visited: visited(S), jade: S.jade + S.bank, tasks: S.npcTasks || 0, arts: arts(S), wins: S.wins || 0, curses: (S.curses || []).length, skills: { ...S.skills } });
// How fast spirit wears away in a year at this age
export const naturalSpan = (S, speciesYears) => 120 + speciesYears(S);
export const spiritWear = (S, natural) => S.age < natural ? 0 : (1 + (S.age - natural) / 300) * (S.dream ? 0.5 : 1);
// The yearly chance of losing the will to live, once past the natural span
export const despairChance = sp => sp >= 50 ? 0 : sp <= 0 ? 0.9999 : Math.min(0.9999, ((50 - sp) / 50) ** 2);

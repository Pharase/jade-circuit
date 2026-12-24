// Work events: the job board, a day of trouble at work, and promotion reviews.
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, getJob, quitJob, promote, STAT_NAMES } from '../status.js';
import { JOBS, PROMOTE_AT, jobRank, jobPay, offeredIn } from '../jobs.js';
import { PLACE } from '../world.js';
import { b, cat } from '../i18n.js';

const RANK_DC = ['medium', 'hard', 'heroic'];
const here = S => PLACE[S.place]?.region || 'plains';
// Hiring choices for a list of jobs: a roll on the job's stat
export function hireChoices(S, ids) {
  return ids.filter(k => k !== S.job && S.age >= JOBS[k].age).map(k => {
    const J = JOBS[k];
    return {
      label: cat(J.ranks[0], ' · ', J.name), info: cat(String(J.pay[0]), '→', String(J.pay[3]), b(' jade a year', ' หยกต่อปี'), J.corrupt ? b(' · darkens the heart', ' · ใจมืดลง') : ''),
      check: { stat: J.stat, dc: J.dc }, ai: J.pay[0] > jobPay(S) + 2 ? 1 + J.pay[3] / 10 - (J.corrupt || 0) : 0.1, risk: 0.5,
      win: () => getJob(k), lose: () => say(cat(b('You are not hired as ', 'คุณไม่ได้รับเลือกเป็น'), J.ranks[0], '.')),
    };
  });
}

const noJob = { label: b('Walk on', 'เดินต่อไป'), info: '', win: () => {} };

// Who you meet and where, for a working day in each job
const JOB_SCENE = { farmer: ['villager', 'village'], fisher: ['villager', 'village'], merchant: ['merchant', 'market'], smith: ['master', 'city'], guard: ['guard', 'city'], hunter: ['bandit', 'bamboo'], doctor: ['healer', 'city'], herbalist: ['healer', 'bamboo'], teacher: ['villager', 'academy'], official: ['guard', 'city'], courier: ['merchant', 'market'], innkeeper: ['villager', 'market'], performer: ['villager', 'market'], hacker: ['drone', 'lab'], engineer: ['scientist', 'lab'], thief: ['guard', 'market'], assassin: ['crane', 'city'] };
const jobLook = (S, i) => JOB_SCENE[S.job]?.[i];

export default [
  {
    id: 'job_board', age: [16, 140], repeat: true, gap: 12, sprite: 'villager', when: S => S.path === 'mortal' || !S.job,
    title: b('The job board', 'กระดานหางาน'),
    text: b('Paper notes and holo ads flicker on the wall of the guild hall.', 'ใบประกาศกระดาษและโฆษณาโฮโลกะพริบบนผนังหอสมาคม'),
    choices: S => {
      const local = offeredIn(here(S)), all = Object.keys(JOBS);
      const pickJobs = [...local.sort(() => Math.random() - 0.5).slice(0, 2), ...all.filter(k => !local.includes(k)).sort(() => Math.random() - 0.5).slice(0, 2)];
      return [...hireChoices(S, pickJobs).slice(0, 4), { label: b('Keep what you have', 'ทำงานเดิมต่อไป'), info: b('Nothing changes', 'ไม่มีอะไรเปลี่ยน'), ai: 0.4, win: () => {} }];
    },
  },
  {
    id: 'work_day', age: [14, 99999], repeat: true, gap: 4, weight: 1.5, sprite: S => jobLook(S, 0) || 'villager', scene: S => jobLook(S, 1) || 'city', when: S => !!S.job,
    title: S => cat(b('A hard day as ', 'วันที่ยากลำบากในฐานะ'), jobRank(S) || ''),
    text: S => cat(b('Something goes wrong at work, and everyone looks at you. It is a job for your ', 'มีเรื่องผิดพลาดในที่ทำงาน และทุกคนหันมามองคุณ งานนี้ต้องใช้'), STAT_NAMES[JOBS[S.job]?.stat || 'body'], '.'),
    choices: S => {
      const J = JOBS[S.job];
      if (!J) return [noJob];
      return [
        { label: b('Fix it properly', 'แก้ไขให้เรียบร้อย'), info: b('Win: experience and a bonus', 'ชนะ: ได้ประสบการณ์และโบนัส'), check: { stat: J.stat, dc: RANK_DC[Math.min(S.jobRank, 2)] }, ai: 1.5, risk: 1,
          win: () => { S.jobXp += 3; jade(jobPay(S)); }, lose: () => { S.jobXp = Math.max(0, S.jobXp - 2); health(-5, b('The mistake costs you sleep and blood.', 'ความผิดพลาดทำให้คุณเสียทั้งการนอนและเลือดเนื้อ')); } },
        { label: b('Cut corners', 'ทำแบบลวก ๆ'), info: b('Quick jade, darkens the heart', 'ได้หยกเร็ว ใจมืดลง'), ai: 0.4, win: () => { jade(Math.ceil(jobPay(S) / 2)); corrupt(4); } },
        { label: b('Quit this job', 'ลาออก'), info: b('Leave your work', 'ทิ้งงานนี้'), ai: 0, win: () => quitJob() },
      ];
    },
  },
  {
    id: 'promotion', age: [14, 99999], repeat: true, gap: 1, weight: 4, sprite: S => jobLook(S, 0) || 'master', scene: S => jobLook(S, 1) || 'city', quest: true,
    when: S => !!S.job && S.jobRank < 3 && S.jobXp >= PROMOTE_AT[S.jobRank],
    title: b('A promotion review', 'การพิจารณาเลื่อนตำแหน่ง'),
    text: S => cat(b('Your superiors call you in. The post of ', 'ผู้บังคับบัญชาเรียกคุณเข้าพบ ตำแหน่ง'), JOBS[S.job]?.ranks[S.jobRank + 1] || '', b(' is open.', ' ว่างอยู่')),
    choices: S => {
      const J = JOBS[S.job];
      if (!J || S.jobRank >= 3) return [noJob];
      return [
        { label: cat(b('Prove you are ready', 'พิสูจน์ว่าพร้อม'), ' · ', J.ranks[S.jobRank + 1]), info: cat(String(J.pay[S.jobRank + 1]), b(' jade a year', ' หยกต่อปี')), check: { stat: J.stat, dc: RANK_DC[S.jobRank] }, ai: 3, risk: 0.5,
          win: () => promote(), lose: () => { S.jobXp = Math.max(0, S.jobXp - 3); say(b('They give the post to someone else this time.', 'ครั้งนี้พวกเขาให้ตำแหน่งแก่คนอื่น')); } },
        { label: b('Charm the right people', 'เอาใจคนที่ใช่'), info: b('Charm roll · darkens the heart a little', 'ทอยเสน่ห์ · ใจมืดลงเล็กน้อย'), check: { stat: 'charm', dc: RANK_DC[S.jobRank] }, ai: 1, risk: 0.5,
          win: () => { promote(); corrupt(5); }, lose: () => { S.jobXp = Math.max(0, S.jobXp - 3); corrupt(3); } },
        { label: b('Stay where you are', 'อยู่ตำแหน่งเดิม'), info: '', ai: 0.1, win: () => { S.jobXp = 0; } },
      ];
    },
  },
];

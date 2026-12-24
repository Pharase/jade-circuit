// Money: jobs, yearly income, living costs and the bank.
// To add a job: add an entry to JOBS and an event that calls getJob('id').
import { b } from './i18n.js';

export const JOBS = {
  farmer: { name: b('Rice farmer', 'ชาวนา'), pay: 3 },
  merchant: { name: b('Noodle-stall merchant', 'พ่อค้าบะหมี่'), pay: 6 },
  guard: { name: b('Caravan guard', 'ผู้คุ้มกันกองคาราวาน'), pay: 7 },
  doctor: { name: b('Street doctor', 'หมอข้างถนน'), pay: 9 },
  hacker: { name: b('Netrunner', 'นักเจาะระบบ'), pay: 11 },
  teacher: { name: b('Sect teacher', 'อาจารย์สำนัก'), pay: 8 },
};

export const BANK_RATE = 0.05;

// Yearly income: job, path rank and a little from your mind
export function income(S) {
  if (S.age < 14) return 0;
  const job = S.job ? JOBS[S.job].pay : 0;
  const path = S.path === 'mortal' ? 0 : 2 + S.rank * 3;
  return 1 + job + path + Math.floor(S.stats.mind / 25);
}

// Yearly living costs grow with your wealth and age
export function upkeep(S) {
  if (S.age < 14) return 0;
  return 1 + Math.floor(S.jade / 60) + (S.flags.married ? 1 : 0) + (S.flags.heir ? 1 : 0);
}

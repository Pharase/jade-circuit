// Money: jobs, yearly income, living costs and the bank.
import { cursePay } from './curses.js';
import { HARD } from './config.js';
// Jobs live in jobs.js.
import { jobPay } from './jobs.js';

export { JOBS } from './jobs.js';

export const BANK_RATE = 0.05;

// Yearly income: job, path rank and a little from your mind
export function income(S) {
  if (S.age < 14) return 0;
  const job = jobPay(S);
  const path = S.path === 'mortal' ? 0 : 2 + S.rank * 3;
  return Math.round((1 + job + path + Math.floor(S.stats.mind / 25)) * cursePay(S));
}

// Yearly living costs grow with your wealth and age
export function upkeep(S) {
  if (S.age < 14) return 0;
  return Math.round((1 + Math.floor(S.jade / 60) + (S.flags.married ? 1 : 0) + (S.flags.heir ? 1 : 0)) * HARD.upkeep);
}

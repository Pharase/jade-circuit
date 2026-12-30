// Shared game state. Every module reads and writes G. G.S is the saved life (plain JSON).
import { START, START_HEALTH, NAMES } from './config.js';
import { SPECIES } from './species.js';
import { pick } from './util.js';
import { cat } from './i18n.js';

export const G = {
  S: null,          // the current life
  ent: null,        // the event figure on the road
  event: null,      // the open event
  mode: 'title',    // title | live | decide | rolling | dead
  wait: 0,          // time spent deciding (for Auto)
  roll: null,       // the dice roll in progress
  cut: null,        // a cutscene playing (see cutscene.js)
  anim: { lunge: 0, hurt: 0, foeHit: 0, glow: 0, dx: 0, ex: 0, shake: 0 },
  vs: null,         // a boss's VS intro
  fight: null,      // a fight animation after a roll
  best: 0,
  ach: {},          // achievements earned in any life: id -> true
  hooks: { ui() {}, log() {}, dead() {}, tick() {}, toast() {}, saved() {} },  // set by ui.js
};
try { G.best = +localStorage.getItem('jadecircuit.bestAge') || 0; } catch (e) {}
// The longest lives, best first: { name, age, who, cause } (who and cause in both languages)
G.records = [];
try { G.records = JSON.parse(localStorage.getItem('jadecircuit.records') || '[]'); } catch (e) {}
try { G.ach = JSON.parse(localStorage.getItem('jadecircuit.ach') || '{}'); } catch (e) {}

export const randomName = () => pick(NAMES.family) + ' ' + pick(NAMES.given);

const rnd = n => Math.floor(Math.random() * n);
export function fresh({ name, species = 'human' } = {}) {
  const sp = SPECIES[species] || SPECIES.human;
  const stats = { body: 10, agi: 8, lore: 6, mind: 10, qi: 5, charm: 10 };
  for (const [k, v] of Object.entries(sp.stats)) stats[k] = Math.max(0, stats[k] + v);
  // the two newer stats, by blood
  const EXTRA = { foxkin: { agi: 3, lore: 1 }, elf: { agi: 2, lore: 4 }, werewolf: { agi: 4 }, spirit: { lore: 3 }, synth: { lore: 2 }, dragon: { lore: 1 }, vampire: { agi: 3 }, jiangshi: { agi: -3 }, yaoguai: { agi: 2, lore: -2 }, demonkin: { agi: 1 } };
  for (const [k, v] of Object.entries(EXTRA[species] || {})) stats[k] = Math.max(0, stats[k] + v);
  return {
    v: 2, name: (name || '').trim().slice(0, 24) || randomName(), species, bornAs: species,
    age: 0, nextEvent: 0, walked: 0,
    health: START_HEALTH, stats,
    jade: START.jade, bank: 0, job: null,
    place: 'rice_village', visited: { rice_village: true }, npcQ: [], npcDone: {}, npcRest: {}, npcTasks: 0, wins: 0, npcMem: {}, jobRank: 0, jobXp: 0, jobsHad: {}, inv: {}, gear: { head: null, body: null, legs: null, left: null }, belt: ['pill', 'tali', 'lotus', null, null], diceV: 2, traits: [], cyber: 0, curses: [], insight: {}, spirit: 70, dream: null, dreamsDone: [], jobLog: [],
    // a temperament you are born with; your own choices move it from here
    persona: { brave: 30 + rnd(40), kind: 30 + rnd(40), greedy: 30 + rnd(40), curious: 30 + rnd(40), dark: 15 + rnd(35) },
    path: 'mortal', rank: 0, quest: 0, focus: 'body',
    form: 'human', corruption: 0, failStreak: 0,
    sick: [], skills: {}, weapon: 'fists', weapons: ['fists'],
    flags: {}, seen: {}, bonusYears: 0,
    die: 1, bag: { ...START.bag }, sel: null,
    auto: false, speed: 1,
    log: [], story: [], ending: null,
  };
}
G.S = fresh();

// a counter for achievements: S.c.kills, S.c.used and so on
export const tally = (k, n = 1) => { const c = (G.S.c ||= {}); c[k] = (c[k] || 0) + n; return c[k]; };
export const most = (k, n) => { const c = (G.S.c ||= {}); if (n > (c[k] || 0)) c[k] = n; };

export function say(t) {
  const L = G.S.log;
  L.unshift(t);
  if (L.length > 6) L.length = 6;
  G.hooks.log();
}

// Record a big life moment for the obituary
export function remember(t) {
  G.S.story.push(cat({ en: 'Age ', th: 'อายุ ' }, String(Math.floor(G.S.age)), ': ', t));
  say(t);
}

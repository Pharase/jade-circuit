// Shared game state. Every module reads and writes G.
import { START, DICE, ENCOUNTERS_PER_STAGE, PX_PER_LI } from './config.js';

export const G = {
  S: null,          // the saved run (plain JSON)
  ent: null,        // the encounter on screen
  mode: 'run',      // run | decide | rolling | dead
  wait: 0,          // time spent deciding (for Auto)
  roll: null,       // the dice roll in progress
  nextAt: 130,      // scroll position of the next encounter
  pending: null,    // 'leave' when the encounter is over
  anim: { lunge: 0, hurt: 0, foeHit: 0, foeLunge: 0 },
  best: 0,
  hooks: { ui() {}, log() {}, dead() {} },  // set by ui.js
};
try { G.best = +localStorage.getItem('jadecircuit.best') || 0; } catch (e) {}

export function fresh() {
  return {
    hp: START.hp, maxHp: START.hp, jade: START.jade, scroll: 0, enc: 0,
    die: 0, body: 0, bag: { ...START.bag }, sel: null, auto: false, speed: 1,
    sinceMarket: 0, log: ['The wanderer sets out under a jade moon.'],
  };
}
G.S = fresh();

export const stage = () => 1 + Math.floor(G.S.enc / ENCOUNTERS_PER_STAGE);
export const die = () => DICE[G.S.die];
export const li = () => Math.floor(G.S.scroll / PX_PER_LI);

export function say(t) {
  const L = G.S.log;
  L.unshift(t);
  if (L.length > 5) L.length = 5;
  G.hooks.log();
}

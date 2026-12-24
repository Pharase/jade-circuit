// Shared game state. Every module reads and writes G. G.S is the saved life (plain JSON).
import { START, START_HEALTH, NAMES } from './config.js';
import { pick } from './util.js';

export const G = {
  S: null,          // the current life
  ent: null,        // the event figure on the road
  event: null,      // the open event { def, choices }
  mode: 'live',     // live | decide | rolling | dead
  wait: 0,          // time spent deciding (for Auto)
  roll: null,       // the dice roll in progress
  pending: null,    // 'close' when the event is over
  anim: { lunge: 0, hurt: 0, foeHit: 0, glow: 0 },
  best: 0,
  hooks: { ui() {}, log() {}, dead() {}, tick() {} },  // set by ui.js
};
try { G.best = +localStorage.getItem('jadecircuit.bestAge') || 0; } catch (e) {}

export function fresh() {
  return {
    name: pick(NAMES.family) + ' ' + pick(NAMES.given),
    age: 0, nextEvent: 0, walked: 0,
    health: START_HEALTH,
    stats: { body: 10, mind: 10, qi: 5, charm: 10 },
    jade: START.jade,
    path: 'mortal', rank: 0,        // path id and how far along it you are
    form: 'human',                  // human | lich | cyborg | digital | immortal
    sick: [],                       // [{ name, years }]
    skills: [],                     // learned technique ids
    flags: {},                      // story flags
    seen: {},                       // event ids already met
    bonusYears: 0,                  // extra lifespan from events
    die: 0, bag: { ...START.bag }, sel: null,
    auto: false, speed: 1,
    log: [], story: [],             // recent lines, and the big moments of this life
    ending: null,
  };
}
G.S = fresh();

export function say(t) {
  const L = G.S.log;
  L.unshift(t);
  if (L.length > 6) L.length = 6;
  G.hooks.log();
}

// Record a big life moment for the obituary
export function remember(t) {
  G.S.story.push('Age ' + Math.floor(G.S.age) + ': ' + t);
  say(t);
}

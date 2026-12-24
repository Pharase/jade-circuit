// Hero and foe status changes: damage, healing, jade, loot, death.
import { G, say, stage, li } from './state.js';
import { HX, GY, BAL, LOOT, C } from './config.js';
import { sparks, addFloat } from './effects.js';
import { ITEMS } from './items.js';
import { pick } from './util.js';

export function hurt(d, text) {
  const S = G.S;
  S.hp = Math.max(0, S.hp - d);
  G.anim.hurt = 1; G.anim.foeLunge = 1;
  sparks(HX, GY - 14, C.red, 10);
  addFloat(HX, GY - 28, '-' + d, C.red);
  say(text + ' You take ' + d + '.');
  if (S.hp <= 0) fall();
}

export function heal(h) {
  const S = G.S, before = S.hp;
  S.hp = Math.min(S.maxHp, S.hp + h);
  addFloat(HX, GY - 28, '+' + (S.hp - before), C.jade);
  say('You recover ' + (S.hp - before) + ' HP.');
}

export function gain(j) {
  G.S.jade += j;
  addFloat(HX + 10, GY - 34, '+' + j + ' jade', C.gold);
  say('You gain ' + j + ' jade.');
}

export function loot() {
  const k = pick(LOOT);
  G.S.bag[k]++;
  say('You find a ' + ITEMS[k].name + '.');
}

export function leave() { G.pending = 'leave'; }

export function hitFoe(d, big) {
  const e = G.ent;
  e.hp -= d;
  G.anim.lunge = 1; G.anim.foeHit = 1;
  sparks(e.x, GY - 14, big ? C.gold : C.jade, big ? 22 : 12);
  addFloat(e.x, GY - (e.boss ? 40 : 28), '-' + d, big ? C.gold : C.jade);
  say((big ? 'Qi Burst hits ' : 'You strike ') + e.name + ' for ' + d + '.');
  if (e.hp <= 0) {
    const s = stage();
    say(e.name + ' falls.');
    gain(e.boss ? BAL.bossReward(s) : BAL.reward(s));
    if (Math.random() < (e.boss ? 1 : BAL.dropChance)) loot();
    const rest = Math.min(BAL.rest(s), G.S.maxHp - G.S.hp);
    if (rest > 0) { G.S.hp += rest; say('You catch your breath and recover ' + rest + ' HP.'); }
    e.dead = true;
    leave();
  }
}

export function useInstant(k) {
  const S = G.S, I = ITEMS[k];
  if (!I?.instant || S.bag[k] <= 0 || G.mode === 'rolling' || G.mode === 'dead') return;
  if (k === 'lotus' && S.hp >= S.maxHp) return;
  S.bag[k]--;
  I.use();
  G.hooks.ui();
}

export function fall() {
  G.mode = 'dead'; G.pending = null;
  const d = li();
  if (d > G.best) { G.best = d; try { localStorage.setItem('jadecircuit.best', d); } catch (e) {} }
  G.hooks.dead();
  G.hooks.ui();
}

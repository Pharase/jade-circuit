// The road: stages, bosses, and which encounter comes next.
import { G, stage } from './state.js';
import { W, BAL, ENCOUNTERS_PER_STAGE, MARKET_EVERY } from './config.js';
import { pickWeighted } from './util.js';
import { EVENTS } from './events.js';
import { BOSS } from './foes.js';

export const isBossEncounter = i => i % ENCOUNTERS_PER_STAGE === ENCOUNTERS_PER_STAGE - 1;

export function makeBoss(s) {
  const b = BAL.boss;
  return {
    type: 'fight', boss: true, kind: BOSS.kind, sprite: BOSS.sprite,
    name: 'Warden of the ' + BOSS.names[(s - 1) % BOSS.names.length] + ' Gate', line: BOSS.line,
    guard: BAL.guard(s) + b.guard, atk: Math.round(BAL.atk(s) * b.atk), hp: Math.round(BAL.hp(s) * b.hp),
  };
}

export function makeEncounter() {
  const S = G.S, s = stage(), i = S.enc;
  let e;
  if (isBossEncounter(i)) {
    S.sinceMarket++;
    e = makeBoss(s);
  } else {
    const type = S.sinceMarket >= MARKET_EVERY && EVENTS.market
      ? 'market'
      : pickWeighted(Object.entries(EVENTS).filter(([, v]) => i >= (v.minEnc || 0)).map(([k, v]) => [k, v.weight]));
    S.sinceMarket = type === 'market' ? 0 : S.sinceMarket + 1;
    const ev = EVENTS[type];
    e = { type, sprite: ev.sprite, frame: ev.frame, ...ev.create(s) };
  }
  e.x = W + 80;
  e.maxHp = e.hp;
  return e;
}

export const actionsFor = e => EVENTS[e.type].actions(e);

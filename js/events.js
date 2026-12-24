// Encounter types met on the road.
//   weight: how often it appears (relative)
//   minEnc: earliest encounter number it can appear at
//   create(s): the encounter's fields for stage s
//   sprite: its sprite name in sprites.js, or frame(t) to animate between sprites
//   actions(e): the choices. T is the roll target (0 means no roll).
// To add an event: add an entry to EVENTS.
import { G, say } from './state.js';
import { BAL } from './config.js';
import { pick } from './util.js';
import { ITEMS } from './items.js';
import { FOES } from './foes.js';
import { skillActions } from './skills.js';
import { hurt, heal, gain, loot, leave } from './status.js';

export const EVENTS = {
  fight: {
    weight: 43, minEnc: 0,
    create(s) {
      const f = pick(FOES), m = f.mult || {};
      return {
        kind: f.kind, name: f.name, line: f.line, sprite: f.sprite, bob: f.bob, extra: f.extra,
        guard: Math.round(BAL.guard(s) * (m.guard || 1)),
        atk: Math.round(BAL.atk(s) * (m.atk || 1)),
        hp: Math.round(BAL.hp(s) * (m.hp || 1)),
      };
    },
    actions: e => skillActions(e),
  },

  shrine: {
    weight: 21, minEnc: 0, sprite: 'shrine',
    create: s => ({ name: 'Moonlit Shrine', line: 'Incense smoke curls around a mossy shrine wired with old cables.', guard: BAL.guard(s), atk: BAL.atk(s), s }),
    actions(e) {
      const S = G.S, h = 8 + e.s * 3, sure = 12 + e.s * 2;
      return [
        { id: 'pray', label: 'Pray', T: e.guard, info: `Heal ${h}, or lose 5 jade`,
          win: () => { heal(h); leave(); },
          lose: () => { const l = Math.min(S.jade, 5); S.jade -= l; say('The spirits take ' + l + ' jade.'); leave(); },
          score: (v, w) => (w ? Math.min(h, S.maxHp - S.hp) : -3) },
        { id: 'offer', label: 'Offer 8 jade', T: 0, need: () => S.jade >= 8, info: `Sure heal of ${sure}`,
          win: () => { S.jade -= 8; heal(sure); leave(); },
          score: () => Math.min(sure, S.maxHp - S.hp) - 6 },
        { id: 'pass', label: 'Move on', T: 0, info: 'Keep running', win: () => leave(), score: () => 0 },
      ];
    },
  },

  chest: {
    weight: 21, minEnc: 0, sprite: 'chest',
    frame: t => (Math.sin(t * 8) > 0 ? 'chest' : 'chest_dim'),
    create: s => ({ name: 'Data-locked Chest', line: 'A bronze chest with a flickering code lock sits by the road.', guard: BAL.guard(s), atk: BAL.atk(s), s }),
    actions(e) {
      const j = 10 + e.s * 6, half = Math.ceil(j / 2);
      return [
        { id: 'crack', label: 'Crack the lock', T: e.guard + 2, info: `${j} jade, or a shock`,
          win: () => { gain(j); if (Math.random() < 0.4) loot(); leave(); },
          lose: () => { hurt(Math.ceil(e.atk * 0.6), 'The lock zaps you.'); leave(); },
          score: (v, w) => (w ? j : -e.atk * 0.6) },
        { id: 'pry', label: 'Pry it open', T: Math.ceil(e.guard * 0.7), info: `${half} jade, no risk`,
          win: () => { gain(half); leave(); },
          lose: () => { say('The lid holds fast.'); leave(); },
          score: (v, w) => (w ? half : 0) },
        { id: 'pass', label: 'Leave it', T: 0, info: 'Keep running', win: () => leave(), score: () => 0 },
      ];
    },
  },

  market: {
    weight: 15, minEnc: 2, sprite: 'market',
    create: () => ({ name: 'Night Market Stall', line: 'A lantern cart sells charms, pills and black-market chips.', stock: Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 3) }),
    actions(e) {
      const S = G.S;
      const buys = e.stock.map(k => ({
        id: 'buy_' + k, item: k, label: 'Buy ' + ITEMS[k].name, T: 0,
        need: () => S.jade >= ITEMS[k].cost,
        info: ITEMS[k].cost + ' jade · ' + ITEMS[k].desc,
        win: () => { S.jade -= ITEMS[k].cost; S.bag[k]++; say('Bought a ' + ITEMS[k].name + '.'); },
        score: () => -1,
      }));
      return [...buys, { id: 'pass', label: 'Leave the stall', T: 0, info: 'Keep running', win: () => leave(), score: () => 0 }];
    },
  },
};

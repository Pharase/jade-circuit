// Fight skills. Each skill becomes a button in a fight.
//   target(e): the number the roll must reach
//   win(v, e) / lose(v, e): what happens on a hit or a miss
//   score(v, won, e): how good the outcome is (Auto uses it)
//   when(e): optional, hide the skill for some foes
// To add a skill: add an entry to SKILLS.
import { G, say } from './state.js';
import { hitFoe, hurt, leave } from './status.js';

const dmg = v => 2 + Math.ceil(v / 2);

export const SKILLS = [
  {
    id: 'strike', label: 'Strike',
    target: e => e.guard,
    info: e => `Hit for ${dmg(e.guard)}+, or take ${e.atk}`,
    win: v => hitFoe(dmg(v)),
    lose: (v, e) => hurt(e.atk, 'The blow is turned aside.'),
    score: (v, won, e) => (won ? dmg(v) : -e.atk),
  },
  {
    id: 'burst', label: 'Qi Burst',
    target: e => Math.ceil(e.guard * 1.5) + 2,
    info: e => `Big hit, or take ${Math.round(e.atk * 1.5)}`,
    win: v => hitFoe(Math.round(dmg(v) * 2.2), true),
    lose: (v, e) => hurt(Math.round(e.atk * 1.5), 'Your qi backfires.'),
    score: (v, won, e) => (won ? dmg(v) * 2.2 : -e.atk * 1.5),
  },
  {
    id: 'parry', label: 'Parry',
    target: e => Math.max(2, Math.ceil(e.guard * 0.6)),
    info: e => `Small counter, or take ${Math.ceil(e.atk / 2)}`,
    win: v => hitFoe(1 + Math.ceil(v / 4)),
    lose: (v, e) => hurt(Math.ceil(e.atk / 2), 'You half-block the strike.'),
    score: (v, won, e) => (won ? 1 + v / 4 : -e.atk / 2),
  },
  {
    id: 'flee', label: 'Slip away',
    when: e => !e.boss,
    target: e => Math.ceil(e.guard * 0.8),
    info: () => 'Escape with no reward',
    win: () => { say('You vanish into the rain.'); leave(); },
    lose: (v, e) => hurt(e.atk, 'You stumble while escaping.'),
    score: (v, won, e) => (won ? (G.S.hp <= e.atk * 1.6 ? 30 : -4) : -e.atk),
  },
];

// Turn skills into the action shape the game uses
export function skillActions(e) {
  return SKILLS.filter(s => !s.when || s.when(e)).map(s => ({
    id: s.id, label: s.label, T: s.target(e), info: s.info(e),
    win: v => s.win(v, e),
    lose: s.lose && (v => s.lose(v, e)),
    score: (v, won) => s.score(v, won, e),
  }));
}

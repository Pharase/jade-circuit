// Foes met in fights.
//   sprite: a sprite name from sprites.js
//   mult: optional stat multipliers { guard, atk, hp }
//   bob(t): optional height offset in game pixels (hovering, hopping)
//   extra(cx, t, x, y): optional extra pixels drawn around the foe
// To add a foe: draw its sprite in sprites.js, then add an entry to FOES.
export const FOES = [
  { kind: 'bandit', sprite: 'bandit', name: 'River Bandit', line: 'A masked bandit steps out of the reeds, saber drawn.' },
  {
    kind: 'drone', sprite: 'drone', name: 'Iron Abbot Drone', line: 'A temple drone hums down, prayer beads spinning like blades.',
    mult: { guard: 1.1, hp: 0.85 },
    bob: t => 9 + Math.round(Math.sin(t * 3) * 2),
    extra(cx, t, x, y) { // prayer beads orbiting the body
      cx.fillStyle = '#f2c14e';
      for (let i = 0; i < 8; i++) { const q = t * 2 + i * 0.785; cx.fillRect(Math.round(x + Math.cos(q) * 11), Math.round(y - 7 + Math.sin(q) * 3), 2, 2); }
    },
  },
  {
    kind: 'jiangshi', sprite: 'jiangshi', name: 'Neon Jiangshi', line: 'A hopping corpse with a glowing talisman blocks the path.',
    mult: { hp: 1.2, atk: 0.9 },
    bob: t => Math.round(Math.abs(Math.sin(t * 4)) * 5),
  },
  {
    kind: 'crane', sprite: 'crane', name: 'Crane Assassin', line: 'A thin figure in a chrome visor lands without a sound.',
    mult: { guard: 1.15, atk: 1.1, hp: 0.8 },
  },
];

export const BOSS = {
  kind: 'boss', sprite: 'boss',
  names: ['Ninth', 'Iron', 'Neon', 'Silent', 'Final'],
  line: 'A towering warden bars the gate. There is no slipping past.',
};

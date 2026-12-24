// Global numbers for the whole game. Change balance here.
// The world is drawn on a small pixel canvas, then scaled up with crisp pixels.
export const W = 240, H = 135;      // world size in game pixels
export const ZOOM = 4;              // screen pixels per game pixel (canvas is 960 x 540)
export const GY = 108;              // ground line
export const HX = 64;               // hero x position
export const RUN_SPEED = 44;        // game pixels per second at 1x
export const PX_PER_LI = 11;        // distance unit
export const STOP_GAP = 38;         // how close an encounter stops to the hero (boss adds 18)

export const DICE = [6, 8, 10, 12, 20, 100];
export const DIE_COST = [0, 25, 55, 100, 180, 450];   // cost to reach each die

export const ENCOUNTERS_PER_STAGE = 5;  // the last one of each stage is a boss
export const MARKET_EVERY = 5;          // force a market after this many encounters without one

export const START = {
  hp: 30,
  jade: 15,
  bag: { pill: 2, eye: 1, tali: 1, mirror: 0, chip: 0, lotus: 1 },
};

// Scaling by stage number s (1, 2, 3 ...)
export const BAL = {
  guard: s => Math.round(2 + (s - 1) * 1.4 + Math.random() * 2),
  atk: s => Math.round(3 + (s - 1) * 1.3),
  hp: s => Math.round(6 + (s - 1) * 6),
  reward: s => 8 + s * 5,
  bossReward: s => 30 + s * 12,
  rest: s => 3 + s,                 // HP regained after a win
  dropChance: 0.25,
  bodyCost: lv => 25 + 15 * lv,
  bodyHp: 10,
  boss: { guard: 2, atk: 1.25, hp: 2 },
};

// Weighted table of items that enemies and chests can drop
export const LOOT = ['pill', 'pill', 'eye', 'tali', 'mirror', 'chip', 'lotus'];

export const FONT = '"Press Start 2P", monospace';

export const C = {
  jade: '#3fe0a8', red: '#ff4d6d', gold: '#f2c14e', blue: '#6fa8ff',
  ink: '#e8f1ff', mute: '#93a3c4', panel: '#0d1428',
};

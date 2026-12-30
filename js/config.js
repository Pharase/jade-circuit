// Game version: shown in the bottom left corner. Raise it with each release.
export const VERSION = '2.11.0';
// The online scoreboard: the web app address of your Google Sheet's script (see docs/scoreboard.md).
// Leave it empty to play without a scoreboard.
export const SCORE_URL = 'https://script.google.com/macros/s/AKfycbxAyouOu6gNry_RqBALBX1nchREYWZ1mI-2S7LCM9IJjcn_kd8HKy13hfUQ4TB262sS/exec';
// Global numbers for the whole game. Change balance here.

// The world is drawn on a small pixel canvas, then scaled up with crisp pixels.
export const W = 240, H = 135;      // world size in game pixels
export const RES = 2;               // sprites carry this many pixels per game pixel, for finer detail
export const ZOOM = 4;              // screen pixels per game pixel (canvas is 960 x 540)
export const GY = 108;              // ground line
export const HX = 64;               // hero x position
export const RUN_SPEED = 30;        // game pixels per second at 1x
export const STOP_GAP = 34;         // how close an event figure stops to the hero

// Time
export const SECONDS_PER_YEAR = 4;  // real seconds for one year of life at 1x
export const EVENT_GAP = [0.8, 1.6];// years between life events (random in range)

// Life
export const BASE_LIFESPAN = 120;   // a strong, healthy mortal can reach this
export const START_HEALTH = 100;
export const STAT_MAX = 100;

// Dice
export const DICE = [4, 6, 8, 10, 12, 20, 40, 60, 80, 100];   // you start with the d6; the d4 is only reached through a curse
export const DIE_COST = [0, 0, 30, 80, 160, 320, 450, 600, 750, 900];   // jade to reach each die
export const START_DIE = 1;
// Targets grow with the size of your die, but more slowly: a target T on a d6 becomes about T × (n/6)^TARGET_POWER
export const TARGET_POWER = 0.85;
export const STAT_BONUS_DIV = 10;   // roll bonus = stat / this

// Named difficulty targets used by events (dc: 'hard' etc.)
// v1.12: every target about a fifth higher than before (harder game)
export const DC = { easy: 4, medium: 6, hard: 9, heroic: 14, legendary: 21, mythic: 32, divine: 62 };
export const HARD = { wear: 1.3, upkeep: 1.25 };   // old age wears you down faster; living costs more

export const START = {
  jade: 5,
  bag: { pill: 1, eye: 0, tali: 1, mirror: 0, chip: 0, lotus: 1 },
};

// Items that can be found
export const LOOT = ['pill', 'pill', 'eye', 'tali', 'mirror', 'chip', 'lotus'];

export const NAMES = {
  family: ['Lin', 'Mo', 'Bai', 'Xu', 'Yan', 'Qin', 'Shen', 'Han', 'Su', 'Wei'],
  given: ['Feng', 'Yue', 'Xue', 'Long', 'Hua', 'Jin', 'Ying', 'Lei', 'Zhen', 'An'],
};

// Corruption: failing fills the heart with darkness
export const CORRUPTION = {
  perFail: 4,          // added by every failed roll
  streakFrom: 2,       // failing this many in a row adds more
  perStreak: 3,        // extra for each failure past the streak start
  shatterAt: 100,      // the heart shatters here
  fadePerYear: 0.6,      // the heart heals a little each year
};

export const FONT = '"Press Start 2P", Mitr, monospace';

export const C = {
  jade: '#3fe0a8', red: '#ff4d6d', gold: '#f2c14e', blue: '#6fa8ff', violet: '#c084ff',
  ink: '#e8f1ff', mute: '#93a3c4', panel: '#0d1428',
};

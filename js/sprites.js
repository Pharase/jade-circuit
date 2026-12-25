// Pixel-art sprites. Each sprite is a grid of letters; each letter is a colour from
// PALETTE (or the sprite's own pal). '.' is see-through. Rows can be any length.
// Sprites stand on their bottom-centre pixel. Faces: hero looks right, foes look left.
// To add a sprite: add an entry to SPRITES, then use its name in foes.js or events.js.

import { RES } from './config.js';
import { MONSTERS } from './monsters.js';
export const PALETTE = {
  k: '#0b0d17', // outline
  h: '#c9a46a', H: '#8f6f3e', // straw hat
  n: '#3fe0a8', g: '#3fe0a8', G: '#1f7a5c', // jade neon
  s: '#e9c9a8', S: '#b98d6c', // skin
  r: '#1d5a50', R: '#123a34', // jade robe
  d: '#ff4d6d', D: '#b8243e', // crimson
  c: '#7fffd4', C: '#2a9d84', // cyber arm
  p: '#2b3b5c', P: '#141c30', // trousers, boots
  w: '#c9d2e3', W: '#7d879c', // steel
  y: '#f2c14e', Y: '#fff2b0', // gold
  b: '#6fa8ff', // neon blue
  o: '#2a1d1d', // dark hair
  e: '#f4f4f4', // white hair and beards
};

const HERO_TOP = [
  '......kkkk......',
  '....kkhhhhkk....',
  '..kkhhhhhhhHkk..',
  'kkhhhhhhhhhhhHkk',
  'knnnnnnnnnnnnnnk',
  '....kkSssssk....',
  '...ddkSssksk....',
  '..dd.kkSsssk....',
  '.dd.kgrrrrgkw...',
  'dd..krrrgrrkcw..',
  'd...krrrgrrkcc..',
  '....kdddddddkck.',
  '....krrrgrrrk.k.',
  '....krrrgrrrrk..',
  '...krrrrgrrrrk..',
  '...kRrrrgrrrRk..',
  '...kRRRRRRRRRk..',
  '....kkkkkkkkk...',
];
const HERO_LEGS = [
  ['.....kpk.kpk....', '....kpk...kpk...', '....kpk...kpk...', '...kpk.....kpk..', '..kPPk.....kPPk.', '..kkkk.....kkkk.'],
  ['.....kpkkpk.....', '.....kpkkpk.....', '......kppk......', '......kppk......', '.....kPPPPk.....', '.....kkkkkk.....'],
  ['......kpkpk.....', '.....kpk.kpk....', '....kpk...kpk...', '....kpk....kpk..', '...kPPk....kPPk.', '...kkkk....kkkk.'],
];
const HERO_STRIKE_TOP = HERO_TOP.map((r, i) => i === 9 ? 'dd..krrrgrrkcccw' : i === 10 ? 'd...krrrgrrkk..w' : r);

// Swap colours in a set of rows: map of letter -> letter
const swap = (rows, map) => rows.map(r => [...r].map(c => map[c] || c).join(''));
const setAt = (row, i, ch) => row.slice(0, i) + ch + row.slice(i + 1);

// Old age: white beard and a cane
const ELDER_TOP = HERO_TOP.map((r, i) => (i === 7 ? '..dd.kkSeeek....' : i === 8 ? '.dd.kgreeegkw...' : r));
const withCane = rows => rows.map((r, i) => (i >= 11 ? setAt(r.padEnd(16, '.'), 14, i === 11 ? 'k' : 'H') : r));

const CHILD_TOP = ['...kkkk...', '..kooook..', '.kooooook.', '.kooSssk..', '.koSsksk..', '..kSsssk..', '...kssk...', '..krrrrk..', '.kkrrgrkk.', '..kdddddk.', '..krrrrk..'];
const CHILD_LEGS = [
  ['..kpk.kpk.', '.kpk...kpk', '.kkk...kkk'],
  ['...kpkpk..', '...kpkpk..', '...kkkkk..'],
  ['...kpkpk..', '..kpk.kpk.', '..kkk.kkk.'],
];
const TEEN_TOP = ['.....kkkkk......', '....kooooook....', '....kooSsssk....', ...HERO_TOP.slice(6)];

const runFrames = (name, top, legs, extra = {}) => Object.fromEntries(legs.map((l, i) => [name + '_run' + i, { rows: [...top, ...l], ...extra }]));

export const SPRITES = {
  // the hero at each stage of life (run0..run2 are walking frames)
  baby_run0: { rows: ['..kkkk..', '.kooook.', '.kSssok.', '.kskssk.', '.kssssk.', 'kddddddk', 'kddDdddk', '.kddddk.', '..kkkk..'] },
  ...runFrames('child', CHILD_TOP, CHILD_LEGS),
  ...runFrames('teen', TEEN_TOP, HERO_LEGS),
  ...runFrames('adult', HERO_TOP, HERO_LEGS),
  ...Object.fromEntries(Object.entries(runFrames('elder', ELDER_TOP, HERO_LEGS, { pal: { r: '#59607a', R: '#3b4054', h: '#b7b2a5', H: '#8a857a', d: '#8a7a9a', D: '#5a4a6a' } })).map(([k, v]) => [k, { ...v, rows: withCane(v.rows) }])),
  adult_strike: { rows: [...HERO_STRIKE_TOP, ...HERO_LEGS[0]] },
  // forms
  ...runFrames('demon', HERO_TOP, HERO_LEGS, { pal: { r: '#2a0a12', R: '#14040a', g: '#ff4d6d', n: '#ff4d6d', h: '#3a1a22', H: '#240c14', d: '#8a0f2a', D: '#5a0a1a', c: '#ff8a8a', C: '#a02a3a' } }),
  ...runFrames('chrome', swap(HERO_TOP, { s: 'w', S: 'W', r: 'p', R: 'P' }), HERO_LEGS),
  ...runFrames('immortal', HERO_TOP, HERO_LEGS, { pal: { r: '#e8d9a8', R: '#b89f62', g: '#fff2b0', d: '#f2c14e', D: '#b8892e', n: '#fff2b0' } }),
  ...runFrames('digital', HERO_TOP, HERO_LEGS, { pal: { h: '#2a6a8a', H: '#1a4a6a', s: '#7ff0ff', S: '#3ab0d0', r: '#1a4a7a', R: '#0e2e52', d: '#7ff0ff', D: '#3ab0d0', p: '#1a3a6a', P: '#0e2240', n: '#ffffff' } }),
  lich_run0: {
    pal: { X: '#3a2550', x: '#24173a', z: '#e6e0cc', v: '#c084ff' },
    rows: [
      '......kkkk......', '.....kXXXXk.....', '....kXXXXXXk....', '...kXXkkkkXXk...', '...kXkvkkvkXk...', '...kXkzzzzkXk...',
      '....kXkzzkXk....', '...kkXXXXXXkk...', '..kXXXXyXXXXXk..', '.kXXxXXyXXXxXXk.', 'kzkkxXXyXXXxkkzk', 'zk..kXXyXXXk..kz',
      '....kXXXXXXk..v.', '....kXXXXXXXk.k.', '...kXXXXXXXXk.k.', '...kXXXXXXXXXkk.', '..kXXXXXXXXXXk..', '..kxXXXXXXXXxk..',
      '..kxxXXXXXXxxk..', '..kkxxxxxxxxkk..', '...kkkkkkkkkk...',
    ],
  },

  // people and things met on the road
  master: {
    pal: { o: '#d9822b', O: '#a85e1a', e: '#f4f4f4' },
    rows: ['......kkkk......', '.....kssssk.....', '....ksssssk.....', '....kskssssk....', '....ksssssk.....', '....keeeeek.....', '.....keeek......',
      '...kkoooookk....', '..koooooooook...', '.kooOooooooook..', '.ksoOoooooook...', '..koOoooooook...', '..kyyyyyyyyk....', '..koOooooook....',
      '..koOooooook....', '..koOoooooook...', '..kOOOOOOOOOk...', '...kpk...kpk....', '...kpk...kpk....', '..kPPk..kPPk....', '..kkkk..kkkk....'],
  },
  mage: {
    pal: { X: '#5a3a9a', x: '#3a2468', e: '#d0d0d0', v: '#c084ff' },
    rows: ['........k.......', '.......kXk......', '......kXXXk.....', '.....kXXyXXk....', '....kXXXXXXXk...', '..kkkkkkkkkkkkk.', '....kssssk......',
      '....kskssk......', '....kssssk......', '....keeeek......', '...kkXXXXkk.....', '..kXXXXXXXXk....', '.vkXXxXXXXXk....', '.kkXXxXXXXXk....',
      '.k.kXxXXXXk.....', '.k.kXxXXXXk.....', '.k.kXxXXXXXk....', '.k.kXXXXXXXk....', '.k.kxxxxxxxk....', '.k..kpk.kpk.....', '.k..kPk.kPk.....', '.k..kkk.kkk.....'],
  },
  scientist: {
    pal: { o: '#e6e6e6', l: '#e8eef5', L: '#a9b6c6' },
    rows: ['......kkkk......', '.....koooook....', '....kokooooko...', '....kbbbbbbk....', '....kssssssk....', '....kssksssk....', '.....kssssk.....',
      '...kkllllllkk...', '..klllldlllllk..', '.kslllldllllllk.', '..klllllllllck..', '..klllllllllck..', '..kllllllllllk..', '..kllllllllllk..',
      '..kLLLLLLLLLLk..', '...kpk....kpk...', '...kpk....kpk...', '..kPPk...kPPk...', '..kkkk...kkkk...'],
  },
  villager: {
    pal: { o: '#3a2a1e', u: '#4a7a5a', U: '#2e5a3e' },
    rows: ['......kkkk......', '.....kooook.....', '....koooooook...', '....kosssssk....', '....ksskssk.....', '.....kssssk.....', '....kkuuuukk....',
      '...kuuuuuuuuk...', '..kuuuuuuuuuuk..', '..ksuuuuuuuusk..', '...kuuuuuuuuk...', '...kyyyyyyyyk...', '...kuuuuuuuuk...', '...kuuuuuuuuk...',
      '...kUUUUUUUUk...', '....kpk..kpk....', '....kpk..kpk....', '...kPPk.kPPk....', '...kkkk.kkkk....'],
  },
  orb: {
    pal: { v: '#7ff0d0', V: '#3fb898', Y: '#ffffff' },
    rows: ['...kkk...', '..kvvvk..', '.kvYvvvk.', 'kvYvvvvVk', 'kvvvvvvVk', 'kvvvvvVVk', '.kvvvVVk.', '..kVVVk..', '...kkk...'],
  },

  bandit: {
    pal: { b: '#2a1d1d', o: '#6b4634', O: '#45291e', e: '#3a2a2a' },
    rows: [
      '......kkkk......', '.....kbbbbk.....', '....kbbbbbbk....', '....kssssbbk....', '....kDDDDDDk....',
      '....kskssssk....', '.....kssssk.....', '...kkkooookkk...', '..kooooooooook..', '.kwkoooOooooook.',
      'kw.koooOooooOok.', 'w..ksooOooooOok.', '...keeeeeeeeeek.', '....koooooooook.', '....koooOoooook.',
      '....koooOoooOk..', '....kOOOOOOOOk..', '.....kpk..kpk...', '.....kpk..kpk...', '....kPPk.kPPk...', '....kkkk.kkkk...',
    ],
  },
  drone: {
    pal: { m: '#4a5470', M: '#7b88a8' },
    rows: [
      '......kkkk......', '....kkMMMMkk....', '...kMMMMMMmmk...', '..kMMMMMMMMmmk..', '..kMdddMMMMmmk..',
      '.kMMdYdMMMMMmmk.', '.kMMdddMMMMMmmk.', '.kmMMMMMMMMMmmk.', '..kmmmMMMMmmmk..', '..kkmmmmmmmmkk..',
      '...kbkkkkkkbk...', '...kb......bk...', '....b......b....',
    ],
  },
  jiangshi: {
    pal: { q: '#1b2440', v: '#b9d4c8', V: '#8aa79b', u: '#33477a', U: '#22305a' },
    rows: [
      '.....kkkkkk.....', '....kqqqqqqk....', '...kqqqqqqqqk...', '...kkkkyykkkk...', '.....kvyyvk.....',
      '.....kvyyvk.....', '.....kvkyVk.....', '......kvVk......', 'kkkkkkuuuuuk....', 'vVuuuuuuuuuuk...',
      'kkkkkuuUuuuuk...', '.....kuuUuuuk...', '.....kgggggk....', '.....kuuUuuk....', '.....kuuUuuk....',
      '.....kuuUuuk....', '.....kuuuuuk....', '.....kUUUUUk....', '.....kpk.kpk....', '.....kPk.kPk....', '.....kkk.kkk....',
    ],
  },
  crane: {
    pal: { i: '#eef3f8', l: '#d5ebe7', L: '#97b8b3' },
    rows: [
      '......kkkk......', '.....kiiiik.....', '.....kbbbik.....', '.....kiiiik.....', '......kiik......',
      '....kkllllkk....', '...kllllllllk...', 'wwwkllLlllllk...', '...kslLlllllk...', '....klLllllk....',
      '....klLllllk....', '....kgggggk.....', '....klLlllk.....', '....klLlllk.....', '....klLllllk....',
      '...kllLlllllk...', '...kLLLLLLLLk...', '.....kpk.kpk....', '.....kpk.kpk....', '.....kpk.kpk....',
      '....kPPk.kPPk...', '....kkkk.kkkk...',
    ],
  },
  boss: {
    pal: { z: '#1a1222', x: '#55306a', X: '#7a4596', o: '#2e1c3a', O: '#1c1124', a: '#8a94a8' },
    rows: [
      '....d..........d........', '.....d........d.........', '......d..kkk.d..........', '.......dkzzzkd..........',
      'y......kzzzzzk..........', 'yy.....kzddddk..........', 'yyy....kzzzzzk..........', 'yk.....kkzzzkk..........',
      '.k...kkxxxxxxxkk........', '.k..kxxXXXXXXXxxk.......', '.k.kxxXXXXXXXXXxxk......', '.kkaaxXXXdXXXXXxxk......',
      '.k.kxxXXXdXXXXXxxk......', '.k.kxxXXXXXXXXXxxk......', '.k..kxxXXXXXXXxxk.......', '.k..kooooooooook........',
      '.k..kyyyyyyyyyyk........', '.k..koooooooooook.......', '.k..koooOoooooooook.....', '.k.kooooOooooooooook....',
      '.k.kooooOoooooooooook...', '.k.koooooOooooooooook...', '.k.kooooooOoooooooook...', '.k.kOOOOOOOOOOOOOOOOk...',
      '.k..kkkkkkkkkkkkkkkk....', '.k....kpk......kpk......', '.k....kpk......kpk......', '.k...kPPk.....kPPk......', '.k...kkkk.....kkkk......',
    ],
  },
  shrine: {
    pal: { t: '#4a5878', T: '#33405c', a: '#4a5670', A: '#323c52' },
    rows: [
      '....kkkkkkkkkkkk....', '..kkttttttttttttkk..', 'kkttttttttttttttttkk', 'kTTTTTTTTTTTTTTTTTTk',
      '...kaaaaaaaaaaaak...', '...kaakkkkkkkaaak...', '...kaakyyyyykaaak...', '...kaakyYYYykaaak...',
      '...kaakyyyyykaaak...', '...kaakkkkkkkaaak...', '...kaaaaaaaaaaaak...', '..kAAAAAAAAAAAAAAk..', '..kkkkkkkkkkkkkkkk..',
    ],
  },
  chest: {
    pal: { B: '#a07a3a', b: '#7a5a2a' },
    rows: ['..kkkkkkkkkk..', '.kBBBBBBBBBBk.', 'kBbbbbbbbbbbBk', 'kkkkkkkkkkkkkk', 'kbbbbkggkbbbbk', 'kbbbbkggkbbbbk', 'kbbbbbkkbbbbbk', 'kbbbbbbbbbbbbk', 'kBBBBBBBBBBBBk', 'kkkkkkkkkkkkkk'],
  },
  chest_dim: {
    pal: { B: '#a07a3a', b: '#7a5a2a', g: '#1f7a5c' },
    rows: ['..kkkkkkkkkk..', '.kBBBBBBBBBBk.', 'kBbbbbbbbbbbBk', 'kkkkkkkkkkkkkk', 'kbbbbkggkbbbbk', 'kbbbbkggkbbbbk', 'kbbbbbkkbbbbbk', 'kbbbbbbbbbbbbk', 'kBBBBBBBBBBBBk', 'kkkkkkkkkkkkkk'],
  },
  market: {
    pal: { j: '#3fe0a8', e: '#4a2a3c', E: '#2e1a26' },
    rows: [
      '..d.......j.......b.....', '.ddd.....jjj.....bbb....', '..d.......j.......b.....', 'kkkkkkkkkkkkkkkkkkkkkkkk',
      'kdddDDDdddDDDdddDDDdddDk', '.kdDDDdddDDDdddDDDdddDk.', '..k..................k..', '..k..................k..',
      '..kkkkkkkkkkkkkkkkkkkkk.', '..kyy.jj..bb..yy.jj..ek.', '..keeeeeeeeeeeeeeeeeeek.', '..keeEEEEEEEEEEEEEEeeek.',
      '..keeeeeeeeeeeeeeeeeeek.', '..kkkkkkkkkkkkkkkkkkkkk.', '....kkk..........kkk....', '...kwwwk........kwwwk...', '....kkk..........kkk....',
    ],
  },
};

// NPCs made from the shapes above with new colours
const look = (base, pal, edit) => ({ pal: { ...(SPRITES[base].pal || {}), ...pal }, rows: edit ? edit(SPRITES[base].rows) : SPRITES[base].rows });
for (const [id, m] of Object.entries(MONSTERS)) SPRITES[id] = { pal: m.pal, rows: m.rows, flat: true };
Object.assign(SPRITES, {
  guard: look('bandit', { b: '#7d879c', o: '#2b3b5c', O: '#141c30', e: '#c9d2e3', D: '#3fe0a8' }),
  merchant: look('villager', { o: '#1a1010', u: '#b8243e', U: '#7a1428' }),
  healer: look('mage', { X: '#e8eef5', x: '#a9b6c6', v: '#3fe0a8', e: '#f4f4f4' }),
  monk: look('master', { o: '#c86a1a', O: '#8a4210', e: '#e9c9a8' }),
  spirit: look('mage', { X: '#9fe8ff', x: '#5ab8d8', v: '#ffffff', e: '#dcfff2', s: '#dcf4ff', S: '#a8d0e0' }),
  elf: look('mage', { X: '#2f6b3a', x: '#1e4a28', v: '#9fe8a0', e: '#3a8a4a', s: '#f2d8b8', S: '#c8a888' }),
  vampire: look('mage', { X: '#1a0a14', x: '#4a0820', v: '#ff4d6d', e: '#e8e8f0', s: '#ece2e0', S: '#b8a8a8' }),
  werewolf: look('bandit', { b: '#6a6a7a', o: '#4a4a5a', O: '#2a2a38', s: '#9a9aaa', S: '#6a6a7a', e: '#3a3a4a', D: '#f2c14e' }),
  yaoguai: look('bandit', { b: '#7a2a1a', o: '#5a3a1a', O: '#3a240e', s: '#c0703a', S: '#8a4a22', e: '#2a1a0a', D: '#ff4d6d' }),
  darklord: look('boss', { z: '#050002', x: '#4a0810', X: '#8a141c', o: '#1a0204', O: '#0a0002', a: '#ff4d6d', y: '#ff4d6d' }),
  cultist: look('mage', { X: '#2a0610', x: '#14030a', v: '#ff2a4a', e: '#e8e8f0', s: '#d8c8c0', S: '#a89890' }),
  // field bosses, one look for each land
  boss_plains: look('boss', { z: '#3a2a14', x: '#7a5a2a', X: '#a8803e', o: '#4a3618', O: '#2a1e0c', a: '#f2c14e', y: '#c9a46a' }),
  boss_forest: look('boss', { z: '#0e2a14', x: '#2a6a32', X: '#3f8a4a', o: '#1a3a1e', O: '#0e200f', a: '#c8e870', y: '#7a5a2a' }),
  boss_sects: look('boss', { z: '#202838', x: '#5a6a8a', X: '#8a9ab8', o: '#2a3448', O: '#161c28', a: '#6fa8ff', y: '#e8eef5' }),
  boss_peaks: look('boss', { z: '#2a3a4a', x: '#a8c8e8', X: '#e0f0ff', o: '#5a7a9a', O: '#34485c', a: '#ffffff', y: '#9fe8ff' }),
  boss_neon: look('boss', { z: '#14081c', x: '#5a1a6a', X: '#a02ab8', o: '#2a1036', O: '#160820', a: '#ff4dd8', y: '#6fdcff' }),
  boss_coast: look('boss', { z: '#08202a', x: '#1a5a7a', X: '#2a8ab0', o: '#0e3a4e', O: '#08222e', a: '#7fffd4', y: '#ff9a8a' }),
  boss_west: look('boss', { z: '#3a2410', x: '#a8743a', X: '#d8a868', o: '#6a4418', O: '#3a240c', a: '#ff8a3a', y: '#f2c14e' }),
  boss_haunt: look('boss', { z: '#1a1a2a', x: '#5a5a8a', X: '#9a9ac8', o: '#2e2e48', O: '#1a1a2a', a: '#c9f0ff', y: '#9a8aff' }),
  boss_dark: look('boss', { z: '#0a0006', x: '#3a0a1a', X: '#6a1430', o: '#1a0408', O: '#0a0004', a: '#ff2a4a', y: '#8a0f2a' }),
  boss_heaven: look('boss', { z: '#3a3014', x: '#d8c070', X: '#fff2b0', o: '#a88a3a', O: '#6a5420', a: '#ffffff', y: '#f2c14e' }),
});

// Compile each sprite once into a small canvas, plus a white version for hit flashes.
const cache = new Map();
// ---- headwear: the grown-up hero's first five rows (the straw hat) swapped for another hat or hair ----
// Colours come from the outfit (h/H hat, n band, o hair, g pin, y gold, b lens). See outfit.js for who wears what.
export const HEADS = {
  topknot: ['................', '.......kk.......', '......kook......', '.....kogook.....', '....koooooook...'],
  wizard: ['.......kk.......', '......khhk......', '.....khhhHk.....', '....khhhhhHk....', 'kkkknnnnnnnnnkkk'],
  official: ['................', '.....kkkkkk.....', '....khhhhhhk....', 'kkkkhhhhhhhhkkkk', 'khhhnnnnnnnnhhhk'],
  helmet: ['.......kdk......', '......kddk......', '....kkhhhhkk....', '...khhhhhhhHk...', '...knnnnnnnnk...'],
  hood: ['......kkkk......', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '..khhHkkkkkkhk..'],
  goggles: ['................', '......kkkk......', '....kkoooook....', '....kbbkbbok....', '....koooooook...'],
  cap: ['................', '......kkkk......', '.....khhhhk.....', '....khhhhhhk....', '...knnnnnnnnk...'],
  crown: ['................', '.....y.y.y......', '....kyyyyyk.....', '....kyhyhyk.....', '....knnnnnk.....'],
};
const isGrownHero = rows => rows[4] === 'knnnnnnnnnnnnnnk';
// The sprite name for a hero sprite wearing another head; made the first time it is asked for
export function withHead(name, head) {
  if (!head || !HEADS[head] || !SPRITES[name] || !isGrownHero(SPRITES[name].rows)) return name;
  const key = name + '@' + head;
  if (!SPRITES[key]) SPRITES[key] = { ...SPRITES[name], rows: [...HEADS[head], ...SPRITES[name].rows.slice(5)] };
  return key;
}
// Shade a colour: amt > 0 toward white, amt < 0 toward black
const GLOW = new Set(['e', 'E', 'Y', 'g', 'n', 'c', 'b', 'v', 'd']);
function tint(hex, amt) {
  if (hex[0] !== '#' || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16), f = v => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
// Scale2x: doubles a letter grid and rounds off its stair-step diagonals, so every sprite has
// twice the pixels in each direction and smoother curves, drawn at the same size in the world
function scale2x(rows) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), at = (i, j) => (rows[j] && rows[j][i]) || '.';
  const out = Array.from({ length: h * 2 }, () => Array(w * 2).fill('.'));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const P = at(i, j), A = at(i, j - 1), B = at(i + 1, j), C = at(i - 1, j), D = at(i, j + 1);
    // only the edge of the silhouette is rounded, so eyes, belts and fingers keep their shape
    const ok = v => P === '.' ? v === 'k' : v === '.' && P === 'k';
    out[2 * j][2 * i] = C === A && C !== D && A !== B && ok(A) ? A : P;
    out[2 * j][2 * i + 1] = A === B && A !== C && B !== D && ok(B) ? B : P;
    out[2 * j + 1][2 * i] = D === C && D !== B && C !== A && ok(C) ? C : P;
    out[2 * j + 1][2 * i + 1] = B === D && B !== A && D !== C && ok(D) ? D : P;
  }
  return out.map(r => r.join(''));
}
function build(name, white, over) {
  const sp = SPRITES[name], gw = Math.max(...sp.rows.map(r => r.length)), gh = sp.rows.length;
  const rows = RES === 2 ? scale2x(sp.rows) : sp.rows, w = gw * RES, h = gh * RES;
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.gw = gw; c.gh = gh;
  const x = c.getContext('2d'), pal = { ...PALETTE, ...(sp.pal || {}), ...(over || {}) };
  const at = (i, j) => (rows[j] && rows[j][i]) || '.', empty = ch => ch === '.' || ch === ' ';
  // the outer outline counts as open air for shading; inner dark lines (eyes, seams) do not
  const rim = (i, j) => at(i, j) === 'k' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => empty(at(i + a, j + b)));
  const openAt = (i, j) => empty(at(i, j)) || rim(i, j);
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.' || ch === ' ') return;
    let col = white ? (ch === 'k' ? '#ffffff' : '#ffe9f0') : (pal[ch] || '#ff00ff');
    // light from the upper left: a lit top edge, a shaded lower and right edge
    if (!white && !sp.flat && ch !== 'k' && !GLOW.has(ch)) {
      if (openAt(i, j - 1)) col = tint(col, 0.18);
      else if (openAt(i, j + 1) || openAt(i + 1, j)) col = tint(col, -0.24);
      else if (openAt(i - 1, j)) col = tint(col, 0.1);
      else if (openAt(i, j + 2) || openAt(i + 2, j)) col = tint(col, -0.1);
      else if (openAt(i, j - 2)) col = tint(col, 0.07);
    }
    x.fillStyle = col;
    x.fillRect(i, j, 1, 1);
  }));
  return c;
}
export function spriteCanvas(name, white = false, over = null, overKey = '') {
  const key = name + (white ? '!' : '') + overKey;
  if (!cache.has(key)) cache.set(key, build(name, white, over));
  return cache.get(key);
}

// Draw a sprite standing at (x, y). flip mirrors it left-right.
// pal: colours that replace letters for this drawing (the hero's clothes and skin); palKey names it for the cache
export function drawSprite(cx, name, x, y, { flip = false, white = false, alpha = 1, pal = null, palKey = '' } = {}) {
  const c = spriteCanvas(name, white, pal, palKey);
  const left = Math.round(x - c.gw / 2), top = Math.round(y - c.gh);
  cx.save(); cx.globalAlpha = alpha;
  if (flip) { cx.translate(left + c.gw, top); cx.scale(-1, 1); cx.drawImage(c, 0, 0, c.gw, c.gh); }
  else cx.drawImage(c, left, top, c.gw, c.gh);
  cx.restore();
}
export const hasSprite = name => !!SPRITES[name];
export const spriteSize = name => { const c = spriteCanvas(name); return [c.gw, c.gh]; };

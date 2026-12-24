// Pixel-art sprites. Each sprite is a grid of letters; each letter is a colour from
// PALETTE (or the sprite's own pal). '.' is see-through. Rows can be any length.
// Sprites stand on their bottom-centre pixel. Faces: hero looks right, foes look left.
// To add a sprite: add an entry to SPRITES, then use its name in foes.js or events.js.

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

export const SPRITES = {
  hero_run0: { rows: [...HERO_TOP, ...HERO_LEGS[0]] },
  hero_run1: { rows: [...HERO_TOP, ...HERO_LEGS[1]] },
  hero_run2: { rows: [...HERO_TOP, ...HERO_LEGS[2]] },
  hero_stand: { rows: [...HERO_TOP, ...HERO_LEGS[1]] },
  hero_strike: { rows: [...HERO_STRIKE_TOP, ...HERO_LEGS[0]] },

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

// Compile each sprite once into a small canvas, plus a white version for hit flashes.
const cache = new Map();
function build(name, white) {
  const sp = SPRITES[name], rows = sp.rows, w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), pal = { ...PALETTE, ...(sp.pal || {}) };
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.' || ch === ' ') return;
    x.fillStyle = white ? (ch === 'k' ? '#ffffff' : '#ffe9f0') : (pal[ch] || '#ff00ff');
    x.fillRect(i, j, 1, 1);
  }));
  return c;
}
export function spriteCanvas(name, white = false) {
  const key = name + (white ? '!' : '');
  if (!cache.has(key)) cache.set(key, build(name, white));
  return cache.get(key);
}

// Draw a sprite standing at (x, y). flip mirrors it left-right.
export function drawSprite(cx, name, x, y, { flip = false, white = false, alpha = 1 } = {}) {
  const c = spriteCanvas(name, white);
  const left = Math.round(x - c.width / 2), top = Math.round(y - c.height);
  cx.save(); cx.globalAlpha = alpha;
  if (flip) { cx.translate(left + c.width, top); cx.scale(-1, 1); cx.drawImage(c, 0, 0); }
  else cx.drawImage(c, left, top);
  cx.restore();
}
export const spriteSize = name => { const c = spriteCanvas(name); return [c.width, c.height]; };

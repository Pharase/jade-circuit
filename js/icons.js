// Item pictures and rarity.
// Each item has a small pixel picture (a 12×12 shape drawn in the item's colour) and a rarity
// that colours its box and name. Rarity comes from the item's tier:
//   1 normal (white) · 2 rare (blue) · 3 epic (yellow) · 4 legend (red) · 5 myth (black) · 6 impossible (rainbow)
// To give a new item a picture: add its id to ART with a shape and a colour.
// Shape letters: k outline, a main colour, b darker, c lighter, w white shine, y gold, g jade, r red.
import { b } from './i18n.js';

export const RARITY = [
  null,
  { id: 'normal', name: b('Normal', 'ธรรมดา'), color: '#e8eef5' },
  { id: 'rare', name: b('Rare', 'หายาก'), color: '#4d8bff' },
  { id: 'epic', name: b('Epic', 'มหากาพย์'), color: '#f2c14e' },
  { id: 'legend', name: b('Legend', 'ตำนาน'), color: '#ff4d4d' },
  { id: 'myth', name: b('Myth', 'เทพนิยาย'), color: '#000000' },
  { id: 'impossible', name: b('Impossible', 'เป็นไปไม่ได้'), color: 'rainbow' },
];
export const rarityOf = tier => RARITY[Math.max(1, Math.min(6, tier || 1))];

const SHAPES = {
  hat: ['............', '............', '.....kk.....', '....kcak....', '...kcaaak...', '..kcaaaaak..', '.kcaaaaaaak.', 'kaaaaaaaaaak', 'kbbbbbbbbbbk', '.kkkkkkkkkk.', '............', '............'],
  helm: ['............', '....kkkk....', '...kcccak...', '..kcaaaaak..', '..kaaaaaak..', '.kaaaaaaaak.', '.kabbbbbbak.', '.kak....kak.', '.kak....kak.', '.kbk....kbk.', '..k......k..', '............'],
  crown: ['............', '............', '.k...k...k..', '.kyk.kyk.kyk', '.kyykyyykyyk', '.kyyyyyyyyyk', '.kyrryyggyyk', '.kyyyyyyyyyk', '.kbbbbbbbbbk', '..kkkkkkkkk.', '............', '............'],
  pin: ['............', '.........kk.', '........kgk.', '.......kgk..', '......kak...', '.....kak....', '....kak.....', '...kak......', '..kak.......', '..kk........', '............', '............'],
  visor: ['............', '............', '............', '.kkkkkkkkkk.', 'kaaaaaaaaaak', 'kawwakkawwak', 'kawwakkawwak', 'kbbbbkkbbbbk', '.kkkk..kkkk.', '............', '............', '............'],
  mask: ['............', '..kk....kk..', '.kak....kak.', '.kaakkkkaak.', '.kaaaaaaaak.', '.karkaakrak.', '.kaaaaaaaak.', '.kabkkkkbak.', '..kawwwwak..', '...kaaaak...', '....kkkk....', '............'],
  robe: ['............', '...kk..kk...', '..kakkkkak..', '.kaacggcaak.', 'kaaaagaaaaak', 'kakaagaaakak', 'kk.kagaaak.k', '...kagaaak..', '...kaaaaak..', '...kbbbbbk..', '...kkkkkkk..', '............'],
  armor: ['............', '..kkk..kkk..', '.kcakkkkack.', 'kaaawccwaaak', 'kakcaaaacakk', 'kakabbbbakak', 'kk.kcaack.kk', '...kabbak...', '...kcaack...', '...kabbak...', '...kkkkkk...', '............'],
  boots: ['............', '............', '..kkk..kkk..', '..kak..kak..', '..kak..kak..', '..kak..kak..', '..kak..kak..', '.kaak.kaak..', 'kaaak.kaaak.', 'kbbbk.kbbbk.', 'kkkkk.kkkkk.', '............'],
  greaves: ['............', '..kkk..kkk..', '..kck..kck..', '..kak..kak..', '..kwk..kwk..', '..kak..kak..', '..kak..kak..', '..kwk..kwk..', '..kak..kak..', '..kbk..kbk..', '..kkk..kkk..', '............'],
  shield: ['............', '..kkkkkkkk..', '.kcaaaaaabk.', '.kaaaykaaak.', '.kaaykkyaak.', '.kaaaykaaak.', '.kaaaaaaaak.', '..kaaaaaak..', '..kbaaaabk..', '...kbaabk...', '....kkkk....', '............'],
  fan: ['............', '............', '.kkkkkkkkkk.', 'kacacacacack', '.kacacacack.', '..kacacack..', '...kacack...', '....kack....', '.....kk.....', '.....kk.....', '............', '............'],
  mirror: ['............', '....kkkk....', '...kyyyyk...', '..kyccccyk..', '..kycwacyk..', '..kycaacyk..', '..kyccccyk..', '...kyyyyk...', '....kyyk....', '....kbbk....', '....kkkk....', '............'],
  pendant: ['............', '...k....k...', '....k..k....', '.....kk.....', '....kgck....', '...kgggck...', '...kgggak...', '....kgak....', '.....kk.....', '............', '............', '............'],
  coin: ['............', '............', '...kkkkkk...', '..kyyyyyyk..', '.kyyykkyyyk.', '.kyykaakyyk.', '.kyykaakyyk.', '.kyyykkyyyk.', '..kyyyyyyk..', '...kkkkkk...', '............', '............'],
  lantern: ['....kkkk....', '.....kk.....', '...kkkkkk...', '..kaaaaaak..', '..kacwwcak..', '..kacyycak..', '..kacyycak..', '..kaaaaaak..', '...kkkkkk...', '.....kk.....', '.....rr.....', '............'],
  tail: ['............', '.........kk.', '........kak.', '.......kaak.', '......kaaak.', '.....kaaak..', '....kaaak...', '...kaaak....', '..kwwak.....', '..kwwk......', '...kk.......', '............'],
  seal: ['............', '...kkkkkk...', '..kyyyyyyk..', '..kykkkkyk..', '..kykaakyk..', '..kykaakyk..', '..kykkkkyk..', '..kyyyyyyk..', '...kkkkkk...', '....kbbk....', '....kkkk....', '............'],
  locket: ['............', '....k..k....', '.....kk.....', '....kyyk....', '...kyrryk...', '..kyrrrryk..', '..kyrrrryk..', '...kyrryk...', '....kyyk....', '.....kk.....', '............', '............'],
  ward: ['....kkkk....', '....kaak....', '...kccccck..', '...kcrrrck..', '...kcrkrck..', '...kcrrrck..', '...kcrkrck..', '...kcrrrck..', '...kccccck..', '...kkkkkkk..', '............', '............'],
  bottle: ['............', '.....kk.....', '....kbbk....', '....kcck....', '...kwaaak...', '..kwaaaaak..', '..kaaaaaak..', '..kaaaaaak..', '..kbaaaabk..', '...kbbbbk...', '....kkkk....', '............'],
  pill: ['............', '............', '............', '....kkkk....', '...kwcaak...', '..kwcaaaak..', '..kcaaaaak..', '..kaaaaabk..', '...kaabbk...', '....kkkk....', '............', '............'],
  cup: ['............', '....k..k....', '.....k..k...', '............', '.kkkkkkkkk..', '.kccccccckk.', '.kaaaaaaak.k', '.kaaaaaaakk.', '..kaaaaak...', '...kbbbk....', '..kkkkkkk...', '............'],
  jar: ['............', '....kkkk....', '....kyyk....', '...kkkkkk...', '..kcaaaaak..', '.kcaaaaaaak.', '.kaawwwwaak.', '.kaawkkwaak.', '.kaaaaaaaak.', '..kbbbbbbk..', '...kkkkkk...', '............'],
  peach: ['............', '......kgk...', '.....kggk...', '....kkkk....', '...kcaaakk..', '..kcwaaaaak.', '..kcaaaaaak.', '..kaaaaaaak.', '..kaaaaaabk.', '...kaaaabk..', '....kkkkk...', '............'],
  scroll: ['............', '.kk......kk.', 'kbbkkkkkkbbk', 'kbbwwwwwwbbk', '.kkwkkkkwkk.', '..kwwwwwwk..', '..kwkkkkwk..', '..kwwwwwwk..', '.kkwkkwwwkk.', 'kbbwwwwwwbbk', 'kbbkkkkkkbbk', '.kk......kk.'],
  book: ['............', '.kkkkkkkkk..', '.kaaaaaaaak.', '.kayyyyyaak.', '.kaaaaaaaak.', '.kayyyaaaak.', '.kaaaaaaaak.', '.kaaaaaaaak.', '.kbbbbbbbbk.', '.kwwwwwwwwk.', '.kkkkkkkkkk.', '............'],
  shot: ['............', '..........kk', '.........kwk', '........kwk.', '..kkkkkkkk..', '.kcaaaaaak..', 'kwcaaaaaak..', '.kcaaaaaak..', '..kkkkkkkk..', '........kk..', '............', '............'],
  pearl: ['............', '............', '....kkkk....', '...kwwcak...', '..kwwcaaak..', '..kccaaaak..', '..kaaaaabk..', '...kaabbk...', '....kkkk....', '............', '............', '............'],
  stone: ['............', '............', '.....kk.....', '....kcak....', '...kcaaak...', '..kcwaaaak..', '..kaaaaaabk.', '...kaaaabk..', '....kabbk...', '.....kkk....', '............', '............'],
  shard: ['............', '.......kk...', '......kck...', '.....kcak...', '....kcaak...', '...kcwaak...', '...kcaabk...', '..kcaabk....', '..kaabk.....', '..kkkk......', '............', '............'],
  ingot: ['............', '............', '............', '....kkkkk...', '...kcwccak..', '..kcaaaaaak.', '.kaaaaaaaak.', '.kbaaaaaabk.', '.kbbbbbbbbk.', '.kkkkkkkkkk.', '............', '............'],
  blade: ['..........kk', '.........kwk', '........kwak', '.......kwak.', '......kwak..', '.....kwak...', '..k.kwak....', '..kkwak.....', '...kyk......', '..kbkkk.....', '.kbk........', '.kk.........'],
  staff: ['.......kkk..', '......kyyyk.', '......kyaak.', '......kyyyk.', '.......kbk..', '......kbk...', '.....kbk....', '....kbk.....', '...kbk......', '..kbk.......', '.kbk........', '.kk.........'],
  glove: ['............', '...kkkkkk...', '..kakakakak.', '..kakakakak.', '..kaaaaaaak.', 'kkaaaaaaaak.', 'kcaaaaaaaak.', '.kkaaaaaaak.', '...kwwwwwk..', '...kaaaaak..', '...kkkkkkk..', '............'],
  fist: ['............', '............', '...kkkkkk...', '..kcckcckk..', '..kcckcckck.', '..kkkkkkkck.', '..kcccccck..', '..kcccccck..', '...kcccck...', '...kkkkkk...', '............', '............'],
  die: ['............', '..kkkkkkkk..', '.kcccccccck.', '.kckkccckck.', '.kckkccckck.', '.kcccccccck.', '.kcccckkcck.', '.kckkckkcck.', '.kckkccccck.', '.kbbbbbbbbk.', '..kkkkkkkk..', '............'],
  eye: ['............', '............', '..kkkkkkkk..', '.kcccccccck.', 'kcckkkkkkcck', 'kcckaawkkcck', 'kcckaaakkcck', 'kcckkkkkkcck', '.kcccccccck.', '..kkkkkkkk..', '............', '............'],
  chip: ['............', '.k.k.k.k.k..', '.kkkkkkkkk..', 'kkaaaaaaakk.', '.kawwwwwak..', 'kkawkkkwakk.', '.kawkkkwak..', 'kkawwwwwakk.', '.kaaaaaaak..', '.kkkkkkkkk..', '.k.k.k.k.k..', '............'],
  lotus: ['............', '.....kk.....', '....kcak....', '.kk.kcak.kk.', 'kcakkcakkcak', '.kcakcakcak.', '..kcaaaaak..', '..kkcaaakk..', '.kggkkkkggk.', '..kkggggkk..', '....kkkk....', '............'],
};

// Which shape and colour each item uses (inventory, weapons and dice items)
const ART = {
  ginseng: ['stone', '#d8b070'], calmTea: ['cup', '#7fc8a0'], sagePill: ['pill', '#6fa8ff'], spiritPill: ['pill', '#3fe0a8'], tigerBone: ['jar', '#c87a3a'], roseDew: ['bottle', '#ff7aa8'],
  nanoShot: ['shot', '#6fdcff'], peach: ['peach', '#ff9a8a'], exorcism: ['scroll', '#f2c14e'], longPill: ['pill', '#f2c14e'], marrowPill: ['pill', '#e8eef5'], joyPill: ['pill', '#ffb0e0'], heartLantern: ['lantern', '#ff6a6a'],
  silkRobe: ['robe', '#c8a0e0'], leather: ['armor', '#8a5a3a'], ironMail: ['armor', '#9aa6ba'], taoistRobe: ['robe', '#e8eef5'], nanoWeave: ['robe', '#3a4a6a'], dragonScale: ['armor', '#3fae6a'], cloudRobe: ['robe', '#a8d8ff'],
  jadePendant: ['pendant', '#3fe0a8'], memoryLocket: ['locket', '#f2c14e'], wardCharm: ['ward', '#e8d8a8'], luckyCoin: ['coin', '#c88a3a'], foxCharm: ['tail', '#ff9a3a'], neuralCrown: ['visor', '#6fdcff'],
  ghostLantern: ['lantern', '#9a8aff'], demonMask: ['mask', '#c8243e'], starSeal: ['seal', '#6fa8ff'],
  bambooHat: ['hat', '#c9a46a'], jadeHairpin: ['pin', '#3fe0a8'], ironHelm: ['helm', '#9aa6ba'], cyberVisor: ['visor', '#ff4dd8'], phoenixCrown: ['crown', '#ff7a3a'],
  strawSandals: ['boots', '#c9a46a'], clothLeggings: ['greaves', '#e8e0c8'], ironGreaves: ['greaves', '#9aa6ba'], servoLegs: ['greaves', '#ff8a3a'], windBoots: ['boots', '#a8d8ff'],
  rattanShield: ['shield', '#a07a3a'], ironFan: ['fan', '#9aa6ba'], bronzeMirror: ['mirror', '#c88a3a'],
  eternalRobe: ['robe', '#fff2b0'], timeBoots: ['boots', '#c084ff'], allMirror: ['mirror', '#7fffd4'], heavenCrown: ['crown', '#ffffff'],
  pearl: ['pearl', '#f0f0ff'], oldCoin: ['coin', '#a8a070'], spiritStone: ['stone', '#7fc8ff'], dataShard: ['shard', '#ff4dd8'], goldIngot: ['ingot', '#f2c14e'], dragonPearl: ['pearl', '#ff7a5a'], starIron: ['stone', '#6a7aa8'],
  // weapons
  fists: ['fist', '#e9c9a8'], woodSword: ['blade', '#a07a3a'], ironSaber: ['blade', '#c9d2e3'], runeStaff: ['staff', '#c084ff'], teslaGlove: ['glove', '#6fa8ff'], jadeSword: ['blade', '#3fe0a8'], plasmaBlade: ['blade', '#ff4d6d'], bloodBlade: ['blade', '#8a0f2a'], daoSword: ['blade', '#fff2b0'],
  // dice items
  pill: ['pill', '#3fe0a8'], eye: ['eye', '#6fdcff'], tali: ['ward', '#c9d2e3'], mirror: ['mirror', '#c9d2e3'], chip: ['chip', '#3a4a6a'], lotus: ['lotus', '#ff9ad8'],
};
const BOOK = ['book', '#8a3a2a'];

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (c, t, f) => '#' + hex(c).map((v, i) => Math.round(v + (hex(t)[i] - v) * f).toString(16).padStart(2, '0')).join('');
const FIXED = { k: '#0b0d17', w: '#ffffff', y: '#f2c14e', g: '#3fe0a8', r: '#e8243e' };
const cache = {};
// The picture of an item as a data URL (blank in places with no canvas)
export function iconURL(id) {
  if (id in cache) return cache[id];
  const [shape, col] = ART[id] || (id?.startsWith('book_') ? BOOK : ['stone', '#9aa6ba']);
  let url = '';
  try {
    const c = document.createElement('canvas'); c.width = 12; c.height = 12;
    const x = c.getContext('2d'), P = { ...FIXED, a: col, b: mix(col, '#000000', 0.4), c: mix(col, '#ffffff', 0.45) };
    SHAPES[shape].forEach((row, j) => [...row].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(i, j, 1, 1); } }));
    url = c.toDataURL?.() || '';
  } catch (e) {}
  return (cache[id] = url);
}
export const shapes = SHAPES;
export const artOf = id => ART[id] || (id?.startsWith('book_') ? BOOK : null);

// HTML for an item's picture in a square box framed in its rarity colour
export function iconBox(id, tier, extra = '') {
  const r = rarityOf(tier);
  return '<span class="ibox r-' + r.id + '"' + extra + '>' + (id ? '<img alt="" src="' + iconURL(id) + '">' : '') + '</span>';
}
// An item's name coloured by its rarity
export const rareName = (html, tier) => '<span class="rn r-' + rarityOf(tier).id + '">' + html + '</span>';

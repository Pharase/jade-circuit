// What the hero wears and looks like right now, so the picture follows your choices:
// your job or path sets the clothes and hat, your blood sets the skin, cyber parts show as chrome,
// and curses and a dark heart show around you. Colours here replace letters of the hero sprite
// (see PALETTE in sprites.js: h/H hat, n hat band, r/R robe, g trim, d/D sash, s/S skin, c/C arm, p/P trousers, o hair).
// To dress a new job or path: add an entry to JOB_WEAR or PATH_WEAR.
import { kinds } from './species.js';
import { artOf } from './icons.js';
const dark = (c, f = 0.4) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - f)).toString(16).padStart(2, '0')).join('');
const gearColor = id => artOf(id)?.[1];
const HEAD_OF = { helm: 'helmet', crown: 'crown', visor: 'goggles', mask: 'hood', pin: 'topknot' };

const W = (robe, dark, trim, sash, sashD, extra = {}) => ({ r: robe, R: dark, g: trim, d: sash, D: sashD, ...extra });
const HAIR = { h: '#2a1d1d', H: '#1a1010', n: '#2a1d1d' };   // no hat: a topknot of hair

const JOB_WEAR = {
  farmer: W('#7a5a2a', '#4a3618', '#c9a46a', '#3f8a3a', '#2a5a26'),
  fisher: W('#3a6a8a', '#22445a', '#9fd0e8', '#c9a46a', '#8f6f3e'),
  merchant: W('#a8741a', '#6a4810', '#f2c14e', '#b8243e', '#7a1428', { h: '#1a1010', H: '#0b0d17', n: '#f2c14e' }),
  smith: W('#4a3a30', '#2a201a', '#ff8a3a', '#7d879c', '#4a5468', HAIR),
  guard: W('#7d879c', '#4a5468', '#c9d2e3', '#2b3b5c', '#141c30', { h: '#7d879c', H: '#4a5468', n: '#c9d2e3' }),
  hunter: W('#4a6a2a', '#2a4018', '#a8c070', '#7a5a2a', '#4a3618'),
  doctor: W('#e8eef5', '#a9b6c6', '#3fe0a8', '#3fe0a8', '#1f7a5c', HAIR),
  herbalist: W('#5a8a4a', '#36602a', '#c8e8a0', '#c9a46a', '#8f6f3e'),
  teacher: W('#3a4a8a', '#22305a', '#c9d2e3', '#e8eef5', '#a9b6c6', { ...HAIR, n: '#e8eef5' }),
  official: W('#8a1a2a', '#5a0e18', '#f2c14e', '#f2c14e', '#a8741a', { h: '#1a1010', H: '#0b0d17', n: '#f2c14e' }),
  courier: W('#2a8a8a', '#1a5a5a', '#7fffd4', '#f2c14e', '#a8741a'),
  innkeeper: W('#8a5a3a', '#5a3a22', '#f4f4f4', '#f4f4f4', '#c9d2e3', HAIR),
  performer: W('#c84aa0', '#8a2a6a', '#fff2b0', '#6fa8ff', '#2b4a8a', HAIR),
  hacker: W('#1a1a2a', '#0b0d17', '#ff4dd8', '#ff4dd8', '#8a1a7a', { h: '#1a1a2a', H: '#0b0d17', n: '#ff4dd8' }),
  engineer: W('#d88a1a', '#8a5a10', '#2b3b5c', '#7d879c', '#4a5468', { h: '#f2c14e', H: '#a8741a', n: '#2b3b5c' }),
  thief: W('#2a2a3a', '#15151f', '#5a5a6a', '#5a5a6a', '#2a2a3a', { h: '#2a2a3a', H: '#15151f', n: '#5a5a6a' }),
  assassin: W('#141420', '#0b0d17', '#ff4d6d', '#ff4d6d', '#8a1428', { h: '#141420', H: '#0b0d17', n: '#ff4d6d' }),
};
const PATH_WEAR = {
  cultivator: W('#e8eef5', '#9fb0c8', '#6fa8ff', '#6fa8ff', '#2b4a8a', HAIR),
  wizard: W('#4a2a8a', '#2a165a', '#c084ff', '#f2c14e', '#a8741a', { h: '#4a2a8a', H: '#2a165a', n: '#c084ff' }),
  scientist: W('#e8eef5', '#a9b6c6', '#6fdcff', '#2b3b5c', '#141c30', { ...HAIR, n: '#6fdcff' }),
  demonic: W('#1a0a14', '#0b0d17', '#ff4d6d', '#ff4d6d', '#8a1428', { h: '#1a0a14', H: '#0b0d17', n: '#ff4d6d' }),
};
// Skin follows your blood; the last blood you gained shows most
const SKIN = {
  vampire: ['#ece2e0', '#b8a8a8'], jiangshi: ['#b8d0a8', '#7a9a78'], werewolf: ['#c8a888', '#8a7058'],
  demonkin: ['#e8a090', '#b86a5a'], spirit: ['#dcf4ff', '#a8d0e0'], elf: ['#f6dcc0', '#c8a888'],
  dragon: ['#f0d0a0', '#c09860'], yaoguai: ['#d8b088', '#a07850'], synth: ['#e8e4ec', '#b0aab8'], foxkin: ['#f4d0b0', '#c89a78'],
};
const SICKLY = ['#d8d4b0', '#a8a080'];
const CHROME_SKIN = ['#c9d2e3', '#7d879c'];

// Headwear by path, then job; elders and the bareheaded keep the straw hat
const PATH_HEAD = { cultivator: 'topknot', wizard: 'wizard', scientist: 'goggles', demonic: 'hood' };
const JOB_HEAD = { guard: 'helmet', official: 'official', merchant: 'cap', innkeeper: 'cap', teacher: 'cap', courier: 'cap', hacker: 'hood', thief: 'hood', assassin: 'hood', engineer: 'goggles', doctor: 'goggles', smith: 'topknot', performer: 'topknot' };
export function heroHead(S) {
  // what you wear on your head shows first
  const hid = S.gear?.head, hs = hid && artOf(hid)?.[0];
  if (hs && hs !== 'hat') return HEAD_OF[hs] || null;
  if (hs === 'hat') return null;
  if (S.path === 'cultivator' && S.rank >= 4) return 'crown';
  return PATH_HEAD[S.path] || JOB_HEAD[S.job] || null;
}
export function heroWear(S) {
  let pal = {};
  if (S.path !== 'mortal' && PATH_WEAR[S.path]) pal = { ...PATH_WEAR[S.path] };
  else if (S.job && JOB_WEAR[S.job]) pal = { ...JOB_WEAR[S.job] };
  // skin: chrome body, then the newest blood, then sickness
  const ks = kinds(S).filter(k => SKIN[k]);
  const skin = (S.cyber || 0) >= 5 ? CHROME_SKIN : ks.length ? SKIN[ks[ks.length - 1]] : S.sick?.length ? SICKLY : null;
  if (skin) { pal.s = skin[0]; pal.S = skin[1]; }
  // the right arm: bare unless you have cyber parts (or your path built you one)
  if (!(S.cyber > 0) && !(S.path === 'scientist' && S.rank >= 2)) { pal.c = pal.s || '#e9c9a8'; pal.C = pal.S || '#b98d6c'; }
  // worn gear colours the clothes: body gear the robe, head gear the hat, leg gear the trousers and boots
  const g = S.gear || {};
  if (g.body && gearColor(g.body)) { const c = gearColor(g.body); pal.r = c; pal.R = dark(c); }
  if (g.head && gearColor(g.head)) { const c = gearColor(g.head); pal.h = c; pal.H = dark(c); }
  if (g.legs && gearColor(g.legs)) { const c = gearColor(g.legs); pal.p = c; pal.P = dark(c); }
  const key = JSON.stringify(pal);
  return { pal, key };
}

// Small things drawn over the hero: chrome eye, curse wisps, a dark heart's smoke
export function wearOverlay(cx, S, x, top, h, t) {
  if ((S.cyber || 0) >= 3) { cx.fillStyle = Math.sin(t * 6) > 0 ? '#ff4d6d' : '#6fdcff'; cx.fillRect(x + 2, top + Math.round(h * 0.3), 1, 1); }
  const n = (S.curses || []).length;
  for (let i = 0; i < n; i++) {
    const a = t * 2 + i * 2.1, px = x + Math.round(Math.cos(a) * 9), py = top + Math.round(h * 0.45 + Math.sin(a * 1.3) * 7);
    cx.fillStyle = i % 2 ? '#7a2a9a' : '#3a0a4a'; cx.fillRect(px, py, 2, 2); cx.fillStyle = '#c084ff'; cx.fillRect(px, py, 1, 1);
  }
}

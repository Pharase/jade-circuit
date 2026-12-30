// Drawing the hero (who changes with age, species, path and form) and whoever stands on the road.
import { G } from './state.js';
import { GY, HX, C } from './config.js';
import { drawSprite, spriteSize, hasSprite, withHead } from './sprites.js';
import { lifeStage } from './status.js';
import { SPECIES, kinds } from './species.js';
import { heroWear, wearOverlay, heroHead } from './outfit.js';
import { WEAPONS } from './weapons.js';
import { MONSTERS } from './monsters.js';
import { heroDx, heroDy, heroFlip, entOffset } from './story.js';

function shadow(cx, x, w) {
  cx.fillStyle = 'rgba(0,0,0,.45)';
  cx.fillRect(Math.round(x - w / 2) + 1, GY, w - 2, 1);
  cx.fillRect(Math.round(x - w / 2) + 3, GY + 1, Math.max(1, w - 6), 1);
}

function slash(cx, x, y, a, col) {
  cx.fillStyle = a > 0.5 ? '#eafff7' : col;
  for (let q = -1.2; q <= 1.0; q += 0.09) cx.fillRect(Math.round(x + Math.cos(q) * 15), Math.round(y + Math.sin(q) * 15), 2, 1);
}

// A flickering pixel halo for forms beyond mortal, or a dark heart
function aura(cx, x, y, color, t) {
  cx.fillStyle = color;
  for (let q = 0; q < Math.PI * 2; q += 0.22) {
    if (Math.sin(q * 3 + t * 6) < 0.2) continue;
    cx.fillRect(Math.round(x + Math.cos(q) * 11), Math.round(y + Math.sin(q) * 15), 1, 1);
  }
}

// Curses show as a dark aura: smoke that curls up from the feet, and cursed runes that circle the body.
// Each curse has its own colour, so two curses look different from one.
const CURSE_COL = { iron_shackles: '#8a8a9a', crow_omen: '#2a2a3a', thousand_needles: '#d0d0e0', greedy_spirit: '#d4a020', moth_heart: '#9a8ac8', broken_dice: '#c86a3a', tainted_blood: '#7a1020', dull_mind: '#6a7a6a', black_cat: '#6a5a8a', withering: '#8a9a4a', hungry_ghost: '#7ad8c0', blood_moon: '#c8243e', solitude: '#5a7aa8', sealed: '#a0a0b8',
  shrunken_fate: '#d87a2a', beggar_luck: '#a88a4a', outcast: '#8a4a6a', wasting_body: '#6a8a3a', fading_arts: '#8a8ad8', beast_lure: '#c86a2a', hollow_heart: '#4a4a6a', setting_sun: '#e05a2a' };
function curseAura(cx, S, x, y, h, t) {
  const list = (S.curses || []).slice(0, 3);
  list.forEach((id, n) => {
    const col = CURSE_COL[id] || '#7a3a8a';
    // a dark halo hugging the body
    cx.globalAlpha = 0.22 + 0.08 * Math.sin(t * 3 + n); cx.fillStyle = col;
    for (let j = 0; j < h + 4; j++) { const wv = Math.round(7 + Math.sin(j / 3 + t * 4 + n) * 1.5 - Math.abs(j - h * 0.55) / 5); cx.fillRect(x - wv, y - j, wv * 2, 1); }
    cx.globalAlpha = 1; aura(cx, x, y - h / 2, col, t + n);
    // smoke: wisps that rise from the feet and fade above the head
    for (let i = 0; i < 7; i++) {
      const ph = (t * 0.55 + i / 7 + n * 0.13) % 1, wx = x - 7 + ((i * 5 + n * 3) % 14) + Math.round(Math.sin(t * 2 + i + n) * 2), wy = y - ph * (h + 8);
      cx.globalAlpha = 0.8 * (1 - ph); cx.fillStyle = col; cx.fillRect(Math.round(wx), Math.round(wy), 2, 3);
      cx.globalAlpha = 0.3 * (1 - ph); cx.fillStyle = '#05030a'; cx.fillRect(Math.round(wx) + 1, Math.round(wy) - 1, 1, 1);
    }
    // runes: small marks orbiting the body, tilted, one ring for each curse
    for (let r = 0; r < 4; r++) {
      const a = t * (1.3 + n * 0.4) + r * Math.PI / 2 + n, rx = x + Math.cos(a) * (10 + n * 2), ry = y - h * (0.35 + n * 0.18) + Math.sin(a) * 3;
      if (Math.sin(a) < -0.2) continue; // the back half hides behind the body
      cx.globalAlpha = 0.85; cx.fillStyle = col; cx.fillRect(Math.round(rx), Math.round(ry), 1, 3); cx.fillRect(Math.round(rx) - 1, Math.round(ry) + 1, 3, 1);
    }
  });
  cx.globalAlpha = 1;
}

// Species details drawn on top of the sprite
// A tail behind the hero (who faces right), at the waist
function tail(cx, x, top, h, t, main, tip, len = 6) {
  const y = top + Math.round(h * 0.68), sw = Math.round(Math.sin(t * 5));
  for (let i = 0; i < len; i++) { cx.fillStyle = i >= len - 2 ? tip : main; cx.fillRect(x - 6 - i, y - Math.round(i * 0.6) + (i > 2 ? sw : 0), 2, 2); }
}
const MARKS = {
  foxtail(cx, x, top, t, h) { tail(cx, x, top, h, t, '#ff9a4d', '#fff2e0', 7); },
  wolftail(cx, x, top, t, h) { tail(cx, x, top, h, t, '#8a8a9a', '#5a5a6a', 6); },
  dragontail(cx, x, top, t, h) { tail(cx, x, top, h, t, '#3a8a5a', '#f2c14e', 5); cx.fillStyle = '#3a8a5a'; cx.fillRect(x - 8, top + Math.round(h * 0.4), 3, 1); cx.fillRect(x - 9, top + Math.round(h * 0.36), 2, 1); },
  cape(cx, x, top, t, h) { const y = top + Math.round(h * 0.38); cx.fillStyle = '#4a0820'; cx.fillRect(x - 7, y, 2, Math.round(h * 0.45)); cx.fillStyle = '#ff2040'; cx.fillRect(x - 7, y, 1, Math.round(h * 0.45)); cx.fillStyle = '#1a0a14'; cx.fillRect(x - 6, y - 2, 3, 2); cx.fillRect(x + 3, y - 2, 3, 2); },
  arms(cx, x, top, t, h) { const y = top + Math.round(h * 0.45); cx.fillStyle = '#b8d0a8'; cx.fillRect(x + 6, y, 5, 2); cx.fillStyle = '#7a9a78'; cx.fillRect(x + 6, y + 1, 5, 1); },
  ears(cx, x, top) { cx.fillStyle = '#ff9a4d'; cx.fillRect(x - 5, top - 1, 2, 2); cx.fillRect(x - 5, top - 2, 1, 1); cx.fillRect(x + 3, top - 1, 2, 2); cx.fillRect(x + 4, top - 2, 1, 1); },
  horns(cx, x, top) { cx.fillStyle = '#f2c14e'; cx.fillRect(x - 4, top - 1, 1, 2); cx.fillRect(x - 5, top - 2, 1, 1); cx.fillRect(x + 3, top - 1, 1, 2); cx.fillRect(x + 4, top - 2, 1, 1); },
  glow(cx, x, top, t) { cx.fillStyle = '#9fd8ff'; if (Math.sin(t * 4) > 0) { cx.fillRect(x - 7, top + 4, 1, 1); cx.fillRect(x + 7, top + 8, 1, 1); } else { cx.fillRect(x - 6, top + 10, 1, 1); cx.fillRect(x + 6, top + 3, 1, 1); } },
  demonhorns(cx, x, top) { cx.fillStyle = '#ff4d6d'; cx.fillRect(x - 4, top - 2, 1, 3); cx.fillRect(x - 5, top - 3, 1, 1); cx.fillRect(x + 3, top - 2, 1, 3); cx.fillRect(x + 4, top - 3, 1, 1); },
  fangs(cx, x, top, t, h) { cx.fillStyle = '#ff2040'; cx.fillRect(x - 2, top + Math.round(h * 0.16), 1, 1); cx.fillRect(x + 1, top + Math.round(h * 0.16), 1, 1); cx.fillStyle = '#ffffff'; cx.fillRect(x - 1, top + Math.round(h * 0.26), 1, 1); cx.fillRect(x + 1, top + Math.round(h * 0.26), 1, 1); },
  wolfears(cx, x, top) { cx.fillStyle = '#8a8a9a'; cx.fillRect(x - 5, top - 2, 2, 3); cx.fillRect(x - 5, top - 3, 1, 1); cx.fillRect(x + 3, top - 2, 2, 3); cx.fillRect(x + 4, top - 3, 1, 1); },
  tusks(cx, x, top, t, h) { cx.fillStyle = '#f4f0e0'; cx.fillRect(x - 3, top + Math.round(h * 0.27), 1, 2); cx.fillRect(x + 2, top + Math.round(h * 0.27), 1, 2); cx.fillStyle = '#c0502a'; cx.fillRect(x - 4, top - 1, 1, 2); cx.fillRect(x + 3, top - 1, 1, 2); },
  elfears(cx, x, top, t, h) { const y = top + Math.round(h * 0.3); cx.fillStyle = '#ffd0b0'; cx.fillRect(x - 8, y, 3, 1); cx.fillRect(x - 10, y - 1, 2, 1); cx.fillRect(x - 11, y - 2, 1, 1); cx.fillRect(x + 6, y, 3, 1); cx.fillRect(x + 9, y - 1, 2, 1); cx.fillRect(x + 11, y - 2, 1, 1); },
  talisman(cx, x, top, t, h) { const y = top + Math.round(h * 0.12); cx.fillStyle = '#f2d24e'; cx.fillRect(x - 1, y, 3, 5); cx.fillStyle = '#d02030'; cx.fillRect(x, y + 1, 1, 3); },
  halo(cx, x, top, t) { cx.fillStyle = '#fff2b0'; const y = top - 3 + Math.round(Math.sin(t * 2)); cx.fillRect(x - 3, y, 7, 1); cx.fillStyle = '#f2c14e'; cx.fillRect(x - 4, y + 1, 1, 1); cx.fillRect(x + 4, y + 1, 1, 1); cx.fillStyle = 'rgba(255,255,255,0.5)'; cx.fillRect(x - 9, top + 9, 2, 4); cx.fillRect(x + 8, top + 9, 2, 4); },
  wisp(cx, x, top, t, h) { cx.fillStyle = 'rgba(180,220,255,0.55)'; const k = Math.floor(t * 6) % 3; cx.fillRect(x - 3 + k, top + h - 2, 2, 2); cx.fillRect(x + 1 - k, top + h, 2, 1); cx.fillStyle = 'rgba(200,240,255,0.35)'; cx.fillRect(x - 6, top + 4, 1, 1); cx.fillRect(x + 6, top + 7 + k, 1, 1); },
  visor(cx, x, top, t, h) { cx.fillStyle = '#6fdcff'; cx.fillRect(x - 1, top + Math.round(h * 0.26), 4, 1); },
};

function weaponArt(cx, w, x, y, t) {
  const W2 = WEAPONS[w]; if (!W2?.look) return;
  cx.fillStyle = W2.color;
  if (W2.look === 'blade') { for (let i = 0; i < 7; i++) cx.fillRect(x + 6 + i, y - 12 - i, 1, 1); cx.fillStyle = '#f2c14e'; cx.fillRect(x + 5, y - 11, 2, 1); }
  else if (W2.look === 'staff') { cx.fillRect(x + 8, y - 24, 1, 24); cx.fillStyle = Math.sin(t * 4) > 0 ? '#ffffff' : W2.color; cx.fillRect(x + 7, y - 26, 3, 3); }
  else if (W2.look === 'glove') { cx.fillRect(x + 6, y - 13, 3, 3); if (Math.sin(t * 9) > 0.5) { cx.fillStyle = '#ffffff'; cx.fillRect(x + 9, y - 13, 1, 1); } }
  else if (W2.look === 'spear') { for (let i = 0; i < 16; i++) cx.fillRect(x + 4 + Math.floor(i / 3), y - 4 - i, 1, 1); cx.fillStyle = '#e8f1ff'; cx.fillRect(x + 9, y - 22, 1, 3); cx.fillStyle = '#d02030'; cx.fillRect(x + 8, y - 18, 3, 1); }
  else if (W2.look === 'bow') { for (let i = -6; i <= 6; i++) cx.fillRect(x + 8 + Math.round(Math.cos(i / 6 * 1.2) * 3), y - 12 + i, 1, 1); cx.fillStyle = 'rgba(230,230,230,0.8)'; cx.fillRect(x + 8, y - 18, 1, 13); }
  else if (W2.look === 'fan') { for (let i = 0; i < 4; i++) cx.fillRect(x + 6 + i, y - 14 + (i % 2), 1, 4 - (i % 2)); cx.fillStyle = '#d02030'; cx.fillRect(x + 6, y - 10, 1, 1); }
  else if (W2.look === 'whip') { for (let i = 0; i < 9; i++) cx.fillRect(x + 6 + i, y - 10 + Math.round(Math.sin(t * 6 + i * 0.8) * 1.5), 1, 1); }
  else if (W2.look === 'dagger') { cx.fillRect(x + 6, y - 13, 1, 4); cx.fillRect(x - 3, y - 12, 1, 3); cx.fillStyle = '#8a6a3a'; cx.fillRect(x + 6, y - 9, 1, 1); }
  else if (W2.look === 'gun') { cx.fillRect(x + 5, y - 12, 6, 2); cx.fillRect(x + 5, y - 10, 2, 2); if (Math.sin(t * 7) > 0.6) { cx.fillStyle = '#ffffff'; cx.fillRect(x + 11, y - 12, 1, 1); } }
  else if (W2.look === 'hammer') { cx.fillStyle = '#6b4a2a'; cx.fillRect(x + 7, y - 18, 1, 10); cx.fillStyle = W2.color; cx.fillRect(x + 5, y - 21, 5, 4); }
}

// Which sprite set the hero uses now
export function heroLook(S = G.S) {
  if (S.form !== 'human') return S.form;
  const stage = lifeStage(S.age);
  if (S.path === 'demonic' && stage !== 'baby' && stage !== 'child') return 'demon';
  if (S.path === 'scientist' && S.rank >= 2 && S.age >= 18) return 'chrome';
  return stage;
}

export function drawHero(cx, t, walking) {
  const A = G.anim, S = G.S, look = heroLook(S);
  const lx = Math.round(-A.hurt * 5 + Math.sin(A.lunge * Math.PI) * 18 + (A.dx || 0));
  const f = Math.floor(t * 8) % 3;
  let name = A.lunge > 0 && hasSprite(look + '_strike') ? look + '_strike' : look + '_run' + (walking ? f : 1);
  if (!hasSprite(name)) name = look + '_run0';
  if (look === 'adult' || look === 'elder') name = withHead(name, heroHead(S));
  const floaty = look === 'lich' || look === 'digital';
  const bob = floaty ? 3 + Math.round(Math.sin(t * 3) * 1.5) : look === 'baby' ? (walking && f === 1 ? 1 : 0) : walking && f === 1 ? -1 : 0;
  const x = HX + lx + heroDx(), y = GY - (floaty ? bob : -bob) + heroDy();
  const [w, h] = spriteSize(name);
  shadow(cx, x, Math.max(8, w - 2));
  const auraColor = look === 'lich' ? C.violet : look === 'digital' ? '#7ff0ff' : look === 'immortal' || A.glow > 0 ? C.gold : S.corruption >= 70 || look === 'demon' ? '#ff4d6d' : null;
  if (auraColor) aura(cx, x, y - h / 2, auraColor, t);
  if (S.curses?.length) curseAura(cx, S, x, y, h, t);
  const wear = ['lich', 'digital', 'immortal', 'demon', 'chrome'].includes(look) ? null : heroWear(S);
  drawSprite(cx, name, x, y, { flip: heroFlip(), white: A.hurt > 0 && Math.floor(t * 30) % 2 === 1, alpha: look === 'digital' && Math.floor(t * 12) % 9 === 0 ? 0.5 : 1, pal: wear?.pal, palKey: wear?.key || '' });
  if (look !== 'digital') wearOverlay(cx, S, x, y - h, h, t);
  if (look !== 'lich' && look !== 'digital') for (const k of kinds(S)) for (const mark of [SPECIES[k]?.mark, ...(SPECIES[k]?.marks || [])]) if (mark && MARKS[mark]) MARKS[mark](cx, x, y - h, t, h);
  if (S.age >= 10 && look !== 'digital') weaponArt(cx, S.weapon, x, y, t);
  if (A.lunge > 0) slash(cx, x + 8, GY - 12, A.lunge, WEAPONS[S.weapon]?.color || C.jade);
}

export function drawEntity(cx, e, t) {
  const A = G.anim;
  const dx = Math.round(A.foeHit * 4 + (A.ex || 0));
  const float = e.sprite === 'orb' ? 10 + Math.round(Math.sin(t * 3) * 2) : e.sprite === 'drone' ? 9 + Math.round(Math.sin(t * 3) * 2) : e.sprite === 'jiangshi' ? Math.round(Math.abs(Math.sin(t * 4)) * 4) : MONSTERS[e.sprite]?.float ? 6 + Math.round(Math.sin(t * 3) * 2) : 0;
  const [w] = spriteSize(e.sprite);
  const [ox, oy] = entOffset(t), x = e.x + dx + ox;
  const alpha = e.leaving ? Math.max(0, e.fade ?? 1) : 1;
  shadow(cx, x, Math.max(10, w - 2));
  drawSprite(cx, e.sprite, x, GY - float + oy, { flip: !!MONSTERS[e.sprite], alpha, white: A.foeHit > 0 && Math.floor(t * 30) % 2 === 1 });
}

// The hero standing still, for the equipment screen: same clothes, blood marks and weapon as in the game
export function drawDoll(cx, S, x, y, t = 0) {
  const look = heroLook(S);
  let name = look + '_run1';
  if (!hasSprite(name)) name = look + '_run0';
  if (look === 'adult' || look === 'elder') name = withHead(name, heroHead(S));
  const [, h] = spriteSize(name);
  const wear = ['lich', 'digital', 'immortal', 'demon', 'chrome'].includes(look) ? null : heroWear(S);
  shadow(cx, x, 12);
  drawSprite(cx, name, x, y, { pal: wear?.pal, palKey: wear?.key || '' });
  if (look !== 'digital') wearOverlay(cx, S, x, y - h, h, t);
  if (look !== 'lich' && look !== 'digital') for (const k of kinds(S)) for (const mark of [SPECIES[k]?.mark, ...(SPECIES[k]?.marks || [])]) if (mark && MARKS[mark]) MARKS[mark](cx, x, y - h, t, h);
  if (S.age >= 10 && look !== 'digital') weaponArt(cx, S.weapon, x, y, t);
}

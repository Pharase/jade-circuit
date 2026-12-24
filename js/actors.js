// Drawing the hero (who changes with age and form) and whoever stands on the road.
import { G } from './state.js';
import { GY, HX, C } from './config.js';
import { drawSprite, spriteSize, hasSprite } from './sprites.js';
import { lifeStage } from './status.js';

function shadow(cx, x, w) {
  cx.fillStyle = 'rgba(0,0,0,.45)';
  cx.fillRect(Math.round(x - w / 2) + 1, GY, w - 2, 1);
  cx.fillRect(Math.round(x - w / 2) + 3, GY + 1, Math.max(1, w - 6), 1);
}

function slash(cx, x, y, a) {
  cx.fillStyle = a > 0.5 ? '#eafff7' : C.jade;
  for (let q = -1.2; q <= 1.0; q += 0.09) cx.fillRect(Math.round(x + Math.cos(q) * 15), Math.round(y + Math.sin(q) * 15), 2, 1);
}

// A flickering pixel halo for forms beyond mortal
function aura(cx, x, y, color, t) {
  cx.fillStyle = color;
  for (let q = 0; q < Math.PI * 2; q += 0.22) {
    if (Math.sin(q * 3 + t * 6) < 0.2) continue;
    cx.fillRect(Math.round(x + Math.cos(q) * 11), Math.round(y + Math.sin(q) * 15), 1, 1);
  }
}

// Which sprite set the hero uses now
export function heroLook(S = G.S) {
  if (S.form !== 'human') return S.form;
  if (S.path === 'scientist' && S.rank >= 2 && S.age >= 18) return 'chrome';
  return lifeStage(S.age);
}

export function drawHero(cx, t, walking) {
  const A = G.anim, S = G.S, look = heroLook(S);
  const lx = Math.round(-A.hurt * 5 + Math.sin(A.lunge * Math.PI) * 18);
  const f = Math.floor(t * 8) % 3;
  let name = A.lunge > 0 && hasSprite(look + '_strike') ? look + '_strike' : look + '_run' + (walking ? f : 1);
  if (!hasSprite(name)) name = look + '_run0';
  const floaty = look === 'lich' || look === 'digital';
  const bob = floaty ? 3 + Math.round(Math.sin(t * 3) * 1.5) : look === 'baby' ? (walking && f === 1 ? 1 : 0) : walking && f === 1 ? -1 : 0;
  const x = HX + lx, y = GY - (floaty ? bob : -bob);
  const [w, h] = spriteSize(name);
  shadow(cx, x, Math.max(8, w - 2));
  if (look === 'immortal' || look === 'lich' || look === 'digital' || A.glow > 0) aura(cx, x, y - h / 2, look === 'lich' ? C.violet : look === 'digital' ? '#7ff0ff' : C.gold, t);
  drawSprite(cx, name, x, y, { white: A.hurt > 0 && Math.floor(t * 30) % 2 === 1, alpha: look === 'digital' && Math.floor(t * 12) % 9 === 0 ? 0.5 : 1 });
  if (A.lunge > 0) slash(cx, x + 8, GY - 12, A.lunge);
}

export function drawEntity(cx, e, t) {
  const A = G.anim;
  const dx = Math.round(A.foeHit * 4);
  const float = e.sprite === 'orb' ? 10 + Math.round(Math.sin(t * 3) * 2) : e.sprite === 'drone' ? 9 + Math.round(Math.sin(t * 3) * 2) : e.sprite === 'jiangshi' ? Math.round(Math.abs(Math.sin(t * 4)) * 4) : 0;
  const [w] = spriteSize(e.sprite);
  const x = e.x + dx;
  const alpha = e.leaving ? Math.max(0, e.fade ?? 1) : 1;
  shadow(cx, x, Math.max(10, w - 2));
  drawSprite(cx, e.sprite, x, GY - float, { alpha, white: A.foeHit > 0 && Math.floor(t * 30) % 2 === 1 });
}

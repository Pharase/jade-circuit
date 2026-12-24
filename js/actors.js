// Drawing the hero and whatever stands on the road, in game pixels.
import { G } from './state.js';
import { GY, HX } from './config.js';
import { drawSprite, spriteSize } from './sprites.js';

function shadow(cx, x, w) {
  cx.fillStyle = 'rgba(0,0,0,.45)';
  cx.fillRect(Math.round(x - w / 2) + 1, GY, w - 2, 1);
  cx.fillRect(Math.round(x - w / 2) + 3, GY + 1, w - 6, 1);
}

// Pixel slash arc in front of the hero
function slash(cx, x, y, a) {
  cx.fillStyle = a > 0.5 ? '#eafff7' : '#3fe0a8';
  for (let q = -1.2; q <= 1.0; q += 0.09) {
    cx.fillRect(Math.round(x + Math.cos(q) * 15), Math.round(y + Math.sin(q) * 15), 2, 1);
  }
}

export function drawHero(cx, t, running) {
  const A = G.anim;
  const lx = Math.round(-A.hurt * 5 + Math.sin(A.lunge * Math.PI) * 22);
  const frame = A.lunge > 0 ? 'hero_strike' : running ? 'hero_run' + (Math.floor(t * 10) % 3) : 'hero_stand';
  const bob = running && A.lunge <= 0 && Math.floor(t * 10) % 3 === 1 ? -1 : 0;
  const x = HX + lx;
  shadow(cx, x, 14);
  if (A.hurt > 0 && Math.floor(t * 30) % 2) drawSprite(cx, frame, x, GY + bob, { white: true });
  else drawSprite(cx, frame, x, GY + bob);
  if (A.lunge > 0) slash(cx, x + 8, GY - 14, A.lunge);
}

export function drawEntity(cx, e, t) {
  const A = G.anim;
  const dx = Math.round(-Math.sin(A.foeLunge * Math.PI) * 18 + A.foeHit * 4);
  const name = e.frame ? e.frame(t) : e.sprite;
  const [w] = spriteSize(name);
  const x = e.x + dx, lift = e.bob ? e.bob(t) : 0;
  const alpha = e.leaving && e.dead ? Math.max(0, e.fade ?? 1) : 1;
  shadow(cx, x, Math.max(12, w - 2));
  drawSprite(cx, name, x, GY - lift, { white: A.foeHit > 0 && Math.floor(t * 30) % 2 === 1, alpha });
  e.extra?.(cx, t, x, GY - lift);
  if (e.type === 'fight' && !e.dead) {
    const [, h] = spriteSize(name), bw = e.boss ? 30 : 20, y = GY - lift - h - 5, bx = Math.round(x - bw / 2);
    cx.fillStyle = '#0b0d17'; cx.fillRect(bx - 1, y - 1, bw + 2, 4);
    cx.fillStyle = '#3a1020'; cx.fillRect(bx, y, bw, 2);
    cx.fillStyle = '#ff4d6d'; cx.fillRect(bx, y, Math.round(bw * Math.max(0, e.hp) / e.maxHp), 2);
  }
}

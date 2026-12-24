// Game flow: running, meeting encounters, choosing, rolling, and the frame loop.
import { G, fresh, die, li } from './state.js';
import { W, H, ZOOM, HX, RUN_SPEED, STOP_GAP } from './config.js';
import { rnd } from './util.js';
import { roll as rollDice } from './dice.js';
import { makeEncounter } from './map.js';
import { aiPick } from './ai.js';
import { drawBackdrop, drawRain } from './scenery.js';
import { drawHero, drawEntity } from './actors.js';
import { drawSparks, drawFloats, clearEffects } from './effects.js';
import { drawRollPixels, drawRollText } from './diceview.js';

const ROLL_TIME = 0.9, RESULT_TIME = 1.0, AUTO_DELAY = 0.8;

// The world is drawn on this small canvas, then scaled up without smoothing.
const low = document.createElement('canvas'); low.width = W; low.height = H;
const lx = low.getContext('2d');
let sx = null;

export function choose(a, it) {
  const S = G.S;
  if (G.mode !== 'decide' || !G.ent) return;
  if (a.need && !a.need()) return;
  if (a.T <= 0) { a.win(0); after(); return; }
  if (it && S.bag[it] > 0) S.bag[it]--; else it = null;
  S.sel = null;
  const res = rollDice(die(), it);
  G.roll = { n: die(), a, it, T: a.T, res, t: 0, dur: ROLL_TIME, win: res.v >= a.T, done: false };
  G.mode = 'rolling';
  G.hooks.ui();
}

export function after() {
  if (G.mode === 'dead') return;
  if (G.pending === 'leave') {
    G.pending = null; G.ent.leaving = true; G.S.enc++;
    G.mode = 'run'; G.nextAt = G.S.scroll + rnd(110, 180);
  } else { G.mode = 'decide'; G.wait = 0; }
  G.hooks.ui();
}

export function restart() {
  const { auto, speed } = G.S;
  G.S = fresh(); G.S.auto = auto; G.S.speed = speed;
  G.ent = null; G.mode = 'run'; G.nextAt = 130; G.roll = null; G.pending = null;
  clearEffects();
  G.hooks.ui(); G.hooks.log();
}

function update(dt) {
  const S = G.S;
  if (G.mode === 'run') {
    S.scroll += RUN_SPEED * dt;
    if (!G.ent && S.scroll >= G.nextAt) G.ent = makeEncounter();
    const e = G.ent;
    if (e && !e.leaving) {
      e.x -= RUN_SPEED * dt;
      const stop = HX + STOP_GAP + (e.boss ? 18 : 0);
      if (e.x <= stop) { e.x = stop; G.mode = 'decide'; G.wait = 0; G.hooks.ui(); }
    }
  }
  const e = G.ent;
  if (e && e.leaving) {
    e.fade = (e.fade ?? 1) - dt * 2; e.x -= RUN_SPEED * dt;
    if (e.x < -30 || (e.dead && e.fade <= 0)) G.ent = null;
  }
  if (G.mode === 'decide' && S.auto) {
    G.wait += dt;
    if (G.wait > AUTO_DELAY) { const p = aiPick(); if (p && G.mode === 'decide') choose(p.a, p.it); }
  }
  for (const k in G.anim) G.anim[k] = Math.max(0, G.anim[k] - dt * 2.2);
  const R = G.roll;
  if (R) {
    R.t += dt;
    if (R.t >= R.dur && !R.done) {
      R.done = true;
      if (R.win) R.a.win(R.res.v); else R.a.lose?.(R.res.v);
      G.hooks.ui();
    }
    if (R.t > R.dur + RESULT_TIME) { G.roll = null; after(); }
  }
}

let T = 0;
function render(dt, realDt) {
  const running = G.mode === 'run' || (G.mode !== 'dead' && G.ent?.leaving);
  drawBackdrop(lx, G.S.scroll, T);
  if (G.ent) drawEntity(lx, G.ent, T);
  drawHero(lx, T, running);
  drawSparks(lx, dt);
  drawRain(lx, realDt);
  drawRollPixels(lx);
  sx.imageSmoothingEnabled = false;
  sx.drawImage(low, 0, 0, W * ZOOM, H * ZOOM);
  drawFloats(sx, dt);
  drawRollText(sx);
}

export function start(canvas) {
  sx = canvas.getContext('2d');
  let last = performance.now();
  const frame = now => {
    const realDt = Math.min(0.05, (now - last) / 1000); last = now;
    const dt = realDt * G.S.speed; T += dt;
    update(dt);
    render(dt, realDt);
    if (G.mode === 'run' && Math.floor(T * 4) !== Math.floor((T - dt) * 4)) G.hooks.dist?.(li());
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(t => { last = t; frame(t); });
}


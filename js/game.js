// Game flow: time passing, events arriving, choosing, rolling, and the frame loop.
import { G, fresh } from './state.js';
import { W, H, ZOOM, HX, RUN_SPEED, STOP_GAP, SECONDS_PER_YEAR, DICE } from './config.js';
import { roll as rollDice } from './dice.js';
import { pickEvent, openEvent, scheduleNext, yearScale } from './map.js';
import { statBonus, yearTick, checkDeath } from './status.js';
import { aiPick } from './ai.js';
import { drawBackdrop, drawRain } from './scenery.js';
import { drawHero, drawEntity } from './actors.js';
import { drawSparks, drawFloats, clearEffects } from './effects.js';
import { drawRollPixels, drawRollText, rollWords } from './diceview.js';

const ROLL_TIME = 0.9, RESULT_TIME = 1.1, AUTO_DELAY = 1.0, ARRIVE_SPEED = RUN_SPEED * 3;

const low = document.createElement('canvas'); low.width = W; low.height = H;
const lx = low.getContext('2d');
let sx = null;

export function choose(c, it) {
  const S = G.S;
  if (G.mode !== 'decide' || !G.event) return;
  if (c.need && !c.need(S)) return;
  if (c.T <= 0) { c.win(0); finish(c); return; }
  if (it && S.bag[it] > 0) S.bag[it]--; else it = null;
  S.sel = null;
  const n = DICE[S.die], bonus = statBonus(c.stat), res = rollDice(n, it), total = res.v + bonus;
  G.roll = { n, a: c, it, T: c.T, stat: c.stat, bonus, res, total, win: total >= c.T, t: 0, dur: ROLL_TIME, done: false };
  G.mode = 'rolling';
  G.hooks.ui();
}

function finish(c) {
  if (G.mode === 'dead') return;
  if (c.keep) { G.mode = 'decide'; G.wait = 0; G.hooks.ui(); return; }
  G.event = null;
  if (G.ent) G.ent.leaving = true;
  scheduleNext();
  G.mode = 'live';
  checkDeath();
  G.hooks.ui();
}

export function restart() {
  const { auto, speed } = G.S;
  G.S = fresh(); G.S.auto = auto; G.S.speed = speed;
  G.ent = null; G.event = null; G.mode = 'live'; G.roll = null; G.pending = null;
  clearEffects();
  G.hooks.ui(); G.hooks.log();
}

function update(dt) {
  const S = G.S;
  if (G.mode === 'live') {
    const before = Math.floor(S.age);
    S.age += dt / (SECONDS_PER_YEAR / yearScale(S.age));
    S.walked += RUN_SPEED * dt;
    for (let y = before + 1; y <= Math.floor(S.age) && G.mode === 'live'; y++) yearTick();
    G.hooks.tick();
    if (G.mode === 'live' && !G.event && S.age >= S.nextEvent) {
      const def = pickEvent();
      if (def) openEvent(def); else scheduleNext();
    }
  }
  const e = G.ent;
  if (e && !e.leaving && G.mode === 'live') {
    e.x -= ARRIVE_SPEED * dt;
    const stop = HX + STOP_GAP;
    if (e.x <= stop) { e.x = stop; G.mode = 'decide'; G.wait = 0; G.hooks.ui(); }
  }
  if (e && e.leaving) {
    e.fade = (e.fade ?? 1) - dt * 1.5; e.x -= RUN_SPEED * dt;
    if (e.x < -30 || e.fade <= 0) G.ent = null;
  }
  if (G.mode === 'decide' && S.auto) {
    G.wait += dt;
    if (G.wait > AUTO_DELAY) { const p = aiPick(); if (p && G.mode === 'decide') choose(p.c, p.it); }
  }
  for (const k in G.anim) G.anim[k] = Math.max(0, G.anim[k] - dt * 2);
  const R = G.roll;
  if (R) {
    R.t += dt;
    if (R.t >= R.dur && !R.done) {
      R.done = true;
      if (R.win) { if (R.stat === 'body') { G.anim.lunge = 1; G.anim.foeHit = 1; } R.a.win(R.total); }
      else R.a.lose?.(R.total);
      G.hooks.ui();
    }
    if (R.t > R.dur + RESULT_TIME) { G.roll = null; finish(R.a); }
  }
}

let T = 0;
function render(dt, realDt) {
  const walking = G.mode === 'live';
  drawBackdrop(lx, G.S.walked, T);
  if (G.ent) drawEntity(lx, G.ent, T);
  drawHero(lx, T, walking);
  drawSparks(lx, dt);
  drawRain(lx, realDt);
  drawRollPixels(lx);
  sx.imageSmoothingEnabled = false;
  sx.drawImage(low, 0, 0, W * ZOOM, H * ZOOM);
  drawFloats(sx, dt);
  drawRollText(sx);
  G.hooks.roll?.(rollWords());
}

export function start(canvas) {
  sx = canvas.getContext('2d');
  let last = performance.now();
  const frame = now => {
    const realDt = Math.min(0.05, (now - last) / 1000); last = now;
    const dt = realDt * G.S.speed; T += dt;
    update(dt);
    render(dt, realDt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(t => { last = t; frame(t); });
}

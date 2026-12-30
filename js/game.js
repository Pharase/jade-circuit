// Game flow: time passing, events arriving, choosing, rolling, saving, and the frame loop.
import { sfx, music } from './audio.js';
import { habitOn, kindOf, learnFrom } from './habits.js';
import { G, fresh, say , tally, most } from './state.js';
import { SPECIES } from './species.js';
import { b, cat } from './i18n.js';
import { W, H, ZOOM, HX, RUN_SPEED, STOP_GAP, SECONDS_PER_YEAR, DICE, RES } from './config.js';
import { roll as rollDice, scaleB } from './dice.js';
import { rollDie } from './curses.js';
import { nextHappening, scheduleNext, yearScale, currentScene, choicesFor } from './map.js';
import { shiftVirtue, moralOf } from './karma.js';
import { foeFor, strike, nextRound, foeHits, counter, drawFoeBar, drawFoeText } from './foes.js';
import { statBonus, yearTick, checkDeath, afterRoll, heartShattering, checkQuest, checkAchievements } from './status.js';
import { aiPick } from './ai.js';
import { drawBackdrop, drawWeather } from './scenery.js';
import { drawHero, drawEntity } from './actors.js';
import { drawSparks, drawFloats, clearEffects , drawFlash, flash, ring } from './effects.js';
import { drawRollPixels, drawRollText, rollWords } from './diceview.js';
import { updateStory, drawStory, drawStoryText, setAct, endAct, sayAnswer, sayResult } from './story.js';
import { learnFromRoll , eventExp, useExpKind } from './growth.js';
import { save, clearSave } from './save.js';
import { tickCut, drawCut, drawCutText, drawStage } from './cutscene.js';
import { bossArrives, updateCombat, fightResult, isFight, drawVs, drawVsText } from './combat.js';

const ROLL_TIME = 0.9, RESULT_TIME = 1.1, AUTO_DELAY = 1.0, ARRIVE_SPEED = RUN_SPEED * 3;

const low = document.createElement('canvas'); low.width = W * RES; low.height = H * RES;
const lx = low.getContext('2d'); lx.setTransform(RES, 0, 0, RES, 0, 0); lx.imageSmoothingEnabled = false;
let sx = null;

export function choose(c, it, byHand = false) {
  const S = G.S;
  if (G.mode !== 'decide' || !G.event) return;
  if (c.need && !c.need(S)) return;
  if (byHand) learnFrom(S, c);
  shiftVirtue(S, moralOf(c)); tally('choices'); tally(byHand ? 'byHand' : 'byHabit');
  if (c.T <= 0) { setAct(c); sayAnswer(c); endAct(true); c.win(0); if (!c.keep || G.event?.def?.npc) eventExp(G.event, c, null); sayResult(); finish(c); return; }
  if (it && S.bag[it] > 0) S.bag[it]--; else it = null;
  S.sel = null;
  setAct(c); sayAnswer(c);
  const n = DICE[rollDie(S)], bonus = scaleB(statBonus(c.stat), S), res = rollDice(n, it), total = res.v + bonus;
  // rolling by hand: the die waits for your tap (choices your habits make still roll by themselves)
  const wait = !!G.handRoll && byHand && !S.auto;
  G.roll = { n, a: c, it, T: c.T, stat: c.stat, bonus, res, total, win: total >= c.T, t: 0, dur: ROLL_TIME, done: false, wait };
  if (!wait) sfx('dice');
  G.mode = 'rolling';
  G.hooks.ui();
}

function finish(c) {
  if (G.mode === 'dead') return;
  if (c.keep) { G.mode = 'decide'; G.wait = 0; G.hooks.ui(); return; }
  const next = G.after; G.after = null;
  G.event = null;
  if (G.ent) G.ent.leaving = true;
  scheduleNext();
  if (heartShattering(G.S)) G.S.nextEvent = G.S.age + 0.3;
  G.mode = 'live';
  checkQuest(); checkAchievements(); checkDeath();
  save();
  // an action can lead straight into another event (exploring finds trouble)
  if (next && G.mode === 'live') { G.ent = null; next(); }
  G.hooks.ui();
}

// Start a new life from the title page
export function newLife(opts) {
  const keep = G.S ? { auto: G.S.auto, speed: G.S.speed, habits: G.S.habits } : {}, old = G.S?.persona;
  clearSave();
  G.S = Object.assign(fresh(opts), keep);
  // your temperament: half from the way you played before, half new
  if (old) for (const k of Object.keys(G.S.persona)) G.S.persona[k] = Math.round((G.S.persona[k] + (old[k] ?? 50)) / 2);
  say(cat(b('You are born ', 'คุณถือกำเนิดเป็น'), SPECIES[G.S.species]?.name || '', b('.', '')));
  G.S.flags.recordAtBirth = G.best || 0;
  G.ent = null; G.event = null; G.roll = null; G.mode = 'live';
  clearEffects();
  save();
  G.hooks.ui(); G.hooks.log();
}
export function continueLife(S) {
  if (!S || S.dead || S.ending || S.health <= 0) return;   // only a life still being lived
  G.S = S; G.ent = null; G.event = null; G.roll = null; G.mode = 'live';
  if (G.S.nextEvent < G.S.age) G.S.nextEvent = G.S.age + 0.5;
  clearEffects();
  G.hooks.ui(); G.hooks.log();
}
export function toTitle() { if (G.mode !== 'dead') save(); G.mode = 'title'; G.event = null; G.ent = null; G.roll = null; G.hooks.ui(); }

function update(dt) {
  const S = G.S;
  if (G.mode === 'live') {
    const before = Math.floor(S.age);
    S.age += dt / (SECONDS_PER_YEAR / yearScale(S.age));
    S.walked += RUN_SPEED * dt;
    let ticked = false;
    for (let y = before + 1; y <= Math.floor(S.age) && G.mode === 'live'; y++) { yearTick(); ticked = true; }
    if (ticked && G.mode === 'live') save();
    G.hooks.tick();
    if (G.mode === 'live' && !G.event && S.age >= S.nextEvent) {
      if (!nextHappening()) scheduleNext();
    }
  } else if (G.mode === 'title') S.walked += RUN_SPEED * dt * 0.6;
  const e = G.ent;
  if (e && !e.leaving && G.mode === 'live') {
    e.x -= ARRIVE_SPEED * dt;
    if (e.x <= HX + STOP_GAP) { e.x = HX + STOP_GAP; G.mode = 'decide'; G.wait = 0; bossArrives(G.event); if (choicesFor(G.event).some(c => isFight(G.event, c))) foeFor(G.event); G.hooks.ui(); }
  }
  if (e && e.leaving && !(G.act && G.act.after < 0.9)) {
    e.fade = (e.fade ?? 1) - dt * 1.5; e.x -= RUN_SPEED * dt;
    if (e.x < -30 || e.fade <= 0) G.ent = null;
  }
  if (G.mode === 'decide' && habitOn(S, kindOf(G.event))) {
    G.wait += dt;
    if (G.wait > AUTO_DELAY) { const p = aiPick(); if (p && G.mode === 'decide') choose(p.c, p.it); }
  }
  for (const k of ['lunge', 'hurt', 'foeHit', 'glow']) G.anim[k] = Math.max(0, G.anim[k] - dt * 2);
  updateCombat(dt);
  // nothing to decide: carry on living
  if (G.mode === 'decide' && !G.event) { G.mode = 'live'; G.ent = null; }
  const R = G.roll;
  if (R) {
    if (R.wait && G.S.auto) R.wait = false;
    if (!R.wait) R.t += dt;
    if (R.t >= R.dur && !R.done) {
      R.done = true;
      afterRoll(R.win); eventExp(G.event, R.a, R); sfx(R.win ? 'win' : 'lose'); tally(R.win ? 'rollWin' : 'rollLose'); if (R.res.v >= R.n) tally('maxRoll'); if (R.res.v <= 1) tally('minRoll'); if (R.it) tally('diceItem'); if (R.n === 100 && R.res.v >= 100) tally('hundred'); most('bigTotal', R.total); endAct(R.win); learnFromRoll(R.stat, R.win, !!(R.a.fight || G.event?.def?.fight));
      try { navigator.vibrate?.(R.win ? 25 : [40, 60, 40]); } catch (e) {}
      if (isFight(G.event, R.a)) fightResult(R.win);
      if (R.win) {
        if (R.stat === 'body' && !G.fight) { G.anim.lunge = 1; G.anim.foeHit = 1; }
        // a fight: the blow lands, and the foe falls only when its health runs out
        if (isFight(G.event, R.a) && !strike(R)) { counter(R); G.event.round = nextRound(R.a); R.a = { ...R.a, keep: true }; }
        else R.a.win(R.total);
      }
      // a hurt foe hits back: you lose health and the fight goes on, unless you are close to falling
      else if (isFight(G.event, R.a) && G.event.round && foeHits(R)) { R.a = { ...R.a, keep: true }; }
      else R.a.lose?.(R.total);
      sayResult(); // what came of your answer joins the chat
      G.hooks.ui();
    }
    if (R.t > R.dur + RESULT_TIME) { G.roll = null; finish(R.a); }
  }
}

let T = 0;
function render(dt, realDt) {
  const title = G.mode === 'title', scene = title ? 'city' : currentScene();
  lx.setTransform(RES, 0, 0, RES, 0, 0); lx.imageSmoothingEnabled = false;
  updateStory(realDt, dt);
  drawBackdrop(lx, G.S.walked, T, scene, realDt);
  if (!title && !G.cut) {
    if (G.ent) drawEntity(lx, G.ent, T);
    drawHero(lx, T, G.mode === 'live');
    drawStory(lx, T); drawFoeBar(lx);
    drawSparks(lx, dt);
  }
  drawWeather(lx, realDt, T, scene);
  if (!title) { if (G.cut) drawCut(lx, T); else if (G.mode === 'decide' || G.mode === 'rolling') drawStage(lx, T); drawVs(lx); }
  drawRollPixels(lx);
  sx.imageSmoothingEnabled = false;
  const sh = (G.anim.shake || 0) * 6, ox = sh ? Math.round((Math.random() - 0.5) * sh) : 0, oy = sh ? Math.round((Math.random() - 0.5) * sh) : 0;
  if (sh) { sx.fillStyle = '#05070f'; sx.fillRect(0, 0, W * ZOOM, H * ZOOM); }
  sx.drawImage(low, ox, oy, W * ZOOM, H * ZOOM);
  drawFlash(sx, dt, W * ZOOM, H * ZOOM); drawFoeText(sx);
  drawFloats(sx, dt);
  drawCutText(sx);
  drawStoryText();
  drawVsText(sx);
  drawRollText(sx);
  G.hooks.roll?.(rollWords());
}

export function start(canvas) {
  sx = canvas.getContext('2d');
  let last = performance.now();
  const frame = now => {
    const realDt = Math.min(0.05, (now - last) / 1000); last = now;
    const dt = realDt * (G.mode === 'title' ? 1 : G.S.speed); T += dt;
    // at high speed, step the world in small slices so nothing is skipped
    const n = Math.max(1, Math.ceil(dt / 0.06));
    // a popup (items, bag, menu, guide) pauses the life
    G.paused = !!document.querySelector?.('.modal.on');
    if (!G.paused && !tickCut(realDt)) for (let i = 0; i < n; i++) update(dt / n);
    if (!G.paused) G.hooks.queue?.();
    render(dt, realDt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(t => { last = t; frame(t); });
}

// ---- rolling by hand ----
G.handRoll = (() => { try { return localStorage.getItem('jadecircuit.handroll') === '1'; } catch (e) { return false; } })();
export function setHandRoll(on) { G.handRoll = !!on; try { localStorage.setItem('jadecircuit.handroll', on ? '1' : '0'); } catch (e) {} if (!on && G.roll?.wait) rollNow(); }
export function rollNow() { const R = G.roll; if (!R || !R.wait) return; R.wait = false; sfx('dice'); G.hooks.ui(); }
useExpKind(kindOf);

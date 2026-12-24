// The page around the canvas: the character sheet, the event card, items, forge and pace.
import { G, say } from './state.js';
import { DICE, DIE_COST } from './config.js';
import { ITEMS } from './items.js';
import { chance } from './dice.js';
import { choicesFor } from './map.js';
import { lifespan, lifeStage, title, statBonus, STAT_NAMES, STAGE_NAMES, useInstant } from './status.js';
import { PATHS, FORMS } from './paths.js';
import { SKILLS } from './skills.js';
import { choose, restart } from './game.js';
import { esc } from './util.js';

const $ = id => document.getElementById(id);
const pct = p => Math.round(p * 100) + '%';

export function refreshTop() {
  const S = G.S, L = lifespan();
  $('name').textContent = S.name;
  $('age').textContent = Math.floor(S.age);
  $('span').textContent = L;
  $('agebar').style.width = Math.min(100, 100 * S.age / L) + '%';
  $('hpbar').style.width = S.health + '%'; $('hptxt').textContent = Math.round(S.health);
  $('jade').textContent = S.jade;
}

export function refresh() {
  const S = G.S, ev = G.event;
  refreshTop();
  $('title').textContent = title() + ' · ' + STAGE_NAMES[lifeStage()];
  $('path').textContent = PATHS[S.path].name + (S.form !== 'human' ? ' · ' + FORMS[S.form].name : '');
  $('stats').innerHTML = Object.keys(STAT_NAMES).map(k =>
    '<div class="st"><span>' + STAT_NAMES[k] + '</span><b>' + S.stats[k] + '</b><i style="width:' + S.stats[k] + '%"></i><small>+' + statBonus(k) + ' to rolls</small></div>').join('');
  $('sick').textContent = S.sick.length ? S.sick.map(x => x.name + ' (−' + x.years + ' yrs)').join(', ') : 'None';
  $('skills').textContent = S.skills.length ? S.skills.map(id => SKILLS[id].name).join(', ') : 'None yet';

  if (ev && (G.mode === 'decide' || G.mode === 'rolling')) {
    $('encTitle').textContent = ev.title;
    $('encText').textContent = ev.text;
    const n = DICE[S.die];
    $('acts').innerHTML = choicesFor(ev).map((c, i) => {
      const ok = !c.need || c.need(S), b = statBonus(c.stat), p = chance(n, S.sel, c.T - b);
      const odds = c.T > 0 ? (c.stat ? STAT_NAMES[c.stat] + ' +' + b + ' · ' : 'Luck · ') + 'need ' + c.T + ' · <em class="' + (p < 0.4 ? 'low' : '') + '">' + pct(p) + '</em> · ' : '';
      return '<button data-i="' + i + '"' + (G.mode !== 'decide' || !ok ? ' disabled' : '') + '>' + esc(c.label) + '<span>' + odds + esc(c.info || '') + '</span></button>';
    }).join('');
  } else if (G.mode === 'dead') {
    $('encTitle').textContent = 'The end of a life'; $('encText').textContent = 'Your story is written.'; $('acts').innerHTML = '';
  } else {
    $('encTitle').textContent = 'Life goes on';
    $('encText').textContent = 'The years pass in rain and neon. Something will happen soon.';
    $('acts').innerHTML = '';
  }

  $('bag').innerHTML = Object.keys(ITEMS).map(k => {
    const I = ITEMS[k], off = S.bag[k] <= 0 || G.mode === 'rolling' || G.mode === 'dead';
    return '<button data-k="' + k + '" class="' + (S.sel === k ? 'sel' : '') + '"' + (off ? ' disabled' : '') + '>' +
      esc(I.name) + ' ×' + S.bag[k] + '<small>' + esc(I.desc) + '</small></button>';
  }).join('');

  $('ladder').innerHTML = DICE.map((d, i) => '<span class="' + (i <= S.die ? 'have' : '') + '">d' + d + '</span>').join('');
  const nd = S.die + 1;
  $('upDie').textContent = nd < DICE.length ? 'Upgrade to d' + DICE[nd] + ' · ' + DIE_COST[nd] + ' jade' : 'Die is at d100';
  $('upDie').disabled = nd >= DICE.length || S.jade < DIE_COST[nd] || G.mode === 'dead';
  $('auto').textContent = 'Auto decide: ' + (S.auto ? 'on' : 'off'); $('auto').classList.toggle('on', S.auto);
  $('spd').textContent = 'Speed ' + S.speed + 'x';
}

export function refreshLog() { $('log').innerHTML = G.S.log.map(t => '<li>' + esc(t) + '</li>').join(''); }

function showDeath(text) {
  const S = G.S;
  $('overtitle').textContent = S.ending ? 'Ascended' : 'Here lies ' + S.name;
  $('overtxt').textContent = text + ' You lived ' + Math.floor(S.age) + ' years as a ' + title().toLowerCase() + '. Your longest life so far: ' + G.best + ' years.';
  $('story').innerHTML = S.story.slice(-12).map(t => '<li>' + esc(t) + '</li>').join('');
  $('over').classList.add('on');
}

let lastRoll = '';
function showRoll(w) {
  const key = w ? w.head + w.note + w.res : '';
  if (key === lastRoll) return;
  lastRoll = key;
  $('rollbox').classList.toggle('on', !!w);
  if (!w) return;
  $('rollHead').textContent = w.head; $('rollNote').textContent = w.note; $('rollRes').textContent = w.res;
  $('rollRes').className = w.win ? 'win' : 'miss';
}

export function initUI() {
  G.hooks.roll = showRoll;
  G.hooks.ui = refresh; G.hooks.log = refreshLog; G.hooks.dead = showDeath; G.hooks.tick = refreshTop;
  $('acts').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !G.event) return;
    const c = choicesFor()[+b.dataset.i]; if (c) choose(c, G.S.sel);
  });
  $('bag').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (ITEMS[k]?.instant) { useInstant(k); return; }
    G.S.sel = G.S.sel === k ? null : k; refresh();
  });
  $('upDie').addEventListener('click', () => {
    const S = G.S, nd = S.die + 1;
    if (nd < DICE.length && S.jade >= DIE_COST[nd]) { S.jade -= DIE_COST[nd]; S.die = nd; say('Your fate grows: your die is now a d' + DICE[nd] + '.'); refresh(); }
  });
  $('auto').addEventListener('click', () => { G.S.auto = !G.S.auto; refresh(); });
  $('spd').addEventListener('click', () => { G.S.speed = G.S.speed >= 4 ? 1 : G.S.speed * 2; refresh(); });
  $('again').addEventListener('click', () => { $('over').classList.remove('on'); restart(); });
}

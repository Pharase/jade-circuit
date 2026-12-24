// The page around the canvas: stats, choices, items, forge and pace buttons.
import { G, stage, die, li, say } from './state.js';
import { DICE, DIE_COST, BAL } from './config.js';
import { ITEMS } from './items.js';
import { chance } from './dice.js';
import { actionsFor } from './map.js';
import { useInstant } from './status.js';
import { choose, restart } from './game.js';
import { esc } from './util.js';

const $ = id => document.getElementById(id);
const pct = p => Math.round(p * 100) + '%';

export function refresh() {
  const S = G.S, e = G.ent;
  $('hpbar').style.width = (100 * S.hp / S.maxHp) + '%'; $('hptxt').textContent = S.hp + '/' + S.maxHp;
  $('jade').textContent = S.jade; $('dietxt').textContent = 'd' + die(); $('stage').textContent = stage();
  $('dist').textContent = li(); $('best').textContent = G.best;

  if (e && (G.mode === 'decide' || G.mode === 'rolling')) {
    $('encTitle').textContent = e.name + (e.type === 'fight' ? ' · HP ' + Math.max(0, e.hp) + ' · guard ' + e.guard : '');
    $('encText').textContent = e.line;
    const n = die();
    $('acts').innerHTML = actionsFor(e).map((a, i) => {
      const ok = !a.need || a.need(), p = chance(n, S.sel, a.T);
      return '<button data-i="' + i + '"' + (G.mode !== 'decide' || !ok ? ' disabled' : '') + '>' + esc(a.label) +
        '<span>' + (a.T > 0 ? 'Need ' + a.T + '+ · <em class="' + (p < 0.4 ? 'low' : '') + '">' + pct(p) + '</em> · ' : '') + esc(a.info) + '</span></button>';
    }).join('');
  } else {
    $('encTitle').textContent = G.mode === 'dead' ? 'Fallen' : 'On the road';
    $('encText').textContent = G.mode === 'dead' ? 'The run is over.' : 'The wanderer runs through the rain. Something waits ahead.';
    $('acts').innerHTML = '';
  }

  $('bag').innerHTML = Object.keys(ITEMS).map(k => {
    const I = ITEMS[k], off = S.bag[k] <= 0 || G.mode === 'rolling' || G.mode === 'dead';
    return '<button data-k="' + k + '" class="' + (S.sel === k ? 'sel' : '') + '"' + (off ? ' disabled' : '') + ' title="' + esc(I.desc) + '">' +
      esc(I.name) + ' ×' + S.bag[k] + '<small>' + esc(I.desc) + '</small></button>';
  }).join('');

  $('ladder').innerHTML = DICE.map((d, i) => '<span class="' + (i <= S.die ? 'have' : '') + '">d' + d + '</span>').join('');
  const nd = S.die + 1;
  $('upDie').textContent = nd < DICE.length ? 'Upgrade to d' + DICE[nd] + ' · ' + DIE_COST[nd] + ' jade' : 'Die is at d100';
  $('upDie').disabled = nd >= DICE.length || S.jade < DIE_COST[nd] || G.mode === 'dead';
  const bc = BAL.bodyCost(S.body);
  $('upBody').textContent = 'Temper body +' + BAL.bodyHp + ' HP · ' + bc + ' jade';
  $('upBody').disabled = S.jade < bc || G.mode === 'dead';
  $('auto').textContent = 'Auto decide: ' + (S.auto ? 'on' : 'off'); $('auto').classList.toggle('on', S.auto);
  $('spd').textContent = 'Speed ' + S.speed + 'x';
}

export function refreshLog() { $('log').innerHTML = G.S.log.map(t => '<li>' + esc(t) + '</li>').join(''); }

function showDeath() {
  $('overtxt').textContent = 'You ran ' + li() + ' li and reached stage ' + stage() + ' with a d' + die() + '. Your best is ' + G.best + ' li.';
  $('over').classList.add('on');
}

export function initUI() {
  G.hooks.ui = refresh; G.hooks.log = refreshLog; G.hooks.dead = showDeath;
  G.hooks.dist = d => { $('dist').textContent = d; };
  $('acts').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || !G.ent) return;
    const a = actionsFor(G.ent)[+b.dataset.i]; if (a) choose(a, G.S.sel);
  });
  $('bag').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (ITEMS[k]?.instant) { useInstant(k); return; }
    G.S.sel = G.S.sel === k ? null : k; refresh();
  });
  $('upDie').addEventListener('click', () => {
    const S = G.S, nd = S.die + 1;
    if (nd < DICE.length && S.jade >= DIE_COST[nd]) { S.jade -= DIE_COST[nd]; S.die = nd; say('The forge reshapes your die into a d' + DICE[nd] + '.'); refresh(); }
  });
  $('upBody').addEventListener('click', () => {
    const S = G.S, c = BAL.bodyCost(S.body);
    if (S.jade >= c) { S.jade -= c; S.body++; S.maxHp += BAL.bodyHp; S.hp += BAL.bodyHp; say('Your body hardens. Max HP is now ' + S.maxHp + '.'); refresh(); }
  });
  $('auto').addEventListener('click', () => { G.S.auto = !G.S.auto; refresh(); });
  $('spd').addEventListener('click', () => { G.S.speed = G.S.speed >= 3 ? 1 : G.S.speed + 1; refresh(); });
  $('again').addEventListener('click', () => { $('over').classList.remove('on'); restart(); });
}

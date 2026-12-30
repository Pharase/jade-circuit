// The page around the canvas: title page, guide, achievements, character sheet, event card,
// items, martial arts, weapons, money, fate die and pace.
import { standing, virtue } from './karma.js';
import { G, randomName, say } from './state.js';
import { DICE, DIE_COST, VERSION } from './config.js';
import { ITEMS } from './items.js';
import { chance, scaleB } from './dice.js';
import { rollDie } from './curses.js';
import { choicesFor, dieScale } from './map.js';
import { pastNatural, lifespan, lifeStage, title, statBonus, STAT_NAMES, STAGE_NAMES, useInstant, equip, deposit, withdraw, quitJob } from './status.js';
import { PATHS, FORMS } from './paths.js';
import { SKILLS } from './skills.js';
import { SPECIES, speciesName, BIRTH, rollBirth } from './species.js';
import { SCHOOLS, comprehension, grade } from './skills.js';
import { CURSES } from './curses.js';
import { DREAMS } from './dreams.js';
import { KINDS, TRAITS, persona } from './habits.js';
import { TYPES, personalityOf } from './personality.js';
import { hasMarket, hasBlack, marketStock, blackStock, buy } from './market.js';
import { power, RIVAL_PATH } from './rivals.js';
import { WEAPONS } from './weapons.js';
import { JOBS, income, upkeep } from './money.js';
import { PROMOTE_AT, jobRank, jobPay } from './jobs.js';
import { ACHIEVEMENTS } from './achievements.js';
import { currentQuest, QUESTS } from './quests.js';
import { PLACES, PLACE, REGIONS, travelCost , ZONE } from './world.js';
import { canGo, questText, questReady } from './npcs.js';
import { openNpc, goTo } from './map.js';
import { asking, typedAnswer } from './dialogue.js';
import { WAYS, startWay } from './longevity.js';
import { openEvent } from './map.js';
import { TITLES, epithet, bonusText, statCap } from './titles.js';
import { QI_TYPES, qiTypes } from './skills.js';
import { morph } from './morph.js';
import { boardOn, boardName, setBoardName, topLives } from './scoreboard.js';
import { SOUND, setSound, sfx, music, unlock , nowPlaying } from './audio.js';
import { ACTIONS, canAct, doAction, setEvents, energyLeft } from './actions.js';
import { tower, towerDone, nextMilestone, kindOf, floorLevel, floorMonster, FLOORS } from './tower.js';
import { MONSTERS } from './monsters.js';
const L0 = x => L(x);
import { level, realmOf, levelNeed, statNeed, spendPoint, energyMax } from './growth.js';
import { EVENTS as ALL_EVENTS } from './events/index.js';
setEvents(ALL_EVENTS);
import { PERKS, perkText, perkRoll } from './species.js';
// a species' strengths (+) and weaknesses (−), one line each
// when chance picks the blood (Monster), one line for each kind it can be: its best strength and its worst weakness
const chanceRows = kinds => '<span class="perks chance">' + kinds.filter(k => PERKS[k]).map(k => '<span class="perk"><b>' + T(SPECIES[k].name) + '</b> <i class="up">+ ' + T(PERKS[k].adv[0].name) + '</i> <i class="down">− ' + T(PERKS[k].dis[0].name) + '</i></span>').join('') + '</span>';
const perkRows = (k, short) => { const P = PERKS[k]; if (!P) return ''; const row = (p, good) => '<span class="perk ' + (good ? 'up' : 'down') + '">' + (good ? '+ ' : '− ') + T(short ? p.name : perkText(p)) + '</span>';
  return '<span class="perks">' + P.adv.map(p => row(p, true)).join('') + P.dis.map(p => row(p, false)).join('') + '</span>'; };
import { eclipse, eclipseRank, ECLIPSE } from './events/eclipse.js';
import { iconBox, rareName, rarityOf } from './icons.js';
import { drawDoll } from './actors.js';
import { gearBonus } from './inventory.js';
import { beltCount, beltable } from './inventory.js';
import { INV, SLOTS, RIGHT, INV_MAX, invCount, itemInfo, sellPrice, use, wear, unwear, sell, fixGear, beltPut, beltOff, onBelt } from './inventory.js';
import { choose, newLife, continueLife, toTitle , setHandRoll, rollNow } from './game.js';
import { hasSave, anySave, loadSave, save } from './save.js';
import { L, UI, LANGS, GUIDE, getLang, setLang, cat, b } from './i18n.js';
import { esc } from './util.js';
import { setList, fit, fitLine, turn, first } from './pager.js';
import { skipCut } from './cutscene.js';

const $ = id => document.getElementById(id);
// write HTML into a part of the page, keeping the buttons already there (see morph.js)
const htm = id => ({ set innerHTML(v) { morph(document.getElementById(id), v); } });
const T = x => esc(L(x));
const pct = p => Math.round(p * 100) + '%';
let pickedSpecies = 'human';

// ---- language ----
function applyLang() {
  document.documentElement.lang = getLang();
  document.documentElement.classList.toggle('th', getLang() === 'th');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = L(UI[el.dataset.i18n]); });
  for (const id of ['langs', 'langs2']) $(id).innerHTML = Object.entries(LANGS).map(([k, v]) => '<button data-lang="' + k + '" class="' + (k === getLang() ? 'on' : '') + '">' + v + '</button>').join('');
  setList('guideText', L(GUIDE).split(/(?=<h4>)/).filter(x => x.trim()));
  renderTitle();
  refresh(); refreshLog();
}

// ---- title page ----
function renderTitle() {
  // Continue: the saved life if it is still going; if it has ended, Continue starts a new life
  $('contBox').style.display = anySave() ? '' : 'none';
  { const p = $('contBox').querySelector?.('p'); if (p) p.textContent = L(hasSave() ? UI.savedLife : UI.savedDead); }
  if (!BIRTH[pickedSpecies]) pickedSpecies = 'human';
  drawBirth();
  const box = document.querySelector('.tbox');
  if (box) fit(box, ['speciesBox']); else requestAnimationFrame?.(() => fit(document.querySelector('.tbox'), ['speciesBox']));
}
// the seven birth groups; some of them let chance pick your blood
function drawBirth() {
  setList('speciesBox', Object.entries(BIRTH).map(([k, s]) =>
    '<button type="button" data-sp="' + k + '" class="' + (k === pickedSpecies ? 'on' : '') + '" aria-pressed="' + (k === pickedSpecies) + '"><b>' + T(s.name) + (s.roll.length > 1 ? ' 🎲' : '') + '</b><small>' + T(s.desc) + '</small></button>'), '', 8);
  if ($('birthDesc')) { const g = BIRTH[pickedSpecies], cnt = {}; (g?.roll || []).forEach(k => cnt[k] = (cnt[k] || 0) + 1); const top = Object.entries(cnt).sort((x, y) => y[1] - x[1]), one = top.length && (top.length === 1 || top[0][1] > top[1][1]) ? top[0][0] : null; htm('birthDesc').innerHTML = T(g?.desc || '') + (one ? perkRows(one, true) : chanceRows(top.map(([k]) => k))); }
}
function showTitle(on) { $('title').classList.toggle('on', on); if (on) renderTitle(); }

// ---- the top bar, every frame or so ----
// chill 120 BPM by default; 180 BPM when you face a foe, or when your health is under 60%
function pickMusic(S = G.S) {
  const facing = G.foe && G.event && G.foe.ev === G.event && G.foe.hp > 0, low = G.mode !== 'title' && G.mode !== 'dead' && S.health < 60;
  music(G.mode === 'title' ? 'title' : facing && G.foe.boss ? 'boss' : facing || low ? 'fight' : S.tower?.inside ? 'tower' : PLACE[S.place]?.region || 'plains');
}
export function refreshTop() {
  const S = G.S, Ls = lifespan();
  pickMusic(S);
  $('name').textContent = S.name;
  $('age').textContent = Math.floor(S.age);
  $('span').textContent = Ls === Infinity ? '∞' : Ls;
  if ($('ageLbl')) $('ageLbl').textContent = L(UI.age) + (G.best ? ' · ' + L(UI.record) + ' ' + G.best : '');
  $('agebar').style.width = (Ls === Infinity ? 0 : Math.min(100, 100 * S.age / Ls)) + '%';
  $('hpbar').style.width = S.health + '%'; $('hptxt').textContent = Math.round(S.health);
  $('cobar').style.width = S.corruption + '%'; $('cotxt').textContent = Math.round(S.corruption);
  $('darkDot').classList.toggle('on', S.corruption >= 50);
  $('playBadge').classList.toggle('on', tab !== 'play' && G.mode === 'decide');
  $('jade').textContent = S.jade;
}

export function refresh() {
  const S = G.S, ev = G.event;
  showTitle(G.mode === 'title');
  // the tune follows where you are; the tower and the title screen have their own
    pickMusic();
  $('musicBtn').textContent = L(UI.musicH) + ': ' + L(SOUND.music ? UI.onH : UI.offH) + (SOUND.music && nowPlaying() ? ' · ' + nowPlaying() : ''); $('fxBtn').textContent = L(UI.fxH) + ': ' + L(SOUND.fx ? UI.onH : UI.offH); $('handBtn').textContent = L(UI.handRollH) + ': ' + L(G.handRoll ? UI.onH : UI.offH);
  if (ev?.id !== lastEv) { lastEv = ev?.id; first('acts'); }
  if (G.mode === 'title') return;
  refreshTop();
  // next to the name: your newest title (ฉายา), or what you are; species and stage live in ตัวฉัน
  $('titleTxt').textContent = L(epithet(S) || title());
  const kindsNow = [S.species, ...(S.traits || [])].filter(k => SPECIES[k]);
  const tt = (S.titles || []).filter(id => TITLES[id]);
  htm('kindTags').innerHTML = '<button class="tag tbtn" id="titlesBtn">' + T(UI.titlesH) + ' ' + tt.length + '</button>' + [...kindsNow.map(k => '<span class="tag kind">' + T(SPECIES[k].name) + '</span>'), (() => { const st = standing(S); return '<span class="tag" title="' + T(UI.virtueH) + '" style="color:' + st[3] + ';border-color:' + st[3] + '">⚖ ' + T(st[2]) + ' ' + (virtue(S) > 0 ? '+' : '') + virtue(S) + '</span>'; })(), S.form !== 'human' ? '<span class="tag dark">' + T(FORMS[S.form].name) + '</span>' : ''].join('') + tt.slice(-2).reverse().map(id => '<span class="tag title">' + T(TITLES[id].name) + '</span>').join('');
  htm('titleList').innerHTML = Object.entries(TITLES).sort(([a], [c]) => tt.includes(c) - tt.includes(a)).map(([id, X]) => '<div class="it' + (tt.includes(id) ? ' on' : ' off') + '"><p><b>' + T(X.name) + '</b><small>' + T(bonusText(X)) + '</small></p></div>').join('');
  $('path').textContent = L(PATHS[S.path].name) + (S.form !== 'human' ? ' · ' + L(FORMS[S.form].name) : '');
  const q = currentQuest(S);
  $('questTxt2').textContent = q ? L(q.goal) : '—';
  const steps = (QUESTS[S.path] || []).length;
  $('questStep2').textContent = steps ? Math.min(S.quest + 1, steps) + '/' + steps : '';
  $('questBox2').classList.toggle('open', questOpen);
  $('qhudTxt').textContent = q ? L(q.goal) + (steps ? ' · ' + $('questStep2').textContent : '') + (S.npcQ.length ? ' · +' + S.npcQ.length : '') : '';
  $('qhud').classList.toggle('on', !!q && G.mode !== 'dead' && !G.roll);
  refreshWorld();
  for (const k of Object.keys(STAT_NAMES)) S.stats[k] ??= 0;
  { const lv = level(S), pts = S.points || 0;
    htm('lvlBox').innerHTML = ('<span class="tag lvtag" style="--xp:' + Math.min(100, (S.exp || 0) / levelNeed(lv) * 100) + '%"><b>' + T(UI.lvlH) + ' ' + lv + '</b> ' + T(realmOf(lv)) + (pts ? ' <em>+' + pts + '</em>' : '') + '</span>'); }
  htm('stats').innerHTML = Object.keys(STAT_NAMES).map(k =>
    '<div class="st' + ((S.points || 0) > 0 && S.stats[k] < statCap(S, k) ? ' hasplus' : '') + '"><span>' + T(STAT_NAMES[k]) + '</span><b>' + S.stats[k] + '<em>/' + statCap(S, k) + '</em></b><i style="width:' + Math.min(100, S.stats[k] / statCap(S, k) * 100) + '%"></i><small>' + (v => (v < 0 ? '' : '+') + v)(scaleB(statBonus(k), S)) + '</small><u style="width:' + Math.min(100, ((S.xp?.[k] || 0) / statNeed(S.stats[k])) * 100) + '%"></u>' + ((S.points || 0) > 0 && S.stats[k] < statCap(S, k) ? '<button class="plus" data-plus="' + k + '" aria-label="+1">+</button>' : '') + '</div>').join('');
  htm('kindInfo').innerHTML = kindsNow.map(k => '<p class="kv"><b>' + T(SPECIES[k].name) + '</b>: ' + T(SPECIES[k].desc || '') + '</p>' + perkRows(k)).join('');
  htm('statInfo').innerHTML = Object.keys(STAT_NAMES).map(k => { const tot = statBonus(k), fromS = Math.floor(S.stats[k] / 10), fromG = gearBonus(S, k) + (WEAPONS[S.weapon]?.bonus?.[k] || 0), fromB = perkRoll(S, k), fromA = tot - fromS - fromG - fromB, sg = n => (n < 0 ? '− ' + -n : '+ ' + n);
    return '<p class="kv"><b>' + T(STAT_NAMES[k]) + ' ' + S.stats[k] + '/' + statCap(S, k) + '</b>: ' + sg(tot) + ' = ' + fromS + ' ' + T(UI.fromStat) + ' ' + sg(fromG) + ' ' + T(UI.fromGear) + ' ' + sg(fromA) + ' ' + T(UI.fromArts) + (fromB ? ' ' + sg(fromB) + ' ' + T(UI.fromBlood) : '') + (Math.abs(dieScale(S) - 1) > 0.01 ? ' → ×' + dieScale(S).toFixed(1) + ' = ' + sg(scaleB(tot, S)) : '') + '</p>'; }).join('');
  $('sick').textContent = S.sick.length ? S.sick.map(x => L(x.name) + ' (−' + x.years + ')').join(', ') : L(UI.none);

  if (ev && (G.mode === 'decide' || G.mode === 'rolling')) {
    $('encTitle').textContent = L(ev.title);
    $('encSit').textContent = situation(ev); $('acts').classList.toggle('one', choicesFor(ev).length < 2);
    $('encText').textContent = L(ev.text);
    const n = DICE[S.die];
    setList('acts', choicesFor(ev).map((c, i) => {
      // a choice shows only what it asks of you: the stat it rolls on, and the jade it costs. No hint of the result.
      const ok = !c.need || c.need(S);
      const roll = c.T > 0 ? T(UI.rollWord).replace('{s}', c.stat ? T(STAT_NAMES[c.stat]) : T(UI.luck)) : '';
      const cost = (L(c.info || '').match(/(\d[\d,]*)\s*(jade|หยก)/) || [])[1];
      const needs = [roll, cost ? cost + ' ' + T(UI.jade) : ''].filter(Boolean).join(' · ');
      return '<button data-i="' + i + '"' + (G.mode !== 'decide' || !ok ? ' disabled' : '') + '>' + T(c.label) + (needs ? '<span>' + needs + '</span>' : '') + '</button>';
    }));
    const ask = G.mode === 'decide' && asking(ev);
    if (!!$('askBox').hidden === ask) { $('askBox').hidden = !ask; if (ask) $('askIn').value = ''; }
    $('askIn').placeholder = L(UI.typeHere); $('askBtn').textContent = L(UI.sayIt);
  } else if (G.mode === 'dead') {
    $('askBox').hidden = true;
    $('encTitle').textContent = L(UI.endOfLife); $('encSit').textContent = situation(null); $('encText').textContent = L(UI.storyWritten); setList('acts', []);
  } else {
    $('askBox').hidden = true;
    $('encTitle').textContent = L(UI.lifeGoesOn); $('encSit').textContent = situation(null); $('encText').textContent = L(UI.yearsPass); setList('acts', []);
  }

  // dice items: one button in the Play tab, the full list in a popup that pauses the game
  const owned = Object.keys(ITEMS).filter(k => S.bag[k] > 0), nItems = owned.reduce((n, k) => n + S.bag[k], 0);
  // the medicine pouch on the Play tab: five small boxes, tap one to use it (a dice item is used on your next roll)
  fixGear(S);
  if (S.sel && !(S.belt.includes(S.sel) && S.bag[S.sel] > 0)) S.sel = null;
  const offB = G.mode === 'rolling' || G.mode === 'dead';
  // the Tower of World's End, in World › Tower
  { const TW = tower(S), f = TW.floor + 1, done = towerDone(S), M = nextMilestone(S), en = Math.max(0, energyLeft(S)), q = G.queue?.some(x => x.key === 'act:tower');
    const kind = done ? '' : kindOf(f), my = level(S), FL = floorLevel(f), mon = kind === 'fight' || kind === 'warden' ? MONSTERS[floorMonster(f)]?.name : null;
    htm('towerBox').innerHTML = '<p class="kv"><b>' + T(UI.towerFloor) + ' ' + Math.min(TW.floor, FLOORS) + ' / ' + FLOORS + '</b></p><i class="xpbar"><i style="width:' + (TW.floor / FLOORS * 100) + '%"></i></i>'
      + (done ? '<p class="note">' + T(UI.towerDoneH) + '</p>' : '<p class="note">' + T(UI.towerNext) + ' ' + f + ': ' + T(UI['tower_' + kind]) + (mon ? ' · ' + T(mon) : '') + ' · ' + T(UI.lvlH) + ' ' + FL + ' (' + T(UI.youLv) + ' ' + my + ')</p>')
      + (M ? '<p class="note">' + T(UI.towerPrize) + ' ' + M.floor + ': ' + T(M.text) + '</p>' : '');
    $('towerBtn').textContent = L0(TW.inside ? UI.towerInside : q ? UI.inQueueShort : done ? UI.towerDoneH : UI.towerClimb) + (done || q || TW.inside ? '' : ' ⚡1');
    $('towerBtn').disabled = !q && (done || !canAct('tower', S)); $('towerBtn').classList.toggle('queued', !!q); }
  // your own actions: five buttons and the energy left this year
  { const en = Math.max(0, energyLeft(S));
    htm('actRow').innerHTML = '<span class="energy' + (en > 0 ? '' : ' empty') + '" title="' + T(en > 0 ? UI.actsH : UI.noEnergy) + '">⚡<b>' + en + '</b><small>/' + energyMax(S) + '</small></span>' + Object.entries(ACTIONS).filter(([k, A]) => A.row !== false && (!A.hideOff || A.ok(S) || G.queue?.some(x => x.key === 'act:' + k))).map(([k, A]) => { const q = G.queue?.some(x => x.key === 'act:' + k), ok = canAct(k, S);
      return '<button data-act="' + k + '" class="' + (q ? 'queued' : '') + '"' + (ok || q ? '' : ' disabled') + ' title="' + T(en > 0 ? A.info : UI.noEnergy) + '"><i>' + A.icon + '</i>' + T(A.name) + (q ? '<small>' + T(UI.inQueueShort) + '</small>' : '') + '</button>'; }).join(''); }
  htm('bag').innerHTML = '<div class="pouch"><span class="plabel">' + T(UI.beltTitle) + '</span>' + S.belt.map((id, i) => { const n = id ? beltCount(S, id) : 0, tier = INV[id]?.tier || ITEMS[id]?.tier;
    return '<button class="pslot' + (n && S.sel === id ? ' sel' : '') + (n ? '' : ' empty') + '" data-bslot="' + i + '"' + (offB && n ? ' disabled' : '') + ' title="' + (n ? T(INV[id]?.name || ITEMS[id].name) : '') + '">' + iconBox(n ? id : null, tier) + (n ? '<em>' + n + '</em>' : '<i>+</i>') + '</button>'; }).join('') + '</div>' +
    (S.sel && ITEMS[S.sel] ? '<p class="psel">✓ ' + T(ITEMS[S.sel].name) + ': ' + T(ITEMS[S.sel].desc) + '</p>' : '');
  htm('bagList').innerHTML = owned.map(k => {
    const I = ITEMS[k], off = G.mode === 'rolling' || G.mode === 'dead';
    return '<button data-k="' + k + '" class="' + (S.sel === k ? 'sel' : '') + '"' + (off ? ' disabled' : '') + '>' + iconBox(k, I.tier) + rareName(T(I.name), I.tier) + ' ×' + S.bag[k] + '<small>' + T(I.desc) + '</small></button>';
  }).join('') || '<p class="sub">' + T(UI.none2) + '</p>';
  $('lastLog').textContent = G.queue?.length ? L(UI.queued) + ': ' + G.queue.map(q => L(q.what)).join(', ') : (S.log[0] ? L(S.log[0]) : L(UI.yearsPass));
  setList('habitBox', Object.keys(KINDS).map(k => { const on = S.auto || (S.habits || {})[k] === 'auto'; return '<div class="hab"><span>' + T(KINDS[k]) + '</span><button data-hab="' + k + '" class="' + (on ? 'on' : '') + '"' + (S.auto ? ' disabled' : '') + '>' + T(on ? UI.autoW : UI.manual) + '</button></div>'; }));
  const P = persona(S);
  htm('personaBox').innerHTML = '<b>' + T(UI.personality) + ':</b> ' + personalityOf(S).map(id => '<span class="ptype">' + T(TYPES[id].name) + '</span>').join(' ') + ' <small>' + Object.keys(TRAITS).map(k => T(TRAITS[k]) + ' ' + Math.round(P[k])).join(' · ') + '</small>';
  $('sptxt').textContent = Math.round(S.spirit ?? 70); $('spbar').style.width = (S.spirit ?? 70) + '%';
  $('spbar').parentElement?.classList?.toggle?.('danger', pastNatural(S) && (S.spirit ?? 70) < 50);
  $('dreamTxt').textContent = S.dream && DREAMS[S.dream.id] ? L(DREAMS[S.dream.id].name) + ' (' + L(DREAMS[S.dream.id].desc) + ')' : L(UI.noDream);

  const qt = qiTypes(S);
  htm('qiTags').innerHTML = Object.keys(QI_TYPES).filter(k => qt[k]).map(k => '<span class="tag qi-' + k + '">' + T(QI_TYPES[k]) + ' ' + qt[k] + '</span>').join('') || '<span class="tag">' + T(UI.noQi) + '</span>';
  htm('focusBox').innerHTML = Object.keys(STAT_NAMES).map(k => '<button data-focus="' + k + '" class="' + (S.focus === k ? 'on' : '') + '">' + T(STAT_NAMES[k]) + '</button>').join('');
  const arts = Object.entries(S.skills);
  const cmp = id => { const c = comprehension(S, id); return T(grade(c)) + ' ×' + c.toFixed(1); };
  const schools = '<div class="art"><b>' + T(UI.comprehension) + '</b><small>' + Object.keys(SCHOOLS).filter(k => k !== 'kin').map(k => T(SCHOOLS[k]) + ' ' + comprehension(S, k).toFixed(1)).join(' · ') + '</small></div>';
  const curseRows = (S.curses || []).filter(id => CURSES[id]).map(id => '<div class="art curse"><b>' + T(UI.cursed) + ': ' + T(CURSES[id].name) + '</b><small>' + T(CURSES[id].desc) + '</small></div>');
  setList('artsBox', [...curseRows, schools, ...arts.map(([id, lv]) => '<div class="art"><b>' + T(SKILLS[id].name) + '</b> <span>Lv ' + lv + '/' + SKILLS[id].max + '</span><small>' + T(SKILLS[id].desc) + ' · ' + T(UI.comprehension) + ' ' + cmp(id) + ((S.insight?.[id] || 0) > 0.05 ? ' · ' + Math.round(S.insight[id] * 100) + '%' : '') + '</small></div>')]);
  const free = G.mode !== 'dead' && G.mode !== 'title';
  setList('waysBox', Object.entries(WAYS).filter(([, w]) => w.open(S) || w.where(S)).map(([k, w]) => {
    const here = w.where(S), queued = G.queue?.some(q => q.key === 'way:' + k), ok = (here && w.open(S) && free) || queued;
    return '<div class="way"><p><b>' + T(w.name) + '</b><small>' + T(w.info(S)) + (here ? '' : ' · ' + T(UI.goTo) + ' ' + T(w.whereText)) + '</small></p><button data-way="' + k + '"' + (queued ? ' class="queued"' : '') + (ok ? '' : ' disabled') + '>' + T(queued ? UI.inQueue : UI.begin2) + '</button></div>';
  }), '<p class="sub">—</p>');
  if ($('weaponBox')) setList('weaponBox', S.weapons.map(w => '<button data-w="' + w + '" class="' + (S.weapon === w ? 'on' : '') + '">' + T(WEAPONS[w].name) + '<small>' +
    (Object.entries(WEAPONS[w].bonus).map(([k, v]) => '+' + v + ' ' + L(STAT_NAMES[k])).join(' ') || '—') + '</small></button>'));

  const busy = G.mode === 'rolling' || G.mode === 'dead';
  fixGear(S);
  const worn = Object.keys(SLOTS).filter(k => S.gear[k]).length + 1;
  $('gearTxt').textContent = L(WEAPONS[S.weapon]?.name || UI.emptySlot) + ' · ' + (worn - 1) + '/4 ' + L(UI.slotsW) + ' · ' + L(UI.beltTitle) + ' ' + S.belt.filter(x => x && S.inv[x] > 0).length + '/5';
  const bon = x => Object.entries(x?.bonus || {}).map(([k, v]) => '+' + v + ' ' + L(STAT_NAMES[k])).join(' ');
  const slotRow = (label, name, info, btn) => '<div class="it"><p><b>' + T(label) + ': ' + (name ? T(name) : '<i>' + T(UI.emptySlot) + '</i>') + '</b><small>' + (info || '') + '</small></p><span>' + (btn || '') + '</span></div>';
  // the equipment screen: your character in the middle, a box for each slot around it, the belt below
  const box = (key, label, id, tier) => '<div class="eslot' + (gearSel === key ? ' sel' : '') + '" data-slot="' + key + '">' + iconBox(id, tier) + '<small>' + T(label) + '</small></div>';
  const g = k => [S.gear[k], INV[S.gear[k]]?.tier];
  htm('dollL').innerHTML = box('head', SLOTS.head, ...g('head')) + box('body', SLOTS.body, ...g('body')) + box('legs', SLOTS.legs, ...g('legs'));
  htm('dollR').innerHTML = box('right', RIGHT, S.weapon !== 'fists' ? S.weapon : null, WEAPONS[S.weapon]?.tier) + box('left', SLOTS.left, ...g('left'));
  htm('beltRow').innerHTML = S.belt.map((id, i) => { const n = id ? beltCount(S, id) : 0; return '<div class="eslot belt' + (gearSel === 'b' + i ? ' sel' : '') + '" data-slot="b' + i + '">' + iconBox(n ? id : null, INV[id]?.tier || ITEMS[id]?.tier) + (n ? '<em>' + n + '</em>' : '') + '</div>'; }).join('');
  const sel = gearSel || '', bi = sel[0] === 'b' ? +sel.slice(1) : -1;
  const info = (id, name, tier, txt, btns) => '<div class="it">' + iconBox(id, tier) + '<p><b>' + rareName(T(name), tier) + '</b><small>' + T(rarityOf(tier).name) + (txt ? ' · ' + txt : '') + '</small></p><span>' + (btns || '') + '</span></div>';
  const bId = bi >= 0 ? S.belt[bi] : null, bX = bId && (INV[bId] || ITEMS[bId]);
  htm('slotInfo').innerHTML = bi >= 0 ? (bId && beltCount(S, bId) > 0
      ? info(bId, bX.name, bX.tier, T(bX.desc) + ' ×' + beltCount(S, bId), '<button data-belt="use" data-i="' + bi + '"' + (busy ? ' disabled' : '') + '>' + T(UI.use) + '</button><button data-belt="off" data-i="' + bi + '">' + T(UI.remove) + '</button>')
      : '<p class="sub">' + T(UI.beltNote) + '</p>')
    : sel === 'right' ? info(S.weapon, WEAPONS[S.weapon].name, WEAPONS[S.weapon].tier, bon(WEAPONS[S.weapon]) || '—', '')
    : sel && S.gear[sel] ? info(S.gear[sel], INV[S.gear[sel]].name, INV[S.gear[sel]].tier, bon(INV[S.gear[sel]]), '<button data-iact="off" data-id="' + S.gear[sel] + '">' + T(UI.takeOff) + '</button>')
    : sel ? '<p class="sub">' + T(SLOTS[sel] || RIGHT) + ': ' + T(UI.emptySlot) + '</p>' : '<p class="sub">' + T(UI.tapSlot) + '</p>';
  drawDollCv();
  const beltHtml = S.belt.map((id, i) => id && S.inv[id] > 0
    ? '<div class="slot">' + iconBox(id, INV[id].tier) + '<b>' + rareName(T(INV[id].name), INV[id].tier) + ' ×' + S.inv[id] + '</b><span><button data-belt="use" data-i="' + i + '"' + (busy ? ' disabled' : '') + '>' + T(UI.use) + '</button><button data-belt="off" data-i="' + i + '">' + T(UI.remove) + '</button></span></div>'
    : '<div class="slot empty"><i>' + (i + 1) + '. ' + T(UI.emptySlot) + '</i></div>').join('');
  htm('beltQuick').innerHTML = beltHtml;
  $('invCount').textContent = L(UI.carrying) + ': ' + invCount(S) + '/' + INV_MAX;
  const have = Object.keys(INV).filter(k => S.inv[k] > 0);
  const invItems = have.map(k => {
    const I = INV[k], on = I.kind === 'gear' && S.gear[I.slot] === k;
    const act = I.kind === 'potion' ? (onBelt(S, k) ? '<button disabled>' + T(UI.onBeltW) + '</button>' : '<button data-iact="belt" data-id="' + k + '">' + T(UI.toBelt) + '</button>')
      : I.kind === 'gear' ? (on ? '<button data-iact="off" data-id="' + k + '" class="on">' + T(UI.takeOff) + '</button>' : '<button data-iact="wear" data-id="' + k + '">' + T(UI.wear) + '</button>') : '';
    return '<div class="it' + (on ? ' on' : '') + '">' + iconBox(k, I.tier) + '<p><b>' + rareName(T(I.name), I.tier) + ' ×' + S.inv[k] + '</b><small>' + T(itemInfo(k)) + '</small></p><span>' + act +
      '<button data-iact="sell" data-id="' + k + '"' + (busy ? ' disabled' : '') + '>' + T(UI.sell) + ' ' + sellPrice(k) + '</button></span></div>';
  });
  // dice items live in the bag too, and go on the belt to be used
  const diceRows = Object.keys(ITEMS).filter(k => S.bag[k] > 0).map(k => { const I = ITEMS[k];
    return '<div class="it">' + iconBox(k, I.tier) + '<p><b>' + rareName(T(I.name), I.tier) + ' ×' + S.bag[k] + '</b><small>' + T(UI.diceItem) + ' · ' + T(I.desc) + '</small></p><span>' + (onBelt(S, k) ? '<button disabled>' + T(UI.onBeltW) + '</button>' : '<button data-iact="belt" data-id="' + k + '">' + T(UI.toBelt) + '</button>') + '</span></div>'; });
  invItems.push(...diceRows);
  setList('invBox', invItems, '<p class="sub">' + T(UI.emptyPack) + '</p>');
  setList('invAll', invItems, '<p class="sub">' + T(UI.emptyPack) + '</p>');
  $('invCount2').textContent = $('invCount').textContent;
  setList('weaponAll', S.weapons.map(w => '<button data-w="' + w + '" class="wpick ' + (S.weapon === w ? 'on' : '') + '">' + iconBox(w, WEAPONS[w].tier) + rareName(T(WEAPONS[w].name), WEAPONS[w].tier) + '<small>' + (Object.entries(WEAPONS[w].bonus).map(([k, v]) => '+' + v + ' ' + L(STAT_NAMES[k])).join(' ') || '—') + '</small></button>'));
  setList('gearAll', invItems.filter((_, i) => INV[have[i]]?.kind === 'gear'), '<p class="sub">' + T(UI.noGearYet) + '</p>');
  // market buttons and the rivals page
  $('marketBtn').hidden = !hasMarket(S); $('blackBtn').hidden = !hasBlack(S);
  const you = power(S);
  setList('rivalList', (S.rivals || []).map(r => '<div class="ach' + (r.alive ? ' got' : '') + '"><b>' + esc(r.name) + ' · ' + T(SPECIES[r.species].name) + ' ' + T(RIVAL_PATH[r.path]) + '</b><small>' + (r.alive ? T(UI.alive) + ' · ' + T(r.power > you + 20 ? UI.stronger : r.power < you - 20 ? UI.weaker : UI.even) : T(UI.diedAt) + ' ' + r.died) + '</small></div>'), '<p class="sub">' + T(UI.noRivals) + '</p>');
  if (G.event?.wantTrade) { G.event.wantTrade = false; openTrade(G.event); }
  if ($('shopModal').classList.contains?.('on')) (tradeEv ? drawTrade : drawShop)();
  setList('jobList', (S.jobLog || []).slice().reverse().map(j => '<div class="ach got"><b>' + T(JOBS[j.job].name) + ' · ' + T(JOBS[j.job].ranks[Math.min(j.rank, 3)]) + '</b><small>' + T(UI.ageWord) + ' ' + j.from + '–' + (j.to ?? T(UI.now)) + '</small></div>'), '<p class="sub">' + T(UI.noJobsYet) + '</p>');
  $('jobTxt').textContent = S.job ? L(jobRank(S)) : L(UI.noJob);
  $('jobRankTxt').textContent = S.job ? L(JOBS[S.job].name) + ' · ' + (S.jobRank + 1) + '/4 · ' + jobPay(S) + ' ' + L(UI.jade) : '';
  $('jobXpRow').style.display = S.job ? '' : 'none';
  $('jobXpTxt').textContent = S.job ? (S.jobRank >= 3 ? L(UI.topRank) : Math.floor(S.jobXp) + '/' + PROMOTE_AT[S.jobRank] + ' → ' + L(JOBS[S.job].ranks[S.jobRank + 1])) : '';
  $('quitBtn').disabled = !S.job || G.mode === 'dead';
  const inc = income(S), up = upkeep(S), net = inc - up;
  $('incTxt').textContent = '+' + inc; $('upTxt').textContent = '−' + up; $('cashTxt').textContent = S.jade.toLocaleString('en-US');
  $('netTxt').textContent = (net >= 0 ? '+' : '−') + Math.abs(net); $('netTxt').className = net >= 0 ? 'pos' : 'neg';
  $('bankTxt').textContent = S.bank.toLocaleString('en-US');
  $('depBtn').disabled = S.jade < 1 || G.mode === 'dead'; $('depAllBtn').disabled = S.jade < 1 || G.mode === 'dead'; $('wdAllBtn').disabled = S.bank <= 0 || G.mode === 'dead'; $('wdBtn').disabled = S.bank <= 0 || G.mode === 'dead';

  const rd = rollDie(S);
  htm('ladder').innerHTML = DICE.map((d, i) => i === 0 && rd > 0 ? '' : '<span class="' + (i <= S.die ? 'have' : '') + (i === rd && rd !== S.die ? ' cursed' : '') + '">d' + d + '</span>').join('');
  const nd = S.die + 1;
  $('upDie').textContent = nd < DICE.length ? L(UI.upgradeTo) + ' d' + DICE[nd] + ' · ' + DIE_COST[nd] + ' ' + L(UI.jade) : L(UI.dieMax);
  $('dieReach').textContent = L(UI.dieNow) + ' d' + DICE[S.die] + (rd !== S.die ? ' (' + L(UI.cursedTo) + ' d' + DICE[rd] + ')' : '') + ' · ' + L(UI.targetsX) + ' ×' + dieScale(S).toFixed(1);
  $('upDie').disabled = nd >= DICE.length || S.jade < DIE_COST[nd] || G.mode === 'dead';
  $('auto').textContent = L(UI.allAuto) + ': ' + L(S.auto ? UI.on : UI.off); $('auto').classList.toggle('on', S.auto);
  $('spd').textContent = L(UI.speed) + ' ' + S.speed + 'x';
  fitTab();
}

// ---- where you are, who is here, where you can go ----
let goSig = '';
function refreshWorld() {
  const S = G.S, p = PLACE[S.place] || PLACE.rice_village, free = G.mode !== 'dead' && G.mode !== 'title';
  $('placeTxt').textContent = L(p.name);
  { const E = eclipse(S); $('eclipseTxt').textContent = L(cat(ECLIPSE, ': ', E.done === 'broken' ? UI.eBroken : E.done ? UI.eRules : cat(String(Math.round(E.power)), '% ', UI.eGrip), E.stance === 'member' ? cat(' · ', UI.eYou, ' ', eclipseRank(S)) : E.stance === 'foe' ? cat(' · ', UI.eFoe) : '')); }
  $('regionTxt').textContent = L(REGIONS[p.region]);
  $('talkBtn').textContent = L(UI.talkTo) + L(p.npc.name);
  $('talkBtn').disabled = !free || S.age < 3;
  const sig = [S.place, getLang(), S.age >= 12, ...PLACES.map(x => canGo(x, S) ? 1 : 0)].join();
  if (sig !== goSig) {
    goSig = sig;
    const keep = $('goSel').value;
    const groups = {};
    for (const x of PLACES) (groups[x.region] ||= []).push(x);
    htm('goSel').innerHTML = '<option value="">' + T(S.age < 12 ? UI.tooYoung : UI.pickPlace) + '</option>' + Object.entries(groups).map(([r, list]) =>
      '<optgroup label="' + T(REGIONS[r]) + '">' + list.map(x => {
        const ok = x.id !== S.place && canGo(x, S);
        return '<option value="' + x.id + '"' + (ok ? '' : ' disabled') + '>' + T(x.name) + (S.visited[x.id] ? ' ✓' : '') + (canGo(x, S) || S.age < 12 ? '' : (S.lvl || 1) < (ZONE[x.region] || 1) ? ' · ' + T(UI.lvlH) + ' ' + ZONE[x.region] : ' · ' + T(UI.locked)) + '</option>';
      }).join('') + '</optgroup>').join('');
    if (keep && PLACE[keep] && keep !== S.place && canGo(PLACE[keep], S)) $('goSel').value = keep;
  }
  const to = $('goSel').value, c = to ? travelCost(S.place, to) : null;
  $('goBtn').textContent = L(UI.travel) + (c ? ' · ' + c.jade + ' ' + L(UI.jade) : '');
  $('goBtn').disabled = !free || !c || S.jade < c.jade;
  setList('tasks', S.npcQ.map(q => {
    const r = questReady(q, S);
    return '<li class="' + (r ? 'ready' : '') + '">' + T(questText(q)) + (r ? ' · ' + T(UI.ready) : '') + '</li>';
  }), '<li class="sub">' + T(UI.noTasks) + '</li>');
  $('visitedTxt').textContent = L(UI.visited) + ': ' + Object.keys(S.visited).length + '/' + PLACES.length;
}

export function refreshLog() { setList('log', G.S.log.map(t => '<li>' + T(t) + '</li>')); fitTab(); $('lastLog').textContent = G.S.log[0] ? L(G.S.log[0]) : ''; }

// ---- the bottom nav: one panel at a time ----
let tab = 'play', lastEv = null, questOpen = false;
const TAB_LISTS = { play: ['acts'], world: ['tasks', 'rivalList'], me: ['artsBox', 'waysBox'], bag: ['invBox'], work: [], more: ['log', 'habitBox'] };
// Fit the open tab (and any open window) on screen: long lists become pages, never a scrollbar
// the top row of the Play tab: where you are and what kind of moment this is (the words of the scene play in the picture above)
const MOOD_N = { danger: b('Danger', 'อันตราย'), sad: b('Sorrow', 'ความเศร้า'), joy: b('Good fortune', 'โชคดี'), mystery: b('A mystery', 'ปริศนา'), find: b('A discovery', 'การค้นพบ'), talk: b('A meeting', 'การพบปะ') };
function situation(ev) {
  const S = G.S, here = (PLACE[S.place] ? L(PLACE[S.place].name) + ' · ' : '') + L(UI.ageH || b('Age', 'อายุ')) + ' ' + Math.floor(S.age);
  if (!ev) return here;
  const m = G.beat?.moods?.[G.beat.i] || (ev.def?.npc ? 'talk' : null), who = ev.def?.fight || /^act_(hunt|tower)/.test(ev.def?.id || '') ? b('A fight', 'การต่อสู้') : null;
  return here + ((who || MOOD_N[m]) ? ' · ' + L(who || MOOD_N[m]) : '');
}
export function fitTab() {
  // single lines that must not be cut: shrink their text until they fit
  document.querySelectorAll?.('.app .top .who, #itemsBtn, .tab.on .subnav button, .nav span, .tab.on .quest, #encSit').forEach(el => fitLine(el));
  // only the lists on the part of the tab that is showing
  fit(document.querySelector('.tab.on'), (TAB_LISTS[tab] || []).filter(id => document.getElementById(id)?.closest?.('.sub')?.classList?.contains?.('on') ?? true));
}
export function showTab(name) {
  tab = name;
  document.querySelectorAll('.tab').forEach(el => el.classList.toggle('on', el.dataset.tab === name));
  document.querySelectorAll('#nav [data-go]').forEach(el => el.classList.toggle('on', el.dataset.go === name));
  refresh();
}

function showDeath(text) {
  const S = G.S;
  $('overtitle').textContent = S.ending ? L(UI.ascended) : L(UI.hereLies) + ' ' + S.name;
  $('overtxt').textContent = L(text) + ' ' + L(UI.livedYears) + ' ' + Math.floor(S.age) + ' ' + L(UI.years) + ' ' + L(UI.asA) + ' ' + L(title()) + '. ' + L(UI.longest) + ': ' + G.best + ' ' + L(UI.years) + '.' + (S.flags.rank === 1 ? ' ' + L(UI.newBest) : S.flags.rank ? ' ' + L(UI.placeN) + S.flags.rank + '.' : '');
  if (boardOn()) $('overtxt').textContent += ' ' + L(UI.rankSent);
  setList('story', S.story.slice(-12).reverse().map(t => '<li>' + T(t) + '</li>'));
  $('over').classList.add('on');
  fit($('over').querySelector?.('.obox'), ['story']);
}

// ---- the queue: what you tap while a decision is open waits and runs once you are free ----
const busyNow = () => G.mode !== 'live' || !!G.event;
function later(what, fn, key) {
  if (!busyNow()) { fn(); return; }
  // the same thing tapped again while it waits takes it back out of the queue
  if (key && G.queue?.some(q => q.key === key)) { G.queue = G.queue.filter(q => q.key !== key); say(cat(b('Taken out of the queue: ', 'นำออกจากคิวแล้ว: '), what)); refresh(); return; }
  (G.queue ||= []).push({ what, fn, key });
  say(cat(b('Queued for after this decision: ', 'รอทำหลังการตัดสินใจนี้: '), what));
  refresh();
}
export function runQueue() {
  if (busyNow() || !G.queue?.length) return;
  const q = G.queue.shift(); q.fn(); refresh();
}
// ---- markets: a popup listing what is for sale here ----
let shopBlack = false;
function drawShop() {
  const S = G.S, stock = shopBlack ? blackStock(S) : marketStock(S);
  $('shopTitle').textContent = L(shopBlack ? UI.blackMarket : UI.market);
  $('shopNote').textContent = L(shopBlack ? UI.blackNote : UI.marketNote) + ' ' + L(UI.yourJade) + ': ' + S.jade;
  setList('shopList', stock.map(x => '<div class="it">' + iconBox(x.id, INV[x.id].tier) + '<p><b>' + rareName(T(INV[x.id].name), INV[x.id].tier) + '</b><small>' + T(itemInfo(x.id)) + '</small></p><span><button data-buy="' + x.id + '" data-price="' + x.price + '"' + (S.jade < x.price || G.mode === 'dead' ? ' disabled' : '') + '>' + T(UI.buy) + ' ' + x.price + '</button></span></div>'));
}
// the character in the middle of the equipment screen
let gearSel = null;
function drawDollCv() {
  const cv = $('dollCv'), cx = cv?.getContext?.('2d');
  if (!cx || !$('gearModal').classList.contains?.('on')) return;
  if (cv.width < 80) { cv.width *= 2; cv.height *= 2; }
  cx.setTransform(2, 0, 0, 2, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.imageSmoothingEnabled = false;
  try { drawDoll(cx, G.S, 20, 41, performance.now() / 1000); } catch (e) {}
}
function openShop(black) { shopBlack = black; tradeEv = null; drawShop(); $('shopModal').classList.add('on'); }
// An NPC's or a stall's goods: the same popup, filled from the event's trade list
let tradeEv = null;
// which item a trade line sells, for its picture and rarity
function tradeRef(c) {
  const sid = c.sid || '', w = c.weapon || (sid.startsWith('arm_') && sid.slice(4)), it = c.item || (sid.startsWith('buy_') && sid.slice(4)), inv = sid.startsWith('ware_') && sid.slice(5);
  return w && WEAPONS[w] ? [w, WEAPONS[w].tier] : it && ITEMS[it] ? [it, ITEMS[it].tier] : inv && INV[inv] ? [inv, INV[inv].tier] : [null, 1];
}
function drawTrade() {
  const S = G.S, ev = tradeEv;
  $('shopTitle').textContent = L(UI.trade); $('shopNote').textContent = L(UI.yourJade) + ': ' + S.jade;
  const list = (ev?.trade || []).filter(c => !c.sid || !ev.used?.[c.sid]);
  setList('shopList', list.map((c, i) => { const [id, tier] = tradeRef(c); return '<div class="it">' + (id ? iconBox(id, tier) : '') + '<p><b>' + (id ? rareName(T(c.label), tier) : T(c.label)) + '</b><small>' + T(c.info || '') + '</small></p><span><button data-trade="' + i + '"' + (c.need && !c.need(S) ? ' disabled' : '') + '>' + T(UI.buy) + '</button></span></div>'; }), '<p class="sub">' + T(UI.soldOut) + '</p>');
  ev && (ev.tradeShown = list);
}
function openTrade(ev) { tradeEv = ev; drawTrade(); $('shopModal').classList.add('on'); }
// A popup pauses the game (see game.js) and fits its list into pages
const MODAL_LISTS = {};
// lists inside a popup scroll (the popup sits inside the game frame), so they are not cut into pages
function openModal(id, lists) { MODAL_LISTS[id] = lists; refresh(); $(id).classList.add('on'); }
function refitModals() {}
function showRecords() {
  setList('recList', (G.records || []).map((r, i) => '<div class="ach got"><b>' + (i + 1) + '. ' + esc(r.name) + ' · ' + r.age + ' ' + T(UI.years) + '</b><small>' + T(r.who) + ' · ' + T(r.cause) + '</small></div>'), '<p class="sub">' + T(UI.noRecords) + '</p>');
  $('recModal').classList.add('on');
}
// the online ranking: the longest lives of everyone who plays
async function showRanking() {
  $('rankModal').classList.add('on');
  $('rankName').value = boardName(); $('rankName').placeholder = T(UI.rankNameH);
  $('rankForm').hidden = !boardOn();
  if (!boardOn()) { $('rankNote').textContent = L(UI.rankOff); setList('rankList', []); return; }
  $('rankNote').textContent = L(UI.rankLoading); setList('rankList', []);
  try {
    const rows = await topLives(100);
    $('rankNote').textContent = L(rows.length ? UI.rankNote : UI.rankEmpty);
    setList('rankList', rows.map((r, i) => '<div class="ach got"><b>' + (i + 1) + '. ' + esc(r.name) + ' · ' + Math.floor(r.years) + ' ' + T(UI.years) + '</b><small>' + esc(getLang() === 'th' ? (r.who_th || r.who_en) : r.who_en) + (r.version ? ' · v' + esc(r.version) : '') + '</small></div>'));
  } catch (e) { $('rankNote').textContent = L(UI.rankFail); }
}
function showAchievements() {
  // earned first, then open ones, then the hidden ones (shown as ??? until earned)
  const ids = Object.keys(ACHIEVEMENTS), got = ids.filter(id => G.ach[id]).length, hid = ids.filter(id => ACHIEVEMENTS[id].hidden), hidGot = hid.filter(id => G.ach[id]).length;
  const order = [...ids.filter(id => G.ach[id]), ...ids.filter(id => !G.ach[id] && !ACHIEVEMENTS[id].hidden), ...ids.filter(id => !G.ach[id] && ACHIEVEMENTS[id].hidden)];
  $('achCount').textContent = got + ' ' + L(UI.of) + ' ' + ids.length + ' · ' + L(UI.achHidden) + ' ' + hidGot + '/' + hid.length;
  setList('achList', order.map(id => { const A = ACHIEVEMENTS[id], secret = A.hidden && !G.ach[id];
    return '<div class="ach ' + (G.ach[id] ? 'got' : '') + (A.hidden ? ' hid' : '') + '"><b>' + (secret ? '???' : (A.hidden ? '✦ ' : '') + T(A.name)) + '</b><small>' + (secret ? T(UI.achSecret) : T(A.desc)) + '</small></div>'; }));
  $('achModal').classList.add('on');
}

// Keep the phone screen on while Auto plays (where the browser allows it)
let wake = null;
async function keepAwake() {
  try {
    const want = G.S.auto && G.mode !== 'title' && document.visibilityState === 'visible';
    if (want && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener?.('release', () => { wake = null; }); }
    else if (!want && wake) { await wake.release(); wake = null; }
  } catch (e) { wake = null; }
}
let toastTimer = 0;
function toast(t) {
  $('toast').textContent = L(t); $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600);
}
let savedTimer = 0;
function saved() { $('savedTag').classList.add('on'); clearTimeout(savedTimer); savedTimer = setTimeout(() => $('savedTag').classList.remove('on'), 900); }

let lastRoll = '';
function showRoll(w) {
  const key = w ? w.head + w.note + w.res : '';
  if (key === lastRoll) return;
  lastRoll = key;
  $('rollbox').classList.toggle('on', !!w);
  if (!w) return;
  $('rollHead').textContent = w.head; $('rollNote').textContent = w.note; $('rollRes').textContent = w.res;
  $('rollRes').className = w.win ? 'win' : 'miss';
  $('rollbox').classList.toggle('wait', !!w.wait);
}

export function initUI() {
  Object.assign(G.hooks, { roll: showRoll, ui: refresh, log: refreshLog, dead: showDeath, tick: refreshTop, toast, saved, queue: runQueue });
  $('nameIn').value = randomName();
  // title page
  document.addEventListener('click', ev => { const bt = ev.target.closest('[data-lang]'); if (bt) { setLang(bt.dataset.lang); applyLang(); } });
  $('speciesBox').addEventListener('click', ev => {
    const bt = ev.target.closest('[data-sp]'); if (!bt) return;
    pickedSpecies = bt.dataset.sp;
    $('speciesBox').querySelectorAll?.('[data-sp]').forEach(x => { x.classList.toggle('on', x === bt); x.setAttribute('aria-pressed', x === bt); });
    drawBirth();
  });
  $('randName').addEventListener('click', () => { $('nameIn').value = randomName(); });
  $('startBtn').addEventListener('click', () => { $('over').classList.remove('on'); newLife({ name: $('nameIn').value, species: rollBirth(pickedSpecies) }); });
  $('contBtn').addEventListener('click', () => { const S = hasSave() && loadSave(); $('over').classList.remove('on'); if (S) continueLife(S); else $('startBtn').click(); });
  // modals
  const closeMenu = () => $('menuModal').classList.remove('on');
  document.addEventListener('click', ev => {
    const bt = ev.target.closest?.('[data-pg]'); if (!bt) return;
    ev.stopPropagation(); turn(bt.dataset.pg, +bt.dataset.d);
  }, true);
  if (typeof window !== 'undefined') window.addEventListener?.('resize', () => { refresh(); renderTitle(); });
  $('version').textContent = 'v' + VERSION;
  $('menuBtn').addEventListener('click', () => $('menuModal').classList.add('on'));
  for (const id of ['guideBtn1', 'guideBtn2']) $(id).addEventListener('click', () => { closeMenu(); first('guideText'); $('guideModal').classList.add('on'); });
  for (const id of ['achBtn1', 'achBtn2']) $(id).addEventListener('click', () => { closeMenu(); showAchievements(); });
  $('recBtn')?.addEventListener('click', () => { closeMenu(); showRecords(); });
  $('musicBtn').addEventListener('click', () => { unlock(); setSound('music', !SOUND.music); refresh(); });
  $('fxBtn').addEventListener('click', () => { unlock(); setSound('fx', !SOUND.fx); sfx('click'); refresh(); });
  $('handBtn').addEventListener('click', () => { setHandRoll(!G.handRoll); refresh(); });
  $('rollNow').addEventListener('click', () => { unlock(); rollNow(); });
  document.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && G.roll?.wait && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName || '')) { e.preventDefault(); rollNow(); } });
  for (const id of ['rankBtn1', 'rankBtn2']) $(id)?.addEventListener('click', () => { closeMenu(); showRanking(); });
  // the name on the board saves as you type; lives are sent on their own when they end
  $('rankForm')?.addEventListener('submit', ev => { ev.preventDefault(); $('rankName').blur(); });
  $('rankName')?.addEventListener('input', () => setBoardName($('rankName').value.trim()));
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', ev => { if (ev.target === m || ev.target.classList.contains('mclose')) m.classList.remove('on'); }));
  $('questBox2').addEventListener('click', () => { questOpen = !questOpen; refresh(); });
  $('scene').addEventListener('click', skipCut);
  // sub-pages inside a tab (Me: you / arts / long life, World: here / tasks, Fate: dice / recent)
  $('panel').addEventListener('click', ev => {
    const bt = ev.target.closest?.('.subnav [data-sub]'); if (!bt) return;
    const tabEl = bt.closest('.tab');
    tabEl.querySelectorAll('.subnav [data-sub]').forEach(x => x.classList.toggle('on', x === bt));
    tabEl.querySelectorAll('.sub[data-sub]').forEach(x => x.classList.toggle('on', x.dataset.sub === bt.dataset.sub));
    refresh();
  });
  $('nav').addEventListener('click', ev => { const bt = ev.target.closest('[data-go]'); if (bt) showTab(bt.dataset.go); });
  $('talkBtn').addEventListener('click', () => later(UI.qTalk, () => { if (G.S.age >= 3) { openNpc(); showTab('play'); } }));
  $('goSel').addEventListener('change', () => refresh());
  const invAct = ev => {
    const bt = ev.target.closest('[data-iact]'); if (!bt) return;
    const { iact, id } = bt.dataset;
    if (iact === 'use') use(id); else if (iact === 'wear') wear(id); else if (iact === 'off') unwear(INV[id].slot); else if (iact === 'sell') sell(id); else if (iact === 'belt') beltPut(id);
    refresh(); refitModals();
  };
  for (const id of ['invBox', 'invAll', 'gearAll']) $(id).addEventListener('click', invAct);
  const beltAct = ev => { const bt = ev.target.closest('[data-belt]'); if (!bt) return; const i = +bt.dataset.i, id = G.S.belt[i]; if (bt.dataset.belt === 'use' && id) { if (INV[id]) use(id); else if (ITEMS[id]?.instant) useInstant(id); else G.S.sel = id; } else beltOff(i); refresh(); };
  for (const id of ['slotInfo', 'beltQuick']) $(id).addEventListener('click', beltAct);
  $('slotInfo').addEventListener('click', invAct);
  for (const id of ['dollL', 'dollR', 'beltRow']) $(id).addEventListener('click', ev => { const s = ev.target.closest('[data-slot]'); if (s) { gearSel = gearSel === s.dataset.slot ? null : s.dataset.slot; refresh(); } });
  $('waysBox').addEventListener('click', ev => { const bt = ev.target.closest('[data-way]'); if (bt) { const w = bt.dataset.way; later(cat(UI.qWay, ': ', WAYS[w].name), () => { if (startWay(w, openEvent)) showTab('play'); }, 'way:' + w); } });
  $('quitBtn').addEventListener('click', () => later(UI.qQuit, () => { if (G.S.job) { quitJob(); refresh(); } }));
  $('askBox').addEventListener('submit', ev => {
    ev?.preventDefault?.();
    if (G.mode === 'decide' && G.event && typedAnswer(G.event, $('askIn').value)) { $('askIn').value = ''; G.wait = 0; refresh(); }
  });
  $('goBtn').addEventListener('click', () => { const to = $('goSel').value; if (!to) return; $('goSel').value = ''; later(UI.qTravel, () => { if (goTo(to)) showTab('play'); }); });
  $('titleBtn').addEventListener('click', () => { closeMenu(); showTab('play'); toTitle(); });
  $('overTitle').addEventListener('click', () => { $('over').classList.remove('on'); toTitle(); });
  // game
  $('acts').addEventListener('click', ev => {
    const bt = ev.target.closest('button'); if (!bt || !G.event) return;
    const c = choicesFor()[+bt.dataset.i]; if (c) choose(c, G.S.sel, true);
  });
  $('bag').addEventListener('click', ev => {
    const bt = ev.target.closest('[data-bslot]'); if (!bt) return;
    const S = G.S, id = S.belt[+bt.dataset.bslot];
    if (!id || !(beltCount(S, id) > 0)) { openModal('invModal', ['invAll']); return; }
    if (INV[id]) use(id);
    else if (ITEMS[id]?.instant) useInstant(id);
    else S.sel = S.sel === id ? null : id;
    refresh();
  });
  $('bagList').addEventListener('click', ev => {
    const bt = ev.target.closest('button[data-k]'); if (!bt) return;
    const k = bt.dataset.k;
    if (ITEMS[k]?.instant) { useInstant(k); refresh(); return; }
    G.S.sel = G.S.sel === k ? null : k; $('itemModal').classList.remove('on'); refresh();
  });
  $('seeBagBtn').addEventListener('click', () => openModal('invModal', ['invAll']));
  $('towerBtn').addEventListener('click', () => { if (!G.queue?.some(x => x.key === 'act:tower') && !canAct('tower')) return; later(ACTIONS.tower.name, () => { if (doAction('tower')) showTab('play'); refresh(); }, 'act:tower'); });
  $('actRow').addEventListener('click', ev => { const bt = ev.target.closest('[data-act]'); if (!bt) return; const k = bt.dataset.act; if (!G.queue?.some(x => x.key === 'act:' + k) && !canAct(k)) return; later(ACTIONS[k].name, () => { if (doAction(k)) showTab('play'); refresh(); }, 'act:' + k); });
  $('stats').addEventListener('click', ev => { const bt = ev.target.closest('[data-plus]'); if (bt && spendPoint(bt.dataset.plus)) { save(); refresh(); } });
  $('youBtn').addEventListener('click', () => openModal('youModal', []));
  $('kindTags').addEventListener('click', ev => { if (ev.target.closest('#titlesBtn')) openModal('titleModal', ['titleList']); });
  $('marketBtn').addEventListener('click', () => openShop(false));
  $('blackBtn').addEventListener('click', () => openShop(true));
  $('shopList').addEventListener('click', ev => {
    const tb = ev.target.closest('[data-trade]');
    if (tb && tradeEv) { const c = tradeEv.tradeShown?.[+tb.dataset.trade]; if (c && (!c.need || c.need(G.S))) c.win(); drawTrade(); refresh(); return; }
    const bt = ev.target.closest('[data-buy]'); if (!bt) return; buy(bt.dataset.buy, +bt.dataset.price, shopBlack); drawShop(); refresh();
  });
  $('seeGearBtn').addEventListener('click', () => { gearSel = null; openModal('gearModal', ['weaponAll', 'gearAll']); refresh(); });
  $('jobHistBtn').addEventListener('click', () => openModal('jobModal', ['jobList']));
  $('weaponAll').addEventListener('click', ev => { const bt = ev.target.closest('[data-w]'); if (bt) { equip(bt.dataset.w); refresh(); } });
  $('focusBox').addEventListener('click', ev => { const bt = ev.target.closest('[data-focus]'); if (bt) { G.S.focus = bt.dataset.focus; refresh(); } });
  $('weaponBox')?.addEventListener('click', ev => { const bt = ev.target.closest('[data-w]'); if (bt) equip(bt.dataset.w); });
  const amt = () => Math.max(1, Math.floor(+$('bankAmt').value || 0));
  $('depBtn').addEventListener('click', () => deposit(amt()));
  $('wdBtn').addEventListener('click', () => withdraw(amt()));
  $('depAllBtn').addEventListener('click', () => deposit());
  $('wdAllBtn').addEventListener('click', () => withdraw());
  document.querySelector?.('.amtrow')?.addEventListener('click', ev => { const bt = ev.target.closest('[data-amt]'); if (bt) $('bankAmt').value = bt.dataset.amt; });
  $('upDie').addEventListener('click', () => {
    const S = G.S, nd = S.die + 1;
    if (nd < DICE.length && S.jade >= DIE_COST[nd]) { S.jade -= DIE_COST[nd]; S.die = nd; refresh(); }
  });
  $('auto').addEventListener('click', () => { G.S.auto = !G.S.auto; keepAwake(); refresh(); });
  $('habitBox').addEventListener('click', ev => { const bt = ev.target.closest('[data-hab]'); if (!bt) return; const S = G.S; S.habits ||= {}; S.habits[bt.dataset.hab] = S.habits[bt.dataset.hab] === 'auto' ? 'manual' : 'auto'; refresh(); });
  $('fullBtn').addEventListener('click', () => {
    closeMenu();
    const d = document, el = d.documentElement;
    if (d.fullscreenElement) d.exitFullscreen?.(); else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => toast(UI.noFullscreen));
  });
  document.addEventListener('visibilitychange', keepAwake);
  $('spd').addEventListener('click', () => { const L2 = [1, 2, 4, 10, 20]; G.S.speed = L2[(L2.indexOf(G.S.speed) + 1) % L2.length]; refresh(); });
  $('again').addEventListener('click', () => { $('over').classList.remove('on'); newLife({ name: randomName(), species: G.S.species }); });
  applyLang();
}

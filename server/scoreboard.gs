/**
 * Jade Circuit online scoreboard: a Google Apps Script web app on your own Google Sheet.
 * The game sends one row when a life ends, and reads back the longest lives.
 * Setup steps are in docs/scoreboard.md.
 *
 *   POST  {name, years, who_en, who_th, cause_en, version, id}  -> adds one row
 *   GET   ?n=100                                                -> the longest lives, longest first
 */
const SHEET = 'Scores';
const MAX_YEARS = 1000000;      // no life in the game gets near this
const MAX_ROWS_BACK = 100;

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const tabs = book.getSheets();
  // the Scores tab, whatever its capital letters; or any tab whose first row has a "years" column
  let sh = tabs.find(t => t.getName().trim().toLowerCase() === SHEET.toLowerCase())
    || tabs.find(t => t.getLastRow() > 0 && t.getRange(1, 1, 1, Math.max(1, t.getLastColumn())).getValues()[0].map(String).map(x => x.trim().toLowerCase()).includes('years'));
  if (!sh) sh = book.insertSheet(SHEET);
  // a tab made by hand may have no header row: add one above the scores
  const first = sh.getLastRow() > 0 ? sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(x => String(x).trim().toLowerCase()) : [];
  if (!first.includes('years')) {
    if (sh.getLastRow() > 0) sh.insertRowBefore(1);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
    sh.setFrozenRows(1);
  }
  return sh;
}
const HEAD = ['date', 'name', 'years', 'who_en', 'who_th', 'cause_en', 'version', 'id'];
const clean_ = (v, n) => String(v == null ? '' : v).replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, n);
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, why: 'bad json' }); }
  const name = clean_(d.name, 24), years = Math.floor(Number(d.years)), id = clean_(d.id, 40);
  if (!name || !id || !isFinite(years) || years < 0 || years > MAX_YEARS) return out_({ ok: false, why: 'bad score' });
  const cache = CacheService.getScriptCache();
  // one row per finished life, and at most 30 new rows a minute for everyone together
  if (cache.get('id:' + id)) return out_({ ok: true, dup: true });
  const n = Number(cache.get('rate') || 0); if (n > 30) return out_({ ok: false, why: 'busy' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return out_({ ok: false, why: 'busy' });
  try {
    sheet_().appendRow([new Date(), name, years, clean_(d.who_en, 60), clean_(d.who_th, 60), clean_(d.cause_en, 80), clean_(d.version, 12), id]);
    cache.put('id:' + id, '1', 21600); cache.put('rate', String(n + 1), 60);
  } finally { lock.releaseLock(); }
  return out_({ ok: true });
}

function doGet(e) {
  const want = Math.min(MAX_ROWS_BACK, Math.max(1, Number(e && e.parameter && e.parameter.n) || 20));
  const sh = sheet_(), all = sheet_cols_(sh);
  const rows = all.rows
    .filter(r => r.name && r.years !== '' && isFinite(Number(r.years)))
    .map(r => ({ ...r, years: Number(r.years) }))
    .sort((a, b) => b.years - a.years)
    .slice(0, want)
    .map(r => ({ date: r.date, name: r.name, years: r.years, who_en: r.who_en, who_th: r.who_th, cause_en: r.cause_en, version: r.version }));
  // tab and rows say where the board read from, to help when it looks empty
  return out_({ ok: true, tab: sh.getName(), rows: all.rows.length, scores: rows });
}
// read a tab by its header names, so columns can be moved around
function sheet_cols_(sh) {
  const v = sh.getDataRange().getValues(); if (!v.length) return { rows: [] };
  const head = v[0].map(x => String(x).trim().toLowerCase()), at = k => head.indexOf(k);
  const cols = ['date', 'name', 'years', 'who_en', 'who_th', 'cause_en', 'version', 'id'];
  const idx = cols.map((k, i) => at(k) >= 0 ? at(k) : i);
  return { rows: v.slice(1).map(r => Object.fromEntries(cols.map((k, i) => [k, r[idx[i]]]))) };
}

/**
 * Jade Circuit online scoreboard: a Google Apps Script web app on your own Google Sheet.
 * The game sends one row when a life ends, and reads back the longest lives.
 * Setup steps are in docs/scoreboard.md.
 *
 *   POST  {name, years, who_en, who_th, cause_en, version, id}  -> adds one row
 *   GET   ?n=50                                                 -> the longest lives, longest first
 */
const SHEET = 'Scores';
const MAX_YEARS = 1000000;      // no life in the game gets near this
const MAX_ROWS_BACK = 50;

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sh = book.getSheetByName(SHEET);
  if (!sh) {
    sh = book.insertSheet(SHEET);
    sh.appendRow(['date', 'name', 'years', 'who_en', 'who_th', 'cause_en', 'version', 'id']);
    sh.setFrozenRows(1);
  }
  return sh;
}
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
  const rows = sheet_().getDataRange().getValues().slice(1)
    .filter(r => r[1] && isFinite(r[2]))
    .sort((a, b) => b[2] - a[2])
    .slice(0, want)
    .map(r => ({ date: r[0], name: r[1], years: r[2], who_en: r[3], who_th: r[4], cause_en: r[5], version: r[6] }));
  return out_({ ok: true, scores: rows });
}

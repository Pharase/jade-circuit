// Online scoreboard: when a life ends, it is sent to the Google Sheet set in config.js (SCORE_URL),
// and the Ranking popup reads back the longest lives of everyone who plays.
// With no SCORE_URL the game works as before and the popup says the board is not set up yet.
// The sheet's script is server/scoreboard.gs; the setup steps are in docs/scoreboard.md.
import { SCORE_URL, VERSION } from './config.js';

const NAME_KEY = 'jadecircuit.boardName';
export const boardOn = () => /^https:\/\/script\.google\.com\//.test(SCORE_URL || '');
export const boardName = () => { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } };
export const setBoardName = n => { try { localStorage.setItem(NAME_KEY, String(n || '').slice(0, 24)); } catch (e) {} };

// send one finished life (once); a failed send is simply skipped, the game never waits on it
export function sendLife(S, rec) {
  if (!boardOn() || !S || S.sentScore || typeof fetch === 'undefined') return;
  S.sentScore = true;
  const body = { name: boardName() || rec.name, years: rec.age, who_en: rec.who?.en || '', who_th: rec.who?.th || '', cause_en: rec.cause?.en || '', version: VERSION,
    id: (S.lifeId ||= Date.now().toString(36) + Math.random().toString(36).slice(2, 8)) };
  // text/plain keeps the request simple, so the browser sends it straight to the sheet
  try { fetch(SCORE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).catch(() => {}); } catch (e) {}
}
// the longest lives on the board
export async function topLives(n = 100) {
  if (!boardOn()) return null;
  const r = await fetch(SCORE_URL + (SCORE_URL.includes('?') ? '&' : '?') + 'n=' + n);
  const d = await r.json();
  return d?.ok ? (d.scores || []).slice(0, 100) : [];   // the board shows the top 100 lives at most
}

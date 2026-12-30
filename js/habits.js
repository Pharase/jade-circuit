// Habits and personality. Each kind of decision can be left to you (manual) or to habit (auto).
// On auto, the choice follows your character's personality and current state; personality itself
// grows from the choices you make by hand, so the auto player slowly becomes the player you are.
//   KINDS: the kinds of decision, and how to tell an event's kind
//   TRAITS: personality, each 0 to 100, starting at 50
import { b } from './i18n.js';

export const KINDS = {
  life: b('Life events', 'เหตุการณ์ในชีวิต'),
  talk: b('Talks and people', 'การพูดคุยและผู้คน'),
  work: b('Work', 'การงาน'),
  fight: b('Fights and danger', 'การต่อสู้และอันตราย'),
  dream: b('Dreams and long life', 'ความฝันและการยืดอายุ'),
  shop: b('Shops and spending', 'การซื้อขาย'),
  act: b('Your own actions', 'การกระทำของคุณ'),
};
export const TRAITS = { brave: b('Bold', 'กล้าได้กล้าเสีย'), kind: b('Kind', 'ใจดี'), greedy: b('Greedy', 'ละโมบ'), curious: b('Curious', 'ช่างสงสัย'), dark: b('Ruthless', 'เหี้ยมโหด') };
const WORK = ['job_board', 'work_day', 'promotion'], DREAM = ['new_dream', 'grey_days', 'endless_years', 'lotus_rebirth', 'age_tribulation'];

export function kindOf(ev, c) {
  if (!ev) return 'life';
  if (ev.def.shop || ev.goods || ev.arms || ev.wares || /market|auction/.test(ev.id)) return 'shop';
  if (ev.def.npc || ev.talk) return 'talk';
  if (WORK.includes(ev.id)) return 'work';
  if (DREAM.includes(ev.id) || /^way_/.test(ev.id)) return 'dream';
  if (/^act_/.test(ev.id)) return 'act';
  if (c?.fight || ev.def.fight || /bite|bandit|raid|monster|duel|tournament|assassin|hunter/.test(ev.id)) return 'fight';
  return 'life';
}
export const habitOn = (S, kind) => S.auto || (S.habits || {})[kind] === 'auto';
export const persona = S => (S.persona ||= { brave: 50, kind: 50, greedy: 50, curious: 50, dark: 30 });

// What a choice looks like to a personality: words and effects that hint at its nature
const text = c => ((c.label?.en || '') + ' ' + (c.info?.en || '')).toLowerCase();
export function traitsOf(c) {
  const t = text(c), r = {};
  if (c.check || c.fight || /fight|strike|duel|attack|defy|endure|dig|swallow/.test(t)) r.brave = 1;
  if (/refuse|run|hide|leave|walk on|not now|bar your door|stay as you are|safe/.test(t)) r.brave = -1;
  if (/help|give|pay|comfort|protect|share|thank|visit|promise|sit with/.test(t)) r.kind = 1;
  if (/mock|laugh|steal|kill|threat|scare/.test(t)) { r.kind = -1; r.dark = 1; }
  if (/jade|buy|sell|loan|money|treasure|grab|fortune/.test(t)) r.greedy = 1;
  if (/ask|learn|read|study|story|explore|riddle|see|tell me/.test(t)) r.curious = 1;
  if (/dark|demon|blood|curse|devour|swear/.test(t)) r.dark = (r.dark || 0) + 1;
  return r;
}
// A hand-made choice nudges personality toward it
export function learnFrom(S, c) {
  const P = persona(S);
  for (const [k, v] of Object.entries(traitsOf(c))) P[k] = Math.max(0, Math.min(100, P[k] + v * 3));
}
// How much this personality and state like a choice (added to the odds-based score)
export function likes(S, c) {
  const P = persona(S), t = traitsOf(c);
  let s = 0;
  for (const [k, v] of Object.entries(t)) s += v * (P[k] - 50) / 50;
  // state: hurt characters avoid risk, poor ones want jade, low spirit wants comfort
  if (S.health < 35 && t.brave > 0) s -= 1;
  if (S.jade < 30 && t.greedy > 0) s += 0.5;
  if ((S.spirit ?? 70) < 50 && t.kind > 0) s += 0.4;
  return s;
}

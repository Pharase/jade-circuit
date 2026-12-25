// Personality types (ลักษณะนิสัย): who your character has become, from their stats and the traits that their
// choices grew (habits.js). The two strongest types show in Fate › Habits and steer auto choices.
//   fit(S, P, st): how well the type fits now (higher is better; P = traits 0-100, st = stats)
//   pick: changes how auto picks; see steer() below
// To add a type: add an entry with a name, a fit and a pick.
import { b } from './i18n.js';
import { persona, traitsOf } from './habits.js';

const THINK = ['mind', 'lore'];
// how far a stat stands above (or below) your average stat: about -1 to +1
const rel = (st, k) => { const v = Object.values(st), m = v.reduce((a, x) => a + x, 0) / Math.max(1, v.length); return Math.max(-1, Math.min(1.5, ((st[k] || 0) - m) / Math.max(5, m))); };
// pick kinds:  { avoid: stats, p }   with chance p, auto ignores choices that roll on these stats (if any other is left)
//              { prefer: stats, w } adds w to choices that roll on these stats
//              { trait: k, w }      adds w for choices that show trait k (brave, kind, greedy, curious, dark)
//              { risk: w }          adds w × risk (negative w: cautious)
export const TYPES = {
  reckless: { name: b('Reckless madman', 'คนบ้ามุทะลุ'), fit: (S, P, st) => (P.brave - 50) / 12 - rel(st, 'mind') * 2 - (P.curious - 50) / 40, pick: [{ avoid: THINK, p: 0.8 }, { risk: 0.6 }] },
  composed: { name: b('Composed', 'สุขุม'), fit: (S, P, st) => rel(st, 'mind') * 2 + (15 - Math.abs(P.brave - 50)) / 15 - (P.dark - 30) / 30, pick: [{ prefer: THINK, w: 0.8 }, { risk: -0.5 }] },
  hothead: { name: b('Hot-headed', 'ใจร้อน'), fit: (S, P) => (P.brave - 50) / 20 + (50 - P.kind) / 40, pick: [{ trait: 'brave', w: 0.9 }, { prefer: ['body'], w: 0.4 }] },
  timid: { name: b('Timid', 'ขี้ขลาด'), fit: (S, P) => (50 - P.brave) / 15, pick: [{ risk: -1 }, { trait: 'brave', w: -0.8 }] },
  cunning: { name: b('Cunning', 'เจ้าเล่ห์'), fit: (S, P, st) => rel(st, 'mind') + rel(st, 'charm') + (45 - P.kind) / 15, pick: [{ prefer: ['charm', 'mind'], w: 0.7 }] },
  saintly: { name: b('Saintly', 'ใจบุญ'), fit: (S, P) => (P.kind - 50) / 15 - P.dark / 50, pick: [{ trait: 'kind', w: 1.2 }, { trait: 'dark', w: -1 }] },
  avaricious: { name: b('Avaricious', 'โลภมาก'), fit: (S, P) => (P.greedy - 50) / 15, pick: [{ trait: 'greedy', w: 1.2 }] },
  inquisitive: { name: b('Inquisitive', 'ช่างสงสัย'), fit: (S, P) => (P.curious - 50) / 15, pick: [{ trait: 'curious', w: 1.1 }, { prefer: ['lore'], w: 0.4 }] },
  cold: { name: b('Cold-hearted', 'เย็นชา'), fit: (S, P) => (50 - P.kind) / 18 + (P.dark - 30) / 60, pick: [{ trait: 'kind', w: -0.7 }] },
  ruthless: { name: b('Ruthless', 'เหี้ยมโหด'), fit: (S, P) => (P.dark - 40) / 12 + (S.corruption || 0) / 50, pick: [{ trait: 'dark', w: 1.2 }, { trait: 'kind', w: -0.6 }] },
  scholar: { name: b('Scholar', 'นักปราชญ์'), fit: (S, P, st) => rel(st, 'lore') * 2.5, pick: [{ prefer: ['lore'], w: 1 }, { trait: 'curious', w: 0.4 }] },
  warrior: { name: b('Warrior', 'นักรบ'), fit: (S, P, st) => rel(st, 'body') * 2.5, pick: [{ prefer: ['body'], w: 1 }, { trait: 'brave', w: 0.4 }] },
  nimble: { name: b('Nimble', 'ว่องไว'), fit: (S, P, st) => rel(st, 'agi') * 2.5, pick: [{ prefer: ['agi'], w: 1 }] },
  charmer: { name: b('Charmer', 'เจ้าเสน่ห์'), fit: (S, P, st) => rel(st, 'charm') * 2.5, pick: [{ prefer: ['charm'], w: 1 }] },
  seeker: { name: b('Seeker of the Way', 'ผู้แสวงธรรม'), fit: (S, P, st) => rel(st, 'qi') * 2.5 + (S.path === 'cultivator' ? 0.8 : 0), pick: [{ prefer: ['qi'], w: 1 }] },
  recluse: { name: b('Recluse', 'สันโดษ'), fit: (S, P, st) => (50 - P.curious) / 15 - rel(st, 'charm') * 1.5, pick: [{ prefer: ['charm'], w: -0.6 }, { risk: -0.3 }] },
  ambitious: { name: b('Ambitious', 'ทะเยอทะยาน'), fit: (S, P) => (P.brave - 50) / 30 + (P.greedy - 50) / 30, pick: [{ risk: 0.8 }, { trait: 'greedy', w: 0.5 }] },
  upright: { name: b('Upright', 'ซื่อตรง'), fit: (S, P) => (P.kind - 50) / 30 + (30 - P.dark) / 15 - (S.corruption || 0) / 40, pick: [{ trait: 'dark', w: -1.2 }, { trait: 'greedy', w: -0.4 }] },
  dreamer: { name: b('Dreamer', 'เพ้อฝัน'), fit: (S, P) => (P.curious - 50) / 30 + (P.kind - 50) / 30 + ((S.spirit ?? 70) - 60) / 30, pick: [{ trait: 'curious', w: 0.6 }, { trait: 'kind', w: 0.4 }] },
  schemer: { name: b('Schemer', 'เจ้าแผนการ'), fit: (S, P, st) => rel(st, 'mind') * 1.5 + (P.dark - 40) / 15, pick: [{ prefer: ['mind'], w: 0.7 }, { trait: 'dark', w: 0.5 }] },
};

// The two types that fit best right now
export function personalityOf(S) {
  const P = persona(S), st = S.stats || {};
  return Object.entries(TYPES).map(([id, T]) => [id, T.fit(S, P, st)]).sort((a, c) => c[1] - a[1]).slice(0, 2).map(([id]) => id);
}

// Auto picking: narrow the choices and add to their scores by personality
export function steer(S, cs) {
  const types = personalityOf(S).map(id => TYPES[id]);
  let list = cs;
  for (const T of types) for (const r of T.pick) if (r.avoid && Math.random() < r.p) {
    const keep = list.filter(c => !(c.T > 0 && r.avoid.includes(c.stat)));
    if (keep.length) list = keep;
  }
  const bonus = c => types.reduce((s, T) => s + T.pick.reduce((a, r) => {
    if (r.prefer && c.T > 0 && r.prefer.includes(c.stat)) a += r.w;
    if (r.trait) a += (traitsOf(c)[r.trait] || 0) * r.w;
    if (r.risk) a += r.risk * ((c.risk ?? (c.T > 0 ? 1 : 0)) - 0.5);
    return a;
  }, 0), 0);
  return { list, bonus };
}

// NPC conversations. Talking opens a small dialogue: the NPC speaks and you always pick from two answers.
// Their stories are trees three steps deep (talks.js), each with 8 or more different endings.
// (Typed answers below are kept for questions that may still ask one.)
// NPCs remember you: how often you met, how much they like you (friend, -100 to 100), and gifts given.
// To add a topic: add it to TOPICS. To add a typed question: add it to ASKS.
import { moralGreeting } from './karma.js';
import { greetBack, charLine, arcReady, arcOpen, arcChoices } from './npcchar.js';
import { G, say } from './state.js';
import { add, jade, corrupt, loot, health, spirit, curse, learn, moreYears, STAT_NAMES } from './status.js';
import { SKILLS } from './skills.js';
import { TALKS } from './talks.js';
import { PATHS, FORMS } from './paths.js';
import { PLACES, REGIONS } from './world.js';
import { pick } from './util.js';
import { b, cat, L } from './i18n.js';

// ---- memory ----
// What has been said to you this life, by anyone: a shared story, a land's lore, a kind of life, a piece of news.
// None of these is said twice, whoever says it.
export const told = (S = G.S) => (S.told ||= { trees: {}, lore: {}, roles: {}, news: {} });
export function mem(id, S = G.S) { S.npcMem ||= {}; return (S.npcMem[id] ||= { met: 0, friend: 0 }); }
export function befriend(id, n) {
  const m = mem(id);
  m.friend = Math.max(-100, Math.min(100, m.friend + n));
  return m.friend;
}
export const BOND = f => f >= 60 ? b('Close friend', 'เพื่อนสนิท') : f >= 30 ? b('Friend', 'เพื่อน') : f <= -30 ? b('Dislikes you', 'ไม่ชอบคุณ') : f <= -10 ? b('Wary', 'ระแวง') : b('Stranger', 'คนแปลกหน้า');

// What the NPC says when you arrive: it depends on how well they know you and how your life has gone.
export function greeting(p, S = G.S) {
  const n = p.npc, m = mem(p.id), first = S.name.split(' ').pop();
  const notes = [];
  { const mg = moralGreeting(p, S); if (mg) notes.push(mg); }
  if (S.flags.darklordSlain) notes.push(b('They say you felled the Dark Lord himself!', 'ได้ยินว่าเจ้าปราบจอมมารได้ด้วยตัวเอง!'));
  if (S.form !== 'human') notes.push(cat(b('You are ', 'เจ้ากลายเป็น'), FORMS[S.form].name, b(' now… how strange.', ' แล้วหรือ… ช่างแปลกประหลาด')));
  else if (S.corruption >= 60) notes.push(b('Your eyes are dark. Be careful, the heart breaks easily.', 'ดวงตาเจ้ามืดหม่น ระวังด้วย ใจแตกสลายได้ง่าย'));
  else if (m.path && m.path !== S.path) notes.push(cat(b('So you walk the ', 'เจ้าเดินบน'), PATHS[S.path].name, b(' now.', ' แล้วสินะ')));
  else if (m.met && m.age != null && S.age - m.age >= 10) notes.push(cat(b('It has been ', 'ไม่ได้พบกันตั้ง '), String(Math.floor(S.age - m.age)), b(' years! You have changed.', ' ปี! เจ้าเปลี่ยนไปมาก')));
  let hi;
  if (!m.met) hi = n.greet;
  else if (m.friend >= 60) hi = cat(b('My dear friend ', 'สหายรัก '), first, b('! Sit, sit.', '! นั่งก่อนสิ'));
  else if (m.friend >= 30) hi = cat(first, b('! Good to see you again.', '! ดีใจที่ได้พบอีก'));
  else if (m.friend <= -30) hi = b('You again. What do you want?', 'เจ้าอีกแล้ว ต้องการอะไร');
  else hi = greetBack(p, first);
  return cat(hi, notes.length ? ' ' : '', ...notes.slice(0, 1).map(x => cat(x)));
}
export function rememberVisit(p, S = G.S) {
  const m = mem(p.id);
  m.met++; m.age = S.age; m.path = S.path;
}

// ---- what they talk about ----
const LORE = {
  plains: b('The plains feed the whole land. When the rice fails, empires fall.', 'ที่ราบนี้เลี้ยงทั้งแผ่นดิน ถ้านาข้าวล้มเหลว อาณาจักรก็ล่มสลาย'),
  sects: b('Ten sects share these mountains, and not one of them trusts the other nine.', 'สิบสำนักแบ่งเทือกเขานี้กัน และไม่มีสำนักใดไว้ใจอีกเก้าสำนักเลย'),
  forest: b('Walk softly here. The trees are older than the emperors, and they remember.', 'เดินเบา ๆ ที่นี่ ต้นไม้แก่กว่าจักรพรรดิทุกองค์ และพวกมันจดจำ'),
  peaks: b('Up here the air is thin and the masters are thinner. Few come back down.', 'บนนี้อากาศเบาบาง อาจารย์ก็ผอมบาง น้อยคนนักที่จะกลับลงไป'),
  neon: b('In the megacity, qi runs through copper wires and nobody sleeps.', 'ในมหานคร ปราณไหลผ่านสายทองแดง และไม่มีใครได้นอน'),
  coast: b('The sea brings pearls, pirates and stories. Mostly stories.', 'ทะเลนำไข่มุก โจรสลัด และเรื่องเล่ามา ส่วนใหญ่เป็นเรื่องเล่า'),
  west: b('Out in the sand, a full waterskin is worth more than a sword.', 'กลางทะเลทราย ถุงน้ำเต็มถุงมีค่ากว่าดาบหนึ่งเล่ม'),
  haunt: b('The dead here never learned to rest. Keep a talisman close.', 'คนตายที่นี่ไม่เคยรู้จักการพักผ่อน พกยันต์ไว้ใกล้ตัว'),
  dark: b('The Dark Lord watches from his castle. Every year more hearts break and come to him.', 'จอมมารเฝ้ามองจากปราสาท ทุกปีมีใจที่แตกสลายมาหาเขามากขึ้น'),
  heaven: b('Heaven is quiet, bright and full of rules. You get used to it.', 'สวรรค์เงียบสงบ สว่างไสว และเต็มไปด้วยกฎ เดี๋ยวก็ชิน'),
};
const SELF = {
  elder: b('I have buried two husbands and three emperors. I am still here.', 'ข้าฝังสามีมาสองคน จักรพรรดิสามองค์ ข้ายังอยู่ตรงนี้'),
  guard: b('Twenty years on these walls. I have seen every kind of trouble walk in.', 'ยี่สิบปีบนกำแพงนี้ ข้าเห็นปัญหาทุกแบบเดินเข้ามา'),
  merchant: b('My father sold rice. I sell everything. My son will sell secrets.', 'พ่อข้าขายข้าว ข้าขายทุกอย่าง ลูกข้าจะขายความลับ'),
  smith: b('I lost an eye to a spark and gained a name. Fair trade.', 'ข้าเสียตาหนึ่งข้างให้สะเก็ดไฟ แต่ได้ชื่อเสียงมา ยุติธรรมดี'),
  healer: b('I cannot save everyone. So I save whoever walks through that door.', 'ข้าช่วยทุกคนไม่ได้ จึงช่วยใครก็ตามที่เดินผ่านประตูนั้นมา'),
  master: b('I had a master once. He was cruel and he was right.', 'ข้าเคยมีอาจารย์ เขาโหดร้าย และเขาพูดถูก'),
  monk: b('I left my family at nine. I still write to my mother every spring.', 'ข้าจากครอบครัวมาตั้งแต่เก้าขวบ ยังเขียนจดหมายถึงแม่ทุกฤดูใบไม้ผลิ'),
  mage: b('Every spell is a promise to the world. Break enough of them and it stops listening.', 'คาถาทุกบทคือคำสัญญากับโลก ผิดสัญญามากพอ โลกก็เลิกฟัง'),
  scientist: b('I replaced my heart. Then my lungs. I am not sure who is left.', 'ข้าเปลี่ยนหัวใจ แล้วก็ปอด ไม่แน่ใจว่ายังเหลือใครอยู่'),
  hermit: b('I came up here to escape people. And still they climb up to talk to me.', 'ข้าขึ้นมาบนนี้เพื่อหนีผู้คน แต่ก็ยังมีคนปีนขึ้นมาคุยด้วย'),
  spirit: b('I was a girl who drowned, or a fox who dreamed. I forget which.', 'ข้าเคยเป็นเด็กสาวที่จมน้ำ หรือจิ้งจอกที่ฝัน ข้าลืมไปแล้ว'),
  demon: b('I was a hero once. Then I lost one fight too many.', 'ข้าเคยเป็นวีรบุรุษ จนกระทั่งแพ้ศึกมากเกินไปหนึ่งครั้ง'),
  darklord: b('I was the last hero, once. Then I learned what heroes are for.', 'ข้าเคยเป็นวีรบุรุษคนสุดท้าย จนได้รู้ว่าวีรบุรุษมีไว้เพื่ออะไร'),
};

// Typed questions. Each answer has keywords in English and Thai; the first that matches wins.
const SEEK = [
  { k: ['strong', 'strength', 'power', 'fight', 'sword', 'martial', 'แข็งแกร่ง', 'พลัง', 'ต่อสู้', 'ดาบ', 'วิชา'], say: b('Then train until your hands bleed.', 'งั้นจงฝึกจนมือเลือดออก'), fx: () => add('body', 2), label: b('Strength', 'ความแข็งแกร่ง') },
  { k: ['wise', 'wisdom', 'know', 'learn', 'truth', 'book', 'ปัญญา', 'ความรู้', 'เรียน', 'ความจริง', 'ตำรา'], say: b('Then read, and doubt what you read.', 'งั้นจงอ่าน และสงสัยในสิ่งที่อ่าน'), fx: () => add('mind', 2), label: b('Wisdom', 'ปัญญา') },
  { k: ['love', 'family', 'friend', 'home', 'wife', 'husband', 'child', 'รัก', 'ครอบครัว', 'เพื่อน', 'บ้าน', 'ลูก'], say: b('A good answer. Few people say it out loud.', 'คำตอบที่ดี น้อยคนนักจะกล้าพูดออกมา'), fx: () => add('charm', 2), friend: 4, label: b('Love', 'ความรัก') },
  { k: ['money', 'rich', 'jade', 'gold', 'wealth', 'เงิน', 'รวย', 'หยก', 'ทอง', 'ร่ำรวย'], say: b('Ha! Honest, at least. Here, a coin for luck.', 'ฮ่า! อย่างน้อยก็ซื่อตรง เอาไปหนึ่งเหรียญเป็นโชค'), fx: () => jade(5), label: b('Wealth', 'ความร่ำรวย') },
  { k: ['live forever', 'immortal', 'long life', 'never die', 'eternal', 'อมตะ', 'อายุยืน', 'ไม่ตาย', 'นิรันดร์'], say: b('Everyone wants that. Very few want to pay for it.', 'ทุกคนต้องการสิ่งนั้น น้อยคนที่ยอมจ่ายราคา'), fx: () => add('qi', 2) },
  { k: ['peace', 'calm', 'rest', 'quiet', 'freedom', 'free', 'สงบ', 'พักผ่อน', 'อิสระ', 'เสรี'], say: b('Peace. Hold on to that wish.', 'ความสงบ จงรักษาความปรารถนานั้นไว้'), fx: () => corrupt(-6), friend: 2, label: b('Peace', 'ความสงบ') },
  { k: ['revenge', 'kill', 'destroy', 'blood', 'rule', 'conquer', 'แก้แค้น', 'ฆ่า', 'ทำลาย', 'เลือด', 'ครอบครอง', 'พิชิต'], say: b('That road ends in the Dark Lord’s castle.', 'ถนนเส้นนั้นสิ้นสุดที่ปราสาทจอมมาร'), fx: () => { corrupt(8); add('body', 1); }, friend: -4 },
];
const RIDDLES = [
  { q: b('The more you take, the more you leave behind. What am I?', 'ยิ่งเอาไปมาก ยิ่งทิ้งไว้มาก ข้าคืออะไร'), a: ['footstep', 'step', 'รอยเท้า', 'ก้าว'], opts: [b('Footsteps', 'รอยเท้า'), b('Memories', 'ความทรงจำ'), b('Jade', 'หยก'), b('Years', 'ปี')] },
  { q: b('I run but never walk. I have a bed but never sleep. What am I?', 'ข้าวิ่งแต่ไม่เคยเดิน มีเตียงแต่ไม่เคยนอน ข้าคืออะไร'), a: ['river', 'stream', 'แม่น้ำ', 'ลำธาร', 'สายน้ำ'], opts: [b('A river', 'แม่น้ำ'), b('A horse', 'ม้า'), b('A ghost', 'ผี'), b('The wind', 'ลม')] },
  { q: b('Say my name and I am gone. What am I?', 'แค่เอ่ยชื่อข้า ข้าก็หายไป ข้าคืออะไร'), a: ['silence', 'quiet', 'ความเงียบ', 'เงียบ'], opts: [b('Silence', 'ความเงียบ'), b('A secret', 'ความลับ'), b('A shadow', 'เงา'), b('Fear', 'ความกลัว')] },
  { q: b('I am always ahead of you, and you will never catch me. What am I?', 'ข้าอยู่ข้างหน้าเจ้าเสมอ และเจ้าจะไม่มีวันไล่ทัน ข้าคืออะไร'), a: ['future', 'tomorrow', 'อนาคต', 'พรุ่งนี้'], opts: [b('The future', 'อนาคต'), b('The horizon', 'ขอบฟ้า'), b('Death', 'ความตาย'), b('Your rival', 'คู่ปรับ')] },
  { q: b('The maker sells it, the buyer never uses it, and the user never sees it. What is it?', 'คนทำขายมัน คนซื้อไม่เคยใช้ คนใช้ไม่เคยเห็น มันคืออะไร'), a: ['coffin', 'casket', 'โลง'], opts: [b('A coffin', 'โลงศพ'), b('A gift', 'ของขวัญ'), b('A sword', 'ดาบ'), b('A mask', 'หน้ากาก')] },
  { q: b('A jade box with no hinges, key or lid, yet a golden treasure is hidden inside. What is it?', 'กล่องหยกไร้บานพับ ไร้กุญแจ ไร้ฝา แต่มีสมบัติสีทองซ่อนอยู่ข้างใน มันคืออะไร'), a: ['egg', 'ไข่'], opts: [b('An egg', 'ไข่'), b('A golden core', 'แก่นทองคำ'), b('A peach', 'ลูกท้อ'), b('A tomb', 'สุสาน')] },
];
const norm = t => String(t || '').toLowerCase().trim();
const hit = (text, keys) => keys.some(k => norm(text).includes(k));
const RIDDLE_ROLES = ['spirit', 'elder', 'hermit', 'master', 'monk', 'mage'];

// ---- the dialogue ----
export function line(ev, p, t) { ev.text = cat(p.npc.name, ': “', t, '”'); }
const back = ev => ({ label: b('Talk about something else', 'คุยเรื่องอื่น'), info: '', ai: 0.2, keep: true, win: () => { ev.talk = { node: 'root' }; } });
const done = (ev, p) => ({ label: b('That is all', 'แค่นี้แหละ'), info: b('End the talk', 'จบการสนทนา'), ai: 0.3, keep: true, win: () => { ev.talk = null; ev.afterTalk = true; } });

export function talkChoices(p, S, ev) {
  const n = p.npc, m = mem(p.id), T = ev.talk, seen = ev.topics ||= {};
  const say1 = (key, c) => ({ keep: true, ...c, win: v => { seen[key] = true; c.win?.(v); }, lose: v => { seen[key] = true; c.lose?.(v); } });
  if (T.node === 'seek') return [
    ...SEEK.filter(s => s.label).slice(0, 5).map(s => ({ label: s.label, info: '', keep: true, ai: s.friend ? 0.6 : 0.4, win: () => answerSeek(ev, p, s) })),
  ];
  if (T.node === 'riddle') {
    const r = RIDDLES[T.r];
    return [...T.order.map(i => ({ label: r.opts[i], info: '', keep: true, ai: i === 0 ? 0.5 : 0.4, win: () => answerRiddle(ev, p, hit(L(r.opts[i]), r.a) || i === 0) })),
      { label: b('I give up', 'ยอมแพ้'), info: '', keep: true, ai: 0.1, win: () => { line(ev, p, b('Ha! Think on it tonight.', 'ฮ่า! คืนนี้ไปคิดดูเถอะ')); ev.talk = { node: 'root' }; } }];
  }
  if (T.node === 'name') return [
    { label: cat(b('“I am ', '“ข้าชื่อ '), S.name, '.”'), info: '', keep: true, ai: 0.5, win: () => answerName(ev, p, S.name) },
    { label: b('Give a false name', 'บอกชื่อปลอม'), info: b('Charm roll', 'ทอยเสน่ห์'), check: { stat: 'charm', dc: 'medium' }, keep: true, ai: 0.2,
      win: () => { line(ev, p, b('A fine name. I will forget it at once.', 'ชื่อที่ดี ข้าจะลืมมันทันที')); add('charm', 1); ev.talk = { node: 'root' }; },
      lose: () => { befriend(p.id, -6); line(ev, p, b('You are a poor liar.', 'เจ้าโกหกไม่เก่งเลย')); ev.talk = { node: 'root' }; } },
    { label: b('Stay silent', 'นิ่งเงียบ'), info: '', keep: true, ai: 0.1, win: () => { befriend(p.id, -2); line(ev, p, b('Keep your secrets, then.', 'เก็บความลับไว้ก็ได้')); ev.talk = { node: 'root' }; } },
  ];
  if (T.node === 'tree') return treeChoices(p, S, ev);
  if (T.node === 'arc') return arcChoices(p, m, ev, () => { ev.talk = null; ev.afterTalk = true; }, line, befriend);
  // root: always two answers. A close friend's gift, then a conversation tree, then news
  const first = [];
  if (m.friend >= 60 && !m.gift) first.push(say1('gift', { label: b('Accept their gift', 'รับของขวัญ'), info: b('For a close friend', 'สำหรับเพื่อนสนิท'), ai: 2, win: () => { m.gift = true; loot(); line(ev, p, b('For you. Do not argue.', 'ของเจ้า ไม่ต้องเถียง')); } }));
  const tree = nextTree(p, m, seen);
  if (tree) first.push(say1('tree_' + tree, { label: b('Hear what is on their mind', 'ฟังเรื่องที่เขาอยากเล่า'), info: b('Two answers at each step · 8 or more endings', 'สองคำตอบในทุกขั้น · 8 ตอนจบขึ้นไป'), ai: 1.2,
    win: () => { ev.talk = { node: 'tree', id: tree, path: [] }; (m.trees ||= {})[tree] = (m.trees[tree] || 0) + 1; told().trees[tree] = true; line(ev, p, TALKS[tree].open); } }));
  if (!first.length && !seen.rumor && PLACES.some(x => x.id !== p.id && !told().news[x.id])) first.push(say1('rumor', { label: b('Ask for news', 'ถามข่าวคราว'), info: '', ai: 0.4, win: () => {
    line(ev, p, newsLine(p) || b('Nothing new, I am afraid.', 'ไม่มีข่าวใหม่เลย'));
  } }));
  if (!first.length && !seen.place && !m.toldPlace && !told().lore[p.region]) first.push(say1('place', { label: b('Ask about this place', 'ถามเรื่องสถานที่นี้'), info: '', ai: 0.5, win: () => { befriend(p.id, 1); m.toldPlace = true; line(ev, p, loreLine(p) || LORE[p.region]); } }));
  if (!first.length && !seen.self && !m.toldSelf) first.push(say1('self', { label: b('Ask about their life', 'ถามเรื่องชีวิตของเขา'), info: '', ai: 0.5, win: () => { befriend(p.id, 3); m.toldSelf = true; line(ev, p, lifeLine(p)); } }));
  if (!first.length) first.push({ label: b('Sit quietly together a while', 'นั่งเงียบ ๆ ด้วยกันสักพัก'), info: '', keep: true, ai: 0.2, win: () => { befriend(p.id, 1); spirit(1); line(ev, p, b('…It is good to sit like this.', '…นั่งแบบนี้ก็ดีเหมือนกัน')); } });
  return [first[0], done(ev, p)];
}

// Start a story straight away (from Talk › Stories): a tree they have not told you this visit,
// or, once every tree is told, a few words about the place or their life
export function openStory(p, ev) {
  const m = mem(p.id), seen = ev.topics ||= {};
  // their own story comes first, one part a visit
  if (arcReady(p, m)) { ev.talk = { node: 'arc' }; line(ev, p, arcOpen(p, m)); return; }
  const tree = nextTree(p, m, seen);
  if (tree) { seen['tree_' + tree] = true; ev.talk = { node: 'tree', id: tree, path: [] }; (m.trees ||= {})[tree] = (m.trees[tree] || 0) + 1; told().trees[tree] = true; line(ev, p, TALKS[tree].open); return; }
  befriend(p.id, 1); ev.afterTalk = true;
  if (!m.toldSelf) { m.toldSelf = true; line(ev, p, lifeLine(p)); return; }
  const lore = !m.toldPlace && loreLine(p); m.toldPlace = true;
  if (lore) { line(ev, p, lore); return; }
  const news = newsLine(p);
  line(ev, p, news ? cat(b('I have told you all my stories. But ', 'ข้าเล่าเรื่องของข้าให้เจ้าฟังหมดแล้ว แต่'), news) : b('I have told you everything I know. Sit with me a while.', 'ข้าเล่าทุกอย่างที่รู้ให้เจ้าฟังหมดแล้ว นั่งกับข้าสักพักเถิด'));
}
// Anything new to tell: their own story, a story they never told you, or a word about themselves
export function hasNewStory(p) {
  const m = mem(p.id);
  return arcReady(p, m) || !!nextTree(p, m, {}) || !m.toldSelf || (!m.toldPlace && !told().lore[p.region]);
}
// A tree they have not told you this visit: their own kind of talk first, then the one you have heard least
function lifeLine(p) {
  const T = told(), role = p.npc.role, first = !T.roles[role]; T.roles[role] = true;
  return first && SELF[role] ? cat(SELF[role], ' ', charLine(p)) : charLine(p);
}
// a land's lore once a life; news of a person once a life
function loreLine(p) { const T = told(); if (T.lore[p.region]) return null; T.lore[p.region] = true; return LORE[p.region]; }
function newsLine(p) {
  const T = told(), fresh = PLACES.filter(x => x.id !== p.id && !T.news[x.id] && x.npc.role !== 'darklord');
  if (!fresh.length) return null;
  const o = pick(fresh); T.news[o.id] = true;
  return cat(b('They say ', 'ได้ยินว่า '), o.npc.name, b(' at ', ' ที่ '), o.name, ' (', REGIONS[o.region], b(') is looking for help.', ') กำลังหาคนช่วย'));
}
function nextTree(p, m, seen) {
  const ok = Object.entries(TALKS).filter(([id, t]) => !seen['tree_' + id] && !(m.trees || {})[id] && !told().trees[id] && (!t.roles || t.roles.includes(p.npc.role)));
  if (!ok.length) return null;
  ok.sort((a, c) => (a[1].roles ? -1 : 0) - (c[1].roles ? -1 : 0) || ((m.trees || {})[a[0]] || 0) - ((m.trees || {})[c[0]] || 0) || Math.random() - 0.5);
  return ok[0][0];
}
// The two answers at the current step of a conversation tree
function treeChoices(p, S, ev) {
  const T = ev.talk;
  let node = TALKS[T.id];
  for (const i of T.path) node = node.next[i];
  const tools = { S, npc: p.npc, friend: n => befriend(p.id, n), jade, add, spirit, corrupt, health, loot, curse, learn: id => SKILLS[id] && learn(id), years: n => moreYears(n), win: () => { S.wins = (S.wins || 0) + 1; } };
  return node.next.map((x, i) => {
    if (x.next) return { label: x.label, info: x.info || '', keep: true, ai: 1 + Math.random() * 0.4, win: () => { T.path.push(i); line(ev, p, x.say); } };
    const end = then => () => { then?.(tools); ev.talk = null; ev.afterTalk = true; };
    return { label: x.label, info: x.info || '', keep: true, check: x.check, fight: x.fight, need: x.need, ai: (x.check ? 1.1 : 1) + Math.random() * 0.5, risk: x.check ? 0.8 : 0,
      win: () => { end(x.fx)(); line(ev, p, x.say); }, lose: () => { end(x.bad)(); line(ev, p, x.badSay || b('That did not go well.', 'ไม่เป็นไปตามที่หวัง')); } };
  });
}

// Answers, typed or picked
function answerSeek(ev, p, s) {
  befriend(p.id, 2 + (s.friend || 0));
  s.fx();
  line(ev, p, s.say);
  ev.talk = { node: 'root' };
}
function answerRiddle(ev, p, right) {
  if (right) { add('mind', 2); befriend(p.id, 5); jade(3); line(ev, p, b('Correct! Your mind is sharp.', 'ถูกต้อง! จิตใจเจ้าเฉียบคม')); }
  else { befriend(p.id, -1); line(ev, p, b('Wrong. Think again another day.', 'ผิด ไว้วันหลังลองคิดใหม่')); }
  ev.talk = { node: 'root' };
}
function answerName(ev, p, text) {
  const S = G.S, m = mem(p.id), t = norm(text), real = S.name.toLowerCase().split(' ').some(w => w.length > 1 && t.includes(w));
  if (real) { m.knowsName = true; befriend(p.id, 4); line(ev, p, cat(S.name, b('. I will remember you.', ' ข้าจะจดจำเจ้าไว้'))); }
  else if (t) { line(ev, p, cat('“', String(text).slice(0, 24), b('”? A strange name. Well met.', '” หรือ ชื่อแปลกดี ยินดีที่ได้รู้จัก'))); befriend(p.id, 1); }
  else line(ev, p, b('No name? As you like.', 'ไม่มีชื่อหรือ ตามใจเจ้า'));
  ev.talk = { node: 'root' };
}

// The open question, if the NPC is waiting for a typed answer
export const asking = ev => !!ev?.talk && ['seek', 'riddle', 'name'].includes(ev.talk.node);
export function typedAnswer(ev, text) {
  const p = PLACES.find(x => x.id === ev.def.npc);
  if (!p || !asking(ev) || !norm(text)) return false;
  say(cat(b('You say: “', 'คุณพูดว่า: “'), String(text).slice(0, 60), '”'));
  const node = ev.talk.node;
  if (node === 'seek') {
    const s = SEEK.find(s => hit(text, s.k));
    if (s) answerSeek(ev, p, s);
    else { befriend(p.id, 1); line(ev, p, b('Hm. I do not understand, but I respect it.', 'อืม ข้าไม่เข้าใจ แต่ข้าเคารพมัน')); ev.talk = { node: 'root' }; }
  } else if (node === 'riddle') answerRiddle(ev, p, hit(text, RIDDLES[ev.talk.r].a));
  else answerName(ev, p, text);
  return true;
}

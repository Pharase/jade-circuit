// The wider world: monsters around the cities and raids on villages, auctions with rivals bidding
// against you, and meetings with the rivals who grew up alongside you.
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, spirit, loot, moreYears } from '../status.js';
import { INV, gain } from '../inventory.js';
import { PLACE } from '../world.js';
import { livingRivals, power, RIVAL_PATH } from '../rivals.js';
import { SPECIES } from '../species.js';
import { pick } from '../util.js';
import { b, cat } from '../i18n.js';

const region = S => PLACE[S.place]?.region;
const CITY = ['plains', 'neon', 'coast', 'sects'];
const MONSTERS = [b('a horned ogre', 'ยักษ์มีเขา'), b('a nine-headed serpent', 'งูเก้าหัว'), b('a pack of ghost wolves', 'ฝูงหมาป่าผี'), b('a rogue war drone', 'โดรนสงครามคลั่ง'), b('a giant centipede', 'ตะขาบยักษ์'), b('a stone golem', 'โกเลมหิน')];
const fmt = n => Math.round(n).toLocaleString('en-US');
// Myth and impossible things only ever change hands here, for a fortune
const auctionPrice = id => { const I = INV[id]; return I.tier >= 6 ? 1e12 + Math.round(Math.random() * 9) * 1e11 : I.tier === 5 ? 5e9 + Math.round(Math.random() * 5) * 1e9 : Math.round(I.value * 0.8 * (I.tier >= 4 ? 3 : 1)); };
const AUCTION = ['heavenCrown', 'dragonScale', 'starSeal', 'cloudRobe', 'longPill', 'heartLantern', 'memoryLocket', 'book_xianArt', 'book_nineDragons', 'dragonPearl'];

export default [
  {
    id: 'monster_sighting', age: [14, 99999], repeat: true, gap: 6, weight: 1.6, lure: true, sprite: 'boss', scene: 'bamboo',
    when: S => CITY.includes(region(S)),
    title: S => (S.flags.monster = Math.floor(Math.random() * MONSTERS.length), b('A monster near the city', 'ปีศาจใกล้เมือง')),
    text: S => cat(b('Travellers say ', 'นักเดินทางเล่าว่า'), MONSTERS[S.flags.monster || 0], b(' has been seen on the road outside the walls. The magistrate offers a bounty.', ' ปรากฏตัวบนถนนนอกกำแพงเมือง ขุนนางประกาศค่าหัว')),
    choices: [
      { label: b('Hunt it down', 'ออกล่ามัน'), check: { stat: 'body', dc: 'hard' }, fight: true, ai: 1.2, risk: 1.4,
        win: () => { jade(70); add('body', 2); loot(); say(b('You bring back its head and the bounty.', 'คุณนำหัวของมันกลับมาพร้อมค่าหัว')); }, lose: () => health(-25, b('It nearly tears you apart.', 'มันเกือบฉีกคุณเป็นชิ้น ๆ')) },
      { label: b('Stay inside the walls', 'อยู่ในกำแพงเมือง'), ai: 1, win: () => say(b('The guards drive it off after a few days.', 'ทหารยามขับไล่มันไปได้ในไม่กี่วัน')) },
    ],
  },
  {
    id: 'village_raid', age: [12, 99999], repeat: true, gap: 10, weight: 1.3, lure: true, sprite: 'boss', scene: 'village',
    when: S => ['plains', 'forest', 'coast', 'west'].includes(region(S)) || Math.random() < 0.15,
    title: S => (S.flags.monster = Math.floor(Math.random() * MONSTERS.length), b('The village is attacked!', 'หมู่บ้านถูกโจมตี!')),
    text: S => cat(b('Bells ring in the night. ', 'ระฆังดังกลางดึก '), MONSTERS[S.flags.monster || 0], b(' is breaking down the gate, and people are screaming.', ' กำลังพังประตูหมู่บ้าน และผู้คนกรีดร้อง')),
    choices: [
      { label: b('Stand at the gate and fight', 'ยืนหยัดที่ประตูและสู้'), check: { stat: 'body', dc: 'heroic' }, fight: true, ai: 1, risk: 1.8,
        win: () => { jade(40); spirit(15); add('charm', 3); remember(b('You held the gate. The village will tell the story for a hundred years.', 'คุณรักษาประตูไว้ได้ หมู่บ้านจะเล่าเรื่องนี้ไปอีกร้อยปี')); },
        lose: () => { health(-35, b('You are thrown aside, but the people got away.', 'คุณถูกเหวี่ยงกระเด็น แต่ผู้คนหนีรอดไปได้')); spirit(-5); } },
      { label: b('Lead the people to safety', 'พาผู้คนหนีไปที่ปลอดภัย'), check: { stat: 'mind', dc: 'medium' }, ai: 1.2, risk: 0.9,
        win: () => { spirit(10); add('mind', 2); say(b('Everyone made it to the hills. The monster found only empty houses.', 'ทุกคนหนีขึ้นเนินได้ทัน ปีศาจพบแต่บ้านว่างเปล่า')); },
        lose: () => { health(-15); spirit(-10); jade(-Math.min(G.S.jade, 30)); say(b('Not everyone made it, and your house burned.', 'ไม่ใช่ทุกคนที่หนีทัน และบ้านของคุณถูกเผา')); } },
    ],
  },
  {
    id: 'auction', age: [18, 99999], repeat: true, gap: 8, weight: 1.2, sprite: 'merchant', scene: 'market',
    when: S => ['plains', 'neon', 'coast', 'heaven'].includes(region(S)) && S.jade >= 80,
    title: S => { const id = pick(AUCTION.filter(k => INV[k])), base = auctionPrice(id); S.flags.auction = { id, bid: base, round: 0 }; return b('An auction', 'การประมูล'); },
    text: S => { const a = S.flags.auction, r = livingRivals(S)[0]; return cat(b('The auctioneer lifts the cloth: ', 'ผู้ดำเนินการประมูลเปิดผ้าคลุม: '), INV[a.id].name, b('. Bidding opens at ', ' เปิดประมูลที่ '), fmt(a.bid), b(' jade.', ' หยก'), r ? cat(b(' Across the hall you see your old rival ', ' อีกฟากห้องคุณเห็นคู่แข่งเก่า '), r.name, '.') : ''); },
    choices: S => { const a = S.flags.auction || { id: 'longPill', bid: 100, round: 0 }, next = Math.round(a.bid * 1.25); return [
      { label: cat(b('Bid ', 'เสนอ '), fmt(next), b(' jade', ' หยก')), info: cat(fmt(next), b(' jade', ' หยก')), need: s => s.jade >= next, keep: a.round < 2, ai: 0.8,
        win: () => {
          const rival = livingRivals(S).find(r => r.power > power(S) * 0.8 && Math.random() < 0.45);
          if (a.round < 2 && rival) { a.bid = Math.round(next * 1.15); a.round++; G.event.text = cat(rival.name, b(' raises to ', ' เสนอเพิ่มเป็น '), fmt(a.bid), b(' jade and smiles at you.', ' หยกแล้วยิ้มให้คุณ')); return; }
          jade(-next); gain(a.id);
          say(cat(b('Sold, to you! ', 'ขายให้คุณ! '), INV[a.id].name));
        } },
      { label: b('Let it go', 'ปล่อยไป'), ai: 1, win: () => say(b('Someone else carries it home.', 'คนอื่นได้มันกลับบ้านไป')) },
    ]; },
  },
  {
    id: 'rival_meet', age: [12, 99999], repeat: true, gap: 7, weight: 1.4, sprite: 'crane', scene: 'city',
    when: S => livingRivals(S).length > 0,
    title: S => { const rs = livingRivals(S); S.flags.rival = (S.rivals || []).indexOf(pick(rs)); return cat(b('Your rival, ', 'คู่แข่งของคุณ '), S.rivals[S.flags.rival].name); },
    text: S => { const r = S.rivals[S.flags.rival], you = power(S), d = r.power - you;
      return cat(r.name, b(', the ', ' ผู้เป็น'), SPECIES[r.species].name, ' ', RIVAL_PATH[r.path], b(', crosses your path again. ', ' เดินมาพบคุณอีกครั้ง '), d > 20 ? b('They have grown far stronger than you.', 'เขาแข็งแกร่งกว่าคุณมากแล้ว') : d < -20 ? b('You have left them far behind.', 'คุณทิ้งห่างเขาไปไกลแล้ว') : b('You are evenly matched.', 'คุณทั้งสองสูสีกัน')); },
    choices: S => { const r = S.rivals[S.flags.rival] || livingRivals(S)[0]; return [
      { label: b('Challenge them to a duel', 'ท้าประลอง'), check: { stat: 'body', dc: r && r.power > power(S) + 20 ? 'heroic' : r && r.power < power(S) - 20 ? 'medium' : 'hard' }, fight: true, ai: 1, risk: 1.3,
        win: () => { r.met++; r.power -= 5; add('body', 2); spirit(8); jade(20); say(cat(r.name, b(' yields, and swears to beat you next time.', ' ยอมแพ้ และสาบานว่าคราวหน้าจะชนะคุณ'))); },
        lose: () => { r.met++; r.power += 5; health(-20); spirit(-6); say(cat(r.name, b(' wins, and walks away laughing.', ' ชนะแล้วเดินจากไปพร้อมเสียงหัวเราะ'))); } },
      { label: b('Share a drink and old stories', 'ดื่มด้วยกันและเล่าเรื่องเก่า'), ai: 1.1, win: () => { r.met++; spirit(12); r.mood = (r.mood || 0) + 1; say(cat(b('You and ', 'คุณกับ'), r.name, b(' talk until dawn. Rivals, but also friends.', ' คุยกันจนรุ่งเช้า เป็นคู่แข่ง แต่ก็เป็นเพื่อน'))); } },
    ]; },
  },
  {
    id: 'rival_funeral', age: [20, 99999], repeat: true, gap: 3, weight: 3, sprite: 'monk', scene: 'cemetery',
    when: S => (S.rivals || []).some(r => !r.alive && !r.mourned),
    title: S => { const r = S.rivals.find(x => !x.alive && !x.mourned); S.flags.rival = S.rivals.indexOf(r); return cat(b('The funeral of ', 'งานศพของ'), r.name); },
    text: S => cat(b('Your old rival ', 'คู่แข่งเก่าของคุณ '), S.rivals[S.flags.rival].name, b(' is gone. They were only ', ' จากไปแล้ว ตอนนั้นอายุเพียง '), String(S.rivals[S.flags.rival].died ?? Math.floor(S.age)), b('. You are still here.', ' ปี คุณยังอยู่ตรงนี้')),
    choices: [
      { label: b('Go and say goodbye', 'ไปบอกลา'), ai: 1.2, win: () => { const r = G.S.rivals[G.S.flags.rival]; r.mourned = true; spirit(-8); add('charm', 1); say(b('You light incense and remember the day you first fought.', 'คุณจุดธูปและนึกถึงวันที่สู้กันครั้งแรก')); } },
      { label: b('Train harder in their memory', 'ฝึกให้หนักขึ้นเพื่อรำลึกถึงเขา'), ai: 1, win: () => { const r = G.S.rivals[G.S.flags.rival]; r.mourned = true; add('body', 2); add('qi', 2); spirit(-4); } },
    ],
  },
];

// Field bosses: every land has its own great beasts, and you can run into one anywhere out in that land.
// Beating one pays well and can drop rare gear; losing hurts, and the beast may leave a curse on you.
// To add a boss: add it to BOSSES under its region with a name, its target and its reward tier.
import { G, say, remember } from '../state.js';
import { add, health, jade, spirit, curse } from '../status.js';
import { INV, gain, findLoot } from '../inventory.js';
import { PLACE } from '../world.js';
import { curseLure } from '../curses.js';
import { pick } from '../util.js';
import { b, cat } from '../i18n.js';

const B = (en, th, dc, tier) => ({ name: b(en, th), dc, tier });
export const BOSSES = {
  plains: [B('the Iron-Tusk Boar King', 'ราชาหมูป่างาเหล็ก', 'hard', 1), B('the Scarecrow That Walks', 'หุ่นไล่กาที่เดินได้', 'hard', 1)],
  sects: [B('the Rogue Sword Spirit', 'วิญญาณกระบี่คลั่ง', 'heroic', 2), B('the Stone Guardian of the old sect', 'ทวารบาลหินแห่งสำนักเก่า', 'heroic', 2)],
  forest: [B('the Thousand-Year Tree Demon', 'อสูรต้นไม้พันปี', 'heroic', 2), B('the White Tiger of the Deep Wood', 'พยัคฆ์ขาวแห่งป่าลึก', 'heroic', 2)],
  coast: [B('the Reef Leviathan', 'อสูรวาฬแนวปะการัง', 'heroic', 2), B('the Drowned Pirate Captain', 'กัปตันโจรสลัดจมน้ำ', 'heroic', 2)],
  neon: [B('the Rogue Security Mech', 'หุ่นรบรักษาความปลอดภัยคลั่ง', 'heroic', 2), B('the Neon Wyrm', 'หนอนมังกรนีออน', 'legendary', 3)],
  west: [B('the Sand Scorpion Empress', 'จักรพรรดินีแมงป่องทราย', 'legendary', 3), B('the Dune Worm', 'หนอนยักษ์แห่งเนินทราย', 'legendary', 3)],
  peaks: [B('the Frost Roc', 'นกยักษ์แห่งน้ำแข็ง', 'legendary', 3), B('the Thunder Ape', 'วานรอัสนี', 'legendary', 3)],
  haunt: [B('the Hungry Ghost General', 'แม่ทัพเปรต', 'legendary', 3), B('the Bone Dragon', 'มังกรกระดูก', 'mythic', 4)],
  dark: [B('the Abyss Hound', 'สุนัขแห่งห้วงลึก', 'mythic', 4), B('the Demon Marshal', 'จอมพลมาร', 'mythic', 4)],
  heaven: [B('the Fallen Celestial', 'เทพผู้ร่วงหล่น', 'mythic', 5), B('the Nine-Tailed Sky Fox', 'จิ้งจอกฟ้าเก้าหาง', 'mythic', 5)],
};
const region = S => PLACE[S.place]?.region || 'plains';
const boss = S => (BOSSES[region(S)] || BOSSES.plains)[S.flags.bossPick || 0];

export default [
  {
    id: 'field_boss', age: [12, 99999], repeat: true, gap: 4, weight: 1.3,
    sprite: S => 'boss_' + (BOSSES[region(S)] ? region(S) : 'plains'),
    when: S => curseLure(S) > 1 || Math.random() < 0.7,
    lure: true,
    title: S => { S.flags.bossPick = Math.floor(Math.random() * (BOSSES[region(S)] || BOSSES.plains).length); return cat(b('A boss appears: ', 'บอสปรากฏ: '), boss(S).name); },
    text: S => cat(b('The ground shakes. ', 'พื้นดินสั่นสะเทือน '), boss(S).name, b(' blocks your path, and it has seen you.', ' ขวางทางคุณอยู่ และมันเห็นคุณแล้ว')),
    choices: S => [
      { label: b('Fight it', 'สู้กับมัน'), check: { stat: 'body', dc: boss(S).dc }, fight: true, ai: 1 + boss(S).tier * 0.1, risk: 1 + boss(S).tier * 0.4,
        win: () => {
          const X = boss(G.S), t = X.tier;
          G.S.bossKills = (G.S.bossKills || 0) + 1;
          jade(40 * t); add('body', 1 + t); spirit(5);
          findLoot(G.S, 1) || findLoot(G.S, 1);
          // rare gear: epic from any boss now and then; legend from the far lands; myth only from the darkest and highest; impossible almost never
          const drop = r => { const pool = Object.keys(INV).filter(k => INV[k].kind === 'gear' && INV[k].tier === r); if (pool.length) gain(pick(pool)); };
          if (t >= 5 && Math.random() < 0.004) drop(6);
          else if (t >= 4 && Math.random() < 0.03) drop(5);
          else if (t >= 3 && Math.random() < 0.08) drop(4);
          else if (Math.random() < 0.15) drop(3);
          remember(cat(b('You defeat ', 'คุณปราบ'), X.name, b('.', '')));
        },
        lose: () => {
          const X = boss(G.S);
          health(-15 - X.tier * 8, cat(X.name, b(' throws you down and leaves.', ' เหวี่ยงคุณลงพื้นแล้วจากไป')));
          if (Math.random() < 0.12) curse(pick(['beast_lure', 'wasting_body', 'shrunken_fate']), b('Its blood stains you.', 'เลือดของมันเปื้อนตัวคุณ'));
        } },
      { label: b('Slip away', 'หลบหนีไป'), check: { stat: 'qi', dc: 'easy' }, ai: 1, risk: 0.6,
        win: () => say(b('You get away while it is still turning.', 'คุณหนีไปได้ขณะที่มันยังหันตัวอยู่')),
        lose: () => health(-10, b('It catches you a glancing blow as you run.', 'มันฟาดเฉี่ยวคุณขณะที่วิ่งหนี')) },
    ],
  },
];

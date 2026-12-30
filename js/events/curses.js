// Curses: how you catch them and how you break them. The curses themselves are in curses.js.
import { G, say, remember } from '../state.js';
import { add, health, jade, corrupt, curse, liftCurse, ageless } from '../status.js';
import { CURSES, cursed } from '../curses.js';
import { pick } from '../util.js';
import { PLACE } from '../world.js';
import { b, cat } from '../i18n.js';

const at = (...ids) => S => ids.includes(S.place);
const fresh = (S, ids) => ids.filter(id => !cursed(S, id));
const hex = (ids, why) => () => { const left = fresh(G.S, ids); if (left.length) curse(pick(left), why); };

export default [
  {
    id: 'cursed_ground', age: [16, 99999], repeat: true, gap: 30, weight: 0.8, sprite: 'shrine', scene: 'cemetery',
    when: S => ['haunt', 'dark', 'west', 'forest'].includes(PLACE[S.place]?.region) || Math.random() < 0.05,
    title: b('A broken shrine', 'ศาลเจ้าที่พังทลาย'),
    text: b('Off the road stands a shrine split in two. The offerings are rotten, and something under the stone is still angry.', 'ข้างทางมีศาลเจ้าที่แตกเป็นสองซีก ของเซ่นไหว้เน่าเสีย และบางสิ่งใต้หินยังคงโกรธแค้น'),
    choices: [
      { label: b('Mend the shrine', 'ซ่อมแซมศาลเจ้า'), check: { stat: 'qi', dc: 'hard' }, ai: 1, risk: 1,
        win: () => { add('qi', 2); say(b('The anger under the stone settles. You feel lighter.', 'ความโกรธใต้หินสงบลง คุณรู้สึกเบาสบาย')); },
        lose: hex(['shrunken_fate', 'beggar_luck', 'outcast', 'wasting_body', 'fading_arts', 'beast_lure', 'hollow_heart', 'withering', 'iron_shackles', 'crow_omen', 'thousand_needles', 'greedy_spirit', 'moth_heart', 'broken_dice', 'tainted_blood', 'dull_mind'], b('The stone cracks further, and the anger climbs into you.', 'หินแตกร้าวมากขึ้น และความโกรธก็คืบคลานเข้าสู่ตัวคุณ')) },
      { label: b('Walk on quickly', 'รีบเดินผ่านไป'), ai: 1.1, win: () => say(b('You do not look back.', 'คุณไม่หันกลับไปมอง')) },
    ],
  },
  {
    id: 'witch_hex', age: [14, 99999], repeat: true, gap: 25, weight: 1.2, sprite: 'mage', scene: 'cemetery',
    when: S => at('rot_swamp', 'ghost_village', 'firefly_marsh', 'old_cemetery', 'lower_slums')(S) || Math.random() < 0.06,
    title: b('The swamp witch', 'แม่มดหนองน้ำ'),
    text: b('An old woman with a crow on her shoulder blocks the path. “Your fortune is heavy today. Lighten it with a little jade, or I will lighten it for you.”', 'หญิงชราที่มีอีกาเกาะไหล่ขวางทางไว้ "ดวงของเจ้าวันนี้หนักนัก แบ่งหยกมาสักหน่อย ไม่เช่นนั้นข้าจะทำให้มันเบาลงเอง"'),
    choices: [
      { label: b('Pay her 40 jade', 'จ่ายนาง 40 หยก'), info: b('Safe', 'ปลอดภัย'), need: s => s.jade >= 40, ai: 1.2, win: () => { jade(-40); say(b('She bites the coin and cackles off into the reeds.', 'นางกัดเหรียญแล้วหัวเราะคิกคักหายไปในกอกก')); } },
      { label: b('Talk your way past', 'พูดหว่านล้อมผ่านไป'), info: b('Charm roll · fail and be cursed', 'ทอยเสน่ห์ · พลาดแล้วต้องคำสาป'), check: { stat: 'charm', dc: 'medium' }, ai: 1, risk: 1.2,
        win: () => { add('charm', 1); say(b('She laughs, pats your cheek and lets you go.', 'นางหัวเราะ ตบแก้มคุณเบา ๆ แล้วปล่อยไป')); }, lose: hex(['black_cat', 'solitude', 'hungry_ghost', 'beggar_luck', 'shrunken_fate'], b('The crow screams your name.', 'อีกากรีดร้องชื่อของคุณ')) },
      { label: b('Strike her down', 'ฟาดนางให้ล้ม'), info: b('Body roll · a fight with a witch', 'ทอยกาย · สู้กับแม่มด'), check: { stat: 'body', dc: 'hard' }, fight: true, ai: 0.8, risk: 1.8,
        win: () => { jade(60); corrupt(8); hex(['blood_moon'], b('With her last breath she spits a curse.', 'นางถ่มคำสาปออกมาพร้อมลมหายใจสุดท้าย'))(); }, lose: () => { health(-15); hex(['withering', 'sealed', 'fading_arts', 'hollow_heart'], b('Her fingers brush your chest and something inside goes grey.', 'นิ้วของนางแตะอกคุณ และบางอย่างข้างในกลายเป็นสีเทา'))(); } },
    ],
  },
  {
    id: 'cursed_relic', age: [16, 99999], repeat: true, gap: 30, sprite: 'chest', scene: 'cemetery',
    when: S => at('buried_tomb', 'bone_pagoda', 'demon_gate', 'west_desert', 'blood_wastes')(S) || Math.random() < 0.04,
    title: b('A jade crown in the dust', 'มงกุฎหยกในฝุ่น'),
    text: b('A crown of green jade lies among old bones, worth a fortune. The bones around it all point away from it, as if they died running.', 'มงกุฎหยกเขียวราคามหาศาลวางอยู่ท่ามกลางกระดูกเก่า กระดูกรอบ ๆ ล้วนชี้ออกห่างจากมัน ราวกับตายขณะกำลังวิ่งหนี'),
    choices: [
      { label: b('Read the signs first', 'อ่านลางก่อน'), info: b('Analysis roll · take it safely, or be cursed', 'ทอยการวิเคราะห์ · หยิบได้อย่างปลอดภัย หรือต้องคำสาป'), check: { stat: 'mind', dc: 'hard' }, ai: 1.3, risk: 1,
        win: () => { jade(120); say(b('You wrap it in salt and red string. The curse stays in the bones.', 'คุณห่อมันด้วยเกลือและด้ายแดง คำสาปจึงคงอยู่กับกระดูก')); }, lose: () => { jade(120); hex(['hungry_ghost', 'black_cat', 'outcast', 'wasting_body'], b('The crown is cold in your hands.', 'มงกุฎเย็นเฉียบในมือคุณ'))(); } },
      { label: b('Grab it and run', 'คว้าแล้ววิ่ง'), info: b('+150 jade and a curse', '+150 หยกพร้อมคำสาป'), ai: 0.6, win: () => { jade(150); hex(['hungry_ghost', 'withering', 'black_cat', 'beast_lure', 'shrunken_fate'], b('Behind you, the bones turn to watch.', 'ข้างหลังคุณ กระดูกหันมามอง'))(); } },
      { label: b('Leave it with the dead', 'ทิ้งไว้กับคนตาย'), info: b('Safe', 'ปลอดภัย'), ai: 1, win: () => add('mind', 1) },
    ],
  },
  {
    id: 'heaven_punish', age: [100, 99999], repeat: true, gap: 80, weight: 1.5, sprite: 'guard', scene: 'heaven',
    when: S => ageless(S) && !cursed(S, 'setting_sun'),
    title: b('Heaven notices you', 'สวรรค์มองเห็นคุณ'),
    text: b('Clouds gather into a great eye. Heaven does not like those who refuse to die. A judge in gold armor reads out your sentence: the setting sun.', 'เมฆรวมตัวเป็นดวงตามหึมา สวรรค์ไม่ชอบผู้ที่ปฏิเสธความตาย ตุลาการในเกราะทองอ่านคำพิพากษา: ตะวันลับ'),
    choices: [
      { label: b('Defy heaven', 'ท้าทายสวรรค์'), info: b('Qi roll · fail and you can age again', 'ทอยปราณ · พลาดแล้วจะกลับมาแก่ได้'), check: { stat: 'qi', dc: 'heroic' }, fight: true, ai: 1.2, risk: 1.5,
        win: () => { add('qi', 4); say(b('The eye blinks and the clouds break apart.', 'ดวงตากะพริบและเมฆก็แตกกระจาย')); }, lose: () => curse('setting_sun') },
      { label: b('Bow and accept', 'ก้มรับคำพิพากษา'), info: b('Become mortal again, heal your heart', 'กลับเป็นปุถุชน หัวใจได้รับการเยียวยา'), ai: 0.4, win: () => { curse('setting_sun'); corrupt(-20); } },
    ],
  },
  {
    id: 'curse_breaker', age: [10, 99999], repeat: true, gap: 6, weight: 2, sprite: 'monk', scene: 'sect',
    when: S => (S.curses || []).length > 0 && (at('bell_town', 'stone_bell', 'peach_garden', 'flowing_cloud', 'celestial_stairs')(S) || Math.random() < 0.3),
    title: b('The exorcist monk', 'พระผู้ขับไล่'),
    text: S => cat(b('A monk with a string of peach-wood beads looks at you and frowns. “You carry ', 'พระรูปหนึ่งถือประคำไม้ท้อมองคุณแล้วขมวดคิ้ว "เจ้าแบกคำสาป '), String(S.curses.length), b(' curse(s). The newest is ', ' อย่างไว้ อย่างล่าสุดคือ'), CURSES[S.curses[S.curses.length - 1]].name, b('.”', '"')),
    choices: S => { const id = S.curses[S.curses.length - 1], cost = 50 + 25 * S.curses.length;
      if (!id) return [{ label: b('Thank the monk', 'ขอบคุณพระ'), info: '', ai: 1, win: () => {} }];
      return [
      { label: cat(b('Pay for the rite: ', 'จ่ายค่าพิธี: '), String(cost), b(' jade', ' หยก')), info: cat(b('Break ', 'ถอน'), CURSES[id].name), need: s => s.jade >= cost, ai: 1.6, win: () => { jade(-cost); liftCurse(id); } },
      { label: b('Endure the rite', 'อดทนผ่านพิธี'), info: b('Qi roll · free', 'ทอยปราณ · ไม่เสียเงิน'), check: { stat: 'qi', dc: 'hard' }, ai: 1.3, risk: 0.8, win: () => liftCurse(id), lose: () => health(-12, b('The curse fights back and the rite fails.', 'คำสาปต่อต้านและพิธีล้มเหลว')) },
      { label: b('Swallow the curse', 'กลืนคำสาปเข้าไป'), info: b('Turn it into power: +4 to a stat, the heart darkens', 'เปลี่ยนเป็นพลัง: สถานะ +4 ใจมืดลง'), ai: 0.5, win: () => { liftCurse(id); corrupt(18); add(pick(['body', 'mind', 'qi', 'charm']), 4); say(b('The monk steps back as the curse sinks into you and becomes yours.', 'พระถอยหนีเมื่อคำสาปจมลงในตัวคุณและกลายเป็นของคุณ')); } },
      { label: b('Keep it', 'เก็บไว้'), info: b('Walk on', 'เดินต่อไป'), ai: 0.2, win: () => {} },
    ]; },
  },
];

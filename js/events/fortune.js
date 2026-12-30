// Treasure and lottery. Treasure waits in every land: a map to follow, a chest under roots, a wreck,
// a dragon's hoard, a tomb full of traps, gold with a curse on it, a data vault, a fallen sect's
// treasury, a chest that bites. Lotteries are pure luck: buy a lantern ticket, wait for the draw
// at the next festival, and see. Every treasure happens once in a life; lotteries come back.
// To add one: add an entry to the list (two answers each, like every event).
import { G, say, remember } from '../state.js';
import { add, health, jade, spirit, corrupt, loot, curse } from '../status.js';
import { shiftVirtue } from '../karma.js';
import { PLACE } from '../world.js';
import { b, cat } from '../i18n.js';

const region = S => PLACE[S.place]?.region || 'plains';
const at = (...r) => S => r.includes(region(S));
const lvl = S => S.lvl || 1;
const big = (S, n) => Math.round(n * (1 + lvl(S) / 10));
const here = S => S.place;
const tally = (k, n = 1) => { const c = (G.S.c ||= {}); c[k] = (c[k] || 0) + n; };
const found = n => { jade(n); tally('treasure'); tally('treasureJade', n); };

export default [
  // ---- treasure ----
  { id: 'treasure_map', age: [14, 99999], weight: 0.5, sprite: 'villager', scene: here,
    title: b('A torn treasure map', 'แผนที่สมบัติขาดวิ่น'),
    text: b('A drunk old sailor waves a stained map at you. “Half a jade-mountain buried out there, and I am too old to dig!”', 'กะลาสีแก่เมาเหล้าโบกแผนที่เปื้อนคราบให้คุณ “หยกครึ่งภูเขาฝังอยู่ที่นั่น และข้าแก่เกินจะขุดแล้ว!”'),
    choices: S => [
      { label: b('Buy the map · 15 jade', 'ซื้อแผนที่ · 15 หยก'), need: s => s.jade >= 15, check: { stat: 'lore', dc: 'medium' }, ai: 1.1,
        win: () => { jade(-15); G.S.flags.tmap = G.S.age; say(b('The marks are real. You can tell where it leads.', 'เครื่องหมายเป็นของจริง คุณดูออกว่ามันนำไปที่ไหน')); },
        lose: () => { jade(-15); say(b('The map is a drawing of a duck. You have been had.', 'แผนที่เป็นแค่รูปเป็ด คุณถูกหลอกเสียแล้ว')); } },
      { label: b('Listen to his story for free', 'ฟังเรื่องเล่าของเขาฟรี ๆ'), check: { stat: 'charm', dc: 'easy' }, ai: 0.9,
        win: () => { G.S.flags.tmap = G.S.age; add('charm', 1); say(b('He likes you, and tells you the spot for nothing.', 'เขาถูกชะตากับคุณ เลยบอกที่ซ่อนให้ฟรี')); },
        lose: () => say(b('He falls asleep halfway through.', 'เขาหลับไปกลางเรื่อง')) } ] },
  { id: 'treasure_dig', age: [14, 99999], weight: 3, sprite: 'chest', scene: here, when: S => S.flags.tmap != null && S.age >= S.flags.tmap + 0.5,
    title: b('X marks the spot', 'กากบาทคือที่ซ่อน'),
    text: b('You follow the map to a lonely spot. The ground under your feet sounds hollow.', 'คุณตามแผนที่มาถึงที่เปลี่ยว พื้นใต้เท้าฟังดูกลวง'),
    choices: S => [
      { label: b('Dig all night', 'ขุดทั้งคืน'), check: { stat: 'body', dc: 'medium' }, ai: 1.4,
        win: () => { delete G.S.flags.tmap; const n = big(G.S, 150); found(n); loot(); remember(cat(b('You dig up a buried chest: ', 'คุณขุดพบหีบสมบัติ: '), String(n), b(' jade and more.', ' หยกและอื่น ๆ'))); },
        lose: () => { delete G.S.flags.tmap; health(-6); found(big(G.S, 20)); say(b('Someone got here first. Only a few coins are left.', 'มีคนมาถึงก่อน เหลือเพียงเหรียญไม่กี่เหรียญ')); } },
      { label: b('Hire diggers and share it', 'จ้างคนขุดแล้วแบ่งกัน'), check: { stat: 'charm', dc: 'easy' }, ai: 1,
        win: () => { delete G.S.flags.tmap; const n = big(G.S, 80); found(n); say(cat(b('Half goes to the diggers. Your half: ', 'ครึ่งหนึ่งเป็นของคนขุด ส่วนของคุณ: '), String(n), b(' jade.', ' หยก'))); },
        lose: () => { delete G.S.flags.tmap; say(b('The diggers run off with the chest in the night.', 'คนขุดหอบหีบหนีไปกลางดึก')); } } ] },
  { id: 'treasure_roots', age: [10, 99999], weight: 0.4, sprite: 'chest', scene: here, when: at('forest', 'plains', 'peaks'),
    title: b('A chest under the roots', 'หีบใต้รากไม้'),
    text: b('Storm winds have torn up an old tree. Wrapped in its roots is an iron-bound chest.', 'พายุถอนต้นไม้เก่าขึ้นมา รากของมันพันหีบเหล็กใบหนึ่งไว้'),
    choices: S => [
      { label: b('Prise it open', 'งัดให้เปิด'), check: { stat: 'body', dc: 'medium' }, ai: 1.2,
        win: () => { found(big(G.S, 60)); loot(); }, lose: () => { health(-5); say(b('The lid will not move, and you hurt your back.', 'ฝาไม่ขยับ และคุณปวดหลัง')); } },
      { label: b('Pick the lock', 'สะเดาะกุญแจ'), check: { stat: 'agi', dc: 'medium' }, ai: 1.1,
        win: () => { found(big(G.S, 60)); loot(); }, lose: () => { say(b('A needle in the lock pricks you. Your hand goes numb for days.', 'เข็มในรูกุญแจตำมือ มือคุณชาไปหลายวัน')); health(-4); } } ] },
  { id: 'treasure_wreck', age: [14, 99999], weight: 0.6, sprite: 'chest', scene: here, when: at('coast'),
    title: b('A sunken wreck', 'ซากเรือจม'),
    text: b('At low tide the mast of a sunken treasure ship shows above the waves.', 'เมื่อน้ำลง เสากระโดงของเรือสมบัติที่จมโผล่พ้นคลื่นขึ้นมา'),
    choices: S => [
      { label: b('Dive for it', 'ดำน้ำลงไป'), check: { stat: 'agi', dc: 'hard' }, ai: 1.2, risk: 0.8,
        win: () => { found(big(G.S, 220)); loot(); loot(); remember(b('You dive the sunken wreck and come up with pearls and gold.', 'คุณดำลงไปที่ซากเรือ และขึ้นมาพร้อมไข่มุกและทองคำ')); },
        lose: () => health(-14, b('The current drags you under. You barely make it back.', 'กระแสน้ำลากคุณลงไป คุณรอดกลับมาอย่างหวุดหวิด')) },
      { label: b('Pay a pearl diver · 20 jade', 'จ้างนักดำน้ำ · 20 หยก'), need: s => s.jade >= 20, check: { stat: 'charm', dc: 'easy' }, ai: 1,
        win: () => { jade(-20); found(big(G.S, 90)); }, lose: () => { jade(-20); say(b('The diver comes up with nothing but seaweed.', 'นักดำน้ำขึ้นมาพร้อมสาหร่ายอย่างเดียว')); } } ] },
  { id: 'treasure_hoard', age: [30, 99999], weight: 0.4, sprite: 'boss', scene: here, when: at('peaks', 'heaven'),
    title: b('A dragon’s hoard', 'ขุมสมบัติมังกร'),
    text: b('In a cave above the clouds an old dragon sleeps on a hill of gold.', 'ในถ้ำเหนือเมฆ มังกรชราหลับอยู่บนเนินทองคำ'),
    choices: S => [
      { label: b('Steal what you can carry', 'ขโมยเท่าที่แบกไหว'), check: { stat: 'agi', dc: 'legendary' }, ai: 0.9, risk: 1.2, virtue: -2,
        win: () => { found(big(G.S, 900)); loot(); loot(); remember(b('You steal from a sleeping dragon and live to tell of it.', 'คุณขโมยสมบัติจากมังกรที่หลับอยู่ และรอดมาเล่าเรื่องได้')); },
        lose: () => health(-30, b('One golden eye opens. Fire follows you all the way down the mountain.', 'ตาสีทองข้างหนึ่งลืมขึ้น ไฟไล่ตามคุณลงไปตลอดทางลงเขา')) },
      { label: b('Leave an offering and bow', 'วางของถวายแล้วคำนับ'), ai: 1, virtue: 3,
        win: () => { jade(-Math.min(G.S.jade, 10)); spirit(8); add('qi', 2); say(b('The dragon breathes out in its sleep, and warm qi fills you.', 'มังกรถอนหายใจในยามหลับ และปราณอุ่น ๆ ไหลเข้าสู่ตัวคุณ')); } } ] },
  { id: 'treasure_tomb', age: [18, 99999], weight: 0.5, sprite: 'chest', scene: here, when: at('west', 'haunt'),
    title: b('A tomb of traps', 'สุสานกับดัก'),
    text: b('Sand has blown away from the door of a king’s tomb. Inside, gold glints between the pressure plates.', 'ทรายถูกลมพัดออกจากประตูสุสานกษัตริย์ ข้างในมีทองวาววับอยู่ระหว่างแผ่นกับดัก'),
    choices: S => [
      { label: b('Study the traps first', 'ศึกษากับดักก่อน'), check: { stat: 'mind', dc: 'hard' }, ai: 1.2,
        win: () => { found(big(G.S, 260)); loot(); remember(b('You walk the king’s tomb step by step and leave with his gold.', 'คุณเดินผ่านสุสานกษัตริย์ทีละก้าว และออกมาพร้อมทองของเขา')); },
        lose: () => health(-10, b('A dart finds your shoulder. You leave empty-handed.', 'ลูกดอกปักไหล่คุณ คุณออกมามือเปล่า')) },
      { label: b('Run in, grab and run out', 'วิ่งเข้าไปคว้าแล้ววิ่งออก'), check: { stat: 'body', dc: 'hard' }, ai: 1,
        win: () => found(big(G.S, 180)), lose: () => health(-18, b('The ceiling comes down behind you. You crawl out bleeding.', 'เพดานถล่มตามหลัง คุณคลานออกมาเลือดโชก')) } ] },
  { id: 'treasure_cursed', age: [16, 99999], weight: 0.5, sprite: 'chest_dim', scene: here, when: at('haunt', 'dark'),
    title: b('Gold that whispers', 'ทองที่กระซิบ'),
    text: b('A pile of old coins sits on a grave. When you come close, they whisper your name.', 'กองเหรียญเก่าวางอยู่บนหลุมศพ พอคุณเข้าใกล้ มันกระซิบเรียกชื่อคุณ'),
    choices: S => [
      { label: b('Take the gold', 'เอาทองไป'), ai: 0.9, virtue: -3,
        win: () => { found(big(G.S, 300)); if (Math.random() < 0.5) curse('greedy_spirit', b('The dead want their gold back.', 'คนตายต้องการทองของพวกเขาคืน')); else corrupt(6); } },
      { label: b('Burn incense and leave it', 'จุดธูปแล้วจากไป'), ai: 1, virtue: 2,
        win: () => { spirit(5); say(b('The whispering stops, and the night feels lighter.', 'เสียงกระซิบเงียบลง ค่ำคืนรู้สึกเบาลง')); } } ] },
  { id: 'treasure_vault', age: [16, 99999], weight: 0.6, sprite: 'drone', scene: here, when: at('neon'),
    title: b('A forgotten data vault', 'คลังข้อมูลที่ถูกลืม'),
    text: b('A dead corporation’s vault still hums under the streets, its credit chips untouched.', 'คลังของบริษัทที่ล่มสลายยังส่งเสียงหึ่งอยู่ใต้ถนน ชิปเครดิตข้างในยังไม่มีใครแตะ'),
    choices: S => [
      { label: b('Hack the lock', 'แฮกระบบล็อก'), check: { stat: 'mind', dc: 'hard' }, ai: 1.2,
        win: () => { found(big(G.S, 250)); remember(b('You crack a dead company’s vault and drain its credit.', 'คุณเจาะคลังของบริษัทที่ล่มสลายและดูดเครดิตออกมา')); },
        lose: () => health(-12, b('Security turrets wake up. You run.', 'ป้อมปืนรักษาความปลอดภัยตื่นขึ้น คุณวิ่งหนี')) },
      { label: b('Sell the location', 'ขายข้อมูลที่ตั้ง'), check: { stat: 'charm', dc: 'easy' }, ai: 1,
        win: () => found(big(G.S, 70)), lose: () => say(b('Nobody believes a vault like that still exists.', 'ไม่มีใครเชื่อว่าคลังแบบนั้นยังมีอยู่')) } ] },
  { id: 'treasure_sect', age: [20, 99999], weight: 0.5, sprite: 'chest', scene: here, when: at('sects', 'peaks'),
    title: b('A fallen sect’s treasury', 'คลังของสำนักที่ล่มสลาย'),
    text: b('Behind a waterfall you find the sealed treasury of a sect destroyed a century ago.', 'หลังน้ำตก คุณพบคลังที่ถูกผนึกของสำนักที่ถูกทำลายไปเมื่อร้อยปีก่อน'),
    choices: S => [
      { label: b('Keep it all', 'เก็บไว้ทั้งหมด'), check: { stat: 'qi', dc: 'hard' }, ai: 1.1, virtue: -1,
        win: () => { found(big(G.S, 200)); loot(); loot(); }, lose: () => health(-10, b('The seal’s last guardian strikes you down.', 'ผู้พิทักษ์ผนึกคนสุดท้ายฟาดคุณล้มลง')) },
      { label: b('Return it to the sects', 'คืนให้สำนักต่าง ๆ'), ai: 1, virtue: 6,
        win: () => { found(big(G.S, 40)); spirit(8); add('charm', 3); remember(b('You return a fallen sect’s treasury. The sects will remember your name.', 'คุณคืนคลังของสำนักที่ล่มสลาย สำนักต่าง ๆ จะจดจำชื่อคุณ')); } } ] },
  { id: 'treasure_mimic', age: [20, 99999], weight: 0.4, sprite: 'chest', scene: here,
    title: b('A chest with teeth', 'หีบมีฟัน'),
    text: b('A fine lacquered chest sits alone on the road. It is breathing.', 'หีบลงรักงดงามตั้งอยู่โดดเดี่ยวกลางถนน และมันกำลังหายใจ'),
    choices: S => [
      { label: b('Fight it for what is inside', 'สู้เพื่อของข้างใน'), check: { stat: 'body', dc: 'medium' }, fight: true, ai: 1.1,
        win: () => { found(big(G.S, 120)); loot(); }, lose: () => health(-12, b('It bites, hard, and scuttles off.', 'มันกัดอย่างแรง แล้ววิ่งหนีไป')) },
      { label: b('Back away slowly', 'ค่อย ๆ ถอยออกมา'), ai: 0.8, win: () => say(b('It watches you go, a little disappointed.', 'มันมองคุณเดินจากไป ดูผิดหวังเล็กน้อย')) } ] },
  { id: 'treasure_strongbox', age: [12, 99999], weight: 0.5, sprite: 'chest', scene: here, when: at('plains', 'west', 'coast'),
    title: b('A merchant’s strongbox', 'หีบเหล็กของพ่อค้า'),
    text: b('After a flood you find a merchant’s strongbox in the mud. The merchant drowned; the village lost everything.', 'หลังน้ำท่วม คุณพบหีบเหล็กของพ่อค้าในโคลน พ่อค้าจมน้ำตาย หมู่บ้านสูญเสียทุกอย่าง'),
    choices: S => [
      { label: b('Share it with the village', 'แบ่งให้หมู่บ้าน'), ai: 1, virtue: 6,
        win: () => { found(big(G.S, 30)); spirit(10); remember(b('You share a drowned merchant’s gold with a flooded village.', 'คุณแบ่งทองของพ่อค้าที่จมน้ำให้หมู่บ้านที่ถูกน้ำท่วม')); } },
      { label: b('Keep it quietly', 'เก็บไว้เงียบ ๆ'), ai: 1, virtue: -4,
        win: () => { found(big(G.S, 140)); corrupt(3); } } ] },
  // ---- lottery ----
  { id: 'lotto_ticket', age: [14, 99999], repeat: true, gap: 4, weight: 0.5, sprite: 'merchant', scene: here, when: S => at('plains', 'neon', 'coast', 'sects')(S) && !S.lotto,
    title: b('The Lantern Festival lottery', 'สลากเทศกาลโคมไฟ'),
    text: b('A crier sells red lottery tickets for the Lantern Festival draw. “Ten jade! The prize is a fortune!”', 'คนป่าวประกาศขายสลากสีแดงสำหรับงานจับรางวัลเทศกาลโคมไฟ “สิบหยก! รางวัลคือโชคก้อนโต!”'),
    choices: S => [
      { label: b('Buy a ticket · 10 jade', 'ซื้อสลาก · 10 หยก'), need: s => s.jade >= 10, ai: (S.persona?.greedy || 50) > 55 ? 1.3 : 0.9,
        win: () => { jade(-10); const n = String(Math.floor(Math.random() * 1000)).padStart(3, '0'); G.S.lotto = { at: G.S.age + 0.5, n }; tally('tickets'); say(cat(b('Your number is ', 'เลขของคุณคือ '), n, b('. The draw is at the festival.', ' จับรางวัลในงานเทศกาล'))); } },
      { label: b('Keep your jade', 'เก็บหยกไว้'), ai: 1, win: () => say(b('The crier shrugs and moves on.', 'คนป่าวประกาศยักไหล่แล้วเดินต่อไป')) } ] },
  { id: 'lotto_draw', age: [14, 99999], repeat: true, gap: 0.4, weight: 6, sprite: 'market', scene: here, when: S => !!S.lotto && S.age >= S.lotto.at,
    title: b('The lottery draw', 'การจับสลาก'),
    text: S => cat(b('Lanterns fill the sky as the numbers are drawn. Your ticket: ', 'โคมลอยเต็มฟ้าขณะจับหมายเลข สลากของคุณ: '), S.lotto?.n || '???'),
    choices: S => [
      { label: b('Check your ticket', 'ตรวจสลากของคุณ'), ai: 1.2,
        win: () => { const S = G.S, r = Math.random(); delete S.lotto;
          if (r < 0.01) { const n = big(S, 3000); jade(n); tally('lottoBig'); remember(cat(b('You win the Lantern Festival jackpot: ', 'คุณถูกรางวัลใหญ่เทศกาลโคมไฟ: '), String(n), b(' jade!', ' หยก!'))); }
          else if (r < 0.08) { const n = big(S, 120); jade(n); tally('lottoWin'); say(cat(b('Two numbers match! You win ', 'ตรงกันสองตัว! คุณได้รางวัล '), String(n), b(' jade.', ' หยก'))); }
          else if (r < 0.25) { jade(10); tally('lottoWin'); say(b('The last number matches. You get your ten jade back.', 'เลขท้ายตรง คุณได้สิบหยกคืน')); }
          else { tally('lottoLose'); say(b('Not even close. Next year, maybe.', 'ไม่ใกล้เคียงเลย ปีหน้าอาจจะได้')); } } },
      { label: b('Give the ticket to a poor child', 'ให้สลากแก่เด็กยากจน'), ai: 0.7, virtue: 3,
        win: () => { const S = G.S; delete S.lotto; spirit(5); if (Math.random() < 0.08) { add('charm', 2); remember(b('The child you gave your ticket to wins, and their family never forgets you.', 'เด็กที่คุณให้สลากถูกรางวัล และครอบครัวของเขาไม่เคยลืมคุณ')); } else say(b('The child grins from ear to ear.', 'เด็กยิ้มกว้างจนแก้มแทบปริ')); } } ] },
  { id: 'lotto_quantum', age: [16, 99999], repeat: true, gap: 6, weight: 0.4, sprite: 'drone', scene: here, when: at('neon'),
    title: b('The Quantum Lottery', 'ลอตเตอรี่ควอนตัม'),
    text: b('A holo-sign spins: QUANTUM LOTTERY, 50 JADE, ONE IN A MILLION. A street kid whispers that the machine can be read.', 'ป้ายโฮโลหมุนวน: ลอตเตอรี่ควอนตัม 50 หยก หนึ่งในล้าน เด็กข้างถนนกระซิบว่าเครื่องนี้อ่านทางได้'),
    choices: S => [
      { label: b('Read the machine’s pattern', 'อ่านรูปแบบของเครื่อง'), need: s => s.jade >= 50, check: { stat: 'mind', dc: 'legendary' }, ai: 0.8, virtue: -2,
        win: () => { jade(-50); const n = big(G.S, 2000); jade(n); tally('lottoBig'); remember(cat(b('You beat the Quantum Lottery machine for ', 'คุณเอาชนะเครื่องลอตเตอรี่ควอนตัมได้ '), String(n), b(' jade.', ' หยก'))); },
        lose: () => { jade(-50); say(b('The machine reads you instead. Security escorts you out.', 'เครื่องอ่านทางคุณแทน เจ้าหน้าที่พาคุณออกไป')); } },
      { label: b('Walk past it', 'เดินผ่านไป'), ai: 1, win: () => say(b('One in a million is one in a million.', 'หนึ่งในล้านก็คือหนึ่งในล้าน')) } ] },
  { id: 'lotto_found', age: [12, 99999], weight: 0.4, sprite: 'villager', scene: here,
    title: b('A winning ticket in the street', 'สลากถูกรางวัลกลางถนน'),
    text: b('A lottery ticket blows against your foot. The number on it is the one that just won.', 'สลากใบหนึ่งปลิวมาติดเท้าคุณ หมายเลขบนนั้นคือเลขที่เพิ่งถูกรางวัล'),
    choices: S => [
      { label: b('Find the owner', 'ตามหาเจ้าของ'), check: { stat: 'charm', dc: 'medium' }, ai: 1, virtue: 4,
        win: () => { jade(big(G.S, 15)); spirit(8); say(b('A crying widow takes it from your hands, then presses a reward on you.', 'หญิงม่ายร้องไห้รับสลากจากมือคุณ แล้วยัดเยียดรางวัลให้')); },
        lose: () => { spirit(3); say(b('Nobody claims it. You leave it at the temple.', 'ไม่มีใครมาเอา คุณจึงฝากไว้ที่วัด')); } },
      { label: b('Claim the prize yourself', 'ขึ้นรางวัลเอง'), ai: 1, virtue: -4,
        win: () => { jade(big(G.S, 100)); tally('lottoWin'); } } ] },
  { id: 'fortune_sticks', age: [8, 99999], repeat: true, gap: 10, weight: 0.4, sprite: 'monk', scene: here, when: at('sects', 'plains', 'heaven'),
    title: b('Fortune sticks at the temple', 'เซียมซีที่วัด'),
    text: b('An old monk hands you a cup of fortune sticks. “Shake, and heaven will answer.”', 'พระชราส่งกระบอกเซียมซีให้คุณ “เขย่าเถิด แล้วสวรรค์จะตอบ”'),
    choices: S => [
      { label: b('Shake the sticks', 'เขย่าเซียมซี'), ai: 1.1,
        win: () => { const r = Math.random();
          if (r < 0.15) { spirit(12); jade(big(G.S, 40)); say(b('Stick number one: great fortune. A stranger repays an old debt to you that same day.', 'ใบที่หนึ่ง: โชคใหญ่ วันนั้นเองมีคนแปลกหน้ามาใช้หนี้เก่าให้คุณ')); }
          else if (r < 0.7) { spirit(5); say(b('A middling fortune: patience brings reward.', 'โชคปานกลาง: ความอดทนนำมาซึ่งรางวัล')); }
          else { spirit(-3); say(b('A poor fortune. The monk pats your shoulder: “Fortunes change.”', 'เซียมซีไม่ดี พระตบไหล่คุณ “ดวงชะตาเปลี่ยนได้”')); } } },
      { label: b('Make an offering instead', 'ถวายของแทน'), need: s => s.jade >= 5, ai: 0.8, virtue: 2,
        win: () => { jade(-5); spirit(6); } } ] },
];

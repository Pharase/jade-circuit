// Random events: 50 everyday stories, each told in its own way in all ten lands, so 500 events.
// The land fills in the words: who you meet, where, what you find, what you eat, what beast
// is near and what disaster comes. Each one happens once in a life (it can come again only from
// someone new, see map.js). Every event has two answers, and each answer can go well or badly.
// To add a story: add a line to STORIES. To add a land word: add it to WORDS for every land.
import { G, say, remember } from '../state.js';
import { add, health, jade, spirit, corrupt, loot, curse, moreYears } from '../status.js';
import { PLACE } from '../world.js';
import { BY_LAND, MONSTERS } from '../monsters.js';
import { b, cat } from '../i18n.js';

// ---- the words of each land ----
const W = (en, th) => ({ en, th });
const WORDS = {
  plains: { who: W('a rice farmer', 'ชาวนา'), spot: W('the rice paddies', 'ทุ่งนา'), thing: W('a jade hairpin', 'ปิ่นหยก'), food: W('sticky rice cakes', 'ขนมข้าวเหนียว'), danger: W('a flood', 'น้ำท่วม'), sprite: 'villager' },
  sects: { who: W('a young disciple', 'ศิษย์หนุ่ม'), spot: W('the training yard', 'ลานฝึก'), thing: W('a torn manual page', 'หน้าคัมภีร์ที่ขาด'), food: W('temple buns', 'ซาลาเปาวัด'), danger: W('a sparring accident', 'อุบัติเหตุจากการประลอง'), sprite: 'monk' },
  forest: { who: W('a woodcutter', 'คนตัดไม้'), spot: W('an old banyan tree', 'ต้นไทรเก่า'), thing: W('a glowing mushroom', 'เห็ดเรืองแสง'), food: W('roasted chestnuts', 'เกาลัดคั่ว'), danger: W('a wildfire', 'ไฟป่า'), sprite: 'villager' },
  coast: { who: W('a fisherwoman', 'หญิงชาวประมง'), spot: W('the tide pools', 'แอ่งน้ำทะเล'), thing: W('a black pearl', 'ไข่มุกดำ'), food: W('grilled fish', 'ปลาย่าง'), danger: W('a storm', 'พายุ'), sprite: 'merchant' },
  neon: { who: W('a street hacker', 'แฮกเกอร์ข้างถนน'), spot: W('a back alley', 'ตรอกหลังตึก'), thing: W('a data chip', 'ชิปข้อมูล'), food: W('noodles from a vending stall', 'บะหมี่จากแผงอัตโนมัติ'), danger: W('a blackout', 'ไฟดับทั้งเมือง'), sprite: 'scientist' },
  west: { who: W('a caravan guide', 'คนนำกองคาราวาน'), spot: W('a dry well', 'บ่อน้ำแห้ง'), thing: W('an old bronze coin', 'เหรียญสำริดโบราณ'), food: W('dried dates', 'อินทผลัมแห้ง'), danger: W('a sandstorm', 'พายุทราย'), sprite: 'merchant' },
  peaks: { who: W('a herb gatherer', 'คนเก็บสมุนไพร'), spot: W('a cliff ledge', 'หิ้งผา'), thing: W('a snow lotus', 'บัวหิมะ'), food: W('yak butter tea', 'ชาเนยจามรี'), danger: W('an avalanche', 'หิมะถล่ม'), sprite: 'master' },
  haunt: { who: W('a gravekeeper', 'คนเฝ้าสุสาน'), spot: W('a broken shrine', 'ศาลเจ้าร้าง'), thing: W('a silver bell', 'กระดิ่งเงิน'), food: W('cold offerings', 'ของเซ่นไหว้ที่เย็นชืด'), danger: W('a night of wailing', 'คืนแห่งเสียงคร่ำครวญ'), sprite: 'monk' },
  dark: { who: W('a slave who escaped the demons', 'ทาสที่หนีจากมาร'), spot: W('a crack full of lava', 'รอยแยกลาวา'), thing: W('a demon’s horn', 'เขาของมาร'), food: W('bitter roots', 'รากไม้ขม'), danger: W('a rain of ash', 'ฝนเถ้าถ่าน'), sprite: 'cultist' },
  heaven: { who: W('a celestial servant', 'นางกำนัลสวรรค์'), spot: W('a bridge of cloud', 'สะพานเมฆ'), thing: W('a peach seed', 'เมล็ดท้อสวรรค์'), food: W('drops of heavenly dew', 'น้ำค้างสวรรค์'), danger: W('a falling star', 'ดาวตก'), sprite: 'crane' },
};
const LANDS = Object.keys(WORDS);
const land = S => PLACE[S.place]?.region || 'plains';

// ---- what an answer does ----
// j: jade, h: health, s: spirit, c: corruption, y: years, l: loot, k: a curse,
// and any stat (body, agi, lore, mind, qi, charm)
function fx(o) {
  for (const [k, v] of Object.entries(o || {})) {
    if (k === 'j') jade(v); else if (k === 'h') health(v); else if (k === 's') spirit(v); else if (k === 'c') corrupt(v);
    else if (k === 'y') moreYears(v); else if (k === 'l') loot(); else if (k === 'k') { if (Math.random() < 0.5) curse(v); } else add(k, v);
  }
}
// fill {who} {spot} {thing} {food} {danger} {beast} {place} in a line
function fill(t, L, S, lang) {
  const w = WORDS[L], mon = MONSTERS[S.flags.rndMon] || MONSTERS[BY_LAND[L][0]], pl = PLACE[S.place]?.name || { en: '', th: '' };
  return t.replace(/\{(\w+)\}/g, (_, k) => k === 'beast' ? mon.name[lang] : k === 'place' ? pl[lang] : w[k]?.[lang] ?? k);
}
const say2 = (L, S, en, th) => b(fill(en, L, S, 'en'), fill(th, L, S, 'th'));

// ---- the stories ----
// [id, ages, title, text, answer A, answer B]
//   an answer: [label, stat or '', target, on a win, win line, on a loss, loss line]
const K = [5, 14], Y = [14, 35], A = [18, 400], E = [60, 99999], N = [8, 99999];
const STORIES = [
  ['lost_child', N, ['A lost child', 'เด็กหลงทาง'], ['A small child sits crying near {spot}. They have lost their family.', 'เด็กน้อยนั่งร้องไห้อยู่ใกล้{spot} หาครอบครัวไม่เจอ'],
    [['Carry them home', 'อุ้มไปส่งบ้าน'], 'agi', 'medium', { s: 6, charm: 1 }, ['You find the family by nightfall. The mother weeps with thanks.', 'คุณพบครอบครัวก่อนค่ำ แม่ร้องไห้ขอบคุณ'], { h: -3 }, ['You walk in circles until dawn, but at last someone knows the child.', 'คุณเดินวนจนรุ่งสาง แต่ในที่สุดก็มีคนรู้จักเด็ก']],
    [['Ask around for the parents', 'ถามหาพ่อแม่ของเด็ก'], 'charm', 'easy', { s: 4, charm: 1 }, ['{who} knows the family and takes the child home.', '{who}รู้จักครอบครัวนี้และพาเด็กกลับบ้าน'], { s: -2 }, ['Nobody will listen to you, and the child cries harder.', 'ไม่มีใครฟังคุณเลย เด็กยิ่งร้องหนักขึ้น']]],
  ['strange_find', N, ['Something shining', 'บางอย่างส่องประกาย'], ['Near {spot} you notice {thing}, half buried.', 'ใกล้{spot} คุณเห็น{thing}ฝังดินอยู่ครึ่งหนึ่ง'],
    [['Dig it out', 'ขุดขึ้นมา'], 'body', 'easy', { j: 25 }, ['It is {thing}, and a trader pays well for it.', 'มันคือ{thing} พ่อค้ารับซื้อในราคาดี'], { h: -4 }, ['The ground gives way and you twist your ankle.', 'พื้นทรุดลง ข้อเท้าคุณแพลง']],
    [['Leave it for its owner', 'ทิ้งไว้ให้เจ้าของ'], '', '', { s: 3 }, ['Days later {who} thanks you; it was theirs.', 'ไม่กี่วันต่อมา{who}มาขอบคุณ มันเป็นของเขา'], {}, ['']]],
  ['hungry_stranger', N, ['A hungry stranger', 'คนแปลกหน้าผู้หิวโหย'], ['{who} asks if you can spare some {food}.', '{who}ถามว่าพอจะแบ่ง{food}ให้ได้ไหม'],
    [['Share your meal', 'แบ่งอาหารให้'], '', '', { j: -3, s: 5, charm: 1 }, ['You eat together and talk till dark.', 'คุณกินด้วยกันและคุยจนค่ำ'], {}, ['']],
    [['Teach them to find their own', 'สอนให้หาอาหารเอง'], 'lore', 'medium', { lore: 2, s: 2 }, ['You show them what grows near {spot}. They will not go hungry again.', 'คุณชี้ให้ดูว่าอะไรกินได้ใกล้{spot} เขาจะไม่หิวอีก'], { s: -2 }, ['Your advice is wrong, and they leave hungrier.', 'คำแนะนำของคุณผิด เขาจากไปพร้อมความหิวที่มากขึ้น']]],
  ['beast_tracks', A, ['Fresh tracks', 'รอยเท้าสด'], ['There are huge tracks near {spot}. {beast} is close.', 'มีรอยเท้าใหญ่ใกล้{spot} {beast}อยู่ไม่ไกล'],
    [['Follow the tracks', 'ตามรอยไป'], 'agi', 'hard', { body: 2, l: 1 }, ['You find its den while it sleeps, and take what it hoarded.', 'คุณพบรังของมันตอนหลับ และนำของที่มันสะสมไว้มา'], { h: -12 }, ['It was waiting for you. You barely escape.', 'มันรออยู่แล้ว คุณหนีรอดมาได้อย่างหวุดหวิด']],
    [['Warn the people nearby', 'เตือนผู้คนแถวนั้น'], 'charm', 'easy', { s: 4, charm: 1 }, ['Everyone stays inside, and nobody is hurt.', 'ทุกคนอยู่ในบ้าน ไม่มีใครบาดเจ็บ'], { s: -3 }, ['No one believes you, until a goat goes missing.', 'ไม่มีใครเชื่อ จนกระทั่งแพะหายไปตัวหนึ่ง']]],
  ['disaster', N, ['Disaster strikes', 'ภัยพิบัติ'], ['Without warning, {danger} hits {place}.', 'โดยไม่มีสัญญาณเตือน {danger}ถล่ม{place}'],
    [['Help people get to safety', 'ช่วยพาผู้คนไปที่ปลอดภัย'], 'body', 'hard', { s: 8, charm: 2 }, ['You carry three people out yourself. They call you a hero.', 'คุณแบกผู้คนออกมาเองสามคน พวกเขาเรียกคุณว่าวีรบุรุษ'], { h: -15 }, ['You save one, but you are hurt badly doing it.', 'คุณช่วยได้หนึ่งคน แต่บาดเจ็บหนัก']],
    [['Save yourself', 'เอาตัวรอดก่อน'], 'agi', 'medium', { h: 0 }, ['You get away unhurt.', 'คุณรอดมาได้โดยไม่บาดเจ็บ'], { h: -10, s: -3 }, ['You are too slow, and it catches you anyway.', 'คุณช้าเกินไป และมันก็ตามทันจนได้']]],
  ['old_scroll', Y, ['An old scroll', 'คัมภีร์เก่า'], ['{who} sells an old scroll they cannot read.', '{who}ขายคัมภีร์เก่าที่ตัวเองอ่านไม่ออก'],
    [['Buy it and study it', 'ซื้อมาศึกษา'], 'lore', 'medium', { j: -10, lore: 3, qi: 1 }, ['It is a breathing method, and it works.', 'มันคือวิธีกำหนดลมหายใจ และได้ผลจริง'], { j: -10 }, ['It is only a laundry list. You paid 10 jade for it.', 'มันเป็นแค่รายการซักผ้า คุณเสียไป 10 หยก']],
    [['Read it for them', 'อ่านให้เขาฟัง'], 'lore', 'easy', { lore: 1, j: 5 }, ['They pay you a little for your trouble.', 'เขาให้เงินเล็กน้อยเป็นค่าเหนื่อย'], {}, ['The script is too old even for you.', 'อักษรเก่าเกินกว่าคุณจะอ่านออก']]],
  ['sick_neighbour', N, ['A neighbour falls ill', 'เพื่อนบ้านล้มป่วย'], ['{who} has a fever that will not break.', '{who}เป็นไข้ที่ไม่ยอมลด'],
    [['Brew medicine', 'ต้มยาให้'], 'lore', 'medium', { s: 5, lore: 1 }, ['By morning the fever is gone.', 'พอเช้าไข้ก็ลด'], { h: -3 }, ['You catch a little of it yourself.', 'คุณติดไข้มาเล็กน้อย']],
    [['Send for a healer', 'ไปตามหมอมา'], '', '', { j: -8, s: 3 }, ['The healer charges you, but they recover.', 'หมอคิดเงินคุณ แต่เขาก็หายดี'], {}, ['']]],
  ['bully', K, ['Picked on', 'ถูกรังแก'], ['Older children push you down near {spot} and laugh.', 'เด็กที่โตกว่าผลักคุณล้มใกล้{spot}แล้วหัวเราะ'],
    [['Push back', 'ผลักกลับ'], 'body', 'medium', { body: 2 }, ['They leave you alone after that.', 'หลังจากนั้นพวกเขาก็ไม่มายุ่งกับคุณอีก'], { h: -5 }, ['There are too many of them.', 'พวกเขามีมากเกินไป']],
    [['Make them laugh instead', 'ทำให้พวกเขาหัวเราะแทน'], 'charm', 'medium', { charm: 2, s: 2 }, ['By evening you are playing together.', 'พอเย็นคุณก็เล่นด้วยกันแล้ว'], { s: -3 }, ['They only laugh harder at you.', 'พวกเขายิ่งหัวเราะเยาะคุณหนักขึ้น']]],
  ['first_friend', K, ['A new friend', 'เพื่อนใหม่'], ['A child your age shows you a secret hideout at {spot}.', 'เด็กวัยเดียวกันพาคุณไปดูที่ซ่อนลับที่{spot}'],
    [['Swear to be friends forever', 'สาบานว่าจะเป็นเพื่อนกันตลอดไป'], '', '', { s: 6, charm: 1 }, ['You cut your thumbs and press them together.', 'คุณกรีดนิ้วโป้งแล้วประทับเข้าหากัน'], {}, ['']],
    [['Explore it together', 'สำรวจด้วยกัน'], 'agi', 'easy', { agi: 2, l: 1 }, ['Deep inside you find a forgotten box.', 'ลึกเข้าไปคุณพบกล่องที่ถูกลืม'], { h: -3 }, ['You scrape both knees getting out.', 'คุณถลอกเข่าทั้งสองข้างตอนออกมา']]],
  ['market_thief', N, ['A thief in the crowd', 'ขโมยในฝูงชน'], ['Someone snatches a purse from {who} and runs.', 'มีคนกระชากถุงเงินของ{who}แล้ววิ่งหนี'],
    [['Chase the thief', 'ไล่จับขโมย'], 'agi', 'medium', { agi: 1, s: 3, j: 8 }, ['You catch them, and the owner rewards you.', 'คุณจับได้ และเจ้าของให้รางวัล'], { h: -4 }, ['You trip over a cart and lose them.', 'คุณสะดุดเกวียนและคลาดกับขโมย']],
    [['Remember the thief’s face', 'จำหน้าขโมยไว้'], 'mind', 'medium', { mind: 2, j: 5 }, ['You point them out to the guards the next day.', 'วันรุ่งขึ้นคุณชี้ตัวให้ทหารยาม'], {}, ['Faces in a crowd all blur together.', 'ใบหน้าในฝูงชนพร่าเลือนไปหมด']]],
  ['wandering_monk', N, ['A wandering monk', 'พระธุดงค์'], ['A monk rests beside {spot} and offers to read your fortune.', 'พระรูปหนึ่งพักอยู่ข้าง{spot} และเสนอจะดูดวงให้'],
    [['Listen to the fortune', 'ฟังคำทำนาย'], 'qi', 'medium', { s: 6, mind: 1 }, ['“A long road, and you will walk all of it.”', '“ทางยาวไกล และเจ้าจะเดินจนสุดทาง”'], { s: -4 }, ['“A shadow follows you.” You sleep badly for a week.', '“เงาหนึ่งตามเจ้าอยู่” คุณนอนไม่หลับไปทั้งสัปดาห์']],
    [['Give alms and walk on', 'ถวายทานแล้วเดินต่อ'], '', '', { j: -2, s: 3 }, ['He blesses you as you go.', 'ท่านให้พรขณะคุณเดินจากไป'], {}, ['']]],
  ['broken_bridge', A, ['A broken bridge', 'สะพานขาด'], ['The way through {place} is cut by a broken bridge.', 'ทางผ่าน{place}ถูกตัดขาดเพราะสะพานพัง'],
    [['Leap across', 'กระโดดข้าม'], 'agi', 'hard', { agi: 2 }, ['You land on the far side, light as a sparrow.', 'คุณลงถึงอีกฝั่งเบาราวนกกระจอก'], { h: -12 }, ['You fall short and climb out soaked and bruised.', 'คุณกระโดดไม่ถึงและปีนขึ้นมาทั้งเปียกทั้งช้ำ']],
    [['Help rebuild it', 'ช่วยสร้างใหม่'], 'body', 'medium', { body: 2, s: 4, j: 6 }, ['The village pays you, and the bridge holds.', 'หมู่บ้านจ่ายเงินให้ และสะพานก็แข็งแรง'], { h: -5 }, ['A beam slips and bruises your arm.', 'คานลื่นหลุดและกระแทกแขนคุณ']]],
  ['ghost_whisper', N, ['A whisper at night', 'เสียงกระซิบยามค่ำ'], ['At night, someone whispers your name from {spot}.', 'ยามค่ำ มีใครบางคนกระซิบชื่อคุณจาก{spot}'],
    [['Answer the voice', 'ขานรับเสียงนั้น'], 'qi', 'hard', { qi: 3, y: 2 }, ['A gentle spirit thanks you for listening and blesses you.', 'วิญญาณใจดีขอบคุณที่ฟังและให้พรคุณ'], { s: -6, k: 'hungry_ghost' }, ['Something cold follows you home.', 'มีบางอย่างเย็นเยียบตามคุณกลับบ้าน']],
    [['Light incense and pray', 'จุดธูปและสวดมนต์'], '', '', { s: 3 }, ['The whispering stops, and you sleep well.', 'เสียงกระซิบหยุดลง คุณหลับสนิท'], {}, ['']]],
  ['contest', Y, ['A contest of skill', 'การประชันฝีมือ'], ['{place} holds a contest, and the prize is 40 jade.', '{place}จัดการประชันฝีมือ รางวัลคือ 40 หยก'],
    [['Enter a test of strength', 'ลงแข่งด้านพละกำลัง'], 'body', 'hard', { j: 40, body: 2 }, ['You win the whole thing.', 'คุณชนะทั้งรายการ'], { h: -6 }, ['You lose in the first round.', 'คุณแพ้ตั้งแต่รอบแรก']],
    [['Enter a contest of wits', 'ลงแข่งด้านไหวพริบ'], 'mind', 'hard', { j: 40, mind: 2 }, ['Your answers leave the judges smiling.', 'คำตอบของคุณทำให้กรรมการยิ้ม'], { s: -3 }, ['You freeze in front of the crowd.', 'คุณยืนนิ่งต่อหน้าฝูงชน']]],
  ['love_letter', Y, ['A letter', 'จดหมาย'], ['Someone has left a letter for you at {spot}. It is a love letter.', 'มีคนวางจดหมายไว้ให้คุณที่{spot} เป็นจดหมายรัก'],
    [['Find out who wrote it', 'ตามหาว่าใครเขียน'], 'mind', 'medium', { s: 8, charm: 1 }, ['It is {who}, who blushes and runs away, then comes back.', 'คือ{who} ที่หน้าแดงแล้ววิ่งหนี ก่อนจะเดินกลับมา'], { s: -3 }, ['You ask the wrong person, and the whole town laughs.', 'คุณถามผิดคน ทั้งเมืองหัวเราะ']],
    [['Write a reply and leave it there', 'เขียนตอบแล้ววางไว้ที่เดิม'], 'charm', 'easy', { s: 5, charm: 2 }, ['Letters go back and forth all season.', 'จดหมายส่งไปมาตลอดทั้งฤดู'], {}, ['Your reply is never collected.', 'ไม่มีใครมาเก็บจดหมายตอบของคุณ']]],
  ['gambler', A, ['A game of dice', 'วงลูกเต๋า'], ['{who} challenges you to a game of dice for 20 jade.', '{who}ท้าคุณเล่นลูกเต๋าเดิมพัน 20 หยก'],
    [['Play', 'เล่น'], 'mind', 'medium', { j: 20 }, ['You read the way they throw and win.', 'คุณอ่านท่าทอยของเขาออกและชนะ'], { j: -20 }, ['The dice were loaded. You lose 20 jade.', 'ลูกเต๋าถ่วงน้ำหนัก คุณเสีย 20 หยก']],
    [['Turn it down politely', 'ปฏิเสธอย่างสุภาพ'], '', '', { s: 1 }, ['They shrug and find another fool.', 'เขายักไหล่แล้วไปหาคนโง่คนอื่น'], {}, ['']]],
  ['injured_animal', N, ['A wounded animal', 'สัตว์บาดเจ็บ'], ['A wounded fox lies near {spot}, caught in a snare.', 'สุนัขจิ้งจอกบาดเจ็บนอนอยู่ใกล้{spot} ติดบ่วงอยู่'],
    [['Free it and bind the wound', 'ปล่อยมันและพันแผลให้'], 'agi', 'medium', { s: 6, qi: 1 }, ['It licks your hand before it limps away.', 'มันเลียมือคุณก่อนจะกะเผลกจากไป'], { h: -4 }, ['It bites you in its fear.', 'มันกัดคุณเพราะความกลัว']],
    [['Leave it to its fate', 'ปล่อยไปตามชะตา'], '', '', { s: -3, c: 2 }, ['Its cries follow you down the road.', 'เสียงร้องของมันตามคุณไปตลอดทาง'], {}, ['']]],
  ['elder_story', N, ['An elder’s tale', 'เรื่องเล่าของผู้เฒ่า'], ['An old {who} tells the story of how {place} began.', '{who}ผู้เฒ่าเล่าเรื่องว่า{place}ถือกำเนิดขึ้นอย่างไร'],
    [['Listen closely', 'ตั้งใจฟัง'], 'lore', 'easy', { lore: 2, s: 3 }, ['You remember every word.', 'คุณจำได้ทุกคำ'], {}, ['You drift off halfway through.', 'คุณเผลอหลับไปกลางเรื่อง']],
    [['Ask about the hidden parts', 'ถามถึงส่วนที่ถูกซ่อนไว้'], 'charm', 'medium', { lore: 2, l: 1 }, ['They lower their voice and tell you where something was buried.', 'เขาลดเสียงลงและบอกว่ามีของฝังอยู่ที่ไหน'], { s: -2 }, ['“Some things are not for children.”', '“บางเรื่องไม่ใช่เรื่องของเด็ก”']]],
  ['merchant_deal', A, ['A merchant’s offer', 'ข้อเสนอของพ่อค้า'], ['A merchant offers to sell you {thing} for 30 jade.', 'พ่อค้าเสนอขาย{thing}ให้คุณในราคา 30 หยก'],
    [['Haggle hard', 'ต่อรองอย่างหนัก'], 'charm', 'medium', { j: -15, l: 1 }, ['You get it for half the price.', 'คุณได้มาในราคาครึ่งเดียว'], { j: -30 }, ['You pay full price, and it is a fake.', 'คุณจ่ายเต็มราคา และมันเป็นของปลอม']],
    [['Check it is real first', 'ตรวจดูว่าของจริงก่อน'], 'mind', 'medium', { mind: 1, j: 10 }, ['It is fake. The merchant pays you to keep quiet.', 'มันเป็นของปลอม พ่อค้ายอมจ่ายให้คุณเงียบ'], {}, ['You cannot tell, so you walk away.', 'คุณดูไม่ออก จึงเดินจากไป']]],
  ['night_watch', A, ['The night watch', 'เวรยามกลางคืน'], ['{place} needs someone to keep watch tonight.', '{place}ต้องการคนเฝ้ายามคืนนี้'],
    [['Stand guard all night', 'ยืนเฝ้ายามทั้งคืน'], 'body', 'medium', { j: 12, body: 1 }, ['Dawn comes quietly, and you are paid.', 'รุ่งสางมาถึงอย่างสงบ คุณได้รับค่าจ้าง'], { h: -8 }, ['Bandits come, and you take a blow driving them off.', 'โจรมา และคุณโดนตีขณะไล่พวกมันไป']],
    [['Set traps instead', 'วางกับดักแทน'], 'lore', 'medium', { j: 12, lore: 1 }, ['Your traps catch two thieves.', 'กับดักของคุณจับขโมยได้สองคน'], { s: -2 }, ['Your traps catch the mayor’s goat.', 'กับดักของคุณจับได้แพะของนายอำเภอ']]],
  ['poison_well', A, ['A poisoned well', 'บ่อน้ำมีพิษ'], ['People who drank from the well at {spot} are falling sick.', 'คนที่ดื่มน้ำจากบ่อที่{spot}เริ่มล้มป่วย'],
    [['Find the poison', 'หาต้นตอของพิษ'], 'lore', 'hard', { lore: 2, s: 6, j: 15 }, ['A dead beast upstream. You clear it, and the water runs clean.', 'ซากสัตว์ต้นน้ำ คุณเก็บกวาดจนน้ำใสสะอาด'], { h: -8 }, ['You taste the water to test it. A mistake.', 'คุณชิมน้ำเพื่อทดสอบ เป็นความผิดพลาด']],
    [['Cure the sick with qi', 'รักษาคนป่วยด้วยปราณ'], 'qi', 'hard', { qi: 2, s: 6 }, ['Your qi draws the poison out of five people.', 'ปราณของคุณดึงพิษออกจากคนห้าคน'], { h: -6, qi: -1 }, ['The poison flows into you instead.', 'พิษไหลเข้าสู่ตัวคุณแทน']]],
  ['family_dinner', N, ['A family dinner', 'อาหารเย็นกับครอบครัว'], ['{who} invites you to share {food} with their family.', '{who}ชวนคุณมากิน{food}กับครอบครัว'],
    [['Accept gladly', 'ตอบรับด้วยความยินดี'], '', '', { s: 7, h: 3 }, ['The children laugh at your stories all night.', 'เด็ก ๆ หัวเราะกับเรื่องเล่าของคุณทั้งคืน'], {}, ['']],
    [['Bring a gift', 'นำของขวัญไปด้วย'], 'charm', 'easy', { j: -5, s: 9, charm: 1 }, ['They talk about your gift for years.', 'พวกเขาพูดถึงของขวัญของคุณไปอีกหลายปี'], { j: -5 }, ['Your gift is the one food they cannot eat.', 'ของขวัญของคุณเป็นอาหารชนิดเดียวที่พวกเขากินไม่ได้']]],
  ['storm_shelter', N, ['Caught in the rain', 'ติดฝน'], ['A sudden storm catches you near {spot}.', 'พายุฝนกะทันหันจับคุณไว้ใกล้{spot}'],
    [['Run for shelter', 'วิ่งหาที่หลบ'], 'agi', 'easy', { agi: 1 }, ['You reach a dry cave just in time.', 'คุณถึงถ้ำที่แห้งได้ทันเวลา'], { h: -4 }, ['You are soaked through and catch a chill.', 'คุณเปียกโชกและเป็นหวัด']],
    [['Sit in the rain and meditate', 'นั่งสมาธิกลางสายฝน'], 'qi', 'medium', { qi: 2, s: 3 }, ['The rain washes your mind clear.', 'สายฝนชำระจิตใจคุณจนใส'], { h: -6 }, ['You only get cold.', 'คุณได้แต่หนาว']]],
  ['rival_student', Y, ['A proud student', 'ลูกศิษย์ผู้หยิ่งยโส'], ['A proud young fighter mocks your training at {spot}.', 'นักสู้หนุ่มผู้หยิ่งยโสเยาะเย้ยการฝึกของคุณที่{spot}'],
    [['Accept the challenge', 'รับคำท้า'], 'body', 'hard', { body: 2, charm: 1 }, ['You put them in the dust, and they bow to you.', 'คุณล้มเขาลงกับพื้น และเขาคำนับคุณ'], { h: -8, s: -2 }, ['They were not boasting.', 'เขาไม่ได้โอ้อวด']],
    [['Ignore them and train harder', 'ไม่สนใจแล้วฝึกหนักขึ้น'], 'qi', 'medium', { qi: 1, body: 1 }, ['Months later they ask to train with you.', 'หลายเดือนต่อมาเขาขอฝึกกับคุณ'], { s: -2 }, ['Their words stay with you.', 'คำพูดของเขาติดอยู่ในใจคุณ']]],
  ['herb_hunt', N, ['Rare herbs', 'สมุนไพรหายาก'], ['{who} says a rare herb grows at {spot}.', '{who}บอกว่ามีสมุนไพรหายากขึ้นอยู่ที่{spot}'],
    [['Search for it', 'ออกตามหา'], 'lore', 'medium', { h: 8, lore: 1 }, ['You find it and brew a strong tonic.', 'คุณพบมันและต้มเป็นยาบำรุงอย่างดี'], { h: -4 }, ['You pick the wrong plant. Your stomach hurts for days.', 'คุณเก็บผิดต้น ปวดท้องไปหลายวัน']],
    [['Sell the tip to a healer', 'ขายข่าวให้หมอ'], 'charm', 'easy', { j: 15 }, ['The healer pays you on the spot.', 'หมอจ่ายเงินให้ทันที'], {}, ['The healer already knew.', 'หมอรู้อยู่แล้ว']]],
  ['secret_door', A, ['A hidden door', 'ประตูลับ'], ['Behind {spot} you find a door with no handle.', 'หลัง{spot} คุณพบประตูที่ไม่มีมือจับ'],
    [['Solve its lock', 'ไขกลไกล็อก'], 'mind', 'hard', { mind: 2, l: 1, j: 20 }, ['It opens on a forgotten treasure room.', 'ประตูเปิดสู่ห้องสมบัติที่ถูกลืม'], { h: -6 }, ['A dart shoots out of the wall.', 'ลูกดอกพุ่งออกมาจากกำแพง']],
    [['Break it down', 'พังประตู'], 'body', 'hard', { body: 2, l: 1 }, ['The door gives way to a dusty store room.', 'ประตูพังเผยให้เห็นห้องเก็บของเต็มฝุ่น'], { h: -8 }, ['The ceiling comes down with it.', 'เพดานพังลงมาด้วย']]],
  ['cursed_item', A, ['A cursed gift', 'ของขวัญต้องสาป'], ['A stranger presses {thing} into your hand and hurries away.', 'คนแปลกหน้ายัด{thing}ใส่มือคุณแล้วรีบเดินจากไป'],
    [['Keep it', 'เก็บไว้'], 'qi', 'hard', { j: 30 }, ['Your qi cleanses whatever was on it. It is worth a lot.', 'ปราณของคุณชำระสิ่งที่ติดอยู่ มันมีค่ามาก'], { k: 'black_cat', s: -4 }, ['Bad luck follows you from that day on.', 'โชคร้ายตามคุณมาตั้งแต่วันนั้น']],
    [['Throw it in the river', 'โยนทิ้งแม่น้ำ'], '', '', { s: 2 }, ['You feel lighter at once.', 'คุณรู้สึกเบาขึ้นทันที'], {}, ['']]],
  ['debt_collector', A, ['A debt collector', 'คนทวงหนี้'], ['A debt collector is shaking {who} for money they do not have.', 'คนทวงหนี้กำลังขู่{who}เอาเงินที่เขาไม่มี'],
    [['Pay their debt', 'จ่ายหนี้แทน'], '', '', { j: -25, s: 8, charm: 2 }, ['They promise to repay you one day.', 'เขาสัญญาว่าจะใช้คืนสักวัน'], {}, ['']],
    [['Scare the collector off', 'ขู่คนทวงหนี้ให้ไป'], 'body', 'medium', { s: 4 }, ['He leaves and does not come back.', 'เขาจากไปและไม่กลับมาอีก'], { h: -8, j: -5 }, ['He has friends, and they rough you up.', 'เขามีพวก และพวกนั้นซ้อมคุณ']]],
  ['travelling_show', N, ['A travelling show', 'คณะละครเร่'], ['A troupe of performers comes to {place}.', 'คณะนักแสดงมาถึง{place}'],
    [['Watch the show', 'ชมการแสดง'], '', '', { s: 6, j: -2 }, ['You laugh until your sides ache.', 'คุณหัวเราะจนท้องแข็ง'], {}, ['']],
    [['Ask to join them for a day', 'ขอร่วมแสดงหนึ่งวัน'], 'charm', 'medium', { charm: 3, j: 10 }, ['The crowd loves you.', 'ผู้ชมรักคุณ'], { s: -3 }, ['You forget your lines and the crowd boos.', 'คุณลืมบทและผู้ชมโห่']]],
  ['hermit_cave', A, ['A hermit’s cave', 'ถ้ำฤๅษี'], ['A hermit has lived alone at {spot} for forty years.', 'ฤๅษีคนหนึ่งอยู่ลำพังที่{spot}มาสี่สิบปี'],
    [['Ask to learn from them', 'ขอเรียนวิชา'], 'qi', 'hard', { qi: 3, y: 3 }, ['They teach you to breathe like the mountain.', 'ท่านสอนให้คุณหายใจดั่งขุนเขา'], { s: -3 }, ['“Come back when your heart is quiet.”', '“กลับมาเมื่อใจเจ้าสงบ”']],
    [['Bring them {food}', 'นำ{food}ไปฝาก'], '', '', { s: 5, y: 1 }, ['They share a cup of tea and a secret about long life.', 'ท่านแบ่งชาให้หนึ่งถ้วยพร้อมเคล็ดลับอายุยืน'], {}, ['']]],
  ['beast_attack', A, ['Ambushed', 'ถูกซุ่มโจมตี'], ['{beast} leaps out at you near {spot}!', '{beast}กระโจนเข้าใส่คุณใกล้{spot}!'],
    [['Fight it', 'สู้กับมัน'], 'body', 'hard', { body: 2, j: 20, l: 1 }, ['You drive it off and take a trophy.', 'คุณไล่มันไปได้และเก็บถ้วยรางวัลมา'], { h: -15 }, ['It mauls you before it runs.', 'มันขย้ำคุณก่อนจะวิ่งหนีไป']],
    [['Dodge and escape', 'หลบแล้วหนี'], 'agi', 'medium', { agi: 2 }, ['You are gone before it turns around.', 'คุณหายไปก่อนที่มันจะหันมา'], { h: -10 }, ['Its claws catch your back.', 'กรงเล็บของมันข่วนหลังคุณ']]],
  ['ruined_temple', A, ['A ruined temple', 'วัดร้าง'], ['You find a ruined temple near {spot}, its altar still warm.', 'คุณพบวัดร้างใกล้{spot} แท่นบูชายังอุ่นอยู่'],
    [['Pray at the altar', 'สวดที่แท่นบูชา'], 'qi', 'medium', { qi: 2, y: 2, s: 3 }, ['A warm light fills you.', 'แสงอบอุ่นไหลเข้าสู่ตัวคุณ'], { s: -4 }, ['Something answers, but not a god.', 'มีบางอย่างตอบรับ แต่ไม่ใช่เทพ']],
    [['Search the ruins', 'ค้นซากวัด'], 'agi', 'medium', { l: 1, j: 15 }, ['Under a fallen statue you find an offering box.', 'ใต้รูปปั้นที่ล้มอยู่ คุณพบกล่องเงินถวาย'], { h: -6, c: 3 }, ['A wall falls, and you feel you have done wrong.', 'กำแพงถล่มลงมา และคุณรู้สึกว่าทำผิด']]],
  ['map_fragment', A, ['Half a map', 'แผนที่ครึ่งแผ่น'], ['{who} sells you half of a treasure map.', '{who}ขายแผนที่สมบัติครึ่งแผ่นให้คุณ'],
    [['Work out the rest', 'คาดเดาส่วนที่เหลือ'], 'mind', 'hard', { j: 45, mind: 1 }, ['You guess right and dig up a chest.', 'คุณเดาถูกและขุดได้หีบหนึ่งใบ'], { j: -10 }, ['You dig for a week and find only rocks.', 'คุณขุดอยู่หนึ่งสัปดาห์ เจอแต่หิน']],
    [['Find the other half', 'ตามหาอีกครึ่งหนึ่ง'], 'charm', 'hard', { j: 35, charm: 1 }, ['The owner of the other half agrees to share.', 'เจ้าของอีกครึ่งตกลงแบ่งสมบัติกัน'], { s: -2 }, ['No one has it, or no one will say.', 'ไม่มีใครมี หรือไม่มีใครยอมพูด']]],
  ['old_soldier', E, ['An old soldier', 'ทหารแก่'], ['An old soldier, older than you, wants to talk about the wars.', 'ทหารแก่ที่อายุมากกว่าคุณอยากเล่าเรื่องสงคราม'],
    [['Swap war stories', 'แลกเปลี่ยนเรื่องสงคราม'], '', '', { s: 7 }, ['You laugh like young men again.', 'คุณหัวเราะราวกับยังเป็นหนุ่ม'], {}, ['']],
    [['Ask how he lived so long', 'ถามว่าเขาอยู่มาได้นานอย่างไร'], 'charm', 'easy', { y: 2, s: 3 }, ['“Walk every day. Never hold a grudge.”', '“เดินทุกวัน อย่าผูกใจเจ็บใคร”'], {}, ['He only says, “Luck.”', 'เขาตอบเพียงว่า “โชคช่วย”']]],
  ['aching_back', E, ['Stiff bones', 'กระดูกแข็งทื่อ'], ['Your back aches after a day near {spot}.', 'หลังของคุณปวดหลังจากอยู่ใกล้{spot}มาทั้งวัน'],
    [['Do gentle exercises', 'บริหารร่างกายเบา ๆ'], 'body', 'medium', { h: 6, body: 1 }, ['The stiffness eases.', 'ความแข็งเกร็งคลายลง'], { h: -4 }, ['You pull something.', 'คุณเคล็ดขัดยอก']],
    [['Rest and drink {food}', 'พักผ่อนและกิน{food}'], '', '', { h: 4, s: 2 }, ['A slow day is good for old bones.', 'วันสบาย ๆ ดีต่อกระดูกแก่ ๆ'], {}, ['']]],
  ['grandchild', E, ['A young visitor', 'ผู้มาเยือนตัวน้อย'], ['A child from {place} asks you to teach them something.', 'เด็กจาก{place}ขอให้คุณสอนอะไรสักอย่าง'],
    [['Teach them to fight', 'สอนการต่อสู้'], 'body', 'easy', { s: 8 }, ['They learn fast. You see yourself in them.', 'เด็กเรียนรู้ไว คุณเห็นตัวเองในตัวเขา'], { h: -2 }, ['They kick your shin by accident.', 'เด็กเผลอเตะหน้าแข้งคุณ']],
    [['Teach them to read', 'สอนการอ่าน'], 'lore', 'easy', { s: 8, lore: 1 }, ['They read their first poem to you.', 'เด็กอ่านกลอนบทแรกให้คุณฟัง'], {}, ['They would rather play outside.', 'เด็กอยากออกไปเล่นข้างนอกมากกว่า']]],
  ['festival', N, ['A festival', 'งานเทศกาล'], ['{place} is celebrating, with lanterns and {food}.', '{place}มีงานฉลอง มีโคมไฟและ{food}'],
    [['Dance all night', 'เต้นรำทั้งคืน'], 'agi', 'easy', { s: 8, agi: 1 }, ['You dance until the lanterns burn out.', 'คุณเต้นจนโคมไฟมอดดับ'], { h: -2 }, ['You step on everyone’s feet.', 'คุณเหยียบเท้าทุกคน']],
    [['Win a prize at the stalls', 'ชิงรางวัลที่ซุ้มเกม'], 'mind', 'medium', { j: 12, s: 3 }, ['You win a prize and a little jade.', 'คุณได้รางวัลและหยกเล็กน้อย'], { j: -4 }, ['The game was rigged.', 'เกมนั้นถูกโกง']]],
  ['lost_traveller', A, ['A lost traveller', 'นักเดินทางหลงทาง'], ['A traveller from far away is lost near {spot}.', 'นักเดินทางจากแดนไกลหลงทางอยู่ใกล้{spot}'],
    [['Guide them', 'นำทางให้'], 'lore', 'easy', { j: 8, s: 3 }, ['They pay you and tell you of their homeland.', 'เขาจ่ายเงินและเล่าเรื่องบ้านเกิดให้ฟัง'], { h: -3 }, ['You get lost too.', 'คุณก็หลงด้วย']],
    [['Draw them a map', 'วาดแผนที่ให้'], 'mind', 'easy', { mind: 1, s: 2 }, ['They find their way and send a letter of thanks.', 'เขาหาทางเจอและส่งจดหมายขอบคุณมา'], {}, ['Your map is upside down.', 'แผนที่ของคุณกลับหัว']]],
  ['bandit_toll', A, ['Bandits on the road', 'โจรดักปล้น'], ['Bandits block the road out of {place} and demand 20 jade.', 'โจรขวางทางออกจาก{place}และเรียกเงิน 20 หยก'],
    [['Fight your way through', 'ฝ่าออกไป'], 'body', 'hard', { body: 2, j: 15 }, ['They scatter, and drop their own purse.', 'พวกมันแตกกระเจิง และทำถุงเงินตก'], { h: -14, j: -20 }, ['They beat you and take the jade anyway.', 'พวกมันซ้อมคุณและเอาหยกไปอยู่ดี']],
    [['Talk them down', 'เจรจาให้ยอมถอย'], 'charm', 'hard', { charm: 2 }, ['By the end they are offering you a drink.', 'ในที่สุดพวกมันกลับชวนคุณดื่ม'], { j: -20 }, ['You pay the toll.', 'คุณจ่ายค่าผ่านทาง']]],
  ['spirit_fox', N, ['A fox spirit', 'ปีศาจจิ้งจอก'], ['A beautiful stranger with golden eyes asks you a question at {spot}.', 'คนแปลกหน้ารูปงามดวงตาสีทองถามคำถามคุณที่{spot}'],
    [['Answer honestly', 'ตอบอย่างซื่อตรง'], 'mind', 'medium', { mind: 2, y: 2 }, ['She laughs, pleased, and vanishes in a swirl of leaves.', 'นางหัวเราะอย่างพอใจ แล้วหายไปในวังวนใบไม้'], { s: -4 }, ['She frowns, and you lose a day you cannot remember.', 'นางขมวดคิ้ว และคุณสูญเสียหนึ่งวันที่จำไม่ได้']],
    [['Answer with a riddle of your own', 'ตอบด้วยปริศนาของตัวเอง'], 'charm', 'hard', { charm: 2, l: 1 }, ['She cannot solve it and pays you with a gift.', 'นางแก้ไม่ได้และมอบของขวัญให้คุณ'], { k: 'black_cat' }, ['She solves it at once and curses you for wasting her time.', 'นางแก้ได้ทันทีและสาปคุณที่ทำให้เสียเวลา']]],
  ['flood_rescue', A, ['Swept away', 'ถูกกระแสน้ำพัด'], ['{who} is swept into the river near {spot}.', '{who}ถูกกระแสน้ำพัดลงแม่น้ำใกล้{spot}'],
    [['Dive in after them', 'กระโดดลงไปช่วย'], 'body', 'hard', { s: 10, body: 1 }, ['You drag them to the bank alive.', 'คุณลากเขาขึ้นฝั่งได้อย่างปลอดภัย'], { h: -16 }, ['The current smashes you against the rocks.', 'กระแสน้ำซัดคุณกระแทกโขดหิน']],
    [['Throw a rope', 'โยนเชือกให้'], 'agi', 'medium', { s: 7 }, ['They catch it on the second throw.', 'เขาคว้าได้ในการโยนครั้งที่สอง'], { s: -6 }, ['The rope falls short, and others pull them out downstream.', 'เชือกสั้นไป คนอื่นช่วยเขาขึ้นมาที่ปลายน้ำ']]],
  ['scholar_debate', A, ['A scholar’s challenge', 'คำท้าของบัณฑิต'], ['A travelling scholar claims no one here can beat him in debate.', 'บัณฑิตพเนจรอ้างว่าไม่มีใครที่นี่โต้วาทีชนะเขาได้'],
    [['Debate him', 'โต้วาทีกับเขา'], 'mind', 'hard', { mind: 3, j: 15 }, ['You win, and the crowd carries you on their shoulders.', 'คุณชนะ ฝูงชนแบกคุณขึ้นบ่า'], { s: -4 }, ['He ties your words in knots.', 'เขาบิดคำพูดของคุณจนพันกันยุ่ง']],
    [['Ask him to teach you instead', 'ขอให้เขาสอนแทน'], 'lore', 'medium', { lore: 3 }, ['He is flattered and stays a month.', 'เขาพอใจและอยู่สอนหนึ่งเดือน'], {}, ['He is too proud to teach.', 'เขาหยิ่งเกินกว่าจะสอน']]],
  ['kind_deed', N, ['A small kindness', 'น้ำใจเล็ก ๆ'], ['{who} struggles to carry a heavy load past {spot}.', '{who}แบกของหนักผ่าน{spot}อย่างยากลำบาก'],
    [['Carry it for them', 'ช่วยแบก'], 'body', 'easy', { s: 4, body: 1 }, ['They thank you with {food}.', 'เขาขอบคุณด้วย{food}'], { h: -3 }, ['It is heavier than it looks.', 'มันหนักกว่าที่เห็น']],
    [['Walk past', 'เดินผ่านไป'], '', '', { s: -1 }, ['You feel their eyes on your back.', 'คุณรู้สึกถึงสายตาเขาที่จ้องหลังคุณ'], {}, ['']]],
  ['meditation_spot', A, ['A quiet place', 'ที่สงบ'], ['You find a place at {spot} where the qi is unusually strong.', 'คุณพบที่ที่{spot}ซึ่งปราณหนาแน่นผิดปกติ'],
    [['Meditate for a day', 'นั่งสมาธิหนึ่งวัน'], 'qi', 'medium', { qi: 3, y: 1 }, ['Your qi grows stronger and smoother.', 'ปราณของคุณแข็งแกร่งและราบรื่นขึ้น'], { h: -4 }, ['The wild qi knocks you out.', 'ปราณที่ป่าเถื่อนทำให้คุณหมดสติ']],
    [['Mark it and tell your sect', 'ทำเครื่องหมายแล้วบอกสำนัก'], 'charm', 'easy', { j: 20 }, ['Your sect rewards you.', 'สำนักให้รางวัลคุณ'], {}, ['No one believes you.', 'ไม่มีใครเชื่อคุณ']]],
  ['strange_merchant', A, ['A strange merchant', 'พ่อค้าประหลาด'], ['A merchant with no shadow offers to buy a year of your life for 100 jade.', 'พ่อค้าที่ไม่มีเงาเสนอซื้ออายุของคุณหนึ่งปีด้วย 100 หยก'],
    [['Sell a year', 'ขายอายุหนึ่งปี'], '', '', { j: 100, y: -1, c: 3 }, ['The jade is real. You feel a little colder.', 'หยกเป็นของจริง คุณรู้สึกหนาวขึ้นเล็กน้อย'], {}, ['']],
    [['Refuse and watch him', 'ปฏิเสธแล้วจับตาดูเขา'], 'mind', 'hard', { mind: 2, y: 2 }, ['You see him leave a year behind by mistake, and you take it.', 'คุณเห็นเขาทำอายุหนึ่งปีตกไว้ และคุณเก็บมันมา'], { s: -3 }, ['He vanishes, and you shiver for days.', 'เขาหายตัวไป และคุณหนาวสั่นอยู่หลายวัน']]],
  ['injured_warrior', A, ['A wounded warrior', 'นักรบบาดเจ็บ'], ['A wounded warrior lies near {spot}. Someone is hunting them.', 'นักรบบาดเจ็บนอนอยู่ใกล้{spot} มีคนกำลังตามล่าเขา'],
    [['Hide and heal them', 'ซ่อนและรักษาเขา'], 'lore', 'medium', { s: 6, l: 1 }, ['When they recover, they leave you their spare weapon.', 'เมื่อหายดี เขาทิ้งอาวุธสำรองไว้ให้คุณ'], { h: -10 }, ['The hunters find you both.', 'นักล่าพบตัวคุณทั้งคู่']],
    [['Ask who hunts them', 'ถามว่าใครตามล่า'], 'charm', 'medium', { mind: 1, j: 10 }, ['It is a long story, and they pay you to carry a message.', 'เรื่องยาว และเขาจ้างคุณส่งข่าว'], { s: -3 }, ['They do not trust you and crawl away.', 'เขาไม่ไว้ใจคุณและคลานหนีไป']]],
  ['dream_vision', N, ['A strange dream', 'ความฝันประหลาด'], ['You dream of {spot} and a voice calling you to a great purpose.', 'คุณฝันถึง{spot} และเสียงหนึ่งเรียกคุณสู่เป้าหมายยิ่งใหญ่'],
    [['Follow the dream', 'ทำตามความฝัน'], 'qi', 'medium', { s: 8, y: 1 }, ['You wake with a new reason to live.', 'คุณตื่นขึ้นพร้อมเหตุผลใหม่ในการมีชีวิต'], { s: -3 }, ['It was only a dream after all.', 'มันเป็นแค่ความฝันจริง ๆ']],
    [['Write it down and forget it', 'จดไว้แล้วลืมไป'], 'lore', 'easy', { lore: 1, s: 2 }, ['Years later you find the note and smile.', 'หลายปีต่อมาคุณพบบันทึกนั้นและยิ้มออก'], {}, ['']]],
  ['tea_master', A, ['A cup of tea', 'ชาหนึ่งถ้วย'], ['{who} offers you tea made with {thing}.', '{who}ยื่นชาที่ชงด้วย{thing}ให้คุณ'],
    [['Drink it', 'ดื่ม'], 'qi', 'medium', { h: 8, y: 1 }, ['It warms you to the bones.', 'มันอุ่นไปถึงกระดูก'], { h: -6 }, ['It is far too strong for you.', 'มันแรงเกินไปสำหรับคุณ']],
    [['Ask how it is made', 'ถามวิธีชง'], 'lore', 'easy', { lore: 2 }, ['They share the recipe.', 'เขาแบ่งปันสูตรให้'], {}, ['“A secret,” they smile.', '“ความลับ” เขายิ้ม']]],
  ['bad_omen', N, ['A bad omen', 'ลางร้าย'], ['A black bird lands on your doorstep and stares at you.', 'นกสีดำลงเกาะหน้าประตูบ้านและจ้องมองคุณ'],
    [['Chase it off', 'ไล่มันไป'], 'agi', 'easy', { s: 2 }, ['It flies away, and nothing happens.', 'มันบินไป และไม่มีอะไรเกิดขึ้น'], { k: 'black_cat' }, ['It comes back every day for a month.', 'มันกลับมาทุกวันตลอดหนึ่งเดือน']],
    [['Feed it', 'ให้อาหารมัน'], '', '', { s: 3, y: 1 }, ['It drops a shiny coin and leaves.', 'มันทิ้งเหรียญเงาวับไว้แล้วบินจากไป'], {}, ['']]],
  ['forge_help', A, ['A smith needs a hand', 'ช่างตีเหล็กต้องการผู้ช่วย'], ['The smith of {place} needs a strong arm at the forge for a day.', 'ช่างตีเหล็กแห่ง{place}ต้องการแขนแข็งแรงช่วยงานหนึ่งวัน'],
    [['Swing the hammer', 'เหวี่ยงค้อน'], 'body', 'medium', { body: 2, j: 10 }, ['You work until your arms burn, and you are paid well.', 'คุณทำงานจนแขนล้า และได้ค่าจ้างดี'], { h: -5 }, ['You burn your hand on the anvil.', 'มือคุณโดนทั่งร้อนลวก']],
    [['Watch and learn', 'ดูและเรียนรู้'], 'lore', 'medium', { lore: 2 }, ['You learn how good steel is folded.', 'คุณเรียนรู้วิธีพับเหล็กชั้นดี'], {}, ['It all looks like hitting things to you.', 'ทุกอย่างดูเหมือนแค่ทุบของ']]],
  ['singing_stranger', N, ['A song in the dark', 'บทเพลงในความมืด'], ['Someone is singing near {spot}, a song you knew as a child.', 'มีคนร้องเพลงใกล้{spot} เป็นเพลงที่คุณรู้จักตั้งแต่เด็ก'],
    [['Sing along', 'ร้องตาม'], 'charm', 'easy', { s: 7 }, ['The singer smiles and you sing until dawn.', 'ผู้ร้องยิ้ม และคุณร้องด้วยกันจนรุ่งสาง'], { s: -2 }, ['You forget the words, and the singer falls silent.', 'คุณลืมเนื้อเพลง และผู้ร้องก็เงียบไป']],
    [['Find the singer', 'ตามหาผู้ร้อง'], 'agi', 'medium', { s: 5, y: 1 }, ['It is an old friend you thought was dead.', 'เป็นเพื่อนเก่าที่คุณคิดว่าตายไปแล้ว'], { s: -4 }, ['There is no one there.', 'ไม่มีใครอยู่ที่นั่น']]],
  ['lucky_day', N, ['A lucky day', 'วันโชคดี'], ['Everything goes right today in {place}.', 'วันนี้ทุกอย่างราบรื่นใน{place}'],
    [['Spend it with friends', 'ใช้เวลากับเพื่อน'], '', '', { s: 6 }, ['You will remember this day.', 'คุณจะจดจำวันนี้ไว้'], {}, ['']],
    [['Push your luck', 'เสี่ยงโชคต่อ'], 'mind', 'medium', { j: 30 }, ['Your luck holds, and you win a little fortune.', 'โชคยังเข้าข้าง และคุณได้เงินก้อนเล็ก ๆ'], { j: -15 }, ['Luck runs out at dusk.', 'โชคหมดลงตอนพลบค่ำ']]],
  ['abandoned_house', A, ['An empty house', 'บ้านร้าง'], ['An empty house near {spot} has its door wide open.', 'บ้านร้างใกล้{spot}เปิดประตูอ้าค้างไว้'],
    [['Go in and look', 'เข้าไปดู'], 'qi', 'medium', { l: 1, j: 10 }, ['Whoever lived here left in a hurry, and left jade behind.', 'ใครที่อยู่ที่นี่รีบจากไปและทิ้งหยกไว้'], { s: -5, k: 'withering' }, ['Something in the dark does not want you there.', 'บางอย่างในความมืดไม่ต้องการให้คุณอยู่ที่นั่น']],
    [['Close the door and leave', 'ปิดประตูแล้วจากไป'], '', '', { s: 1 }, ['You hear it lock behind you.', 'คุณได้ยินเสียงประตูล็อกตามหลัง'], {}, ['']]],
  ['apprentice_offer', Y, ['An offer of work', 'ข้อเสนองาน'], ['{who} offers to take you on as an apprentice.', '{who}เสนอรับคุณเป็นลูกมือ'],
    [['Work hard for them', 'ทำงานหนักให้'], 'body', 'medium', { body: 1, j: 15 }, ['After a season you are paid and well trained.', 'หลังผ่านไปหนึ่งฤดู คุณได้ค่าจ้างและฝึกจนชำนาญ'], { s: -3 }, ['They are a cruel master. You leave.', 'เขาเป็นนายที่โหดร้าย คุณลาออก']],
    [['Learn their trade secrets', 'เรียนเคล็ดลับวิชาชีพ'], 'lore', 'medium', { lore: 2, mind: 1 }, ['You learn more than they meant to teach.', 'คุณเรียนรู้มากกว่าที่เขาตั้งใจสอน'], {}, ['They guard their secrets well.', 'เขาเก็บความลับไว้อย่างดี']]],
];

// ---- 50 stories × 10 lands = 500 events ----
const choice = (L, a, S) => {
  const [lab, stat, dc, win, winL, lose, loseL] = a;
  return { label: say2(L, S, lab[0], lab[1]), ...(stat ? { check: { stat, dc } } : {}), ai: 1 + (win.s || 0) / 20 + (win.j || 0) / 80, risk: stat ? 0.6 + (-(lose.h || 0)) / 25 : 0,
    win: () => { const S = G.S; fx(win); if (winL[0]) remember(say2(L, S, winL[0], winL[1])); },
    lose: () => { const S = G.S; fx(lose); if (loseL[0]) say(say2(L, S, loseL[0], loseL[1])); } };
};
// a little of each land's colour, so the same story reads differently from land to land
const ADDS = {
  plains: ['The rice stands tall around you.', 'ต้นข้าวสูงท่วมรอบตัวคุณ'], sects: ['Bells ring from the sect halls above.', 'เสียงระฆังดังจากหอสำนักเบื้องบน'],
  forest: ['Somewhere a bird you have never heard calls out.', 'ที่ไหนสักแห่งมีนกที่คุณไม่เคยได้ยินส่งเสียงร้อง'], coast: ['Salt wind tugs at your clothes.', 'ลมเค็มพัดเสื้อผ้าคุณ'],
  neon: ['Signs flicker overhead in a dozen colours.', 'ป้ายไฟกะพริบเหนือหัวนับสิบสี'], west: ['The sand is hot even through your boots.', 'ทรายร้อนจนทะลุรองเท้า'],
  peaks: ['Your breath turns to mist in the thin air.', 'ลมหายใจกลายเป็นไอในอากาศเบาบาง'], haunt: ['The air smells of old incense and grave earth.', 'อากาศมีกลิ่นธูปเก่าและดินหลุมศพ'],
  dark: ['The sky glows red, and ash drifts down.', 'ท้องฟ้าเรืองแดง และเถ้าถ่านลอยลงมา'], heaven: ['Clouds drift by beneath your feet.', 'เมฆลอยผ่านใต้เท้าคุณ'],
};
const events = [];
for (const [id, ages, title, text, A1, A2] of STORIES) for (const L of LANDS) events.push({
  id: 'rnd_' + id + '_' + L, age: ages, weight: 0.5,
  when: S => land(S) === L,
  sprite: S => (text[0].includes('{beast}') ? (S.flags.rndMon = BY_LAND[L][Math.floor(Math.random() * BY_LAND[L].length)]) : WORDS[L].sprite),
  scene: S => S.place,
  title: b(title[0], title[1]),
  text: S => cat(say2(L, S, text[0], text[1]), ' ', b(ADDS[L][0], ADDS[L][1])),
  choices: S => [choice(L, A1, S), choice(L, A2, S)],
});
export default events;

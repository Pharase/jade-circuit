// Languages. Text anywhere in the game can be a plain string or { en, th }.
// L(x) picks the current language. b(en, th) builds a two-language string.
// To add a language: add its code to LANGS and a column to UI, then give events that key.
export const LANGS = { en: 'English', th: 'ไทย' };
let lang = 'en';
try { lang = localStorage.getItem('jadecircuit.lang') || (navigator.language || '').startsWith('th') && 'th' || 'en'; } catch (e) {}

export const getLang = () => lang;
export function setLang(l) { lang = LANGS[l] ? l : 'en'; try { localStorage.setItem('jadecircuit.lang', lang); } catch (e) {} }
export const b = (en, th) => ({ en, th });
export function L(x) {
  if (x == null) return '';
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  return x[lang] ?? x.en ?? '';
}
// Join two-language pieces into one two-language string
export const cat = (...parts) => ({ en: parts.map(p => (typeof p === 'object' ? p.en : p)).join(''), th: parts.map(p => (typeof p === 'object' ? (p.th ?? p.en) : p)).join('') });

// Fixed words on the page
export const UI = {
  tagline: b('Live a whole life in a neon jianghu, from your first breath to the grave, or past it. Every turn of fate is a roll of the die.', 'ใช้ชีวิตทั้งชีวิตในยุทธภพแสงนีออน ตั้งแต่ลมหายใจแรกจนถึงหลุมศพ หรือไกลกว่านั้น ทุกโชคชะตาตัดสินด้วยการทอยลูกเต๋า'),
  newLife: b('New life', 'เริ่มชีวิตใหม่'), cont: b('Continue', 'เล่นต่อ'), guide: b('Guide', 'วิธีเล่น'), achievements: b('Achievements', 'ความสำเร็จ'),
  yourName: b('Your name', 'ชื่อของคุณ'), species: b('Species', 'เผ่าพันธุ์'), begin: b('Be born', 'ถือกำเนิด'), random: b('Random', 'สุ่ม'),
  place: b('You are at', 'คุณอยู่ที่'), tasksTab: b('Tasks', 'ภารกิจ'), talkTo: b('Talk to ', 'คุยกับ'), travel: b('Travel', 'เดินทาง'), tasks: b('Tasks from people', 'ภารกิจจากผู้คน'),
  noTasks: b('No tasks yet. Ask the people you meet.', 'ยังไม่มีภารกิจ ลองถามผู้คนที่พบ'), visited: b('Places visited', 'สถานที่ที่ไปมาแล้ว'), tooYoung: b('Too young to travel alone', 'ยังเด็กเกินกว่าจะเดินทางคนเดียว'),
  locked: b('locked', 'ยังไปไม่ได้'), ready: b('ready', 'พร้อมส่ง'), pickPlace: b('Pick a place', 'เลือกสถานที่'),
  typeHere: b('Or type your own answer…', 'หรือพิมพ์คำตอบของคุณเอง…'), sayIt: b('Say it', 'พูด'),
  promotion: b('Next promotion', 'เลื่อนตำแหน่งถัดไป'), quitJob: b('Quit job', 'ลาออกจากงาน'), topRank: b('Top rank', 'ตำแหน่งสูงสุด'),
  inventory: b('Inventory', 'กระเป๋า'), worn: b('Wearing', 'สวมใส่'), carrying: b('Carrying', 'สัมภาระ'), emptyPack: b('Your pack is empty. Things you find and buy go here.', 'กระเป๋าว่างเปล่า ของที่พบและซื้อจะมาอยู่ที่นี่'),
  use: b('Use', 'ใช้'), wear: b('Wear', 'สวม'), takeOff: b('Take off', 'ถอด'), sell: b('Sell', 'ขาย'),
  navPlay: b('Play', 'เล่น'), navWorld: b('World', 'โลก'), navMe: b('Me', 'ตัวฉัน'), navBag: b('Bag', 'กระเป๋า'), navWork: b('Work', 'งาน'), navMore: b('More', 'อื่น ๆ'), worldTab: b('World', 'โลก'),
  fullscreen: b('Full screen', 'เต็มจอ'), installNote: b('On a phone, choose Add to Home Screen in your browser menu to play full screen like an app.', 'บนมือถือ เลือก "เพิ่มไปยังหน้าจอโฮม" ในเมนูเบราว์เซอร์ เพื่อเล่นเต็มจอเหมือนแอป'),
  noFullscreen: b('This browser cannot go full screen. Add the game to your home screen instead.', 'เบราว์เซอร์นี้เต็มจอไม่ได้ ลองเพิ่มเกมไปยังหน้าจอโฮมแทน'),
  navFate: b('Fate', 'ชะตา'), language: b('Language', 'ภาษา'),
  extendLife: b('Extend your life', 'ยืดอายุขัย'), begin2: b('Begin', 'เริ่ม'), goTo: b('Go to', 'ไปที่'),
  menu: b('Menu', 'เมนู'), close: b('Close', 'ปิด'), ranking: b('Ranking', 'อันดับ'), musicH: b('Music', 'ดนตรี'), towerH: b('Tower', 'หอคอย'), towerFloor: b('Floor', 'ชั้น'), towerNext: b('Next: floor', 'ถัดไป: ชั้น'), towerPrize: b('Great reward at floor', 'รางวัลใหญ่ที่ชั้น'), towerClimb: b('Enter the tower', 'เข้าหอคอย'), towerInside: b('You are inside the tower', 'คุณอยู่ในหอคอย'), virtueH: b('Virtue', 'คุณธรรม'), handRollH: b('Roll by hand', 'ทอยเอง'), rollNowH: b('Roll!', 'ทอย!'), achHidden: b('Hidden', 'ลับ'), achSecret: b('A hidden achievement. Keep playing to find it.', 'ความสำเร็จลับ เล่นต่อไปเพื่อค้นหา'), towerDoneH: b("You have conquered the Tower of World's End.", 'คุณพิชิตหอคอยสิ้นโลกาแล้ว'), youLv: b('you', 'คุณ'), tower_fight: b('a monster', 'สัตว์ประหลาด'), tower_warden: b('the warden', 'ผู้พิทักษ์'), tower_hall: b('a training hall', 'ห้องฝึก'), tower_trial: b('a trial of the mind', 'บททดสอบปัญญา'), fxH: b('Sound', 'เสียงประกอบ'), onH: b('On', 'เปิด'), offH: b('Off', 'ปิด'), save: b('Save', 'บันทึก'),
  rankNote: b('The 100 longest lives of everyone who plays. Each life is added on its own when it ends; there is nothing to press.', 'ชีวิตที่ยืนยาวที่สุด 100 อันดับของผู้เล่นทุกคน ทุกชีวิตจะถูกเพิ่มให้เองเมื่อจบลง ไม่ต้องกดอะไร'),
  rankOff: b('The online scoreboard is not set up yet.', 'ยังไม่ได้ตั้งค่ากระดานคะแนนออนไลน์'),
  rankLoading: b('Loading the ranking…', 'กำลังโหลดอันดับ…'), rankEmpty: b('No lives on the board yet. Yours could be the first.', 'ยังไม่มีชีวิตบนกระดาน ชีวิตของคุณอาจเป็นชีวิตแรก'),
  rankFail: b('The ranking could not be loaded here. It works when the game runs on its own site, such as GitHub Pages.', 'โหลดอันดับที่นี่ไม่ได้ จะใช้งานได้เมื่อเกมเปิดบนเว็บของตัวเอง เช่น GitHub Pages'), rankNameH: b('Name on the board', 'ชื่อบนกระดาน'), rankSent: b('This life goes to the online ranking on its own.', 'ชีวิตนี้ถูกส่งขึ้นอันดับออนไลน์ให้เองแล้ว'), saved: b('Saved', 'บันทึกแล้ว'),
  age: b('Age', 'อายุ'), health: b('Health', 'สุขภาพ'), jade: b('Jade', 'หยก'), heart: b('Heart', 'จิตใจ'), corruption: b('Corruption', 'ความมืด'),
  lifeGoesOn: b('Life goes on', 'ชีวิตดำเนินต่อไป'), yearsPass: b('The years pass in rain and neon. Something will happen soon.', 'ปีผ่านไปท่ามกลางสายฝนและแสงนีออน อีกไม่นานจะมีเรื่องเกิดขึ้น'),
  endOfLife: b('The end of a life', 'จุดจบของชีวิต'), storyWritten: b('Your story is written.', 'เรื่องราวของคุณถูกจารึกแล้ว'),
  itemsNote: b('Tap an item first to use it on your next roll. Lotus Elixir works at once.', 'แตะไอเทมก่อนเพื่อใช้กับการทอยครั้งถัดไป ยาบัวทิพย์ใช้ได้ทันที'),
  recent: b('Recent life', 'เหตุการณ์ล่าสุด'), you: b('You', 'ตัวคุณ'), sickness: b('Sickness', 'โรคภัย'), none: b('None', 'ไม่มี'),
  arts: b('Training', 'การฝึกฝน'), noArts: b('None yet', 'ยังไม่มี'), subHere: b('Here', 'ที่นี่'), comprehension: b('Comprehension', 'ความเข้าใจในวิชา'), cursed: b('Curse', 'คำสาป'), weapon: b('Weapon', 'อาวุธ'), equip: b('Equip', 'ถือ'),
  quest: b('Main quest', 'ภารกิจหลัก'), focus: b('Training focus', 'ฝึกฝนเน้น'), fateDie: b('Fate die', 'ลูกเต๋าชะตา'),
  upgradeTo: b('Upgrade to', 'อัปเกรดเป็น'), dieMax: b('Die is at d100', 'ลูกเต๋าถึง d100 แล้ว'),
  pace: b('Pace', 'ความเร็ว'), auto: b('Auto decide', 'ตัดสินใจอัตโนมัติ'), on: b('on', 'เปิด'), off: b('off', 'ปิด'), speed: b('Speed', 'ความเร็ว'),
  autoNote: b('With Auto on, you weigh the odds and choose by yourself. You can still pick first.', 'เมื่อเปิดอัตโนมัติ ตัวละครจะชั่งน้ำหนักและเลือกเอง คุณยังเลือกก่อนได้'),
  inHand: b('In hand', 'หยกในมือ'), perYearH: b('Each year', 'ต่อปี'),
  money: b('Money', 'การเงิน'), income: b('Income', 'รายได้'), upkeep: b('Living costs', 'ค่าครองชีพ'), perYear: b('a year', 'ต่อปี'),
  bank: b('Bank', 'ธนาคาร'), deposit: b('Deposit 20', 'ฝาก 20'), withdraw: b('Withdraw all', 'ถอนทั้งหมด'), interest: b('5% interest a year', 'ดอกเบี้ย 5% ต่อปี'),
  job: b('Work', 'อาชีพ'), noJob: b('No job', 'ไม่มีงาน'),
  need: b('need', 'ต้องได้'), luck: b('Luck', 'ดวง'), toRolls: b('to rolls', 'ต่อการทอย'),
  hereLies: b('Here lies', 'ที่นี่คือที่พักของ'), ascended: b('Ascended', 'บรรลุเซียน'), bornAgain: b('Be born again', 'เกิดใหม่อีกครั้ง'), toTitle: b('Title screen', 'หน้าแรก'),
  livedYears: b('You lived', 'คุณมีชีวิตอยู่'), years: b('years', 'ปี'), asA: b('as', 'ในฐานะ'), longest: b('Your longest life so far', 'ชีวิตที่ยาวที่สุดของคุณ'), rollWord: b('{s} roll', 'ทอย{s}'), qTalk: b('talk to them', 'คุยกับเขา'), habits: b('Habits', 'นิสัย'), market: b('Market', 'ตลาด'), trade: b('Trade', 'ซื้อขาย'), soldOut: b('Nothing left to sell', 'ไม่มีของเหลือขายแล้ว'), blackMarket: b('Black market', 'ตลาดมืด'), marketNote: b('What this market sells depends on where you are. Stock changes every few years.', 'สินค้าของตลาดขึ้นกับสถานที่ และเปลี่ยนทุกไม่กี่ปี'), blackNote: b('Cheap and forbidden. Some goods are fakes, guards may fine you, and some carry curses.', 'ราคาถูกและต้องห้าม บางชิ้นเป็นของปลอม ยามอาจปรับ และบางชิ้นติดคำสาป'), buy: b('Buy', 'ซื้อ'), yourJade: b('Your jade', 'หยกของคุณ'), rivals: b('Rivals', 'คู่แข่ง'), alive: b('alive', 'ยังมีชีวิต'), diedAt: b('died at', 'ตายเมื่ออายุ'), stronger: b('stronger than you', 'แข็งแกร่งกว่าคุณ'), weaker: b('weaker than you', 'อ่อนกว่าคุณ'), even: b('evenly matched', 'สูสีกับคุณ'), noRivals: b('No rivals yet', 'ยังไม่มีคู่แข่ง'), depositAmt: b('Deposit', 'ฝาก'), withdrawAmt: b('Withdraw', 'ถอน'), depositAll: b('Deposit all', 'ฝากทั้งหมด'), withdrawAll: b('Withdraw all', 'ถอนทั้งหมด'), personality: b('Personality', 'บุคลิก'), allAuto: b('Everything on auto', 'อัตโนมัติทั้งหมด'), habitsNote: b('Auto follows your personality, which grows from what you pick by hand.', 'อัตโนมัติจะเลือกตามบุคลิก ซึ่งเติบโตจากสิ่งที่คุณเลือกเอง'), manual: b('Manual', 'เลือกเอง'), autoW: b('Auto', 'อัตโนมัติ'), qWay: b('extend your life', 'ยืดอายุขัย'), qQuit: b('quit your job', 'ลาออกจากงาน'), qTravel: b('travel', 'เดินทาง'), queued: b('Next up', 'ลำดับถัดไป'), records: b('Longest lives', 'ชีวิตที่ยืนยาวที่สุด'), spirit: b('Spirit', 'สภาพจิตใจ'), dream: b('Dream', 'ความฝัน'), noDream: b('None yet', 'ยังไม่มี'), seeAll: b('See all items', 'ดูของทั้งหมด'), detailsBtn: b('Details', 'รายละเอียด'), pathW: b('Path', 'เส้นทาง'), bloodW: b('Your blood', 'สายเลือดของคุณ'), statsW: b('Where your roll bonus comes from', 'ที่มาของแต้มเสริมการทอย'), fromStat: b('stat', 'ค่าสถานะ'), fromGear: b('gear and weapon', 'อุปกรณ์และอาวุธ'), fromArts: b('arts', 'วิชา'), dieNow: b('Your die', 'ลูกเต๋าของคุณ'), actsH: b('Actions', 'การกระทำ'), noEnergy: b('No energy left. It refills next year.', 'พลังงานหมดแล้ว จะเติมเต็มในปีหน้า'), inQueueShort: b('queued', 'รอคิว'), afterThis: b('after this', 'หลังจากนี้'), lvlH: b('Level', 'เลเวล'), pointsH: b('points to spend', 'แต้มให้แจก'), fromBlood: b('from your blood', 'จากสายเลือด'), inQueue: b('In queue · tap to cancel', 'อยู่ในคิว · แตะเพื่อยกเลิก'), eGrip: b('of the world in its grip', 'ของโลกอยู่ในกำมือ'), eRules: b('rules the world', 'ครองโลกแล้ว'), eBroken: b('broken for good', 'ล่มสลายไปแล้ว'), eYou: b('you are its', 'คุณคือ'), eFoe: b('you are its enemy', 'คุณคือศัตรูของมัน'), noQi: b('No qi of any kind yet', 'ยังไม่มีปราณชนิดใด'), cursedTo: b('cursed to', 'ถูกสาปเหลือ'), targetsX: b('targets', 'เป้าหมาย'), titlesH: b('Titles', 'ฉายา'), titlesNote: b('Each title adds stat points when you earn it and raises that stat\'s limit. Titles you have not earned yet are shown greyed.', 'แต่ละฉายาเพิ่มแต้มค่าสถานะเมื่อได้รับ และขยายขีดจำกัดของค่านั้น ฉายาที่ยังไม่ได้จะแสดงเป็นสีจาง'), noTitles: b('No titles yet', 'ยังไม่มีฉายา'), allTitles: b('All titles', 'ฉายาทั้งหมด'), limitW: b('limit', 'ขีดจำกัด'), beltTitle: b('Potion belt', 'เข็มขัดยา'), diceItem: b('Dice item', 'ไอเทมลูกเต๋า'), tapSlot: b('Tap a box to see what is in it.', 'แตะช่องเพื่อดูของที่อยู่ข้างใน'), rarityW: b('Rarity', 'ระดับ'), beltNote: b('Five slots for potions and dice items. Only what is on the belt can be used: tap it on the Play tab. A dice item is used on your next roll. In a bad moment (low health, low spirit, a darkening heart) a belt potion is drunk on its own.', 'ห้าช่องสำหรับยาและไอเทมลูกเต๋า ใช้ได้เฉพาะของที่อยู่บนเข็มขัด: แตะที่แท็บเล่น ไอเทมลูกเต๋าจะใช้กับการทอยครั้งถัดไป ในยามคับขัน (สุขภาพต่ำ จิตใจต่ำ ใจเริ่มมืด) ยาบนเข็มขัดจะถูกใช้เอง'), rightPick: b('Right hand: your weapon', 'มือขวา: อาวุธของคุณ'), gearInBag: b('Gear in your bag', 'อุปกรณ์ในกระเป๋า'), emptySlot: b('Empty', 'ว่าง'), slotsW: b('slots', 'ช่อง'), toBelt: b('Belt', 'ใส่เข็มขัด'), onBeltW: b('On belt', 'อยู่บนเข็มขัด'), remove: b('Remove', 'เอาออก'), noGearYet: b('No gear in your bag', 'ไม่มีอุปกรณ์ในกระเป๋า'), equipment: b('Equipment', 'อุปกรณ์สวมใส่'), jobHistory: b('Job history', 'ประวัติการทำงาน'), noJobsYet: b('No jobs yet', 'ยังไม่เคยทำงาน'), now: b('now', 'ปัจจุบัน'), ageWord: b('age', 'อายุ'), diceItems: b('Dice items', 'ไอเทมลูกเต๋า'), diceItemsNote: b('Pick one to use on your next roll. The game waits while this is open.', 'เลือกหนึ่งอย่างเพื่อใช้กับการทอยครั้งถัดไป เกมจะหยุดรอระหว่างที่หน้านี้เปิดอยู่'), itemsBtn: b('Dice items', 'ไอเทมลูกเต๋า'), none2: b('none', 'ไม่มี'), recordsNote: b('The goal: live as long as you can. Your ten longest lives:', 'เป้าหมาย: มีชีวิตให้ยืนยาวที่สุด สิบชีวิตที่ยาวที่สุดของคุณ:'), noRecords: b('No lives finished yet', 'ยังไม่มีชีวิตที่จบลง'), placeN: b('That is your longest life #', 'นี่คือชีวิตที่ยาวที่สุดอันดับ '), newBest: b('A new longest life!', 'สถิติชีวิตที่ยาวที่สุดใหม่!'), record: b('record', 'สถิติ'),
  unlocked: b('Achievement unlocked', 'ปลดล็อกความสำเร็จ'), of: b('of', 'จาก'),
  success: b('SUCCESS', 'สำเร็จ'), miss: b('MISS', 'พลาด'),
  savedLife: b('A saved life is waiting', 'มีชีวิตที่บันทึกไว้'), savedDead: b('Your last life has ended. Continue starts a new one.', 'ชีวิตก่อนหน้าจบลงแล้ว กดเล่นต่อเพื่อเกิดใหม่'),
};

export const GUIDE = b(
`<h4>The goal</h4>
<p>Live as long as you can. You are born, a year passes every seven seconds, and life brings you events to decide. Your record shows next to your age.</p>
<h4>The Play tab</h4>
<ul><li><b>Top:</b> the event's name and what is happening.</li>
<li><b>Middle:</b> your two answers. Each shows the stat it rolls and the number you need.</li>
<li><b>Bottom:</b> your potion belt (tap to use) and your actions.</li>
<li><b>Actions:</b> Explore, Hunt, Journey, Train, Challenge, and Heal if you are a healer. Each costs ⚡1. Energy refills every year.</li>
<li><b>Queue:</b> tap an action during a decision and it runs right after.</li>
<li><b>Speed:</b> ×1 to ×20. <b>Auto:</b> your habits choose for you.</li></ul>
<h4>Dice and rolls</h4>
<ul><li><b>Roll:</b> the die + your stat bonus + arts and gear. Reach the target to win.</li>
<li><b>Bigger die:</b> buy d8 up to d100 with jade. Targets grow too, but slower.</li>
<li><b>Dice items:</b> pick one in the belt before you answer to change the roll.</li>
<li><b>Roll by hand:</b> turn it on in the menu, then tap Roll! (or Space) to throw the die yourself.</li></ul>
<h4>Fights and health</h4>
<ul><li><b>Health bar:</b> every monster, boss and opponent has health and a level.</li>
<li><b>Each win strikes it.</b> A bigger win, a better weapon and a higher level hit harder.</li>
<li><b>While it stands:</b> choose Strike again or Fall back. It may strike back at any time, and a missed blow always lets it hit you.</li>
<li><b>Your health:</b> at 0 you die. Heal with pills, potions, healers or healing arts.</li></ul>
<h4>Stats and levels</h4>
<ul><li><b>Six stats:</b> Body, Agility, Knowledge, Analysis, Qi, Charm.</li>
<li><b>Grow by use,</b> not by age. Rolls, fights, training and work teach.</li>
<li><b>Experience:</b> every event gives some, more for fights, bosses, hard rolls and wins, and a big share for each foe you defeat.</li>
<li><b>Level up:</b> +2 points to spend. Levels move you through the realms, Mortal to Immortal.</li>
<li><b>Focus:</b> Me › Training picks the stat that grows fastest.</li></ul>
<h4>Lifespan and spirit</h4>
<ul><li><b>Lifespan:</b> a healthy human reaches about 120. Species, paths, arts, pills and surgery add years.</li>
<li><b>Spirit:</b> your will to live. Dreams, friends and joy raise it.</li>
<li><b>Past your natural span,</b> keep spirit above half, or you may lose the will to live.</li>
<li><b>Me › Extend life:</b> cyborg surgery, seclusion, immortal arts.</li></ul>
<h4>Good and evil</h4>
<ul><li><b>Virtue:</b> from −100 to +100, shown in Me. Kind choices raise it, cruel or dark ones lower it.</li>
<li><b>Righteous people</b> (monks, healers, upright sects) like the good. <b>Wicked people</b> (demons, dark lands, the underworld) like the evil.</li>
<li><b>Same side:</b> warm greetings, 15% off, more pay. <b>Other side:</b> 30% more, less pay, and at the extremes no work at all.</li></ul>
<h4>Species and paths</h4>
<ul><li><b>Birth:</b> Human, Spirit, Elf, Demon, Angel, Monster or Machine. Each has strengths and weaknesses.</li>
<li><b>Blood can change</b> through rare events, and some kinds can mix.</li>
<li><b>Paths at 15:</b> cultivator, wizard, mad scientist or an ordinary trade. Lich and machine roads come later.</li>
<li><b>Corruption:</b> failure and dark deeds fill it. When full, your heart breaks toward the demonic path.</li></ul>
<h4>Arts, sects and healing</h4>
<ul><li><b>Arts:</b> learn from masters, manuals and scriptures. They add to rolls and some add years.</li>
<li><b>Sects:</b> eleven, each with a ladder of 11 arts and one secret art for trusted disciples.</li>
<li><b>Jade Spring Healing Sect:</b> healing arts that mend you every year. Healers can use the Heal action to treat the sick for free (virtue) or for a fee (jade).</li>
<li><b>Healing items:</b> poultices, potions, bone-mending pills, med-gel and elixirs.</li></ul>
<h4>Items and gear</h4>
<ul><li><b>Bag:</b> pills to use, gear to wear, treasures to sell.</li>
<li><b>Equipment:</b> head, body, legs, both hands and a belt of 5 potions. Gear shows on your character.</li>
<li><b>Ranks:</b> normal, rare, epic, legend, myth, impossible. The best are very hard to find.</li>
<li><b>Weapons:</b> swords, spears, bows, fans, whips, guns and more, each with its own strike.</li></ul>
<h4>The world</h4>
<ul><li><b>Here:</b> the person of this place. Talk, then hear stories or ask for trade, work and tasks.</li>
<li><b>People:</b> each has a temperament, likes and dislikes, and one story of their own told over three visits. A story told or finished never comes back, and no two people tell you the same story.</li>
<li><b>Treasure and luck:</b> maps, wrecks, tombs and hoards to find, and lottery tickets for the festival draw.</li>
<li><b>Market:</b> goods by region. Black market and auctions in shady places.</li>
<li><b>Travel:</b> 55 places in ten regions, for jade. Each land opens at a level: forest 3, coast 5, sects 6, west 9, neon city 11, peaks 14, haunted lands 17, dark lands 22, heaven 28.</li>
<li><b>Foes near your level:</b> a foe that comes to you is at most 10 levels above you. The tower and challenges you pick yourself can be harder.</li>
<li><b>Tasks:</b> jobs people give you, with rewards.</li>
<li><b>Rivals:</b> grow and live their own lives beside you.</li>
<li><b>The Crimson Eclipse:</b> a dark order. Join it or fight it.</li></ul>
<h4>The Tower of World's End</h4>
<ul><li><b>Enter</b> from World › Tower for ⚡1. You stay inside and climb floor by floor.</li>
<li><b>Between floors:</b> Climb on or Leave the tower. Each floor takes a month.</li>
<li><b>1,000 floors:</b> monsters, halls, trials and wardens. Big rewards every 100 floors.</li></ul>
<h4>Work and money</h4>
<ul><li><b>Jobs:</b> 17, each with four ranks. Find them on the job board or ask people.</li>
<li><b>Jade:</b> pay each year, minus living costs.</li>
<li><b>Bank:</b> 5% a year. Deposit all or withdraw any amount.</li></ul>
<h4>Fate</h4>
<ul><li><b>Habits:</b> set each kind of decision to Manual or Auto.</li>
<li><b>Personality:</b> grows from the choices you make by hand. Auto follows it.</li>
<li><b>Dreams:</b> pick a dream. When it comes true, you gain years and spirit.</li>
<li><b>Curses:</b> they hurt rolls, years, jade or more. Exorcists can lift them.</li></ul>
<h4>Achievements and ranking</h4>
<ul><li><b>Achievements:</b> 260 in all, kept across lives. 50 are hidden as ??? until you earn them.</li>
<li><b>Titles:</b> names the world gives you. Each adds stat points.</li>
<li><b>Ranking:</b> the online board of the 100 longest lives, in the menu.</li></ul>
<h4>Menu and saving</h4>
<ul><li><b>Menu (top right):</b> guide, achievements, ranking, music, sound, roll by hand and language.</li>
<li><b>Music:</b> 16 EDM tracks: a chill 120 BPM track for each land, and 180 BPM fight tracks when you face a foe or your health drops below 60%.</li>
<li><b>Saving:</b> automatic every year. Continue from the title page.</li></ul>`,
`<h4>เป้าหมาย</h4>
<p>มีชีวิตให้ยืนยาวที่สุด คุณถือกำเนิด หนึ่งปีผ่านไปทุกเจ็ดวินาที และชีวิตจะนำเหตุการณ์มาให้คุณตัดสินใจ สถิติสูงสุดแสดงข้างอายุของคุณ</p>
<h4>แท็บเล่น</h4>
<ul><li><b>ด้านบน:</b> ชื่อเหตุการณ์และสิ่งที่กำลังเกิดขึ้น</li>
<li><b>ตรงกลาง:</b> คำตอบสองข้อ แต่ละข้อบอกค่าสถานะที่ใช้ทอยและตัวเลขที่ต้องการ</li>
<li><b>ด้านล่าง:</b> เข็มขัดยา (แตะเพื่อใช้) และการกระทำของคุณ</li>
<li><b>การกระทำ:</b> สำรวจ ล่า เดินทาง ฝึกหนัก ท้าประลอง และรักษาถ้าคุณเป็นหมอ ใช้ ⚡1 ต่อครั้ง พลังงานเติมทุกปี</li>
<li><b>คิว:</b> แตะการกระทำระหว่างตัดสินใจ แล้วมันจะทำต่อทันทีหลังจากนั้น</li>
<li><b>ความเร็ว:</b> ×1 ถึง ×20 <b>อัตโนมัติ:</b> ให้นิสัยเลือกแทนคุณ</li></ul>
<h4>ลูกเต๋าและการทอย</h4>
<ul><li><b>การทอย:</b> ลูกเต๋า + โบนัสค่าสถานะ + วิชาและอุปกรณ์ ถึงเป้าหมายก็ชนะ</li>
<li><b>ลูกเต๋าใหญ่ขึ้น:</b> ซื้อ d8 ถึง d100 ด้วยหยก เป้าหมายจะโตตามแต่ช้ากว่า</li>
<li><b>ไอเทมลูกเต๋า:</b> เลือกจากเข็มขัดก่อนตอบเพื่อเปลี่ยนผลทอย</li>
<li><b>ทอยเอง:</b> เปิดในเมนู แล้วแตะ ทอย! (หรือ Space) เพื่อทอยลูกเต๋าด้วยตัวเอง</li></ul>
<h4>การต่อสู้และพลังชีวิต</h4>
<ul><li><b>แถบพลังชีวิต:</b> สัตว์ประหลาด บอส และคู่ต่อสู้ทุกตัวมีพลังชีวิตและเลเวล</li>
<li><b>ชนะแต่ละครั้งคือการโจมตี</b> ชนะมาก อาวุธดี และเลเวลสูง จะตีแรงขึ้น</li>
<li><b>ขณะที่มันยังยืนอยู่:</b> เลือกโจมตีต่อหรือถอยกลับ มันอาจโต้กลับได้ทุกเมื่อ และถ้าคุณพลาด มันจะโต้กลับแน่นอน</li>
<li><b>สุขภาพของคุณ:</b> ถ้าเหลือ 0 คุณจะตาย รักษาด้วยยาเม็ด โอสถ หมอ หรือวิชารักษา</li></ul>
<h4>ค่าสถานะและเลเวล</h4>
<ul><li><b>หกค่าสถานะ:</b> กาย ความว่องไว ความรอบรู้ การวิเคราะห์ ปราณ เสน่ห์</li>
<li><b>เติบโตจากการใช้</b> ไม่ใช่จากอายุ การทอย การต่อสู้ การฝึก และการงานช่วยสอน</li>
<li><b>ค่าประสบการณ์:</b> ทุกเหตุการณ์ให้ค่าประสบการณ์ การต่อสู้ บอส การทอยที่ยาก และการชนะให้มากกว่า และได้ก้อนใหญ่ทุกครั้งที่ปราบศัตรู</li>
<li><b>เลเวลอัป:</b> ได้ 2 แต้มให้แจก เลเวลพาคุณผ่านขั้นการบำเพ็ญ จากปุถุชนถึงเซียน</li>
<li><b>จุดเน้น:</b> ตัวฉัน › การฝึกฝน เลือกค่าสถานะที่โตเร็วที่สุด</li></ul>
<h4>อายุขัยและจิตใจ</h4>
<ul><li><b>อายุขัย:</b> มนุษย์ที่แข็งแรงอยู่ได้ราว 120 ปี เผ่าพันธุ์ เส้นทาง วิชา ยา และการผ่าตัดเพิ่มปีได้</li>
<li><b>จิตใจ:</b> ความต้องการมีชีวิต ความฝัน เพื่อน และความสุขช่วยเพิ่ม</li>
<li><b>เมื่ออยู่เกินอายุขัยตามธรรมชาติ</b> รักษาจิตใจให้เกินครึ่ง ไม่เช่นนั้นอาจสิ้นหวังที่จะมีชีวิต</li>
<li><b>ตัวฉัน › ยืดอายุขัย:</b> ผ่าตัดไซบอร์ก ปลีกวิเวก วิชาเซียน</li></ul>
<h4>ธรรมะและอธรรม</h4>
<ul><li><b>คุณธรรม:</b> จาก −100 ถึง +100 แสดงในตัวฉัน การเลือกที่ใจดีเพิ่ม ส่วนที่โหดร้ายหรือมืดมนลด</li>
<li><b>คนฝ่ายธรรมะ</b> (พระ หมอ สำนักฝ่ายธรรมะ) ชอบคนดี <b>คนฝ่ายอธรรม</b> (มาร ดินแดนมืด โลกใต้ดิน) ชอบคนชั่ว</li>
<li><b>ฝ่ายเดียวกัน:</b> ต้อนรับอบอุ่น ลด 15% ค่าจ้างมากขึ้น <b>ต่างฝ่าย:</b> แพงขึ้น 30% ค่าจ้างน้อยลง และถ้าสุดขั้วจะไม่ให้งานเลย</li></ul>
<h4>เผ่าพันธุ์และเส้นทาง</h4>
<ul><li><b>กำเนิด:</b> มนุษย์ วิญญาณ เอลฟ์ มาร เทวดา อสูร หรือจักรกล แต่ละแบบมีข้อดีและข้อเสีย</li>
<li><b>สายเลือดเปลี่ยนได้</b> จากเหตุการณ์หายาก และบางแบบผสมกันได้</li>
<li><b>เส้นทางเมื่ออายุ 15:</b> ผู้บำเพ็ญ จอมเวท นักวิทยาศาสตร์บ้า หรืออาชีพธรรมดา เส้นทางลิชและจักรกลมาทีหลัง</li>
<li><b>ความมืด:</b> ความล้มเหลวและการกระทำชั่วเติมมัน เมื่อเต็ม ใจของคุณจะแตกสลายสู่เส้นทางมาร</li></ul>
<h4>วิชา สำนัก และการรักษา</h4>
<ul><li><b>วิชา:</b> เรียนจากปรมาจารย์ ตำรา และคัมภีร์ เพิ่มผลทอย บางวิชาเพิ่มอายุ</li>
<li><b>สำนัก:</b> สิบเอ็ดสำนัก แต่ละแห่งมีบันได 11 วิชาและวิชาลับหนึ่งวิชาสำหรับศิษย์ที่ไว้ใจ</li>
<li><b>สำนักธาราหยกโอสถ:</b> วิชารักษาที่ฟื้นฟูคุณทุกปี หมอใช้การกระทำรักษาเพื่อรักษาคนป่วยฟรี (ได้คุณธรรม) หรือคิดค่ารักษา (ได้หยก)</li>
<li><b>ไอเทมรักษา:</b> ยาพอก โอสถ ยาต่อกระดูก เจลรักษา และน้ำอมฤต</li></ul>
<h4>ไอเทมและอุปกรณ์</h4>
<ul><li><b>กระเป๋า:</b> ยาไว้ใช้ อุปกรณ์ไว้สวม สมบัติไว้ขาย</li>
<li><b>อุปกรณ์:</b> ศีรษะ ลำตัว ขา มือทั้งสอง และเข็มขัดยา 5 ช่อง สิ่งที่สวมแสดงบนตัวละคร</li>
<li><b>ระดับ:</b> ธรรมดา หายาก มหากาพย์ ตำนาน เทพนิยาย เป็นไปไม่ได้ ของดีที่สุดหายากมาก</li>
<li><b>อาวุธ:</b> กระบี่ หอก ธนู พัด แส้ ปืน และอื่น ๆ แต่ละแบบมีท่าโจมตีของตัวเอง</li></ul>
<h4>โลก</h4>
<ul><li><b>ที่นี่:</b> ผู้คนของสถานที่นี้ พูดคุย แล้วฟังเรื่องเล่าหรือถามเรื่องซื้อขาย งาน และภารกิจ</li>
<li><b>ผู้คน:</b> แต่ละคนมีนิสัย สิ่งที่ชอบและไม่ชอบ และเรื่องราวของตัวเองที่เล่าต่อกันสามครั้งที่ไปเยือน เรื่องที่เล่าแล้วหรือจบแล้วจะไม่กลับมาอีก และจะไม่มีสองคนเล่าเรื่องเดียวกันให้คุณฟัง</li>
<li><b>สมบัติและโชค:</b> แผนที่ ซากเรือ สุสาน และขุมสมบัติให้ค้นหา และสลากสำหรับงานจับรางวัลเทศกาล</li>
<li><b>ตลาด:</b> สินค้าตามภูมิภาค ตลาดมืดและการประมูลในที่ลับตา</li>
<li><b>เดินทาง:</b> 55 สถานที่ในสิบภูมิภาค จ่ายด้วยหยก แต่ละดินแดนเปิดตามเลเวล: ป่า 3 ชายฝั่ง 5 สำนัก 6 ตะวันตก 9 มหานครนีออน 11 ยอดเขา 14 ดินแดนผีสิง 17 ดินแดนมืด 22 สวรรค์ 28</li>
<li><b>ศัตรูใกล้เลเวลคุณ:</b> ศัตรูที่มาหาคุณจะเลเวลสูงกว่าคุณไม่เกิน 10 ส่วนหอคอยและการท้าประลองที่คุณเลือกเองอาจยากกว่านั้น</li>
<li><b>ภารกิจ:</b> งานที่ผู้คนมอบให้ พร้อมรางวัล</li>
<li><b>คู่แข่ง:</b> เติบโตและใช้ชีวิตของตัวเองไปพร้อมคุณ</li>
<li><b>สุริยคราสโลหิต:</b> องค์กรมืด จะเข้าร่วมหรือต่อต้านก็ได้</li></ul>
<h4>หอคอยสิ้นโลกา</h4>
<ul><li><b>เข้า</b> จาก โลก › หอคอย ใช้ ⚡1 คุณจะอยู่ข้างในและปีนทีละชั้น</li>
<li><b>ระหว่างชั้น:</b> ปีนต่อหรือออกจากหอคอย แต่ละชั้นใช้เวลาหนึ่งเดือน</li>
<li><b>1,000 ชั้น:</b> สัตว์ประหลาด ห้องฝึก บททดสอบ และผู้พิทักษ์ รางวัลใหญ่ทุก 100 ชั้น</li></ul>
<h4>การงานและการเงิน</h4>
<ul><li><b>อาชีพ:</b> 17 อาชีพ แต่ละอาชีพมีสี่ระดับ หาได้จากกระดานงานหรือถามผู้คน</li>
<li><b>หยก:</b> ได้ค่าจ้างทุกปี หักค่าครองชีพ</li>
<li><b>ธนาคาร:</b> ดอกเบี้ย 5% ต่อปี ฝากทั้งหมดหรือถอนตามจำนวนที่ต้องการ</li></ul>
<h4>ชะตา</h4>
<ul><li><b>นิสัย:</b> ตั้งการตัดสินใจแต่ละแบบเป็นเลือกเองหรืออัตโนมัติ</li>
<li><b>บุคลิก:</b> เติบโตจากการเลือกด้วยตัวเอง โหมดอัตโนมัติจะทำตามบุคลิก</li>
<li><b>ความฝัน:</b> เลือกความฝัน เมื่อเป็นจริงจะได้อายุและจิตใจเพิ่ม</li>
<li><b>คำสาป:</b> ทำร้ายผลทอย อายุ หยก และอื่น ๆ พระไล่ผีช่วยถอนได้</li></ul>
<h4>ความสำเร็จและอันดับ</h4>
<ul><li><b>ความสำเร็จ:</b> ทั้งหมด 260 รายการ เก็บไว้ข้ามทุกชีวิต 50 รายการซ่อนเป็น ??? จนกว่าจะได้</li>
<li><b>ฉายา:</b> ชื่อที่โลกตั้งให้คุณ แต่ละฉายาเพิ่มแต้มค่าสถานะ</li>
<li><b>อันดับ:</b> กระดานออนไลน์ของ 100 ชีวิตที่ยืนยาวที่สุด อยู่ในเมนู</li></ul>
<h4>เมนูและการบันทึก</h4>
<ul><li><b>เมนู (มุมขวาบน):</b> คู่มือ ความสำเร็จ อันดับ ดนตรี เสียง ทอยเอง และภาษา</li>
<li><b>ดนตรี:</b> เพลง EDM 16 เพลง เพลงชิล 120 BPM ดินแดนละหนึ่งเพลง และเพลงต่อสู้ 180 BPM เมื่อเผชิญหน้าศัตรูหรือสุขภาพต่ำกว่า 60%</li>
<li><b>การบันทึก:</b> อัตโนมัติทุกปี เล่นต่อจากหน้าแรก</li></ul>`);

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
  place: b('You are at', 'คุณอยู่ที่'), talkTo: b('Talk to ', 'คุยกับ'), travel: b('Travel', 'เดินทาง'), tasks: b('Tasks from people', 'ภารกิจจากผู้คน'),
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
  menu: b('Menu', 'เมนู'), close: b('Close', 'ปิด'), saved: b('Saved', 'บันทึกแล้ว'),
  age: b('Age', 'อายุ'), health: b('Health', 'สุขภาพ'), jade: b('Jade', 'หยก'), heart: b('Heart', 'จิตใจ'), corruption: b('Corruption', 'ความมืด'),
  lifeGoesOn: b('Life goes on', 'ชีวิตดำเนินต่อไป'), yearsPass: b('The years pass in rain and neon. Something will happen soon.', 'ปีผ่านไปท่ามกลางสายฝนและแสงนีออน อีกไม่นานจะมีเรื่องเกิดขึ้น'),
  endOfLife: b('The end of a life', 'จุดจบของชีวิต'), storyWritten: b('Your story is written.', 'เรื่องราวของคุณถูกจารึกแล้ว'),
  itemsNote: b('Tap an item first to use it on your next roll. Lotus Elixir works at once.', 'แตะไอเทมก่อนเพื่อใช้กับการทอยครั้งถัดไป ยาบัวทิพย์ใช้ได้ทันที'),
  recent: b('Recent life', 'เหตุการณ์ล่าสุด'), you: b('You', 'ตัวคุณ'), sickness: b('Sickness', 'โรคภัย'), none: b('None', 'ไม่มี'),
  arts: b('Martial arts', 'วิชายุทธ์'), noArts: b('None yet', 'ยังไม่มี'), subHere: b('Here', 'ที่นี่'), comprehension: b('Comprehension', 'ความเข้าใจในวิชา'), cursed: b('Curse', 'คำสาป'), weapon: b('Weapon', 'อาวุธ'), equip: b('Equip', 'ถือ'),
  quest: b('Main quest', 'ภารกิจหลัก'), focus: b('Training focus', 'ฝึกฝนเน้น'), fateDie: b('Fate die', 'ลูกเต๋าชะตา'),
  upgradeTo: b('Upgrade to', 'อัปเกรดเป็น'), dieMax: b('Die is at d100', 'ลูกเต๋าถึง d100 แล้ว'),
  pace: b('Pace', 'ความเร็ว'), auto: b('Auto decide', 'ตัดสินใจอัตโนมัติ'), on: b('on', 'เปิด'), off: b('off', 'ปิด'), speed: b('Speed', 'ความเร็ว'),
  autoNote: b('With Auto on, you weigh the odds and choose by yourself. You can still pick first.', 'เมื่อเปิดอัตโนมัติ ตัวละครจะชั่งน้ำหนักและเลือกเอง คุณยังเลือกก่อนได้'),
  money: b('Money', 'การเงิน'), income: b('Income', 'รายได้'), upkeep: b('Living costs', 'ค่าครองชีพ'), perYear: b('a year', 'ต่อปี'),
  bank: b('Bank', 'ธนาคาร'), deposit: b('Deposit 20', 'ฝาก 20'), withdraw: b('Withdraw all', 'ถอนทั้งหมด'), interest: b('5% interest a year', 'ดอกเบี้ย 5% ต่อปี'),
  job: b('Work', 'อาชีพ'), noJob: b('No job', 'ไม่มีงาน'),
  need: b('need', 'ต้องได้'), luck: b('Luck', 'ดวง'), toRolls: b('to rolls', 'ต่อการทอย'),
  hereLies: b('Here lies', 'ที่นี่คือที่พักของ'), ascended: b('Ascended', 'บรรลุเซียน'), bornAgain: b('Be born again', 'เกิดใหม่อีกครั้ง'), toTitle: b('Title screen', 'หน้าแรก'),
  livedYears: b('You lived', 'คุณมีชีวิตอยู่'), years: b('years', 'ปี'), asA: b('as', 'ในฐานะ'), longest: b('Your longest life so far', 'ชีวิตที่ยาวที่สุดของคุณ'), rollWord: b('{s} roll', 'ทอย{s}'), qTalk: b('talk to them', 'คุยกับเขา'), habits: b('Habits', 'นิสัย'), market: b('Market', 'ตลาด'), trade: b('Trade', 'ซื้อขาย'), soldOut: b('Nothing left to sell', 'ไม่มีของเหลือขายแล้ว'), blackMarket: b('Black market', 'ตลาดมืด'), marketNote: b('What this market sells depends on where you are. Stock changes every few years.', 'สินค้าของตลาดขึ้นกับสถานที่ และเปลี่ยนทุกไม่กี่ปี'), blackNote: b('Cheap and forbidden. Some goods are fakes, guards may fine you, and some carry curses.', 'ราคาถูกและต้องห้าม บางชิ้นเป็นของปลอม ยามอาจปรับ และบางชิ้นติดคำสาป'), buy: b('Buy', 'ซื้อ'), yourJade: b('Your jade', 'หยกของคุณ'), rivals: b('Rivals', 'คู่แข่ง'), alive: b('alive', 'ยังมีชีวิต'), diedAt: b('died at', 'ตายเมื่ออายุ'), stronger: b('stronger than you', 'แข็งแกร่งกว่าคุณ'), weaker: b('weaker than you', 'อ่อนกว่าคุณ'), even: b('evenly matched', 'สูสีกับคุณ'), noRivals: b('No rivals yet', 'ยังไม่มีคู่แข่ง'), depositAmt: b('Deposit', 'ฝาก'), withdrawAmt: b('Withdraw', 'ถอน'), depositAll: b('Deposit all', 'ฝากทั้งหมด'), withdrawAll: b('Withdraw all', 'ถอนทั้งหมด'), personality: b('Personality', 'บุคลิก'), allAuto: b('Everything on auto', 'อัตโนมัติทั้งหมด'), habitsNote: b('Auto follows your personality, which grows from what you pick by hand.', 'อัตโนมัติจะเลือกตามบุคลิก ซึ่งเติบโตจากสิ่งที่คุณเลือกเอง'), manual: b('Manual', 'เลือกเอง'), autoW: b('Auto', 'อัตโนมัติ'), qWay: b('extend your life', 'ยืดอายุขัย'), qQuit: b('quit your job', 'ลาออกจากงาน'), qTravel: b('travel', 'เดินทาง'), queued: b('Next up', 'ลำดับถัดไป'), records: b('Longest lives', 'ชีวิตที่ยืนยาวที่สุด'), spirit: b('Spirit', 'สภาพจิตใจ'), dream: b('Dream', 'ความฝัน'), noDream: b('None yet', 'ยังไม่มี'), seeAll: b('See all items', 'ดูของทั้งหมด'), detailsBtn: b('Details', 'รายละเอียด'), pathW: b('Path', 'เส้นทาง'), bloodW: b('Your blood', 'สายเลือดของคุณ'), statsW: b('Where your roll bonus comes from', 'ที่มาของแต้มเสริมการทอย'), fromStat: b('stat', 'ค่าสถานะ'), fromGear: b('gear and weapon', 'อุปกรณ์และอาวุธ'), fromArts: b('arts', 'วิชา'), dieNow: b('Your die', 'ลูกเต๋าของคุณ'), titlesH: b('Titles', 'ฉายา'), titlesNote: b('Each title adds stat points when you earn it and raises that stat\'s limit. Titles you have not earned yet are shown greyed.', 'แต่ละฉายาเพิ่มแต้มค่าสถานะเมื่อได้รับ และขยายขีดจำกัดของค่านั้น ฉายาที่ยังไม่ได้จะแสดงเป็นสีจาง'), noTitles: b('No titles yet', 'ยังไม่มีฉายา'), allTitles: b('All titles', 'ฉายาทั้งหมด'), limitW: b('limit', 'ขีดจำกัด'), beltTitle: b('Potion belt', 'เข็มขัดยา'), tapSlot: b('Tap a box to see what is in it.', 'แตะช่องเพื่อดูของที่อยู่ข้างใน'), rarityW: b('Rarity', 'ระดับ'), beltNote: b('Five slots. Use a belt potion with one tap here or under Dice items. In a bad moment (low health, low spirit, a darkening heart) a belt potion is drunk on its own.', 'ห้าช่อง ใช้ยาบนเข็มขัดได้ด้วยการแตะครั้งเดียวที่นี่หรือในไอเทมลูกเต๋า ในยามคับขัน (สุขภาพต่ำ จิตใจต่ำ ใจเริ่มมืด) ยาบนเข็มขัดจะถูกใช้เอง'), rightPick: b('Right hand: your weapon', 'มือขวา: อาวุธของคุณ'), gearInBag: b('Gear in your bag', 'อุปกรณ์ในกระเป๋า'), emptySlot: b('Empty', 'ว่าง'), slotsW: b('slots', 'ช่อง'), toBelt: b('Belt', 'ใส่เข็มขัด'), onBeltW: b('On belt', 'อยู่บนเข็มขัด'), remove: b('Remove', 'เอาออก'), noGearYet: b('No gear in your bag', 'ไม่มีอุปกรณ์ในกระเป๋า'), equipment: b('Equipment', 'อุปกรณ์สวมใส่'), jobHistory: b('Job history', 'ประวัติการทำงาน'), noJobsYet: b('No jobs yet', 'ยังไม่เคยทำงาน'), now: b('now', 'ปัจจุบัน'), ageWord: b('age', 'อายุ'), diceItems: b('Dice items', 'ไอเทมลูกเต๋า'), diceItemsNote: b('Pick one to use on your next roll. The game waits while this is open.', 'เลือกหนึ่งอย่างเพื่อใช้กับการทอยครั้งถัดไป เกมจะหยุดรอระหว่างที่หน้านี้เปิดอยู่'), itemsBtn: b('Dice items', 'ไอเทมลูกเต๋า'), none2: b('none', 'ไม่มี'), recordsNote: b('The goal: live as long as you can. Your ten longest lives:', 'เป้าหมาย: มีชีวิตให้ยืนยาวที่สุด สิบชีวิตที่ยาวที่สุดของคุณ:'), noRecords: b('No lives finished yet', 'ยังไม่มีชีวิตที่จบลง'), placeN: b('That is your longest life #', 'นี่คือชีวิตที่ยาวที่สุดอันดับ '), newBest: b('A new longest life!', 'สถิติชีวิตที่ยาวที่สุดใหม่!'), record: b('record', 'สถิติ'),
  unlocked: b('Achievement unlocked', 'ปลดล็อกความสำเร็จ'), of: b('of', 'จาก'),
  success: b('SUCCESS', 'สำเร็จ'), miss: b('MISS', 'พลาด'),
  savedLife: b('A saved life is waiting', 'มีชีวิตที่บันทึกไว้'),
};

export const GUIDE = b(
`<h4>How a life works</h4>
<p>You are born and a year passes every few seconds. Events come to you on the road. Each choice shows the stat it uses, the number you need and your chance.</p>
<h4>Rolls</h4>
<p>Your roll is the fate die, plus your stat ÷ 10, plus martial arts and your weapon. Spend jade to grow the die: d6, d8, d10, d12, d20, d40, d60, d80 and d100. Tap an item before a choice to use it on that roll.</p>
<h4>Lifespan</h4>
<p>A strong, healthy human can reach 120. Sickness takes years away, and old age wears down your health. Some species live longer.</p>
<h4>Paths</h4>
<p>At 15 you choose: the sword sect (cultivator), the wizard academy, a mad scientist's lab, or an ordinary trade. Each path has a main quest and can stretch your life: realms of cultivation, the lich ritual, cyber implants and a mind upload.</p>
<h4>The world and its people</h4>
<p>The land has 54 places in ten regions: villages and the capital of the Central Plains, ten sects (สำนัก) in the Sect Mountains, deep forests, high peaks, a neon megacity, the coast, the desert, haunted lands, the Castle of the Dark Lord and the Heavenly Realm. From age 12 you can travel for a little jade. Some places open only when you are older or stronger.</p>
<p>Every place has someone to meet. Tap Talk to meet them, or wait and they will come to you. They can teach you an art, sell you goods, heal you, offer a bounty, or give you a task. Tasks ask you to carry a letter to another place, raise a stat, win rolls, or bring jade. Finish one for jade and a reward that fits the giver. You can carry three tasks at once.</p>
<p>Meeting someone always gives you two choices: Talk or Goodbye. Talk leads to Stories or Trade. Trade opens a list of everything they sell. Stories lets you hear what is on their mind or ask what they need (their tasks, training, healing and other services). Every step gives you two answers. People tell you their troubles, old stories, how they face long years, or test your skill, and each talk goes three steps deep, so it can end in 8 or more different ways: friendship, jade, treasure, an art, years of life, spirit, a curse or a darker heart. Some endings ask for a roll. People remember you: be kind and they become friends, pay more for tasks and may give you a gift.</p>
<h4>Inventory</h4>
<p>Your pack holds up to 24 things besides your dice items: potions to use, armor and charms to wear (they add to rolls), and treasures to sell for jade. You find them on the road, get them as rewards and buy them from merchants, smiths and healers.</p>
<h4>Extending your life</h4>
<p>Besides your path, you can choose to extend your life yourself from the Me tab: cyborg surgery in the neon city (five upgrades), secluded cultivation in the sects, peaks and forests (years pass while you meditate), and the immortal arts on the high peaks and in heaven (+20 years a level). Each is a roll, and failing hurts.</p>
<h4>Changing species</h4>
<p>Your blood can change during a life: a fox spirit’s kiss in the forests, a dying dragon on the peaks, the mist of the mountains, a synthetic rebuild in the neon city, black demon blood in the Dark Lands, or a falling star anywhere. New blood adds to the old, so you can be a fox-kin vampire with cyber parts. Some mixes cannot happen: vampire and wolf blood reject each other, and a fully steel body has no blood to bite, so a vampire who finishes the cyborg surgeries loses the vampire blood. Monsters can claim you too: a vampire in the haunted lands, a werewolf in the deep forests, or a beast core on the peaks and in the desert, each with its own hungers and dangers. A pure spring in heaven can make you human again. Your stats and lifespan follow the new blood.</p>
<h4>Comprehension</h4>
<p>Every being can cultivate, vampires and cyborgs included, but each understands the arts differently. Comprehension comes from your blood and from the stats an art uses: elves and spirits take to immortal arts, werewolves to martial ones, synths and cyborgs to tech, and every cyber part makes qi harder to feel. Each lesson gives insight equal to your comprehension, and a full point is a level, so a genius can jump two levels while a dull student needs several lessons. It also sets how much power and life each level gives. Teachers of your own blood can show you a bloodline art that only your kind can learn. The Me tab shows your comprehension.</p>
<h4>Markets, auctions and rivals</h4>
<p>From age 10, World › Here has a Market whose goods depend on the region: sects sell arts manuals and pills, the neon city sells chrome, haunted towns sell wards and heaven sells long life. Reading a manual is a lesson in that art. In the slums, the haunted lands and the Dark Lands there is a Black market: cheap and forbidden, but some goods are fakes, guards may fine you and some are cursed. Auctions happen in the cities, and your rivals may bid against you. Three rivals grow up with you: they choose paths, grow toward your strength, duel you, and can die before you. Monsters prowl outside the cities and sometimes raid villages.</p>
<h4>Habits and the queue</h4>
<p>In Fate, Habits lets you set each kind of decision to Manual or Auto. On auto it is decided by your personality (bold, kind, greedy, curious, ruthless), which grows from the choices you make by hand, and by how you are doing. While a decision is open you can still tap Talk, Travel, Quit or a way to extend your life: it waits in a queue and runs right after. Choices show only what they ask of you, like a Charm roll or a price, never the result.</p>
<h4>The goal: a long life</h4>
<p>The point of every life is to live as long as you can. The top bar shows your record next to your age, your ten longest lives are kept under Longest lives in the menu, and the end screen tells you where this life ranks. Many achievements are for reaching great ages.</p>
<h4>Spirit and dreams</h4>
<p>Spirit is your will to live. Now and then a new dream comes to you: pick one, and when it comes true you gain years and spirit. Old friends lift your spirit, grey days and the endless years wear it down. Once you outlive your species' natural span (120 years plus your blood's years), it drains every year, faster each century, and the bar turns red under 50. Every year it stays under 50 you may lose the will to live and the life ends: the lower it is, the likelier, almost certain at zero. Joy pills, heart lanterns and a memory locket worn as a charm help, so keep chasing new dreams.</p>
<p>Titles (ฉายา): the world names you for what you do, such as Iron Fist for a strong body or Victor of a Hundred Rolls. Each title adds stat points when you earn it and raises that stat's limit. Your newest title shows next to your name. Your species, life stage and titles are tags in Me › You; tap Titles to see them all.</p>
<p>Stats start with a limit of 100. Titles raise it, and when the stat you focus on sits at its limit it may break through and grow 25 further. There is no top limit. A bigger die reaches further, but more slowly than its size: d6 rolls 1-6, d20 1-15, d100 1-49. Your stats, arts and gear make up the rest.</p>
<p>Equipment has slots for head, body, legs, right hand (your weapon) and left hand, plus a belt of five potions. Belt potions are one tap away, and when your health or spirit drops low, a belt potion is used automatically.</p>
<p>The Equipment screen shows your character with a box for each slot around them. Tap a box to see what is in it. What you wear shows on your character: body gear colours the robe, head gear changes the hat, leg gear colours the trousers and boots. Every item has a rarity, shown by the colour of its box and name: normal (white), rare (blue), epic (yellow), legend (red), myth (black) and impossible (rainbow). Impossible items are almost never found.</p>
<h4>Never growing old</h4>
<p>Vampires, jiangshi, liches, digital ghosts and true immortals never die of old age: their lifespan shows ∞. They can still die of wounds, sickness and hunters, heavenly tribulations strike them every century, harder each time, heaven may curse them back into mortality, and after centuries the weight of endless years may make them choose to rest. A jiangshi rises from corpse qi in haunted places or from a jiangshi bite. A celestial’s lotus rebirth can turn a lich, jiangshi or vampire back into a living human with a fresh mortal span.</p>
<h4>Curses</h4>
<p>Witches, cursed relics and heaven itself can curse you. Each curse does its own harm: worse rolls, fewer years, lost jade, a darkening heart, sealed meridians, or an ageless being made mortal. Exorcist monks break curses for jade or a Qi roll, or you can swallow a curse and turn it into power at the cost of your heart. An exorcism scroll breaks one, a peach-wood ward blocks the next, and the pure spring or a lotus rebirth wash them all away. The Me tab lists your curses.</p>
<h4>Corruption</h4>
<p>Failure, betrayal and dark choices fill the corruption meter. When it is full your heart shatters and you may fall to the demonic path: great power, a cold heart, and hunters at your door. Redemption is possible.</p>
<h4>Money</h4>
<p>There are 17 jobs, from farmer and blacksmith to netrunner and assassin. Find them on the job board or ask the people you meet ("Work here"). Each job has four ranks: work builds experience, and with enough of it you get a promotion review and higher pay. Thieves and assassins earn well but darken the heart. You can quit any time.</p>
<p>Your work and your path bring jade each year, and living costs take some back. Keep spare jade in the bank for 5% a year.</p>
<h4>Saving</h4>
<p>Your life saves itself every year. Continue from the title page. Achievements stay with you across every life.</p>`,
`<h4>ชีวิตดำเนินไปอย่างไร</h4>
<p>คุณถือกำเนิด และหนึ่งปีผ่านไปทุกไม่กี่วินาที เหตุการณ์จะเข้ามาหาคุณระหว่างทาง แต่ละตัวเลือกจะบอกค่าสถานะที่ใช้ แต้มที่ต้องได้ และโอกาสสำเร็จ</p>
<h4>การทอย</h4>
<p>แต้มของคุณคือลูกเต๋าชะตา บวกค่าสถานะหารสิบ บวกวิชายุทธ์และอาวุธ ใช้หยกเพื่อขยายลูกเต๋า: d6, d8, d10, d12, d20, d40, d60, d80 และ d100 แตะไอเทมก่อนเลือกเพื่อใช้กับการทอยนั้น</p>
<h4>อายุขัย</h4>
<p>มนุษย์ที่แข็งแรงอยู่ได้ถึง 120 ปี โรคภัยจะลดอายุขัย และความชราจะกัดกร่อนสุขภาพ บางเผ่าพันธุ์มีอายุยืนกว่า</p>
<h4>เส้นทาง</h4>
<p>เมื่ออายุ 15 คุณเลือกได้ว่าจะเข้าสำนักกระบี่ (ผู้บำเพ็ญ) สถาบันเวทมนตร์ ห้องแล็บของนักวิทยาศาสตร์บ้า หรืออาชีพธรรมดา ทุกเส้นทางมีภารกิจหลักและยืดอายุได้ ทั้งขั้นบำเพ็ญ พิธีลิช อวัยวะไซเบอร์ และการอัปโหลดจิต</p>
<h4>โลกและผู้คน</h4>
<p>แผ่นดินนี้มี 54 สถานที่ใน 10 ภูมิภาค ทั้งหมู่บ้านและเมืองหลวงแห่งที่ราบภาคกลาง สำนักสิบแห่งบนเทือกเขาสำนัก ป่าลึก ยอดเขาสูง มหานครนีออน ชายฝั่ง ทะเลทราย ดินแดนผีสิง ปราสาทจอมมาร และแดนสวรรค์ เมื่ออายุ 12 ปีคุณเดินทางได้โดยเสียหยกเล็กน้อย บางแห่งจะเปิดเมื่อคุณโตขึ้นหรือแข็งแกร่งขึ้น</p>
<p>ทุกสถานที่มีผู้คนให้พบ แตะ "คุยกับ" เพื่อพบพวกเขา หรือรอให้พวกเขามาหาคุณเอง พวกเขาสอนวิชา ขายของ รักษาโรค ให้งานล่าค่าหัว หรือมอบภารกิจ ภารกิจมีทั้งนำจดหมายไปส่งอีกที่ เพิ่มค่าสถานะ ทอยชนะ หรือนำหยกมาให้ ทำสำเร็จจะได้หยกและรางวัลตามแบบของผู้ให้ภารกิจ รับภารกิจได้พร้อมกันสามอย่าง</p>
<p>เมื่อพบใครจะมีสองทางเลือกเสมอ คือ พูดคุย หรือ ลาก่อน พูดคุยจะนำไปสู่ เรื่องเล่า หรือ ซื้อขาย ซื้อขายจะเปิดรายการสินค้าทั้งหมดที่เขาขาย เรื่องเล่าให้ฟังเรื่องที่เขาอยากเล่า หรือถามว่าเขาต้องการอะไร (ภารกิจ การฝึก การรักษา และบริการอื่น) ทุกขั้นมีคำตอบให้เลือกสองแบบ ผู้คนจะเล่าเรื่องเดือดร้อน ตำนานเก่า วิธีรับมือกับกาลเวลา หรือขอทดสอบฝีมือคุณ แต่ละบทสนทนาลึกสามขั้น จึงจบได้ 8 แบบขึ้นไป ทั้งมิตรภาพ หยก สมบัติ วิชา อายุ จิตใจ คำสาป หรือใจที่มืดลง บางตอนจบต้องทอยลูกเต๋า ผู้คนจดจำคุณ ถ้าคุณใจดี เขาจะกลายเป็นเพื่อน ให้รางวัลภารกิจมากขึ้น และอาจมีของขวัญให้</p>
<h4>กระเป๋า</h4>
<p>กระเป๋าของคุณใส่ของได้ถึง 24 ชิ้น นอกจากไอเทมลูกเต๋า ทั้งยาที่ใช้ได้ ชุดเกราะและเครื่องรางที่สวมได้ (ช่วยเพิ่มแต้มทอย) และของมีค่าที่ขายเป็นหยกได้ หาได้ระหว่างทาง ได้เป็นรางวัล และซื้อได้จากพ่อค้า ช่างตีเหล็ก และหมอ</p>
<h4>การยืดอายุขัย</h4>
<p>นอกจากเส้นทางของคุณ คุณเลือกยืดอายุเองได้จากแท็บตัวฉัน ทั้งผ่าตัดไซบอร์กในมหานครนีออน (อัปเกรดห้าขั้น) บำเพ็ญเพียรในสำนัก ยอดเขา และป่า (เวลาผ่านไประหว่างบำเพ็ญ) และวิชาเซียนบนยอดเขาสูงและสวรรค์ (+20 ปีต่อระดับ) ทุกอย่างต้องทอย และล้มเหลวจะเจ็บตัว</p>
<h4>การเปลี่ยนเผ่าพันธุ์</h4>
<p>สายเลือดของคุณเปลี่ยนได้ระหว่างชีวิต ทั้งจุมพิตจิ้งจอกในป่า มังกรใกล้ตายบนยอดเขา หมอกแห่งขุนเขา การสร้างร่างสังเคราะห์ในมหานคร เลือดมารในดินแดนมืด หรือดาวตกที่ใดก็ได้ สายเลือดใหม่จะเพิ่มเข้ากับของเดิม คุณจึงเป็นแวมไพร์จิ้งจอกที่มีชิ้นส่วนไซเบอร์ได้ แต่บางแบบผสมกันไม่ได้ เลือดแวมไพร์กับหมาป่าไม่อาจอยู่ร่วมกัน และร่างเหล็กทั้งตัวไม่มีเลือดให้กัด แวมไพร์ที่ผ่าตัดไซบอร์กจนครบจึงสูญเสียสายเลือดแวมไพร์ ปีศาจก็อาจครอบงำคุณได้ ทั้งแวมไพร์ในดินแดนผีสิง มนุษย์หมาป่าในป่าลึก หรือแก่นอสูรบนยอดเขาและทะเลทราย แต่ละแบบมีความหิวกระหายและอันตรายของตัวเอง น้ำพุบริสุทธิ์บนสวรรค์ทำให้กลับเป็นมนุษย์ได้ ค่าสถานะและอายุขัยจะเปลี่ยนตามสายเลือดใหม่</p>
<h4>ความเข้าใจในวิชา</h4>
<p>ทุกเผ่าพันธุ์บำเพ็ญได้ รวมถึงแวมไพร์และไซบอร์ก แต่ความเข้าใจในวิชาต่างกัน ความเข้าใจมาจากสายเลือดและค่าสถานะที่วิชานั้นใช้ เอลฟ์และผู้เกิดจากวิญญาณถนัดวิชาเซียน มนุษย์หมาป่าถนัดวิชายุทธ์ ผู้สังเคราะห์และไซบอร์กถนัดเทค และชิ้นส่วนไซเบอร์ทุกชิ้นทำให้รับรู้ปราณยากขึ้น ทุกบทเรียนให้ความรู้แจ้งเท่ากับค่าความเข้าใจ ครบหนึ่งแต้มคือหนึ่งขั้น อัจฉริยะจึงก้าวได้ทีละสองขั้น ส่วนผู้หัวทึบต้องเรียนหลายครั้ง ความเข้าใจยังกำหนดพลังและอายุที่ได้จากแต่ละขั้นด้วย อาจารย์ร่วมสายเลือดสอนวิชาสายเลือดที่มีแต่เผ่าของคุณเรียนได้ ดูความเข้าใจได้ที่แท็บตัวฉัน</p>
<h4>ตลาด การประมูล และคู่แข่ง</h4>
<p>ตั้งแต่อายุ 10 ปี หน้าโลก › ที่นี่ จะมีตลาดซึ่งสินค้าขึ้นกับภูมิภาค สำนักขายคัมภีร์วิชาและยา มหานครนีออนขายชิ้นส่วนโครม เมืองผีสิงขายเครื่องรางกันคุณ สวรรค์ขายของอายุยืน การอ่านคัมภีร์คือบทเรียนของวิชานั้น ในสลัม ดินแดนผีสิง และดินแดนมืดมีตลาดมืด ราคาถูกและต้องห้าม แต่บางชิ้นเป็นของปลอม ยามอาจปรับ และบางชิ้นติดคำสาป ในเมืองใหญ่มีการประมูล และคู่แข่งอาจประมูลแข่งกับคุณ คู่แข่งสามคนเติบโตไปพร้อมกับคุณ เลือกเส้นทางของตน แข็งแกร่งขึ้นตามคุณ ท้าประลอง และอาจตายก่อนคุณ ปีศาจป้วนเปี้ยนนอกเมืองและบางครั้งบุกหมู่บ้าน</p>
<h4>นิสัยและคิวคำสั่ง</h4>
<p>ในแท็บชะตา หน้านิสัยให้ตั้งการตัดสินใจแต่ละประเภทเป็นเลือกเองหรืออัตโนมัติ เมื่ออัตโนมัติ จะตัดสินตามบุคลิก (กล้าได้กล้าเสีย ใจดี ละโมบ ช่างสงสัย เหี้ยมโหด) ซึ่งเติบโตจากสิ่งที่คุณเลือกเอง และตามสภาพของตัวละคร ระหว่างที่มีการตัดสินใจค้างอยู่ คุณยังกดพูดคุย เดินทาง ลาออก หรือยืดอายุได้ มันจะรอในคิวและทำทันทีหลังจากนั้น ตัวเลือกจะแสดงเพียงสิ่งที่ต้องใช้ เช่น ทอยเสน่ห์ หรือราคา ไม่บอกผลลัพธ์</p>
<h4>เป้าหมาย: มีชีวิตยืนยาว</h4>
<p>เป้าหมายของทุกชีวิตคือมีชีวิตให้ยืนยาวที่สุด แถบด้านบนแสดงสถิติข้างอายุของคุณ สิบชีวิตที่ยาวที่สุดเก็บไว้ที่ชีวิตที่ยืนยาวที่สุดในเมนู และหน้าจบบอกว่าชีวิตนี้อยู่อันดับเท่าไร ความสำเร็จจำนวนมากมีไว้สำหรับการมีอายุยืนยาว</p>
<h4>สภาพจิตใจและความฝัน</h4>
<p>สภาพจิตใจคือความต้องการที่จะมีชีวิตอยู่ เป็นครั้งคราวจะมีความฝันใหม่เกิดขึ้น เลือกหนึ่งอย่าง และเมื่อมันเป็นจริงคุณจะได้อายุและจิตใจเพิ่มขึ้น เพื่อนเก่าช่วยให้จิตใจดีขึ้น ส่วนวันสีเทาและกาลเวลาอันยาวนานกัดกร่อนมัน เมื่อมีอายุเกินอายุขัยตามธรรมชาติของเผ่าพันธุ์ (120 ปีบวกอายุของสายเลือด) จิตใจจะลดลงทุกปีและเร็วขึ้นทุกศตวรรษ แถบจะเป็นสีแดงเมื่อต่ำกว่า 50 ทุกปีที่ต่ำกว่า 50 คุณอาจหมดความต้องการที่จะมีชีวิตและชีวิตจะจบลง ยิ่งต่ำยิ่งมีโอกาสมาก และแทบแน่นอนเมื่อถึงศูนย์ ยาแห่งความสุข โคมหัวใจ และล็อกเก็ตความทรงจำที่สวมเป็นเครื่องรางช่วยได้ จึงต้องไล่ตามความฝันใหม่อยู่เสมอ</p>
<p>ฉายา: ผู้คนจะตั้งชื่อเรียกคุณตามสิ่งที่คุณทำ เช่น หมัดเหล็ก เมื่อร่างกายแข็งแกร่ง หรือ ผู้ชนะร้อยครา แต่ละฉายาเพิ่มแต้มค่าสถานะเมื่อได้รับ และขยายขีดจำกัดของค่านั้น ฉายาล่าสุดจะแสดงข้างชื่อคุณ เผ่าพันธุ์ ช่วงวัย และฉายาจะแสดงเป็นป้ายใน ตัวฉัน › ตัวคุณ แตะ ฉายา เพื่อดูทั้งหมด</p>
<p>ค่าสถานะเริ่มต้นมีขีดจำกัด 100 ฉายาช่วยขยายขีดจำกัด และเมื่อค่าที่คุณฝึกเน้นแตะขีดจำกัด อาจทะลวงขีดจำกัดเพิ่มได้อีก 25 ไม่มีเพดานสูงสุด ลูกเต๋าที่ใหญ่ขึ้นทอยได้ไกลขึ้น แต่เพิ่มช้ากว่าขนาดของมัน: d6 ทอยได้ 1-6, d20 ได้ 1-15, d100 ได้ 1-49 ส่วนที่เหลือมาจากค่าสถานะ วิชา และอุปกรณ์</p>
<p>อุปกรณ์สวมใส่มีช่องศีรษะ ลำตัว ขา มือขวา (อาวุธ) และมือซ้าย พร้อมเข็มขัดยาห้าช่อง ยาบนเข็มขัดใช้ได้ด้วยการแตะครั้งเดียว และเมื่อสุขภาพหรือจิตใจต่ำ ยาบนเข็มขัดจะถูกใช้เอง</p>
<p>หน้าอุปกรณ์สวมใส่แสดงตัวละครของคุณพร้อมช่องสี่เหลี่ยมรอบตัวสำหรับแต่ละช่อง แตะช่องเพื่อดูของที่อยู่ข้างใน ของที่สวมจะแสดงบนตัวละคร: อุปกรณ์ลำตัวเปลี่ยนสีชุด อุปกรณ์ศีรษะเปลี่ยนหมวก อุปกรณ์ขาเปลี่ยนสีกางเกงและรองเท้า ไอเทมทุกชิ้นมีระดับ ดูได้จากสีของกรอบและชื่อ: ธรรมดา (ขาว) หายาก (น้ำเงิน) มหากาพย์ (เหลือง) ตำนาน (แดง) เทพนิยาย (ดำ) และเป็นไปไม่ได้ (สีรุ้ง) ไอเทมระดับเป็นไปไม่ได้แทบไม่มีวันพบ</p>
<h4>ผู้ไม่มีวันแก่</h4>
<p>แวมไพร์ ผีดิบ ลิช วิญญาณดิจิทัล และเซียนอมตะ ไม่มีวันตายด้วยความชรา อายุขัยแสดงเป็น ∞ แต่ยังตายได้จากบาดแผล โรคภัย และนักล่า ทัณฑ์สวรรค์ผ่าลงมาทุกศตวรรษและหนักขึ้นทุกครั้ง สวรรค์อาจสาปให้กลับเป็นปุถุชน และหลังผ่านไปหลายร้อยปี น้ำหนักของกาลเวลาอาจทำให้เลือกพักผ่อนชั่วนิรันดร์ ผีดิบเกิดจากปราณศพในดินแดนผีสิงหรือจากการถูกผีดิบกัด กายบัวคืนชีพของเทพทำให้ลิช ผีดิบ หรือแวมไพร์กลับเป็นมนุษย์ที่มีชีวิตพร้อมอายุขัยใหม่</p>
<h4>คำสาป</h4>
<p>แม่มด วัตถุต้องสาป และสวรรค์เองสาปคุณได้ แต่ละคำสาปให้โทษต่างกัน ทั้งการทอยแย่ลง อายุสั้นลง หยกหายไป ใจมืดลง เส้นลมปราณถูกผนึก หรือทำให้ผู้ไม่มีวันแก่กลับเป็นปุถุชน พระผู้ขับไล่ถอนคำสาปได้ด้วยหยกหรือการทอยปราณ หรือคุณจะกลืนคำสาปให้กลายเป็นพลังแลกกับใจที่มืดลงก็ได้ คัมภีร์ขับไล่ถอนได้หนึ่งคำสาป เครื่องรางไม้ท้อกันคำสาปครั้งถัดไป และน้ำพุบริสุทธิ์หรือกายบัวคืนชีพล้างได้ทั้งหมด ดูคำสาปได้ที่แท็บตัวฉัน</p>
<h4>ความมืด</h4>
<p>ความล้มเหลว การทรยศ และทางเลือกที่ชั่วร้ายจะเติมมาตรความมืด เมื่อเต็ม จิตใจของคุณจะแตกสลายและอาจตกสู่วิถีมาร พลังมหาศาล หัวใจเย็นชา และนักล่าที่หน้าประตู แต่การกลับใจยังเป็นไปได้</p>
<h4>การเงิน</h4>
<p>มีอาชีพ 17 แบบ ตั้งแต่ชาวนา ช่างตีเหล็ก ไปจนถึงนักเจาะระบบและนักฆ่า หางานได้จากกระดานหางาน หรือถามผู้คนที่พบ ("ทำงานที่นี่") แต่ละอาชีพมีสี่ตำแหน่ง ทำงานแล้วได้ประสบการณ์ เมื่อพอจะได้พิจารณาเลื่อนตำแหน่งและรายได้สูงขึ้น หัวขโมยและนักฆ่าได้เงินดีแต่ใจมืดลง ลาออกได้ทุกเมื่อ</p>
<p>งานและเส้นทางของคุณให้หยกทุกปี และค่าครองชีพจะหักคืนบางส่วน ฝากหยกที่เหลือในธนาคารเพื่อรับดอกเบี้ย 5% ต่อปี</p>
<h4>การบันทึก</h4>
<p>ชีวิตของคุณบันทึกเองทุกปี เล่นต่อได้จากหน้าแรก ความสำเร็จจะติดตัวคุณไปทุกชาติ</p>`);

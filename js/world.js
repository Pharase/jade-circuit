// The world: regions and places. Each place has its own scene, an NPC, tags that make
// matching events more likely, and an optional need(S) to travel there.
//   look: { b: base scene, s: [sky top, sky bottom], m: buildings, t: trees, w: weather, g: ground colour }
//   npc: { name, role, sprite, greet, art } — role decides what they offer (see npcs.js)
// To add a place: add a line to PLACES. Its scene is built from its look.
import { b } from './i18n.js';

export const REGIONS = {
  plains: b('Central Plains', 'ที่ราบภาคกลาง'),
  sects: b('Sect Mountains', 'เทือกเขาสำนัก'),
  forest: b('Deep Forests', 'ป่าลึก'),
  peaks: b('High Peaks', 'ยอดเขาสูง'),
  neon: b('Neon Megacity', 'มหานครนีออน'),
  coast: b('Coral Coast', 'ชายฝั่งปะการัง'),
  west: b('Western Desert', 'ทะเลทรายตะวันตก'),
  haunt: b('Haunted Lands', 'ดินแดนผีสิง'),
  dark: b('Dark Lands', 'ดินแดนมืด'),
  heaven: b('Heavenly Realm', 'แดนสวรรค์'),
};

const npc = (en, th, role, sprite, gen, gth, art) => ({ name: b(en, th), role, sprite, greet: b(gen, gth), art });
// Zones: the level you need before a land lets you in, so you never wander into foes far beyond you
export const ZONE = { plains: 1, forest: 3, coast: 5, sects: 6, west: 9, neon: 11, peaks: 14, haunt: 17, dark: 22, heaven: 28 };
const P = (id, region, en, th, look, n, opt = {}) => ({ id, region, name: b(en, th), look, npc: n, ...opt });
const adult = S => S.age >= 15, grown = S => S.age >= 25, strong = S => S.age >= 30 && (S.rank >= 2 || S.stats.body >= 50);

export const PLACES = [
  // ---- Central Plains: the mainland ----
  P('rice_village', 'plains', 'Rice Wall Village', 'หมู่บ้านกำแพงนา', { b: 'village' }, npc('Granny Mei', 'ยายเหมย', 'elder', 'villager', 'Eat something, child. The road is long.', 'กินอะไรก่อนสิหลาน ทางยังอีกยาวไกล')),
  P('jade_city', 'plains', 'Jade City', 'นครหยก', { b: 'city', s: ['#0a0e22', '#3a1b4a'], m: 'walls' }, npc('Captain Zhao', 'กัปตันจ้าว', 'guard', 'guard', 'The capital never sleeps. Neither do I.', 'เมืองหลวงไม่เคยหลับ ข้าก็เช่นกัน')),
  P('lantern_port', 'plains', 'Lantern Port', 'ท่าเรือโคมไฟ', { b: 'market', s: ['#10142a', '#5a2040'], m: 'docks', t: 'lanterns', cy: 1 }, npc('Old Boatman Lu', 'ตาลู่คนแจวเรือ', 'merchant', 'merchant', 'Pills from the south, chips from the north.', 'ยาจากใต้ ชิปจากเหนือ เลือกดูได้')),
  P('iron_market', 'plains', 'Iron Market Town', 'ตลาดเหล็ก', { b: 'market', s: ['#1a0e12', '#6a3020'], m: 'stalls', cy: 1 }, npc('Smith One-Eye', 'ช่างตาเดียว', 'smith', 'master', 'Steel remembers every blow.', 'เหล็กจดจำทุกการตี')),
  P('silk_bazaar', 'plains', 'Silk Road Bazaar', 'ตลาดเส้นทางสายไหม', { b: 'market', s: ['#2a1420', '#b05a34'], m: 'tents', w: 'sand' }, npc('Madam Qiao', 'นายหญิงเฉียว', 'merchant', 'merchant', 'Silk, spice and secrets. All for sale.', 'ไหม เครื่องเทศ และความลับ ขายหมด')),
  P('willow_ferry', 'plains', 'Willow Ferry', 'ท่าข้ามต้นหลิว', { b: 'village', s: ['#14203a', '#4a6a7a'], m: 'docks', t: 'willow', w: 'rain' }, npc('Ferryman Hu', 'คนข้ามฟากหู', 'elder', 'villager', 'The river carries stories. Want one?', 'สายน้ำพาเรื่องราวมา อยากฟังไหม')),
  P('bell_town', 'plains', 'Bronze Bell Town', 'เมืองระฆังสำริด', { b: 'village', s: ['#1a1030', '#c07a3a'], m: 'temple' }, npc('Healer Su', 'หมอซู', 'healer', 'healer', 'Sit. Let me read your pulse.', 'นั่งลง ให้ข้าจับชีพจรเจ้าดู')),
  P('tea_terraces', 'plains', 'Tea Terraces', 'ไร่ชาขั้นบันได', { b: 'village', s: ['#0e2030', '#7a9a6a'], m: 'huts', t: 'cherry', w: 'mist' }, npc('Tea Master Ling', 'ปรมาจารย์ชาหลิง', 'master', 'master', 'A calm cup is a calm heart.', 'ชาที่สงบคือใจที่สงบ', 'turtleBreath')),
  // ---- Sects (สำนัก) ----
  P('azure_sword', 'sects', 'Azure Sword Sect', 'สำนักกระบี่นภาคราม', { b: 'sect', m: 'gate' }, npc('Elder Qing', 'ผู้อาวุโสชิง', 'master', 'master', 'Your sword is only as straight as your heart.', 'กระบี่ของเจ้าตรงได้เท่ากับใจของเจ้า', 'swordHeart'), { tags: ['sect'] }),
  P('jade_spring', 'sects', 'Jade Spring Healing Sect', 'สำนักธาราหยกโอสถ', { b: 'sect', s: ['#081a16', '#5ac0a0'], m: 'temple', t: 'pine', w: 'mist' }, npc('Grandmaster Lin Yao', 'ปรมาจารย์หลินเหยา', 'master', 'healer', 'A life saved is worth more than a mountain of jade.', 'ชีวิตหนึ่งที่ช่วยไว้มีค่ากว่าภูเขาหยก', 'healingHands'), { tags: ['sect', 'healer'] }),
  P('stone_bell', 'sects', 'Stone Bell Temple', 'วัดระฆังหิน', { b: 'sect', s: ['#1a1408', '#a07a3a'], m: 'temple', t: 'pine' }, npc('Abbot Wu', 'เจ้าอาวาสอู๋', 'monk', 'monk', 'Strike the bell, and let the anger go.', 'ตีระฆังแล้วปล่อยความโกรธไป', 'ironBody'), { tags: ['sect'] }),
  P('crimson_lotus', 'sects', 'Crimson Lotus Sect', 'สำนักบัวชาด', { b: 'sect', s: ['#1a0610', '#8a2a3a'], m: 'pagodas', t: 'cherry', w: 'petals' }, npc('Mistress Hong', 'นายหญิงหง', 'master', 'healer', 'Beauty and poison grow from the same root.', 'ความงามและพิษงอกจากรากเดียวกัน', 'silverTongue'), { tags: ['sect'] }),
  P('flowing_cloud', 'sects', 'Flowing Cloud Sect', 'สำนักเมฆาไหล', { b: 'sect', s: ['#1a2a44', '#c9d8e8'], m: 'pagodas', w: 'mist' }, npc('Master Yun', 'อาจารย์หยุน', 'master', 'master', 'Be water. Be cloud. Be gone.', 'จงเป็นน้ำ เป็นเมฆ แล้วหายไป', 'cloudStep'), { tags: ['sect'] }),
  P('thunder_palm', 'sects', 'Thunder Palm Hall', 'หอฝ่ามืออัสนี', { b: 'sect', s: ['#0a0a1a', '#3a3a6a'], m: 'gate', t: 'pine', w: 'rain' }, npc('Grandmaster Lei', 'ปรมาจารย์เหลย', 'master', 'monk', 'Lightning does not ask permission.', 'สายฟ้าไม่เคยขออนุญาต', 'flowingPalm'), { tags: ['sect'], need: adult }),
  P('moonshadow', 'sects', 'Moonshadow Guild', 'สมาคมเงาจันทร์', { b: 'sect', s: ['#04040c', '#1a1a3a'], m: 'pagodas', t: 'bamboo' }, npc('The Veiled One', 'ผู้สวมผ้าคลุม', 'master', 'crane', 'Every shadow has a price.', 'ทุกเงามีราคา', 'nanoReflex'), { tags: ['sect'], need: adult }),
  P('beggars_hall', 'sects', 'Beggars’ Union Hall', 'หอสมาคมยาจก', { b: 'village', s: ['#14100c', '#5a4a3a'], m: 'huts', w: 'rain' }, npc('Uncle Gou', 'ลุงโกว', 'master', 'villager', 'Rags hide the best fists in the land.', 'ผ้าขี้ริ้วซ่อนหมัดที่ดีที่สุดในแผ่นดิน', 'nineDragons'), { tags: ['sect'] }),
  P('iron_mountain', 'sects', 'Iron Mountain Clan', 'ตระกูลเขาเหล็ก', { b: 'mountain', s: ['#10141c', '#4a5466'], m: 'walls', t: 'none', w: 'snow' }, npc('Clan Head Tie', 'ประมุขเถี่ย', 'smith', 'guard', 'We forge blades and men alike.', 'พวกเราหลอมทั้งดาบและคน'), { tags: ['sect'] }),
  P('heavenly_peak', 'sects', 'Heavenly Peak Sect', 'สำนักยอดสวรรค์', { b: 'sect', s: ['#2a3a5a', '#e8e0c8'], m: 'pagodas', w: 'snow' }, npc('Patriarch Tian', 'ปฐมาจารย์เทียน', 'master', 'master', 'Only those who climb alone reach the top.', 'มีเพียงผู้ปีนเพียงลำพังที่ถึงยอด', 'flowingPalm'), { tags: ['sect'], need: strong }),
  P('starfall', 'sects', 'Starfall Academy', 'สถาบันดาราตก', { b: 'academy' }, npc('Archmage Vell', 'อัครจอมเวทเวล', 'mage', 'mage', 'Magic is just patience with a pointy hat.', 'เวทมนตร์ก็แค่ความอดทนกับหมวกแหลม', 'arcaneSight'), { tags: ['academy'] }),
  P('hex_lab', 'neon', 'Doctor Hex’s Lab', 'แล็บดอกเตอร์เฮ็กซ์', { b: 'lab' }, npc('Doctor Hex', 'ดอกเตอร์เฮ็กซ์', 'scientist', 'scientist', 'Flesh is a first draft.', 'เนื้อหนังเป็นแค่ฉบับร่างแรก', 'hackDeck'), { tags: ['lab'] }),
  // ---- Deep forests ----
  P('whisper_bamboo', 'forest', 'Whispering Bamboo Forest', 'ป่าไผ่กระซิบ', { b: 'bamboo' }, npc('Bamboo Hermit', 'ฤๅษีป่าไผ่', 'hermit', 'master', 'Listen. The bamboo is talking about you.', 'ฟังสิ ต้นไผ่กำลังพูดถึงเจ้า', 'cloudStep'), { tags: ['bamboo', 'mountain'] }),
  P('ancient_pines', 'forest', 'Ancient Pine Wood', 'ป่าสนโบราณ', { b: 'mountain', s: ['#081410', '#2a4a3a'], t: 'forest', w: 'leaves' }, npc('Woodcutter Ma', 'คนตัดไม้หม่า', 'elder', 'villager', 'Mind the wolves. And the bandits.', 'ระวังหมาป่า และโจรด้วย'), { tags: ['mountain'] }),
  P('fox_grove', 'forest', 'Fox Spirit Grove', 'ป่าวิญญาณจิ้งจอก', { b: 'bamboo', s: ['#140a1a', '#6a3a5a'], t: 'cherry', w: 'fireflies' }, npc('Lady Nine Tails', 'นางเก้าหาง', 'spirit', 'spirit', 'A riddle for a wish, little mortal?', 'ปริศนาแลกพร มนุษย์ตัวน้อย?'), { tags: ['bamboo'] }),
  P('fern_valley', 'forest', 'Misty Fern Valley', 'หุบเขาเฟิร์นหมอก', { b: 'bamboo', s: ['#0a1a18', '#5a8a7a'], t: 'forest', w: 'mist' }, npc('Herbalist Bai', 'หมอสมุนไพรไป๋', 'healer', 'healer', 'Every leaf here cures something.', 'ทุกใบไม้ที่นี่รักษาอะไรสักอย่าง'), { tags: ['bamboo'] }),
  P('cherry_hills', 'forest', 'Cherry Blossom Hills', 'เนินซากุระ', { b: 'village', s: ['#2a1a3a', '#e8a0b8'], m: 'none', t: 'cherry', w: 'petals' }, npc('Poet Yan', 'กวีเหยียน', 'elder', 'villager', 'Petals fall. So will we. Isn’t it lovely?', 'กลีบดอกร่วงหล่น พวกเราก็เช่นกัน งดงามไหมเล่า')),
  P('rot_swamp', 'forest', 'Rotwood Swamp', 'หนองไม้ผุ', { b: 'cemetery', s: ['#0a140a', '#3a4a1a'], m: 'none', t: 'dead', w: 'wisps' }, npc('Swamp Witch Gu', 'แม่มดหนองกู่', 'demon', 'mage', 'Power is cheap here. The price is not.', 'พลังที่นี่ราคาถูก แต่ค่าตอบแทนไม่ถูกเลย', 'necromancy'), { tags: ['cemetery'] }),
  P('firefly_marsh', 'forest', 'Firefly Marsh', 'บึงหิ่งห้อย', { b: 'bamboo', s: ['#040a14', '#1a2a3a'], t: 'reeds', w: 'fireflies' }, npc('Frog Sage', 'ปราชญ์กบ', 'spirit', 'spirit', 'Croak. That means hello.', 'อ๊บ แปลว่าสวัสดี')),
  // ---- High peaks ----
  P('cloud_peak', 'peaks', 'Cloud Peak', 'ยอดเมฆา', { b: 'mountain', s: ['#1a2a44', '#a8b8c8'], w: 'mist' }, npc('Hermit of Cloud Peak', 'ฤๅษียอดเมฆา', 'hermit', 'master', 'Breathe with the waterfall.', 'หายใจไปพร้อมกับน้ำตก', 'turtleBreath'), { tags: ['mountain'] }),
  P('dragon_spine', 'peaks', 'Dragon Spine Range', 'เทือกเขากระดูกมังกร', { b: 'mountain', s: ['#1a0e0a', '#8a4a2a'], m: 'rocks', w: 'embers' }, npc('Dragon Priest Long', 'นักบวชมังกรหลง', 'monk', 'monk', 'The dragons sleep beneath your feet.', 'มังกรหลับอยู่ใต้เท้าเจ้า', 'nineDragons'), { tags: ['mountain'], need: adult }),
  P('frozen_summit', 'peaks', 'Frozen Summit', 'ยอดเขาน้ำแข็ง', { b: 'mountain', s: ['#203048', '#e8f0ff'], m: 'rocks', t: 'none', w: 'snow' }, npc('Ice Monk Han', 'พระน้ำแข็งหาน', 'monk', 'monk', 'Cold sharpens the mind.', 'ความหนาวลับคมจิตใจ', 'ironBody'), { tags: ['mountain'], need: grown }),
  P('waterfall_gorge', 'peaks', 'Waterfall Gorge', 'หุบผาน้ำตก', { b: 'mountain', s: ['#0a1a2a', '#3a6a8a'], m: 'rocks', t: 'pine', w: 'rain' }, npc('Fisher Old Jiang', 'ตาเจียงคนตกปลา', 'elder', 'villager', 'Patience catches more than any net.', 'ความอดทนจับปลาได้มากกว่าแห'), { tags: ['mountain'] }),
  P('eagle_cliff', 'peaks', 'Eagle Cliff', 'ผาอินทรี', { b: 'mountain', s: ['#2a1a2a', '#d08a5a'], m: 'rocks', w: 'leaves' }, npc('Bandit Queen Ying', 'ราชินีโจรอิง', 'guard', 'bandit', 'Pay the toll or fly down.', 'จ่ายค่าผ่านทาง หรือบินลงไป'), { tags: ['mountain'] }),
  // ---- Neon megacity ----
  P('upper_spire', 'neon', 'Upper City Spire', 'ยอดหอนครชั้นบน', { b: 'city', s: ['#0a1430', '#6fa8ff'], m: 'spires' }, npc('Executive Rui', 'ผู้บริหารรุ่ย', 'merchant', 'scientist', 'Money is the only qi that matters.', 'เงินคือปราณเดียวที่สำคัญ'), { tags: ['city'] }),
  P('lower_slums', 'neon', 'Lower City Slums', 'สลัมนครชั้นล่าง', { b: 'city', s: ['#060810', '#2a1a2a'], w: 'rain' }, npc('Street Doc Fen', 'หมอข้างถนนเฟิน', 'healer', 'healer', 'No questions, cash only.', 'ไม่ถามอะไร รับแต่เงินสด'), { tags: ['city'] }),
  P('zaibatsu', 'neon', 'Zaibatsu Tower', 'หอไซบัตสึ', { b: 'lab', s: ['#04080c', '#ff4d6d'], m: 'spires' }, npc('Agent Crane', 'สายลับกระเรียน', 'guard', 'crane', 'The company always collects.', 'บริษัทเก็บหนี้เสมอ'), { tags: ['lab', 'city'], need: adult }),
  P('chrome_market', 'neon', 'Chrome Market', 'ตลาดโครม', { b: 'market', s: ['#0a0a1a', '#3fe0a8'], m: 'stalls' }, npc('Chip Dealer Xiao', 'เสี่ยวพ่อค้าชิป', 'smith', 'merchant', 'Plasma, tesla, or something nastier?', 'พลาสมา เทสลา หรืออะไรที่ร้ายกว่านั้น'), { tags: ['city', 'market'] }),
  P('data_shrine', 'neon', 'Data Shrine', 'ศาลเจ้าข้อมูล', { b: 'lab', s: ['#000814', '#7ff0ff'], m: 'temple', w: 'stars' }, npc('Oracle Byte', 'นักพยากรณ์ไบต์', 'spirit', 'spirit', 'I have read every future. Yours is funny.', 'ข้าอ่านอนาคตมาทุกแบบ ของเจ้าตลกดี'), { tags: ['lab'] }),
  P('neon_docks', 'neon', 'Neon Docks', 'ท่าเรือนีออน', { b: 'city', s: ['#06101a', '#1a4a5e'], m: 'docks', w: 'rain' }, npc('Smuggler Kai', 'ไคนักลักลอบ', 'merchant', 'bandit', 'Black-market chips, fresh off the boat.', 'ชิปตลาดมืด สดจากเรือ'), { tags: ['city', 'market'] }),
  // ---- Coral coast ----
  P('coral_coast', 'coast', 'Coral Sea Coast', 'ชายฝั่งทะเลปะการัง', { b: 'village', s: ['#0a2a4a', '#6ad0e0'], m: 'docks', t: 'palm', w: 'mist' }, npc('Pearl Diver Lan', 'หลานนักดำน้ำหาไข่มุก', 'elder', 'villager', 'The sea gives, and the sea takes.', 'ทะเลให้ และทะเลก็เอาคืน')),
  P('pirate_isle', 'coast', 'Pirate Isle', 'เกาะโจรสลัด', { b: 'market', s: ['#0a1020', '#2a5a6a'], m: 'docks', t: 'palm', w: 'rain', cy: 1 }, npc('Captain Black Sail', 'กัปตันใบเรือดำ', 'guard', 'bandit', 'Arr. Gold first, questions never.', 'เอาทองมาก่อน ไม่ต้องถาม'), { need: adult }),
  P('sunken_temple', 'coast', 'Sunken Temple', 'วิหารใต้สมุทร', { b: 'cemetery', s: ['#02101a', '#1a5a6a'], m: 'temple', t: 'reeds', w: 'wisps' }, npc('Drowned Priestess', 'นักบวชหญิงผู้จมน้ำ', 'spirit', 'spirit', 'The tide remembers your name.', 'กระแสน้ำจดจำชื่อเจ้า'), { tags: ['cemetery'], need: grown }),
  // ---- Western desert ----
  P('west_desert', 'west', 'Western Desert', 'ทะเลทรายตะวันตก', { b: 'market', s: ['#3a1a0a', '#f0b060'], m: 'dunes', t: 'cactus', w: 'sand', g: '#8a6a3a' }, npc('Caravan Master Bo', 'นายกองคาราวานโป', 'merchant', 'merchant', 'Water costs more than jade out here.', 'น้ำแพงกว่าหยกในที่แบบนี้')),
  P('sand_oasis', 'west', 'Sandstone Oasis', 'โอเอซิสหินทราย', { b: 'village', s: ['#2a1a3a', '#f0c080'], m: 'tents', t: 'palm', w: 'sand', g: '#9a7a4a' }, npc('Oasis Healer Nur', 'หมอนูร์แห่งโอเอซิส', 'healer', 'healer', 'Drink first. Then we talk.', 'ดื่มน้ำก่อน แล้วค่อยคุยกัน')),
  P('buried_tomb', 'west', 'Buried Tomb City', 'นครสุสานใต้ทราย', { b: 'cemetery', s: ['#1a0e06', '#8a5a2a'], m: 'ruins', t: 'none', w: 'sand', g: '#6a4a2a' }, npc('Tomb Keeper', 'ผู้เฝ้าสุสาน', 'demon', 'jiangshi', 'The dead here guard old manuals.', 'คนตายที่นี่เฝ้าคัมภีร์โบราณ', 'necromancy'), { tags: ['cemetery'], need: grown }),
  // ---- Haunted lands ----
  P('old_cemetery', 'haunt', 'Old Cemetery', 'สุสานเก่า', { b: 'cemetery' }, npc('Gravedigger Pan', 'ตาปานคนขุดหลุม', 'elder', 'villager', 'Talismans, two jade each. Trust me.', 'ยันต์อันละสองหยก เชื่อข้าเถอะ'), { tags: ['cemetery'] }),
  P('ghost_village', 'haunt', 'Ghost Village', 'หมู่บ้านผี', { b: 'cemetery', s: ['#060a0a', '#2a3a3a'], m: 'huts', t: 'dead', w: 'wisps' }, npc('A Lonely Ghost', 'ผีเหงา', 'spirit', 'spirit', 'Will you remember me when I’m gone?', 'เจ้าจะจำข้าได้ไหมเมื่อข้าจากไป'), { tags: ['cemetery'] }),
  P('bone_pagoda', 'haunt', 'Bone Pagoda', 'เจดีย์กระดูก', { b: 'cemetery', s: ['#0a060e', '#3a2a4a'], m: 'pagodas', t: 'dead', w: 'wisps' }, npc('Lich Lord Mo', 'เจ้าลิชโม่', 'mage', 'lich_run0', 'Death is a door. I keep the key.', 'ความตายคือประตู ข้าถือกุญแจ', 'necromancy'), { tags: ['cemetery'], need: grown }),
  // ---- Dark lands ----
  P('blood_wastes', 'dark', 'Blood Moon Wastes', 'ทุ่งร้างจันทร์โลหิต', { b: 'demon', m: 'none', t: 'dead' }, npc('Wandering Demon', 'มารพเนจร', 'demon', 'bandit', 'Hungry? So am I.', 'หิวไหม ข้าก็หิว', 'heartDevour'), { tags: ['demon'], need: adult }),
  P('demon_gate', 'dark', 'Demon Gate', 'ประตูมาร', { b: 'demon', m: 'gate', t: 'dead' }, npc('Gatekeeper Yama', 'ผู้เฝ้าประตูยามะ', 'demon', 'boss', 'Leave your heart at the door.', 'ทิ้งหัวใจไว้ที่ประตู', 'heartDevour'), { tags: ['demon'], need: S => S.age >= 20 }),
  P('dark_castle', 'dark', 'Castle of the Dark Lord', 'ปราสาทจอมมาร', { b: 'demon', s: ['#050002', '#6a0c18'], m: 'castle', t: 'dead', w: 'embers' }, npc('The Dark Lord', 'จอมมาร', 'darklord', 'darklord', 'So. Another hero who thinks they are the last.', 'อีกหนึ่งวีรบุรุษที่คิดว่าตนเป็นคนสุดท้ายสินะ'), { tags: ['demon'], need: strong }),
  P('abyss_throne', 'dark', 'Abyss Throne', 'บัลลังก์ห้วงลึก', { b: 'demon', s: ['#000000', '#2a0010'], m: 'ruins', w: 'embers' }, npc('Voice in the Abyss', 'เสียงจากห้วงลึก', 'demon', 'orb', 'Everything you lost is down here.', 'ทุกสิ่งที่เจ้าเสียไปอยู่ข้างล่างนี้'), { tags: ['demon'], need: S => S.path === 'demonic' || S.corruption >= 60 }),
  // ---- Heavenly realm ----
  P('celestial_stairs', 'heaven', 'Celestial Stairs', 'บันไดสวรรค์', { b: 'heaven', m: 'none' }, npc('Stair Guardian', 'ผู้พิทักษ์บันได', 'spirit', 'spirit', 'Ten thousand steps. Do not look down.', 'หนึ่งหมื่นขั้น อย่ามองลง'), { tags: ['heaven'], need: S => S.rank >= 3 || S.form === 'immortal' || S.age >= 150 }),
  P('peach_garden', 'heaven', 'Heavenly Peach Garden', 'สวนท้อสวรรค์', { b: 'heaven', s: ['#fff0f0', '#f0a0b0'], m: 'palace', t: 'cherry', w: 'petals' }, npc('Garden Fairy Tao', 'นางฟ้าเถา', 'spirit', 'spirit', 'One peach. Only one. I am watching.', 'ลูกท้อหนึ่งลูก แค่ลูกเดียว ข้าดูอยู่นะ'), { tags: ['heaven'], need: S => S.rank >= 3 || S.form === 'immortal' || S.age >= 150 }),
  P('floating_isles', 'heaven', 'Floating Isles', 'เกาะลอยฟ้า', { b: 'heaven', s: ['#c8e0ff', '#fff8e8'], m: 'isles' }, npc('Cloud Whale Elder', 'ผู้เฒ่าวาฬเมฆ', 'hermit', 'spirit', 'Up here, time is optional.', 'บนนี้ เวลาเป็นเรื่องที่เลือกได้', 'turtleBreath'), { tags: ['heaven'], need: S => S.rank >= 3 || S.form !== 'human' }),
  P('palace_clouds', 'heaven', 'Palace of Clouds', 'วังเมฆา', { b: 'heaven', m: 'palace' }, npc('Celestial Minister', 'เสนาบดีสวรรค์', 'master', 'master', 'Heaven has paperwork too, you know.', 'สวรรค์ก็มีงานเอกสารนะ รู้ไหม', 'flowingPalm'), { tags: ['heaven'], need: S => S.rank >= 4 || S.form === 'immortal' }),
];

export const PLACE = Object.fromEntries(PLACES.map(p => [p.id, p]));
// Where each path or form calls home
export const HOME = { mortal: 'rice_village', cultivator: 'azure_sword', wizard: 'starfall', scientist: 'hex_lab', demonic: 'demon_gate', lich: 'bone_pagoda', digital: 'data_shrine', immortal: 'palace_clouds' };
// How long a trip takes (years) and what it costs: farther regions cost more
const ORDER = ['plains', 'sects', 'forest', 'peaks', 'neon', 'coast', 'west', 'haunt', 'dark', 'heaven'];
export function travelCost(from, to) {
  const a = ORDER.indexOf(PLACE[from]?.region ?? 'plains'), c = ORDER.indexOf(PLACE[to].region);
  const d = from === to ? 0 : PLACE[from]?.region === PLACE[to].region ? 1 : 1 + Math.abs(a - c);
  return { jade: d * 3, years: 0.15 + d * 0.1 };
}

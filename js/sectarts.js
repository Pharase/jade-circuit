// Sect arts: every sect teaches a ladder of 11 arts, then one secret art kept for its closest disciples.
// Immortal arts are taught by no sect at all; they wait in hidden caves for those who have walked far.
// To add a sect's arts: add a line to SECTS (its two stats, its qi, its school) and 11 names to NAMES.
// The ladder: art n opens once art n-1 is Lv 2, and later rungs ask for more trust from the elder.
import { b } from './i18n.js';

const ST = { body: b('Body', 'กาย'), agi: b('Agility', 'ความว่องไว'), lore: b('Knowledge', 'ความรอบรู้'), mind: b('Analysis', 'การวิเคราะห์'), qi: b('Qi', 'ปราณ'), charm: b('Charm', 'เสน่ห์') };
const rolls = keys => b(keys.map(k => ST[k].en).join(', ') + ' rolls', 'การทอย' + keys.map(k => ST[k].th).join(' '));
//            first stat, second stat, kind of qi, school, years a level (late rungs), corruption
const SECTS = {
  azure_sword: ['body', 'agi', 'internal', 'martial', 0, 0],
  stone_bell: ['body', 'mind', 'internal', 'martial', 2, 0],
  crimson_lotus: ['charm', 'lore', 'nature', 'charm', 0, 0],
  flowing_cloud: ['agi', 'qi', 'nature', 'martial', 1, 0],
  thunder_palm: ['body', 'qi', 'internal', 'martial', 0, 0],
  moonshadow: ['agi', 'mind', 'demonic', 'martial', 0, 2],
  beggars_hall: ['body', 'charm', 'internal', 'martial', 0, 0],
  iron_mountain: ['body', 'lore', 'internal', 'martial', 0, 0],
  heavenly_peak: ['qi', 'mind', 'internal', 'immortal', 4, 0],
  starfall: ['lore', 'mind', 'nature', 'arcane', 1, 0],
  jade_spring: ['lore', 'charm', 'nature', 'charm', 2, 0],
};
const N = (...pairs) => pairs.map(p => b(...p.split('|')));
const NAMES = {
  jade_spring: N('Pulse Reading|การจับชีพจร', 'Herb Lore|ตำราสมุนไพร', 'Warm Palm Breath|ลมหายใจฝ่ามืออุ่น', 'Silver Needle Method|วิธีเข็มเงิน', 'Spring Water Qi|ปราณธาราวสันต์', 'Bone Setting Hands|หัตถ์ต่อกระดูก', 'Fever-Cooling Lotus|บัวดับไข้', 'Poison Drawing Art|วิชาดูดพิษ', 'Hundred Herb Furnace|เตาร้อยสมุนไพร', 'Life Thread Mending|วิชาเย็บด้ายชีวิต', 'Merciful Heart Sutra|สูตรใจกรุณา'),
  azure_sword: N('Azure Wind Sword|กระบี่ลมคราม', 'Falling Sky Thrust|แทงฟ้าถล่ม', 'Thousand Petal Sword|กระบี่พันกลีบ', 'Sword Light Body|กายแสงกระบี่', 'Cloud-Splitting Slash|ฟันแหวกเมฆ', 'Heart-Guard Sword Wall|กำแพงกระบี่พิทักษ์ใจ', 'Seven Star Sword Array|ค่ายกลกระบี่เจ็ดดาว', 'Flying Sword Mind|จิตกระบี่เหิน', 'Azure Dragon Sword Qi|ปราณกระบี่มังกรคราม', 'Sword Intent of the Sky|เจตจำนงกระบี่แห่งนภา', 'One Sword, Ten Thousand Ways|หนึ่งกระบี่หมื่นวิถี'),
  stone_bell: N('Bell-Ringing Breath|ลมหายใจตีระฆัง', 'Golden Bell Shield|ระฆังทองคุ้มกาย', 'Stone Monk Stance|ท่าพระศิลา', 'Arhat Fist|หมัดอรหันต์', 'Sutra of the Calm Mind|สูตรจิตสงบ', 'Diamond Palm|ฝ่ามือวัชระ', 'Eighteen Arhat Staff|ไม้พลองสิบแปดอรหันต์', 'Tendon-Changing Classic|คัมภีร์เปลี่ยนเส้นเอ็น', 'Marrow-Washing Sutra|สูตรล้างไขกระดูก', 'Bodhi Heart|จิตโพธิ', 'Echo of the Great Bell|เสียงก้องระฆังใหญ่'),
  crimson_lotus: N('Lotus Step Dance|ระบำก้าวบัว', 'Rouge Poison Needle|เข็มพิษชาด', 'Petal Whisper|กระซิบกลีบบัว', 'Red Silk Ribbon|แพรแดงพันวิญญาณ', 'Hundred Herb Venom Lore|ตำราพิษร้อยสมุนไพร', 'Heart-Stealing Smile|ยิ้มขโมยใจ', 'Blood Lotus Bloom|บัวโลหิตบาน', 'Moon-in-the-Mirror Glamour|มนตร์จันทร์ในกระจก', 'Thousand Poison Body|กายพันพิษ', 'Crimson Lotus Rebirth|บัวชาดคืนชีพ', 'Sea of Flowers Domain|แดนทะเลบุปผา'),
  flowing_cloud: N('Floating Leaf Step|ก้าวใบไม้ลอย', 'Mist Palm|ฝ่ามือหมอก', 'Cloud-Riding Art|วิชาขี่เมฆ', 'Water Sleeve|แขนเสื้อสายน้ำ', 'Wind-Listening Ear|หูฟังลม', 'Rain Curtain Sword|กระบี่ม่านฝน', 'Shadowless Cloud Steps|ก้าวเมฆไร้เงา', 'Tide Breathing|ลมหายใจกระแสน้ำ', 'Drift of Heaven and Earth|ล่องลอยฟ้าดิน', 'Rainbow Body Light|แสงกายรุ้ง', 'Boundless Cloud Sea|ทะเลเมฆไร้ขอบ'),
  thunder_palm: N('Spark Palm|ฝ่ามือประกายไฟ', 'Rolling Thunder Fist|หมัดอัสนีกลิ้ง', 'Storm Body|กายพายุ', 'Lightning Step|ก้าวสายฟ้า', 'Heaven-Shaking Palm|ฝ่ามือสะท้านฟ้า', 'Thunder Drum Heart|หัวใจกลองอัสนี', 'Nine Bolts Strike|เก้าสายฟ้าฟาด', 'Purple Lightning Qi|ปราณสายฟ้าม่วง', 'Thunder God Armor|เกราะเทพอัสนี', 'Tribulation Palm|ฝ่ามือทัณฑ์สวรรค์', 'Seal of Heaven’s Wrath|ตราโทสะสวรรค์'),
  moonshadow: N('Silent Step|ก้าวไร้เสียง', 'Shadow Blade|ใบมีดเงา', 'Night Eyes|ดวงตารัตติกาล', 'Smoke Body|กายควัน', 'Moon Dagger Arts|วิชามีดสั้นจันทรา', 'Mask of a Thousand Faces|หน้ากากพันโฉม', 'Shadow Twin|ร่างแยกเงา', 'Black Moon Poison|พิษจันทร์ดำ', 'Void Walk|เดินในความว่าง', 'Eclipse Strike|ฟาดจันทรคราส', 'Heart of the New Moon|ใจจันทร์ดับ'),
  beggars_hall: N('Bamboo Staff Sweep|กวาดไม้ไผ่', 'Drunken Fist|หมัดเมา', 'Street Rumor Web|เครือข่ายข่าวลือ', 'Begging Bowl Guard|ชามขอทานกำบัง', 'Rag Dragon Palm|ฝ่ามือมังกรผ้าขี้ริ้ว', 'Hungry Belly Breath|ลมหายใจท้องหิว', 'Thousand Alleys Escape|หนีพันตรอก', 'Iron Rice Bowl Body|กายชามข้าวเหล็ก', 'Mud Dragon Rising|มังกรโคลนผงาด', 'Brotherhood Oath Qi|ปราณคำสาบานพี่น้อง', 'Way of the Beggar King|วิถีราชาขอทาน'),
  iron_mountain: N('Hammer-Forging Breath|ลมหายใจตีเหล็ก', 'Iron Skin|ผิวเหล็ก', 'Anvil Stance|ท่าทั่ง', 'Ore Sense|สัมผัสแร่', 'Mountain-Splitting Axe|ขวานผ่าภูเขา', 'Furnace Heart|หัวใจเตาหลอม', 'Steel Bone Frame|โครงกระดูกเหล็กกล้า', 'Blade-Making Lore|ตำราหลอมดาบ', 'Avalanche Charge|พุ่งชนดั่งหิมะถล่ม', 'Black Iron Body|กายเหล็กดำ', 'Weight of the Mountain King|น้ำหนักราชาภูผา'),
  heavenly_peak: N('Peak Breathing|ลมหายใจยอดเขา', 'Snow Lotus Meditation|สมาธิบัวหิมะ', 'Heaven-Gazing Eye|ตามองสวรรค์', 'Cold Jade Meridians|เส้นลมปราณหยกเย็น', 'Pure Yang Palm|ฝ่ามือหยางบริสุทธิ์', 'Sutra of the Lone Climb|สูตรปีนเดี่ยว', 'Star-Drinking Art|วิชาดื่มดารา', 'Celestial Pulse|ชีพจรสวรรค์', 'Heavenly Ladder|บันไดสวรรค์', 'Body Above the Clouds|กายเหนือเมฆ', 'One Step to Heaven|ก้าวเดียวสู่สวรรค์'),
  starfall: N('Spark Cantrip|คาถาประกายไฟ', 'Rune Reading|การอ่านอักขระ', 'Star Chart Lore|ตำราแผนที่ดาว', 'Mana Shield|โล่มานา', 'Falling Star Bolt|ลูกศรดาวตก', 'Mind Palace|วังแห่งความคิด', 'Circle of Binding|วงกลมผนึก', 'Glimpse of Time|เหลือบมองกาลเวลา', 'Meteor Rain|ฝนอุกกาบาต', 'Astral Body|กายดารา', 'Grand Starfall Formula|สูตรใหญ่ดาราตก'),
};
// The secret art of each sect: shown only to a trusted disciple who has learned all 11 arts
const SECRET = {
  jade_spring: ['Spring That Never Ends|ธาราไม่สิ้นสาย', { lore: 2, charm: 2, qi: 1.5 }, 20],
  azure_sword: ['Heart Sword Without a Blade|กระบี่ใจไร้คม', { body: 2.5, agi: 1.5, qi: 1 }],
  stone_bell: ['Silent Bell of Nirvana|ระฆังเงียบแห่งนิพพาน', { body: 2, mind: 2, qi: 1 }, 15],
  crimson_lotus: ['Lotus That Eats the Moon|บัวกลืนจันทร์', { charm: 3, lore: 1.5, qi: 1 }],
  flowing_cloud: ['Formless Cloud Canon|คัมภีร์เมฆไร้รูป', { agi: 2.5, qi: 2 }, 10],
  thunder_palm: ['Palm of the First Thunder|ฝ่ามืออัสนีแรก', { body: 3, qi: 2 }],
  moonshadow: ['Name Erased from the Night|นามที่ถูกลบจากรัตติกาล', { agi: 2.5, mind: 2, charm: 1 }],
  beggars_hall: ['Bowl That Holds the World|ชามที่จุโลก', { body: 2, charm: 2.5, qi: 1 }],
  iron_mountain: ['Unbroken Mountain Body|กายภูผาไม่แตกสลาย', { body: 3, lore: 1.5 }, 10],
  heavenly_peak: ['Throne Above Heaven Sutra|สูตรบัลลังก์เหนือสวรรค์', { qi: 3, mind: 1.5 }, 30],
  starfall: ['Book of the Last Star|ตำราดาวดวงสุดท้าย', { lore: 3, mind: 2, qi: 1 }, 10],
};
// Immortal arts: long life above all else
const IMMORTAL = {
  springCanon: ['Undying Spring Canon|คัมภีร์วสันต์อมตะ', { qi: 1 }, 60, 'nature'],
  worldFurnace: ['Furnace of Heaven and Earth|เตาหลอมฟ้าดิน', { qi: 2, body: 1 }, 40, 'internal'],
  endlessDawn: ['Sutra of Endless Dawn|สูตรรุ่งอรุณนิรันดร์', { mind: 1.5, qi: 1 }, 50, 'internal'],
  goldenCore: ['Nine-Turn Golden Core|แก่นทองเก้ารอบ', { qi: 2.5 }, 30, 'internal'],
  voidScripture: ['Scripture of the Immortal Void|คัมภีร์เซียนแห่งความว่าง', { body: 1, agi: 1, lore: 1, mind: 1, qi: 1, charm: 1 }, 80, 'nature'],
};

export const LADDER = {}, SECT_SECRET = {}, SECT_SKILLS = {};
for (const [sect, [s1, s2, qiType, school, yrs, corrupt]] of Object.entries(SECTS)) {
  LADDER[sect] = NAMES[sect].map((name, i) => {
    const id = sect + '_' + (i + 1);
    const per = { [s1]: +(0.5 + 0.15 * i).toFixed(2), [s2]: +(0.3 + 0.1 * i).toFixed(2) };
    if (i % 3 === 2 && s1 !== 'qi' && s2 !== 'qi') per.qi = 0.5;
    const years = yrs && i >= 4 ? Math.round(yrs * (1 + i / 5)) : 0;
    const heal = sect === 'jade_spring' ? 1 + Math.floor(i / 3) : 0;
    SECT_SKILLS[id] = { school, sect, rung: i + 1, name, max: 5, per, qiType, ...(years && { years }), ...(corrupt && { corrupt }), ...(heal && { heal }),
      desc: b(rolls(Object.keys(per)).en + (years ? ', +' + years + ' years a level' : '') + (heal ? ', heals ' + heal + ' a level each year' : ''), rolls(Object.keys(per)).th + (years ? ' อายุ +' + years + ' ปีต่อระดับ' : '') + (heal ? ' ฟื้นสุขภาพ ' + heal + ' ต่อระดับทุกปี' : '')) };
    return id;
  });
  const [nm, per, years] = SECRET[sect], id = sect + '_secret';
  SECT_SKILLS[id] = { school, sect, secret: true, name: b(...nm.split('|')), max: 5, per, qiType, ...(years && { years }), ...(sect === 'jade_spring' && { heal: 10 }),
    desc: b('Secret art. ' + rolls(Object.keys(per)).en + (years ? ', +' + years + ' years a level' : ''), 'วิชาลับ ' + rolls(Object.keys(per)).th + (years ? ' อายุ +' + years + ' ปีต่อระดับ' : '')) };
  SECT_SECRET[sect] = id;
}
export const IMMORTAL_ARTS = Object.keys(IMMORTAL);
for (const [id, [nm, per, years, qiType]] of Object.entries(IMMORTAL))
  SECT_SKILLS[id] = { school: 'immortal', immortal: true, name: b(...nm.split('|')), max: 3, per, years, qiType,
    desc: b('Immortal art. +' + years + ' years a level, ' + rolls(Object.keys(per)).en, 'วิชาอมตะ อายุ +' + years + ' ปีต่อระดับ ' + rolls(Object.keys(per)).th) };

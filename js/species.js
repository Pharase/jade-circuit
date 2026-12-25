// Species chosen on the title page. Each changes lifespan, starting stats and look.
//   years: added to the human limit of 120
//   stats: added to starting stats
//   mark: a small detail drawn on the hero (ears, horns, glow, visor)
//   ageless: never dies of old age (only of wounds, sickness, hunters or choosing to rest)
// To add a species: add an entry here (and a mark in actors.js if it needs a new one).
import { b } from './i18n.js';

export const SPECIES = {
  human: { name: b('Human', 'มนุษย์'), desc: b('Balanced. A healthy body reaches 120.', 'สมดุล ร่างกายแข็งแรงอยู่ได้ถึง 120 ปี'), years: 0, stats: {}, mark: null },
  foxkin: { name: b('Fox-kin', 'เผ่าจิ้งจอก'), desc: b('Charming and clever. +180 years, frail body.', 'มีเสน่ห์และเฉลียวฉลาด อายุ +180 ปี ร่างกายบอบบาง'), years: 180, stats: { charm: 8, qi: 3, body: -4 }, mark: 'ears', marks: ['foxtail'] },
  dragon: { start: false, name: b('Dragon-blooded', 'สายเลือดมังกร'), desc: b('Mighty body. +380 years, hot temper.', 'ร่างกายทรงพลัง อายุ +380 ปี อารมณ์ร้อน'), years: 380, stats: { body: 8, charm: -4 }, mark: 'horns', marks: ['dragontail'], corrupt: 1 },
  spirit: { name: b('Spirit-born', 'เกิดจากวิญญาณ'), desc: b('Born of mountain mist. Strong qi, +80 years.', 'เกิดจากหมอกภูเขา ลมปราณแรงกล้า อายุ +80 ปี'), years: 80, stats: { qi: 10, body: -5 }, mark: 'glow' },
  demonkin: { name: b('Demon-blooded', 'สายเลือดมาร'), desc: b('Fierce and strong. +60 years, a dark heart.', 'ดุดันและแข็งแกร่ง อายุ +60 ปี หัวใจมืดมน'), years: 60, stats: { body: 6, qi: 4, charm: -6 }, mark: 'demonhorns', corrupt: 2 },
  // Monster forms: only reached through events, never picked at birth (start: false)
  vampire: { name: b('Vampire', 'แวมไพร์'), desc: b('Ageless and pale. +480 years, thirsts for blood.', 'ไม่แก่และซีดเซียว อายุ +480 ปี กระหายเลือด'), years: 480, stats: { charm: 6, body: 4, qi: 2 }, mark: 'fangs', marks: ['cape'], corrupt: 2, start: false, ageless: true },
  werewolf: { name: b('Werewolf', 'มนุษย์หมาป่า'), desc: b('A beast under the full moon. +90 years, huge strength.', 'กลายเป็นสัตว์ร้ายในคืนจันทร์เต็มดวง อายุ +90 ปี พละกำลังมหาศาล'), years: 90, stats: { body: 10, mind: -3, charm: -2 }, mark: 'wolfears', marks: ['wolftail'], corrupt: 1, start: false },
  yaoguai: { name: b('Beast demon', 'อสูรปีศาจ'), desc: b('A thousand-year beast in human skin. +250 years.', 'สัตว์อสูรพันปีในร่างมนุษย์ อายุ +250 ปี'), years: 250, stats: { body: 7, qi: 6, charm: -5 }, mark: 'tusks', marks: ['wolftail'], corrupt: 1.5, start: false },
  elf: { name: b('Elf', 'เอลฟ์'), desc: b('Born under ancient trees. Gifted at magic and immortal arts, +260 years, light body.', 'เกิดใต้ต้นไม้โบราณ มีพรสวรรค์ด้านเวทและวิชาเซียน อายุ +260 ปี ร่างกายเบาบาง'), years: 260, stats: { mind: 5, qi: 5, charm: 4, body: -5 }, mark: 'elfears' },
  jiangshi: { name: b('Jiangshi', 'ผีดิบ'), desc: b('A risen corpse that feeds on qi. +300 years, stiff and strong.', 'ศพคืนชีพที่กินปราณเป็นอาหาร อายุ +300 ปี แข็งทื่อแต่แข็งแรง'), years: 300, stats: { body: 6, qi: 3, mind: -2, charm: -6 }, mark: 'talisman', marks: ['arms'], corrupt: 1, start: false, ageless: true },
  synth: { name: b('Synth-born', 'กำเนิดสังเคราะห์'), desc: b('Grown in a lab. Sharp mind, +40 years, weak qi.', 'ถูกเพาะในห้องแล็บ สมองเฉียบคม อายุ +40 ปี ลมปราณอ่อน'), years: 40, stats: { mind: 8, qi: -4 }, mark: 'visor' },
  angel: { name: b('Angel', 'เทวดา'), desc: b('Fallen from the heavens with a faint halo. +300 years, strong qi and charm, frail in a fight.', 'ร่วงหล่นจากสวรรค์พร้อมรัศมีจาง ๆ อายุ +300 ปี ปราณและเสน่ห์สูง แต่อ่อนแอเมื่อต่อสู้'), years: 300, stats: { qi: 4, charm: 3, body: -2 }, mark: 'halo' },
  ghost: { name: b('Ghost', 'ผี'), desc: b('A wandering soul that never ages. Weak body, strong qi; holy places and exorcists are dangerous.', 'วิญญาณเร่ร่อนที่ไม่มีวันแก่ ร่างอ่อนแอ ปราณแรงกล้า สถานที่ศักดิ์สิทธิ์และหมอผีเป็นอันตราย'), years: 0, ageless: true, stats: { body: -4, qi: 5, agi: 2 }, mark: 'wisp', start: false },
  machine: { name: b('Machine', 'เครื่องจักร'), desc: b('A thinking machine in a human shape. +200 years, strong body and sharp analysis, almost no qi or charm.', 'เครื่องจักรที่คิดได้ในร่างมนุษย์ อายุ +200 ปี ร่างแกร่ง วิเคราะห์เฉียบคม แทบไม่มีปราณและเสน่ห์'), years: 200, stats: { body: 4, mind: 4, qi: -4, charm: -3 }, mark: 'visor' },
};

// ---- birth: seven groups to pick from; some decide your blood by chance ----
const W = list => list.flatMap(([k, n]) => Array(n).fill(k));
export const BIRTH = {
  human: { name: b('Human', 'มนุษย์'), desc: b('Your parents are ordinary people, or (one time in four) you were grown in a lab.', 'พ่อแม่เป็นคนธรรมดา หรือ (หนึ่งในสี่) คุณถูกเพาะในห้องแล็บ'), roll: W([['human', 3], ['synth', 1]]) },
  spirit: { name: b('Spirit', 'วิญญาณ'), desc: SPECIES_DESC('spirit'), roll: ['spirit'] },
  elf: { name: b('Elf', 'เอลฟ์'), desc: SPECIES_DESC('elf'), roll: ['elf'] },
  demon: { name: b('Demon', 'ปีศาจ'), desc: SPECIES_DESC('demonkin'), roll: ['demonkin'] },
  angel: { name: b('Angel', 'เทวดา'), desc: SPECIES_DESC('angel'), roll: ['angel'] },
  monster: { name: b('Monster', 'อสูร'), desc: b('Chance decides: vampire, werewolf, fox-kin, jiangshi or ghost.', 'โชคชะตาเป็นผู้เลือก: แวมไพร์ มนุษย์หมาป่า เผ่าจิ้งจอก ผีดิบ หรือผี'), roll: ['vampire', 'werewolf', 'foxkin', 'jiangshi', 'ghost'] },
  machine: { name: b('Machine', 'เครื่องจักร'), desc: SPECIES_DESC('machine'), roll: ['machine'] },
};
function SPECIES_DESC(k) { return SPECIES[k].desc; }
export const rollBirth = g => { const r = (BIRTH[g] || BIRTH.human).roll; return r[Math.floor(Math.random() * r.length)]; };

// ---- mixing species ----
// You keep your birth species and gain others on top (S.traits). Some mixes are impossible:
// a steel body has no blood for a vampire or werewolf, the two bloods reject each other,
// the dead and the digital cannot change, and metal keeps the mountain mist out.
export const BLOOD = ['vampire', 'werewolf'];
const NO_BLOOD = ['machine', 'ghost'];
export const UNDEAD = ['vampire', 'jiangshi'];
export const kinds = S => [S.species, ...(S.traits || [])];
export const hasKind = (S, id) => kinds(S).includes(id);
export const steel = S => (S.cyber || 0) >= 5 || S.form === 'digital';
export function blocked(S, id) {
  if (id === 'human') return S.species === 'human' && !(S.traits || []).length ? b('You are already human.', 'คุณเป็นมนุษย์อยู่แล้ว') : null;
  if (hasKind(S, id)) return b('That blood already runs in you.', 'สายเลือดนี้อยู่ในตัวคุณแล้ว');
  if (S.form === 'digital') return b('A mind in the net has no body to change.', 'จิตในเครือข่ายไม่มีร่างให้เปลี่ยน');
  if (BLOOD.includes(id) && NO_BLOOD.some(k => hasKind(S, k))) return b('There is no blood in you to turn.', 'ในตัวคุณไม่มีเลือดให้เปลี่ยน');
  if (BLOOD.includes(id) && steel(S)) return b('Your steel body has no blood to turn.', 'ร่างเหล็กของคุณไม่มีเลือดให้เปลี่ยน');
  if (BLOOD.includes(id) && S.form === 'lich') return b('Dead flesh cannot be bitten into new life.', 'ร่างที่ตายแล้วไม่อาจถูกกัดให้มีชีวิตใหม่');
  if (id === 'jiangshi' && (steel(S) || S.form === 'lich' || hasKind(S, 'vampire'))) return b('There is no flesh here for corpse qi to raise.', 'ไม่มีเนื้อหนังให้ปราณศพปลุกขึ้นมา');
  if (id === 'vampire' && hasKind(S, 'jiangshi')) return b('A corpse already walks in your skin.', 'ร่างของคุณเป็นศพเดินได้อยู่แล้ว');
  if ((id === 'vampire' && hasKind(S, 'werewolf')) || (id === 'werewolf' && hasKind(S, 'vampire'))) return b('Vampire and wolf blood reject each other.', 'เลือดแวมไพร์และหมาป่าไม่อาจอยู่ร่วมกัน');
  if (id === 'spirit' && (S.cyber || 0) >= 3) return b('Too much metal in you for the mist to take hold.', 'โลหะในร่างมากเกินกว่าที่หมอกจะซึมเข้า');
  if (id === 'spirit' && hasKind(S, 'synth')) return b('A lab-grown body cannot hold a mountain spirit.', 'ร่างเพาะเลี้ยงไม่อาจรับวิญญาณภูเขา');
  if (id === 'elf' && (S.cyber || 0) >= 3) return b('The old trees will not sing to so much metal.', 'ต้นไม้โบราณจะไม่ร้องเพลงให้โลหะมากขนาดนี้');
  if (id === 'synth' && hasKind(S, 'spirit')) return b('Spirit flesh will not take a grown body.', 'ร่างวิญญาณไม่รับร่างเพาะเลี้ยง');
  return null;
}
// The strongest blood counts in full, every other one adds half its years
export const speciesYears = S => Math.round(kinds(S).map(k => SPECIES[k]?.years || 0).sort((a, c) => c - a).reduce((s, y, i) => s + (i ? y / 2 : y), 0));
export const speciesCorrupt = S => kinds(S).reduce((s, k) => s + (SPECIES[k]?.corrupt || 0), 0);
export function speciesName(S) {
  const ks = kinds(S).filter((k, i) => i === 0 || k !== 'human'), parts = ks.map(k => SPECIES[k].name);
  if (S.cyber) parts.push(b('Cyborg ' + S.cyber + '/5', 'ไซบอร์ก ' + S.cyber + '/5'));
  return parts.reduce((a, p, i) => (i ? { en: a.en + ' · ' + p.en, th: a.th + ' · ' + (p.th || p.en) } : { en: p.en, th: p.th || p.en }), { en: '', th: '' });
}

// ---- strengths and weaknesses ----
// Every blood has two of each, and each one really works in play:
//   roll: added to rolls of that stat   heal: health each year (minus = loses health)
//   where: the lands where heal applies (none = everywhere)   sick: years lost to sickness ×
//   lure: monsters find you ×           price: what you pay in shops ×    pay: what you earn ×
const LAND = { plains: b('the Central Plains', 'ที่ราบภาคกลาง'), sects: b('the Sect Mountains', 'ภูเขาแห่งสำนัก'), forest: b('the deep forests', 'ป่าลึก'), neon: b('the Neon City', 'มหานครนีออน'),
  heaven: b('heaven', 'สวรรค์'), dark: b('the dark lands', 'ดินแดนมืด'), haunt: b('the haunted lands', 'ดินแดนผีสิง'), west: b('the western desert', 'ทะเลทรายตะวันตก'), peaks: b('the high peaks', 'ยอดเขาสูง'), coast: b('the coast', 'ชายฝั่ง') };
const P = (en, th, fx) => ({ name: b(en, th), ...fx });
export const PERKS = {
  human: { adv: [P('Quick to learn any trade', 'เรียนรู้งานได้ไว', { pay: 1.15 }), P('Welcome in every town', 'เป็นที่ต้อนรับทุกเมือง', { price: 0.9 })],
    dis: [P('No gift for qi', 'ไม่มีพรสวรรค์ด้านปราณ', { roll: { qi: -1 } }), P('A short mortal life', 'ชีวิตมนุษย์ที่สั้น', { sick: 1.15 })] },
  foxkin: { adv: [P('Bewitching', 'มีเสน่ห์ชวนหลงใหล', { roll: { charm: 2 } }), P('Fox cunning', 'ไหวพริบจิ้งจอก', { roll: { mind: 1 } })],
    dis: [P('Frail', 'ร่างบอบบาง', { roll: { body: -2 } }), P('Hunted by exorcists', 'ถูกนักปราบผีตามล่า', { lure: 1.3 })] },
  dragon: { adv: [P('Dragon might', 'พลังมังกร', { roll: { body: 3 } }), P('Beasts fear you', 'สัตว์ร้ายเกรงกลัว', { lure: 0.7 })],
    dis: [P('Hot temper', 'อารมณ์ร้อน', { roll: { charm: -2 } }), P('Eats like ten men', 'กินจุเท่าคนสิบคน', { price: 1.2 })] },
  spirit: { adv: [P('One with the mist', 'หนึ่งเดียวกับหมอก', { roll: { qi: 2 } }), P('Heals among the mountains', 'ฟื้นตัวเมื่ออยู่บนภูเขา', { heal: 3, where: ['sects', 'peaks', 'forest'] })],
    dis: [P('Fades in the city', 'จางหายในเมืองใหญ่', { heal: -3, where: ['neon'] }), P('A fragile body', 'ร่างเปราะบาง', { sick: 1.3 })] },
  demonkin: { adv: [P('Demon strength', 'พละกำลังมาร', { roll: { body: 2 } }), P('Monsters keep away', 'อสูรไม่กล้าเข้าใกล้', { lure: 0.8 })],
    dis: [P('People fear you', 'ผู้คนหวาดกลัว', { price: 1.2, roll: { charm: -1 } }), P('Burns on holy ground', 'แสบร้อนในดินแดนศักดิ์สิทธิ์', { heal: -3, where: ['heaven'] })] },
  vampire: { adv: [P('A deathly allure', 'เสน่ห์แห่งความตาย', { roll: { charm: 2 } }), P('Blood mends you', 'โลหิตเยียวยาร่าง', { heal: 3 })],
    dis: [P('Sunlight burns', 'แสงอาทิตย์แผดเผา', { heal: -4, where: ['heaven', 'west', 'plains'] }), P('Distrusted for the pale skin', 'ผิวซีดจนไม่มีใครไว้ใจ', { price: 1.15 })] },
  werewolf: { adv: [P('The wolf’s strength', 'พละกำลังหมาป่า', { roll: { body: 3 } }), P('Wounds close fast', 'แผลหายเร็ว', { heal: 2 })],
    dis: [P('A beast’s mind', 'จิตใจของสัตว์ร้าย', { roll: { mind: -2 } }), P('Hunters follow the scent', 'นักล่าตามกลิ่น', { lure: 1.3 })] },
  yaoguai: { adv: [P('Thousand-year body', 'ร่างพันปี', { roll: { body: 2, qi: 1 } }), P('Lesser beasts bow', 'สัตว์ที่อ่อนกว่ายอมก้มหัว', { lure: 0.8 })],
    dis: [P('Feared by all', 'ทุกคนหวาดกลัว', { price: 1.25 }), P('A beast’s manners', 'กิริยาแบบสัตว์ป่า', { roll: { charm: -2 } })] },
  elf: { adv: [P('Ancient learning', 'ปัญญาโบราณ', { roll: { lore: 2 } }), P('The forest heals you', 'ป่าเยียวยาเจ้า', { heal: 3, where: ['forest'] })],
    dis: [P('A light body', 'ร่างเบา', { roll: { body: -2 } }), P('Sickens among machines', 'ป่วยไข้ท่ามกลางเครื่องจักร', { heal: -3, where: ['neon'] })] },
  jiangshi: { adv: [P('A body that cannot rot', 'ร่างที่ไม่เน่าเปื่อย', { sick: 0.3 }), P('Iron grip', 'มือเหล็ก', { roll: { body: 2 } })],
    dis: [P('Stiff joints', 'ข้อต่อแข็งทื่อ', { roll: { agi: -3 } }), P('The smell of the grave', 'กลิ่นหลุมศพ', { roll: { charm: -2 } })] },
  synth: { adv: [P('Built to think', 'ถูกสร้างมาเพื่อคิด', { roll: { mind: 2 } }), P('Valued by the guilds', 'เป็นที่ต้องการของสมาคม', { pay: 1.15 })],
    dis: [P('Weak qi', 'ลมปราณอ่อน', { roll: { qi: -2 } }), P('A lab-grown body', 'ร่างเพาะเลี้ยง', { sick: 1.3 })] },
  angel: { adv: [P('Heavenly grace', 'สง่างามแห่งสวรรค์', { roll: { charm: 2, qi: 1 } }), P('Blessed health', 'สุขภาพที่ได้รับพร', { sick: 0.6 })],
    dis: [P('Frail in a fight', 'อ่อนแอเมื่อต่อสู้', { roll: { body: -2 } }), P('Burns in the dark', 'แสบไหม้ในความมืด', { heal: -4, where: ['dark', 'haunt'] })] },
  ghost: { adv: [P('Pure soul-qi', 'ปราณวิญญาณบริสุทธิ์', { roll: { qi: 3 } }), P('No body to sicken', 'ไม่มีร่างให้เจ็บป่วย', { sick: 0.2 })],
    dis: [P('Barely there', 'แทบไม่มีตัวตน', { roll: { body: -3 } }), P('Holy places hurt', 'สถานที่ศักดิ์สิทธิ์ทำร้ายเจ้า', { heal: -3, where: ['sects', 'heaven'] })] },
  machine: { adv: [P('Perfect logic', 'ตรรกะสมบูรณ์', { roll: { mind: 2, body: 1 } }), P('Cannot catch a sickness', 'ไม่ติดโรค', { sick: 0.1 })],
    dis: [P('Almost no qi', 'แทบไม่มีปราณ', { roll: { qi: -3 } }), P('Needs repairs', 'ต้องซ่อมบำรุง', { price: 1.15, heal: -1 })] },
};
const ST = { body: b('Body', 'กาย'), agi: b('Agility', 'ความว่องไว'), lore: b('Knowledge', 'ความรอบรู้'), mind: b('Analysis', 'การวิเคราะห์'), qi: b('Qi', 'ปราณ'), charm: b('Charm', 'เสน่ห์') };
// What a perk does, in words
export function perkText(p) {
  const en = [], th = [], pct = f => Math.round(Math.abs(f - 1) * 100) + '%';
  for (const [k, v] of Object.entries(p.roll || {})) { en.push(ST[k].en + ' rolls ' + (v > 0 ? '+' : '') + v); th.push('การทอย' + ST[k].th + ' ' + (v > 0 ? '+' : '') + v); }
  if (p.heal) { const w = p.where ? p.where.map(r => LAND[r]) : null;
    en.push((p.heal > 0 ? '+' : '') + p.heal + ' health a year' + (w ? ' in ' + w.map(x => x.en).join(', ') : ''));
    th.push('สุขภาพ ' + (p.heal > 0 ? '+' : '') + p.heal + ' ต่อปี' + (w ? 'เมื่ออยู่ใน' + w.map(x => x.th).join(' ') : '')); }
  if (p.sick) { en.push('sickness takes ' + pct(p.sick) + (p.sick < 1 ? ' fewer' : ' more') + ' years'); th.push('โรคภัยพรากอายุ' + (p.sick < 1 ? 'น้อยลง ' : 'มากขึ้น ') + pct(p.sick)); }
  if (p.lure) { en.push('monsters find you ' + (p.lure < 1 ? 'less' : 'more') + ' often'); th.push('อสูรพบเจ้า' + (p.lure < 1 ? 'น้อยลง' : 'บ่อยขึ้น')); }
  if (p.price) { en.push('shop prices ' + (p.price < 1 ? '−' : '+') + pct(p.price)); th.push('ราคาในร้าน ' + (p.price < 1 ? '−' : '+') + pct(p.price)); }
  if (p.pay) { en.push('pay ' + (p.pay > 1 ? '+' : '−') + pct(p.pay)); th.push('รายได้ ' + (p.pay > 1 ? '+' : '−') + pct(p.pay)); }
  return b(p.name.en + ': ' + en.join(', '), p.name.th + ': ' + th.join(' '));
}
const perksOf = S => kinds(S).flatMap(k => [...(PERKS[k]?.adv || []), ...(PERKS[k]?.dis || [])]);
export const perkRoll = (S, stat) => perksOf(S).reduce((s, p) => s + (p.roll?.[stat] || 0), 0);
const mult = (S, key) => perksOf(S).reduce((s, p) => s * (p[key] || 1), 1);
export const perkSick = S => mult(S, 'sick'), perkLure = S => mult(S, 'lure'), perkPrice = S => mult(S, 'price'), perkPay = S => mult(S, 'pay');
// health each year from the perks that work where you are
export const perkHeal = (S, region) => perksOf(S).reduce((s, p) => s + (p.heal && (!p.where || p.where.includes(region)) ? p.heal : 0), 0);

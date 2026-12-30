// Every person has a character of their own: a temperament that colours how they greet you and
// say goodbye, something they love, something they cannot stand, a little habit, and one story of
// their own that unfolds over three visits. Their character is fixed for them (it comes from who
// and where they are), so Granny Mei is always Granny Mei. Once a story is told or finished, it is
// done for good: they never tell it again.
//   charOf(p): the person's character        charLine(p): what they say about themselves
//   greetBack(p, first): how they greet you when you return
//   arcReady(p): their own story has a next part for this visit     arcOpen / arcChoices: tell it
import { G, remember } from './state.js';
import { jade, add, spirit, loot } from './status.js';
import { shiftVirtue } from './karma.js';
import { PLACES } from './world.js';
import { b, cat } from './i18n.js';

const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
const of = (list, id, salt) => list[hash(salt + ':' + id) % list.length];

const TEMPERS = [
  { id: 'gruff', name: b('Gruff', 'ห้าวห้วน'), back: [b('You again. Sit, then.', 'เจ้าอีกแล้ว นั่งสิ'), b('Hmph. You are still alive.', 'หึ เจ้ายังไม่ตายอีกหรือ'), b('Make it quick, {first}.', 'ว่ามาเร็ว ๆ {first}')] },
  { id: 'cheerful', name: b('Cheerful', 'ร่าเริง'), back: [b('{first}! What a lucky day!', '{first}! วันนี้ช่างโชคดีจริง!'), b('Ha! I was just thinking of you!', 'ฮ่า! ข้าเพิ่งคิดถึงเจ้าอยู่พอดี!'), b('Come, come, tell me everything!', 'มา มา เล่าให้ข้าฟังทุกเรื่องเลย!')] },
  { id: 'scholarly', name: b('Bookish', 'รักการเรียนรู้'), back: [b('Ah, {first}. I have a new question for you.', 'อา {first} ข้ามีคำถามใหม่ให้เจ้า'), b('You arrive just as I finish a chapter.', 'เจ้ามาตอนข้าอ่านจบบทพอดี'), b('Welcome back. Have you learned anything?', 'ยินดีต้อนรับกลับมา ได้เรียนรู้อะไรบ้างไหม')] },
  { id: 'sly', name: b('Sly', 'เจ้าเล่ห์'), back: [b('Well, well. What do you want this time?', 'ไหนดูซิ คราวนี้ต้องการอะไรล่ะ'), b('{first}… I heard you might come.', '{first}… ข้าได้ข่าวว่าเจ้าอาจจะมา'), b('Every visit costs something, friend.', 'ทุกการมาเยือนมีราคาเสมอ สหาย')] },
  { id: 'gentle', name: b('Gentle', 'อ่อนโยน'), back: [b('Oh, {first}. Have you been eating well?', 'โอ้ {first} กินอิ่มนอนหลับดีไหม'), b('You look tired. Rest here a while.', 'เจ้าดูเหนื่อยนะ พักที่นี่สักครู่สิ'), b('I am glad you are safe.', 'ข้าดีใจที่เจ้าปลอดภัย')] },
  { id: 'proud', name: b('Proud', 'ทะนงตน'), back: [b('You may approach.', 'เจ้าเข้ามาใกล้ได้'), b('So {first} returns to learn from me.', '{first} กลับมาเพื่อเรียนรู้จากข้าสินะ'), b('Few are allowed back. Remember that.', 'น้อยคนนักจะได้กลับมา จำไว้')] },
  { id: 'gloomy', name: b('Gloomy', 'หม่นหมอง'), back: [b('Oh. It is you. Nothing good ever happens here.', 'โอ้ เจ้านั่นเอง ที่นี่ไม่มีเรื่องดีเกิดขึ้นหรอก'), b('Still wandering? So was I, once.', 'ยังร่อนเร่อยู่หรือ ข้าก็เคยเป็นแบบนั้น'), b('Rain again. Come in, {first}.', 'ฝนตกอีกแล้ว เข้ามาสิ {first}')] },
  { id: 'mysterious', name: b('Mysterious', 'ลึกลับ'), back: [b('I knew you would come today.', 'ข้ารู้ว่าเจ้าจะมาวันนี้'), b('The stars spoke your name last night.', 'เมื่อคืนดวงดาวเอ่ยชื่อเจ้า'), b('Sit. The tea already knows your taste.', 'นั่งเถิด ชารู้รสที่เจ้าชอบแล้ว')] },
];
const LIKES = ['plum wine|เหล้าบ๊วย', 'old songs|เพลงเก่า', 'rainy mornings|เช้าวันฝนตก', 'a good fight|การต่อสู้ดี ๆ', 'sweet buns|ซาลาเปาไส้หวาน', 'quiet nights|ค่ำคืนเงียบสงบ', 'honest people|คนซื่อตรง', 'cats|แมว', 'chess|หมากล้อม', 'the smell of ink|กลิ่นหมึก', 'fireworks|ดอกไม้ไฟ', 'spicy noodles|บะหมี่เผ็ด', 'gossip|การนินทา', 'sunrise over the hills|พระอาทิตย์ขึ้นเหนือเนินเขา', 'shiny things|ของแวววาว', 'stories of heroes|เรื่องเล่าของวีรบุรุษ'].map(x => b(...x.split('|')));
const HATES = ['liars|คนโกหก', 'bad tea|ชารสแย่', 'tax collectors|คนเก็บภาษี', 'loud drunks|คนเมาเสียงดัง', 'cold weather|อากาศหนาว', 'demons|มาร', 'cowards|คนขี้ขลาด', 'being rushed|การถูกเร่ง', 'snakes|งู', 'machines that talk|เครื่องจักรที่พูดได้', 'boasting|การโอ้อวด', 'waste|ความสิ้นเปลือง'].map(x => b(...x.split('|')));
const HABITS = ['hum while I work|ฮัมเพลงขณะทำงาน', 'count everything twice|นับทุกอย่างสองรอบ', 'feed the birds every morning|ให้อาหารนกทุกเช้า', 'never sit with my back to a door|ไม่เคยนั่งหันหลังให้ประตู', 'collect odd stones|สะสมหินแปลก ๆ', 'talk to my tools|คุยกับเครื่องมือของตัวเอง', 'write poems no one reads|แต่งกลอนที่ไม่มีใครอ่าน', 'laugh at my own jokes|หัวเราะมุกของตัวเอง', 'keep a journal of every visitor|จดบันทึกผู้มาเยือนทุกคน', 'sleep only three hours a night|นอนคืนละสามชั่วโมง'].map(x => b(...x.split('|')));
const THINGS = ['a jade pendant|จี้หยก', 'their father’s sword|ดาบของพ่อ', 'a love letter|จดหมายรัก', 'their mother’s hairpin|ปิ่นของแม่', 'a sect token|ป้ายสำนัก', 'a little music box|กล่องดนตรีเล็ก ๆ', 'a bronze seal|ตราประทับสำริด', 'a book of recipes|ตำราอาหาร'].map(x => b(...x.split('|')));
const KIN = ['younger brother|น้องชาย', 'daughter|ลูกสาว', 'old teacher|อาจารย์เก่า', 'twin sister|พี่สาวฝาแฝด', 'best friend|เพื่อนรัก', 'son|ลูกชาย', 'apprentice|ลูกศิษย์', 'cousin|ลูกพี่ลูกน้อง'].map(x => b(...x.split('|')));

// Their own story: three parts over three visits. Each kind of story is given to one person a life. {thing} {kin} {place} are theirs alone.
//   open: they confide;  help/no: your two answers
//   mid: on a later visit, a roll to set it right (stat, dc), or a gentler answer
//   end: how it ends; fail: if the roll goes badly the story ends there, for good
const ARCS = [
  { open: b('Years ago I lost {thing} near {place}. I still dream of it.', 'หลายปีก่อนข้าทำ{thing}หายแถว{place} ข้ายังฝันถึงมันอยู่'), help: b('Promise to look for it', 'สัญญาว่าจะช่วยตามหา'), no: b('Say the past is the past', 'บอกว่าอดีตก็คืออดีต'),
    mid: b('Did you look for {thing}? Any sign at all?', 'เจ้าได้ตามหา{thing}ไหม เจอร่องรอยบ้างหรือเปล่า'), act: b('Search where it was lost', 'ค้นหาที่ที่มันหายไป'), stat: 'lore', soft: b('Ask the old folk who might know', 'ถามคนเฒ่าคนแก่ที่อาจรู้'),
    end: b('You found it! I thought it was gone forever. Take this, please.', 'เจ้าหาเจอ! ข้านึกว่ามันหายไปตลอดกาล รับนี่ไว้เถิด'), fail: b('So it is truly gone. Thank you for trying.', 'ถ้าอย่างนั้นมันก็หายไปจริง ๆ ขอบใจที่พยายาม') },
  { open: b('My {kin} left for {place} after we quarrelled. Ten years, and not one letter.', '{kin}ของข้าไปอยู่{place}หลังจากเราทะเลาะกัน สิบปีแล้ว ไม่มีจดหมายสักฉบับ'), help: b('Offer to carry a letter', 'อาสาถือจดหมายไปให้'), no: b('Tell them to write it themselves', 'บอกให้เขาไปเขียนเอง'),
    mid: b('Did you find my {kin}? What did they say?', 'เจ้าพบ{kin}ของข้าไหม เขาว่าอย่างไรบ้าง'), act: b('Tell them gently what you heard', 'เล่าสิ่งที่ได้ยินมาอย่างนุ่มนวล'), stat: 'charm', soft: b('Read the letter you were given back', 'อ่านจดหมายตอบที่ได้รับมา'),
    end: b('They want to come home… After all these years. You have given me my family back.', 'เขาอยากกลับบ้าน… หลังจากหลายปี เจ้าคืนครอบครัวให้ข้า'), fail: b('Still angry, then. Some doors stay shut.', 'ยังโกรธอยู่สินะ บางประตูก็ปิดตลอดกาล') },
  { open: b('A man at {place} cheated my family of our land. I was too weak to stop him.', 'ชายคนหนึ่งที่{place}โกงที่ดินของครอบครัวข้า ข้าอ่อนแอเกินกว่าจะหยุดเขา'), help: b('Swear to set it right', 'สาบานว่าจะทวงคืนให้'), no: b('Say it is not your fight', 'บอกว่าไม่ใช่เรื่องของคุณ'),
    mid: b('Did you face him? He has guards now.', 'เจ้าได้เผชิญหน้ากับเขาไหม ตอนนี้เขามีองครักษ์แล้ว'), act: b('Face him and his guards', 'เผชิญหน้ากับเขาและองครักษ์'), stat: 'body', soft: b('Shame him before the magistrate', 'ฟ้องให้เขาอับอายต่อหน้าขุนนาง'),
    end: b('The deed is ours again. My ancestors can rest.', 'โฉนดกลับมาเป็นของเราแล้ว บรรพบุรุษข้าคงได้พักผ่อน'), fail: b('He is too strong. Leave it. I am grateful you tried.', 'เขาแข็งแกร่งเกินไป ปล่อยเถอะ ข้าซาบซึ้งที่เจ้าพยายาม') },
  { open: b('I owe a debt I cannot pay to a lender in {place}. They will take everything.', 'ข้าติดหนี้เจ้าหนี้ที่{place}ที่ไม่มีทางใช้คืนได้ เขาจะยึดทุกอย่าง'), help: b('Offer to talk to the lender', 'อาสาไปเจรจากับเจ้าหนี้'), no: b('Wish them luck', 'อวยพรให้โชคดี'),
    mid: b('The lender comes tomorrow. Did you speak to them?', 'พรุ่งนี้เจ้าหนี้จะมา เจ้าได้คุยกับเขาไหม'), act: b('Haggle the debt down', 'ต่อรองลดหนี้'), stat: 'mind', soft: b('Pay part of it · 30 jade', 'ช่วยจ่ายบางส่วน · 30 หยก'),
    end: b('Free! I am free of it! I will repay you somehow, I swear it.', 'เป็นอิสระแล้ว! ข้าหลุดพ้นแล้ว! ข้าสาบานว่าจะตอบแทนเจ้า'), fail: b('They would not listen. I will manage. Somehow.', 'เขาไม่ยอมฟัง ข้าจะหาทางเอง สักทาง') },
  { open: b('Before my old master died, I swore to finish the work he left me. I never have.', 'ก่อนอาจารย์เฒ่าของข้าจะตาย ข้าสาบานว่าจะทำงานที่ท่านทิ้งไว้ให้เสร็จ แต่ข้ายังไม่เคยทำได้'), help: b('Offer to help them keep the vow', 'อาสาช่วยรักษาคำสาบาน'), no: b('Say vows to the dead are heavy', 'บอกว่าคำสาบานต่อคนตายนั้นหนักอึ้ง'),
    mid: b('The work needs a steady hand and a clear heart. Will you help now?', 'งานนี้ต้องการมือที่มั่นคงและใจที่แจ่มใส เจ้าจะช่วยตอนนี้ไหม'), act: b('Work beside them through the night', 'ทำงานข้างเขาทั้งคืน'), stat: 'qi', soft: b('Sit and keep them company', 'นั่งเป็นเพื่อนเขา'),
    end: b('It is done. I can feel my master smiling.', 'เสร็จแล้ว ข้ารู้สึกได้ว่าอาจารย์กำลังยิ้ม'), fail: b('Not yet. Perhaps not in this life.', 'ยังไม่สำเร็จ บางทีอาจไม่ใช่ในชาตินี้') },
  { open: b('My {kin} has a fever no healer can break. Someone said a herb grows near {place}.', '{kin}ของข้าเป็นไข้ที่ไม่มีหมอคนไหนรักษาได้ มีคนบอกว่ามีสมุนไพรขึ้นแถว{place}'), help: b('Offer to fetch the herb', 'อาสาไปหาสมุนไพร'), no: b('Say a healer would know better', 'บอกว่าหมอน่าจะรู้ดีกว่า'),
    mid: b('Did you find the herb? The fever is worse.', 'เจ้าเจอสมุนไพรไหม ไข้หนักขึ้นแล้ว'), act: b('Climb for it at the cliff edge', 'ปีนไปเก็บที่ริมหน้าผา'), stat: 'agi', soft: b('Brew what you have and pray', 'ต้มยาเท่าที่มีแล้วภาวนา'),
    end: b('The fever broke at dawn. You saved a life today.', 'ไข้ลดลงตอนรุ่งสาง วันนี้เจ้าช่วยชีวิตคนไว้หนึ่งชีวิต'), fail: b('It was not the right herb… but they are holding on.', 'มันไม่ใช่สมุนไพรที่ถูก… แต่เขายังสู้อยู่') },
  { open: b('Long ago I did a terrible thing at {place}. Nobody here knows.', 'นานมาแล้วข้าทำเรื่องเลวร้ายไว้ที่{place} ไม่มีใครที่นี่รู้'), help: b('Listen without judging', 'ฟังโดยไม่ตัดสิน'), no: b('Say some secrets are best kept', 'บอกว่าความลับบางอย่างควรเก็บไว้'),
    mid: b('I want to make amends, but I am afraid. Will you go with me?', 'ข้าอยากชดใช้ แต่ข้ากลัว เจ้าจะไปกับข้าไหม'), act: b('Stand beside them as they confess', 'ยืนข้างเขาขณะสารภาพ'), stat: 'charm', soft: b('Help them write an apology', 'ช่วยเขาเขียนคำขอโทษ'),
    end: b('They forgave me. I did not think I deserved it.', 'เขาให้อภัยข้า ข้าไม่คิดว่าข้าสมควรได้รับ'), fail: b('They turned me away. Still, I am lighter for having tried.', 'เขาไล่ข้ากลับ แต่ข้าก็รู้สึกเบาลงที่ได้ลอง') },
  { open: b('I have loved someone at {place} for twenty years and never said a word.', 'ข้ารักคนคนหนึ่งที่{place}มายี่สิบปีแล้ว และไม่เคยเอ่ยปากสักคำ'), help: b('Encourage them to speak', 'ให้กำลังใจให้เขาพูดออกไป'), no: b('Say some love is best kept quiet', 'บอกว่าความรักบางอย่างควรเก็บเงียบ'),
    mid: b('I wrote a poem for them. Is it any good? Be honest.', 'ข้าแต่งกลอนให้เขา มันดีไหม พูดตรง ๆ นะ'), act: b('Help them polish the poem', 'ช่วยเกลากลอนให้'), stat: 'lore', soft: b('Tell them it is perfect as it is', 'บอกว่ามันสมบูรณ์แบบแล้ว'),
    end: b('They said yes. Twenty years… and they said yes!', 'เขาตอบตกลง ยี่สิบปี… และเขาตอบตกลง!'), fail: b('They are promised to another. Well. At least now I know.', 'เขามีคู่หมั้นแล้ว เอาเถอะ อย่างน้อยตอนนี้ข้าก็รู้'), },
  { open: b('Every night something knocks inside my storehouse. Nothing is ever there.', 'ทุกคืนมีบางอย่างเคาะอยู่ในโรงเก็บของข้า แต่ไม่เคยมีอะไรอยู่ที่นั่นเลย'), help: b('Offer to keep watch one night', 'อาสาเฝ้าดูให้สักคืน'), no: b('Tell them it is only rats', 'บอกว่าคงเป็นแค่หนู'),
    mid: b('It knocked again last night, louder. Will you face it with me?', 'เมื่อคืนมันเคาะอีก ดังกว่าเดิม เจ้าจะเผชิญหน้ากับมันพร้อมข้าไหม'), act: b('Sit with the ghost and ask what it wants', 'นั่งคุยกับวิญญาณว่ามันต้องการอะไร'), stat: 'qi', soft: b('Hang a ward over the door', 'แขวนยันต์ไว้เหนือประตู'),
    end: b('It was my grandmother, asking for her old comb. It is quiet now. Thank you.', 'เป็นคุณยายของข้า มาขอหวีอันเก่าของท่าน ตอนนี้เงียบแล้ว ขอบใจ'), fail: b('It still knocks. I have learned to knock back.', 'มันยังเคาะอยู่ ข้าเลยหัดเคาะตอบมันแทน') },
  { open: b('My old dog wandered off toward {place} three days ago. He is too old to find his way home.', 'หมาแก่ของข้าเดินหายไปทาง{place}เมื่อสามวันก่อน มันแก่เกินกว่าจะหาทางกลับบ้านได้'), help: b('Promise to watch for him', 'สัญญาว่าจะคอยมองหา'), no: b('Say dogs find their own way', 'บอกว่าหมามักหาทางกลับเองได้'),
    mid: b('Someone saw a grey dog in the hills. Will you go with me?', 'มีคนเห็นหมาสีเทาบนเนินเขา เจ้าจะไปกับข้าไหม'), act: b('Track him through the hills', 'ตามรอยมันข้ามเนินเขา'), stat: 'agi', soft: b('Put up notices in every village', 'ติดประกาศไว้ทุกหมู่บ้าน'),
    end: b('He is home, muddy and proud of himself. I could cry.', 'มันกลับบ้านแล้ว ตัวเปื้อนโคลนและดูภูมิใจในตัวเอง ข้าแทบร้องไห้'), fail: b('No sign of him. Maybe he wanted one last journey.', 'ไม่มีวี่แววเลย บางทีมันอาจอยากเดินทางครั้งสุดท้าย') },
  { open: b('My {kin} has fallen in with bandits near {place}. They will not listen to me.', '{kin}ของข้าไปเข้าพวกกับโจรแถว{place} ไม่ยอมฟังข้าเลย'), help: b('Offer to talk to them', 'อาสาไปพูดกับเขา'), no: b('Say they must choose their own road', 'บอกว่าเขาต้องเลือกทางเดินเอง'),
    mid: b('The bandits plan a raid soon. Can you reach my {kin} before it?', 'พวกโจรวางแผนปล้นเร็ว ๆ นี้ เจ้าจะไปถึง{kin}ของข้าก่อนไหม'), act: b('Talk them out of it', 'เกลี้ยกล่อมให้เลิก'), stat: 'charm', soft: b('Send word through old friends', 'ฝากข่าวผ่านเพื่อนเก่า'),
    end: b('They came home last night and slept for a whole day. Thank you.', 'เขากลับบ้านเมื่อคืน และนอนหลับไปทั้งวัน ขอบใจเจ้ามาก'), fail: b('They rode out with the bandits. I will keep a lamp lit.', 'เขาขี่ม้าไปกับพวกโจรแล้ว ข้าจะจุดตะเกียงรอไว้') },
  { open: b('A rival from {place} says my craft is finished. There is a contest in spring.', 'คู่แข่งจาก{place}บอกว่าฝีมือของข้าหมดยุคแล้ว ฤดูใบไม้ผลินี้จะมีการแข่งขัน'), help: b('Offer to help them prepare', 'อาสาช่วยเตรียมตัว'), no: b('Say contests prove nothing', 'บอกว่าการแข่งขันพิสูจน์อะไรไม่ได้'),
    mid: b('The contest is tomorrow. My hands are shaking.', 'พรุ่งนี้คือวันแข่งขัน มือข้าสั่นไปหมด'), act: b('Stand beside them as their second', 'ยืนข้างเขาในฐานะผู้ช่วย'), stat: 'body', soft: b('Tell them how good they are', 'บอกเขาว่าฝีมือเขาดีแค่ไหน'),
    end: b('I won! The rival bowed to me. Twenty years I waited for that.', 'ข้าชนะ! คู่แข่งก้มคำนับข้า ข้ารอมายี่สิบปีเพื่อสิ่งนี้'), fail: b('I lost. But my hands remember the work, and that is enough.', 'ข้าแพ้ แต่มือข้ายังจำงานได้ แค่นั้นก็พอแล้ว') },
  { open: b('My family’s secret recipe died with my grandfather. His notes may be in {place}.', 'สูตรลับของครอบครัวตายไปพร้อมกับปู่ บันทึกของท่านอาจอยู่ที่{place}'), help: b('Offer to search for the notes', 'อาสาตามหาบันทึก'), no: b('Say new recipes are just as good', 'บอกว่าสูตรใหม่ก็ดีไม่แพ้กัน'),
    mid: b('These notes are in an old script. Can you read them?', 'บันทึกพวกนี้เขียนด้วยอักษรโบราณ เจ้าอ่านออกไหม'), act: b('Decipher the old script', 'ถอดความอักษรโบราณ'), stat: 'lore', soft: b('Help them guess by trial and error', 'ช่วยลองผิดลองถูก'),
    end: b('That taste… it is exactly how I remember it. Eat, eat!', 'รสนี้… เหมือนที่ข้าจำได้ไม่มีผิด กินสิ กินเลย!'), fail: b('Not quite. But close enough to make me smile.', 'ยังไม่ใช่ทีเดียว แต่ใกล้พอให้ข้ายิ้มได้') },
  { open: b('My {kin} marries this autumn, and we cannot afford a proper feast.', '{kin}ของข้าจะแต่งงานฤดูใบไม้ร่วงนี้ แต่เราไม่มีเงินจัดงานเลี้ยงให้สมเกียรติ'), help: b('Promise to help with the feast', 'สัญญาว่าจะช่วยงานเลี้ยง'), no: b('Say a small wedding is still a wedding', 'บอกว่างานเล็กก็ยังเป็นงานแต่ง'),
    mid: b('The wedding is in three days. The kitchen is empty.', 'อีกสามวันจะถึงงานแต่ง แต่ครัวยังว่างเปล่า'), act: b('Gather the neighbours to cook', 'รวบรวมเพื่อนบ้านมาช่วยทำอาหาร'), stat: 'charm', soft: b('Hang lanterns and sweep the yard', 'แขวนโคมและกวาดลานบ้าน'),
    end: b('The whole street came and danced till dawn. You must come to every wedding we ever have.', 'ทั้งถนนมาร่วมงานและเต้นรำจนรุ่งสาง เจ้าต้องมาทุกงานแต่งของเรา'), fail: b('It was small and quiet. They were happy anyway.', 'งานเล็กและเงียบ แต่ทั้งคู่ก็มีความสุข') },
  { open: b('Every child in my family since the great fire is born with a weak heart. A witch near {place} did it.', 'เด็กทุกคนในครอบครัวข้านับแต่ไฟไหม้ครั้งใหญ่เกิดมาหัวใจอ่อนแอ แม่มดแถว{place}เป็นคนทำ'), help: b('Offer to help break it', 'อาสาช่วยแก้คำสาป'), no: b('Say curses fade with time', 'บอกว่าคำสาปจะจางไปตามกาลเวลา'),
    mid: b('A new baby comes this month. Can it be done before then?', 'เดือนนี้จะมีเด็กเกิดใหม่ ทำได้ทันก่อนหรือไม่'), act: b('Burn the curse out with your qi', 'ใช้ปราณเผาคำสาป'), stat: 'qi', soft: b('Find an old protection talisman', 'หายันต์คุ้มครองเก่ามาให้'),
    end: b('The baby cried loud and strong. The curse is gone.', 'เด็กร้องเสียงดังและแข็งแรง คำสาปหายไปแล้ว'), fail: b('The curse holds. The baby is small, but fighting.', 'คำสาปยังอยู่ เด็กตัวเล็ก แต่ยังสู้อยู่') },
  { open: b('Before I die I want to see {place} once more. My legs will not carry me there.', 'ก่อนตาย ข้าอยากเห็น{place}อีกสักครั้ง แต่ขาของข้าพาไปไม่ไหวแล้ว'), help: b('Promise to take them', 'สัญญาว่าจะพาไป'), no: b('Say memories are better than places', 'บอกว่าความทรงจำดีกว่าสถานที่'),
    mid: b('Is today the day? I have packed a little bag.', 'วันนี้ใช่ไหม ข้าเก็บกระเป๋าใบเล็กไว้แล้ว'), act: b('Carry them there on your back', 'แบกเขาไปบนหลัง'), stat: 'body', soft: b('Describe the place to them for hours', 'เล่าถึงสถานที่นั้นให้ฟังนานหลายชั่วโมง'),
    end: b('I saw it. It was just as I remembered. Now I can rest.', 'ข้าได้เห็นแล้ว เหมือนที่ข้าจำได้ไม่มีผิด ตอนนี้ข้าพักได้แล้ว'), fail: b('We had to turn back. Still, it was a fine journey.', 'เราต้องเดินทางกลับก่อน แต่ก็เป็นการเดินทางที่ดี') },
];

export function charOf(p) {
  const id = p.id, pl = PLACES.filter(x => x.id !== id);
  return { temper: of(TEMPERS, id, 't'), like: of(LIKES, id, 'l'), hate: of(HATES, id, 'h'), habit: of(HABITS, id, 'q'),
    arcHint: hash('a:' + id), thing: of(THINGS, id, 'x'), kin: of(KIN, id, 'k'), place: pl[hash('p:' + id) % pl.length].name };
}
const fill = (t, C, first = '') => b(...['en', 'th'].map(l => t[l].replace('{thing}', C.thing[l]).replace('{kin}', C.kin[l]).replace('{place}', C.place[l]).replace('{first}', first)));

export function greetBack(p, first) { const C = charOf(p), list = C.temper.back; return fill(list[Math.floor(Math.random() * list.length)], C, first); }
export function charLine(p) {
  const C = charOf(p);
  return cat(b('I love ', 'ข้าชอบ'), C.like, b(', and I cannot stand ', ' และทนไม่ได้กับ'), C.hate, b('. People say I ', ' ใคร ๆ ก็ว่าข้า'), C.habit, '.');
}
export const temperName = p => charOf(p).temper.name;

// ---- their own story ----
const arcMem = m => (m.arc ||= { stage: 0, visit: -1, over: null });
// which story is theirs: each kind of story belongs to one person a life
function arcOf(p, m, S = G.S) {
  const A = arcMem(m);
  if (A.kind == null) {
    const used = new Set(Object.values(S.npcMem || {}).map(x => x.arc?.kind).filter(k => k != null));
    const free = ARCS.map((_, i) => i).filter(i => !used.has(i));
    if (!free.length) return null;
    A.kind = free[charOf(p).arcHint % free.length];
  }
  return ARCS[A.kind];
}
export function arcReady(p, m, S = G.S) {
  const A = arcMem(m);
  if (A.over) return false;
  const ok = A.stage === 0 ? m.met >= 2 || m.friend >= 10
    : A.visit !== m.met && S.age - (A.at ?? -99) >= 0.25;   // the next part waits for a later visit
  return ok && !!arcOf(p, m, S);
}
export function arcOpen(p, m) {
  const A = arcMem(m), C = charOf(p), R = arcOf(p, m);
  return fill(A.stage === 0 ? R.open : R.mid, C);
}
export function arcChoices(p, m, ev, done, line, befriend) {
  const A = arcMem(m), C = charOf(p), S = G.S, R = arcOf(p, m), t = 1 + PLACES.indexOf(p) % 4;
  const close = (said, over) => { A.visit = m.met; A.at = S.age; if (over) A.over = over; done(); line(ev, p, said); };
  if (A.stage === 0) return [
    { label: R.help, info: '', keep: true, ai: 1.2, virtue: 1, win: () => { A.stage = 1; befriend(p.id, 5); close(b('…Thank you. Come back when you can.', '…ขอบใจ กลับมาเมื่อเจ้าว่างนะ')); } },
    { label: R.no, info: '', keep: true, ai: 0.5, win: () => { befriend(p.id, -2); close(b('Yes… you are right, I suppose.', 'อืม… เจ้าคงพูดถูก'), 'declined'); } },
  ];
  const reward = () => { const n = 20 + t * 15 + (S.lvl || 1) * 3; jade(n); befriend(p.id, 15); spirit(6); shiftVirtue(S, 3); if (Math.random() < 0.6) loot(); (S.c ||= {}).npcArcs = (S.c.npcArcs || 0) + 1;
    remember(cat(b('You helped ', 'คุณช่วย'), p.npc.name, b(' with their own story.', ' ในเรื่องราวของเขาจนสำเร็จ'))); };
  return [
    { label: R.act, info: '', check: { stat: R.stat, dc: 'medium' }, keep: true, ai: 1.3,
      win: () => { A.stage = 2; reward(); close(fill(R.end, C), 'done'); },
      lose: () => { befriend(p.id, 2); close(fill(R.fail, C), 'failed'); } },
    { label: R.soft, info: '', keep: true, ai: 0.9, need: s => !/30 jade|30 หยก/.test(R.soft.en) || s.jade >= 30,
      win: () => { if (/30 jade/.test(R.soft.en)) jade(-30);
        if (Math.random() < 0.5 || /30 jade/.test(R.soft.en)) { A.stage = 2; reward(); close(fill(R.end, C), 'done'); }
        else { befriend(p.id, 3); close(fill(R.fail, C), 'failed'); } } },
  ];
}

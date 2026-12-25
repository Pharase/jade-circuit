// Conversation trees for NPC talks. Every step offers exactly two answers, three steps deep,
// so each tree ends in one of 8 endings, and endings with a roll split again into a good and a bad
// result: up to 16 different outcomes a tree. Endings change friendship, jade, stats, spirit, years,
// arts, curses or the heart.
//   A node: { label, info, say, next: [node, node] }   (say is the NPC's reply when you pick it)
//   An ending: { label, info, say, check?, need?, fx(c), bad?(c), badSay? }
//     c holds the tools an ending may use: S, npc, friend(n), and the status functions.
// To add a tree: add an entry to TALKS with roles (or none for anyone), open and the two first answers.
import { b } from './i18n.js';

const N = (en, th, sen, sth, next) => ({ label: b(en, th), say: b(sen, sth), next });
const E = (en, th, ien, ith, sen, sth, fx, o = {}) => ({ label: b(en, th), info: b(ien, ith), say: b(sen, sth), fx, ...o });

export const TALKS = {
  trouble: {
    open: b('Something is weighing on me. Will you hear it?', 'มีเรื่องหนักใจอยู่ เจ้าจะฟังไหม'),
    next: [
      N('Tell me', 'เล่ามาเถอะ', 'A debt. A man from the city wants 40 jade by spring, or he takes my house.', 'หนี้สิน ชายจากเมืองจะเอา 40 หยกภายในฤดูใบไม้ผลิ ไม่งั้นจะยึดบ้าน', [
        N('I will help you pay', 'ข้าจะช่วยจ่าย', 'You would do that for me?', 'เจ้าจะทำเพื่อข้าจริงหรือ', [
          E('Yes. Here, all 40 jade', 'ใช่ นี่ 40 หยก เอาไปทั้งหมด', '−40 jade · big friendship, +spirit', '−40 หยก · มิตรภาพมาก +จิตใจ', 'I will never forget this. Never.', 'ข้าจะไม่มีวันลืมบุญคุณนี้', c => { c.jade(-40); c.friend(20); c.spirit(10); }, { need: S => S.jade >= 40 }),
          E('Yes, but let me haggle him down first', 'ใช่ แต่ให้ข้าต่อรองกับเขาก่อน', 'Charm roll · up to −20 jade', 'ทอยเสน่ห์ · จ่ายไม่เกิน 20 หยก', 'He took half and tore up the rest! You have a silver tongue.', 'เขารับครึ่งแล้วฉีกสัญญาที่เหลือ! เจ้าช่างพูดเหลือเกิน', c => { c.jade(-Math.min(20, c.S.jade)); c.friend(14); c.add('charm', 1); },
            { check: { stat: 'charm', dc: 'medium' }, bad: c => { c.jade(-Math.min(20, c.S.jade)); c.friend(5); }, badSay: b('He took your 20 and laughed. Still, thank you for trying.', 'เขารับ 20 หยกของเจ้าแล้วหัวเราะ ถึงอย่างนั้นก็ขอบใจที่พยายาม') }),
        ]),
        N('I will deal with the man', 'ข้าจะจัดการชายคนนั้นเอง', 'Careful. He keeps two big guards.', 'ระวังนะ เขามีองครักษ์ตัวใหญ่สองคน', [
          E('Guards do not scare me. I will run him off', 'องครักษ์ไม่ทำให้ข้ากลัว ข้าจะไล่เขาไป', 'Body roll · a fight', 'ทอยกาย · ต่อสู้', 'He ran! He even dropped his purse. Take it, you earned it.', 'เขาวิ่งหนีไปแล้ว! ทำกระเป๋าเงินหล่นด้วย เอาไปเถอะ เจ้าสมควรได้', c => { c.friend(15); c.jade(20); c.add('body', 1); },
            { check: { stat: 'body', dc: 'hard' }, fight: true, bad: c => { c.health(-15); c.friend(5); }, badSay: b('You are hurt! Sit down, let me bind that.', 'เจ้าบาดเจ็บ! นั่งลงก่อน ข้าจะพันแผลให้') }),
          E('Then I will find his weak spot instead', 'งั้นข้าจะหาจุดอ่อนของเขาแทน', 'Analysis roll', 'ทอยการวิเคราะห์', 'He has a second wife he hides from the first. He tore up my debt at once.', 'เขามีเมียน้อยที่ซ่อนไว้จากเมียหลวง เขาฉีกหนี้ข้าทิ้งทันที', c => { c.friend(12); c.add('mind', 2); },
            { check: { stat: 'mind', dc: 'medium' }, bad: c => c.friend(-3), badSay: b('He found out you were asking. Now he is angrier.', 'เขารู้ว่าเจ้าสืบเรื่องเขา ตอนนี้เขายิ่งโกรธ') }),
        ]),
      ]),
      N('It is not my concern', 'ไม่ใช่เรื่องของข้า', 'No… no, of course not.', 'ไม่… ไม่ใช่สินะ แน่นอน', [
        N('Wait, I can give advice', 'เดี๋ยว ข้าให้คำแนะนำได้', 'Advice? Go on, then.', 'คำแนะนำหรือ ว่ามาสิ', [
          E('Haggle: start high and never blink', 'ต่อรองสิ เริ่มให้สูงไว้และอย่ากะพริบตา', '+Charm, some friendship', '+เสน่ห์ มิตรภาพเล็กน้อย', 'Start high, smile, never blink. I will try it.', 'เริ่มสูง ยิ้มไว้ อย่ากะพริบตา ข้าจะลองดู', c => { c.add('charm', 1); c.friend(5); }),
          E('Sell the house before he takes it', 'ขายบ้านเสียก่อนที่เขาจะยึดไป', '+Analysis, they are hurt', '+การวิเคราะห์ เขาเสียใจ', 'Sell my home… you may be right. That is the worst part.', 'ขายบ้านข้า… เจ้าอาจพูดถูก นั่นแหละที่เจ็บที่สุด', c => { c.add('mind', 1); c.friend(-2); }),
        ]),
        N('Walk away', 'เดินจากไป', 'Then go.', 'งั้นก็ไปเถอะ', [
          E('I am sorry. I will go', 'ขอโทษ ข้าจะไปแล้ว', '−friendship, −spirit', '−มิตรภาพ −จิตใจ', '…', '…', c => { c.friend(-5); c.spirit(-2); }),
          E('Your trouble is a joke to me', 'เรื่องของเจ้าน่าขันสำหรับข้า', '−friendship, darkens the heart', '−มิตรภาพ ใจมืดลง', 'Get out of my sight.', 'ไปให้พ้นหน้าข้า', c => { c.friend(-15); c.corrupt(5); }),
        ]),
      ]),
    ],
  },
  well: {
    open: b('Have you heard the story of the jade under the old well?', 'เคยได้ยินเรื่องหยกใต้บ่อน้ำเก่าไหม'),
    next: [
      N('Tell me the story', 'เล่าให้ฟังหน่อย', 'Long ago a sect hid its treasure there. They say it is cursed.', 'นานมาแล้วสำนักหนึ่งซ่อนสมบัติไว้ที่นั่น ว่ากันว่ามันต้องสาป', [
        N('Where is the well?', 'บ่ออยู่ที่ไหน', 'Behind the old shrine. But the curse…', 'หลังศาลเจ้าเก่า แต่คำสาปนั่น…', [
          E('Curses do not scare me. I dig tonight', 'คำสาปไม่ทำให้ข้ากลัว คืนนี้ข้าจะขุด', 'Qi roll · treasure or a curse', 'ทอยปราณ · สมบัติหรือคำสาป', 'You found it?! Keep it. I want nothing cursed in my house.', 'เจ้าเจอมันหรือ! เก็บไว้เถอะ ข้าไม่อยากได้ของต้องสาปในบ้าน', c => { c.jade(60); c.loot(); },
            { check: { stat: 'qi', dc: 'hard' }, bad: c => c.curse('black_cat'), badSay: b('Your face is grey. The curse found you, I think.', 'หน้าเจ้าซีดเผือด ข้าว่าคำสาปตามเจ้าไปแล้ว') }),
          E('Then I will pray before I dig', 'งั้นข้าจะสวดก่อนแล้วค่อยขุด', 'Qi roll · smaller and safer', 'ทอยปราณ · ได้น้อยแต่ปลอดภัย', 'A little jade and a quiet heart. Wise.', 'หยกเล็กน้อยกับใจที่สงบ ฉลาดดี', c => { c.jade(30); c.spirit(5); },
            { check: { stat: 'qi', dc: 'medium' }, bad: c => c.health(-5), badSay: b('Only mud and a twisted ankle.', 'มีแต่โคลนกับข้อเท้าแพลง') }),
        ]),
        N('Who cursed it?', 'ใครเป็นคนสาป', 'A sword maiden whose love never came back. She still guards it.', 'นักดาบหญิงที่คนรักไม่เคยกลับมา นางยังเฝ้ามันอยู่', [
          E('Then I will find her and comfort her', 'งั้นข้าจะไปหานางและปลอบโยน', 'Charm roll · she may teach you', 'ทอยเสน่ห์ · นางอาจสอนวิชา', 'She smiled, they say, and showed you a sword form before she faded.', 'ว่ากันว่านางยิ้ม แล้วสอนท่าดาบให้เจ้าก่อนจะเลือนหายไป', c => { c.learn('swordHeart'); c.spirit(10); },
            { check: { stat: 'charm', dc: 'hard' }, bad: c => c.spirit(-8), badSay: b('She wept, and her grief went into you. You look so tired.', 'นางร่ำไห้ และความเศร้าของนางไหลเข้าสู่เจ้า เจ้าดูเหนื่อยเหลือเกิน') }),
          E('Her story should be written. I will do it', 'เรื่องของนางควรถูกบันทึกไว้ ข้าจะเขียนเอง', 'Analysis roll · +spirit', 'ทอยการวิเคราะห์ · +จิตใจ', 'A story kept is a ghost at rest. Thank you.', 'เรื่องที่ถูกบันทึกคือวิญญาณที่ได้พัก ขอบใจนะ', c => { c.add('mind', 2); c.spirit(6); c.friend(4); },
            { check: { stat: 'mind', dc: 'medium' }, bad: c => c.add('mind', 1), badSay: b('The words would not come. Try again someday.', 'ถ้อยคำไม่ยอมไหลออกมา ไว้ลองใหม่สักวัน') }),
        ]),
      ]),
      N('I do not believe in stories', 'ข้าไม่เชื่อเรื่องเล่า', 'Then what do you believe in?', 'แล้วเจ้าเชื่อในอะไร', [
        N('Hard work', 'การทำงานหนัก', 'Hm. My father said the same.', 'อืม พ่อข้าก็พูดแบบนั้น', [
          E('Then let me help with your chores', 'งั้นให้ข้าช่วยงานบ้านเจ้าเถอะ', '+Body, +friendship', '+กาย +มิตรภาพ', 'You carry water like an ox. Come back anytime.', 'เจ้าแบกน้ำเหมือนวัวเลย กลับมาได้ทุกเมื่อ', c => { c.add('body', 2); c.friend(6); }),
          E('Want to see how hard I train?', 'อยากเห็นไหมว่าข้าฝึกหนักแค่ไหน', 'Body roll', 'ทอยกาย', 'Ha! You would make my old master proud.', 'ฮ่า! อาจารย์เก่าข้าคงภูมิใจในตัวเจ้า', c => { c.add('body', 3); c.friend(4); },
            { check: { stat: 'body', dc: 'medium' }, bad: c => c.health(-5), badSay: b('You pulled something. Rest a little.', 'เจ้าเคล็ดตรงไหนแน่ พักก่อนเถอะ') }),
        ]),
        N('Myself', 'ตัวข้าเอง', 'A lonely answer.', 'คำตอบที่เดียวดาย', [
          E('It is enough for me', 'สำหรับข้ามันก็พอแล้ว', '−spirit, darkens the heart', '−จิตใจ ใจมืดลง', 'If you say so.', 'ถ้าเจ้าว่าอย่างนั้น', c => { c.spirit(-4); c.corrupt(2); }),
          E('…and in my friends', '…และในเพื่อนของข้า', '+spirit, +friendship', '+จิตใจ +มิตรภาพ', 'That is better. Count me among them.', 'แบบนั้นดีกว่า นับข้าเป็นหนึ่งในนั้นด้วย', c => { c.spirit(6); c.friend(8); }),
        ]),
      ]),
    ],
  },
  longlife: {
    open: b('Tell me, traveller: why do you want to live so long?', 'บอกข้าหน่อย นักเดินทาง ทำไมเจ้าถึงอยากมีชีวิตยืนยาวนัก'),
    next: [
      N('To see what comes next', 'เพื่อดูว่าจะมีอะไรต่อไป', 'Curiosity. That keeps a heart young.', 'ความอยากรู้ นั่นแหละที่ทำให้ใจไม่แก่', [
        N('The world changes so fast', 'โลกเปลี่ยนเร็วเหลือเกิน', 'Jade City was rice fields when I was a child.', 'นครหยกเคยเป็นทุ่งนาตอนข้ายังเด็ก', [
          E('Teach me how you stayed so well', 'สอนข้าหน่อยว่าเจ้าแข็งแรงมาได้อย่างไร', 'Analysis roll · Turtle Breathing (+years)', 'ทอยการวิเคราะห์ · ลมหายใจเต่า (+อายุ)', 'In for four, hold for four, out for eight. Slowly, like a turtle.', 'หายใจเข้าสี่ กลั้นสี่ ออกแปด ช้า ๆ เหมือนเต่า', c => { c.learn('turtleBreath'); c.friend(5); },
            { check: { stat: 'mind', dc: 'medium' }, bad: c => c.add('mind', 1), badSay: b('You keep breathing too fast. Practise.', 'เจ้ายังหายใจเร็วไป ไปฝึกมาก่อน') }),
          E('Let me tell you what it is like now', 'ให้ข้าเล่าว่าตอนนี้เป็นอย่างไรบ้าง', 'Charm roll · +spirit for you both', 'ทอยเสน่ห์ · +จิตใจทั้งสองฝ่าย', 'Towers nine floors high? Tell me more next time.', 'หอสูงเก้าชั้นเชียวหรือ ครั้งหน้าเล่าให้ฟังอีกนะ', c => { c.friend(8); c.spirit(5); },
            { check: { stat: 'charm', dc: 'easy' }, bad: c => c.friend(2), badSay: b('I do not understand half of that.', 'ข้าไม่เข้าใจครึ่งหนึ่งเลย') }),
        ]),
        N('There is always another dream', 'มีความฝันใหม่เสมอ', 'Then dream one for me too.', 'งั้นช่วยฝันเผื่อข้าด้วย', [
          E('I will, and come back to tell you', 'ได้ แล้วข้าจะกลับมาเล่าให้ฟัง', '+spirit, +friendship', '+จิตใจ +มิตรภาพ', 'I will hold you to that.', 'ข้าจะรอคำสัญญานั้น', c => { c.spirit(8); c.friend(10); }),
          E('Here, 20 jade toward a dream of your own', 'นี่ 20 หยก เอาไว้ทำความฝันของเจ้าเอง', '−20 jade · +spirit, big friendship', '−20 หยก · +จิตใจ มิตรภาพมาก', 'I will buy that boat at last. Thank you!', 'ในที่สุดข้าก็จะซื้อเรือลำนั้นได้ ขอบใจนะ!', c => { c.jade(-20); c.spirit(12); c.friend(15); }, { need: S => S.jade >= 20 }),
        ]),
      ]),
      N('Because I am afraid to die', 'เพราะข้ากลัวตาย', 'Everyone is. Few say it.', 'ทุกคนกลัว แต่น้อยคนจะพูดออกมา', [
        N('How do you face it?', 'ท่านรับมือมันอย่างไร', 'I tend my garden, and I let the years come.', 'ข้าดูแลสวน และปล่อยให้กาลเวลาผ่านมา', [
          E('May I sit with you a while?', 'ข้าขอนั่งด้วยสักพักได้ไหม', '+spirit, lightens the heart', '+จิตใจ ใจเบาลง', 'Stay as long as you like.', 'อยู่นานเท่าที่เจ้าต้องการ', c => { c.spirit(12); c.corrupt(-6); }),
          E('What is in the tea you drink?', 'ชาที่เจ้าดื่มใส่อะไรบ้าง', '+3 years, +health', '+3 ปี +สุขภาพ', 'Chrysanthemum, goji, and a little patience.', 'เก๊กฮวย โกจิ และความอดทนเล็กน้อย', c => { c.years(3); c.health(10); }),
        ]),
        N('I will cheat death', 'ข้าจะโกงความตาย', 'Many tried. Some even did. All of them paid.', 'หลายคนพยายาม บางคนก็ทำได้ แต่ทุกคนต้องจ่าย', [
          E('What did they pay?', 'พวกเขาต้องจ่ายอะไร', 'Analysis roll', 'ทอยการวิเคราะห์', 'Their friends, their names, their warmth. Choose your price carefully.', 'เพื่อน ชื่อ และความอบอุ่นของพวกเขา เลือกราคาของเจ้าให้ดี', c => { c.add('mind', 2); c.spirit(4); },
            { check: { stat: 'mind', dc: 'medium' }, bad: c => c.spirit(-4), badSay: b('I would rather not say. It frightens me.', 'ข้าไม่อยากพูด มันทำให้ข้ากลัว') }),
          E('I will pay any price', 'ข้ายอมจ่ายทุกราคา', '+4 years, darkens the heart', '+4 ปี ใจมืดลง', 'Something in the dark heard you. I felt it.', 'บางสิ่งในความมืดได้ยินเจ้า ข้ารู้สึกได้', c => { c.years(4); c.corrupt(8); c.spirit(3); }),
        ]),
      ]),
    ],
  },
  test: {
    roles: ['master', 'guard', 'smith', 'demon', 'monk', 'darklord'],
    open: b('You look like someone who can hold a blade. Care for a test?', 'เจ้าดูเป็นคนที่จับดาบเป็น อยากลองฝีมือไหม'),
    next: [
      N('Gladly', 'ยินดี', 'Then strike at me, if you can.', 'งั้นก็โจมตีข้าเลย ถ้าเจ้าทำได้', [
        N('I strike first', 'ข้าจะโจมตีก่อน', 'Fast. Let us see if it is clever too.', 'เร็วดี มาดูว่าฉลาดด้วยหรือเปล่า', [
          E('A feint, then the real blow', 'หลอกล่อแล้วค่อยฟันจริง', 'Body roll · hard', 'ทอยกาย · ยาก', 'You got me! Few do.', 'เจ้าโดนข้าจนได้! น้อยคนนักจะทำได้', c => { c.add('body', 3); c.friend(8); c.win(); },
            { check: { stat: 'body', dc: 'hard' }, fight: true, bad: c => c.health(-8), badSay: b('Too clever by half. Up you get.', 'ฉลาดเกินไปหน่อย ลุกขึ้นมา') }),
          E('All my strength in one blow', 'ทุ่มแรงทั้งหมดในหมัดเดียว', 'Body roll', 'ทอยกาย', 'Like being kicked by a mule. Good!', 'เหมือนโดนล่อเตะ ดีมาก!', c => { c.add('body', 2); c.win(); },
            { check: { stat: 'body', dc: 'medium' }, fight: true, bad: c => { c.health(-12); c.friend(-2); }, badSay: b('Strength without aim. You fell on your face.', 'มีแรงแต่ไม่มีเป้า เจ้าล้มหน้าคะมำเลย') }),
        ]),
        N('I wait for your move', 'ข้าจะรอให้เจ้าขยับก่อน', 'Patience. Good. Now, here I come!', 'ใจเย็น ดีมาก เอาละ ข้าไปล่ะนะ!', [
          E('Turn your blow aside with qi', 'ใช้ปราณปัดหมัดของเจ้า', 'Qi roll · hard', 'ทอยปราณ · ยาก', 'Like pushing water. Where did you learn that?', 'เหมือนผลักน้ำ เจ้าเรียนมาจากไหน', c => { c.add('qi', 3); c.friend(8); c.win(); },
            { check: { stat: 'qi', dc: 'hard' }, fight: true, bad: c => c.health(-6), badSay: b('Your qi scattered. Breathe, then try again.', 'ปราณเจ้ากระจัดกระจาย หายใจก่อนแล้วค่อยลองใหม่') }),
          E('Step back and bow to you', 'ถอยหลังแล้วคำนับเจ้า', 'No fight · big friendship', 'ไม่สู้ · มิตรภาพมาก', 'Wise. A fight not fought is a fight won.', 'ฉลาด ศึกที่ไม่ได้สู้คือศึกที่ชนะแล้ว', c => { c.add('charm', 1); c.friend(10); }),
        ]),
      ]),
      N('I do not fight for sport', 'ข้าไม่สู้เพื่อความสนุก', 'Then what do you fight for?', 'แล้วเจ้าสู้เพื่ออะไร', [
        N('To protect people', 'เพื่อปกป้องผู้คน', 'A good answer. So what would you have of me?', 'คำตอบที่ดี แล้วเจ้าอยากได้อะไรจากข้า', [
          E('Then teach me to fight better', 'งั้นสอนข้าให้สู้เก่งขึ้นเถอะ', 'They teach you their art', 'เขาสอนวิชาของเขา', 'Then learn this, and use it well.', 'งั้นจงเรียนสิ่งนี้ และใช้มันให้ดี', c => { c.learn(c.npc.art || 'ironBody'); c.friend(5); }),
          E('Let me guard the town tonight', 'ให้ข้าเฝ้าเมืองคืนนี้เถอะ', '+25 jade, a little hurt', '+25 หยก บาดเจ็บเล็กน้อย', 'Quiet night, thanks to you. Here, your pay.', 'คืนนี้สงบเพราะเจ้า นี่ค่าจ้างของเจ้า', c => { c.jade(25); c.health(-5); }),
        ]),
        N('For money', 'เพื่อเงิน', 'Ha! Honest, at least. So, what do you want?', 'ฮ่า! อย่างน้อยก็ซื่อตรง แล้วเจ้าต้องการอะไร', [
          E('Do you have paid work for me?', 'มีงานที่ได้ค่าจ้างให้ข้าไหม', '+30 jade', '+30 หยก', 'Carry this crate to the docks and do not open it.', 'แบกลังนี้ไปท่าเรือ และอย่าเปิดมัน', c => { c.jade(30); c.corrupt(1); }),
          E('Could you lend me some jade?', 'ให้ข้ายืมหยกสักหน่อยได้ไหม', 'Charm roll · +50 jade', 'ทอยเสน่ห์ · +50 หยก', 'Fine. Pay me back when you are rich.', 'ก็ได้ คืนข้าตอนเจ้ารวยแล้วกัน', c => { c.jade(50); c.friend(-5); },
            { check: { stat: 'charm', dc: 'medium' }, bad: c => c.friend(-8), badSay: b('A loan? From me? Ha!', 'ยืมเงินหรือ จากข้าเนี่ยนะ ฮ่า!') }),
        ]),
      ]),
    ],
  },
};
// How many endings a tree can reach (every roll ending counts twice)
export const endings = t => (function walk(n) { return n.next ? n.next.reduce((s, x) => s + walk(x), 0) : (n.check ? 2 : 1); })(t);

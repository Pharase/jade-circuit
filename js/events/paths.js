// Events for each path: breakthroughs, the lich ritual, implants, mind upload, ascension.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, learn, advance, setForm, moreYears, end, lifespan } from '../status.js';
import { PATHS } from '../paths.js';

const TIER = ['medium', 'hard', 'heroic', 'legendary', 'divine', 'divine'];
const nextRank = S => PATHS[S.path].ranks[S.rank + 1];

export default [
  // ---- martial cultivator ----
  {
    id: 'seclusion', age: [15, 99999], repeat: true, gap: 2, sprite: 'master', when: S => S.path === 'cultivator',
    title: 'Closed-door training',
    text: 'You sit beneath a waterfall and draw qi through your meridians.',
    choices: [
      { label: 'Train', info: '+Qi, maybe Flowing Palm', check: { stat: 'qi', dc: 'medium' }, win: () => { add('qi', 4); if (Math.random() < 0.3) learn('flowingPalm'); }, lose: () => add('qi', 1), ai: 2 },
      { label: 'Spar with juniors', info: '+Body', win: () => add('body', 2) },
    ],
  },
  {
    id: 'breakthrough', age: [16, 99999], repeat: true, gap: 4, sprite: 'orb',
    when: S => S.path === 'cultivator' && S.rank < PATHS.cultivator.ranks.length - 1 && S.stats.qi >= 15 + S.rank * 17,
    title: 'A breakthrough calls',
    text: S => `Your qi presses against its limit. You could break through to ${nextRank(S)}.`,
    choices: [
      { label: 'Break through', info: 'Fail: qi deviation', check: S => ({ stat: 'qi', dc: TIER[S.rank] }),
        win: () => { advance(); add('qi', 3); if (G.S.rank >= PATHS.cultivator.ranks.length - 1) setForm('immortal'); },
        lose: () => { health(-20 - 8 * G.S.rank); sicken('qi deviation', 8 + 8 * G.S.rank); }, ai: 6, risk: 3 + G.S.rank },
      { label: 'Wait and steady your qi', info: '+Qi', win: () => add('qi', 2) },
    ],
  },
  {
    id: 'tribulation', age: [150, 99999], repeat: true, gap: 60, sprite: 'orb', when: S => S.path === 'cultivator' && S.rank >= 3,
    title: 'Heavenly tribulation',
    text: 'Black clouds gather and nine bolts of lightning hunt for you.',
    choices: [{ label: 'Endure the lightning', info: '+200 years, or near death', check: { stat: 'qi', dc: 'legendary' }, win: () => moreYears(200, 'You survive the heavenly tribulation. +200 years.'), lose: () => health(-55, 'The lightning burns you to the bone.'), risk: 3 }],
  },
  // ---- wizard ----
  {
    id: 'forbidden_library', age: [15, 99999], repeat: true, gap: 3, sprite: 'mage', when: S => S.path === 'wizard',
    title: 'The forbidden library',
    text: 'Glowing glyphs crawl across the pages of a book chained to the wall.',
    choices: [
      { label: 'Read it', info: '+Mind, or spell burn', check: { stat: 'mind', dc: 'medium' }, win: () => add('mind', 4), lose: () => sicken('spell burn', 3), ai: 2 },
      { label: 'Practise simple spells', info: '+Qi', win: () => add('qi', 2) },
    ],
  },
  {
    id: 'circle', age: [16, 99999], repeat: true, gap: 4, sprite: 'mage',
    when: S => S.path === 'wizard' && S.rank < PATHS.wizard.ranks.length - 1 && S.stats.mind >= 18 + S.rank * 16,
    title: 'The circle trial',
    text: S => `The archmages will test you for ${nextRank(S)}.`,
    choices: [
      { label: 'Take the trial', info: 'Fail: injury', check: S => ({ stat: 'mind', dc: TIER[S.rank] }), win: () => { advance(); add('qi', 3); }, lose: () => health(-15, 'Your spell rebounds.'), ai: 6, risk: 2 },
      { label: 'Study more first', info: '+Mind', win: () => add('mind', 2) },
    ],
  },
  {
    id: 'phylactery', age: [45, 99999], sprite: 'mage', when: S => S.path === 'wizard' && S.rank >= 2 && S.form === 'human',
    title: 'The phylactery ritual',
    text: 'In a jade jar, you can bind your soul and cheat death forever. The cost is your warmth.',
    choices: [
      { label: 'Become a lich', info: '+2000 years, -Charm', check: { stat: 'qi', dc: 'legendary' }, win: () => { setForm('lich'); add('charm', -20); learn('necromancy'); }, lose: () => { health(-30); sicken('soul rot', 25); }, ai: 8, risk: 4 },
      { label: 'Stay alive and mortal', info: 'Refuse', win: () => remember('You refuse to become a lich.') },
    ],
  },
  {
    id: 'paladins', age: [60, 99999], repeat: true, gap: 25, sprite: 'crane', when: S => S.form === 'lich',
    title: 'Paladins at the crypt',
    text: 'Holy warriors with plasma halberds storm your tower.',
    choices: [{ label: 'Raise the dead', info: 'Qi roll', check: { stat: 'qi', dc: 'hard' }, win: () => { jade(50); add('qi', 3); }, lose: () => health(-40, 'Holy fire scorches your bones.'), risk: 3 }],
  },
  // ---- mad scientist ----
  {
    id: 'midnight_experiment', age: [15, 99999], repeat: true, gap: 3, sprite: 'scientist', when: S => S.path === 'scientist',
    title: 'Midnight experiment',
    text: 'Sparks fly as you splice a frog with a quantum battery.',
    choices: [
      { label: 'Push the voltage', info: '+Mind, jade', check: { stat: 'mind', dc: 'medium' }, win: () => { add('mind', 3); jade(10); }, lose: () => health(-8, 'It explodes.'), ai: 2 },
      { label: 'Write up your notes', info: '+Mind', win: () => add('mind', 1) },
    ],
  },
  {
    id: 'implant', age: [18, 99999], repeat: true, gap: 4, sprite: 'scientist',
    when: S => S.path === 'scientist' && S.rank < PATHS.scientist.ranks.length - 1 && S.stats.mind >= 18 + S.rank * 15,
    title: 'The next implant',
    text: S => `Your lab has built a ${nextRank(S).toLowerCase()}. Installing it costs 40 jade.`,
    choices: [
      { label: 'Install it · 40 jade', info: 'Fail: rejection', need: S => S.jade >= 40, check: S => ({ stat: 'mind', dc: TIER[S.rank] }),
        win: () => { jade(-40); advance(); add('body', 5); add('charm', -2); }, lose: () => { jade(-40); sicken('implant rejection', 8); }, ai: 6, risk: 2 },
      { label: 'Not yet', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'upload', age: [50, 99999], sprite: 'scientist', when: S => S.path === 'scientist' && S.rank >= 3 && S.form === 'human',
    title: 'Upload your mind',
    text: 'The city grid can hold a copy of you, free of flesh. If the copy survives.',
    choices: [
      { label: 'Upload', info: '+600 years as a digital ghost', check: { stat: 'mind', dc: 'legendary' }, win: () => setForm('digital'), lose: () => { health(-40); sicken('neural burn', 20); }, ai: 8, risk: 4 },
      { label: 'Stay in your body', info: 'Refuse', win: () => remember('You choose to stay in your body.') },
    ],
  },
  {
    id: 'data_storm', age: [60, 99999], repeat: true, gap: 20, sprite: 'drone', when: S => S.form === 'digital',
    title: 'Data storm',
    text: 'A virus storm tears through the city grid where you live.',
    choices: [{ label: 'Firewall yourself', info: 'Mind roll', check: { stat: 'mind', dc: 'hard' }, win: () => add('mind', 3), lose: () => health(-30, 'Corruption eats part of you.'), risk: 3 }],
  },
  // ---- ending for the very long-lived ----
  {
    id: 'ascension', age: [300, 99999], sprite: 'orb', when: S => lifespan(S) >= 1000,
    title: 'The gate of heaven',
    text: 'After centuries, a gate of light opens above the neon clouds.',
    choices: [
      { label: 'Ascend', info: 'End this life in glory', win: () => end('You ascended beyond the world.'), ai: 0.5 },
      { label: 'Stay among mortals', info: 'Keep living', win: () => remember('You turn away from heaven to stay in the world.') },
    ],
  },
];

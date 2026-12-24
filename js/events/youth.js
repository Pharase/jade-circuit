// Life events from 13 to about 30, including choosing your path.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, has, loot, setPath, learn } from '../status.js';

export default [
  {
    id: 'coming_of_age', age: [15, 17], weight: 9999, sprite: 'orb',
    title: 'Coming of age',
    text: 'You are fifteen. Three roads leave the village, and one stays.',
    choices: [
      { label: 'Climb to the Azure Sword Sect', info: 'Kung fu path, long life', check: { stat: 'body', dc: 'medium' },
        win: () => { setPath('cultivator'); learn('ironBody'); }, lose: () => { add('body', 2); say('The sect turns you away this time.'); }, ai: 3 },
      { label: 'Sit the Starfall Academy exam', info: 'Wizard path, maybe lich', check: { stat: 'mind', dc: 'medium' },
        win: () => { setPath('wizard'); learn('arcaneSight'); }, lose: () => { add('mind', 2); say('The academy rejects your essay.'); }, ai: 3 },
      { label: "Talk into Doctor Hex's lab", info: 'Mad scientist path, cyber body', check: { stat: 'charm', dc: 'medium' },
        win: () => { setPath('scientist'); learn('hackDeck'); }, lose: () => { add('charm', 1); say('The lab door stays shut.'); }, ai: 3 },
      { label: 'Stay and learn a trade', info: 'Mortal life, steady jade', win: () => { flag('job', 'Merchant'); flag('jobPay', 4); remember('You open a noodle and chip stall.'); } },
    ],
  },
  {
    id: 'late_master', age: [18, 32], sprite: 'master', when: S => S.path === 'mortal',
    title: 'A second chance',
    text: 'The wandering master from your childhood returns. “It is not too late.”',
    choices: [
      { label: 'Train with him', info: 'Kung fu path', check: { stat: 'qi', dc: 'hard' }, win: () => setPath('cultivator'), lose: () => add('qi', 2), ai: 2 },
      { label: 'Keep your quiet life', info: 'Stay mortal', win: () => add('charm', 1) },
    ],
  },
  {
    id: 'tournament', age: [16, 40], repeat: true, gap: 6, sprite: 'crane',
    title: 'Jade City tournament',
    text: 'Fighters from every sect and street gang gather under the holo banners.',
    choices: [
      { label: 'Enter the ring', info: 'Fame and jade, or injury', check: { stat: 'body', dc: 'heroic' }, win: () => { jade(40); add('charm', 5); remember('You win the Jade City tournament.'); }, lose: () => health(-15, 'You are knocked out in the third round.'), ai: 3, risk: 2 },
      { label: 'Watch from the stands', info: '+Mind', win: () => add('mind', 1) },
    ],
  },
  {
    id: 'bandits', age: [13, 50], repeat: true, gap: 8, sprite: 'bandit',
    title: 'Bandits on the mountain road',
    text: 'Masked bandits step out of the reeds. “Your jade, or your life.”',
    choices: [
      { label: 'Fight', info: 'Jade and loot, or wounds', check: { stat: 'body', dc: 'medium' }, win: () => { jade(15); loot(); }, lose: () => health(-20, 'They beat you and take what they can.'), ai: 2, risk: 2 },
      { label: 'Pay 10 jade', info: 'Safe', need: S => S.jade >= 10, win: () => jade(-10) },
      { label: 'Vanish into the mist', info: 'Qi escape', check: { stat: 'qi', dc: 'easy' }, win: () => say('You slip away.'), lose: () => { jade(-Math.ceil(G.S.jade / 2)); say('They catch you and empty your purse.'); } },
    ],
  },
  {
    id: 'lantern_festival', age: [16, 32], sprite: 'villager', when: S => !S.flags.partner,
    title: 'The lantern festival',
    text: 'Someone smiles at you across the river of floating lanterns.',
    choices: [
      { label: 'Write them a poem', info: 'Love, +Charm', check: { stat: 'charm', dc: 'medium' }, win: () => { flag('partner'); add('charm', 3); remember('You fall in love at the lantern festival.'); }, lose: () => add('charm', -1), ai: 2 },
      { label: 'Keep training', info: '+Qi', win: () => add('qi', 2) },
    ],
  },
  {
    id: 'rival', age: [18, 45], sprite: 'crane',
    title: 'A rival’s challenge',
    text: 'A chrome-visored rival plants a blade in the dirt before you.',
    choices: [
      { label: 'Accept the duel', info: 'Maybe learn Sword Heart', check: { stat: 'body', dc: 'hard' }, win: () => { add('charm', 3); jade(10); if (Math.random() < 0.4) learn('swordHeart'); }, lose: () => { health(-25); if (Math.random() < 0.5) sicken('old sword wound', 5); }, ai: 2, risk: 3 },
      { label: 'Decline', info: '-Charm', win: () => add('charm', -2) },
    ],
  },
  {
    id: 'lab_accident', age: [16, 45], sprite: 'scientist', when: S => S.flags.chip || S.path === 'scientist',
    title: 'The experiment glows',
    text: 'A canister of nanites starts to boil and glow violet.',
    choices: [
      { label: 'Contain it', info: 'Learn Nano Reflex, or radiation', check: { stat: 'mind', dc: 'hard' }, win: () => { add('mind', 5); learn('nanoReflex'); }, lose: () => sicken('radiation sickness', 12), ai: 3, risk: 3 },
      { label: 'Run', info: 'Safe', win: () => say('The lab is a crater, but you are fine.') },
    ],
  },
  {
    id: 'silver_tongue', age: [16, 60], sprite: 'villager',
    title: 'The teahouse storyteller',
    text: 'A famous storyteller offers to teach you the art of the tongue.',
    choices: [
      { label: 'Learn from them', info: 'Learn Silver Tongue', check: { stat: 'charm', dc: 'hard' }, win: () => learn('silverTongue'), lose: () => add('charm', 1), ai: 2 },
      { label: 'Just listen', info: '+Mind', win: () => add('mind', 1) },
    ],
  },
];

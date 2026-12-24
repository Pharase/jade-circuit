// Life events for the grown-up years, roughly 22 to 70.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, has, loot, learn } from '../status.js';

export default [
  {
    id: 'wedding', age: [20, 50], sprite: 'villager', when: S => S.flags.partner && !S.flags.married,
    title: 'Red lanterns',
    text: 'Your love asks you to light the wedding lanterns together.',
    choices: [
      { label: 'Marry', info: '+Charm, a family', win: () => { flag('married'); add('charm', 5); health(10); remember('You marry under red lanterns and neon rain.'); }, ai: 3 },
      { label: 'Not yet', info: 'Keep your freedom', win: () => add('qi', 1) },
    ],
  },
  {
    id: 'heir', age: [22, 55], sprite: 'orb', when: S => S.flags.married && !S.flags.heir,
    title: 'A child is born',
    text: 'A small voice cries out in the night. Your family grows.',
    choices: [{ label: 'Hold your child', info: 'Joy', win: () => { flag('heir'); health(10); remember('Your first child is born.'); } }],
  },
  {
    id: 'plague', age: [18, 200], repeat: true, gap: 15, sprite: 'orb',
    title: 'The grey plague',
    text: 'A grey cough spreads through the lower city. The clinics are full.',
    choices: [
      { label: 'Endure it', info: 'Fail: lose years', check: { stat: 'body', dc: 'hard' }, win: () => add('body', 2), lose: () => { health(-20); sicken('grey plague', 15); }, risk: 4 },
      { label: 'Flee to the mountains', info: 'Qi roll', check: { stat: 'qi', dc: 'medium' }, win: () => say('The mountain air keeps you well.'), lose: () => sicken('grey plague', 10), risk: 3 },
      { label: 'Buy a cure · 30 jade', info: 'Safe', need: S => S.jade >= 30, win: () => jade(-30) },
    ],
  },
  {
    id: 'venture', age: [24, 70], repeat: true, gap: 10, sprite: 'villager',
    title: 'A merchant’s venture',
    text: 'A merchant wants partners for a caravan of cyber-silk to the western deserts.',
    choices: [
      { label: 'Invest 20 jade', info: 'Triple it, or lose it', need: S => S.jade >= 20, check: { stat: 'mind', dc: 'medium' }, win: () => jade(40), lose: () => { jade(-20); say('The caravan never returns.'); }, ai: 3, risk: 1.5 },
      { label: 'Pass', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'jiangshi_rising', age: [22, 400], repeat: true, gap: 12, sprite: 'jiangshi',
    title: 'Jiangshi in the cemetery',
    text: 'Hopping corpses with glowing talismans pour out of the old cemetery.',
    choices: [
      { label: 'Seal them', info: 'Jade and fame, or wounds', check: { stat: 'qi', dc: 'hard' }, win: () => { add('qi', 4); jade(25); add('charm', 2); }, lose: () => health(-25, 'A jiangshi bites deep.'), ai: 2, risk: 2.5 },
      { label: 'Bar your door', info: 'Safe', win: () => say('You wait out the night.') },
    ],
  },
  {
    id: 'assassin', age: [22, 400], repeat: true, gap: 14, sprite: 'crane', when: S => S.path === 'scientist' || S.flags.chip,
    title: 'A corporate assassin',
    text: 'A crane-masked assassin from the Zaibatsu has come for your research.',
    choices: [
      { label: 'Fight', info: 'Body roll', check: { stat: 'body', dc: 'hard' }, win: () => { jade(30); loot(); }, lose: () => health(-35, 'The blade finds you.'), ai: 2, risk: 3 },
      { label: 'Hack their visor', info: 'Mind roll', check: { stat: 'mind', dc: 'hard' }, win: () => { add('mind', 3); jade(20); }, lose: () => health(-30, 'Your hack fails.'), ai: 2, risk: 3 },
    ],
  },
  {
    id: 'inheritance', age: [30, 60], sprite: 'orb', when: S => S.flags.noble,
    title: 'The family estate',
    text: 'Your parents pass on, and the noble estate comes to you.',
    choices: [{ label: 'Accept it', info: '+80 jade', win: () => { jade(80); remember('You inherit the family estate.'); } }],
  },
  {
    id: 'disciple', age: [35, 900], repeat: true, gap: 20, sprite: 'villager',
    title: 'A disciple at the gate',
    text: 'A young one kneels in the rain and asks to learn from you.',
    choices: [
      { label: 'Teach them', info: '+Charm', check: { stat: 'charm', dc: 'medium' }, win: () => { add('charm', 4); remember('You take on a disciple.'); }, lose: () => say('They give up after a week.'), ai: 2 },
      { label: 'Send them away', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'dice_den', age: [18, 9999], repeat: true, gap: 8, sprite: 'market',
    title: 'The dice den',
    text: 'Down a neon alley, a crowd shouts over a table of tumbling dice.',
    choices: [
      { label: 'Bet 10 jade', info: 'Pure luck: double or lose', need: S => S.jade >= 10, check: { dc: 'medium' }, win: () => jade(10), lose: () => jade(-10), ai: 1, risk: 1 },
      { label: 'Walk away', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'drone_raid', age: [20, 9999], repeat: true, gap: 11, sprite: 'drone',
    title: 'Drone raid',
    text: 'Temple security drones sweep your street, scanning faces.',
    choices: [
      { label: 'Smash them', info: 'Body roll', check: { stat: 'body', dc: 'hard' }, win: () => { jade(15); loot(); }, lose: () => health(-20, 'Their beads cut you.'), ai: 1.5, risk: 2 },
      { label: 'Blend into the crowd', info: 'Charm roll', check: { stat: 'charm', dc: 'medium' }, win: () => say('They pass you by.'), lose: () => health(-10, 'A drone clips you.') },
    ],
  },
  {
    id: 'hermit', age: [28, 120], sprite: 'master',
    title: 'The hermit of Cloud Peak',
    text: 'A hermit breathing in rhythm with the waterfall offers to teach you.',
    choices: [
      { label: 'Learn his breathing', info: 'Learn Turtle Breathing (+10 years)', check: { stat: 'qi', dc: 'medium' }, win: () => learn('turtleBreath'), lose: () => add('qi', 1), ai: 4 },
      { label: 'Climb back down', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'rooftop_fall', age: [18, 75], repeat: true, gap: 12, sprite: 'orb',
    title: 'A slip on wet tiles',
    text: 'You slip while running across wet temple roofs.',
    choices: [
      { label: 'Catch yourself', info: 'Fail: a lasting injury', check: { stat: 'body', dc: 'medium' }, win: () => add('body', 1), lose: () => { health(-15); sicken('bad knee', 3); }, risk: 2 },
    ],
  },
  {
    id: 'night_market', age: [4, 9999], repeat: true, gap: 4, sprite: 'market', weight: 1.2,
    title: 'Night market',
    text: 'A lantern cart sells charms, pills and black-market chips.',
    shop: true,
  },
];

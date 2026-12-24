// Life events for old age, from 60 on.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, has, moreYears, decay } from '../status.js';

export default [
  {
    id: 'aching_bones', age: [60, 9999], repeat: true, gap: 4, sprite: 'orb', when: () => decay() > 0,
    title: 'Aching bones',
    text: 'The cold rain gets into your bones these days.',
    choices: [
      { label: 'Morning exercises', info: 'Body roll for health', check: { stat: 'body', dc: 'medium' }, win: () => health(10), lose: () => health(-10, 'Your back gives out for a week.'), ai: 1, risk: 1 },
      { label: 'Rest by the stove', info: 'A little health', win: () => health(3) },
    ],
  },
  {
    id: 'grandchildren', age: [55, 120], sprite: 'villager', when: S => S.flags.heir,
    title: 'Grandchildren',
    text: 'Small hands pull at your sleeves, begging for a story about the old days.',
    choices: [{ label: 'Tell them a story', info: 'Joy', win: () => { health(10); add('charm', 2); remember('You meet your grandchildren.'); } }],
  },
  {
    id: 'memoir', age: [60, 9999], sprite: 'orb',
    title: 'Your memoir',
    text: 'A publisher in the upper city wants the story of your life.',
    choices: [
      { label: 'Write it', info: 'Mind roll for jade', check: { stat: 'mind', dc: 'medium' }, win: () => { jade(30); remember('Your memoir becomes a bestseller.'); }, lose: () => say('Nobody buys it.') },
      { label: 'Keep your secrets', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'immortal_peach', age: [50, 9999], repeat: true, gap: 30, sprite: 'orb',
    title: 'The Peach of Ten Thousand Years',
    text: 'Rumor says a peach of long life ripens in a garden guarded by spirits.',
    choices: [
      { label: 'Seek it', info: '+25 years, or injury', check: { stat: 'qi', dc: 'heroic' }, win: () => moreYears(25, 'You eat the peach of ten thousand years. +25 years.'), lose: () => health(-20, 'The garden spirits drive you off.'), ai: 5, risk: 2 },
      { label: 'Ignore the rumor', info: 'Nothing', win: () => {} },
    ],
  },
  {
    id: 'last_stand', age: [65, 9999], repeat: true, gap: 25, sprite: 'boss',
    title: 'The Warden of the Ninth Gate',
    text: 'A towering warden marches on the village where you live.',
    choices: [
      { label: 'Face him', info: 'Legend, or grave wounds', check: { stat: 'body', dc: 'heroic' }, win: () => { add('charm', 10); jade(60); remember('You defeat the Warden of the Ninth Gate.'); }, lose: () => health(-40, 'The warden crushes you.'), ai: 3, risk: 4 },
      { label: 'Rally the young ones', info: 'Charm roll', check: { stat: 'charm', dc: 'medium' }, win: () => say('The village drives him off together.'), lose: () => health(-15, 'The village burns.') },
    ],
  },
];

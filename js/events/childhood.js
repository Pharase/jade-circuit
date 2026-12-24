// Life events from birth to age 12.
// Event fields: id, title, text, age [min, max], weight, sprite, when(S), repeat, gap, choices.
// Choice fields: label, info, check { stat, dc }, need(S), win(v), lose(v), ai, risk.
import { G, remember, say } from '../state.js';
import { add, health, jade, sicken, flag, has, loot } from '../status.js';

export default [
  {
    id: 'birth', age: [0, 0.6], weight: 9999, sprite: 'orb',
    title: 'Born under the jade moon',
    text: S => `Rain hums on neon tiles as ${S.name} takes a first breath. Fate rolls the dice for your family.`,
    choices: [{
      label: 'Take your first breath', info: 'High rolls mean a richer house', check: { dc: 'medium' },
      win: v => { flag('noble'); jade(30); add('mind', 3); add('charm', 2); remember('You are born into a noble house of the upper city.'); },
      lose: v => { flag('poor'); add('body', 3); add('qi', 1); remember('You are born to rice farmers under the city wall.'); },
    }],
  },
  {
    id: 'first_steps', age: [1, 2.5], sprite: 'orb',
    title: 'First steps',
    text: 'You pull yourself up and wobble across the room. Three things catch your eye.',
    choices: [
      { label: 'Toddle to the sword rack', info: '+Body', check: { stat: 'body', dc: 'easy' }, win: () => add('body', 3), lose: () => health(-5, 'You bump your head on the rack.') },
      { label: 'Toddle to the scrolls', info: '+Mind', check: { stat: 'mind', dc: 'easy' }, win: () => add('mind', 3), lose: () => say('You chew on a scroll instead.') },
      { label: 'Toddle to the glowing chip', info: '+Mind, a strange future', check: { stat: 'mind', dc: 'easy' }, win: () => { flag('chip'); add('mind', 2); remember('You find a humming data chip and refuse to let go of it.'); }, lose: () => health(-3, 'The chip gives you a tiny shock.') },
    ],
  },
  {
    id: 'spirit_fever', age: [2, 9], sprite: 'orb',
    title: 'Spirit fever',
    text: 'A burning fever comes with the monsoon. The herbalist shakes their head.',
    choices: [
      { label: 'Fight it off', info: 'Fail: a lasting sickness', check: { stat: 'body', dc: 'medium' }, win: () => { add('body', 2); say('You sweat the fever out.'); }, lose: () => { health(-15); sicken('weak lungs', 8); }, risk: 3 },
      { label: 'Drink bitter tea · 5 jade', info: 'Safe, costs jade', need: S => S.jade >= 5, win: () => { jade(-5); health(-5, 'The tea is foul, but it works.'); } },
    ],
  },
  {
    id: 'wandering_master', age: [5, 12], sprite: 'master',
    title: 'A wandering master watches',
    text: 'An old man in an orange robe stops to watch you play at fighting with a stick.',
    choices: [
      { label: 'Show him your stance', info: '+Qi, talent', check: { stat: 'qi', dc: 'medium' }, win: () => { flag('talent'); add('qi', 8); remember('A wandering master sees talent in you.'); }, lose: () => { add('charm', 1); say('He smiles and walks on.'); }, ai: 3 },
      { label: 'Hide behind the well', info: 'Nothing happens', win: () => say('He laughs and leaves a sweet bun.') },
    ],
  },
  {
    id: 'bully', age: [6, 12], sprite: 'villager',
    title: 'Mud and pride',
    text: "The magistrate's son shoves you into the mud in front of everyone.",
    choices: [
      { label: 'Push back', info: '+Body or a bruise', check: { stat: 'body', dc: 'medium' }, win: () => { add('body', 2); add('charm', 1); }, lose: () => health(-10, 'You lose the scuffle.') },
      { label: 'Talk your way out', info: '+Charm', check: { stat: 'charm', dc: 'medium' }, win: () => add('charm', 3), lose: () => add('charm', -1) },
      { label: 'Walk away', info: '+Mind', win: () => add('mind', 1) },
    ],
  },
  {
    id: 'fox_riddle', age: [5, 12], sprite: 'orb',
    title: 'The fox spirit’s riddle',
    text: 'A nine-tailed fox with LED eyes blocks the bamboo path. “Answer, little one.”',
    choices: [
      { label: 'Answer the riddle', info: 'Fail: a curse', check: { stat: 'mind', dc: 'hard' }, win: () => { add('qi', 5); add('mind', 3); loot(); }, lose: () => sicken('fox curse', 5), ai: 2, risk: 2 },
      { label: 'Run home', info: 'Safe', win: () => say('You run all the way home.') },
    ],
  },
  {
    id: 'village_school', age: [6, 12], sprite: 'orb',
    title: 'The village school exam',
    text: 'The teacher holds up a scroll of characters and a cracked tablet of code.',
    choices: [
      { label: 'Sit the exam', info: '+Mind', check: { stat: 'mind', dc: 'medium' }, win: () => { add('mind', 5); flag('school'); remember('You top the village school exam.'); }, lose: () => add('mind', 1) },
      { label: 'Skip and climb trees', info: '+Body', win: () => add('body', 2) },
    ],
  },
  {
    id: 'fallen_drone', age: [6, 12], sprite: 'drone',
    title: 'A drone in the rice field',
    text: 'A broken courier drone sputters in the mud, its belly full of parts.',
    choices: [
      { label: 'Repair it', info: '+Mind, jade', check: { stat: 'mind', dc: 'hard' }, win: () => { flag('chip'); add('mind', 4); jade(10); }, lose: () => health(-5, 'It zaps you.') },
      { label: 'Sell it for scrap', info: '+8 jade', win: () => jade(8) },
    ],
  },
];

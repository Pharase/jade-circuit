// Techniques you can learn. Each adds to the roll for one or more stats,
// and some add lifespan. Events teach them with learn('id').
// To add a skill: add an entry, then teach it in an event.
export const SKILLS = {
  ironBody: { name: 'Iron Body', desc: '+2 to Body rolls', bonus: { body: 2 } },
  flowingPalm: { name: 'Flowing Palm', desc: '+2 to Body and Qi rolls', bonus: { body: 2, qi: 2 } },
  turtleBreath: { name: 'Turtle Breathing', desc: '+10 years of life', years: 10 },
  arcaneSight: { name: 'Arcane Sight', desc: '+2 to Mind and Qi rolls', bonus: { mind: 2, qi: 2 } },
  necromancy: { name: 'Necromancy', desc: '+3 to Qi rolls', bonus: { qi: 3 } },
  silverTongue: { name: 'Silver Tongue', desc: '+3 to Charm rolls', bonus: { charm: 3 } },
  hackDeck: { name: 'Neural Hack', desc: '+3 to Mind rolls', bonus: { mind: 3 } },
  nanoReflex: { name: 'Nano Reflex', desc: '+1 to every roll', bonus: { body: 1, mind: 1, qi: 1, charm: 1 } },
  swordHeart: { name: 'Sword Heart', desc: '+3 to Body rolls', bonus: { body: 3 } },
};

export const skillBonus = (S, stat) => S.skills.reduce((s, id) => s + (SKILLS[id]?.bonus?.[stat] || 0), 0);
export const skillYears = S => S.skills.reduce((s, id) => s + (SKILLS[id]?.years || 0), 0);

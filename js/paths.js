// Life paths. Each path can stretch the lifespan and gives a title.
//   ranks: names of each step on the path
//   years(rank): lifespan added at that rank
//   decay(rank): how fast old age wears the body (1 = mortal pace, 0 = never)
// To add a path: add an entry and events that call setPath() and advance() (events/paths.js).
export const PATHS = {
  mortal: {
    name: 'Mortal', ranks: ['Commoner'],
    years: () => 0, decay: () => 1,
  },
  cultivator: {
    name: 'Martial cultivator',
    ranks: ['Outer disciple', 'Qi Gathering', 'Foundation', 'Golden Core', 'Nascent Soul', 'Void Sovereign'],
    years: r => [0, 20, 80, 300, 1000, 5000][r] || 0,
    decay: r => [1, 0.7, 0.4, 0.15, 0, 0][r] ?? 0,
  },
  wizard: {
    name: 'Wizard',
    ranks: ['Apprentice', 'First Circle', 'Second Circle', 'Third Circle', 'Archmage'],
    years: r => [0, 10, 20, 40, 80][r] || 0,
    decay: r => [1, 0.9, 0.8, 0.7, 0.5][r] ?? 0.5,
  },
  scientist: {
    name: 'Mad scientist',
    ranks: ['Lab assistant', 'Cyber heart', 'Nano blood', 'Chrome spine', 'Synthetic brain'],
    years: r => [0, 15, 35, 60, 100][r] || 0,
    decay: r => [1, 0.8, 0.6, 0.45, 0.3][r] ?? 0.3,
  },
};

// Forms you can become. They replace the body's limits.
//   years: lifespan added, decay: old-age wear, sprite: how you look
export const FORMS = {
  human: { name: 'Human', years: 0, decay: 1, sprite: null },
  lich: { name: 'Lich', years: 2000, decay: 0, sprite: 'lich' },
  digital: { name: 'Digital ghost', years: 600, decay: 0, sprite: 'digital' },
  immortal: { name: 'Immortal', years: 0, decay: 0, sprite: 'immortal' },
};

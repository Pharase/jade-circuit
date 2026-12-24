# Jade Circuit

A pixel-art life game set in a rainy wuxia world lit by cyberpunk neon. You are
born, you grow up, and you age as time passes. Life events arrive as choices, and
a die roll settles each one. A strong, healthy mortal can reach 120. Sickness takes
years away. The paths of the martial cultivator, the wizard and the mad scientist
can stretch a life far beyond that, and some lives end as a lich, a digital ghost
or an immortal.

## Play

- Choices show the stat they use, the number you need and your chance.
- Your roll is the die plus your stat bonus (stat ÷ 10) plus skill bonuses.
- Spend jade to grow the fate die from d6 up to d100.
- Tap an item before a choice to use it on that roll. Lotus Elixir cures a sickness at once.
- Auto decide lets your character choose alone. Speed goes up to 4x.

## Run it locally

It uses ES modules, so open it through a local web server, not by double-clicking:

```
npx serve .
```

Or use the Live Server extension in VS Code and open `index.html`.

## Files

| File | What it holds |
| --- | --- |
| `index.html`, `css/style.css` | Page layout and style, including the phone layout |
| `js/main.js` | Entry point |
| `js/config.js` | Numbers: time per year, lifespan, dice, costs, difficulty targets |
| `js/state.js` | The shared state `G` and the saved life `G.S` |
| `js/status.js` | Stats, health, sickness, lifespan, paths, forms, aging and death |
| `js/paths.js` | Life paths and their ranks, and forms like lich |
| `js/skills.js` | Techniques that add to rolls or add years |
| `js/items.js` | Items and how each changes a roll |
| `js/dice.js` | Exact odds and the actual roll |
| `js/map.js` | The road of life: when events come and which one |
| `js/events/*.js` | Life events: `childhood`, `youth`, `adult`, `elder`, `paths` |
| `js/ai.js` | Auto decide |
| `js/sprites.js` | Pixel sprites as letter grids, for every life stage, form and person |
| `js/scenery.js`, `js/actors.js`, `js/diceview.js`, `js/effects.js` | Drawing |
| `js/game.js` | Time, events, rolls and the frame loop |
| `js/ui.js` | The panels and buttons below the canvas |

## Adding things

**An event:** add an object to a file in `js/events/`:

```js
{
  id: 'river_spirit', age: [10, 60], repeat: true, gap: 10, sprite: 'orb',
  title: 'A river spirit', text: 'A spirit rises from the canal.',
  when: S => S.stats.qi > 20,
  choices: [
    { label: 'Bargain', info: '+Qi', check: { stat: 'qi', dc: 'hard' },
      win: () => add('qi', 5), lose: () => health(-10, 'It drags you under.') },
    { label: 'Walk on', win: () => {} },
  ],
}
```

Helpers from `status.js`: `add`, `health`, `jade`, `sicken`, `cure`, `flag`, `has`,
`setPath`, `advance`, `learn`, `setForm`, `moreYears`, `loot`, `end`.

**A path:** add it to `PATHS` in `js/paths.js`, then events that call `setPath('id')` and `advance()`.

**A skill:** add it to `SKILLS` in `js/skills.js` and teach it with `learn('id')`.

**An item:** add it to `ITEMS` in `js/items.js`.

**A sprite:** add a letter grid to `SPRITES` in `js/sprites.js` and use its name as an event's `sprite`.

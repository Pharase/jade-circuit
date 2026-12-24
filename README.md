# Jade Circuit

An auto-running pixel-art wuxia game with a cyberpunk edge. The wanderer runs on
alone; every fight, shrine, chest and market is a choice settled by a die roll.
The die grows from d6 to d100, and items bend the result.

## Run it

The game uses ES modules, so open it through a local web server, not by double-clicking:

```
npx serve .
```

Or use the Live Server extension in VS Code and open `index.html`.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page layout |
| `css/style.css` | Page style (pixel fonts, buttons, panels) |
| `js/main.js` | Entry point: wires the page and starts the loop |
| `js/config.js` | Numbers: world size, dice, costs, stage scaling, starting bag |
| `js/state.js` | The shared game state `G` and the saved run `G.S` |
| `js/status.js` | HP, healing, jade, loot, hits on foes, death |
| `js/dice.js` | Exact odds and the actual roll |
| `js/items.js` | Items and how each changes a roll |
| `js/skills.js` | Fight moves (Strike, Qi Burst, Parry, Slip away) |
| `js/events.js` | Encounter types: fight, shrine, chest, market |
| `js/foes.js` | Foes and the boss |
| `js/map.js` | Stages, bosses and which encounter comes next |
| `js/ai.js` | Auto decide |
| `js/sprites.js` | Pixel sprites as letter grids, plus the palette |
| `js/scenery.js` | Sky, moon, hills, skyline, bamboo, road, rain |
| `js/actors.js` | Drawing the hero and the encounter on the road |
| `js/diceview.js` | Drawing the die and the roll result |
| `js/effects.js` | Sparks and floating numbers |
| `js/game.js` | Game flow and the frame loop |
| `js/ui.js` | Buttons, stats and the log below the canvas |

## Adding things

**A skill:** add an entry to `SKILLS` in `js/skills.js` with `target`, `win`, `lose`,
`score` and `info`. It shows up in every fight.

**An item:** add an entry to `ITEMS` in `js/items.js`. A roll item gives `value(raw, n)`
and `note(...)`; set `rolls: 2` to throw two dice. An instant item sets `instant: true`
and `use()`. Give it a starting count in `START.bag` in `js/config.js`.

**A foe:** draw a sprite in `js/sprites.js` (one letter per pixel, colours from the
palette), then add an entry to `FOES` in `js/foes.js`. Optional `mult`, `bob` and `extra`.

**An event:** add an entry to `EVENTS` in `js/events.js` with `weight`, `sprite`,
`create(stage)` and `actions(e)`. An action with `T: 0` needs no roll.

**Balance:** change the numbers in `BAL`, `DICE` and `DIE_COST` in `js/config.js`.

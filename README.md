# Jade Circuit

A pixel-art life game set in a rainy wuxia world lit by cyberpunk neon. You are
born, you grow up, and you age as time passes. Life events arrive as choices, and
a die roll settles each one. A strong, healthy mortal can reach 120. Sickness takes
years away. The paths of the martial cultivator, the wizard and the mad scientist
can stretch a life far beyond that, and some lives end as a lich, a digital ghost
or an immortal.

## Play

- The title page lets you pick a name, a species (human, fox-kin, dragon-blooded, spirit-born, synth-born) and the language (English or ไทย).
- Your life saves itself every year. Continue it from the title page.

- Choices show the stat they use, the number you need and your chance.
- Your roll is the die plus your stat bonus (stat ÷ 10) plus skill bonuses.
- Spend jade to grow the fate die: d6, d8, d10, d12, d20, d40, d60, d80, d100.
- Tap an item before a choice to use it on that roll. Lotus Elixir cures a sickness at once.
- Auto decide lets your character choose alone. Speed goes 1x, 2x, 4x, 10x and 20x.
- Each path has a main quest. Events that move it forward come more often.
- Pick a training focus to grow one stat each year.
- Train martial arts up to level 5 and equip weapons for bigger rolls.
- Failed rolls, betrayals and dark choices fill the corruption meter. When it is full, your heart shatters and you may fall to the demonic path.
- Jobs and paths pay jade each year, living costs take some back, and the bank pays 5% a year.
- Achievements carry over across every life. The in-game guide explains it all.

## Version

The version shows in the bottom left corner of the screen. It lives in `VERSION` at the top of `js/config.js` (and in `package.json`); raise it with each release. Current: 1.11.0.

## Screen layout

Everything fits on one screen with no page scrolling: a slim top bar (name, age, health, jade), the scene, one fixed panel, and a bottom nav bar with Play, World, Me, Bag, Work and Fate, and a menu button at the top right for the guide, achievements, language, full screen and the title page. Only the panel you pick is shown. On wide screens and phones held sideways the panel sits beside the scene.

## No scrolling

No screen scrolls. Long lists (choices, inventory, arts, achievements, the guide, the life story) split into pages with ‹ › buttons sized to your screen (`js/pager.js`). Answer choices show as one column. The quest starts collapsed; tap it for the goal. The active quest also shows in the corner of the scene.

## Event scenes

Big life moments get a staged scene instead of the running road, and life-changing results play a short cutscene with a title card: choosing a path, breakthroughs, new forms, species changes, promotions, a wedding, a child, falling to the demonic path, defeating the Dark Lord (`js/cutscene.js`). Tap the scene to skip.

## On a phone

Open the game in your phone's browser and choose Add to Home Screen. It then opens full screen like an app, with its own icon (`manifest.webmanifest`, `icons/`). While Auto is on, the screen stays awake where the browser allows it, and rolls give a short buzz on phones that support it.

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
| `js/i18n.js` | English and Thai text for the page, plus the guide |
| `js/save.js` | Saving the life and achievements in the browser |
| `js/species.js` | Species and their lifespans |
| `js/weapons.js` | Weapons and their roll bonuses |
| `js/money.js` | Jobs, yearly income, living costs and the bank |
| `js/quests.js` | Main quest goals for each path |
| `js/achievements.js` | Achievements |
| `js/config.js` | Numbers: time per year, lifespan, dice, costs, difficulty targets |
| `js/state.js` | The shared state `G` and the saved life `G.S` |
| `js/status.js` | Stats, health, sickness, lifespan, paths, forms, aging and death |
| `js/paths.js` | Life paths and their ranks, and forms like lich |
| `js/skills.js` | Martial arts with levels: roll bonuses, years, corruption |
| `js/items.js` | Items and how each changes a roll |
| `js/dice.js` | Exact odds and the actual roll |
| `js/map.js` | The road of life: when events come and which one, NPC visits and travel |
| `js/world.js` | 54 places in 10 regions (villages, the capital, ten sects, forests, peaks, the neon city, coast, desert, haunted lands, the Dark Lord's castle, heaven), each with its look and its NPC |
| `js/dialogue.js` | NPC conversations: topics with 3 to 5 replies, typed answers matched by English and Thai keywords, riddles, and each NPC's memory and friendship |
| `js/inventory.js` | The pack: potions, armor and charms that add to rolls, and treasures to sell |
| `js/jobs.js` | 17 occupations with four ranks, pay, main stat and where they are offered |
| `js/events/work.js` | Job board, a hard day at work, and promotion reviews |
| `js/curses.js` | The curses: what each one does and how long it stays |
| `js/events/curses.js` | Witches, cursed relics, heaven's punishment and exorcist monks |
| `js/events/undead.js` | Jiangshi, the lotus rebirth back to a human body, and the weight of endless years |
| `js/dreams.js` | Dreams and the spirit stat: ambitions that add years, and the will to live |
| `js/events/dreams.js` | New dreams, old friends and grey days |
| `js/market.js` | Markets by region, the black market and what auto buys |
| `js/rivals.js` | Three rivals who grow up alongside you, choose paths and can die |
| `js/events/world.js` | Monsters near cities, village raids, auctions, rival duels and funerals |
| `js/habits.js` | Habits (manual or auto per kind of decision) and a personality that learns from your choices |
| `js/talks.js` | NPC conversation trees: two answers a step, three steps deep, 8 or more endings each |
| `js/outfit.js` | The hero's clothes, skin and marks, following job, path, blood, cyber parts and curses |
| `js/events/kin.js` | Bloodline teachers for every kind of being, and sect elders who take in late cultivators |
| `js/events/monster.js` | Vampire, werewolf and beast demon transformations, and their life events |
| `js/events/change.js` | Rare events that change your species during a life |
| `js/longevity.js` | Ways you choose to extend your life: cyborg surgery, secluded cultivation, immortal arts |
| `js/combat.js` | Boss VS intros and fight animations: clash during the roll, slash combo on a win, the foe's strike and screen shake on a loss |
| `js/cutscene.js` | Event stages and cutscenes for big life moments |
| `js/pager.js` | Splits long lists into pages so nothing scrolls |
| `js/npcs.js` | What NPCs do: talk, tasks (deliver, raise a stat, win rolls, bring jade), rewards and services |
| `js/events/*.js` | Life events: `childhood`, `youth`, `adult`, `elder`, `paths`, `dark` |
| `js/ai.js` | Auto decide |
| `js/sprites.js` | Pixel sprites as letter grids, for every life stage, form and person |
| `js/scenery.js` | 11 base scenes plus one scene per place (65 in all), built from buildings, trees and weather |
| `js/actors.js`, `js/diceview.js`, `js/effects.js` | Drawing the hero, the die and effects |
| `js/game.js` | Time, events, rolls and the frame loop |
| `js/ui.js` | The panels and buttons below the canvas |

## Adding things

Every text is written as `b('English', 'ไทย')` so it shows in both languages.

**An event:** add an object to a file in `js/events/`. Its `scene` sets the background:

```js
{
  id: 'river_spirit', age: [10, 60], repeat: true, gap: 10, sprite: 'orb', scene: 'bamboo',
  title: b('A river spirit', 'วิญญาณแห่งสายน้ำ'), text: b('A spirit rises from the canal.', 'วิญญาณผุดขึ้นจากคลอง'),
  when: S => S.stats.qi > 20,
  choices: [
    { label: b('Bargain', 'ต่อรอง'), info: b('+Qi', '+ปราณ'), check: { stat: 'qi', dc: 'hard' },
      win: () => add('qi', 5), lose: () => health(-10, b('It drags you under.', 'มันลากคุณจมลง')) },
    { label: b('Walk on', 'เดินต่อ'), win: () => {} },
  ],
}
```

Helpers from `status.js`: `add`, `health`, `jade`, `sicken`, `cure`, `flag`, `has`,
`setPath`, `advance`, `learn`, `train`, `setForm`, `moreYears`, `loot`, `corrupt`,
`gainWeapon`, `getJob`, `end`.

**A species, weapon, job, quest goal or achievement:** add an entry to its file.

**A place:** add a line to `PLACES` in `js/world.js` with its region, look (base scene, sky colours, buildings, trees, weather) and its NPC (name, role, sprite, greeting, art). Its scene is built for you.

**An NPC role:** add its task kinds to `KINDS`, its reward in `reward()` and its service in `services()` in `js/npcs.js`.

**A scene:** add an entry to `SCENES` in `js/scenery.js` and use its name in events or paths.

**A path:** add it to `PATHS` in `js/paths.js`, then events that call `setPath('id')` and `advance()`.

**A skill:** add it to `SKILLS` in `js/skills.js` and teach it with `learn('id')`.

**An item:** add it to `ITEMS` in `js/items.js`.

**A sprite:** add a letter grid to `SPRITES` in `js/sprites.js` and use its name as an event's `sprite`.

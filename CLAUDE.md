# Educational Games

Browser-based learning games for children, from preschool to grade 9. Plain HTML, CSS and JavaScript. There is no build step and nothing to install: each game runs by opening its `index.html`.

## Working with me

- I am not a programmer. Explain what you changed in plain English, and tell me how to try it on an iPad.
- Ask before changing how a game works for the child (rules, rewards, difficulty). I decide what the children should learn and how.

## Rules that must not be broken

- **This repository is public.** Never add children's names, photos, school names or any other personal information, including in examples, tests and commit messages.
- **Never break a saved game.** Children's progress lives in the browser. If the saved format has to change, move old saves over automatically. Never wipe or rename a save key without asking me.
- **Every answer the game marks right or wrong must be correct.** For math, check generated questions with the tests. Do not ship a question type without a check.
- **Content must suit the age group.** Definitions, example sentences and feedback are read by children. Feedback is encouraging, never harsh.
- **Keep it installation-free.** No frameworks, package managers or build tools. A game folder must work when opened directly or served from GitHub Pages.

## Layout

One folder per game, each with its own `index.html` and `README.md`:

- `dragon-cruise/`: Dragon Cruise, a retro family adventure for 1 to 5 players on one screen, with math and logic puzzles that get harder from chapter to chapter, plus a small offline helper (`sw.js`)
- `math-quest/`: Math Quest: Rainbow Realms, math for grades 3 to 9
- `order-of-the-rainbow/`: The Order of the Rainbow, order of operations for grade 6 in the style of Math Quest, one self-contained file plus a small offline helper (`sw.js`)
- `word-wizards/`: Word Wizards, weekly spelling practice for grades 2 to 8
- `unicorn-letters/`: Unicorn Letter Land, letters and sounds for preschoolers, one self-contained file plus a small offline helper (`sw.js`)
- `garden-builder/`: Garden Builder, multi-digit multiplication with the area model for grades 4 to 5, one self-contained file plus a small offline helper (`sw.js`)
- `fraction-bakery/`: Fraction Bakery, equivalent fractions and comparing fractions for grades 4 to 5, one self-contained file plus a small offline helper (`sw.js`)
- `potion-ratios/`: Potion Ratios, ratios, unit rates and scaling for grade 6, one self-contained file plus a small offline helper (`sw.js`)
- `pet-shop-change/`: Pet Shop Change, decimals to the hundredths place with money (totals and change) for grades 4 to 5, one self-contained file plus a small offline helper (`sw.js`)
- `balance-lab/`: Balance Lab, solving equations on a balance scale for grades 6 to 8, one self-contained file plus a small offline helper (`sw.js`)
- `treasure-map/`: Four-Quadrant Treasure Map, negative numbers on the coordinate plane for grade 6, one self-contained file plus a small offline helper (`sw.js`)

The root `index.html` is the front page, with a button for every game, and the root `README.md` has a table of them. Add the new game to both when adding a game.

## Things that are easy to get wrong

- Seven games (Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map, Unicorn Letter Land, The Order of the Rainbow) share one player list, `edugames.players`. Each has its own copy of the same code, between `PLAYERS-START` and `PLAYERS-END`. Change every copy together, then run `node tests/players.js`.
- Dragon Cruise saves whole families, not single players, under its own key `dragoncruise.v1`. It only reads names from `edugames.players` to suggest them, and never writes there. When adding a file to it, add the file to the list in its `sw.js` too.
- Math Quest and Word Wizards share player profiles and gems through the browser save key `mathquest.v1`. A change to the profile format affects both games.
- Word Wizards takes its themes from `../math-quest/style.css`, so the two folders must stay side by side.
- The main device is an iPad in Safari. Everything must work by touch, and typing games use the game's own on-screen keyboard so autocorrect cannot give answers away.
- Sound matters: several games speak. Check spoken prompts after changing them, since the device voice can mispronounce single letters.

## Checking a change

Run the tests for the game you changed:

```bash
node math-quest/tests/check-questions.js
```

```bash
node math-quest/tests/check-run.js
```

```bash
node math-quest/tests/oracle.js
```

```bash
node math-quest/tests/oracle2.js
```

```bash
node word-wizards/tests/check.js
```

```bash
node garden-builder/tests/check.js
```

```bash
node unicorn-letters/tests/check.js
```

```bash
node fraction-bakery/tests/check.js
```

```bash
node potion-ratios/tests/check.js
```

```bash
node pet-shop-change/tests/check.js
```

```bash
node balance-lab/tests/check.js
```

```bash
node treasure-map/tests/check.js
```

```bash
node order-of-the-rainbow/tests/check.js
```

```bash
node dragon-cruise/tests/check.js
```

For the shared player list and separate saves:

```bash
node tests/players.js
```

The Unicorn Letter Land test covers only the Level 2 rules. Also open it in a browser, play one round of the game you changed, and confirm there are no console errors.

For any change to a screen, also open the game at iPad size and tap through it.

When a game's behavior changes, update that game's `README.md` in the same change.

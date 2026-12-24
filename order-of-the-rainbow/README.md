# 🌈 Math Quest: Rainbow Realms: The Order of the Rainbow

Order of operations for a sixth grader who likes a challenge. It has the look and characters of Math Quest: Rainbow Realms, but it is a separate game with its own save.

## How to play

These steps are also in the game: tap **How to play** on the map.

1. **Next step:** tap the sign or exponent that should be worked out next. The puzzle gets shorter until one number is left.
2. **Fix the dragon:** the Rainbow Dragon made one mistake. Tap the first line that is wrong, then finish the puzzle the right way.
3. **Parentheses:** tap the first number and then the last number of a group to wrap it. Hit the target number. Tap a parenthesis to take that pair away.
4. Finish four levels to reach the boss. Beat the boss to win a crystal and open the next world.

**If you get stuck**

- Mistakes cost nothing and there is no clock. Read the rule on the screen and try again.
- Tap **💡 Hint**, more than once if you like. The last hint shows the way.
- If more than one answer works, any of them is right.

## Worlds

| World | Skill | Boss puzzle | Crystal |
|---|---|---|---|
| 🌸 Sparkle Meadow | Multiply before you add | 😼 Put the stolen + and × signs back | Ruby |
| 💎 Crystal Caverns | × and ÷, left to right | 🐙 Put the missing numbers back | Amber |
| ☁️ Cloud Kingdom | + and −, left to right | ⛈️ Line up the clouds from smallest to biggest | Sunstone |
| 🏔️ Dragon Peaks | Parentheses and nested groups | 🌋 Place parentheses to make the biggest number | Emerald |
| 🌲 Starlight Forest | Exponents | 🥷 Match each shadow to its answer | Sapphire |
| 🏰 Rainbow Citadel | Everything together | 🧙‍♀️ Write a whole expression that hits the target | Amethyst |

Each world has four levels of four puzzles and a boss with three rounds: 30 levels in all. Every play makes new puzzles. The only fixed ones are the first puzzles of the first three worlds, the first time they are played: 2 + 3 × 4, 18 ÷ 3 × 2 and 10 − 4 + 2.

## How the game decides

- **Any valid step is right.** A step is accepted when doing it never changes the answer. In 10 − 4 + 2 × 3, either 10 − 4 or 2 × 3 may go first.
- **Any valid answer is right** for parentheses, missing signs, missing numbers and written spells. Nothing is compared with one stored answer.
- **A trap** shows the rule in one line, and the puzzle stays where it was.
- **Bonus stars:** one for each puzzle solved without a hint, 114 in all. Mistakes do not cost stars. Stars only change the player's rank. They are never needed to open a level or a world. The best result for each level is kept.

## Keyboard

Arrow keys move, Enter chooses, H is a hint, Backspace is undo and Escape goes back. In the first two boss puzzles and the last one, the signs or numbers can also be typed.

## Players and the Save button

This game uses the same list of players as Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. Each player has their own progress, and removing a player only hides them. The first player here uses the save key `orderrainbow.v1`. Other players use `orderrainbow.v1.p.` and their id.

Progress is saved after every tap, including half-finished puzzles, so a refresh opens the same puzzle again. It does not read or change progress in Math Quest. The one thing it reads from there is player names, to offer them when a new player is added. If a save cannot be read, a copy is kept under `orderrainbow.v1.unreadable`.

## Files

- `index.html` is the whole game, including its lettering (Fredoka, SIL Open Font License). It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline.

## Checking a change

```bash
node order-of-the-rainbow/tests/check.js
```

This makes 6,840 puzzles across the 30 levels and works out every answer a second way, from the puzzle as the child sees it. It follows every order of steps the game accepts, checks that each refused step really changes the answer, and checks that all 30 levels open in order with no stars. For a longer run, add a number: `node order-of-the-rainbow/tests/check.js 300`.

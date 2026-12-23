# Four-Quadrant Treasure Map

Logic puzzles on the coordinate plane for grade 6. One skill: negative numbers on the plane, including plotting in all four quadrants, absolute value as distance, and distances between points that share an x or y.

## How to play

1. Tap **Start exploring**.
2. Read all the clues. Only one point on the map fits every clue.
3. Tap the map, or use the arrows, to choose a point. Then tap **Dig!**
4. The game shows which clues are true at that point. Use the false ones to choose where to dig next.
5. Found the treasure? Work out how long the bridge is to reach the next island.

**If you get stuck**

- A point is written (x, y). x tells you how far left or right. y tells you how far up or down.
- "Left" and "right" clues are only about x. "Higher" and "lower" clues are only about y.
- Tap **Show points** to see the numbers for each landmark. It costs nothing.
- Look at the black dot under a landmark. That is its exact point.
- For a bridge that crosses zero, count to zero first, then count on from there.
- Tap **How to play** on the first screen to see the rules in the game. There is no clock.

## How an island works

1. The island is a grid from −10 to 10 with four landmarks. A black dot under each landmark marks its exact point.
2. The player reads three or four clues, taps the map (or uses the arrows) to aim, and taps **Dig!** Aiming is free; only digging counts as a guess.
3. The game shows the coordinates of that dig and marks every clue true or false there. Digging the same point twice does not count again.
4. The treasure opens a bridge question: how long is a bridge between two points that share an x or y? A wrong answer shows the bridge as a dashed line and explains a bit more each time.
5. The finished bridge opens the next island.

There is no timer. One dig earns 3 stars, two or three digs earn 2, and more earn 1. The best result is kept when an island is replayed, and a replayed island has new numbers.

**Show points** adds the coordinates to the landmark names. It starts on in Level 1 and off after that, so that reading points stays part of the puzzle. It costs nothing to use.

## Levels

| Level | What is new |
| --- | --- |
| 1 | First quadrant warm-up |
| 2 | All four quadrants, with steps that cross zero |
| 3 | Reflections across an axis |
| 4 | Absolute value as distance from an axis |
| 5 | Clues that need two steps, and bridges with a corner |
| 6 | Make your own map |

Levels 1 to 5 have five islands each. Level 6 is always open.

## What the clue words mean

- "3 units farther left than the well" is only about x. The treasure may be higher or lower than the well. In the same way, "higher" and "lower" are only about y.
- Exactly one point on the grid fits all the clues, and no single clue is enough by itself.

## Making a map

Place the treasure and up to five landmarks, then write 3 to 5 clues. The game only accepts clues that are true for the treasure, and white dots show every point that still fits. The map can be saved when only one point is left. Saved maps are played from the Level 6 box on the same device.

## Parent view

Press and hold the title on the home screen for about one second. It lists the clue types missed, how often, and the latest misses with the point that was dug. Maps made in Level 6 are not counted.

## Players and the Save button

- Up to 8 players can share the game, and each has their own progress. The button with the player's name at the top of the home screen changes player. With two or more players, the game asks who is playing at the start of a visit.
- The list of names is shared by Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. A name typed in one is there in the others. Names stay on the device.
- **Save** saves right away. The game also saves by itself.
- Progress from before there were players is kept. The game asks once whose it is.
- **Change players** can change a name or face, or remove a player. Removing only hides them: their progress is kept, and **Bring back** returns it.
- In the browser, the names are under `edugames.players`. The first player here uses `treasuremap.v1`. Other players use `treasuremap.v1.p.` and their id.
- Maps made in Level 6 belong to the player who made them. To let someone else solve one, hand over the iPad without changing player.

## Files and saving

- `index.html` is the whole game. It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline. The **All games** button is hidden when there is no internet.
- Progress is saved in the browser under `treasuremap.v1`, including half-finished islands and maps. It is separate from the other games' saves. If a save cannot be read, a copy is kept under `treasuremap.v1.unreadable`.

## Checking a change

```bash
node treasure-map/tests/check.js
```

This makes 1,500 islands. For each one it reads the clue sentences separately from the game, compares them with the game's true or false at every point, and checks that exactly one point fits. It also checks the bridge lengths, the help text, the stars and the rule for opening islands. For a longer run, add a number: `node treasure-map/tests/check.js 300`.

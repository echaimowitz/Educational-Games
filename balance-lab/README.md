# Balance Lab

One skill: solving equations by doing the same thing to both sides. For grades 6 to 8.

## How to play

These steps are also in the game: tap **How to play** on the first screen.

1. Tap **Start**. Each box on the scale hides the same secret number, called *x*. Your job is to find it.
2. Choose a move, such as **Take away weight** or **Split into groups**.
3. Type how much for the left side and how much for the right side. Then tap **Do it**.
4. Do the same thing to both sides, or the scale will tip.
5. Keep going until one box is alone on one side. Then type what it weighs and tap **Check**.
6. Solve 5 puzzles to open the next level.

**If you get stuck**

- Take away the plain number weights that sit with the boxes first. Then split into groups.
- Boxes on both sides? Take away boxes until only one side has them.
- A balloon pulls up. Add the same amount of weight to both sides to cancel it.
- If the scale tips, nothing is lost. The move is undone and you can try again.
- Tap **Start over** to begin the puzzle again. There is no clock.

## How a puzzle works

1. A balance scale holds mystery boxes (all the same weight, marked *x*) and number weights, such as 3 boxes + 4 = 19.
2. The player picks a move (take away weight, take away boxes, add weight, or split into equal groups), then types the amount for the left side **and** for the right side.
3. If the two amounts differ, the scale tips, and the move is undone. If a pan does not have enough to take away, or does not split evenly, the game says so and nothing changes.
4. When one box stands alone against a number, the player types its weight.
5. The same solution appears as algebra, line by line, matching the player's own moves, with a check at the end.

There is no timer and no speed score. A wrong answer never costs anything.

## Stars

- 3 stars for the fewest moves, 2 for one extra move, 1 for any other solution.
- Tipped moves are undone and do not count. **Start over** begins the count again.
- A solved puzzle can be played again with new numbers. The best star count is kept.

## Levels

Each level has 8 puzzles that get harder. The next level opens after 5 are solved, with any number of stars.

| Level | Equations | Example |
| --- | --- | --- |
| 1 | One step | x + 5 = 12 |
| 2 | Multiplication | 4x = 28 |
| 3 | Two steps | 3x + 4 = 19 |
| 4 | Boxes on both sides | 5x + 2 = 2x + 14 |
| 5 | Negative weights, shown as balloons that pull up | 2x − 5 = 9 |
| 6 | Word puzzles: write the equation, then solve it | |

- **Add weight** appears from Level 5, because a balloon is cancelled by adding the same weight. It is also in algebra mode.
- In Level 6 the sides can be written either way round, with the parts in any order. An equation that is true but partly solved (3x = 15 for 3x + 4 = 19) is called true, and the player is asked to write it the way the story tells it. A hint appears after two misses, and a **Show equation** button after three.

## Algebra mode

Opens with Level 4 (after 5 puzzles in Level 3). The button at the top of a puzzle switches between the scale and the equation alone, at any time. The moves are the same. Subtracting more than a side has is allowed here, since the result is a negative number.

## Parent view

Press and hold the title on the home screen for about one second. It shows progress and lists every puzzle that took more than double the fewest moves. Moves made before **Start over** are included. The number of tipped moves is shown beside them.

## Players and the Save button

- Up to 8 players can share the game, and each has their own progress. The button with the player's name at the top of the home screen changes player. With two or more players, the game asks who is playing at the start of a visit.
- The list of names is shared by Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. A name typed in one is there in the others. Names stay on the device.
- **Save** saves right away. The game also saves by itself.
- Progress from before there were players is kept. The game asks once whose it is.
- **Change players** can change a name or face, or remove a player. Removing only hides them: their progress is kept, and **Bring back** returns it.
- In the browser, the names are under `edugames.players`. The first player here uses `balancelab.v1`. Other players use `balancelab.v1.p.` and their id.

## Files and saving

- `index.html` is the whole game. It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline.
- Progress is saved in the browser under `balancelab.v1`, including a half-finished puzzle. It is separate from the other games' saves. If a save cannot be read, a copy is kept under `balancelab.v1.unreadable`.
- **All games** is hidden when there is no internet, because only Balance Lab is kept for offline play.

## Checking a change

```bash
node balance-lab/tests/check.js
```

This checks thousands of puzzles in every level, compares the fewest moves with a full search, works out every word puzzle again from its words, and tests the moves, the typed equations and the star rules.

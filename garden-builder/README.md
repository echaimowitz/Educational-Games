# Garden Builder

Multi-digit multiplication with the area model (partial products), for grades 4 to 5.

## How to play

These steps are also in the game: tap **How to play** on the first screen.

1. Tap **Plant my first garden**.
2. Look at the two numbers on the sides of the garden, such as 23 and 14.
3. Drag each dashed line to split a number into tens and ones: 23 becomes 20 and 3.
4. Multiply to find the size of each part. Type it and tap **Check**. Flowers grow when it is right.
5. Add all the parts together and type the total. Your garden blooms!
6. Grow 5 gardens without a hint to open the next level.

**If you get stuck**

- Line in the wrong place? Just drag it again.
- Wrong answer? The part gets bigger and shows tiles you can count.
- Tap **Hint** to see where the first line goes. That garden will not count toward your 5, but you can grow it again later.
- Take your time. There is no clock.

## How a garden works

1. A plot has two labeled sides, such as 23 by 14.
2. The player drags the dashed lines to split each side into tens and ones (20 + 3 and 10 + 4). Three-digit sides split into hundreds, tens and ones. A split such as 17 + 6 gets a friendly explanation, and the line stays put to be moved again.
3. The player types the area of each part. A correct part fills with flowers. A wrong part enlarges and shows a grid of tiles to count, then the player tries again.
4. The player adds the parts. The garden blooms when the total is right.

There is no timer and no speed score. The plot is widened where needed so small parts can be read and tapped, and it says "Picture not drawn to scale" when that happens.

## Levels

| Level | Numbers |
| --- | --- |
| 1 | Two digits by one digit |
| 2 | Two digits by two digits |
| 3 | Three digits by one digit |
| 4 | Three digits by two digits (grade 5 stretch) |

- Each level has six gardens. The next level opens after five are grown without a hint. Wrong answers do not count against this.
- The first two gardens in a level use digits up to 5; the rest use digits up to 9.
- In Levels 3 and 4, the last two gardens have a zero in the middle of the three-digit number, such as 305 × 4. It splits into just 300 and 5, and the game explains that the 0 means there are no tens. No other garden uses a zero.
- Any garden can be grown again with new numbers. Growing a sprout (a garden that used a hint) again without the hint turns it into a flower.
- **Hint** shows where the first line goes. It asks first, because that garden will not count toward the five.

## Village

Every finished garden adds plants, and every fourth one adds a cottage. Harder levels grow bigger plants. Tapping a plant shows the multiplication it came from.

## Parent view

Press and hold the title on the home screen for about one second. It lists the kinds of products missed (such as tens × tens), how often the digits were right but the number of zeros was wrong, and the latest wrong answers.

## All games button

On the home screen, it goes back to the front page. It is hidden when there is no internet, because only Garden Builder is kept for offline play.

## Players and the Save button

- Up to 8 players can share the game, and each has their own progress. The button with the player's name at the top of the home screen changes player. With two or more players, the game asks who is playing at the start of a visit.
- The list of names is shared by Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. A name typed in one is there in the others. Names stay on the device.
- **Save** saves right away. The game also saves by itself.
- Progress from before there were players is kept. The game asks once whose it is.
- **Change players** can change a name or face, or remove a player. Removing only hides them: their progress is kept, and **Bring back** returns it.
- In the browser, the names are under `edugames.players`. The first player here uses `gardenbuilder.v1`. Other players use `gardenbuilder.v1.p.` and their id.

## Files and saving

- `index.html` is the whole game. It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline.
- Progress is saved in the browser under `gardenbuilder.v1`, including a half-finished garden. It is separate from the other games' saves. If a save cannot be read, a copy is kept under `gardenbuilder.v1.unreadable`.

## Checking a change

```bash
node garden-builder/tests/check.js
```

This checks every garden the game can make, the grid tiles, the dividing lines and the level rule.

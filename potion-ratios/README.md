# Potion Ratios

Ratios and proportional reasoning for grade 6: equivalent ratios, unit rates and scaling.

## How to play

These steps are also in the game: tap **How to play** on the first screen.

1. Tap **Brew my first potion**.
2. Read the recipe, such as 2 scoops of scales for every 3 scoops of moon drops.
3. Tap **+** and **−** to put scoops in the cauldron. Keep the recipe's balance, and fill to the line.
4. Tap **Stir the potion** and look at the color. Gold means the balance is right.
5. Not gold? Change the scoops and stir again.
6. When the potion glows gold and is full, the next one opens. Getting it on the first try earns a star.

**If you get stuck**

- Red means too many scales. Blue means too many drops. Green means too many ferns.
- Start small: make one batch of the recipe and stir it. Then add another batch, and another.
- Look at the ratio table. It shows amounts that work.
- In the shop puzzles, find the price of one ounce at each shop first.
- Take your time. There is no clock.

## How a potion works

1. The recipe is a ratio, such as 2 scoops of dragon scales to 3 scoops of moon drops. The cauldron holds a different amount, such as 10 scoops.
2. The player adds ingredients with the + and − buttons. Holding a button keeps going.
3. **Stir** shows the color. Red means too many scales, blue means too many drops, green means too many ferns (three-ingredient potions), and gold means the ratio is right. A light color means it is close. The words always say the same thing as the color.
4. The player adjusts and stirs again until the potion glows gold and is full to the line.

The color appears on stirring, not while adding, so the player has to think before finding out. There is no timer.

## Stars

- A star means the first try was right. Each wrong stir, price or shop choice counts as an extra try.
- Stirring a smaller batch with the right ratio never costs the star. It turns gold, joins the ratio table, and the player keeps filling.
- A potion can be brewed again for a star. Each puzzle has three sets of numbers that take turns.

## Ratio table

The table starts with one batch and shows what is in the pot. Smaller gold batches are added to it. A wrong try adds a helpful true row where there is one, never the answer. After two and three wrong tries, the message gives more help. When the potion glows, the table fills in.

## Levels

Two puzzles each, twelve in all. Each puzzle opens when the one before it glows.

| Level | What it practices |
| --- | --- |
| 1 | Doubling and tripling |
| 2 | Scale factors that are not whole, such as 2 to 3 becoming 5 to 7.5 |
| 3 | Price per ounce at two shops, the better buy, and the cost of a new amount |
| 4 | Three-ingredient recipes |
| 5 | A missing amount |
| 6 | Mixing two potions and predicting the new ratio (any equal ratio counts) |

Level 3 uses a number pad and price signs in place of the cauldron.

## Parent view

Press and hold the title on the home screen for about one second. It lists the levels with the most extra attempts first, and how often each was started again.

## Players and the Save button

- Up to 8 players can share the game, and each has their own progress. The button with the player's name at the top of the home screen changes player. With two or more players, the game asks who is playing at the start of a visit.
- The list of names is shared by Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. A name typed in one is there in the others. Names stay on the device.
- **Save** saves right away. The game also saves by itself.
- Progress from before there were players is kept. The game asks once whose it is.
- **Change players** can change a name or face, or remove a player. Removing only hides them: their progress is kept, and **Bring back** returns it.
- In the browser, the names are under `edugames.players`. The first player here uses `potionratios.v1`. Other players use `potionratios.v1.p.` and their id.

## Files and saving

- `index.html` is the whole game. It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline.
- Progress is saved in the browser under `potionratios.v1`, including a half-finished potion. It is separate from the other games' saves. If a save cannot be read, a copy is kept under `potionratios.v1.unreadable`.
- The **All games** button is hidden when there is no internet, because only Potion Ratios is kept for offline play.

## Checking a change

```bash
node potion-ratios/tests/check.js
```

This compares every answer with a list worked out by hand, and checks the color rule and the help rows.

# Potion Ratios

Ratios and proportional reasoning for grade 6: equivalent ratios, unit rates and scaling.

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

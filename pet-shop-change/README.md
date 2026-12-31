# Pet Shop Change

Decimals to the hundredths place, using money: adding prices and making change. For grades 4 to 5.

## How to play

These steps are also in the game: tap **How to play** on the first screen.

1. Tap **Open the shop**.
2. Add up the prices of the customer's items.
3. Drag bills and coins onto the counter to show the total, then tap **Check**. You can tap the money instead of dragging it.
4. The customer pays with a bigger bill. Put their change on the counter and tap **Check**.
5. Help 10 customers to finish the day and open the next level.
6. Spend your earnings in **Pets and decorations**.

**If you get stuck**

- Put down too much? Tap money on the counter to take it back, or tap **Clear**.
- To find the change, count up from the total to what the customer paid.
- A dime is $0.10 and a penny is $0.01. Ten of one kind can be traded with the **Trade** button.
- Would you rather type the total? Tap **Keypad**.
- On sale days, take $0.25 off the total, not off each item.
- A wrong answer never costs you money. Look at the yellow places, then try again.

## How a day works

Each day has 10 customers. For each one:

1. The customer brings 1 to 3 items with prices. The player drags bills and coins onto the counter to show the total, or taps **Keypad** and types it.
2. The customer pays with a larger bill. The player drags out the change.

A tap works as well as a drag: tap money in the tray to add it, tap it on the counter to take one back.

The tray has $10, $5 and $1 bills, dimes and pennies. There are no quarters or nickels, so each coin matches one decimal place. The counter has a section each for dollars, dimes and pennies. When ten of the same coin are down, a button offers to trade them for one of the next kind.

A wrong amount is not a fail. The player's amount and the right one appear side by side as dollars, dimes and pennies, with the places that are off in yellow and a short tip. Then the player tries again. Money stays on the counter so it can be fixed.

There is no timer and no speed bonus.

## Levels

| Level | Practice | Customer pays with | Earned per customer |
| --- | --- | --- | --- |
| 1 | Totals under $5, whole dimes | $5 | $1.00 |
| 2 | Totals under $5, with pennies | $5 | $1.25 |
| 3 | Change from $10 | $10 | $1.50 |
| 4 | Change from $20, always three items | $20 | $1.75 |
| 5 | Sale days: $0.25 off the whole total | $10 or $20 | $2.00 |

- Finishing a day opens the next level. Mistakes do not hold it back.
- Every second customer, starting with the second, has prices that need carrying across the decimal point.
- No total repeats within a day.

## Pets and decorations

Earnings buy 7 pets and 8 decorations, from $4.50 to $25.00. They appear in the shop window on the home screen. The hamster is there from the start. Wrong answers never take earnings away or make them smaller.

## Parent view

Press and hold the shop sign on the home screen for about one second. It lists how many customers had a miss in each step:

- **Totals:** an adding or sale mistake.
- **Carrying across the decimal point:** the dimes made another dollar and that dollar was left out. The count is out of the totals that needed it.
- **Change:** the wrong change.

It also shows days finished and the ten latest wrong amounts.

## Players and the Save button

- Up to 8 players can share the game, and each has their own progress. The button with the player's name at the top of the home screen changes player. With two or more players, the game asks who is playing at the start of a visit.
- The list of names is shared by Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. A name typed in one is there in the others. Names stay on the device.
- **Save** saves right away. The game also saves by itself.
- Progress from before there were players is kept. The game asks once whose it is.
- **Change players** can change a name or face, or remove a player. Removing only hides them: their progress is kept, and **Bring back** returns it.
- In the browser, the names are under `edugames.players`. The first player here uses `petshopchange.v1`. Other players use `petshopchange.v1.p.` and their id.

## Files and saving

- `index.html` is the whole game. It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline.
- Progress is saved in the browser under `petshopchange.v1`, including a half-finished day at each level. It is separate from the other games' saves. If a save cannot be read, a copy is kept under `petshopchange.v1.unreadable`.
- **All games** goes back to the front page. It is hidden when there is no internet, because only this game is kept for offline play.

## Checking a change

```bash
node pet-shop-change/tests/check.js
```

This checks thousands of customers at every level, the change, the tips, the keypad and how mistakes are sorted for the parent view.

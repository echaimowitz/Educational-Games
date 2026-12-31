# Fraction Bakery

Equivalent fractions and comparing fractions, for grades 4 to 5.

## How to play

These steps are also in the game: tap **How to play** on the first screen and on the map.

1. Tap **Add a baker** and choose a name and an animal.
2. Tap a bakery on the street, then **Start baking**.
3. Read what the customer wants, such as 2/4 of a cake.
4. Tap a cutter to choose how many equal slices to cut. Then tap the slices you want to give and tap **Serve**.
5. Sometimes a customer asks which fraction is bigger. Tap the bigger one, or **The same**.
6. Get 7 of the 8 orders right on the first try to open the next bakery.

**If you get stuck**

- The cutter you want is in the wash? Use another one to make an equal amount. 1/2 of a cake is the same as 2/4.
- Picked the wrong cutter? Tap **Cut again**. Tapped the wrong slice? Tap it once more.
- After a miss, look at the striped part. It shows how much too big or too small your answer was.
- After two misses on a cake order, the customer gives you a hint.

## How an order works

Each level has 8 customer orders.

- **Serving orders** ("I'd like 2/4 of the strawberry cake"): the player picks a cutter, the cake is cut into that many equal slices, and the player taps slices and serves them. Any equal amount is right. Serving 1/2 for 2/4 gets "1/2 is the same as 2/4!"
- **Cutters in the wash:** on many orders the matching cutter is missing, so 2/4 has to be served some other way. This is what makes the player find an equal fraction instead of copying the order. It can be turned off in the parent view. The first order of a level always has its matching cutter.
- **Comparing orders** ("Which is bigger, 3/8 or 1/2?"): the player taps the bigger amount or "The same". In the last two bakeries the slices are spread around the cake, so looking is not enough.
- **A miss** has no buzzer. The two amounts are lined up on top of each other, with the difference in stripes, and the player tries again. After two misses on a serving order, the customer suggests a cutter.

## Bakeries

| Level | Bakery | Fractions |
| --- | --- | --- |
| 1 | Corner Cupcake Stand | Halves and quarters |
| 2 | Main Street Bakery | Thirds and sixths |
| 3 | Pie Shop | Eighths, with halves and quarters |
| 4 | Grand Patisserie | Mixed, up to twelfths |
| 5 | Royal Palace Kitchen | All comparing, unlike denominators |

Levels 1 to 4 have 5 serving orders and 3 comparing orders. Level 5 has 8 comparing orders. Every level has at least one comparison where the answer is "the same".

## Stars, score and Rush Hour

- 3 stars: all 8 right on the first try. 2 stars: 7. 1 star: finished with more retries.
- The next bakery opens after 7 of 8 on the first try (2 stars).
- 100 points for an order right on the first try, 50 after a retry. The best stars and best score are kept for each bakery.
- **Rush Hour** is off by default and unlocks at a bakery with 2 stars. It adds a clock and a time bonus of at most 40 points for the whole level. That is less than the 50 points a miss costs, so fast with a miss always scores below slow and right. The clock stops while an explanation is showing, and nothing is lost when it runs out.
- A half-finished level is kept, and "Keep going" on the map carries on from the same order.

## Players, leaderboard and Family challenge

- Up to 8 players, each with a name and an animal face, kept only on the device. No names are in the game's files.
- The leaderboard ranks by stars, then by the total of best scores. "Most improved this week" sits beside the top spot and starts fresh each Sunday. The leaderboard can be hidden in Settings.
- **Family challenge:** 2 to 4 players take turns on the same 8 orders, then see the results side by side. A challenge earns coins but does not change stars or personal bests.

## Coins and the bakery window

10 coins for an order right on the first try, 5 after a retry. Coins buy toppings and decorations for the bakery window.

## Parent view

Press and hold the Fraction Bakery title for about one second. For each player it shows stars and bests for each bakery and the fraction pairs missed most. Names and faces can be changed there, players can be removed, and "Cutters in the wash" can be turned off.

## Files and saving

- **Save** on the map and during orders saves right away. The game also saves by itself.
- `index.html` is the whole game. It uses nothing from the internet.
- `sw.js` is optional. When the game is on a website, it keeps a copy on the device so the game opens offline.
- Progress is saved in the browser under `fractionbakery.v1`, separate from the other games. If a save cannot be read, a copy is kept under `fractionbakery.v1.unreadable`.
- On iPad and iPhone, add the game to the Home Screen and always open it from there. Safari can clear a website's saved data after about a week without a visit. The Home Screen copy keeps its own progress, separate from the Safari tab.

## Checking a change

```bash
node fraction-bakery/tests/check.js
```

This checks every comparison, every way to serve every order, every explanation, thousands of random levels, and the rules for scores, stars, unlocking and the leaderboard.

# Dragon Cruise

A retro adventure for the whole family, on one screen. Dragons have stolen the unicorns, the colors of the rainbow and the cruise ship S.S. Rainbow Queen. Sail after them, explore eight lands, and solve math and logic puzzles together.

## How to play

These steps are also in the game: tap **How to play** on the first screen.

1. Add a hero for everybody: a princess with your own name and looks, or a funny character such as Banana Bob or Grandpa Sock. 1 to 5 can play. Before each visit you choose who is playing that day.
2. On an iPad, slide a thumb to walk and tap the star button to shoot stars, talk or open things. On a computer, use the arrow keys and the space bar.
3. In each land, find 3 rainbow crystals. Stone dragons block some paths until you solve their puzzle.
4. Open the big gate and face the dragon. Dodge the fire, grab the crystal when the dragon gets tired, and solve the puzzle to blast it.
5. Set the unicorn free, then sail to the next land from the ship’s wheel.

**If you get stuck**

- Every puzzle has a **Hint** button. The last hint shows the way.
- **Later** closes a puzzle. You can come back to it.
- **Read it** reads the puzzle aloud. **Read aloud** in the menu also reads the story.

## Playing together

- **One leads, take turns:** one hero walks in front and the others follow. After each puzzle, the next person leads. Tap a face at the top to change the leader.
- **Two walk at once:** on an iPad, one uses the left side and one the right side. On a computer, one uses W A S D and space, and the other the arrow keys and Enter. After each puzzle, the next people take over.
- Everybody solves the puzzles together.

## Winning and losing

- A wrong answer never costs anything. You get a hint and try again.
- Little dragons only bounce you back. Shoot them for stars, and spend the stars on silly hats.
- A boss fight can be lost, but only by being hit by fire too often, never by a wrong answer. You can have a rematch right away, with new puzzles and a bigger shield each time.
- Each land has a friend who lost three things. Find them to win a special hat. This is optional.

## Chapters

The story is saved after every room and puzzle, so it can be played over many sittings. There are 3 save places.

| Chapter | Land | Dragon | Puzzles such as |
| --- | --- | --- | --- |
| 1 | The Rose Kingdom | Cinderclaw | counting, patterns, adding |
| 2 | The Pumpkin Dunes | Scorchtail | number patterns, times tables, secret numbers |
| 3 | Banana Bay | Thunderfang | color tiles, pouring jugs, fibbing dragons |
| 4 | The Gloomwood | Venomthorn | order of operations, fractions, the river crossing |
| 5 | Frostbite Fjord | Glacierjaw | magic squares, making a number from cards |
| 6 | The Ghost Ship | Bonewing | cracking codes, prime numbers, the cake tower |
| 7 | Mount Doom-Boom | Magmaw | percents, make 24, hard picture codes |
| 8 | The S.S. Rainbow Queen | Emperor Dreadwing | working backward, 4-digit codes, a game against the dragon |

Puzzles follow a fixed order from easy to hard, whichever crystal you find first. The numbers are new every time. A finished chapter can be played again from the map.

## Changing words and puzzles

- `js/world.js`: the story, the characters and their jokes, the maps and the prices of hats. Edit the words in quotes.
- `js/puzzles.js`: all 21 kinds of puzzles. The list called `LADDER` near the end sets which puzzle comes when.
- `js/art.js`: the pictures. `js/sound.js`: the music and sounds. `js/game.js`: everything else.

## Files and saving

- Nothing is loaded from the internet. `sw.js` keeps a copy on the device so the game opens offline.
- Progress is saved in the browser under `dragoncruise.v1`. Names stay on the device. If a save cannot be read, a copy is kept under `dragoncruise.v1.unreadable`.
- If other games here already have player names, the game offers them as shortcuts. It does not change that list.

## Checking a change

```bash
node dragon-cruise/tests/check.js
```

This solves about 19,000 puzzles a second way, checks that each has exactly one right answer where it should, and checks that every room, crystal and lost thing can be reached.

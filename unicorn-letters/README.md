# 🦄 Unicorn Letter Land

A rainbow-and-unicorn letter game for preschoolers, made for iPad (works in any modern browser).

## How to play

These steps are also in the game: tap **How to play** on the first screen.

This part is for the grown-up, since the players are too young to read it.

1. Turn the volume up. The game talks and tells your child what to do.
2. Tap **🌈 Tap to Play!**, then **🗺️ Play**.
3. Pick a land, then pick a game.
4. Your child listens, then taps the answer. In the tracing game, they draw over the letter with one finger.
5. Each answer that is right the first time adds a color to the rainbow. A full rainbow earns stars.
6. Stars open new lands and new outfits in **🦄 My Unicorn**.
7. **🌟 Level 2** is short daily letter practice. Tap the pink button to play and the green button to see the stickers.

**If you get stuck**

- Tap **🔊** at the top of a game to hear the question again.
- Buttons not working for a moment? That is a short pause after a wrong tap. Wait and try again.
- Tap **⬅️** to leave a game and choose another.
- Too hard or too easy? Press and hold **⚙️** on the home screen for the grown-up settings.

**What she learns**
- **Find the Letter**: hear a letter name, tap the right letter
- **Big & Little**: match uppercase to lowercase (A ↔ a)
- **Letter Sounds**: "pizza starts with /p/": the first step toward reading
- **Balloon Pop**: pop every matching letter balloon, without popping a wrong one
- **Memory Match**: flip cards to pair big and little letters
- **Sound Detective**: hear only a sound ("sss") and pick the letter
- **Rainbow Trace**: trace each letter with a finger on handwriting lines
- **Word Rainbow** (opens later): **Build Words** (spell *cat*, *map*, *sun* by sounds) and **Read & Match** (read a word on her own and tap its picture)

Letters come in phonics order (s a t p → i n m d → g o c k → e u r h → b f l j → v w x y z q), so real words open up early. Letters she misses come up more often.

**Level 2** (🌟 on the home screen): short daily practice that remembers every letter.
- Everything is spoken. There are no written instructions.
- A session is about 10 to 16 questions and stops before 5 minutes, ending with a goodbye. Leaving and coming back within 30 minutes carries on with the same session.
- Each session has 5 practice letters (missed, not seen lately, or new; usually no more than 3 new), each asked twice, plus up to 3 letters she knows.
- A letter is learned after a right first tap in 3 separate sessions: on different days, or at least an hour apart. She can play again sooner, but it counts as the same session. Learned letters come back for review later.
- A wrong tap gets a kind word and another try. After two wrong taps the answer glows. The letter comes back later in the session.
- When all 26 big letters are learned, little letters start: she sees **B** and taps **b**. Of b, d, p and q, she learns one at a time, and two of them never share the screen until both are learned.
- Each learned letter adds its own unicorn to the Level 2 sticker book (📒).

**Prizes** (Level 1): only *first-try* right answers add a color to the rainbow (guessing doesn't). A missed letter comes back later in the round. Wrong taps pause the buttons briefly, and tracing must stay on the letter. A full rainbow earns 1–3 stars (3 = perfect); 2+ stars also wins a sticker for her sticker book. Stars unlock outfits for her unicorn (manes, coats, horns, wings, crowns…) and open new lands.

**All games** (🎮): on the first screen (tablets) and the home screen. It goes back to the front page with every game.

**Grown-ups' Corner**: press and hold the ⚙️ for 3 seconds, on the home screen or the first Level 2 screen. It lists the Level 2 letters still being missed, shows letter-by-letter progress for Level 1, and has settings for voice, opening all lands, 4 choices, and resetting progress.

### Players and the Save button

- Up to 8 players can share the game, and each has their own progress, including their own Level 2 letters and stickers. The button with the player's name on the home screen changes player. With two or more players, the game asks who is playing at the start of a visit.
- The list of names is shared by Garden Builder, Potion Ratios, Pet Shop Change, Balance Lab, Treasure Map and Unicorn Letter Land. A name typed in one is there in the others. Names stay on the device.
- **Save** saves right away. The game also saves by itself.
- Progress from before there were players is kept. The game asks once whose it is.
- **Change players** can change a name or face, or remove a player. Removing only hides them: their progress is kept, and **Bring back** returns it.
- In the browser, the names are under `edugames.players`. The first player here uses `unicornLetterLand.v1`. Other players use `unicornLetterLand.v1.p.` and their id.

### Playing on an iPad
1. Open `index.html` from a web host (e.g., turn on GitHub Pages for this repo, then visit `https://<user>.github.io/Educational-Games/unicorn-letters/`).
2. In Safari, tap **Share → Add to Home Screen** for a full-screen app icon.
3. Turn the iPad's silent switch/volume up: the game talks.

**Saving**: on claude.ai, only the first player's progress goes to the Claude account. Progress saves after every rainbow, when the game is closed, and with the 💾 **Save** button on the home screen. Opened from its claude.ai link while signed in, it also saves to your Claude account, so it survives the iPad clearing its memory. Hosted elsewhere, it saves in that browser only.

**Offline**: the game is one self-contained file, `index.html`, with its fonts built in. `sw.js` is a small optional helper: when the game is on a website, it keeps a copy on the device so the game opens without internet. Open it once online first.

**Tests**: `node unicorn-letters/tests/check.js` checks the Level 2 rules, and that each player's Level 2 letters are saved separately.

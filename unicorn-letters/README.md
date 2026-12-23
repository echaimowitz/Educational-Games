# 🦄 Unicorn Letter Land

A rainbow-and-unicorn letter game for preschoolers, made for iPad (works in any modern browser).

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

### Playing on an iPad
1. Open `index.html` from a web host (e.g., turn on GitHub Pages for this repo, then visit `https://<user>.github.io/Educational-Games/unicorn-letters/`).
2. In Safari, tap **Share → Add to Home Screen** for a full-screen app icon.
3. Turn the iPad's silent switch/volume up: the game talks.

**Saving**: progress saves after every rainbow, when the game is closed, and with the 💾 **Save** button on the home screen. Opened from its claude.ai link while signed in, it also saves to your Claude account, so it survives the iPad clearing its memory. Hosted elsewhere, it saves in that browser only.

**Offline**: the game is one self-contained file, `index.html`, with its fonts built in. `sw.js` is a small optional helper: when the game is on a website, it keeps a copy on the device so the game opens without internet. Open it once online first.

**Tests**: `node unicorn-letters/tests/check.js` checks the Level 2 rules.

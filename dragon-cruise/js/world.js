// The story, the places and the maps. No drawing here. To change what somebody says, edit the words in quotes.
const World = (() => {
  // ---- who can play ----
  // Princesses can change their hair, skin and dress. Funny characters come as they are.
  const FUNNY = {
    chippy:{name:'Prince Chippy', about:'Chipmunk prince. Cheeks full of snacks.', says:['For the kingdom! And snacks!', 'I hid an acorn here once.', 'My cheeks are 90% trail mix.']},
    waffle:{name:'Sir Waffles', about:'The bravest breakfast in the land.', says:['I am NOT a pancake.', 'Syrup of justice!', 'Never fight on an empty stomach.']},
    banana:{name:'Banana Bob', about:'Very cool. Slightly bruised.', says:['This quest has a-peel.', 'Do not step on my cousin.', 'I split when it gets scary.']},
    pickle:{name:'Pickle Pete', about:'Kind of a big dill.', says:['We are in a pickle!', 'Crunch time!', 'I smell vinegar. It is me.']},
    llama:{name:'Disco Llama', about:'Cannot stop dancing. Has tried.', says:['No drama. Just llama.', 'Feel the beat, dragon!', 'I left my glitter at home.']},
    burger:{name:'Captain Burger', about:'Holds the pickles AND the map.', says:['I relish this adventure!', 'Lettuce go!', 'Somebody is hungry. Stop looking at me.']},
    toaster:{name:'Toasty', about:'A toaster. Nobody knows how.', says:['DING!', 'That dragon is toast.', 'I am warming up to you all.']},
    sock:{name:'Grandpa Sock', about:'Lost his twin in the dryer in 1973.', says:['Back in my day we had TWO socks.', 'My toe is cold.', 'Have you seen my brother?']},
  };
  const PRINCESS_SAYS = ['Dragons, beware!', 'My crown has pockets.', 'Who needs a tower?', 'I brought snacks!', 'Left, right, left, glitter!', 'This dress is armored.'];
  const HATS = {crown:['Gold crown', 20], pirate:['Pirate hat', 30], propeller:['Propeller cap', 40], chef:['Chef hat', 50], flower:['Flower crown', 60], viking:['Viking helmet', 75], wizard:['Wizard hat', 90], pineapple:['Actual pineapple', 120],
    horn:['Unicorn horn', 0], cactus:['Cactus buddy', 0], coconut:['Coconut', 0], frog:['Frog on head', 0], penguin:['Tiny penguin', 0], ghost:['Friendly ghost', 0], lavalamp:['Lava lamp', 0], rainbow:['Rainbow halo', 0]};

  // ---- the chapters ----
  // map: rooms two letters apart. S start, P rainbow crystal, N friend with a quest, C treasure chest, E wild place, G boss gate, B boss.
  // Between rooms: - or | open path, = or H blocked by a dragon statue, ! the boss door.
  const CHAPTERS = [
    {name:'The Rose Kingdom', color:'#ff3b5c', word:'RED', theme:'rose', map:['P=E B', '  | !', 'S-N-G=P', '|   |', 'C E-P'], styles:['grove', 'pond', 'garden'],
     boss:{name:'CINDERCLAW', sub:'Burner of Castles', hp:3, acts:['aim', 'rain'], body:'#a3152b', wing:'#5c0a1c', belly:'#e8934a', horn:'#2a1018', eye:'#ffe600', style:'horns'},
     unicorn:'Rosie', prize:'horn',
     intro:[['chippy', 'Heroes! Thank the acorns you are here!'], ['chippy', 'The unicorns were on their way to the Rainbow Parade aboard the S.S. Rainbow Queen, the fanciest cruise ship in the world.'], ['chippy', 'Then DRAGONS swooped down! They took the ship, the unicorns and every color of the rainbow.'],
       ['captain', 'I am Captain Marshmallow. I do have another ship. It is… smaller. But its anchor is locked up in this kingdom, behind a dragon.'], ['chippy', 'Cinderclaw! Find three rainbow crystals to open the gate to the lair. Watch out, those statues love riddles.']],
     mid:[['squawk', 'SQUAWK! Two crystals! I am Squawk, the ship’s parrot. I told the captain you would never make it. I owe him a cracker.']],
     taunt:[['boss', 'WHO DARES walk into my cave with CLEAN SHOES?'], ['boss', 'I burned nine castles before breakfast. You will be a light snack.']],
     win:[['unicorn', 'You did it! I am Rosie, keeper of RED. Hop on! Unicorns are much faster than feet.'], ['captain', 'And we have our anchor! All aboard the S.S. Soggy Waffle! Technically it is a cruise ship. It has one pool. The pool is a bucket.']],
     npc:{name:'Gertrude the Goose', look:'goose', item:'teapot', ask:'Honk! Dragons scattered my three teapots. How can I host the Goose Tea Party now?', done:'Honk honk! My teapots! Please take this hat. It is a real unicorn horn. Well, real cardboard.'}},
    {name:'The Pumpkin Dunes', color:'#ff8a1f', word:'ORANGE', theme:'dune', map:['C-E=P', '  |', 'P-E-N-S', '    |', 'B!G-E=P'], styles:['ruins', 'grove', 'pillars'],
     boss:{name:'SCORCHTAIL', sub:'Terror of the Sands', hp:3, acts:['sweep', 'aim'], body:'#c4560f', wing:'#6b2405', belly:'#ffd07a', horn:'#3a1a08', eye:'#7dff4a', style:'spikes'},
     unicorn:'Clementine', prize:'cactus',
     intro:[['captain', 'Land ho! The Pumpkin Dunes. Hot sand, big pyramids, and only one ice cream shop.'], ['squawk', 'SQUAWK! The Rainbow Queen stopped here for fuel. The dragons left Scorchtail behind to guard ORANGE.'], ['chippy', 'They say Scorchtail has never lost a fight. Or washed.']],
     mid:[['squawk', 'I found a page from the dragons’ ship log! It says: “Day 2. The emperor is angry. Somebody used his toothbrush.”'], ['chippy', 'The emperor? There is an EMPEROR?']],
     taunt:[['boss', 'Sssso. Little heroes. The desert has swallowed armies.'], ['boss', 'I will swallow you. With hot sauce.']],
     win:[['unicorn', 'I am Clementine, keeper of ORANGE! The dragons whispered about a plan. They want to cook the whole rainbow!'], ['chippy', 'Cook it? Into what?'], ['unicorn', 'Soup. Rainbow soup. Whoever drinks it becomes the biggest dragon that ever lived.'], ['captain', 'Then we sail. Full speed! That is about as fast as a brisk walk.']],
     npc:{name:'Carl the Camel', look:'camel', item:'icecream', ask:'I dropped my three ice creams in the dunes. Yes, they are still good. It is magic ice cream. Please hurry anyway.', done:'Mmm. Crunchy. Here, take my best friend. He is a cactus. He likes heads.'}},
    {name:'Banana Bay', color:'#ffd91f', word:'YELLOW', theme:'beach', map:['P=E-P', '  |', 'S-N-E-C', '    |', 'B!G-E=P'], styles:['pond', 'grove', 'river'],
     boss:{name:'THUNDERFANG', sub:'Lord of the Lightning', hp:4, acts:['bolt', 'aim', 'rain'], body:'#8a7a12', wing:'#3a3560', belly:'#fff3a0', horn:'#f5f5ff', eye:'#ff2a2a', style:'horns'},
     unicorn:'Sunny', prize:'coconut',
     intro:[['captain', 'Banana Bay! Every cruise ship stops here for the beach. Ours stopped because we ran out of bananas.'], ['chippy', 'See that storm over the volcano rock? It is indoors. That is not weather. That is Thunderfang.'], ['squawk', 'I think we should turn back! For… normal parrot reasons.']],
     mid:[['chippy', 'How do the dragons always know where we are going?'], ['squawk', 'SQUAWK! Lucky guess! Look, a butterfly!']],
     taunt:[['boss', 'KRAKA-BOOM! Do you hear that? That is my STOMACH.'], ['boss', 'I will turn you all into little piles of toast crumbs!']],
     win:[['unicorn', 'I am Sunny, keeper of YELLOW! The emperor’s name is DREADWING. He has three heads, and they never agree on dinner.'], ['captain', 'Three heads? Our ship has three life jackets. What a coincidence.'], ['chippy', 'That is not comforting, Captain.']],
     npc:{name:'Sheldon the Crab', look:'crab', item:'sunscreen', ask:'I am red! Is that sunburn, or am I just a crab? I lost my three bottles of sunscreen.', done:'Turns out I am just a crab. You earned this coconut. Wear it with pride.'}},
    {name:'The Gloomwood', color:'#2fd15b', word:'GREEN', theme:'jungle', map:['S-E-P B', '| H   !', 'C N-E-G', '  |', 'P=E-P'], styles:['grove', 'river', 'maze'],
     boss:{name:'VENOMTHORN', sub:'The Poison Queen', hp:4, acts:['spiral', 'rain', 'sweep'], body:'#1d6b2c', wing:'#3d1650', belly:'#b6e05a', horn:'#0c2a14', eye:'#ff4df0', style:'thorns'},
     unicorn:'Fern', prize:'frog',
     intro:[['captain', 'The Gloomwood. The trees here move when you are not looking.'], ['chippy', 'And when you ARE looking, they wave. That one is waving.'], ['captain', 'Strange. Our map has a big bite out of it.'], ['squawk', 'SQUAWK! It was like that! I was never near it! It tasted terrible!']],
     mid:[['chippy', 'I found feathers next to the map. And cracker crumbs. And a note: “Dear Dragons, they go to the forest next. Love, S.”'], ['chippy', 'Who could S be? Sir Waffles? Santa?']],
     taunt:[['boss', 'Hello, my sweet little sprouts. Smell my flowers. Come closer. CLOSER.'], ['boss', 'My garden needs new garden gnomes.']],
     win:[['unicorn', 'I am Fern, keeper of GREEN. Beware! There is a spy on your ship!'], ['squawk', 'SQUAWK! It was me! I am sorry! They promised me a lifetime of crackers!'], ['captain', 'Squawk! How could you?'], ['squawk', 'The crackers were STALE! Let me make it right. I know where they sail next: the frozen north!']],
     npc:{name:'Otto the Sloth', look:'sloth', item:'alarm', ask:'Hellooo… I lost… my three… alarm clocks… in 1998. I am… a little late… for work.', done:'Thaaank… youuu… Here is… a frog. The frog… is faster… than me.'}},
    {name:'Frostbite Fjord', color:'#2f9dff', word:'BLUE', theme:'ice', map:['P-E=P B', '|   | !', 'S-N-E-G', '  H   |', 'C-E   P'], styles:['icerink', 'pillars', 'grove'],
     boss:{name:'GLACIERJAW', sub:'Breath of Endless Winter', hp:4, acts:['rain', 'spiral', 'sweep', 'aim'], body:'#1f5fa8', wing:'#12305f', belly:'#c8f0ff', horn:'#e8fbff', eye:'#ff3b3b', style:'ice'},
     unicorn:'Bluebell', prize:'penguin',
     intro:[['captain', 'Home sweet home! I was hatched on that iceberg. No, the other one.'], ['chippy', 'My cheeks are frozen. I have acorn ice cubes.'], ['captain', 'Careful, heroes. Ice is slippery. Once you slide, you slide!']],
     mid:[['squawk', 'The dragons’ cook told me they need all seven colors by tomorrow night. Then the soup is ready!'], ['captain', 'Then we do not rest. Except for hot chocolate. We always rest for hot chocolate.']],
     taunt:[['boss', 'I have frozen whole oceans. I keep a pirate in my freezer. He is very polite.'], ['boss', 'You will look lovely next to the peas.']],
     win:[['unicorn', 'I am Bluebell, keeper of BLUE! The Rainbow Queen sailed into the fog, past the graveyard of ships.'], ['chippy', 'Graveyard? Of ships? I would like to go home now.'], ['squawk', 'I will fly ahead and look out for you. That is what friends do. I looked it up.']],
     npc:{name:'Agnes the Walrus', look:'walrus', item:'mitten', ask:'My three mittens blew away! I know what you are thinking. Walruses have two flippers. The third is for my tea cup.', done:'Warm at last! This tiny penguin wants to see the world from your head.'}},
    {name:'The Ghost Ship', color:'#5a4bff', word:'INDIGO', theme:'ghost', dark:true, map:['B!G-E-C', '    H', 'P-E-N-P', '|     |', 'S   P=E'], styles:['crates', 'maze', 'pillars'],
     boss:{name:'BONEWING', sub:'The Dragon Who Would Not Die', hp:4, acts:['spiral', 'bolt', 'chase', 'sweep'], body:'#d8d4c0', wing:'#2a2350', belly:'#8f8a78', horn:'#f4f0e0', eye:'#3dffb0', style:'bone'},
     unicorn:'Indie', prize:'ghost',
     intro:[['captain', 'Lanterns on. This is the Ghost Ship Graveyard. Nobody has come out of here in a hundred years.'], ['ghostcap', 'Actually, we come out on Tuesdays. For bingo.'], ['chippy', 'AAAAAH!'], ['ghostcap', 'Sorry. Bonewing is down below. We would love it if somebody threw him out. He rattles all night.']],
     mid:[['ghostcap', 'I was the first captain of the Rainbow Queen, you know. There is a secret: she only obeys a captain who can laugh.'], ['ghostcap', 'Dragons never laugh. Remember that.']],
     taunt:[['boss', 'I was defeated in the year 800. And in 1200. And twice in 1650.'], ['boss', 'I. ALWAYS. COME. BACK.']],
     win:[['unicorn', 'I am Indie, keeper of INDIGO! The last dragon waits inside Mount Doom-Boom. After that, only Dreadwing is left.'], ['ghostcap', 'Here is my old captain’s whistle. When all hope is lost, blow it. Or when you need a taxi.'], ['squawk', 'I will carry it! You can trust me. Really. I have not had a cracker in two days.']],
     npc:{name:'Boo-nita', look:'ghost', item:'candle', ask:'Boo! Sorry, habit. Today is my 300th birthday, and I lost the three candles for my cake.', done:'Happy birthday to BOO! I am coming with you. I weigh nothing at all.'}},
    {name:'Mount Doom-Boom', color:'#b53bff', word:'VIOLET', theme:'lava', map:['P=E B', '  | !', 'C-N-G-P', '| H', 'S E-P'], styles:['river', 'pillars', 'pond'],
     boss:{name:'MAGMAW', sub:'Mouth of the Volcano', hp:5, acts:['rain', 'sweep', 'aim', 'spiral', 'chase'], body:'#3a2230', wing:'#8a1f10', belly:'#ff7a1a', horn:'#120a10', eye:'#ffb300', style:'lava'},
     unicorn:'Violet', prize:'lavalamp',
     intro:[['captain', 'Mount Doom-Boom. Two stars. The reviews say “too hot” and “aaaaargh”.'], ['chippy', 'I can see the Rainbow Queen from here! They are heating the soup pot with the volcano!'], ['squawk', 'One more color, heroes. Without VIOLET, the soup is just… vegetables.']],
     mid:[['emperor', 'So. YOU are the ones who have been collecting my dragons.'], ['emperor', 'Left Head wants to fry you. Right Head wants to boil you. I am the one in the middle, and I am SO tired of them both.'], ['chippy', 'That was a very large shadow.']],
     taunt:[['boss', 'I was born when the world was fire. I do not sleep. I do not blink.'], ['boss', 'I HAVE NEVER EVEN HAD A BIRTHDAY PARTY. And you will pay for it!']],
     win:[['unicorn', 'I am Violet, keeper of VIOLET! All seven colors are free! But Queen Aurora, our leader, is still on that ship.'], ['emperor', 'KEEP YOUR COLORS. I have the Queen’s magic, and I have your precious cruise ship. Come and get them!'], ['captain', 'Nobody steals a buffet and gets away with it. To the Rainbow Queen!']],
     npc:{name:'Blaze the Firefighter Newt', look:'newt', item:'bucket', ask:'Newt fire brigade! I lost my three buckets. The good news is that there is plenty of fire.', done:'Best bucket finders ever! This lava lamp is a family treasure. It is mostly safe.'}},
    {name:'The S.S. Rainbow Queen', color:'#ff5ad1', word:'THE QUEEN', theme:'cruise', map:['P-E=P B', '| |   !', 'E N-E-G', '  H | |', 'S-E C P'], styles:['deck', 'crates', 'pool'],
     boss:{name:'EMPEROR DREADWING', sub:'Three Heads. No Mercy.', hp:5, acts:['spiral', 'bolt', 'sweep', 'rain', 'chase', 'aim'], body:'#2a1440', wing:'#0c0616', belly:'#8a2be2', horn:'#ffcf3a', eye:'#ff1f1f', style:'emperor', heads:3},
     unicorn:'Queen Aurora', prize:'rainbow',
     intro:[['captain', 'There she is. Twelve decks. Four pools. A waterslide shaped like a swan. And about a hundred dragons.'], ['chippy', 'The dragons are using the spa. One of them has cucumbers on his eyes.'], ['squawk', 'I will sneak to the bridge with the whistle. If I do not come back… keep my crackers warm.']],
     mid:[['ghostcap', 'Psst. Ghosts can take the elevator. The emperor is on the top deck. He is practicing his evil laugh, but it comes out as a cough.'], ['chippy', 'Dragons never laugh…']],
     taunt:[['emperor', 'At last. I have waited eight chapters for this.'], ['emperor', 'I burned the sun’s eyebrows. I ate the number eleven and had to give it back. I AM THE END OF EVERY STORY.'], ['squawk', 'SQUAWK! NOT THIS ONE! *TWEEEEEET!*'], ['captain', 'The whistle! The ship obeys us now! Heroes, finish this!']],
     win:[['unicorn', 'Brave heroes, I am Queen Aurora. You gave the rainbow back to the whole world.'], ['squawk', 'I stood up to a dragon! Did you see? I only fainted twice!'], ['captain', 'I have decided to stay captain of the Soggy Waffle. The Rainbow Queen is too fancy. She has TWO buckets.'], ['chippy', 'The Rainbow Parade can begin. And nobody will ever eat rainbow soup.'], ['chippy', 'Although… it did smell pretty good.'], ['unicorn', 'You solved it all together. That is the strongest magic there is. THE END.'], ['squawk', 'The end? I heard there is a dragon on the MOON. Just saying.']],
     npc:{name:'Chef Pierre', look:'chef', item:'whisk', ask:'Mon dieu! The dragons threw my three golden whisks around the ship. Without them, there is no parade cake!', done:'Magnifique! The cake is saved! For you, a rainbow halo. It is mostly frosting.'}},
  ];

  const COLORS = CHAPTERS.slice(0, 7).map(c => c.color);
  const PROLOGUE = [['', 'Once upon a time, seven unicorns kept the seven colors of the rainbow safe.'], ['', 'Every year they sailed on the great cruise ship S.S. Rainbow Queen to the Rainbow Parade.'], ['', 'But this year, something was waiting in the clouds…'], ['emperor', 'MINE.'], ['', 'In one terrible night, the dragons took the ship, the unicorns and every color in the sky.'], ['', 'The world turned gray. Only one family of heroes was brave enough, and silly enough, to go after them.']];
  const DECK = [['captain', 'Welcome aboard the S.S. Soggy Waffle! Walk to the ship’s wheel to choose where we sail.'], ['captain', 'I also run the hat shop. Every hero needs a silly hat. It is the law of the sea.']];
  const PRAISE = ['Brilliant!', 'You did it together!', 'The dragons did not see that coming!', 'Super teamwork!', 'Magnificent!', 'High five, everybody!', 'The unicorns are cheering!', 'What a clever crew!'];
  const RETRY = ['Not that one. Try again!', 'Good idea, but not quite. What else could it be?', 'Close your eyes, take a breath, and look again together.', 'The statue giggles. Try another way!', 'Every wrong try rules something out. Keep going!'];
  const SPEAKER = {chippy:'Prince Chippy', captain:'Captain Marshmallow', squawk:'Squawk', ghostcap:'The Ghost Captain', emperor:'Emperor Dreadwing'};

  // ---- rooms ----
  const W = 20, H = 12, DIRS = {up:[0, -1], down:[0, 1], left:[-1, 0], right:[1, 0]}, BACK = {up:'down', down:'up', left:'right', right:'left'};
  function seeded(n) { let s = n >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Reads a chapter's map into rooms: {x, y, type, exits:{up:{to, gate}}}
  function rooms(ci) {
    const m = CHAPTERS[ci].map, out = {}, at = (x, y) => (m[y] || '')[x] || ' ';
    for (let y = 0; y < m.length; y += 2) for (let x = 0; x < 8; x += 2) if (/[A-Z]/.test(at(x, y))) {
      const r = out[`${x / 2},${y / 2}`] = {id:`${x / 2},${y / 2}`, x:x / 2, y:y / 2, type:at(x, y), exits:{}};
      for (const d in DIRS) { const [dx, dy] = DIRS[d], c = at(x + dx, y + dy); if (c !== ' ') r.exits[d] = {to:`${x / 2 + dx},${y / 2 + dy}`, gate:c === '=' || c === 'H' ? 'statue' : c === '!' ? 'boss' : ''}; }
    }
    // The friend's three lost things lie in wild places first
    const spots = ['E', 'C', 'G', 'S'].flatMap(t => Object.values(out).filter(r => r.type === t)).slice(0, 3); spots.forEach((r, i) => { r.item = i; });
    return out;
  }
  // Tiles: . floor  , path  * flowers  # tree or wall  ~ water  = bridge  o ice
  function build(ci, room) {
    const c = CHAPTERS[ci], rnd = seeded(ci * 1000 + room.x * 31 + room.y * 97 + 7), R = (a, b) => a + Math.floor(rnd() * (b - a + 1)), g = Array.from({length:H}, () => Array(W).fill('.'));
    const boss = room.type === 'B', style = boss ? 'none' : c.styles[(room.x + room.y * 2) % c.styles.length], keep = Array.from({length:H}, () => Array(W).fill(false));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!x || !y || x === W - 1 || y === H - 1) g[y][x] = '#';
    const clear = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { g[y][x] = t; keep[y][x] = true; } };
    clear(7, 3, 12, 8, '.'); clear(8, 5, 11, 6, ',');
    if (room.exits.up) clear(9, 0, 10, 5, ','); if (room.exits.down) clear(9, 6, 10, H - 1, ',');
    if (room.exits.left) clear(0, 5, 9, 6, ','); if (room.exits.right) clear(10, 5, W - 1, 6, ',');
    const put = (x, y, t) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1 && !keep[y][x]) g[y][x] = t; };
    const blob = (x, y, rx, ry, t) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / (rx + .3)) ** 2 + (j / (ry + .3)) ** 2 <= 1) put(x + i, y + j, t); };
    const corners = [[3, 2], [16, 2], [3, 9], [16, 9]];
    if (style === 'grove') { for (const [x, y] of corners) for (let i = 0; i < 4; i++) put(x + R(-2, 2), y + R(-1, 1), '#'); }
    if (style === 'garden') { for (const [x, y] of corners) { for (let i = -2; i <= 2; i++) { put(x + i, y, '*'); put(x + i, y + (y < 6 ? 1 : -1), '*'); } put(x - 2, y, '#'); put(x + 2, y, '#'); } }
    if (style === 'pond' || style === 'pool') { const k = R(0, 3); corners.forEach(([x, y], i) => i === k || i === (k + 3) % 4 ? blob(x, y + (y < 6 ? 0 : -1) + (y < 6 ? 1 : 0), 2, 1, '~') : style === 'pool' ? put(x, y, '#') : (put(x - 1, y, '#'), put(x + 1, y, '#'))); }
    if (style === 'river') { const x = rnd() < .5 ? 4 : 15; for (let y = 1; y < H - 1; y++) { g[y][x] = '~'; } g[5][x] = g[6][x] = '='; g[2][x] = '='; for (let i = 0; i < 6; i++) put(R(1, 18), R(1, 10), '#'); g[2][x - 1] = g[2][x + 1] = '.'; }
    if (style === 'pillars') for (const x of [2, 5, 14, 17]) for (const y of [2, 9]) put(x, y, '#');
    if (style === 'ruins') { for (const [x, y] of corners) { const w = x < 10 ? 1 : -1; for (let i = -1; i <= 1; i++) put(x + i, y + (y < 6 ? -0 : 0), '#'); put(x - w, y + (y < 6 ? 1 : -1), '#'); } }
    if (style === 'maze') for (const [x, y] of corners) { const s = y < 6 ? 1 : -1; for (let i = -1; i <= 2; i++) put(x + i, y + s, '#'); put(x + 2, y, '#'); }
    if (style === 'crates') for (const [x, y] of corners) { put(x, y, '#'); put(x + 1, y, '#'); if (rnd() < .6) put(x, y + (y < 6 ? 1 : -1), '#'); }
    if (style === 'deck') for (const [x, y] of corners) { put(x - 1, y, '#'); put(x + 1, y, '#'); }
    if (style === 'icerink') for (let y = 2; y < 10; y++) for (let x = 2; x < 18; x++) if (!(room.type !== 'E' && keep[y][x])) g[y][x] = 'o';
    // Fill in anything nobody could walk to
    const seen = Array.from({length:H}, () => Array(W).fill(false)), q = [[9, 5]]; seen[5][9] = true;
    while (q.length) { const [x, y] = q.pop(); for (const d in DIRS) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a >= 0 && b >= 0 && a < W && b < H && !seen[b][a] && !'#~'.includes(g[b][a])) { seen[b][a] = true; q.push([a, b]); } } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!seen[y][x] && !'#~'.includes(g[y][x])) g[y][x] = '#';
    const free = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (!keep[y][x] && '.*o'.includes(g[y][x])) free.push([x, y]);
    for (const [x, y] of free) if (g[y][x] === '.' && rnd() < .13) g[y][x] = '*';
    const spot = () => free.splice(R(0, free.length - 1), 1)[0], things = [];
    for (const d in room.exits) if (room.exits[d].gate) things.push({t:room.exits[d].gate === 'boss' ? 'bossdoor' : 'statue', dir:d, id:[room.id, room.exits[d].to].sort().join('>'), ...{up:{x:152, y:0}, down:{x:152, y:160}, left:{x:0, y:80}, right:{x:288, y:80}}[d], w:32, h:32});
    if (room.type === 'P') things.push({t:'shrine', id:'p' + room.id, x:152, y:52, w:16, h:16});
    if (room.type === 'C') things.push({t:'chest', id:'chest', x:152, y:54, w:16, h:14});
    if (room.type === 'N') things.push({t:'npc', id:'npc', x:152, y:50, w:16, h:16});
    if (room.type === 'S') things.push({t:'sign', id:'sign', x:184, y:56, w:16, h:12});
    if (room.item !== undefined) { const [x, y] = spot(); things.push({t:'item', id:'i' + room.item, x:x * 16, y:y * 16, w:16, h:16}); }
    const foes = [], n = {E:4, P:2, G:2, C:2}[room.type] || 0; for (let i = 0; i < n && free.length; i++) { const [x, y] = spot(); foes.push({x:x * 16 + 8, y:y * 16 + 8}); }
    return {g, things, foes, style};
  }
  const solid = ch => ch === '#' || ch === '~';
  return {CHAPTERS, FUNNY, PRINCESS_SAYS, HATS, COLORS, PROLOGUE, DECK, PRAISE, RETRY, SPEAKER, W, H, DIRS, BACK, rooms, build, solid};
})();
if (typeof module !== 'undefined') module.exports = World;

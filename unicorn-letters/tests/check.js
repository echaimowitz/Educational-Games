// Checks the Level 2 rules inside index.html. Run: node unicorn-letters/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const code = html.split('/* L2-START')[1].split('/* L2-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(code + ';return {L2ORDER,L2DAY,L2SOFT,L2HARD,l2Fix,l2Start,l2Learned,l2LowOpen,l2Missed,l2Answer,l2InPlay,l2Pick,l2Plan,l2Choices}')();
const up = M.L2ORDER.map(c => c.toUpperCase()), no = () => false, T0 = 1.8e12;
const learn = (d, keys, t = T0) => { for (let i = 0; i < 3; i++) { d.n++; keys.forEach(k => M.l2Answer(d, k, true, t)); } };

// The alphabet is complete, in Level 1's order, and nothing loads from the internet
assert.strictEqual([...M.L2ORDER].sort().join(''), 'abcdefghijklmnopqrstuvwxyz');
const lands = [...html.matchAll(/letters:\[([^\]]+)\]/g)].map(m => m[1].replace(/[',]/g, '')).join('');
assert.strictEqual(M.L2ORDER.join(''), lands);
assert(M.L2SOFT < M.L2HARD && M.L2HARD < 300);
assert(!/<(script|link|img)[^>]+(src|href)="https?:/.test(html));

// Learned means right in 3 separate sessions; twice in one session counts once; a miss takes nothing away
let d = M.l2Fix(null);
d.n = 1; assert(!M.l2Answer(d, 'B', true, T0)); assert(!M.l2Answer(d, 'B', true, T0)); assert.strictEqual(d.letters.B.credits, 1);
d.n = 2; M.l2Answer(d, 'B', false, T0); M.l2Answer(d, 'B', true, T0);
d.n = 3; assert(M.l2Answer(d, 'B', true, T0)); assert(M.l2Learned(d, 'B'));
d.n = 4; assert(!M.l2Answer(d, 'B', false, T0)); assert(M.l2Learned(d, 'B') && M.l2Missed(d, 'B'));
assert.deepStrictEqual([d.letters.B.right, d.letters.B.miss, d.letters.B.last], [4, 2, T0]);

// Sessions are separate only on a new day or after an hour's break since she last played
const noon = new Date(2027, 0, 5, 12).getTime(), MIN = 60000;
d = M.l2Fix(null);
const play = t => { M.l2Start(d, t); M.l2Answer(d, 'B', true, t); return d.letters.B.credits; };
assert.strictEqual(play(noon), 1);
assert.strictEqual(play(noon + 59 * MIN), 1);   // too soon
assert.strictEqual(play(noon + 118 * MIN), 1);  // still under an hour since she last played
assert.strictEqual(play(noon + 178 * MIN), 2);  // an hour's break
assert.strictEqual(play(new Date(2027, 0, 5, 23, 50).getTime()), 3);
const n = d.n; M.l2Start(d, new Date(2027, 0, 6, 0, 5).getTime()); assert.strictEqual(d.n, n + 1); // new day

// Missed letters and letters not seen lately fill most of a session, known ones the rest
d = M.l2Fix(null); learn(d, up.slice(0, 10)); d.n++;
M.l2Answer(d, 'S', false, T0); M.l2Answer(d, 'G', true, T0); M.l2Answer(d, 'O', false, T0);
let p = M.l2Pick(d, T0 + M.L2DAY, no);
assert(p.focus.includes('S') && p.focus.includes('O') && p.focus.length === 5 && p.easy.length === 3);
assert(p.easy.every(k => M.l2Learned(d, k) && !M.l2Missed(d, k) && !p.focus.includes(k)));

// Little letters wait for every big letter
assert(!M.l2LowOpen(d)); learn(d, up); assert(M.l2LowOpen(d));

// Play many children through both alphabets, checking every question
for (let kid = 0; kid < 60; kid++) {
  d = M.l2Fix(null); let t = T0, guard = 0; const skill = .45 + Math.random() * .55;
  while (![...up, ...M.L2ORDER].every(k => M.l2Learned(d, k))) {
    assert(++guard < 1500, 'a child got stuck'); d.n++; t += M.L2DAY * (Math.random() < .3 ? .01 : 1);
    const open = M.l2LowOpen(d), q = M.l2Plan(d, t, Math.random, no);
    assert(q.length >= 10 && q.length <= 13);
    const mirrors = new Set(q.map(x => x.k).filter(k => 'bdpq'.includes(k) && !M.l2Learned(d, k)));
    assert(mirrors.size <= 1, 'two new look-alikes in one session');
    q.forEach((x, i) => {
      if (i) assert.notStrictEqual(x.k, q[i - 1].k);
      const low = x.k === x.k.toLowerCase(); assert(open || !low);
      for (const n of [2, 3]) {
        const c = M.l2Choices(d, x.k, n, Math.random);
        assert.strictEqual(new Set(c).size, n); assert.strictEqual(c.filter(o => o === x.k).length, 1);
        assert(c.every(o => (o === o.toLowerCase()) === low));
        for (const g of ['bdpq', 'il']) { const s = c.filter(o => g.includes(o)); if (s.length > 1) assert(s.every(o => M.l2Learned(d, o)), 'look-alikes together too soon: ' + c); }
      }
      M.l2Answer(d, x.k, Math.random() < skill, t);
    });
  }
}
// Each player's Level 2 letters are saved separately, and a save from before players goes to its owner unchanged
const players = html.split('/* PLAYERS-START')[1].split('/* PLAYERS-END */')[0].replace(/^[\s\S]*?\*\//, '');
const state = html.split("const KEY=Players.open('unicornLetterLand.v1');")[1].split('/* Progress is kept in two places')[0];
const storage = o => ({o, getItem:k => k in o ? o[k] : null, setItem(k, v) { o[k] = String(v); }, removeItem(k) { delete o[k]; }});
const page = (disk, tab) => new Function('localStorage', 'sessionStorage', players + ";const KEY=Players.open('unicornLetterLand.v1');" + state +
  ';return {S,Players,save:()=>Players.save(KEY,JSON.stringify(S))}')(disk, tab);   // like opening the page
const SAVE = 'unicornLetterLand.v1', old = M.l2Fix(null); learn(old, ['S', 'A']);
const before = JSON.stringify({name:'', totalStars:7, rainbows:3, l2:old}), disk = storage({[SAVE]:before}), tab = storage({});
let g = page(disk, tab); assert(!g.Players.ready); assert.strictEqual(g.save(), false); assert.strictEqual(disk.o[SAVE], before);
const one = g.Players.edit(undefined, 'Player 1', 'x').id, two = g.Players.edit(undefined, 'Player 2', 'x').id;
assert(g.Players.choose(one)); g = page(disk, tab);
assert.strictEqual(g.S.totalStars, 7); assert.deepStrictEqual(g.S.l2, old, 'the old Level 2 letters carry over');
assert(g.save()); const kept = disk.o[SAVE];
assert(g.Players.choose(two)); g = page(disk, tab); assert.strictEqual(g.S.l2, null, 'a second player starts Level 2 fresh');
g.S.l2 = M.l2Fix(null); g.S.l2.n = 1; M.l2Answer(g.S.l2, 'P', false, T0); assert(g.save());
assert.strictEqual(disk.o[SAVE], kept, 'playing as one player leaves the other alone');
assert(g.Players.choose(one)); g = page(disk, tab); assert.deepStrictEqual(g.S.l2, old);
assert(g.Players.choose(two)); g = page(disk, tab); assert.deepStrictEqual(Object.keys(g.S.l2.letters), ['P']);
// A save from before Level 2 opens with everything it had
g = page(storage({[SAVE]:'{"totalStars":4,"stickers":["x"]}'}), storage({})); assert.strictEqual(g.S.totalStars, 4); assert.strictEqual(g.S.l2, null);
console.log('Level 2 checks passed');

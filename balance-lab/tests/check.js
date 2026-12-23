// Checks the arithmetic and rules inside index.html. Run: node balance-lab/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + ';return {LEVELS,PER_LEVEL,NEED,expr,eqn,balanced,alone,fewest,starsFor,wasSlow,isOpen,tryMove,parseEq,judgeEq,makePuzzle}')();
const P = (a, b, c, d) => ({a, b, c, d});

// The worked examples from the design
assert.strictEqual(M.eqn(P(1,5,0,12)), 'x + 5 = 12');
assert.strictEqual(M.eqn(P(5,2,2,14)), '5x + 2 = 2x + 14');
assert.strictEqual(M.eqn(P(4,-7,1,-1)), '4x − 7 = x − 1');
assert.deepStrictEqual([P(1,5,0,12), P(4,0,0,28), P(3,4,0,19), P(5,2,2,14)].map(M.fewest), [1, 1, 2, 3]);

// Moves: the same on both sides stays balanced, different amounts tip toward the heavier side
assert.deepStrictEqual(M.tryMove(P(3,4,0,19), 5, 'take', 4, 4), {ok:P(3,0,0,15)});
assert.deepStrictEqual(M.tryMove(P(3,0,0,15), 5, 'split', 3, 3), {ok:P(1,0,0,5)});
assert.deepStrictEqual(M.tryMove(P(2,-5,0,9), 7, 'add', 5, 5), {ok:P(2,0,0,14)});
assert.strictEqual(M.tryMove(P(3,4,0,19), 5, 'take', 4, 0).heavy, 'right');
assert.strictEqual(M.tryMove(P(3,4,0,19), 5, 'add', 4, 0).heavy, 'left');
assert.strictEqual(M.tryMove(P(5,2,2,14), 4, 'box', 2, 1).heavy, 'right');
assert.strictEqual(M.tryMove(P(4,0,0,28), 7, 'split', 4, 2).heavy, 'right');
assert.strictEqual(M.tryMove(P(3,4,0,19), 5, 'split', 3, 3).no, 'uneven');
assert.strictEqual(M.tryMove(P(3,4,0,19), 5, 'take', 5, 5).no, 'weight');
assert.deepStrictEqual(M.tryMove(P(3,4,0,19), 5, 'take', 5, 5, true), {ok:P(3,-1,0,14)});
assert.strictEqual(M.tryMove(P(5,2,2,14), 4, 'box', 3, 3).no, 'boxes');
assert.strictEqual(M.tryMove(P(2,-8,0,0), 4, 'split', 2, 4).no, 'differ');

// Reading a typed equation
assert.deepStrictEqual(M.parseEq('3x+4=19'), P(3,4,0,19));
assert.deepStrictEqual(M.parseEq('4+x+2x = 19'), P(3,4,0,19));
assert.deepStrictEqual(M.parseEq('-9+7x=15+4x'), P(7,-9,4,15));
for (const bad of ['', '=', '3x+4', '3x+=4', 'x3=9', '3x=4=5', '3xx=9', '3x+4=', '+-3=x', '3x--4=1']) assert.strictEqual(M.parseEq(bad), null, bad);
const story = P(3,4,0,19);
for (const [t, want] of [['3x+4=19','match'],['19=4+3x','match'],['3x=15','true'],['x=5','true'],['19-3x=4','true'],['3x+19=4','no'],['4x+3=19','no'],['x=x','no'],['5=5','no']])
  assert.strictEqual(M.judgeEq(M.parseEq(t), story, 5), want, t);

// Stars, slow puzzles and opening levels
assert.deepStrictEqual([2,3,4,9].map(n => M.starsFor(n, 2)), [3,2,1,1]);
assert(!M.wasSlow(4, 2) && M.wasSlow(5, 2));
const best = [[1,1,1,1,0,0,0,0], [0,0,0,0,0,0,0,0]];
assert(M.isOpen(best, 0) && !M.isOpen(best, 1)); best[0][7] = 3; assert(M.isOpen(best, 1));

// The fewest moves, found by trying every useful move, with no use of the game's own formula
const memo = new Map();
function search(p, x) {
  const key = [p.a, p.b, p.c, p.d, x].join();
  if (memo.has(key)) return memo.get(key);
  let layer = [p], seen = new Set([M.eqn(p)]), n = 0;
  while (!layer.some(q => (q.a === 1 && q.b === 0 && q.c === 0) || (q.c === 1 && q.d === 0 && q.a === 0))) {
    const next = [];
    for (const q of layer) {
      const tries = [];
      for (let v = 1; v <= 9; v++) tries.push(['box', v], ['split', v]);
      // useful weights: anything that clears or shrinks a number, plus small ones
      for (const v of new Set([Math.abs(q.b), Math.abs(q.d), 1, 2, 3, 4, 5, 6, 7, 8, 9])) if (v && v < 1000) tries.push(['take', v], ['add', v]);
      for (const [op, v] of tries) {
        const r = M.tryMove(q, x, op, v, v, true);
        if (!r.ok) continue;
        assert(r.ok.a * x + r.ok.b === r.ok.c * x + r.ok.d, 'an accepted move must stay balanced');
        const k = M.eqn(r.ok); if (!seen.has(k)) { seen.add(k); next.push(r.ok); }
      }
    }
    layer = next; n++;
    assert(n <= 3 && layer.length, 'no solution in three moves: ' + M.eqn(p));
  }
  memo.set(key, n); return n;
}

// What each story says, worked out again straight from its words
const STORY = [
  (t, x) => { const [n, b, d] = t.match(/\d+/g).map(Number); return n * x + b === d; },
  (t, x) => { const [n, m, d] = t.match(/\d+/g).map(Number); return n * x - m === d; },
  (t, x) => { const [n, m, d] = t.match(/\d+/g).map(Number); return x * n - m === d; },
  (t, x) => { const [j1, v1, j2, v2] = t.match(/\d+/g).map(Number); return j1 + v1 * x === j2 + v2 * x && v1 !== v2; },
  (t, x) => { const [h1, g1, h2, g2] = t.match(/\d+/g).map(Number); return h1 + g1 * x === h2 + g2 * x && g1 !== g2; },
  (t, x) => { const [n, m, d] = t.match(/\d+/g).map(Number); return n * x - m === x + d; },
  (t, x) => { const [f1, m, f2, l] = t.match(/\d+/g).map(Number); return f1 * x - m === f2 * x + l; },
  (t, x) => { const [s1, e1, below, e2] = t.match(/\d+/g).map(Number); return s1 + e1 * x === e2 * x - below; }
];
const kinds = new Set();
M.LEVELS.forEach((L, l) => {
  for (let s = 0; s < M.PER_LEVEL; s++) for (let i = 0; i < 1500; i++) {
    const {p, x, story} = M.makePuzzle(l, s, Math.random), name = `level ${l + 1} puzzle ${s + 1}: ${M.eqn(p)}, x = ${x}`;
    assert(Object.values(p).every(Number.isInteger) && x >= 2 && Number.isInteger(x), name);
    assert(p.a * x + p.b === p.c * x + p.d && p.a !== p.c, name);
    assert(p.a >= 0 && p.c >= 0 && p.a <= 8 && p.c <= 8, 'boxes must fit on the pan, ' + name);
    assert(Math.abs(p.b) <= 200 && Math.abs(p.d) <= 200 && !M.alone(p), name);
    // Each level holds the kind of equation it promises
    const both = p.a > 0 && p.c > 0, loose = p.a > p.c ? p.b : p.d, balloon = p.b < 0 || p.d < 0, k = Math.abs(p.a - p.c);
    if (l === 0) assert(!both && k === 1 && loose > 0, name);
    if (l === 1) assert(!both && k > 1 && loose === 0, name);
    if (l === 2) assert(!both && k > 1 && loose > 0, name);
    if (l === 3) assert(both && !balloon, name);
    if (l === 4) assert(balloon, name);
    assert(l >= 4 || !balloon, name);
    assert.deepStrictEqual(M.parseEq(M.eqn(p)), p, name);
    // Smaller weights make the full search quick, so it runs on a share of the puzzles
    if (i < 60) assert.strictEqual(search(p, x), M.fewest(p), 'fewest moves, ' + name);
    if (l === 5) {
      assert(STORY[s](story.text, x), 'story does not fit: ' + story.text + ' ' + name);
      assert((story.ans.match(/\d+/) || [])[0] === String(x), story.ans);
      assert(!/undefined|NaN|-\d/.test(Object.values(story).join(' ')), story.text);
      assert.strictEqual(M.judgeEq(p, p, x), 'match');
    }
    kinds.add(M.eqn(p));
  }
});
console.log(`All checks passed (${kinds.size.toLocaleString('en-US')} different equations, ${memo.size.toLocaleString('en-US')} solved by full search).`);

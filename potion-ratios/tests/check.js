// Checks every puzzle inside index.html. Run: node potion-ratios/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + ';return {LEVELS,PUZZLES,solve,judge,helpRows,smallerPack,num,sum,times,levelOf}')();
const eq = assert.deepStrictEqual;

// Answers worked out by hand, separately from the game's own arithmetic.
// Shops: price per ounce at A and B in cents, better shop (0 = A), final cost.
const ANSWERS = [
  [[4,6],[6,8],[4,10]],
  [[9,15],[12,9],[15,6]],
  [[5,7.5],[6,4.5],[5,12.5]],
  [[14,21],[5,15],[14,7]],
  [[150,125,1,null],[75,80,0,null],[125,120,1,null]],
  [[135,140,0,2025],[85,80,1,2000],[225,230,0,3150]],
  [[6,9,12],[4,12,20],[12,8,20]],
  [[5,7.5,10],[6,1.5,4.5],[7,17.5,10.5]],
  [[10,17.5],[5,22.5],[15,12.5]],
  [[10,15],[14,21],[15,20]],
  [[8,7],[6,12],[9,9]],
  [[8,9],[10,12],[10,7]]];
eq(M.PUZZLES.length, 12); eq(M.LEVELS.length, 6);

let sets = 0, mixes = 0;
M.PUZZLES.forEach((P, i) => P.sets.forEach((s, v) => {
  const T = M.solve(P, v), at = `puzzle ${i + 1}, set ${v + 1}`; sets++;
  if (P.kind === 'shop') {
    eq([T.ua, T.ub, T.best, T.total], ANSWERS[i][v], at);
    for (const p of [s.a, s.b]) {
      const h = M.smallerPack(p);
      assert(h && h[0] > 1 && h[0] < p[0] && h[1] * p[0] === p[1] * h[0], at);
    }
    // Every price in the finished table is a whole number of cents
    for (const oz of [1, s.a[0], s.b[0], s.n || 1]) assert(Number.isInteger(T.ua * oz) && Number.isInteger(T.ub * oz), at);
    return;
  }
  const A = ANSWERS[i][v];
  eq(T.amounts, A, at);
  if (P.kind === 'fill') eq(M.sum(A), s.size, at);
  if (P.kind === 'miss') eq(A[s.at], s.has, at);
  if (P.kind === 'mix') {
    // Just adding the two label ratios must not work when the bottles are different sizes
    if (s.ps) { assert.notStrictEqual((s.p[0] + s.q[0]) * A[1], (s.p[1] + s.q[1]) * A[0], at); eq([M.sum(T.p), M.sum(T.q)], [s.ps, s.qs], at); }
  }
  // The answer can be reached with the buttons, and it glows
  A.forEach((x, n) => { if (!(P.kind === 'miss' && n === s.at)) assert(Number.isInteger(x / P.step[0]), at); });
  assert(M.judge(T.r, A).gold, at);
  // Help rows are true, readable, and never the answer
  if (P.kind !== 'mix') for (const k of M.helpRows(T.k)) {
    assert(k > 0 && k !== 1 && Math.abs(k - T.k) > 1e-6, at);
    const row = M.times(T.r, k);
    assert(M.judge(T.r, row).gold && row.every(x => Number.isInteger(x * 4)), `${at}: help row ${row}`);
  }
  // Every two-ingredient mix that fits gets the right color, checked by comparing cross products
  if (T.r.length === 2) for (let a = 0; a <= 30; a += .5) for (let b = 0; b <= 30; b += .5) {
    if (!a && !b) continue;
    const j = M.judge(T.r, [a, b]), d = a * T.r[1] - b * T.r[0]; mixes++;
    eq(j.gold, d === 0, at);
    if (d) eq(j.top, [d > 0 ? 0 : 1], at);   // 0 = scales, red. 1 = drops, blue.
  }
  // Three ingredients: exactly one full pot glows
  else {
    let gold = 0;
    for (let a = 0; a <= s.size; a += .5) for (let b = 0; a + b <= s.size; b += .5) {
      const mix = [a, b, s.size - a - b], j = M.judge(T.r, mix); mixes++;
      if (j.gold) { gold++; eq(mix, A, at); } else assert(j.top.length >= 1 && j.top.length < 3, at);
    }
    eq(gold, 1, at);
  }
}));
eq(M.judge([2,3], [9,6]).top, [0]); eq(M.judge([2,3], [2,9]).top, [1]); eq(M.judge([2,3,4], [2,3,9]).top, [2]);
eq([2.5, 5 / 3, 1 / 3, 7, 1.25].map(M.num), ['2.5', '5/3', '1/3', '7', '1.25']);
// This is a public, offline game: nothing may load from the internet
assert(!/(src|href)="https?:|@import|url\(["']?http/.test(html));
console.log(`All good: ${sets} sets of numbers and ${mixes} mixes checked.`);

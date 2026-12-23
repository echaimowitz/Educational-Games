// Checks the fractions and rules inside index.html. Run: node fraction-bakery/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + `;return {LEVELS,ORDERS,NEED,FIRST,RETRY,BONUS_MAX,MAX_CUTTERS,SIZE,cmp,canCut,servePool,comparePool,makeOrders,rightCompare,rightServe,
  whySame,whyBigger,bonusOf,scoreOf,starsOf,isOpen,rushOpen,totals,ranking,mostImproved,weekKey,missKey}`)();

// A second, separate way to work with fractions: count in 360ths, which every slice size here divides evenly
const u = ([n, d]) => { assert(360 % d === 0, `slice size ${d}`); return n * 360 / d; };
const f = x => x.join('/');

// Every explanation must be true. Reads the sentence back and checks what it claims.
function checkReason(parts, x, y) {
  const text = parts.map(p => Array.isArray(p) ? f(p) : p).join(''), [big, small] = u(x) > u(y) ? [x, y] : [y, x];
  let m;
  if (u(x) === u(y)) {
    if ((m = text.match(/^Multiply the top and bottom of (\d+)\/(\d+) by (\d+) to get (\d+)\/(\d+)\.$/))) {
      const [a, b, k, c, d] = m.slice(1).map(Number);
      assert(k > 1 && a * k === c && b * k === d, text);
      assert.deepStrictEqual([`${a}/${b}`, `${c}/${d}`].sort(), [f(x), f(y)].sort(), text);
    } else if ((m = text.match(/^Both are the same as (\d+)\/(\d+)\.$/))) assert.strictEqual(u([+m[1], +m[2]]), u(x), text);
    else assert(text === 'Both are one whole cake.' && u(x) === 360, text);
    return;
  }
  if (/whole cake/.test(text)) assert(u(big) === 360 && text.startsWith(f(big)), text);
  else if ((m = text.match(/^(One slice|(\d+) slices) each, but (\w+) are bigger slices than (\w+)\.$/))) {
    assert(big[0] === small[0] && big[0] === +(m[2] || 1), text);
    assert(m[3] === M.SIZE[big[1]] && m[4] === M.SIZE[small[1]] && big[1] < small[1], text);
  } else if ((m = text.match(/^Each has 1 slice missing\. (\w+) are smaller slices, so (\S+) has less missing\.$/))) {
    assert(big[1] - big[0] === 1 && small[1] - small[0] === 1 && big[1] > small[1] && m[1].toLowerCase() === M.SIZE[big[1]] && m[2] === f(big), text);
  } else if ((m = text.match(/^Cut both into (\d+) slices: (.*)\.$/))) {
    const found = [...m[2].matchAll(/(\d+)\/(\d+)/g)].map(z => [+z[1], +z[2]]);
    assert(found.some(z => f(z) === f(big)) && found.some(z => f(z) === f(small)), text);
    for (const z of found) assert(z[0] * big[1] === big[0] * z[1] || z[0] * small[1] === small[0] * z[1], text);
    assert(+m[1] % big[1] === 0 && +m[1] % small[1] === 0 && found.filter(z => z[1] === +m[1]).length >= 2, text);
  } else {
    const says = {'more than half':v => v > 180, 'less than half':v => v < 180, 'exactly half':v => v === 180};
    const claims = [...text.matchAll(/(\d+)\/(\d+) is ((?:more|less) than half|exactly half)\./g)];
    assert.strictEqual(claims.length, 2, text);
    for (const c of claims) assert(says[c[3]](u([+c[1], +c[2]])), text);
    assert.deepStrictEqual(claims.map(c => `${c[1]}/${c[2]}`).sort(), [f(x), f(y)].sort(), text);
  }
}

// Every answer to every comparison, and every way to serve every order. Not a sample.
let pairs = 0, serves = 0;
M.LEVELS.forEach((L, l) => {
  for (const {x, y, kind} of M.comparePool(l)) for (const [a, b] of [[x, y], [y, x]]) {
    const right = u(a) > u(b) ? 'x' : u(a) < u(b) ? 'y' : 'same';
    assert.strictEqual(M.rightCompare({x:a, y:b}), right, `${f(a)} or ${f(b)}`);
    assert.strictEqual(kind === 'same', right === 'same');
    assert.notStrictEqual(a[1], b[1], 'the two cakes must be cut differently');
    checkReason(right === 'same' ? M.whySame(a, b) : M.whyBigger(a, b), a, b);
    pairs++;
  }
  for (const swap of [true, false]) for (const [a, b] of M.servePool(l, swap)) for (const c of L.cutters) for (let k = 1; k <= c; k++) {
    const right = u([k, c]) === u([a, b]);
    assert.strictEqual(M.rightServe({a, b}, k, c), right, `${k}/${c} for ${a}/${b}`);
    if (right && c !== b) checkReason(M.whySame([k, c], [a, b]), [k, c], [a, b]);
    serves++;
  }
});
assert(M.rightServe({a:2, b:4}, 1, 2), 'serving 1/2 for an order of 2/4 counts');
assert(!M.rightServe({a:2, b:4}, 0, 0), 'an uncut cake is not an answer');

// Many random levels: always eight different orders, always possible to get right
const allowed = [[2,4], [2,3,4,6], [2,3,4,6,8], [2,3,4,5,6,8,9,10,12], [2,3,4,5,6,8,9,10,12]];
let washed = 0;
M.LEVELS.forEach((L, l) => {
  for (let i = 0; i < 4000; i++) {
    const wash = i % 4 > 0, set = M.makeOrders(l, Math.random, wash);
    assert.strictEqual(set.length, M.ORDERS);
    assert.strictEqual(new Set(set.map(o => o.t === 's' ? `s${o.a}/${o.b}` : [f(o.x), f(o.y)].sort().join())).size, M.ORDERS, 'a repeated order');
    assert.strictEqual(set.filter(o => o.t === 'c').length, l === 4 ? 8 : 3);
    assert(set.some(o => o.t === 'c' && u(o.x) === u(o.y)), 'every level has a "the same" answer');
    if (l < 4) assert(set[0].t === 's' && !set[0].wash, 'the first order is a plain one');
    for (const o of set) {
      assert(o.f >= 0 && o.f < 4 && o.who >= 0 && o.who < 10 && ['round', 'tray'].includes(o.shape));
      M.missKey(o).split('|').slice(1).forEach(z => u(z.split('/').map(Number)));
      if (o.t === 's') {
        assert(o.a >= 1 && o.a <= o.b && allowed[l].includes(o.b));
        assert(o.cut.length <= M.MAX_CUTTERS && new Set(o.cut).size === o.cut.length && o.cut.every(c => allowed[l].includes(c)));
        assert(o.cut.some(c => u([o.a, o.b]) % (360 / c) === 0), `no cutter can make ${o.a}/${o.b}`);
        assert.strictEqual(o.cut.includes(o.b), !o.wash, 'only a cutter in the wash is missing');
        if (o.wash) { washed++; assert(wash, 'no cutters in the wash when that is turned off'); }
        const [, p, q] = M.missKey(o).split('|').map(z => z.split('/').map(Number)); assert.strictEqual(u(p), u(q));
      } else for (const [z, on] of [[o.x, o.sx], [o.y, o.sy]]) {
        assert(on.length === z[0] && new Set(on).size === z[0] && on.every(k => k >= 0 && k < z[1]), 'the picture must show the fraction');
      }
    }
  }
});
assert.strictEqual(M.missKey({t:'c', x:[3, 8], y:[1, 2]}), M.missKey({t:'c', x:[1, 2], y:[3, 8]}));

// Scores, stars and unlocking
const res = n => Array.from({length:8}, (_, i) => i < n ? 1 : 0);
assert.strictEqual(M.scoreOf(res(8)), 800);
assert.strictEqual(M.scoreOf(res(7)), 750);
assert.deepStrictEqual([8, 7, 6, 0].map(n => M.starsOf(res(n))), [3, 2, 1, 1]);
assert(M.BONUS_MAX < M.FIRST && M.BONUS_MAX < M.RETRY);
for (const L of M.LEVELS) for (let left = -1; left <= L.secs + 5; left += .5) { const b = M.bonusOf(left, L.secs); assert(Number.isInteger(b) && b >= 0 && b <= M.BONUS_MAX); }
for (let n = 1; n <= 8; n++) assert(M.scoreOf(res(n - 1), M.bonusOf(120, 120)) < M.scoreOf(res(n), M.bonusOf(0, 120)), 'fast with a miss must score below slow and right');
const lv = (...s) => [0, 1, 2, 3, 4].map(i => ({stars:s[i] || 0, best:(s[i] || 0) * 100}));
assert(M.isOpen(lv(), 0) && !M.isOpen(lv(1), 1) && M.isOpen(lv(2), 1) && !M.isOpen(lv(3, 1), 2));
assert(!M.rushOpen(lv(1), 0) && M.rushOpen(lv(2), 0));

// Leaderboard
const P = (name, stars, score, ws = 0, wp = 0) => ({name, stars, score, week:{stars:ws, score:wp}});
const board = M.ranking([P('A', 3, 2000), P('B', 5, 900), P('C', 5, 1000), P('D', 3, 2000)]);
assert.deepStrictEqual(board.map(p => p.name + p.place), ['C1', 'B2', 'A3', 'D3']);
assert.deepStrictEqual(M.mostImproved([P('A', 9, 3000, 9, 2950), P('B', 4, 1500, 2, 800)]).map(p => p.name), ['B']);
assert.deepStrictEqual(M.mostImproved([P('A', 9, 3000, 9, 3000)]), []);
assert.strictEqual(M.mostImproved([P('A', 3, 800), P('B', 3, 800)]).length, 2);
assert.strictEqual(M.weekKey(new Date(2026, 0, 1)), '2025-12-28');
assert.strictEqual(M.weekKey(new Date(2026, 0, 3, 23, 59)), '2025-12-28');
assert.strictEqual(M.weekKey(new Date(2026, 0, 4)), '2026-1-4');

console.log(`All checks passed (${pairs} comparisons, ${serves} ways to serve, ${washed.toLocaleString('en-US')} equal-fraction orders, 20,000 levels).`);

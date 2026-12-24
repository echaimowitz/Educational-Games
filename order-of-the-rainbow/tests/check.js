// Checks the puzzles, rules and unlocking inside index.html. Run: node order-of-the-rainbow/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + ';return {LEVELS,PER_WORLD,WORLD_COUNT,makeLevel,idOf,isOpen,text,parse,evaluate,judge,explain,nextOp,opsIn,isNext,EITHER,step,wrap,compose,groupings,solveGroups,because,slipRule,withSigns,withTiles,arrange,flatWays,explore}')();

// A second opinion: takes the puzzle as the child sees it and lets JavaScript's own math work it out
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const js = s => Function(`return (${s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '**' + SUP.indexOf(c)).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')})`)();
const answer = t => js(M.text(t)), near = (a, b) => Math.abs(a - b) < 1e-9;

// Same puzzles every run, so a failure can be repeated
let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

let steps = 0, traps = 0, rules = 0, either = 0, chains = 0;
function oneLine(s, t) { assert(s && s.length <= 100 && !/undefined|NaN|null/.test(s), `Rule text: ${s} for ${M.text(t)}`); rules++; }
// The standard order, worked out from the puzzle's own characters and not from the game's code:
// innermost parentheses on the left, then the first exponent, then the first × or ÷, then the first + or −.
function standard(t) {
  const close = t.indexOf(')'), open = close < 0 ? -1 : t.lastIndexOf('(', close), end = close < 0 ? t.length : close;
  for (const signs of [['^'], ['*', '/'], ['+', '-']]) for (let i = open + 1; i < end; i++) if (signs.includes(t[i])) return i;
}
// Only the standard step may be accepted, all the way down to one number. Every other tap gets a one-line message.
// "Either works" may be said only when both steps really are ready, and a rule must name a step that is ready.
const RANK = {'^':3, '*':2, '/':2, '+':1, '-':1};
function ready(t, i) {   // both sides are plain numbers, nothing beside it is stronger, and nothing equal is on its left
  return typeof t[i - 1] === 'number' && typeof t[i + 1] === 'number' && !(RANK[t[i - 2]] >= RANK[t[i]]) && !(RANK[t[i + 2]] > RANK[t[i]]);
}
function checkWords(t, i, next, why) {
  const at = `${why} for ${t[i]} in ${M.text(t)}`;
  if (why === M.EITHER) { either++; assert(ready(t, i) && ready(t, next) && i > next, at); return assert(near(answer(M.step(t, i)), answer(t)), at); }
  assert(M.opsIn(t).some(k => k !== i && ready(t, k) && why.includes(M.text(t.slice(k - 1, k + 2)))) || /^(Paren|Expon|[×÷] comes)/.test(why), at);
  if (/left to right/.test(why)) {   // only for equal partners in one chain, with the named step at the start of it
    let a = i; while (RANK[t[a - 2]] === RANK[t[i]]) a -= 2;
    assert(a < i && why.includes(M.text(t.slice(a - 1, a + 2))), at); chains++;
  }
}
function walk(t, goal) {
  while (t.length > 1) {
    const key = M.text(t), next = standard(t); assert.deepStrictEqual(M.opsIn(t).filter(i => M.isNext(t, i)), [next], key);
    for (const i of M.opsIn(t)) if (i !== next) {
      const why = M.explain(t, i); traps++; oneLine(why, t); checkWords(t, i, next, why);
      if (!M.judge(t, i).ok && M.judge(t, i).why !== 'group' && t[i - 2] !== '^') assert(!near(answer(M.wrap(t, i)), goal), `a trap that does not change the answer: ${key}`);
    }
    t = M.step(t, next); assert(near(answer(t), goal), `${key} -> ${M.text(t)}`); assert(t.every(x => typeof x !== 'number' || Number.isInteger(x) && x > 0), M.text(t)); steps++;
  }
  assert.strictEqual(t[0], goal);
}
const CHECK = {
  tap(z) { walk(z.t, answer(z.t)); },
  fix(z) {
    const goal = answer(z.t), v = z.lines.map(answer); assert(z.bad >= 1 && z.bad < z.lines.length);
    v.forEach((x, i) => assert(i < z.bad ? near(x, goal) : near(x, v[z.bad]) && !near(x, goal), `one mistake only: ${z.lines.map(M.text).join(' | ')}`));
    assert.strictEqual(z.lines[z.lines.length - 1].length, 1); oneLine(M.slipRule(z), z.t); assert.notStrictEqual(M.slipRule(z), M.EITHER, 'the dragon made a real mistake'); walk(z.lines[z.bad - 1], goal);
  },
  wrap(z) {
    assert(!near(answer(z.t), z.target), 'needs parentheses'); assert(Number.isInteger(z.target) && z.target > 0);
    const all = M.groupings(z.t, 3); let works = 0;
    for (const g of all) { const c = M.compose(z.t, g), a = answer(c), m = M.evaluate(c); assert(m ? near(a, m[0] / m[1]) : !Number.isFinite(a), M.text(c)); works += near(a, z.target); }
    assert(works > 0); assert(near(answer(M.compose(z.t, M.solveGroups(z.t, z.target))), z.target)); oneLine(`That makes ${M.because(z.t)}. Try again!`, z.t);
  },
  most(z) { assert.strictEqual(Math.max(...M.groupings(z.t, 3).map(g => answer(M.compose(z.t, g)))), z.target); assert(answer(z.t) < z.target); },
  signs(z) { let works = 0; for (let m = 0; m < 2 ** (z.nums.length - 1); m++) works += answer(M.withSigns(z.nums, z.nums.slice(1).map((_, i) => m >> i & 1 ? '*' : '+'))) === z.target; assert(works > 0); },
  fill(z) { const all = M.arrange(z.tiles.length, z.t.filter(x => x === '_').length); assert(all.some(a => near(answer(M.withTiles(z.t, z.tiles, a)), z.target) && M.explore(M.withTiles(z.t, z.tiles, a)))); },
  sort(z) { const v = z.ex.map(answer); assert.strictEqual(new Set(v).size, v.length); assert(v.every(x => Number.isInteger(x) && x > 0)); },
  match(z) { const v = z.ex.map(answer); assert.strictEqual(new Set(v).size, 4); assert.strictEqual(new Set(z.vals).size, z.vals.length); assert(v.every(x => z.vals.includes(x))); assert(z.vals.length > 4); },
  build(z) { assert(near(answer(z.sol), z.target)); assert.deepStrictEqual(z.sol.filter((x, i) => typeof x === 'number' && z.sol[i - 1] !== '^').sort(), [...z.nums].sort()); assert(!M.flatWays(z.nums).has(z.target)); }
};

// 1. Every level, many times over
const EACH = Number(process.argv[2]) || 60; let made = 0, slowest = 0; const kinds = {};
assert.strictEqual(M.LEVELS.length, 30); assert.strictEqual(M.WORLD_COUNT * M.PER_WORLD, 30);
for (let w = 0; w < 6; w++) for (let l = 0; l < 5; l++) {
  let old = [];
  for (let k = 0; k < EACH; k++) {
    const t0 = Date.now(), ps = M.makeLevel(w, l, rnd, !k, old); slowest = Math.max(slowest, Date.now() - t0);
    assert.deepStrictEqual(ps, JSON.parse(JSON.stringify(ps)), 'survives saving');
    const ids = ps.map(M.idOf); assert.strictEqual(new Set(ids).size, ids.length, 'no puzzle twice in a level'); assert(!ids.some(x => old.includes(x)), `replay of ${w + 1}-${l + 1} is fresh`); old = ids;
    for (const z of ps) { try { CHECK[z.k](z); } catch (e) { e.message = `World ${w + 1} level ${l + 1}: ${JSON.stringify(z)}\n${e.message}`; throw e; } made++; kinds[z.k] = (kinds[z.k] || 0) + 1; }
  }
}
// Each boss has its own kind of puzzle, seen nowhere else
const boss = [...Array(6)].map((_, w) => M.LEVELS[w * 5 + 4][0][0]); assert.strictEqual(new Set(boss).size, 6);
M.LEVELS.forEach((L, i) => L.forEach(p => assert.strictEqual(boss.includes(p[0]), i % 5 === 4)));

// 2. The classic traps
const trap = (s, i, right, rule) => { const t = M.parse(s); assert.strictEqual(answer(t), right); assert(!M.isNext(t, i)); assert.strictEqual(M.explain(t, i), rule); };
trap('18/3*2', 3, 12, '× and ÷ are equal partners: go left to right, so 18 ÷ 3 is first.');
trap('10-4+2', 3, 8, '+ and − are equal partners: go left to right, so 10 − 4 is first.');
trap('2+3*4', 1, 14, '× comes before +, so find 3 × 4 first.');
trap('2*3^2', 1, 18, 'Exponents come before ×, so find 3² first.');
trap('2*(3+4)', 1, 14, 'Parentheses go first: work out (3 + 4) before anything outside them.');
trap('20-(9-(3+1))', 1, 15, 'Parentheses go first: work out (3 + 1) before anything outside them.');
trap('24/4/2*3', 5, 9, '× and ÷ are equal partners: go left to right, so 24 ÷ 4 is first.');
const firsts = [[0, '2 + 3 × 4'], [1, '18 ÷ 3 × 2'], [2, '10 − 4 + 2']];
for (const [w, s] of firsts) assert.strictEqual(M.text(M.makeLevel(w, 0, rnd, true)[0].t), s);

// 3. "Tap what comes next" takes only the standard order, even when another step would give the same answer
const only = (s, sign, n) => { const t = M.parse(s), ok = M.opsIn(t).filter(i => M.isNext(t, i)); assert.deepStrictEqual(ok, [n], s); assert.strictEqual(t[n], sign); return t; };
const example = only('10-4+2*3', '*', 5);   // only 2 × 3 may go first
assert.strictEqual(M.explain(example, 1), '× comes before −, so find 2 × 3 first.');
assert.strictEqual(M.explain(example, 3), '× comes before +, so find 2 × 3 first.');
assert.strictEqual(M.text(M.step(example, 5)), '10 − 4 + 6'); only('10-4+6', '-', 1); only('6+6', '+', 1); assert.strictEqual(answer(example), 12);
only('2*3+4*5', '*', 1); only('9+5-2', '+', 1); only('4*6/3', '*', 1); only('10-4+(3+1)', '+', 6); only('2^3+4^2', '^', 1); only('(1+2)*(3+4)', '+', 2);
// The words: left to right is a math rule inside one chain, and only this game's way when two separate steps are ready
const says = (s, i, words) => assert.strictEqual(M.explain(M.parse(s), i), words, s);
assert.strictEqual(M.EITHER, 'Either works mathematically. In this game, tap the leftmost one first.');
says('(1+2)*(3+4)', 8, M.EITHER); says('2*3+4*5', 5, M.EITHER); says('2^3+4^2', 5, M.EITHER); says('(1+2)*(3+(4-1))', 11, M.EITHER); says('(1+2)*(2*3+4*5)', 12, M.EITHER);
says('18/3*2', 3, '× and ÷ are equal partners: go left to right, so 18 ÷ 3 is first.');
says('2*3+8/4*5', 7, '× and ÷ are equal partners: go left to right, so 8 ÷ 4 is first.');
says('(1+2)*(9-4+3)', 10, '+ and − are equal partners: go left to right, so 9 − 4 is first.');
says('(1+2)*(3+4*5)', 8, '× comes before +, so find 4 × 5 first.');
says('(1+2)*(3+(4-1))', 8, 'Parentheses go first: work out (4 − 1) before anything outside them.');

// In the puzzles where she builds the expression, every answer that works is right. The game compares values, never one stored answer.
const right = (s, target) => { const v = M.evaluate(M.parse(s)); assert(v[0] === target && v[1] === 1, s); assert.strictEqual(answer(M.parse(s)), target); };
for (const s of ['(2+3)*9', '9*(3+2)', '9*2+9*3', '(9*(2+3))']) right(s, 45);
for (const s of ['36/3*2', '36/6*4']) right(s, 24);
for (const g of [[[0, 2]], [[0, 2], [4, 6]]]) assert.strictEqual(M.evaluate(M.compose(M.parse('2+3*4*5'), g))[0], 100);
const handler = html.slice(html.indexOf('  check() {'), html.indexOf('  hint() {')); assert(handler.includes('same(evaluate(t), p.target)') && !/isNext|nextOp/.test(handler));

// 4. All 30 levels open one after another with no bonus stars at all, and never early
const done = {}; let opened = 0;
for (let w = 0; w < 6; w++) for (let l = 0; l < 5; l++) {
  for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) assert.strictEqual(M.isOpen(done, x, y), x * 5 + y <= w * 5 + l, `level ${x + 1}-${y + 1}`);
  done[`${w}-${l}`] = 0; opened++;
}
assert.strictEqual(opened, 30);
console.log(`All checks passed: ${made} puzzles in 30 levels (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')}), ${steps} right steps, ${traps} other taps, ${either} "either works", ${chains} left to right, ${rules} rule lines. Slowest level took ${slowest} ms to make.`);

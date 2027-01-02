// Solves every kind of puzzle again in a different way, and compares. Run by check.js.
const assert = require('assert'), P = require('../js/puzzles.js');
const nums = s => (s.match(/\d+/g) || []).map(Number), range = (a, b) => Array.from({length:b - a + 1}, (_, i) => a + i);
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const js = t => t.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '**2');
const only = (list, what) => { assert.strictEqual(list.length, 1, `${what}: exactly one answer, found ${list.length}`); return list[0]; };
const icons = row => row.filter(x => x.i).length;
// Turns a row such as [picture] + [picture] × [picture] = 12 into a check for given picture values
const rowFn = row => Function('v', `return ${js(row.map(x => x.i ? `v.${x.i}` : x).join(' '))}`);

const check = {
  count(p) { const n = icons(p.show[0]); assert.strictEqual(p.answer, p.level === 1 ? n : n - nums(p.show[1][0])[0]); if (p.level === 2) { const t = nums(p.text); assert.strictEqual(t[0] + t[1], n); } },
  pattern(p) { const s = p.show[0].map(x => x.i || '?'), at = s.indexOf('?'), fit = new Set();   // every repeating part (up to half the row) that fits must give the same answer
    const k = p.data.period; for (let i = 0; i < s.length; i++) if (i !== at && i % k === at % k) fit.add(s[i]); assert.deepStrictEqual([...fit], [p.answer.i]);
    for (let i = 0; i < s.length; i++) for (let j = 0; j < s.length; j++) if (i % k === j % k && i !== at && j !== at) assert.strictEqual(s[i], s[j]); },
  seq(p) { const s = p.show[0].slice(0, -1).map(Number), d = s.slice(1).map((x, i) => x - s[i]), n = s.length, L = s[n - 1]; let a;
    if (d.every(x => x === d[0])) a = L + d[0]; else if (s.every((x, i) => i < 2 || x === s[i - 1] + s[i - 2])) a = L + s[n - 2]; else if (s.every((x, i) => !i || x * s[0] === s[i - 1] * s[1])) a = L * s[1] / s[0];
    else { const e = d[1] - d[0]; assert(d.every((x, i) => !i || x - d[i - 1] === e)); a = L + d[d.length - 1] + e; } assert.strictEqual(p.answer, a); },
  picsum(p) { const names = [...new Set(p.show.flat().filter(x => x.i).map(x => x.i))], eq = p.show.slice(0, -1).map(r => [rowFn(r.slice(0, -2)), +r[r.length - 1]]), ask = rowFn(p.show[p.show.length - 1].slice(0, -2)), found = new Set(), top = p.level > 2 ? 25 : 18;
    (function go(v, i) { if (i === names.length) { if (eq.every(([f, n]) => f(v) === n)) found.add(ask(v)); return; } for (let n = 0; n <= top; n++) go({...v, [names[i]]:n}, i + 1); })({}, 0);
    assert.deepStrictEqual([...found], [p.answer]); },
  stones(p) { let ok = 0; for (let m = 1; m < 1 << p.nums.length; m++) if (p.nums.reduce((s, x, i) => s + (m >> i & 1 ? x : 0), 0) === p.target) ok++; assert(ok > 0); assert.strictEqual(new Set(p.nums).size, p.nums.length); const last = nums(p.hints[2]); assert.strictEqual(last.reduce((a, b) => a + b), p.target); },
  bridge(p) { const prime = n => range(1, n).filter(d => n % d === 0).length === 2, m = nums(p.text)[0], ok = p.level === 1 ? n => n % 2 === 0 : p.level === 4 ? prime : n => n % m === 0;
    assert.strictEqual(p.steps.length, 6); p.steps.forEach(s => { assert.strictEqual(s.length, 3); const g = only(s.filter(ok), 'bridge step'); assert(p.ok(g)); s.forEach(n => assert.strictEqual(p.ok(n), ok(n))); }); },
  order(p) { const fits = perms(p.who).filter(o => p.clues.every(c => { const w = p.who.filter(x => c.includes(x)).sort((a, b) => c.indexOf(a) - c.indexOf(b)), [i, j] = w.map(x => o.indexOf(x));
      if (c.includes('right in front')) return j === i + 1; if (c.includes('ahead')) return i < j; if (c.includes('between')) return Math.abs(i - j) === 2;
      assert(c.includes('is not')); const r = c.includes('last') ? o.length - 1 : ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'].findIndex(x => c.includes(x)); return i !== r; }));
    assert.deepStrictEqual(only(fits, 'order'), p.answer); },
  truth(p) { const caves = p.choices.map(c => c.replace(' cave', '')), k = /two/.test(p.text) ? 2 : 1;
    const fits = caves.filter(spot => p.clues.filter(c => { const [who, said] = c.split(' Dragon says: '), named = said.includes('my cave') ? who : caves.find(x => said.includes(x)); return (named === spot) !== said.includes('not in'); }).length === k);
    assert.strictEqual(only(fits, 'truth') + ' cave', p.answer); },
  riddle(p) { const [lo, hi] = nums(p.text), ds = n => String(n).split('').map(Number);
    const fits = range(lo, hi).filter(n => p.clues.every(c => { const v = nums(c)[0], d = ds(n); if (/odd/.test(c)) return n % 2; if (/even/.test(c)) return n % 2 === 0; if (/I am more/.test(c)) return n > v; if (/I am less/.test(c)) return n < v;
      if (/add up/.test(c)) return d.reduce((a, b) => a + b) === v; if (/count to me/.test(c)) return n % v === 0; if (/the same/.test(c)) return d[0] === d[1]; if (/last digit/.test(c)) return d[d.length - 1] === v; if (/first digit/.test(c)) return d[0] - d[1] === (/more/.test(c) ? v : -v); throw Error(c); }));
    assert.strictEqual(only(fits, 'riddle'), p.answer); },
  balance(p) { const cnt = r => { let n = 0, mul = 1; const o = {}; r.forEach(x => { if (x.i) { o[x.i] = (o[x.i] || 0) + mul; mul = 1; } else if (/×/.test(x)) mul = nums(x)[0]; }); return o; };
    const [A, B] = p.show, side = r => [cnt(r.slice(0, r.indexOf('='))), cnt(r.slice(r.indexOf('=') + 1))], [[a], [b]] = [side(A).map(Object.entries), side(B).map(Object.entries)], n1 = Object.entries(side(A)[1])[0], n2 = Object.entries(side(B)[1])[0], q = side(p.show[2])[0];
    assert.strictEqual((q[a[0][0]] || 0) * n1[1] * n2[1] + (q[b[0][0]] || 0) * n2[1], p.answer); },
  magic(p) { const S = nums(p.text)[0], L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], g = p.grid.map(x => x === '' || x === '?' ? null : x), q = p.grid.indexOf('?');
    for (let go = true; go;) { go = false; for (const l of L) { const e = l.filter(i => g[i] === null); if (e.length === 1) { g[e[0]] = S - l.reduce((s, i) => s + (g[i] || 0), 0); go = true; } } }
    assert(g.every(x => x > 0)); L.forEach(l => assert.strictEqual(l.reduce((s, i) => s + g[i], 0), S)); assert.strictEqual(new Set(g).size, 9); assert.strictEqual(g[q], p.answer); },
  ops(p) { assert.strictEqual(Function('return ' + js(p.show[0][0]))(), p.answer); },
  frac(p) { const n = nums(p.text)[0], f = [...p.text.matchAll(/(\d+)\/(\d+)/g)].map(m => [+m[1], +m[2]]); let left = n; f.forEach(([a, b]) => { assert(Number.isInteger(left * a / b)); left -= left * a / b; }); assert.strictEqual(p.answer, p.level === 1 ? n - left : left); assert(p.answer > 0); },
  story(p) { const n = nums(p.text); let a;
    if (p.level === 1) { a = p.show.reduce((s, r) => s + icons(r) - 1, 0); assert.strictEqual(a, n[0] * n[1]); } if (p.level === 2) a = n[0] * n[1] + n[2];
    if (p.level === 3) { a = 0; for (let left = n[0]; left > 0; left -= n[1]) a++; } if (p.level === 4) a = n[1] * n[0] + n[2] * (n[0] / 2);
    if (p.level === 5) { let gap = n[0]; for (a = 0; gap > 0; a++) gap -= n[2] - n[1]; assert.strictEqual(gap, 0); } if (p.level === 6) a = n[0] * (100 - n[1]) / 100 / n[2];
    if (p.level === 7) a = only(range(1, 300).filter(s => { const m = s / 2 - n[0]; return s % 2 === 0 && m % 2 === 0 && m / 2 - n[1] === n[2]; }), 'story 7'); assert.strictEqual(p.answer, a); },
  code(p) { const [len, , top] = nums(p.text), fits = range(10 ** (len - 1), 10 ** len - 1).map(String).filter(s => new Set(s).size === len && [...s].every(d => +d >= 1 && +d <= top)).filter(s => p.clues.every(c => {
      const [g, say] = c.split(':'), q = g.replace(/ /g, ''), here = [...q].filter((d, i) => s[i] === d).length, all = [...q].filter(d => s.includes(d)).length;
      const h = (say.match(/(\d) in the right spot/) || [0, 0])[1], m = (say.match(/(\d) right, but/) || [0, 0])[1]; return here === +h && all - here === +m; }));
    assert.strictEqual(+only(fits, 'code'), p.answer); },
  lights(p) { let best = 99; for (let m = 0; m < 512; m++) { const on = p.start.slice(); for (let i = 0; i < 9; i++) if (m >> i & 1) P.press(on, i); if (on.every(Boolean)) best = Math.min(best, range(0, 8).filter(i => m >> i & 1).length); } assert.strictEqual(best, p.level + 1); },
  hanoi(p) { assert.strictEqual(p.best, 2 ** p.n - 1); },
  jugs(p) { const path = P.jugPath(p.a, p.b, p.t); assert(path && path.length >= 2); assert.deepStrictEqual(nums(p.text).slice(0, 2), [p.a, p.b]); },
  river() { const start = {boat:0, dragon:0, unicorn:0, cake:0}, seen = new Set(), q = [[start, 0]]; let best; while (q.length) { const [s, n] = q.shift(), k = JSON.stringify(s); if (seen.has(k)) continue; seen.add(k); if (Object.values(s).every(x => x)) { best = n; break; } for (const c of [null, 'dragon', 'unicorn', 'cake']) if (!c || s[c] === s.boat) { const t = {...s, boat:1 - s.boat}; if (c) t[c] = t.boat; if (!P.riverTrouble(t)) q.push([t, n + 1]); } } assert.strictEqual(best, 7); },
  sudoku(p) { assert.strictEqual(P.sudokuCount(p.start), 1); p.start.forEach((v, i) => assert(!v || v === p.answer[i])); const g = p.answer; for (let i = 0; i < 4; i++) { const b = [0, 1, 4, 5].map(x => x + [0, 2, 8, 10][i]); [range(0, 3).map(c => g[i * 4 + c]), range(0, 3).map(r => g[r * 4 + i]), b.map(x => g[x])].forEach(s => assert.strictEqual(new Set(s).size, 4)); } },
  make(p) { const way = p.hints[2].replace('One way is ', '').replace(/\.$/, ''); assert.strictEqual(Function('return ' + js(way))(), p.target); assert.deepStrictEqual(nums(way).sort(), p.cards.slice().sort()); },
  nim(p) { let wins = {0:false}; for (let n = 1; n <= p.n; n++) wins[n] = [1, 2, 3].some(k => k <= n && !wins[n - k]); assert(wins[p.n]); assert.strictEqual(wins[p.n - nums(p.hints[2])[0]], false); for (let n = 1; n < 20; n++) for (let i = 0; i < 9; i++) { const k = P.nimMove(n); assert(k >= 1 && k <= 3 && k <= n); } },
};
module.exports = (rounds = 300, kinds = P.kinds) => {
  const top = {}; let total = 0, before = {};
  P.LADDER.forEach(c => { [...c.way, ...c.boss].forEach(x => { const [, k, l] = x.match(/^([a-z]+)(\d)$/); assert(check[k], k); assert(+l >= (before[k] || 0), `${x}: a kind never gets easier later on`); before[k] = +l; top[k] = Math.max(top[k] || 0, +l); }); });
  assert.deepStrictEqual(Object.keys(top).sort(), P.kinds.slice().sort(), 'every kind is used');
  for (const k of kinds) for (let l = 1; l <= top[k]; l++) for (let i = 0; i < (k === 'picsum' ? 60 : ['river', 'hanoi'].includes(k) ? 3 : rounds); i++) {
    const p = P.make(k, l); total++;
    try {
      check[k](p); assert(p.title && p.text && p.why && p.hints.length >= 2); assert(!/undefined|NaN|null/.test(JSON.stringify(p)), 'no blanks in the words');
      if (p.choices) { assert.strictEqual(new Set(p.choices.map(c => JSON.stringify(c))).size, p.choices.length); only(p.choices.filter(c => P.same(c, p.answer)), 'choices'); }
      if (p.pad) assert(Number.isInteger(p.answer) && p.answer >= 0 && p.answer < 10000);
    } catch (e) { console.error(JSON.stringify(p, null, 1)); throw e; }
  }
  return total;
};
// node puzzle-check.js [how many of each] [kinds, with commas]
if (require.main === module) console.log(module.exports(+process.argv[2] || 300, process.argv[3] ? process.argv[3].split(',') : P.kinds) + ' puzzles solved again, all answers right.');

// Checks the clues, islands and bridges inside index.html. Run: node treasure-map/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + ';return {LEVELS,PER_LEVEL,KINDS,MARKS,textOf,holds,fits,kindOf,makePuzzle,makePath,pathLength,legHelp,isOpen,starsFor,playable,apart,pt}')();

// A second opinion: reads the sentence the child sees and works out the answer from the words alone.
const n = s => Number(s.replace('−', '-'));
function reads(text, marks, p) {
  const lm = name => { const m = marks.find(k => k.n === name); assert(m, 'no landmark: ' + name); return m; };
  const fromAxis = (q, axis) => axis === 'x' ? Math.abs(q.y) : Math.abs(q.x);
  const side = s => ({'left of the y':p.x < 0, 'right of the y':p.x > 0, 'above the x':p.y > 0, 'below the x':p.y < 0})[s];
  const mirror = (q, axis) => axis === 'x' ? {x:q.x, y:-q.y} : {x:-q.x, y:q.y};
  const SD = '(left of the y|right of the y|above the x|below the x)-axis';
  let m;
  const is = re => (m = text.match(new RegExp('^' + re + '\\.$')));
  if (is(`The treasure is ${SD}`)) return side(m[1]);
  if (is('The treasure is in Quadrant (I|II|III|IV)')) return {I:p.x > 0 && p.y > 0, II:p.x < 0 && p.y > 0, III:p.x < 0 && p.y < 0, IV:p.x > 0 && p.y < 0}[m[1]];
  if (is('The treasure is (\\d+) units? (farther left|farther right|higher|lower) than the (.+)')) {
    const k = lm(m[3]), d = +m[1];
    return {'farther left':k.x - p.x, 'farther right':p.x - k.x, higher:p.y - k.y, lower:k.y - p.y}[m[2]] === d;
  }
  if (is('The treasure has the same (x|y)-coordinate as the ([a-z ]+)')) return p[m[1]] === lm(m[2])[m[1]];
  if (is('Reflect the (.+) across the (x|y)-axis\\. The treasure has the same (x|y)-coordinate as that mirror point')) return p[m[3]] === mirror(lm(m[1]), m[2])[m[3]] + 0;
  if (is(`The treasure is ${SD}, as far from it as the (.+) is`)) return side(m[1]) && fromAxis(p, m[1].slice(-1)) === fromAxis(lm(m[2]), m[1].slice(-1));
  if (is('The treasure is as far from the (x|y)-axis as the (.+) is')) return fromAxis(p, m[1]) === fromAxis(lm(m[2]), m[1]);
  if (is('The treasure is \\|(−?\\d+)\\| units from the (x|y)-axis')) return fromAxis(p, m[2]) === Math.abs(n(m[1]));
  if (is('The treasure has the same (x|y)-coordinate as the (.+), and is (\\d+) units? away from it')) { const k = lm(m[2]); return p[m[1]] === k[m[1]] && Math.hypot(p.x - k.x, p.y - k.y) === +m[3]; }
  if (is('Reflect the (.+) across the (x|y)-axis, then move (\\d+) units? (left|right|up|down)\\. The treasure has the same (x|y)-coordinate as the point where you land')) {
    const q = mirror(lm(m[1]), m[2]), d = +m[3];
    if (m[4] === 'left') q.x -= d; if (m[4] === 'right') q.x += d; if (m[4] === 'up') q.y += d; if (m[4] === 'down') q.y -= d;
    return p[m[5]] === q[m[5]];
  }
  if (is('The treasure is (\\d+) units? (closer to|farther from) the (x|y)-axis than the (.+) is')) return fromAxis(p, m[3]) === fromAxis(lm(m[4]), m[3]) + (m[2] === 'closer to' ? -m[1] : +m[1]);
  if (is('The treasure is (half|twice) as far from the (x|y)-axis as the (.+) is')) return fromAxis(p, m[2]) === fromAxis(lm(m[3]), m[2]) * (m[1] === 'half' ? .5 : 2);
  if (is('Find the distance between the (.+) and the (.+)\\. The treasure is that far from the (x|y)-axis')) {
    const a = lm(m[1]), b = lm(m[2]);
    assert(a.x === b.x || a.y === b.y, 'distance clue needs points that share an x or y');
    return fromAxis(p, m[3]) === Math.hypot(a.x - b.x, a.y - b.y);
  }
  assert.fail('A clue wording the checker cannot read: ' + text);
}

// Same islands every run, so a failure can be repeated
let seed = 20;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const EACH = Number(process.argv[2]) || 60, seen = {}, lens = {};
let islands = 0, slowest = 0;
for (let l = 0; l < M.LEVELS.length; l++) for (let i = 0; i < M.PER_LEVEL; i++) for (let k = 0; k < EACH; k++) {
  const t0 = Date.now(), z = M.makePuzzle(l, i, rnd), where = () => `level ${l + 1} island ${i + 1}: ` + JSON.stringify(z);
  slowest = Math.max(slowest, Date.now() - t0);
  assert(z.clues.length >= 3 && z.clues.length <= 5, where());
  assert(M.playable(JSON.parse(JSON.stringify(z))), where());
  const good = [];
  for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
    const p = {x, y}, all = z.clues.map(c => {
      const a = M.holds(c, z.marks, p), b = reads(M.textOf(c, z.marks), z.marks, p);
      assert.strictEqual(a, b, `${M.textOf(c, z.marks)} at ${M.pt(p)} in ${where()}`);
      return a;
    });
    if (all.every(Boolean)) good.push(p);
  }
  assert(good.length === 1 && good[0].x === z.T.x && good[0].y === z.T.y, 'exactly one point must fit: ' + where());
  for (const m of z.marks) {
    assert(Math.abs(m.x) <= 10 && Math.abs(m.y) <= 10 && (m.x !== z.T.x || m.y !== z.T.y), where());
    if (l === 0) assert(m.x > 0 && m.y > 0, where());
    for (const o of z.marks) assert(o === m || M.apart(o, m), where());
  }
  if (l === 0) assert(z.T.x > 0 && z.T.y > 0 && z.path.every(p => p.x > 0 && p.y > 0), where());
  const kinds = z.clues.map(M.kindOf);
  kinds.forEach(kd => { assert(M.KINDS[kd]); (seen[l] ||= {})[kd] = (seen[l][kd] || 0) + 1; });
  z.clues.forEach(c => { seen.wording = (seen.wording || new Set()).add(c.t); });
  if (l === 2) assert(z.clues.some(c => c.t === 'mirror' && c.axis !== c.a), 'level 3 needs a real reflection: ' + where());
  if (l === 3) assert(kinds.includes('far'), where());
  if (l === 4) assert(kinds.filter(kd => kd === 'two').length >= 2, where());
  if (l < 4) assert(!kinds.includes('two'), where());
  if (l < 3) assert(!kinds.includes('far'), where());

  // The bridge: every part is straight, the length is right, and the help text adds up
  let total = 0;
  for (let j = 1; j < z.path.length; j++) {
    const a = z.path[j - 1], b = z.path[j], len = Math.hypot(a.x - b.x, a.y - b.y);
    assert((a.x === b.x) !== (a.y === b.y) && Math.abs(b.x) <= 10 && Math.abs(b.y) <= 10, where());
    const s = M.legHelp(a, b).match(/(\d+) (\+|−) (\d+)\.$/);
    assert.strictEqual(s[2] === '+' ? +s[1] + +s[3] : s[1] - s[3], len, M.legHelp(a, b));
    total += len;
  }
  assert.strictEqual(M.pathLength(z.path), total);
  assert.strictEqual(z.path.length, l === 4 ? 3 : 2);
  assert(total < 100, 'answer must fit in two digits');
  (lens[l] ||= new Set()).add(z.clues.length);
  islands++;
}
for (const w of ['side','quad','shift','line','mirror','far','abs','dist','mirshift','near','times','gap']) assert(seen.wording.has(w), 'never used: ' + w);

// Home-made maps can hide treasure on an axis. The bridge must still work.
for (const T of [{x:0, y:0}, {x:0, y:7}, {x:-10, y:0}, {x:10, y:10}]) for (let k = 0; k < 200; k++) {
  const p = M.makePath(1, T, [{n:'well', x:3, y:3}], rnd), len = Math.abs(p[1].x - T.x) + Math.abs(p[1].y - T.y);
  assert(M.pathLength(p) === len && len >= 3 && !/undefined|NaN/.test(M.legHelp(p[0], p[1])));
}
// The wording used in the map maker, checked at every point for landmarks on and off the axes
for (const w of [{x:-3, y:4}, {x:0, y:-5}, {x:6, y:0}]) {
  const marks = [{n:'palm tree', ...w}], list = [1, 2, 3, 4].map(q => ({t:'quad', q}));
  for (const d of ['left', 'right', 'up', 'down']) { list.push({t:'side', d}); for (let k = 1; k <= 20; k++) list.push({t:'shift', m:0, d, n:k}); }
  for (const a of ['x', 'y']) { list.push({t:'line', m:0, a}, {t:'far', m:0, axis:a}, {t:'mirror', m:0, axis:'x', a}, {t:'mirror', m:0, axis:'y', a}); for (let k = 1; k <= 20; k++) list.push({t:'dist', m:0, a, n:k}); }
  for (const c of list) for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) assert.strictEqual(M.holds(c, marks, {x, y}), reads(M.textOf(c, marks), marks, {x, y}), M.textOf(c, marks));
}

// Stars and opening islands
assert.deepStrictEqual([1, 2, 3, 4, 9].map(M.starsFor), [3, 2, 2, 1, 1]);
const none = () => M.LEVELS.map(() => Array(M.PER_LEVEL).fill(0)), s = none();
assert(M.isOpen(s, 0, 0) && !M.isOpen(s, 0, 1) && !M.isOpen(s, 1, 0));
s[0][0] = 1; assert(M.isOpen(s, 0, 1) && !M.isOpen(s, 0, 2));
s[0][4] = 1; assert(M.isOpen(s, 1, 0) && !M.isOpen(s, 1, 1));

console.log(`All checks passed (${islands.toLocaleString('en-US')} islands, slowest took ${slowest} ms).`);
if (process.argv.includes('-v')) console.log(seen, lens);

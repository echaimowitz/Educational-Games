// Checks the arithmetic and rules inside index.html. Run: node garden-builder/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + ';return {LEVELS,PER_LEVEL,KINDS,fmt,split,cutsOf,partsOf,kindOf,tileOf,zeroSlip,isOpen,makeNumbers,snap,startPos,splitAdvice}')();

// The worked example from the design
assert.deepStrictEqual(M.partsOf(23, 14).map(p => p.p), [200, 30, 80, 12]);
assert.deepStrictEqual(M.cutsOf(347), [300, 340]);
assert.strictEqual(M.fmt(1234567), '1,234,567');

// Every garden the game can make, not a sample
const digits = (len, lo = 1) => { const out = []; for (let n = 10 ** (len - 1); n < 10 ** len; n++) if (!String(n).includes('0') && n % 10 >= 2) out.push(n); return out; };
const middleZero = []; for (let h = 1; h <= 9; h++) for (let o = 2; o <= 9; o++) middleZero.push(h * 100 + o);
assert.deepStrictEqual(M.partsOf(305, 24).map(p => [p.a, p.b, p.p]), [[300,20,6000], [5,20,100], [300,4,1200], [5,4,20]]);
let gardens = 0;
M.LEVELS.forEach(L => {
  for (const a of L.a === 3 ? [...digits(3), ...middleZero] : digits(L.a)) for (const b of digits(L.b)) {
    const parts = M.partsOf(a, b);
    assert.strictEqual(parts.length, (middleZero.includes(a) ? 2 : L.a) * L.b);
    assert.strictEqual(parts.reduce((s, p) => s + p.p, 0), a * b);
    for (const p of parts) {
      const t = M.tileOf(p.a, p.b);
      assert.strictEqual(t.across * t.down * t.v, p.p);
      assert(t.across <= 9 && t.down <= 9 && M.KINDS[M.kindOf(p.a, p.b)]);
    }
    gardens++;
  }
});

// Random gardens only ever use numbers covered above
M.LEVELS.forEach((L, l) => {
  const plain = new Set(digits(L.a)), zero = new Set(middleZero), B = new Set(digits(L.b));
  for (let i = 0; i < 20000; i++) { const [a, b] = M.makeNumbers(l, i % 6, Math.random), A = l >= 2 && i % 6 >= 4 ? zero : plain; assert(A.has(a) && B.has(b), `${a} x ${b}`); }
});

// Every dividing line can be reached on a small phone, starts away from the answer, and gets true advice
const names = {'0x0':[7,4], '1x0':[20,4], '1x1':[20,10], '2x0':[300,4], '2x1':[300,10]};
for (const k in names) assert.strictEqual(M.kindOf(...names[k]), k);
const stretches = [];
for (const n of digits(2)) stretches.push([0, n, M.cutsOf(n), 130]);
for (const n of digits(3)) { const [h, t] = M.cutsOf(n); stretches.push([0, n, [h, t], 230], [h, n, [t], 147], [0, t, [h], 160]); }
for (const n of middleZero) stretches.push([0, n, M.cutsOf(n), 230]);
for (const [lo, hi, targets, px] of stretches) {
  const per = px / (hi - lo), reach = new Set();
  for (let x = 0; x <= px; x += .5) { const v = M.snap(lo + x / per, lo, hi, per); assert(v > lo && v < hi); reach.add(v); }
  // targets[0] is always needed; a second one gets its own zoomed-in line later
  assert(reach.has(targets[0]), `cannot reach ${targets[0]} between ${lo} and ${hi}`);
  assert(!targets.includes(M.startPos(lo, hi, targets)), `line starts on the answer: ${lo}-${hi}`);
  for (const v of reach) if (!targets.includes(v)) {
    const s = M.splitAdvice(v, lo, hi), [x, y] = s.match(/\d+/g).map(Number);
    assert.strictEqual(x + y, hi - lo);
    if (/another ten/.test(s)) assert(y >= 10 && y < 20);
    if (/more tens/.test(s)) assert(y >= 20);
    if (/more hundreds/.test(s)) assert(y >= 100, s);
  }
}

// Zeros slips and unlocking
assert(M.zeroSlip(28, 280) && M.zeroSlip(20, 200) && !M.zeroSlip(280, 280) && !M.zeroSlip(270, 280) && !M.zeroSlip(0, 280));
const slots = first => [first, [0,0,0,0,0,0], [0,0,0,0,0,0], [0,0,0,0,0,0]];
assert(M.isOpen(slots([0,0,0,0,0,0]), 0));
assert(!M.isOpen(slots([2,2,2,2,1,1]), 1), 'four no-hint gardens must not open Level 2');
assert(M.isOpen(slots([2,2,2,2,2,0]), 1), 'five no-hint gardens must open Level 2');

console.log(`All checks passed (${gardens.toLocaleString('en-US')} gardens, ${stretches.length} dividing lines).`);

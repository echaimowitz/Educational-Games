// Checks the arithmetic and rules inside index.html. Run: node pet-shop-change/tests/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const math = html.split('/* MATH-START')[1].split('/* MATH-END */')[0].replace(/^[\s\S]*?\*\//, '');
const M = new Function(math + ';return {LEVELS,PER_DAY,KINDS,CAP,TRADES,fmt,sum,places,totalOf,valueOf,carries,makeCustomer,totalSlip,countUp,offPlaces,adviceFor,typeKey,readTyped,isOpen}')();
const eq = assert.strictEqual;

// Money text, and dollars, dimes and pennies, for every amount the keypad can make
for (let c = 0; c < 10000; c++) {
  eq(M.fmt(c), '$' + (c / 100).toFixed(2));
  const [d, t, p] = M.places(c); eq(d * 100 + t * 10 + p, c); assert(t < 10 && p < 10);
}

// The example from the design
eq(M.totalOf({prices:[345, 120], sale:0}), 465);
eq(M.countUp(465, 1000).map(s => s.text).join('; '), 'add 5 pennies to get to $4.70; add 3 dimes to get to $5.00; add 5 dollars to get to $10.00');

// Counting up always lands on the bill and adds up to the change
for (const bill of [500, 1000, 2000]) for (let t = 1; t < bill; t++) {
  const s = M.countUp(t, bill);
  eq(M.sum(s.map(x => x.n * x.unit)), bill - t); eq(s[s.length - 1].at, bill);
  assert(s.every(x => Number.isInteger(x.n) && (x.unit === 100 || x.n < 10)));
}

// Customers at every level
let made = 0;
M.LEVELS.forEach((L, l) => {
  let withCarry = 0, several = 0; const counts = new Set();
  for (let day = 0; day < 3000; day++) {
    const seen = [];
    for (let i = 0; i < M.PER_DAY; i++) {
      const c = M.makeCustomer(l, i, Math.random, seen), t = M.totalOf(c), n = c.prices.length;
      assert(!seen.includes(t), 'same total twice in a day'); seen.push(t); counts.add(n); made++;
      assert(n >= 1 && n <= 3 && c.prices.every(p => Number.isInteger(p) && p >= 50));
      assert(t > 0 && t < c.bill, 'the bill must be larger than the total');
      eq(c.sale, l === 4 ? 25 : 0);
      if (l === 0) { assert(t < 500 && c.prices.every(p => p % 10 === 0)); eq(c.bill, 500); }
      if (l === 1) { assert(t < 500 && c.prices.some(p => p % 10)); eq(c.bill, 500); }
      if (l === 2) eq(c.bill, 1000);
      if (l === 3) { eq(c.bill, 2000); eq(n, 3); }
      if (l === 4) eq(c.bill, t < 1000 ? 1000 : 2000);
      if (n > 1) { several++; if (M.carries(c.prices).toDollars) withCarry++; }
      // Both amounts can be shown with the money in the tray
      for (let v of [t, c.bill - t]) for (const k of M.KINDS) { const need = Math.floor(v / k); assert(need <= M.CAP[k]); v -= need * k; }

      // Carries are what is left after adding each place on its own
      const k = M.carries(c.prices), all = M.sum(c.prices);
      eq(Math.floor(all / 100), M.sum(c.prices.map(p => Math.floor(p / 100))) + k.toDollars);
      // Leaving the carried dollar out is a carrying slip; other slips are not
      if (k.toDollars) eq(M.totalSlip(c, t - 100), 'carry', JSON.stringify(c));
      else if (!c.sale) assert.notStrictEqual(M.totalSlip(c, t - 100), 'carry');
      assert.notStrictEqual(M.totalSlip(c, t + 100), 'carry');
      eq(M.totalSlip(c, t + 1), 'total');
      // Leaving out only the pennies' carry is never blamed on the decimal point
      const noDime = t - 10 * k.toDimes;
      if (k.toDimes) eq(M.totalSlip(c, noDime), 'pennies', JSON.stringify(c));
      if (c.sale && k.toDollars === 0) eq(M.totalSlip(c, all), 'nosale');

      // Feedback names exactly the places that are off
      for (const x of [t + 1, t + 10, t + 100, t - 1, Math.floor(Math.random() * 10000)]) if (x !== t && x >= 0) {
        const a = M.adviceFor('total', c, x), look = a.split('.')[0];
        ['dollars', 'dimes', 'pennies'].forEach((w, i) => eq(look.includes(w), M.offPlaces(x, t).includes(i)));
        assert(!/undefined|NaN/.test(a + M.adviceFor('change', c, x)));
      }
    }
  }
  assert(withCarry / several > .4 && withCarry / several < .8, `Level ${l + 1} carries in ${withCarry} of ${several}`);
  assert.deepStrictEqual([...counts].sort(), l === 3 ? [3] : [1, 2, 3]);
});
eq(M.totalSlip({prices:[395, 107], sale:0}, 492), 'pennies');      // 5.02: 9 dimes and 12 pennies, the new dime was forgotten
eq(M.totalSlip({prices:[395, 107], sale:0}, 402), 'carry');        // the new dime was used, the new dollar forgotten
eq(M.totalSlip({prices:[388, 145], sale:0}, 423), 'carry');        // 5.33 with neither carry
eq(M.totalSlip({prices:[128, 115], sale:0}, 233), 'pennies');      // 2.43 without the penny carry
eq(M.totalSlip({prices:[128, 115], sale:0}, 143), 'total');

// Trading never changes the amount
for (const k in M.TRADES) eq(k * 10, M.TRADES[k]);

// Every amount can be typed, and 4.6 and .5 are read correctly
const type = s => [...s].reduce((t, k) => M.typeKey(t, k) ?? t, '');
for (let c = 0; c < 10000; c++) eq(M.readTyped(type((c / 100).toFixed(2))), c);
eq(M.readTyped(type('4.6')), 460); eq(M.readTyped(type('.5')), 50); eq(M.readTyped(type('07')), 700);
eq(M.readTyped(''), null); eq(M.typeKey('46', '5'), null); eq(M.typeKey('4.65', '1'), null); eq(M.typeKey('4.', '.'), null);

// Finishing a day opens the next level
assert(M.isOpen([0,0,0,0,0], 0) && !M.isOpen([0,0,0,0,0], 1) && M.isOpen([1,0,0,0,0], 1) && !M.isOpen([1,0,0,0,0], 2));

console.log(`All checks passed (${made.toLocaleString('en-US')} customers).`);

/* Math Quest — more topics (stage 2): real-world math, logic & number puzzles, mental-math tricks,
 * pre-algebra & geometry stretch. All of these take (level, grade): Grades 4–5 get one version,
 * Grades 6–8 a harder one. Same answer format as questions.js. */
(function () {
  'use strict';
  const MQ = window.MQ, Q = MQ.Q;
  const { R, pick, gcd, shuffle, nz, MINUS, rnd, fmt, sp, fr, money, pw, lv, big, term, constTerm, fracHTML, num, cash, frac, choice, choiceFixed } = Q.h;
  const reg = Q.register;
  const lo = (g) => g <= 5;
  const cents = (c) => money(c / 100);

  // ======================= 🛒 TREASURE MARKET: real-world math =======================
  const ITEMS = [['🎀', 'hair bow'], ['🧸', 'teddy bear'], ['🖍️', 'crayon box'], ['🍪', 'cookie'], ['🎨', 'paint set'], ['📓', 'notebook'], ['🧃', 'juice box'], ['🪀', 'yo-yo'], ['💍', 'ring'], ['🦄', 'unicorn sticker pack']];
  reg('r_money', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const [a, b] = shuffle(ITEMS).slice(0, 2), pa = 5 * R(21, 199), pb = 5 * R(21, 199); return { q: `At the Treasure Market, a ${a[0]} ${a[1]} costs <b>${cents(pa)}</b> and a ${b[0]} ${b[1]} costs <b>${cents(pb)}</b>. How much for both?`, a: cash((pa + pb) / 100), hint: `Line up the decimal points and add. (Or add the dollars, then the cents.)`, explain: `${cents(pa)} + ${cents(pb)} = ${cents(pa + pb)}.` }; }
      if (l === 2) {
        const bill = pick([1000, 2000]), items = shuffle(ITEMS).slice(0, 3), ps = items.map(() => 5 * R(40, Math.floor(bill / 5 / 4))), tot = ps.reduce((s, x) => s + x, 0);
        if (tot >= bill) return Q.generate('r_money', l, null, g);
        return { q: `You buy ${items.map((it, i) => `a ${it[0]} ${it[1]} (<b>${cents(ps[i])}</b>)`).join(', ')}. You pay with a <b>${cents(bill)}</b> bill. How much change do you get?`, a: cash((bill - tot) / 100), hint: `First add up the prices. Then subtract the total from ${cents(bill)}.`, explain: `Total: ${cents(tot)}. Change: ${cents(bill)} − ${cents(tot)} = ${cents(bill - tot)}.` };
      }
      const it = pick(ITEMS), price = 5 * R(25, 160), have = 100 * R(5, 30), n = Math.floor(have / price);
      return { q: `You have <b>${cents(have)}</b>. Each ${it[0]} ${it[1]} costs <b>${cents(price)}</b>. What is the <b>most</b> you can buy?`, a: num(n), hint: `Keep adding ${cents(price)} (or divide) until you would go over ${cents(have)}.`, explain: `${n} × ${cents(price)} = ${cents(n * price)}, and one more would be ${cents((n + 1) * price)}, too much. So ${n}.` };
    }
    if (l === 1) { const it = pick(ITEMS), n = R(3, 12), p = 5 * R(31, 499); return { q: `A store sells ${it[0]} ${it[1]}s for <b>${cents(p)}</b> each. What do <b>${n}</b> cost?`, a: cash((n * p) / 100), hint: `Multiply ${n} × ${cents(p)}. Try ${n} × ${Math.round(p / 100)} dollars first to estimate.`, explain: `${n} × ${cents(p)} = ${cents(n * p)}.` }; }
    if (l === 2) { const pr = 4 * R(5, 30), d = pick([10, 20, 25, 50]), c = R(2, 8); const sale = pr - (pr * d) / 100; if (sale <= c) return Q.generate('r_money', l, null, g); return { q: `A jacket costs <b>$${pr}.00</b>. It is <b>${d}% off</b>, and then you use a <b>$${c}.00 coupon</b>. What do you pay?`, a: cash(sale - c), hint: `Take ${d}% off first, then subtract the coupon.`, explain: `${d}% of $${pr} = $${(pr * d) / 100}; $${pr} − $${(pr * d) / 100} = $${sale}; $${sale} − $${c} = ${money(sale - c)}.` }; }
    const tax = pick([5, 6, 8, 10]), p = (tax === 5 ? 20 : tax === 6 || tax === 8 ? 50 : 10) * R(tax === 10 ? 75 : 15, tax === 10 ? 450 : tax === 5 ? 225 : 90), budget = 100 * R(30, 120), each = Math.round(p * (100 + tax)) / 100, n = Math.floor((budget * 100) / Math.round(p * (100 + tax)));
    if (n < 2) return Q.generate('r_money', l, null, g);
    return { q: `You have <b>${cents(budget)}</b> to spend. Each game costs <b>${cents(p)}</b> plus <b>${tax}%</b> sales tax. What is the most games you can buy?`, a: num(n), hint: `Find the price of one game with tax first: ${cents(p)} × 1.${String(tax).padStart(2, '0')}.`, explain: `With tax one game costs ${cents(each)}. ${n} games cost ${cents(n * each)}, and ${n + 1} would cost ${cents((n + 1) * each)}, which is over your budget.` };
  });

  const MONTHS = [['January', 31], ['February', 28], ['March', 31], ['April', 30], ['May', 31], ['June', 30], ['July', 31], ['August', 31], ['September', 30], ['October', 31], ['November', 30], ['December', 31]];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const clock12 = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  const clock24 = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  reg('r_calendar', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const w = R(2, 9), d = R(1, 6); return { q: `The fairy festival lasts <b>${w} weeks and ${d} days</b>. How many days is that?`, a: num(w * 7 + d), hint: `1 week = 7 days.`, explain: `${w} × 7 + ${d} = ${w * 7 + d} days.` }; }
      if (l === 2) { const [mn] = pick(MONTHS), a = R(1, 14), b = a + R(5, 15); return { q: `Mia's party is on <b>${mn} ${b}</b>. Today is <b>${mn} ${a}</b>. How many days until the party?`, a: num(b - a), hint: `Subtract the dates: ${b} − ${a}.`, explain: `${b} − ${a} = ${b - a} days.` }; }
      const mi = R(0, 10), [mn, len] = MONTHS[mi], [mn2] = MONTHS[mi + 1], a = len - R(1, 6), b = R(2, 12);
      return { q: `School vacation starts on <b>${mn} ${a}</b> and ends on <b>${mn2} ${b}</b>. How many days later does it end? (${mn} has ${len} days.)`, a: num(len - a + b), hint: `Count from ${mn} ${a} to the end of ${mn} (${len - a} days), then add ${b} more.`, explain: `${len} − ${a} = ${len - a}; ${len - a} + ${b} = ${len - a + b} days.` };
    }
    if (l === 1) { const hh = R(13, 23), m = 5 * R(0, 11), right = clock12(hh, m); return { q: `What is <b>${clock24(hh, m)}</b> in 12-hour time?`, a: choice(right, [clock12(hh - 12, m), clock12((hh + 2) % 24, m), `${hh - 10}:${String(m).padStart(2, '0')} PM`, clock12(hh, (m + 30) % 60)]), hint: `For hours after 12, subtract 12 and use PM.`, explain: `${hh} − 12 = ${hh - 12}, so ${right}.` }; }
    if (l === 2) { const sh = R(19, 23), sm = 5 * R(0, 11), dur = 5 * R(14, 60), end = sh * 60 + sm + dur, eh = Math.floor(end / 60) % 24, em = end % 60; return { q: `A night train leaves at <b>${clock24(sh, sm)}</b> and arrives at <b>${clock24(eh, em)}</b>${end >= 1440 ? ' the next day' : ''}. How many minutes long is the trip?`, a: num(dur), hint: `Count up to midnight (24:00) first if the trip goes past it.`, explain: `From ${clock24(sh, sm)} to ${clock24(eh, em)} is ${Math.floor(dur / 60)} h ${dur % 60} min = ${dur} minutes.` }; }
    const d0 = R(0, 6), add = R(10, 100), ans = DAYS[(d0 + add) % 7];
    return { q: `Today is <b>${DAYS[d0]}</b>. What day of the week will it be in <b>${add} days</b>?`, a: choiceFixed(DAYS, ans), hint: `Every 7 days it's ${DAYS[d0]} again. What's the remainder of ${add} ÷ 7?`, explain: `${add} = 7 × ${Math.floor(add / 7)} + ${add % 7}, so move ${add % 7} day${add % 7 === 1 ? '' : 's'} past ${DAYS[d0]}: ${ans}.` };
  });

  reg('r_measure', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const [from, f, to] = pick([['quarts', 4, 'cups'], ['pints', 2, 'cups'], ['gallons', 4, 'quarts'], ['pounds', 16, 'ounces'], ['yards', 3, 'feet']]), n = R(2, 9); return { q: `How many <b>${to}</b> are in <b>${n} ${from}</b>?`, a: num(n * f), hint: `1 ${from.replace(/s$/, '')} = ${f} ${to}.`, explain: `${n} × ${f} = ${n * f} ${to}.` }; }
      if (l === 2) { const k = pick([2, 3, 4]), each = R(6, 30), tot = k * each, ft = Math.floor(tot / 12), inch = tot % 12; return { q: `A rope is <b>${ft} ft ${inch} in</b> long. You cut it into <b>${k}</b> equal pieces. How many <b>inches</b> long is each piece?`, a: num(each), hint: `Change it all to inches first: ${ft} × 12 + ${inch}.`, explain: `${ft} × 12 + ${inch} = ${tot} inches; ${tot} ÷ ${k} = ${each} inches.` }; }
      const [jug, oz] = pick([['1 gallon', 128], ['half a gallon', 64], ['1 quart', 32], ['2 quarts', 64]]), cup = pick([4, 8, 16]);
      return { q: `A jug holds <b>${jug}</b> of lemonade (that's ${oz} fluid ounces). How many <b>${cup}-ounce</b> cups can you fill?`, a: num(oz / cup), hint: `Divide the total ounces by the cup size.`, explain: `${oz} ÷ ${cup} = ${oz / cup} cups.` };
    }
    if (l === 1) { const a = R(2, 9) + pick([0, 0.5]), b = R(2, 9) + pick([0, 0.5]); return { q: `A rug is <b>${a} m</b> long and <b>${b} m</b> wide. What is its area in square meters?`, a: num(a * b), hint: `Area = length × width.`, explain: `${a} × ${b} = ${fmt(a * b)} m².` }; }
    if (l === 2) { const a = 3 * R(2, 8), b = 3 * R(2, 8); return { q: `A floor is <b>${a} ft</b> by <b>${b} ft</b>. Carpet is sold by the <b>square yard</b> (1 yd = 3 ft). How many square yards of carpet are needed?`, a: num((a * b) / 9), hint: `Change each side to yards first (÷ 3), then multiply.`, explain: `${a / 3} yd × ${b / 3} yd = ${(a * b) / 9} square yards.` }; }
    const hgt = R(8, 12), len = R(20, 80), cover = pick([300, 350, 400]), area = hgt * len;
    return { q: `A wall is <b>${hgt} ft</b> tall and <b>${len} ft</b> long. One can of paint covers <b>${cover} square feet</b>. How many cans do you need to paint it once?`, a: num(Math.ceil(area / cover)), hint: `Find the area, divide by ${cover}, and round UP (a part of a can still means buying a whole can).`, explain: `${hgt} × ${len} = ${area} sq ft; ${area} ÷ ${cover} ≈ ${rnd(area / cover, 2)}, so ${Math.ceil(area / cover)} cans.` };
  });

  const CATS = [['🍎', 'Apples'], ['🍌', 'Bananas'], ['🍇', 'Grapes'], ['🍓', 'Strawberries'], ['🍊', 'Oranges'], ['🍉', 'Melons']];
  const barChart = (rows, max) => `<div class="bar-chart">${rows.map(([e, n, v]) => `<div class="bar-row"><span class="bar-label">${e} ${n}</span><span class="bar" style="width:${Math.max(4, (v / max) * 100)}%"></span><b>${v}</b></div>`).join('')}</div>`;
  reg('r_graph', (l, g) => {
    if (lo(g)) {
      const cats = shuffle(CATS).slice(0, lv(l, 3, 4, 4)), vals = cats.map(() => R(3, lv(l, 20, 40, 12)));
      if (l === 3) {
        const k = pick([2, 5, 10]), i = R(0, cats.length - 1);
        return { q: `In this picture graph, each <b>⭐ = ${k} votes</b> for favorite fruit:<div class="pict">${cats.map(([e, n], j) => `<div>${e} ${n}: ${'⭐'.repeat(vals[j])}</div>`).join('')}</div>How many votes did <b>${cats[i][1]}</b> get?`, a: num(vals[i] * k), hint: `Count the stars for ${cats[i][1]}, then multiply by ${k}.`, explain: `${vals[i]} stars × ${k} = ${vals[i] * k} votes.` };
      }
      const max = Math.max(...vals), rows = cats.map(([e, n], i) => [e, n, vals[i]]);
      if (l === 1) { if (new Set(vals).size < 2) return Q.generate('r_graph', l, null, g); let a, b; do { a = R(0, cats.length - 1); b = R(0, cats.length - 1); } while (a === b || vals[a] === vals[b]); if (vals[a] < vals[b]) [a, b] = [b, a]; return { q: `Fruit sold at the market today:${barChart(rows, max)}How many more <b>${cats[a][1]}</b> than <b>${cats[b][1]}</b> were sold?`, a: num(vals[a] - vals[b]), hint: `Read both bars, then subtract.`, explain: `${vals[a]} − ${vals[b]} = ${vals[a] - vals[b]}.` }; }
      return { q: `Fruit sold at the market today:${barChart(rows, max)}How many pieces of fruit were sold <b>in all</b>?`, a: num(vals.reduce((s, x) => s + x, 0)), hint: `Add up every bar.`, explain: `${vals.join(' + ')} = ${vals.reduce((s, x) => s + x, 0)}.` };
    }
    if (l === 1) {
      const total = pick([20, 25, 50]), cats = shuffle(CATS).slice(0, 4);
      let vals; do { vals = cats.map(() => R(1, total)); const s = vals.slice(0, 3).reduce((a, b) => a + b, 0); vals[3] = total - s; } while (vals[3] < 1);
      const i = R(0, 3);
      return { q: `<b>${total}</b> students voted for their favorite fruit:<table class="data-table">${cats.map(([e, n], j) => `<tr><td>${e} ${n}</td><td>${vals[j]}</td></tr>`).join('')}</table>What <b>percent</b> voted for <b>${cats[i][1]}</b>?`, a: num((vals[i] / total) * 100), hint: `${vals[i]} out of ${total} → make the bottom 100.`, explain: `${fr(vals[i], total)} = ${fr((vals[i] * 100) / total, 100)} = ${(vals[i] * 100) / total}%.` };
    }
    if (l === 2) {
      const n = R(4, 6), mean = R(12, 60); let vals;
      do { vals = Array.from({ length: n - 1 }, () => R(mean - 10, mean + 10)); vals.push(n * mean - vals.reduce((a, b) => a + b, 0)); } while (vals[n - 1] < 1 || Math.abs(vals[n - 1] - mean) > 20);
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].slice(0, n);
      return { q: `Smoothies sold each day:<table class="data-table">${days.map((d, j) => `<tr><td>${d}</td><td>${vals[j]}</td></tr>`).join('')}</table>What is the <b>mean</b> number sold per day?`, a: num(mean), hint: `Add all the days, then divide by ${n}.`, explain: `Total ${n * mean} ÷ ${n} = ${mean}.` };
    }
    const cats = shuffle(CATS).slice(0, 4), w1 = cats.map(() => R(10, 40)), w2 = w1.map((v) => v + R(-8, 15));
    const change = w2.map((v, i) => v - w1[i]), best = change.indexOf(Math.max(...change));
    if (change.filter((c) => c === change[best]).length > 1) return Q.generate('r_graph', l, null, g);
    return { q: `Fruit sold in two weeks:<table class="data-table"><tr><th></th><th>Week 1</th><th>Week 2</th></tr>${cats.map(([e, n], j) => `<tr><td>${e} ${n}</td><td>${w1[j]}</td><td>${w2[j]}</td></tr>`).join('')}</table>Which fruit had the <b>biggest increase</b> from Week 1 to Week 2?`, a: choiceFixed(cats.map((c) => c[1]), cats[best][1]), hint: `Find Week 2 − Week 1 for each fruit.`, explain: `Changes: ${cats.map((c, j) => `${c[1]} ${change[j] >= 0 ? '+' : MINUS}${Math.abs(change[j])}`).join(', ')}. Biggest: ${cats[best][1]}.` };
  });

  // ======================= 🧩 PUZZLE PALACE: logic & number puzzles =======================
  const LO_SHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  function magicSquare(g) {
    let sq = LO_SHU.map((r) => r.slice());
    for (let t = R(0, 3); t > 0; t--) sq = sq[0].map((_, c) => sq.map((r) => r[c]).reverse()); // rotate
    if (Math.random() < 0.5) sq = sq.map((r) => r.slice().reverse());
    const a = lo(g) ? R(1, 3) : R(2, 6), b = lo(g) ? R(0, 10) : R(-15, 20);
    return sq.map((r) => r.map((v) => a * v + b));
  }
  const LINES = [[[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]];
  reg('p_magic', (l, g) => {
    const sq = magicSquare(g), sum = sq[0].reduce((a, b) => a + b, 0);
    const ar = R(0, 2), ac = R(0, 2);
    const line = pick(LINES.filter((L) => L.some(([r, c]) => r === ar && c === ac)));
    const hidden = new Set([ar + ',' + ac]);
    const extra = l === 1 ? 0 : l === 2 ? 2 : 4;
    const others = shuffle([0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => r + ',' + c)).filter((k) => k !== ar + ',' + ac && !line.some(([r, c]) => r + ',' + c === k)));
    others.slice(0, extra).forEach((k) => hidden.add(k));
    const table = `<table class="magic">${sq.map((r, i) => `<tr>${r.map((v, j) => `<td>${i === ar && j === ac ? '<b class="ask">?</b>' : hidden.has(i + ',' + j) ? '' : fmt(v)}</td>`).join('')}</tr>`).join('')}</table>`;
    return { q: `In a <b>magic square</b>, every row, column and diagonal adds up to the same number${l < 3 ? '' : ` (here: <b>${fmt(sum)}</b>)`}. What number goes where the <b>?</b> is?${table}`, a: num(sq[ar][ac]), hint: l < 3 ? `Find a full row, column or diagonal to get the magic sum. Then look at a line with the ? where the other two numbers are shown.` : `Find the row, column or diagonal through the ? where the other two numbers are shown.`, explain: `The magic sum is ${fmt(sum)}. ${line.filter(([r, c]) => !(r === ar && c === ac)).map(([r, c]) => fmt(sq[r][c])).join(' + ')} + ? = ${fmt(sum)}, so ? = ${fmt(sq[ar][ac])}.` };
  });

  const digitsOf = (n) => String(n).split('').map(Number);
  const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const CLUES = [
    (n) => (n % 2 ? ['I am odd.', (x) => x % 2 === 1] : ['I am even.', (x) => x % 2 === 0]),
    (n) => { const k = pick([3, 4, 5, 6, 7, 8, 9].filter((k) => n % k === 0)); return k ? [`I am a multiple of ${k}.`, (x) => x % k === 0] : null; },
    (n) => { const s = digitsOf(n).reduce((a, b) => a + b, 0); return [`My digits add up to ${s}.`, (x) => digitsOf(x).reduce((a, b) => a + b, 0) === s]; },
    (n) => { const a = Math.max(0, n - R(1, 15)), b = n + R(1, 15); return [`I am between ${a} and ${b}.`, (x) => x > a && x < b]; },
    (n) => { const d = digitsOf(n); return d.length === 2 ? (d[0] > d[1] ? ['My tens digit is bigger than my ones digit.', (x) => digitsOf(x)[0] > digitsOf(x)[1]] : d[0] < d[1] ? ['My tens digit is smaller than my ones digit.', (x) => digitsOf(x)[0] < digitsOf(x)[1]] : null) : null; },
    (n) => (isPrime(n) ? ['I am a prime number.', isPrime] : null),
    (n) => (Number.isInteger(Math.sqrt(n)) ? ['I am a perfect square.', (x) => Number.isInteger(Math.sqrt(x))] : null),
    (n) => (n === 50 ? null : [`I am ${n > 50 ? 'more' : 'less'} than 50.`, (x) => (n > 50 ? x > 50 : x < 50)]),
  ];
  reg('p_riddle', (l, g) => {
    const [mn, mx] = lo(g) ? (l === 1 ? [10, 50] : [10, 99]) : l === 1 ? [10, 99] : [100, 400];
    for (let tries = 0; tries < 200; tries++) {
      const n = R(mn, mx), used = [], pool = shuffle(CLUES);
      let cand = Array.from({ length: mx - mn + 1 }, (_, i) => mn + i);
      for (const mk of pool) {
        const c = mk(n); if (!c) continue;
        const next = cand.filter(c[1]);
        if (next.length < cand.length) { used.push(c[0]); cand = next; }
        if (cand.length === 1 || used.length >= (l === 3 ? 5 : 4)) break;
      }
      if (cand.length === 1 && used.length >= 2) return { q: `🧩 <b>Number riddle:</b> I am a whole number from ${mn} to ${mx}.<ul class="clues">${used.map((u) => `<li>${u}</li>`).join('')}</ul>What number am I?`, a: num(n), hint: `Use one clue at a time to cross out numbers that don't fit. The most useful clues usually leave the fewest numbers.`, explain: `${n} fits every clue, and it's the only number from ${mn} to ${mx} that does.` };
    }
    return { q: 'What number is 7 tens and 3 ones?', a: num(73), hint: 'Tens first.', explain: '70 + 3 = 73.' };
  });

  const FRUIT = ['🍎', '🍌', '🍇', '⭐', '🌸'];
  reg('p_balance', (l, g) => {
    const [A, B, C] = shuffle(FRUIT);
    if (lo(g)) {
      if (l === 1) { const a = R(2, 12), k = R(2, 3), c = R(1, 15); return { q: `⚖️ The scale is balanced:${big(`${Array(k).fill(A).join(' + ')} + ${c} = ${k * a + c}`)}What is <b>${A}</b> worth?`, a: num(a), hint: `Take ${c} away from both sides first. Then share what's left equally among the ${A}s.`, explain: `${k * a + c} − ${c} = ${k * a}; ${k * a} ÷ ${k} = ${a}.` }; }
      if (l === 2) { const b = R(2, 9), a = 2 * b; return { q: `⚖️ Two balanced scales:${big(`${A} + ${B} = ${a + b}`)}${big(`${A} = ${B} + ${B}`)}What is <b>${A}</b> worth?`, a: num(a), hint: `Swap ${A} for ${B} + ${B} in the first scale: ${B} + ${B} + ${B} = ${a + b}.`, explain: `3 × ${B} = ${a + b}, so ${B} = ${b} and ${A} = ${a}.` }; }
      const a = R(2, 9), b = a + R(1, 6), c = b + R(1, 6);
      return { q: `⚖️ Three balanced scales:${big(`${A} + ${A} = ${2 * a}`)}${big(`${A} + ${B} = ${a + b}`)}${big(`${B} + ${C} = ${b + c}`)}What is <b>${C}</b> worth?`, a: num(c), hint: `Solve one scale at a time: first ${A}, then ${B}, then ${C}.`, explain: `${A} = ${a}, ${B} = ${b}, so ${C} = ${b + c} − ${b} = ${c}.` };
    }
    if (l === 1) { const a = nz(-9, 15), k = R(2, 7), c = R(-20, 30); return { q: `⚖️ Balanced scale:${big(`${k}${A}${constTerm(c)} = ${fmt(k * a + c)}`)}What is <b>${A}</b> worth?`, a: num(a), hint: `Undo the ${c < 0 ? 'subtraction' : 'addition'} first, then divide by ${k}.`, explain: `${k}${A} = ${fmt(k * a)}, so ${A} = ${fmt(a)}.` }; }
    if (l === 2) { const a = R(3, 20), b = R(1, a - 1); return { q: `⚖️ Two scales:${big(`${A} + ${B} = ${a + b}`)}${big(`${A} − ${B} = ${a - b}`)}What is <b>${A}</b> worth?`, a: num(a), hint: `Add the two scales together: the ${B}s cancel out.`, explain: `2${A} = ${2 * a}, so ${A} = ${a}.` }; }
    const a = R(2, 15), b = R(2, 15), c = R(2, 15), ask = pick([[A, a], [B, b], [C, c]]);
    return { q: `⚖️ Three scales:${big(`${A} + ${B} = ${a + b}`)}${big(`${B} + ${C} = ${b + c}`)}${big(`${A} + ${C} = ${a + c}`)}What is <b>${ask[0]}</b> worth?`, a: num(ask[1]), hint: `Add all three scales: that's 2 of each item. Halve it to get ${A} + ${B} + ${C}, then subtract one scale.`, explain: `All three: ${A} + ${B} + ${C} = ${(2 * (a + b + c)) / 2}. So ${A} = ${a}, ${B} = ${b}, ${C} = ${c}.` };
  });

  const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => (b && a % b === 0 ? a / b : NaN) };
  const evalLR = (nums, ops) => { // order of operations for up to 3 numbers
    if (ops.length === 1) return OPS[ops[0]](nums[0], nums[1]);
    const hi = (o) => o === '×' || o === '÷';
    if (hi(ops[1]) && !hi(ops[0])) return OPS[ops[0]](nums[0], OPS[ops[1]](nums[1], nums[2]));
    return OPS[ops[1]](OPS[ops[0]](nums[0], nums[1]), nums[2]);
  };
  reg('p_ops', (l, g) => {
    const big2 = !lo(g);
    for (let t = 0; t < 100; t++) {
      if (l === 1) {
        const a = R(2, big2 ? 30 : 12), b = R(2, big2 ? 12 : 9), op = pick(['+', '−', '×', '÷']), v = OPS[op](a, b);
        if (!Number.isInteger(v) || v < 0) continue;
        const works = Object.keys(OPS).filter((o) => OPS[o](a, b) === v); if (works.length !== 1) continue;
        return { q: `Which sign makes this true?${big(`${a} ? ${b} = ${v}`)}`, a: choiceFixed(['+', '−', '×', '÷'], op), hint: `Try each sign in your head.`, explain: `${a} ${op} ${b} = ${v}.` };
      }
      if (l === 2) {
        const n = [R(2, 12), R(2, 9), R(2, 9)], o1 = pick(Object.keys(OPS)), o2 = pick(Object.keys(OPS)), v = evalLR(n, [o1, o2]);
        if (!Number.isInteger(v) || v < 0) continue;
        const works = Object.keys(OPS).filter((o) => evalLR(n, [o, o2]) === v); if (works.length !== 1) continue;
        return { q: `Which sign goes in the box? Remember: × and ÷ come before + and −.${big(`${n[0]} ? ${n[1]} ${o2} ${n[2]} = ${v}`)}`, a: choiceFixed(['+', '−', '×', '÷'], o1), hint: `Try each sign, and do × and ÷ first.`, explain: `${n[0]} ${o1} ${n[1]} ${o2} ${n[2]} = ${v}.` };
      }
      const n = [R(2, 9), R(2, 9), R(2, 9), R(1, 9)], ops = [pick(['+', '×']), pick(['+', '×', '−']), pick(['+', '−'])];
      const opts = [
        [`(${n[0]} ${ops[0]} ${n[1]}) ${ops[1]} ${n[2]} ${ops[2]} ${n[3]}`, () => { const x = OPS[ops[0]](n[0], n[1]); return evalLR([x, n[2], n[3]], [ops[1], ops[2]]); }],
        [`${n[0]} ${ops[0]} (${n[1]} ${ops[1]} ${n[2]}) ${ops[2]} ${n[3]}`, () => OPS[ops[2]](OPS[ops[0]](n[0], OPS[ops[1]](n[1], n[2])), n[3])],
        [`${n[0]} ${ops[0]} ${n[1]} ${ops[1]} (${n[2]} ${ops[2]} ${n[3]})`, () => { const x = OPS[ops[2]](n[2], n[3]); return evalLR([n[0], n[1], x], [ops[0], ops[1]]); }],
      ];
      const k = R(0, 2), v = opts[k][1]();
      if (!Number.isInteger(v) || v < 0 || opts.filter((o) => o[1]() === v).length !== 1) continue;
      return { q: `Where do the parentheses go to make this true?${big(`${n[0]} ${ops[0]} ${n[1]} ${ops[1]} ${n[2]} ${ops[2]} ${n[3]} = ${v}`)}`, a: choiceFixed(opts.map((o) => o[0]), opts[k][0]), hint: `Work out each choice. Do the parentheses first, then × before + and −.`, explain: `${opts[k][0]} = ${v}.` };
    }
    return { q: `Which sign makes this true?${big('6 ? 4 = 24')}`, a: choiceFixed(['+', '−', '×', '÷'], '×'), hint: 'Try ×.', explain: '6 × 4 = 24.' };
  });

  // ======================= ⚡ LIGHTNING LAB: mental math tricks =======================
  reg('m_double', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const n = R(13, 49); return { q: `⚡ Double it!${big(`double ${n}`)}`, a: num(2 * n), hint: `Double the tens, double the ones, add: ${n - (n % 10)} + ${n - (n % 10)} and ${n % 10} + ${n % 10}.`, explain: `${2 * (n - (n % 10))} + ${2 * (n % 10)} = ${2 * n}.` }; }
      if (l === 2) { const n = 2 * R(13, 249); return { q: `⚡ Halve it!${big(`half of ${n}`)}`, a: num(n / 2), hint: `Split it: half of ${n - (n % 100)} and half of ${n % 100}.`, explain: `${(n - (n % 100)) / 2} + ${(n % 100) / 2} = ${n / 2}.` }; }
      const n = R(12, 45); return { q: `⚡ Times 4 = double, then double again!${big(`${n} × 4`)}`, a: num(4 * n), hint: `Double ${n} = ${2 * n}. Now double that.`, explain: `${n} → ${2 * n} → ${4 * n}.` };
    }
    if (l === 1) { const n = R(101, 999) / 100; return { q: `⚡ Double it!${big(`double ${n.toFixed(2)}`)}`, a: num(rnd(2 * n)), hint: `Double the whole number part and the decimal part separately.`, explain: `2 × ${n.toFixed(2)} = ${fmt(rnd(2 * n))}.` }; }
    if (l === 2) { const n = R(14, 380); return { q: `⚡ Times 5 = times 10, then halve!${big(`${n} × 5`)}`, a: num(5 * n), hint: `${n} × 10 = ${n * 10}. Now take half.`, explain: `${n * 10} ÷ 2 = ${5 * n}.` }; }
    const n = R(12, 60); return { q: `⚡ Times 8 = double, double, double!${big(`${n} × 8`)}`, a: num(8 * n), hint: `${n} → ${2 * n} → ${4 * n} → ?`, explain: `${n} → ${2 * n} → ${4 * n} → ${8 * n}.` };
  });

  reg('m_tricks', (l, g) => {
    const k = lo(g) ? l : l + 1;
    if (k === 1) { const n = R(12, 81); return { q: `⚡ The ×11 trick!${big(`${n} × 11`)}`, a: num(n * 11), hint: `For a 2-digit number, add its digits and put the sum in the middle (carry if it's 10 or more).`, explain: `${n} × 11 = ${n} × 10 + ${n} = ${n * 10} + ${n} = ${n * 11}.` }; }
    if (k === 2) { const n = R(12, 99); return { q: `⚡ The ×9 trick: times 10, minus once!${big(`${n} × 9`)}`, a: num(n * 9), hint: `${n} × 10 = ${n * 10}. Now subtract ${n}.`, explain: `${n * 10} − ${n} = ${n * 9}.` }; }
    if (k === 3) { const n = 4 * R(3, 60); return { q: `⚡ The ×25 trick: times 100, then divide by 4!${big(`${n} × 25`)}`, a: num(n * 25), hint: `${n} ÷ 4 = ${n / 4}. Now times 100.`, explain: `${n / 4} × 100 = ${n * 25}.` }; }
    const n = R(12, 89), t = pick([99, 101]); return { q: `⚡ The ×${t} trick: times 100, then ${t === 99 ? 'minus' : 'plus'} once!${big(`${n} × ${t}`)}`, a: num(n * t), hint: `${n} × 100 = ${n * 100}. Now ${t === 99 ? 'subtract' : 'add'} ${n}.`, explain: `${n * 100} ${t === 99 ? '−' : '+'} ${n} = ${n * t}.` };
  });

  reg('m_tens', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const a = R(2, 9) * 100 - R(1, 3), b = R(112, 488); return { q: `⚡ Make a friendly number!${big(`${a} + ${b}`)}`, a: num(a + b), hint: `${a} is close to ${Math.round(a / 100) * 100}. Add ${Math.round(a / 100) * 100} + ${b}, then take away ${Math.round(a / 100) * 100 - a}.`, explain: `${Math.round(a / 100) * 100} + ${b} = ${Math.round(a / 100) * 100 + b}; minus ${Math.round(a / 100) * 100 - a} = ${a + b}.` }; }
      if (l === 2) { const t = pick([100, 1000]), b = R(t === 100 ? 13 : 120, t - 7); return { q: `⚡ Subtract from ${t}!${big(`${t} − ${b}`)}`, a: num(t - b), hint: `Count up from ${b} to ${t}: to the next ten, then the next hundred…`, explain: `${b} + ${t - b} = ${t}.` }; }
      const a = R(2, 9) * 100 - R(1, 3), b = R(a + 50, 999); return { q: `⚡ Make a friendly number!${big(`${b} − ${a}`)}`, a: num(b - a), hint: `Subtract ${Math.round(a / 100) * 100} instead, then add back ${Math.round(a / 100) * 100 - a}.`, explain: `${b} − ${Math.round(a / 100) * 100} = ${b - Math.round(a / 100) * 100}; plus ${Math.round(a / 100) * 100 - a} = ${b - a}.` };
    }
    if (l === 1) { const p = R(2, 9) * 100 - R(1, 3), n = R(3, 9); return { q: `⚡ Use a friendly number!${big(`${p} × ${n}`)}`, a: num(p * n), hint: `${p} = ${Math.round(p / 100) * 100} − ${Math.round(p / 100) * 100 - p}. Multiply both by ${n}.`, explain: `${Math.round(p / 100) * 100} × ${n} − ${Math.round(p / 100) * 100 - p} × ${n} = ${p * n}.` }; }
    if (l === 2) { const c = R(2, 9) * 100 - pick([1, 2, 5]), n = R(2, 8); return { q: `⚡ Each toy costs <b>${cents(c)}</b>. What do <b>${n}</b> cost?`, a: cash((c * n) / 100), hint: `${cents(c)} is ${cents(Math.round(c / 100) * 100 - c)} less than ${cents(Math.round(c / 100) * 100)}.`, explain: `${n} × ${cents(Math.round(c / 100) * 100)} − ${n} × ${cents(Math.round(c / 100) * 100 - c)} = ${cents(c * n)}.` }; }
    const a = R(11, 49) * 10 - pick([1, 2]), b = R(21, 99); return { q: `⚡ Use a friendly number!${big(`${a} × ${b}`)}`, a: num(a * b), hint: `${a} = ${Math.round(a / 10) * 10} − ${Math.round(a / 10) * 10 - a}.`, explain: `${Math.round(a / 10) * 10} × ${b} − ${Math.round(a / 10) * 10 - a} × ${b} = ${a * b}.` };
  });

  reg('m_pct', (l, g) => {
    if (lo(g)) {
      const [name, d] = lv(l, pick([['half', 2], ['a quarter', 4]]), pick([['a third', 3], ['a fifth', 5], ['a quarter', 4]]), pick([['three quarters', 4], ['two thirds', 3]]));
      const top = name === 'three quarters' ? 3 : name === 'two thirds' ? 2 : 1, n = d * R(3, lv(l, 25, 30, 25));
      return { q: `⚡ Quick! What is <b>${name}</b> of <b>${n}</b>?`, a: num((n / d) * top), hint: `Divide by ${d}${top > 1 ? `, then multiply by ${top}` : ''}.`, explain: `${n} ÷ ${d} = ${n / d}${top > 1 ? `; × ${top} = ${(n / d) * top}` : ''}.` };
    }
    if (l === 1) { const p = pick([10, 1]), n = R(12, 900); return { q: `⚡ Quick! What is <b>${p}%</b> of <b>${n}</b>?`, a: num((p * n) / 100), hint: `${p}% means divide by ${100 / p}.`, explain: `${n} ÷ ${100 / p} = ${fmt((p * n) / 100)}.` }; }
    if (l === 2) { const p = pick([5, 15, 20, 30]), n = 20 * R(2, 30); return { q: `⚡ Quick! What is <b>${p}%</b> of <b>${n}</b>?`, a: num((p * n) / 100), hint: p === 5 ? `5% is half of 10%.` : p === 15 ? `15% = 10% + 5%.` : `${p}% = ${p / 10} × 10%.`, explain: `10% of ${n} = ${n / 10}, so ${p}% = ${(p * n) / 100}.` }; }
    const bill = 4 * R(5, 30), p = pick([15, 18, 20]); return { q: `⚡ A dinner costs <b>$${bill}.00</b>. Leave a <b>${p}%</b> tip. How much is the tip?`, a: cash((bill * p) / 100), hint: `Find 10% (${money(bill / 10)}), then build ${p}%.`, explain: `${p}% of $${bill} = ${money((bill * p) / 100)}.` };
  });

  // ======================= 🏔️ SUMMIT PEAK: pre-algebra & geometry stretch =======================
  reg('s_power', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const n = R(2, 12); return { q: `What is <b>${n} squared</b>?${big(pw(n, 2))}`, a: num(n * n), hint: `${n}² means ${n} × ${n}.`, explain: `${n} × ${n} = ${n * n}.` }; }
      if (l === 2) { const n = R(2, 12); return { q: `What number times itself makes <b>${n * n}</b>?${big(`√${n * n}`)}`, a: num(n), hint: `Think of your times tables: ? × ? = ${n * n}.`, explain: `${n} × ${n} = ${n * n}, so √${n * n} = ${n}.` }; }
      const [b, e] = pick([[2, 3], [2, 4], [2, 5], [3, 3], [4, 3], [5, 3], [10, 3], [10, 4]]); return { q: `Evaluate:${big(pw(b, e))}`, a: num(b ** e), hint: `${pw(b, e)} = ${Array(e).fill(b).join(' × ')}.`, explain: `${Array(e).fill(b).join(' × ')} = ${fmt(b ** e)}.` };
    }
    if (l === 1) { const b = R(2, 5), m = R(1, 4), n = R(1, 3); return { q: `Evaluate:${big(`${pw(b, m)} × ${pw(b, n)}`)}`, a: num(b ** (m + n)), hint: `Same base: add the exponents, then multiply it out.`, explain: `${pw(b, m + n)} = ${fmt(b ** (m + n))}.` }; }
    if (l === 2) { if (Math.random() < 0.5) { const n = R(2, 10); return { q: `Evaluate:${big(`∛${n ** 3}`)}`, a: num(n), hint: `What number times itself times itself is ${n ** 3}?`, explain: `${n} × ${n} × ${n} = ${n ** 3}.` }; } const n = R(11, 40); return { q: `Evaluate:${big(`√${fmt(n * n)}`)}`, a: num(n), hint: `It ends in ${(n * n) % 10}, so the root ends in ${[0, 1, 9, 4, 6, 5, 4, 6, 9, 1][n % 10] === n % 10 ? n % 10 : 'a digit whose square ends that way'}. Estimate with tens.`, explain: `${n} × ${n} = ${fmt(n * n)}.` }; }
    const k = R(2, 6), m = pick([2, 3, 5, 6, 7]), right = `${k}√${m}`;
    return { q: `Simplify:${big(`√${k * k * m}`)}`, a: choice(right, [`${m}√${k}`, `${k * k}√${m}`, `${k}√${k * m}`, `√${k + m}`]), hint: `Look for a perfect-square factor of ${k * k * m}: ${k * k} × ${m}.`, explain: `√${k * k * m} = √${k * k} × √${m} = ${right}.` };
  });

  reg('s_integer', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const t = R(1, 9), d = t + R(1, 9); return { q: `🏔️ It is <b>${t}°</b> on the mountain. The temperature drops <b>${d}°</b>. What is the temperature now?`, a: num(t - d), hint: `Count down past zero on a thermometer.`, explain: `${t} − ${d} = ${fmt(t - d)}°.` }; }
      if (l === 2) { const a = -R(1, 12), b = R(1, 12); return { q: `How far apart are <b>${fmt(a)}</b> and <b>${b}</b> on a number line?`, a: num(b - a), hint: `From ${fmt(a)} up to 0, then from 0 up to ${b}.`, explain: `${-a} + ${b} = ${b - a}.` }; }
      const a = R(1, 9), b = R(5, 15), c = R(1, 12); return { q: `Start at <b>${a}</b>. Go down <b>${b}</b>, then up <b>${c}</b>. Where do you end up?`, a: num(a - b + c), hint: `Use a number line: ${a} − ${b} first.`, explain: `${a} − ${b} = ${fmt(a - b)}; ${fmt(a - b)} + ${c} = ${fmt(a - b + c)}.` };
    }
    if (l === 1) { const a = nz(-9, 9), b = nz(-9, 9), c = nz(-6, 6); return { q: `Evaluate:${big(`${sp(a)} × ${sp(b)} × ${sp(c)}`)}`, a: num(a * b * c), hint: `Count the negative signs: even → positive, odd → negative.`, explain: `${Math.abs(a * b * c)} with sign ${a * b * c > 0 ? '+' : '−'}: ${fmt(a * b * c)}.` }; }
    if (l === 2) { const a = nz(-20, 20), b = R(-9, 9), c = R(-9, 9); return { q: `Evaluate:${big(`|${fmt(a)}| ${MINUS} |${fmt(b)} ${MINUS} ${sp(c)}|`)}`, a: num(Math.abs(a) - Math.abs(b - c)), hint: `Work inside each absolute value first.`, explain: `${Math.abs(a)} − |${fmt(b - c)}| = ${Math.abs(a)} − ${Math.abs(b - c)} = ${fmt(Math.abs(a) - Math.abs(b - c))}.` }; }
    const b = R(2, 3), e = pick([2, 3]), c = R(2, 6), d = nz(-6, 6), v = (-b) ** e + c * d;
    return { q: `Evaluate:${big(`(${MINUS}${b})<sup>${e}</sup> + ${c} × ${sp(d)}`)}`, a: num(v), hint: `Exponent first: (${MINUS}${b})<sup>${e}</sup> = ${fmt((-b) ** e)}. Then multiply, then add.`, explain: `${fmt((-b) ** e)} + ${fmt(c * d)} = ${fmt(v)}.` };
  });

  reg('s_area', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const a = R(3, 10), b = R(2, 6), c = R(2, 8), d = R(2, 6); return { q: `🏔️ An L-shaped garden is made of two rectangles: one is <b>${a} m × ${b} m</b> and the other is <b>${c} m × ${d} m</b>. What is the total area?`, a: num(a * b + c * d), hint: `Find each rectangle's area, then add.`, explain: `${a * b} + ${c * d} = ${a * b + c * d} m².` }; }
      if (l === 2) { const L = R(6, 14), W = R(5, 10), s = R(2, Math.min(L, W) - 2); return { q: `🏔️ A rectangle is <b>${L} cm × ${W} cm</b>. A square hole <b>${s} cm × ${s} cm</b> is cut out of it. What area is left?`, a: num(L * W - s * s), hint: `Big area minus the hole.`, explain: `${L * W} − ${s * s} = ${L * W - s * s} cm².` }; }
      const W = R(8, 14), H = R(8, 14), cw = R(2, W - 3), ch = R(2, H - 3); return { q: `🏔️ An L-shape is a <b>${W} ft × ${H} ft</b> rectangle with a <b>${cw} ft × ${ch} ft</b> corner cut away. What is its <b>perimeter</b>?`, a: num(2 * (W + H)), hint: `Cutting a corner out of a rectangle doesn't change the perimeter: the two new sides add up to the same length as the two missing ones!`, explain: `It's the same as the full rectangle: 2 × (${W} + ${H}) = ${2 * (W + H)} ft.` };
    }
    if (l === 1) { const W = 2 * R(3, 9), H = R(4, 12), t = R(2, 9); return { q: `🏔️ A house shape is a <b>${W} m × ${H} m</b> rectangle with a triangle roof on top (base <b>${W} m</b>, height <b>${t} m</b>). What is the total area?`, a: num(W * H + (W * t) / 2), hint: `Rectangle + ½ × base × height.`, explain: `${W * H} + ${(W * t) / 2} = ${W * H + (W * t) / 2} m².` }; }
    if (l === 2) { const d = 2 * R(2, 8), L = R(5, 15); return { q: `🏔️ A running track is a <b>${L} m × ${d} m</b> rectangle with a <b>half circle</b> on one end (diameter <b>${d} m</b>). What is its area? Use π ≈ 3.14.`, a: num(L * d + (3.14 * (d / 2) ** 2) / 2, 0.011), hint: `Rectangle + half of (π × r × r), with r = ${d / 2}.`, explain: `${L * d} + ½ × 3.14 × ${(d / 2) ** 2} = ${fmt(rnd(L * d + (3.14 * (d / 2) ** 2) / 2, 2))} m².` }; }
    const s = 2 * R(3, 10); return { q: `🏔️ A circle fits perfectly inside a square with sides of <b>${s} cm</b>. What is the area of the square that is <b>outside</b> the circle? Use π ≈ 3.14.`, a: num(s * s - 3.14 * (s / 2) ** 2, 0.011), hint: `Square area minus circle area. The circle's radius is half the side.`, explain: `${s * s} − 3.14 × ${(s / 2) ** 2} = ${fmt(rnd(s * s - 3.14 * (s / 2) ** 2, 2))} cm².` };
  });

  reg('s_anglepz', (l, g) => {
    if (lo(g)) {
      if (l === 1) { const a = R(60, 140), b = R(40, 360 - a - 40); return { q: `🏔️ Three angles fit around a point. Two of them are <b>${a}°</b> and <b>${b}°</b>. What is the third?`, a: num(360 - a - b), hint: `All the way around a point is 360°.`, explain: `360 − ${a} − ${b} = ${360 - a - b}°.` }; }
      if (l === 2) { const a = R(20, 70); return { q: `🏔️ A right triangle has one angle of <b>${a}°</b>. What is the other small angle?`, a: num(90 - a), hint: `The right angle is 90°, and all three add to 180°.`, explain: `180 − 90 − ${a} = ${90 - a}°.` }; }
      const top = 2 * R(10, 70); return { q: `🏔️ An isosceles triangle has a top angle of <b>${top}°</b>. Its two bottom angles are equal. How big is each one?`, a: num((180 - top) / 2), hint: `180 − ${top} is shared equally between the two bottom angles.`, explain: `(180 − ${top}) ÷ 2 = ${(180 - top) / 2}°.` };
    }
    if (l === 1) { const n = pick([3, 4, 5, 6, 8, 9, 10, 12]); return { q: `🏔️ What is each <b>exterior</b> angle of a regular polygon with <b>${n}</b> sides?`, a: num(360 / n), hint: `The exterior angles of any polygon add to 360°.`, explain: `360 ÷ ${n} = ${360 / n}°.` }; }
    if (l === 2) { const n = pick([5, 6, 8, 9, 10, 12]); return { q: `🏔️ What is each <b>interior</b> angle of a regular polygon with <b>${n}</b> sides?`, a: num(((n - 2) * 180) / n), hint: `Interior angles add to (n − 2) × 180°. Share that equally.`, explain: `(${n} − 2) × 180 = ${(n - 2) * 180}; ÷ ${n} = ${((n - 2) * 180) / n}°.` }; }
    const a = R(1, 3), b = R(1, 4), c = R(1, 5), x = R(8, 25), e = 180 - (a + b + c) * x;
    if (e < -30 || e > 60 || a * x <= 0) return Q.generate('s_anglepz', l, null, g);
    return { q: `🏔️ A triangle's angles are <b>${term(a, '<i>x</i>', true)}°</b>, <b>${term(b, '<i>x</i>', true)}°</b> and <b>(${term(c, '<i>x</i>', true)}${constTerm(e)})°</b>. What is <i>x</i>?`, a: num(x), hint: `Add them and set the total equal to 180.`, explain: `${a + b + c}x${constTerm(e)} = 180 → x = ${x}.` };
  });

  reg('s_coord', (l, g) => {
    const P = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
    if (lo(g)) {
      if (l === 1) { const x = R(0, 9), y1 = R(0, 5), y2 = y1 + R(2, 9); return { q: `🏔️ How far is it from <b>${P(x, y1)}</b> to <b>${P(x, y2)}</b>?`, a: num(y2 - y1), hint: `Same x-number, so just count up.`, explain: `${y2} − ${y1} = ${y2 - y1}.` }; }
      if (l === 2) { const x1 = R(0, 5), y1 = R(0, 5), x2 = x1 + R(2, 8), y2 = y1 + R(2, 8); return { q: `🏔️ A rectangle has opposite corners at <b>${P(x1, y1)}</b> and <b>${P(x2, y2)}</b>. What is its area?`, a: num((x2 - x1) * (y2 - y1)), hint: `Width = ${x2} − ${x1}, height = ${y2} − ${y1}.`, explain: `${x2 - x1} × ${y2 - y1} = ${(x2 - x1) * (y2 - y1)}.` }; }
      const y = R(1, 9), x1 = R(0, 6), x2 = x1 + 2 * R(1, 5), m = (x1 + x2) / 2; return { q: `🏔️ Which point is exactly halfway between <b>${P(x1, y)}</b> and <b>${P(x2, y)}</b>?`, a: choice(P(m, y), [P(m + 1, y), P(m, y + 1), P(x2 - x1, y), P(m - 1, y)]), hint: `Add the x-numbers and divide by 2.`, explain: `(${x1} + ${x2}) ÷ 2 = ${m}, so ${P(m, y)}.` };
    }
    if (l === 1) { const x1 = R(-9, 9), x2 = R(-9, 9), y1 = R(-9, 9), y2 = R(-9, 9), which = pick(['x', 'y']); return { q: `🏔️ What is the <b>${which}-coordinate</b> of the midpoint of <b>${P(x1, y1)}</b> and <b>${P(x2, y2)}</b>?`, a: num(which === 'x' ? (x1 + x2) / 2 : (y1 + y2) / 2), hint: `Average them: (${which}₁ + ${which}₂) ÷ 2.`, explain: `(${which === 'x' ? `${fmt(x1)} + ${sp(x2)}` : `${fmt(y1)} + ${sp(y2)}`}) ÷ 2 = ${fmt(which === 'x' ? (x1 + x2) / 2 : (y1 + y2) / 2)}.` }; }
    if (l === 2) { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), x1 = R(-6, 6), y1 = R(-6, 6); return { q: `🏔️ How far apart are <b>${P(x1, y1)}</b> and <b>${P(x1 + a, y1 + b)}</b>?`, a: num(c), hint: `Make a right triangle: legs ${a} and ${b}. Use a² + b² = c².`, explain: `√(${a * a} + ${b * b}) = √${c * c} = ${c}.` }; }
    const bx = R(2, 12), hy = R(2, 12); return { q: `🏔️ A triangle has corners at <b>${P(0, 0)}</b>, <b>${P(bx, 0)}</b> and <b>${P(0, hy)}</b>. What is its area?`, a: num((bx * hy) / 2), hint: `It's a right triangle: base ${bx}, height ${hy}.`, explain: `½ × ${bx} × ${hy} = ${(bx * hy) / 2}.` };
  });
})();

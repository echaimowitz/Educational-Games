/* Math Quest — Grade 3 (Fairy Garden) and Grade 9 / Algebra 1 (Ice Palace) topics.
 * Same format as questions.js: G[topic](level) -> { q, a, hint, explain }. */
(function () {
  'use strict';
  const MQ = window.MQ, Q = MQ.Q;
  const { R, pick, gcd, shuffle, nz, MINUS, fmt, sp, fr, pw, lv, big, term, constTerm, fracHTML, num, frac, choice, choiceFixed } = Q.h;
  const reg = Q.register;
  const X = '<i>x</i>';
  const clock = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

  // =============================== GRADE 3 ===============================
  reg('g3_place', (l) => {
    if (l === 1) {
      const n = R(100, 999), d = String(n).split(''), pos = R(0, 2), names = ['hundreds', 'tens', 'ones'];
      if (Math.random() < 0.5) return { q: `📍 What is the <b>value</b> of the digit <b>${d[pos]}</b> in <b>${n}</b>? (It's in the ${names[pos]} place.)`, a: num(+d[pos] * 10 ** (2 - pos)), hint: `A digit in the ${names[pos]} place is worth ${d[pos]} ${names[pos]}.`, explain: `${d[pos]} ${names[pos]} = ${+d[pos] * 10 ** (2 - pos)}.` };
      const h = R(1, 9), t = R(0, 9), o = R(0, 9); return { q: `📍 What number is <b>${h} hundreds, ${t} tens and ${o} ones</b>?`, a: num(100 * h + 10 * t + o), hint: `${h} hundreds = ${h * 100}, ${t} tens = ${t * 10}.`, explain: `${h * 100} + ${t * 10} + ${o} = ${100 * h + 10 * t + o}.` };
    }
    if (l === 2) { const n = R(11, 989); if (n % 10 === 5 || n % 10 === 0) return Q.generate('g3_place', l); const r = Math.round(n / 10) * 10; return { q: `🎯 Round <b>${n}</b> to the nearest <b>ten</b>.`, a: num(r), hint: `Look at the ones digit (${n % 10}). 5 or more rounds up; 4 or less rounds down.`, explain: `${n} is between ${Math.floor(n / 10) * 10} and ${Math.floor(n / 10) * 10 + 10}. The ones digit is ${n % 10}, so it rounds to ${r}.` }; }
    const n = R(101, 989); if (n % 100 === 50 || n % 100 === 0) return Q.generate('g3_place', l); const r = Math.round(n / 100) * 100;
    return { q: `🎯 Round <b>${n}</b> to the nearest <b>hundred</b>.`, a: num(r), hint: `Look at the tens digit (${Math.floor(n / 10) % 10}). 5 or more rounds up.`, explain: `${n} is between ${Math.floor(n / 100) * 100} and ${Math.floor(n / 100) * 100 + 100}. The tens digit is ${Math.floor(n / 10) % 10}, so it rounds to ${r}.` };
  });

  reg('g3_addsub', (l) => {
    if (l === 1) { const a = R(120, 600), b = R(110, 999 - a); return { q: `Add:${big(`${a} + ${b}`)}`, a: num(a + b), hint: `Add the ones, then the tens, then the hundreds. Regroup 10 ones as 1 ten.`, explain: `${a} + ${b} = ${a + b}.` }; }
    if (l === 2) { const a = R(300, 999), b = R(101, a - 50); return { q: `Subtract:${big(`${a} − ${b}`)}`, a: num(a - b), hint: `Start with the ones. If the top digit is smaller, regroup (borrow) from the next place.`, explain: `${a} − ${b} = ${a - b}. Check: ${a - b} + ${b} = ${a}.` }; }
    const a = R(150, 700), c = R(a + 50, 999); return { q: `What number goes in the box?${big(`${a} + ▢ = ${c}`)}`, a: num(c - a), hint: `Think: ${c} − ${a}.`, explain: `${c} − ${a} = ${c - a}.` };
  });

  reg('g3_mult', (l) => {
    if (l === 1) { const a = R(2, 10), b = R(2, 10), it = pick(['🌷 tulips', '🍄 mushrooms', '🐞 ladybugs', '🦋 butterflies']); return { q: `The fairies planted <b>${a} rows</b> of ${it} with <b>${b}</b> in each row. How many in all?`, a: num(a * b), hint: `${a} rows of ${b} means ${a} × ${b}.`, explain: `${a} × ${b} = ${a * b}.` }; }
    if (l === 2) { const a = R(3, 12), b = R(3, 12); return { q: `Multiply:${big(`${a} × ${b}`)}`, a: num(a * b), hint: `Break it apart: ${a} × ${b} = ${a} × ${b - 2} + ${a} × 2.`, explain: `${a} × ${b} = ${a * b}.` }; }
    if (Math.random() < 0.5) { const a = R(2, 9), b = 10 * R(2, 9); return { q: `Multiply:${big(`${a} × ${b}`)}`, a: num(a * b), hint: `Do ${a} × ${b / 10} first, then multiply by 10.`, explain: `${a} × ${b / 10} = ${a * (b / 10)}, so ${a} × ${b} = ${a * b}.` }; }
    const a = R(2, 9), b = R(2, 9); return { q: `What number goes in the box?${big(`${a} × ▢ = ${a * b}`)}`, a: num(b), hint: `Count by ${a}s until you reach ${a * b}.`, explain: `${a} × ${b} = ${a * b}.` };
  });

  reg('g3_div', (l) => {
    const a = R(2, l === 1 ? 5 : 10), b = R(2, l === 1 ? 6 : 10);
    if (l === 1) return { q: `<b>${a * b}</b> fairy cakes are shared equally on <b>${a}</b> plates. How many on each plate?`, a: num(b), hint: `${a} × ? = ${a * b}.`, explain: `${a * b} ÷ ${a} = ${b}.` };
    if (l === 2) return { q: `Divide:${big(`${a * b} ÷ ${a}`)}`, a: num(b), hint: `Think of the multiplication fact: ${a} × ? = ${a * b}.`, explain: `${a} × ${b} = ${a * b}, so ${a * b} ÷ ${a} = ${b}.` };
    return { q: `<b>${a * b}</b> fairies line up in teams of <b>${b}</b>. How many teams are there?`, a: num(a), hint: `How many groups of ${b} make ${a * b}?`, explain: `${a * b} ÷ ${b} = ${a}.` };
  });

  reg('g3_frac', (l) => {
    if (l === 1) { const d = pick([2, 3, 4, 6, 8]), n = R(1, d - 1); return { q: `A pizza is cut into <b>${d}</b> equal slices. The fairies eat <b>${n}</b>. What fraction of the pizza did they eat?`, a: frac(n, d), hint: `Top number = slices eaten. Bottom number = total equal slices.`, explain: `${n} out of ${d} equal slices = ${fr(n, d)}.` }; }
    if (l === 2) {
      if (Math.random() < 0.5) { const d = pick([3, 4, 5, 6, 8]); let a = R(1, d - 1), b = R(1, d - 1); while (a === b) b = R(1, d - 1); return { q: `Which fraction is <b>greater</b>?`, a: choiceFixed([fr(a, d), fr(b, d)], fr(Math.max(a, b), d)), hint: `Same-sized pieces (both have ${d} on the bottom): more pieces is more.`, explain: `${fr(Math.max(a, b), d)} has more pieces of the same size.` }; }
      const n = pick([1, 2, 3]), [d1, d2] = shuffle([2, 3, 4, 6, 8]).slice(0, 2); return { q: `Which fraction is <b>greater</b>?`, a: choiceFixed([fr(n, d1), fr(n, d2)], fr(n, Math.min(d1, d2))), hint: `Same number of pieces: the one cut into FEWER pieces has BIGGER pieces.`, explain: `Pieces of ${fr(1, Math.min(d1, d2))} are bigger than pieces of ${fr(1, Math.max(d1, d2))}, so ${fr(n, Math.min(d1, d2))} is greater.` };
    }
    const d = pick([2, 3, 4, 5]), n = R(1, d - 1), k = R(2, 6); return { q: `There are <b>${d * k}</b> flowers. <b>${fr(n, d)}</b> of them are pink. How many are pink?`, a: num(n * k), hint: `Split ${d * k} into ${d} equal groups (${k} each), then take ${n} group${n > 1 ? 's' : ''}.`, explain: `${d * k} ÷ ${d} = ${k}; ${n} × ${k} = ${n * k}.` };
  });

  reg('g3_time', (l) => {
    if (l === 1) { const h = R(1, 11), m = 5 * R(1, 11); return { q: `The hour hand is just past <b>${h}</b> and the minute hand points to the <b>${m / 5}</b>. What time is it?`, a: choice(clock(h, m), [clock(m / 5, h * 5 % 60), clock(h + 1, m), clock(h, (m + 5) % 60 || 5), clock(h, m / 5)]), hint: `Each number on the clock is 5 minutes for the minute hand. ${m / 5} × 5 = ${m}.`, explain: `It's ${clock(h, m)}.` }; }
    if (l === 2) { const h = R(1, 10), m = 5 * R(0, 6), dur = 5 * R(3, 9), e = m + dur, eh = h + Math.floor(e / 60), em = e % 60; return { q: `Fairy school starts at <b>${clock(h, m)}</b> and art class lasts <b>${dur} minutes</b>. When does it end?`, a: choice(clock(eh, em), [clock(eh, (em + 10) % 60), clock(h, (m + dur - 10 + 60) % 60), clock(eh + 1, em), clock(h + 1, m)]), hint: `Count on by tens, then by fives, from ${clock(h, m)}.`, explain: `${clock(h, m)} + ${dur} min = ${clock(eh, em)}.` }; }
    const h = R(1, 9), m = 5 * R(0, 11), dur = 5 * R(5, 20), e = h * 60 + m + dur; return { q: `A unicorn ride starts at <b>${clock(h, m)}</b> and ends at <b>${clock(Math.floor(e / 60), e % 60)}</b>. How many minutes long is it?`, a: num(dur), hint: `Count up to the next hour first, then add the rest.`, explain: `From ${clock(h, m)} to ${clock(Math.floor(e / 60), e % 60)} is ${dur} minutes.` };
  });

  reg('g3_area', (l) => {
    const a = R(2, 9), b = R(2, 9);
    if (l === 1) return { q: `A garden bed is <b>${a} squares</b> long and <b>${b} squares</b> wide. What is its <b>area</b> in square units?`, a: num(a * b), hint: `Area of a rectangle = rows × columns.`, explain: `${a} × ${b} = ${a * b} square units.` };
    if (l === 2) return { q: `A fairy fence goes around a rectangle that is <b>${a} m</b> long and <b>${b} m</b> wide. How long is the fence (the <b>perimeter</b>)?`, a: num(2 * (a + b)), hint: `Add all four sides: ${a} + ${b} + ${a} + ${b}.`, explain: `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} m.` };
    if (Math.random() < 0.5) return { q: `A rectangle has an area of <b>${a * b} square cm</b>. One side is <b>${a} cm</b>. How long is the other side?`, a: num(b), hint: `${a} × ? = ${a * b}.`, explain: `${a * b} ÷ ${a} = ${b} cm.` };
    return { q: `A rectangle has a perimeter of <b>${2 * (a + b)} m</b>. Its length is <b>${a} m</b>. What is its width?`, a: num(b), hint: `Half the perimeter is length + width = ${a + b}.`, explain: `${2 * (a + b)} ÷ 2 = ${a + b}; ${a + b} − ${a} = ${b} m.` };
  });

  reg('g3_word', (l) => {
    const who = pick(['Tilly the fairy', 'Pip the pixie', 'Bloom the sprite', 'Fern the elf']);
    if (l === 1) { const a = R(20, 90), b = R(10, 60), c = R(5, Math.min(40, a + b - 5)); return { q: `${who} picks <b>${a}</b> berries in the morning and <b>${b}</b> in the afternoon, then gives away <b>${c}</b>. How many berries are left?`, a: num(a + b - c), hint: `Add first, then subtract.`, explain: `${a} + ${b} = ${a + b}; ${a + b} − ${c} = ${a + b - c}.` }; }
    if (l === 2) { const n = R(3, 9), k = R(3, 9), e = R(2, 15); return { q: `${who} has <b>${n}</b> jars with <b>${k}</b> fireflies in each, plus <b>${e}</b> more flying around. How many fireflies in all?`, a: num(n * k + e), hint: `Multiply the jars first, then add the extra ones.`, explain: `${n} × ${k} = ${n * k}; ${n * k} + ${e} = ${n * k + e}.` }; }
    const k = R(3, 9), g = R(3, 9), left = R(0, k - 1), tot = k * g + left, price = R(2, 9);
    if (Math.random() < 0.5) return { q: `${who} has <b>${tot}</b> petals and makes flower crowns that each use <b>${k}</b> petals. How many crowns can ${who.split(' ')[0]} make, and how many petals are left over? Type the number of <b>crowns</b>.`, a: num(g), hint: `How many groups of ${k} fit in ${tot}?`, explain: `${k} × ${g} = ${k * g}, with ${left} left over. So ${g} crowns.` };
    const rib = R(1, 9);
    return { q: `Fairy wands cost <b>$${price}</b> each. ${who} buys <b>${g}</b> wands and one <b>$${rib}</b> ribbon. How many dollars is that in all?`, a: num(price * g + rib), hint: `Multiply for the wands first (${g} × $${price}), then add the ribbon.`, explain: `${g} × ${price} = ${price * g}; ${price * g} + ${rib} = $${price * g + rib}.` };
  });

  reg('g3_pattern', (l) => {
    if (l === 1) { const n = R(11, 999); return { q: `Is <b>${n}</b> odd or even?`, a: choiceFixed(['Odd', 'Even'], n % 2 ? 'Odd' : 'Even'), hint: `Only the ones digit matters: 0, 2, 4, 6, 8 are even.`, explain: `The ones digit is ${n % 10}, so ${n} is ${n % 2 ? 'odd' : 'even'}.` }; }
    const s = R(1, 30), d = R(2, l === 2 ? 9 : 25) * (l === 3 && Math.random() < 0.4 ? -1 : 1), start = d < 0 ? s + 6 * -d : s, t = [0, 1, 2, 3].map((i) => start + i * d);
    return { q: `What comes next?${big(t.join(', ') + ', ?')}`, a: num(start + 4 * d), hint: `What do you ${d > 0 ? 'add' : 'subtract'} each time?`, explain: `The rule is ${d > 0 ? 'add' : 'subtract'} ${Math.abs(d)}: ${t[3]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${start + 4 * d}.` };
  });

  reg('g3_measure', (l) => {
    if (l === 1) { const a = R(150, 700), b = R(100, 900 - a); return { q: `A basket of apples weighs <b>${a} grams</b> and a basket of pears weighs <b>${b} grams</b>. How many grams do they weigh together?`, a: num(a + b), hint: `Add the two masses.`, explain: `${a} + ${b} = ${a + b} g.` }; }
    if (l === 2) { const k = R(2, 9), n = R(2, 8); return { q: `Each fairy watering can holds <b>${k} liters</b>. How many liters do <b>${n}</b> cans hold?`, a: num(k * n), hint: `${n} groups of ${k}.`, explain: `${n} × ${k} = ${k * n} liters.` }; }
    const tot = R(3, 9) * 4, cups = pick([2, 4]); return { q: `A pot holds <b>${tot} liters</b> of berry soup. Each bowl uses <b>${cups} liters</b>. How many bowls can be filled?`, a: num(tot / cups), hint: `Divide ${tot} by ${cups}.`, explain: `${tot} ÷ ${cups} = ${tot / cups} bowls.` };
  });

  // =============================== GRADE 9 / ALGEBRA 1 ===============================
  const lin = (a, b) => `${term(a, X, true)}${constTerm(b)}`; // "ax + b"
  reg('g9_lin', (l) => {
    const x = nz(-10, 12);
    if (l === 1) { const a = nz(-9, 9), b = R(-20, 20); if (Math.abs(a) === 1) return Q.generate('g9_lin', l); return { q: `Solve for ${X}:${big(`${lin(a, b)} = ${fmt(a * x + b)}`)}`, a: num(x), hint: `Undo the ${b < 0 ? 'subtraction' : 'addition'}, then divide by ${fmt(a)}.`, explain: `${term(a, X, true)} = ${fmt(a * x)}, so ${X} = ${fmt(x)}.` }; }
    if (l === 2) { let a = nz(-8, 9), c = nz(-8, 9); while (a === c) c = nz(-8, 9); const b = R(-15, 15), d = (a - c) * x + b; return { q: `Solve for ${X}:${big(`${lin(a, b)} = ${lin(c, d)}`)}`, a: num(x), hint: `Get the ${X}-terms on one side: subtract ${term(c, X, true)} from both sides.`, explain: `${term(a - c, X, true)} = ${fmt(d - b)}, so ${X} = ${fmt(x)}.` }; }
    const k = nz(-5, 6), p = R(-9, 9), c = nz(-6, 6);
    if (k === c || Math.abs(k) === 1) return Q.generate('g9_lin', l);
    const d = k * (x + p) - c * x; // chosen so the answer is the whole number x
    return { q: `Solve for ${X}:${big(`${fmt(k)}(${X}${constTerm(p)}) = ${lin(c, d)}`)}`, a: num(x), hint: `Distribute ${fmt(k)} first. Then collect the ${X}-terms on one side.`, explain: `${lin(k, k * p)} = ${lin(c, d)} → ${term(k - c, X, true)} = ${fmt(d - k * p)} → ${X} = ${fmt(x)}.` };
  });

  reg('g9_slope', (l) => {
    if (l === 1) { const x1 = R(-6, 6), y1 = R(-6, 6), dx = nz(-6, 6), m = nz(-4, 4), x2 = x1 + dx, y2 = y1 + m * dx; return { q: `What is the <b>slope</b> of the line through <b>(${fmt(x1)}, ${fmt(y1)})</b> and <b>(${fmt(x2)}, ${fmt(y2)})</b>?`, a: num(m), hint: `Slope = (change in y) ÷ (change in x) = (${fmt(y2)} − ${sp(y1)}) ÷ (${fmt(x2)} − ${sp(x1)}).`, explain: `${fmt(y2 - y1)} ÷ ${fmt(x2 - x1)} = ${fmt(m)}.` }; }
    if (l === 2) { const x1 = R(-6, 6), y1 = R(-6, 6); let dx = nz(-7, 7), dy = nz(-9, 9); if (Math.abs(gcd(dx, dy)) === Math.abs(dx)) return Q.generate('g9_slope', l); return { q: `What is the <b>slope</b> of the line through <b>(${fmt(x1)}, ${fmt(y1)})</b> and <b>(${fmt(x1 + dx)}, ${fmt(y1 + dy)})</b>? (A fraction is fine.)`, a: frac(dy, dx), hint: `Rise over run: ${fmt(dy)} over ${fmt(dx)}. Simplify if you can.`, explain: `Slope = ${fracHTML(dy, dx)}.` }; }
    const A = nz(-6, 6), B = nz(-6, 6), C = R(-12, 12); return { q: `What is the <b>slope</b> of the line${big(`${term(A, X, true)} ${B < 0 ? MINUS : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}<i>y</i> = ${fmt(C)}`)}`, a: frac(-A, B), hint: `Solve for <i>y</i>: the number in front of ${X} is the slope.`, explain: `<i>y</i> = ${fracHTML(-A, B)}${X} + …, so the slope is ${fracHTML(-A, B)}.` };
  });

  reg('g9_line', (l) => {
    const m = nz(-5, 5), b = R(-9, 9), x1 = nz(-5, 5), y1 = m * x1 + b, eq = (mm, bb) => `<i>y</i> = ${term(mm, X, true)}${constTerm(bb)}`;
    if (l === 1) return { q: `A line has slope <b>${fmt(m)}</b> and goes through <b>(0, ${fmt(b)})</b>. Which equation is it?`, a: choice(eq(m, b), [b ? eq(b, m) : eq(m, m), eq(-m, b), eq(m, b ? -b : 2), eq(m + 1 || 2, b)].filter((e) => e !== eq(m, b))), hint: `Slope-intercept form: <i>y</i> = m${X} + b, where b is where it crosses the <i>y</i>-axis.`, explain: `m = ${fmt(m)}, b = ${fmt(b)}: ${eq(m, b)}.` };
    if (l === 2) return { q: `A line has slope <b>${fmt(m)}</b> and goes through <b>(${fmt(x1)}, ${fmt(y1)})</b>. What is its <b><i>y</i>-intercept</b>?`, a: num(b), hint: `Plug in: ${fmt(y1)} = ${fmt(m)} × ${sp(x1)} + b.`, explain: `${fmt(y1)} = ${fmt(m * x1)} + b, so b = ${fmt(b)}.` };
    const x2 = x1 + nz(-4, 4), y2 = m * x2 + b;
    return { q: `A line goes through <b>(${fmt(x1)}, ${fmt(y1)})</b> and <b>(${fmt(x2)}, ${fmt(y2)})</b>. Where does it cross the <b><i>y</i>-axis</b>? (Give the <i>y</i>-intercept.)`, a: num(b), hint: `First find the slope. Then plug one point into <i>y</i> = m${X} + b.`, explain: `Slope = ${fmt(y2 - y1)} ÷ ${fmt(x2 - x1)} = ${fmt(m)}; b = ${fmt(y1)} − ${fmt(m)} × ${sp(x1)} = ${fmt(b)}.` };
  });

  reg('g9_sys', (l) => {
    const x = nz(-8, 8), y = nz(-8, 8), Y = '<i>y</i>';
    const eqn = (a, b) => `${term(a, X, true)} ${b < 0 ? MINUS : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${Y} = ${fmt(a * x + b * y)}`;
    if (l === 1) return { q: `Solve the system. What is ${X}?<br>${X} + ${Y} = ${fmt(x + y)}<br>${X} ${MINUS} ${Y} = ${fmt(x - y)}`, a: num(x), hint: `Add the two equations: the ${Y}s cancel.`, explain: `2${X} = ${fmt(2 * x)}, so ${X} = ${fmt(x)} (and ${Y} = ${fmt(y)}).` };
    let a1 = nz(-5, 5), b1 = nz(-5, 5), a2 = nz(-5, 5), b2 = nz(-5, 5);
    if (a1 * b2 - a2 * b1 === 0) return Q.generate('g9_sys', l);
    if (l === 2) return { q: `Solve the system. What is ${Y}?<br>${eqn(a1, b1)}<br>${eqn(a2, b2)}`, a: num(y), hint: `Multiply one or both equations so the ${X} terms cancel, then add or subtract.`, explain: `${X} = ${fmt(x)}, ${Y} = ${fmt(y)}. Check both equations!` };
    const pt = (u, v) => `(${fmt(u)}, ${fmt(v)})`;
    return { q: `Which point is the solution to <b>both</b> equations?<br>${eqn(a1, b1)}<br>${eqn(a2, b2)}`, a: choice(pt(x, y), [pt(y, x), pt(-x, y), pt(x, -y), pt(x + 1, y - 1)].filter((s) => s !== pt(x, y))), hint: `Solve it, or plug each point into BOTH equations.`, explain: `${pt(x, y)} works in both: ${fmt(a1 * x + b1 * y)} and ${fmt(a2 * x + b2 * y)}.` };
  });

  reg('g9_ineq', (l) => {
    const a = l === 1 ? R(2, 9) : nz(-9, 9) * (l === 3 ? -1 : 1), b = R(-15, 15), x = R(-8, 10), op = pick(['>', '<', '≥', '≤']);
    if (Math.abs(a) === 1 || (l === 3 && a > 0)) return Q.generate('g9_ineq', l);
    const flip = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' }, H = (o) => o.replace('>', '&gt;').replace('<', '&lt;');
    const res = a < 0 ? flip[op] : op, ans = `${X} ${H(res)} ${fmt(x)}`;
    return { q: `Solve the inequality:${big(`${lin(a, b)} ${H(op)} ${fmt(a * x + b)}`)}`, a: choice(ans, [`${X} ${H(flip[res])} ${fmt(x)}`, `${X} ${H(res)} ${fmt(-x === x ? x + 1 : -x)}`, `${X} ${H(res)} ${fmt(x + (a < 0 ? 1 : -1) * 2)}`]), hint: a < 0 ? `When you divide by a NEGATIVE number, flip the inequality sign!` : `Solve it like an equation.`, explain: `${term(a, X, true)} ${H(op)} ${fmt(a * x)}${a < 0 ? `; dividing by ${fmt(a)} flips the sign` : ''}: ${ans}.` };
  });

  reg('g9_expo', (l) => {
    if (l === 1) { const m = R(2, 9), n = R(2, 9); if (Math.random() < 0.5) return { q: `Simplify. What is the exponent?${big(`${pw(X, m)} · ${pw(X, n)} = ${pw(X, '?')}`)}`, a: num(m + n), hint: `Multiplying the same base: ADD the exponents.`, explain: `${m} + ${n} = ${m + n}.` }; return { q: `Simplify. What is the exponent?${big(`(${pw(X, m)})<sup>${n}</sup> = ${pw(X, '?')}`)}`, a: num(m * n), hint: `Power of a power: MULTIPLY the exponents.`, explain: `${m} × ${n} = ${m * n}.` }; }
    if (l === 2) { const b = pick([2, 3, 4, 5, 10]), e = R(1, b === 2 ? 4 : 2); if (Math.random() < 0.3) return { q: `Evaluate:${big(`${R(2, 99)}<sup>0</sup>`)}`, a: num(1), hint: `Anything (except 0) to the power 0 is 1.`, explain: `It's 1.` }; return { q: `Evaluate:${big(pw(b, -e))}`, a: frac(1, b ** e), hint: `A negative exponent means "1 over": ${pw(b, -e)} = 1 ÷ ${pw(b, e)}.`, explain: `1 ÷ ${b ** e} = ${fr(1, b ** e)}.` }; }
    const a = R(4, 12), b = R(1, a - 1), c = R(2, 4); return { q: `Simplify. What is the exponent?${big(`(${pw(X, a)} ÷ ${pw(X, b)})<sup>${c}</sup> = ${pw(X, '?')}`)}`, a: num((a - b) * c), hint: `Divide: subtract exponents. Then the outside power multiplies.`, explain: `(${a} − ${b}) × ${c} = ${(a - b) * c}.` };
  });

  reg('g9_poly', (l) => {
    if (l === 1) { const a = nz(-9, 9), b = R(-9, 9), c = nz(-9, 9), d = R(-9, 9); return { q: `Add the polynomials. What is the coefficient of ${X}?${big(`(${pw(X, 2)}${constTerm(a)}${X}${constTerm(b)}) + (${pw(X, 2)}${constTerm(c)}${X}${constTerm(d)})`)}`.replace(/([+−]) 1<i>x<\/i>/g, '$1 <i>x</i>'), a: num(a + c), hint: `Combine like terms: only the ${X}-terms.`, explain: `${fmt(a)} + ${sp(c)} = ${fmt(a + c)}.` }; }
    const p = nz(-9, 9), r = nz(-9, 9), which = l === 2 ? 'x' : pick(['x', 'c']);
    return { q: `Multiply out${big(`(${X}${constTerm(p)})(${X}${constTerm(r)})`)}What is the ${which === 'x' ? `coefficient of ${X}` : '<b>constant term</b> (the number with no ' + X + ')'}?`, a: num(which === 'x' ? p + r : p * r), hint: `FOIL: ${X}·${X} + ${X}·${sp(r)} + ${sp(p)}·${X} + ${sp(p)}·${sp(r)}.`, explain: `${pw(X, 2)} + ${fmt(p + r)}${X} + ${fmt(p * r)}. So it's ${fmt(which === 'x' ? p + r : p * r)}.` };
  });

  reg('g9_factor', (l) => {
    let p = nz(-9, 9), r = nz(-9, 9); if (p === -r) r = r + 1 || 2;
    const quad = `${pw(X, 2)}${constTerm(p + r)}${X}${constTerm(p * r)}`.replace(/([+−]) 1<i>x<\/i>/g, '$1 <i>x</i>'), f = (u, v) => `(${X}${constTerm(u)})(${X}${constTerm(v)})`;
    if (l === 1) return { q: `Which is the factored form of${big(quad)}`, a: choice(f(p, r), [f(-p, -r), f(p, -r), f(-p, r), f(p + r, 1)].filter((s) => s !== f(p, r) && s !== f(r, p))), hint: `Find two numbers that multiply to ${fmt(p * r)} and add to ${fmt(p + r)}.`, explain: `${fmt(p)} × ${sp(r)} = ${fmt(p * r)} and ${fmt(p)} + ${sp(r)} = ${fmt(p + r)}.` };
    const big1 = Math.max(-p, -r), small = Math.min(-p, -r);
    if (l === 2) return { q: `Solve by factoring. What is the <b>larger</b> solution?${big(`${quad} = 0`)}`, a: num(big1), hint: `Factor into (${X} + ?)(${X} + ?) = 0, then set each factor to 0.`, explain: `${f(p, r)} = 0 → ${X} = ${fmt(-p)} or ${X} = ${fmt(-r)}. Larger: ${fmt(big1)}.` };
    const k = R(2, 3); return { q: `Solve. What is the <b>smaller</b> solution?${big(`${k}${pw(X, 2)}${constTerm(k * (p + r))}${X}${constTerm(k * p * r)} = 0`)}`.replace(/([+−]) 1<i>x<\/i>/g, '$1 <i>x</i>'), a: num(small), hint: `Divide everything by ${k} first, then factor.`, explain: `${quad} = 0 → ${f(p, r)} = 0 → ${X} = ${fmt(-p)} or ${fmt(-r)}. Smaller: ${fmt(small)}.` };
  });

  reg('g9_quad', (l) => {
    if (l === 1) { const s = R(1, 12); return { q: `Solve. What is the <b>positive</b> solution?${big(`${pw(X, 2)} = ${s * s}`)}`, a: num(s), hint: `Take the square root of both sides: ${X} = ±√${s * s}.`, explain: `${X} = ±${s}, so the positive solution is ${s}.` }; }
    if (l === 2) { const a = nz(-3, 3), h = R(-6, 6), k = R(-9, 9), b = -2 * a * h, c = a * h * h + k; return { q: `What is the <b>${X}-coordinate of the vertex</b> of${big(`<i>y</i> = ${term(a, pw(X, 2), true)}${b ? constTerm(b) + X : ''}${constTerm(c)}`.replace(/([+−]) 1<i>x<\/i>/g, '$1 <i>x</i>'))}`, a: num(h), hint: `The vertex is at ${X} = −b ÷ (2a).`, explain: `−(${fmt(b)}) ÷ (2 × ${sp(a)}) = ${fmt(h)}.` }; }
    const a = nz(-4, 4), b = R(-10, 10), c = R(-10, 10), D = b * b - 4 * a * c, ans = D > 0 ? '2' : D === 0 ? '1' : '0';
    return { q: `How many <b>real solutions</b> does this equation have?${big(`${term(a, pw(X, 2), true)}${b ? constTerm(b) + X : ''}${constTerm(c)} = 0`.replace(/([+−]) 1<i>x<\/i>/g, '$1 <i>x</i>'))}`, a: choiceFixed(['0', '1', '2'], ans), hint: `Use the discriminant b² − 4ac: positive → 2, zero → 1, negative → 0.`, explain: `b² − 4ac = ${b * b} − ${4 * a * c} = ${fmt(D)}, so ${ans} real solution${ans === '1' ? '' : 's'}.` };
  });

  reg('g9_func', (l) => {
    if (l === 1) { const a = nz(-6, 6), b = R(-10, 10), x = R(-6, 6); return { q: `If <i>f</i>(${X}) = ${lin(a, b)}, what is <i>f</i>(${fmt(x)})?`, a: num(a * x + b), hint: `Replace every ${X} with ${sp(x)}.`, explain: `${fmt(a)} × ${sp(x)}${constTerm(b)} = ${fmt(a * x + b)}.` }; }
    if (l === 2) { const a = nz(-3, 3), b = R(-6, 6), c = R(-9, 9), x = R(-4, 4); return { q: `If <i>f</i>(${X}) = ${term(a, pw(X, 2), true)}${b ? constTerm(b) + X : ''}${constTerm(c)}, what is <i>f</i>(${fmt(x)})?`.replace(/([+−]) 1<i>x<\/i>/g, '$1 <i>x</i>'), a: num(a * x * x + b * x + c), hint: `Square first: (${fmt(x)})² = ${x * x}. Then multiply and add.`, explain: `${fmt(a)}(${x * x})${constTerm(b * x)}${constTerm(c)} = ${fmt(a * x * x + b * x + c)}.` }; }
    if (Math.random() < 0.5) { const a1 = R(-10, 20), d = nz(-7, 9), n = R(10, 40); return { q: `An arithmetic sequence starts <b>${[0, 1, 2, 3].map((i) => fmt(a1 + i * d)).join(', ')}, …</b> What is the <b>${n}th</b> term?`, a: num(a1 + (n - 1) * d), hint: `aₙ = a₁ + (n − 1)d, with a₁ = ${fmt(a1)} and d = ${fmt(d)}.`, explain: `${fmt(a1)} + ${n - 1} × ${sp(d)} = ${fmt(a1 + (n - 1) * d)}.` }; }
    const a = pick([2, 3, 5, 10, 100]), b = pick([2, 3]), n = R(2, b === 2 ? 6 : 4); return { q: `A colony of snow crystals starts with <b>${a}</b> and <b>${b === 2 ? 'doubles' : 'triples'}</b> every hour: <i>f</i>(<i>t</i>) = ${a} · ${pw(b, '<i>t</i>')}. How many after <b>${n}</b> hours?`, a: num(a * b ** n), hint: `${pw(b, n)} = ${b ** n}. Then multiply by ${a}.`, explain: `${a} × ${b ** n} = ${fmt(a * b ** n)}.` };
  });
})();

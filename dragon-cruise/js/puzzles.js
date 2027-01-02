// Every puzzle in Dragon Cruise: how it is made up, its hints, and how an answer is checked.
// No drawing happens here, so tests/check.js can try thousands of puzzles without a browser.
const Puzzles = (() => {
  let rng = Math.random;
  const R = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = (a, n) => shuffle(a).slice(0, n);
  const range = (a, b) => Array.from({length: b - a + 1}, (_, i) => a + i);
  const ic = (i, n = 1) => Array.from({length: n}, () => ({i}));
  const ICONS = ['unicorn', 'rainbow', 'ship', 'star', 'gem', 'cake', 'crown', 'anchor', 'banana', 'heart'];
  const NAME = {unicorn:'unicorn', rainbow:'rainbow', ship:'ship', star:'star', gem:'gem', cake:'cupcake', crown:'crown', anchor:'anchor', banana:'banana', heart:'heart'};
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

  // Four different answers to tap, close to the right one
  function near(n) {
    const s = new Set([n]);
    while (s.size < 4) { const v = n + pick([-3, -2, -1, 1, 2, 3, 4]); if (v >= 0) s.add(v); }
    return shuffle([...s]);
  }
  // Keep adding true clues until only one answer fits, then drop any clue that is not needed
  function clueSet(all, pool) {
    let left = all, used = [];
    for (const c of shuffle(pool)) { const n = left.filter(c.ok); if (n.length < left.length) { left = n; used.push(c); } if (left.length === 1) break; }
    if (left.length !== 1) return null;
    for (const c of used.slice()) { const rest = used.filter(x => x !== c); if (all.filter(a => rest.every(x => x.ok(a))).length === 1) used = rest; }
    return used;
  }
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

  const K = {
    count(l) {
      const a = R(2, 5), b = R(2, 4), i = pick(['unicorn', 'star', 'cake', 'gem']), n = NAME[i];
      if (l === 1) return {title:'Count them up', text:`How many ${n}s are there altogether?`, show:[[...ic(i, a), '+', ...ic(i, b)]], choices:near(a + b), answer:a + b,
        hints:['Touch each one and count out loud together.', `There are ${a} in the first group. Keep counting from ${a}.`], why:`${a} + ${b} = ${a + b}`};
      const c = R(1, a + b - 2);
      return {title:'Up, up and away', text:`There are ${a} ${n}s here, and ${b} more arrive. Then ${c} float${c === 1 ? 's' : ''} away. How many are left?`, show:[[...ic(i, a), '+', ...ic(i, b)], ['take away ' + c]], choices:near(a + b - c), answer:a + b - c,
        hints:['First count them all. Then cover the ones that float away with your fingers.', `${a} + ${b} = ${a + b}. Now take away ${c}.`], why:`${a} + ${b} − ${c} = ${a + b - c}`};
    },
    pattern(l) {
      const [a, b, c] = some(ICONS, 3), u = pick(l === 1 ? [[a, b], [a, b, c]] : [[a, a, b, b], [a, b, b, c], [a, b, a, c], [a, a, b, c]]);
      const n = u.length * 2 + R(1, u.length), seq = range(0, n).map(i => u[i % u.length]), at = l === 1 ? n : R(u.length, n - 1);
      return {title:'What is hiding?', text:'The pattern repeats. What belongs in the empty spot?', show:[seq.map((i, k) => k === at ? '?' : {i})], choices:shuffle([a, b, c]).map(i => ({i})), answer:{i:seq[at]},
        hints:['Say the pattern out loud together, like a song.', `The part that repeats is: ${u.map(x => NAME[x]).join(', ')}.`], why:`It is the ${NAME[seq[at]]}.`, data:{seq, at, period:u.length}};
    },
    seq(l) {
      let s = [], rule;
      if (l === 1) { const k = pick([2, 5, 10]), m = R(0, 3); s = range(0, 5).map(i => k * (i + m)); rule = `Each number is ${k} more than the one before.`; }
      if (l === 2) { const k = pick([3, 4, 6]), d = pick([1, -1]), a = d > 0 ? R(1, 9) : R(k * 5 + 1, k * 5 + 12); s = range(0, 5).map(i => a + d * k * i); rule = `Each number is ${k} ${d > 0 ? 'more' : 'less'} than the one before.`; }
      if (l === 3) { const k = pick([2, 2, 3]), a = k === 2 ? R(1, 6) : R(1, 3); s = range(0, 5).map(i => a * k ** i); rule = `Each number is ${k} times the one before.`; }
      if (l === 4) { const k = R(1, 3), a = R(1, 9); let v = a; s = range(0, 5).map(i => i ? v += k * i : v); rule = `The jumps grow by ${k} each time: +${k}, +${2 * k}, +${3 * k}, and so on.`; }
      if (l === 5) { const a = R(1, 4), b = a + R(1, 4); s = [a, b]; while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2]); rule = 'Add two neighbors to get the next number.'; }
      const answer = s.pop();
      return {title:'The stepping stones', text:'What number comes next?', show:[[...s.map(String), '?']], ...(l < 2 ? {choices:near(answer)} : {}), answer,
        hints:['What happens between each number and the next? Check every jump.', rule], why:`${rule} So the next one is ${answer}.`, data:{s, l}};
    },
    picsum(l) {
      const [A, B, C] = some(ICONS, 3), i = x => ({i:x}); let a, b, c, show, q, answer, hints;
      if (l === 1) { a = R(1, 5); b = R(1, 6); show = [[i(A), '+', i(A), '=', String(2 * a)], [i(A), '+', i(B), '=', String(a + b)]]; q = [i(B)]; answer = b;
        hints = [`Start at the top. Two of the same make ${2 * a}.`, `One ${NAME[A]} is ${a}. Now use it in the second line.`]; }
      if (l === 2) { a = R(3, 9); b = R(2, 9); c = R(2, 9); show = [[i(A), '+', i(A), '+', i(A), '=', String(3 * a)], [i(A), '+', i(B), '+', i(B), '=', String(a + 2 * b)], [i(B), '+', i(C), '=', String(b + c)]]; q = [i(A), '+', i(C)]; answer = a + c;
        hints = ['Start at the top, then use each picture you find in the next line.', `The ${NAME[A]} is ${a}. Next, find the ${NAME[B]}.`, `The ${NAME[B]} is ${b}. Next, find the ${NAME[C]}.`]; }
      if (l === 3) { a = R(3, 9); b = R(2, 8); c = R(2, 9); show = [[i(A), '×', i(A), '=', String(a * a)], [i(A), '×', i(B), '=', String(a * b)], [i(C), '−', i(B), '=', String(c)]]; c += b; q = [i(A), '+', i(B), '×', i(C)]; answer = a + b * c;
        hints = ['Which number times itself makes the top line?', `The ${NAME[A]} is ${a} and the ${NAME[B]} is ${b}.`, 'In the last line, multiply before you add.']; }
      if (l === 4) { b = R(3, 12); a = b + 2 * R(1, 6); c = R(3, 9); show = [[i(A), '+', i(B), '=', String(a + b)], [i(A), '−', i(B), '=', String(a - b)], [i(C), '×', i(B), '=', String(c * b)]]; q = [i(A), '×', i(C), '−', i(B)]; answer = a * c - b;
        hints = ['Add the first two lines together. What happens to the second picture?', `Two ${NAME[A]}s make ${2 * a}, so one is ${a}.`, `The ${NAME[B]} is ${b} and the ${NAME[C]} is ${c}. Multiply first.`]; }
      return {title:'Picture code', text:'Each picture is a secret number. The same picture is always the same number. What goes in the last line?', show:[...show, [...q, '=', '?']], answer, hints, why:`The answer is ${answer}.`, data:{l, a, b, c}};
    },
    stones(l) {
      const [n, k, lo, hi] = {1:[5, 2, 1, 6], 2:[6, 3, 2, 9], 3:[7, 3, 8, 29], 4:[8, 4, 15, 79]}[l];
      const nums = some(range(lo, hi), n), target = nums.slice(0, k).reduce((a, b) => a + b), good = nums.slice(0, k);
      return {title:'Pile up the gems', text:`Pick gems that add up to exactly ${target}.`, widget:'stones', nums:shuffle(nums), target,
        hints:[l < 3 ? 'Start with one big gem. How much more do you need?' : 'Look at the ones digits first. Which ones can make the last digit of the target?', `One gem that works is ${good[0]}. What is left to make?`, `One way is ${good.join(' + ')}.`], why:`That makes ${target}!`};
    },
    bridge(l) {
      const m = l === 2 ? pick([3, 4]) : pick([6, 7, 8]), prime = n => n > 1 && range(2, n - 1).every(d => n % d);
      const [rule, ok, top, hint] = {1:['even numbers (2, 4, 6, 8, 10 …)', n => n % 2 === 0, 20, 'Even numbers end in 0, 2, 4, 6 or 8.'],
        2:[`numbers in the ${m} times table`, n => n % m === 0, m * 10, `Count by ${m}s together.`], 3:[`numbers in the ${m} times table`, n => n % m === 0, m * 12, `Count by ${m}s together. Write them down if it helps.`],
        4:['prime numbers (only 1 and the number itself divide them)', prime, 60, 'Try dividing each number by 2, 3, 5 and 7.']}[l];
      const all = range(l === 2 || l === 3 ? m : 2, top), good = some(all.filter(ok), 6), bad = all.filter(n => !ok(n));
      return {title:'The rainbow bridge', text:`Cross the bridge! Step only on ${rule}.`, widget:'bridge', steps:good.map(g => shuffle([g, ...some(bad.filter(n => Math.abs(n - g) < 12), 2)])), ok, rule:{l, m},
        hints:[hint, `The next safe stones are ${good.join(', ')}.`], why:'You made it across!'};
    },
    order(l) {
      const n = l + 2, who = some(['Unicorn', 'Parrot', 'Penguin', 'Llama', 'Octopus', 'Hamster', 'Crab', 'Walrus'], n), real = shuffle(who), at = (p, x) => p.indexOf(x), pool = [];
      for (const a of who) for (const b of who) if (a !== b) {
        const d = at(real, b) - at(real, a);
        if (d === 1) pool.push({t:`${a} is right in front of ${b}.`, ok:p => at(p, b) - at(p, a) === 1, c:['next', a, b]});
        if (d > 0) pool.push({t:`${a} is somewhere ahead of ${b}.`, ok:p => at(p, a) < at(p, b), c:['before', a, b]});
        if (d === 2 && l > 1) pool.push({t:`Exactly one friend stands between ${a} and ${b}.`, ok:p => Math.abs(at(p, a) - at(p, b)) === 2, c:['gap', a, b]});
      }
      for (const a of who) { const r = R(0, n - 1); if (real[r] !== a) pool.push({t:`${a} is not ${r === n - 1 ? 'last' : ORD[r]}.`, ok:p => p[r] !== a, c:['not', a, r]}); }
      const all = perms(who), clues = clueSet(all, pool);
      return {title:'The buffet line', text:'The ship’s buffet is open! Put everyone in the right order, front of the line first.', clues:clues.map(c => c.t), widget:'order', who, answer:real,
        hints:['Use the clue that tells you the most, and try it out. You can move anyone.', `${real[0]} is at the front of the line.`, `The line is ${real.join(', ')}.`], why:'Everybody gets cake!', data:{clues:clues.map(c => c.c)}};
    },
    truth(l) {
      const n = l === 1 ? 3 : 4, who = some(['Red', 'Blue', 'Green', 'Gold', 'Purple'], n), k = l === 3 ? 2 : 1;
      for (;;) {
        const st = who.map((me, i) => { const t = R(0, n - 1), neg = rng() < .5; return {me:i, t, neg}; });
        const says = (s, spot) => (s.t === spot) !== s.neg, fits = range(0, n - 1).filter(p => st.filter(s => says(s, p)).length === k);
        if (fits.length !== 1 || new Set(st.map(s => s.t + '' + s.neg)).size < (l === 3 ? 3 : n)) continue;   // with two true sentences, two dragons have to say the same thing
        const a = fits[0];
        return {title:'Fibbing dragons', text:`A unicorn is hidden in one of the caves. ${k === 1 ? 'Only one dragon is' : 'Exactly two dragons are'} telling the truth. Which cave is it in?`,
          clues:st.map(s => `${who[s.me]} Dragon says: “It is ${s.neg ? 'not ' : ''}in ${s.t === s.me ? 'my' : `${who[s.t]} Dragon’s`} cave.”`), choices:who.map(w => `${w} cave`), answer:`${who[a]} cave`,
          hints:[`Pretend it is in the ${who[0]} cave. How many dragons would be telling the truth?`, `Try each cave the same way. You need exactly ${k} true ${k === 1 ? 'sentence' : 'sentences'}.`, `If it is in the ${who[a]} cave, ${st.filter(s => says(s, a)).map(s => who[s.me] + ' Dragon').join(' and ')} told the truth, and nobody else did.`], why:`The unicorn was in the ${who[a]} cave.`, data:{st, k, n, who}};
      }
    },
    riddle(l) {
      const [lo, hi] = {1:[1, 20], 2:[10, 99], 3:[100, 999]}[l], dig = n => String(n).split('').map(Number), sum = n => dig(n).reduce((a, b) => a + b);
      for (;;) {
        const x = R(lo, hi), d = dig(x), g = l === 1 ? 4 : l === 2 ? 25 : 150, a = Math.max(lo - 1, x - R(1, g)), b = x + R(1, g), pool = [
          {t:`I am ${x % 2 ? 'odd' : 'even'}.`, ok:n => n % 2 === x % 2}, {t:`I am more than ${a}.`, ok:n => n > a}, {t:`I am less than ${b}.`, ok:n => n < b}];
        if (l > 1) {
          pool.push({t:`My digits add up to ${sum(x)}.`, ok:n => sum(n) === sum(x)});
          const m = [3, 4, 5, 6, 7, 8, 9, 11].filter(m => x % m === 0); if (m.length) { const q = pick(m); pool.push({t:`You can count to me by ${q}s.`, ok:n => n % q === 0}); }
          const diff = d[0] - d[1]; pool.push({t:diff ? `My first digit is ${Math.abs(diff)} ${diff > 0 ? 'more' : 'less'} than my second digit.` : 'My first two digits are the same.', ok:n => dig(n)[0] - dig(n)[1] === diff});
          if (l === 3) pool.push({t:`My last digit is ${d[2]}.`, ok:n => dig(n)[2] === d[2]});
        }
        const clues = clueSet(range(lo, hi), pool);
        if (!clues || clues.length < (l === 1 ? 2 : 3)) continue;
        return {title:'Secret number', text:`I am a secret number from ${lo} to ${hi}. Who am I?`, clues:clues.map(c => c.t), answer:x,
          hints:['Pick one clue and list the numbers that fit. Then cross some out with the next clue.', l === 1 ? `I am very close to ${x > 1 ? x - 1 : 2}.` : `My first digit is ${d[0]}.`, `I am ${x}.`], why:`It was ${x}!`, data:{lo, hi}};
      }
    },
    balance(l) {
      const [A, B, C] = some(['unicorn', 'cake', 'crown', 'banana', 'star'], 3), a = R(2, l === 1 ? 3 : 5), b = R(2, l === 1 ? 3 : 6), x = l === 1 ? 1 : R(2, 4), y = l === 1 ? 0 : R(1, 4), i = (k, n) => n > 4 ? [n + ' ×', {i:k}] : ic(k, n), ans = x * a * b + y * b;
      return {title:'Seesaw trouble', text:`How many ${NAME[C]}s balance the last seesaw?`, show:[[{i:A}, '=', ...i(B, a)], [{i:B}, '=', ...i(C, b)], [...i(A, x), ...(y ? ['+', ...i(B, y)] : []), '=', '?', {i:C}]], answer:ans,
        hints:[`Swap each ${NAME[A]} for ${a} ${NAME[B]}s.`, `Now you have ${x * a + y} ${NAME[B]}s. Each one is worth ${b} ${NAME[C]}s.`], why:`${x * a + y} × ${b} = ${ans}`, data:{a, b, x, y}};
    },
    magic(l) {
      const flip = g => [0, 1, 2].map(r => [0, 1, 2].map(c => g[c][r])), rev = g => g.map(r => r.slice().reverse());
      let g = [[2, 7, 6], [9, 5, 1], [4, 3, 8]]; if (rng() < .5) g = flip(g); if (rng() < .5) g = rev(g); if (rng() < .5) g = rev(flip(g));
      const k = l === 3 ? R(2, 4) : 1, c = l === 1 ? 0 : R(1, 9), f = g.flat().map(v => v * k + c), S = 15 * k + 3 * c, L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      for (;;) {
        const gone = some(range(0, 8), {1:2, 2:4, 3:5}[l]), open = new Set(gone); let order = [], go = true;
        while (go && open.size) { go = false; for (const ln of L) { const m = ln.filter(z => open.has(z)); if (m.length === 1) { order.push([m[0], ln]); open.delete(m[0]); go = true; break; } } }
        if (open.size) continue;
        const q = order[order.length - 1][0], first = order[0];
        return {title:'The magic square', text:`Every row, column and diagonal adds up to ${S}. What number belongs in the spot with the question mark?`, grid:f.map((v, z) => z === q ? '?' : gone.includes(z) ? '' : v), answer:f[q], sum:S,
          hints:['Find a line with only one empty spot. You may need to fill in other spots first.', `Look at the line with ${first[1].filter(z => z !== first[0]).map(z => f[z]).join(' and ')}. Its empty spot is ${S} − ${first[1].filter(z => z !== first[0]).map(z => f[z]).join(' − ')}.`, `The answer is ${f[q]}.`], why:`It is ${f[q]}.`};
      }
    },
    ops(l) {
      const a = R(2, 9), b = R(2, 9), c = R(2, 9), d = R(2, 6), e = R(2, 9); let t, answer, h;
      if (l === 1) { t = `${a} + ${b} × ${c}`; answer = a + b * c; h = `${b} × ${c} = ${b * c}. Then add ${a}.`; }
      if (l === 2) { t = `(${a} + ${b}) × ${c} − ${d}`; answer = (a + b) * c - d; h = `The part in parentheses is ${a + b}. Then multiply by ${c}.`; }
      if (l === 3) { t = `${a} × ${b} + ${c * d} ÷ ${d} − ${a}`; answer = a * b + c - a; h = `${a} × ${b} = ${a * b} and ${c * d} ÷ ${d} = ${c}. Now go from left to right.`; }
      if (l === 4) { t = `${d}² × (${e + 3} − 3) + ${b * c} ÷ ${c}`; answer = d * d * e + b; h = `${d}² = ${d * d}, the parentheses make ${e}, and ${b * c} ÷ ${c} = ${b}.`; }
      return {title:'Break the spell', text:'Work out the dragon’s spell to break it.', show:[[t]], answer, hints:[l === 1 ? 'Multiply before you add.' : 'Parentheses first. Then × and ÷ from left to right. Then + and − from left to right.', h], why:`${t} = ${answer}`};
    },
    frac(l) {
      if (l === 1) { const d = pick([2, 3, 4]), n = d * R(2, 5); return {title:'Cake for the crew', text:`There are ${n} cupcakes. The crew eats 1/${d} of them. How many do they eat?`, show:[ic('cake', n)], answer:n / d, hints:[`Share the cupcakes into ${d} equal groups.`, `Each group has ${n / d}.`], why:`${n} ÷ ${d} = ${n / d}`, data:{n, take:[[1, d]], ask:'eaten'}}; }
      if (l === 2) { const d = pick([4, 5, 6, 8]), k = R(2, d - 1), n = d * R(3, 9); return {title:'Sleepy dragons', text:`${n} dragons guard the bay. ${k}/${d} of them are asleep. How many are awake?`, answer:n - n / d * k, hints:[`First find 1/${d} of ${n}.`, `1/${d} of ${n} is ${n / d}, so ${n / d * k} are asleep.`], why:`${n} − ${n / d * k} = ${n - n / d * k}`, data:{n, take:[[k, d]], ask:'left'}}; }
      const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 3], [3, 5]]), n = a * b * R(2, 6), one = n / a, rest = n - one;
      const two = pick([[1, b], [b - 1, b]].filter(t => rest * t[0] % b === 0)); if (!two) return K.frac(l);
      const s = rest * two[0] / b;
      return {title:'The hungry parrot', text:`The ship had ${n} cookies. The parrot ate 1/${a} of them. Then the captain ate ${two[0]}/${b} of what was left. How many cookies are left now?`, answer:rest - s, hints:[`After the parrot, ${rest} cookies are left.`, `The captain ate ${two[0]}/${b} of ${rest}, and that is ${s}.`], why:`${rest} − ${s} = ${rest - s}`, data:{n, take:[[1, a], two], ask:'left'}};
    },
    story(l) {
      const q = (title, text, answer, hints, why, data) => ({title, text, answer, hints, why, data:{l, ...data}});
      if (l === 1) { const a = R(2, 5), b = R(2, 5); return {...q('All aboard', `${a} little boats sail by. Each one carries ${b} unicorns. How many unicorns is that?`, a * b, [`Count by ${b}s, one time for each boat.`, `${range(1, a).map(i => i * b).join(', ')}`], `${a} × ${b} = ${a * b}`, {a, b}), show:range(1, a).map(() => [{i:'ship'}, ...ic('unicorn', b)])}; }
      if (l === 2) { const a = R(3, 8), b = R(3, 9), c = R(5, 20); return q('Cabin count', `The ship has ${a} floors with ${b} cabins on each floor. There are also ${c} cabins under the deck. How many cabins are there in all?`, a * b + c, ['First find the cabins on the floors.', `${a} × ${b} = ${a * b}. Now add the ones under the deck.`], `${a} × ${b} + ${c} = ${a * b + c}`, {a, b, c}); }
      if (l === 3) { const k = R(4, 9), n = k * R(4, 9) + R(1, k - 1), r = Math.ceil(n / k); return q('To the lifeboats', `${n} penguins want to go ashore. Each lifeboat holds ${k} penguins. How many lifeboats do they need so that nobody is left behind?`, r, [`How many full boats can you make? Count by ${k}s.`, `${r - 1} full boats hold ${(r - 1) * k} penguins. Is anybody still waiting?`], `${r - 1} boats are full, and the last penguins need one more. That makes ${r}.`, {n, k}); }
      if (l === 4) { const p = 2 * R(6, 20), a = R(2, 4), c = R(3, 6), t = a * p + c * p / 2; return q('Tickets, please', `A grown-up ticket costs ${p} gold coins. A child ticket costs half as much. How much do ${a} grown-ups and ${c} children pay?`, t, [`A child ticket costs ${p / 2} coins.`, `The grown-ups pay ${a * p} and the children pay ${c * p / 2}.`], `${a * p} + ${c * p / 2} = ${t}`, {p, a, c}); }
      if (l === 5) { const v = R(3, 9) * 2, d = R(2, 6), h = R(3, 8); return q('The great chase', `The dragons’ ship is ${d * h} miles ahead of ours and sails ${v} miles every hour. We sail ${v + d} miles every hour. How many hours until we catch them?`, h, ['How many miles closer do we get every hour?', `We get ${d} miles closer every hour, and we need to close ${d * h} miles.`], `${d * h} ÷ ${d} = ${h} hours`, {gap:d * h, v, w:v + d}); }
      if (l === 6) { const p = pick([10, 20, 25, 50]), n = 20 * R(3, 12), s = n * p / 100, k = pick([2, 4, 5].filter(k => (n - s) % k === 0)) || 1; if (k === 1) return K.story(l); return q('Dragon treasure', `The dragons stole ${n} jewels and dropped ${p}% of them in the sea. ${k} dragons share the rest equally. How many jewels does each dragon get?`, (n - s) / k, [`${p}% of ${n} is ${s}.`, `${n - s} jewels are left for ${k} dragons.`], `${n - s} ÷ ${k} = ${(n - s) / k}`, {n, p, k}); }
      const e = R(3, 9), c1 = R(1, 4), c2 = R(1, 4), m = (e + c2) * 2, s = (m + c1) * 2;
      return q('The cupcake thief', `A sneaky dragon ate half of the cupcakes and then ${c1} more. The next day, it ate half of what was left and then ${c2} more. Now there are ${e} cupcakes. How many were there at the start?`, s, ['Go backward in time. Start with the cupcakes that are left.', `Before it ate the last ${c2}, there were ${e + c2}. That was half, so day two began with ${m}.`, `Before it ate ${c1} on the first day, there were ${m + c1}. That was half too.`], `There were ${s}.`, {e, c1, c2});
    },
    code(l) {
      const digits = l === 1 ? range(1, 5) : range(1, l === 2 ? 7 : 9), len = l === 4 ? 4 : 3, all = [];
      (function go(p) { if (p.length === len) { all.push(p.join('')); return; } for (const d of digits) if (!p.includes(d)) go([...p, d]); })([]);
      const score = (g, s) => { let here = 0, move = 0; [...g].forEach((c, i) => { if (s[i] === c) here++; else if (s.includes(c)) move++; }); return [here, move]; };
      const say = ([h, m]) => h + m === 0 ? 'nothing is right' : [h && `${h} in the right spot`, m && `${m} right, but in the wrong spot`].filter(Boolean).join(' and ');
      for (;;) {
        const s = pick(all), pool = some(all.filter(x => x !== s), 60).map(g => { const sc = score(g, s); return {g, sc, t:`${[...g].join(' ')}:  ${say(sc)}`, ok:n => score(g, n).join() === sc.join()}; }).filter(c => c.sc[0] < len - 1);
        const clues = clueSet(all, pool); if (!clues || clues.length < 3 || clues.length > 5) continue;
        return {title:'Crack the vault', text:`The vault opens with ${len} different digits from 1 to ${digits.length}. The dragon’s old guesses are still on the door:`, clues:clues.map(c => c.t), answer:Number(s),
          hints:['Compare two guesses. Which digits can you rule out?', `The first digit is ${s[0]}.`, `The code is ${s}.`], why:`Click! The code was ${s}.`, data:{clues:clues.map(c => [c.g, ...c.sc]), len, top:digits.length}};
      }
    },
    lights(l) {
      const on = Array(9).fill(false), taps = some(range(0, 8), l + 1), p = {title:'Light the lanterns', text:'Tap a lantern to switch it and its neighbors (up, down, left and right). Turn all nine on!', widget:'lights'};
      on.fill(true); taps.forEach(t => press(on, t));
      return {...p, start:on, hints:['The order of your taps does not matter. Tapping the same lantern twice undoes it.', `From the start, one lantern to tap is in row ${(taps[0] / 3 | 0) + 1}, spot ${taps[0] % 3 + 1}.`, `From the start, tap these: ${taps.map(t => `row ${(t / 3 | 0) + 1}, spot ${t % 3 + 1}`).join('; ')}.`], why:'The deck is glowing!'};
    },
    hanoi(l) {
      const n = l + 2;
      return {title:'The wobbly cake', text:`Move the whole cake to the last plate. Move one layer at a time, and never put a big layer on a small one.`, widget:'hanoi', n, best:2 ** n - 1,
        hints:['To move the biggest layer, all the others must be together on the middle plate first.', `The smallest layer moves every second time. Start by moving it to the ${n % 2 ? 'last' : 'middle'} plate.`], why:'The cake is safe!'};
    },
    jugs(l) {
      const [a, b, t] = pick({1:[[2, 5, 3], [3, 4, 1], [2, 5, 1]], 2:[[3, 5, 4], [3, 5, 1], [4, 7, 3]], 3:[[4, 9, 6], [5, 7, 4], [5, 8, 6]]}[l]), path = jugPath(a, b, t);
      return {title:'Potion pouring', text:`One jug holds ${a} cups and the other holds ${b} cups. Fill, empty and pour until one jug has exactly ${t} ${t === 1 ? 'cup' : 'cups'}.`, widget:'jugs', a, b, t,
        hints:['Pouring until the other jug is full leaves a useful amount behind.', `From two empty jugs, begin like this: ${path.slice(0, 2).join(', then ')}.`, `From two empty jugs: ${path.join(', ')}.`], why:`Exactly ${t}! The potion bubbles.`};
    },
    river() {
      return {title:'The tiny rowboat', text:'Row everyone across! The boat holds you and one passenger. Without you there, the dragon scares the unicorn, and the unicorn eats the cake.', widget:'river',
        hints:['Who can never be left with anybody else? Take that one first.', 'You are allowed to bring someone back.', 'Take the unicorn. Go back. Take the dragon, and bring the unicorn back. Take the cake. Go back for the unicorn.'], why:'Everyone is safe, and so is the cake!'};
    },
    sudoku(l) {
      const a = some(range(1, 4), 4); let g = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]].map(r => r.map(x => a[x]));
      if (rng() < .5) g = [g[1], g[0], g[2], g[3]]; if (rng() < .5) g = [g[2], g[3], g[0], g[1]];
      const full = g.flat(), cells = full.slice(), want = {1:6, 2:9, 3:11}[l]; let gone = 0;
      for (const i of shuffle(range(0, 15))) { if (gone === want) break; const v = cells[i]; cells[i] = 0; if (sudokuCount(cells) === 1) gone++; else cells[i] = v; }
      const e = cells.indexOf(0);
      return {title:'Rainbow tiles', text:'Every row, every column and every 2 by 2 box needs all four colors. Tap a tile to change its color.', widget:'sudoku', start:cells, answer:full,
        hints:['Look for a row, column or box that is missing only one color.', `The first empty tile (row ${(e / 4 | 0) + 1}, spot ${e % 4 + 1}) is number ${full[e]}.`], why:'What a beautiful floor!'};
    },
    make(l) {
      for (;;) {
        const cards = range(1, l === 1 ? 3 : 4).map(() => R(1, l === 3 ? 12 : 9)), target = l === 1 ? R(10, 30) : 24, way = makeWay(cards, target);
        if (!way || (l > 1 && !/[×÷]/.test(way)) || cards.reduce((a, b) => a + b) === target) continue;
        return {title:`Make ${target}`, text:`Use every card once to make ${target}. Tap a card, then a sign, then another card.`, widget:'make', cards, target,
          hints:[`Think of two numbers that make ${target}, such as ${target % 2 ? `${target - 1} + 1` : `${target / 2} × 2`}. Can your cards build them?`, `Try starting with ${way.match(/\(([^()]*)\)/)[1]}.`, `One way is ${way}.`], why:`You made ${target}!`};
      }
    },
    nim() {
      const n = pick([13, 14, 15, 17, 18]);
      return {title:'The last flame', text:`Play against the dragon! Take turns putting out 1, 2 or 3 of the ${n} flames. Whoever puts out the last flame wins. You go first.`, widget:'nim', n,
        hints:['Play it backward. If 4 flames are left and it is the dragon’s turn, you can always win.', 'Try to leave the dragon with 4, 8, 12 or 16 flames every time.', `Take ${n % 4} first. After that, when the dragon takes 1, you take 3. When it takes 2, you take 2. When it takes 3, you take 1.`], why:'The last flame is out!'};
    },
  };

  // ---- rules the screen and the tests both use ----
  function press(on, t) { const r = t / 3 | 0, c = t % 3; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => { const a = r + y, b = c + x; if (a >= 0 && a < 3 && b >= 0 && b < 3) on[a * 3 + b] = !on[a * 3 + b]; }); return on; }
  function pour([x, y], m, a, b) {
    if (m === 'fillA') return [a, y]; if (m === 'fillB') return [x, b]; if (m === 'emptyA') return [0, y]; if (m === 'emptyB') return [x, 0];
    if (m === 'AtoB') { const k = Math.min(x, b - y); return [x - k, y + k]; } const k = Math.min(y, a - x); return [x + k, y - k];
  }
  function jugPath(a, b, t) {
    const say = {fillA:`fill the ${a}`, fillB:`fill the ${b}`, emptyA:`empty the ${a}`, emptyB:`empty the ${b}`, AtoB:`pour the ${a} into the ${b}`, BtoA:`pour the ${b} into the ${a}`}, seen = new Set(['0,0']), q = [[[0, 0], []]];
    while (q.length) { const [s, p] = q.shift(); if (s.includes(t)) return p; for (const m in say) { const n = pour(s, m, a, b); if (!seen.has(n.join())) { seen.add(n.join()); q.push([n, [...p, say[m]]]); } } }
    return null;
  }
  // Trouble on a river bank when nobody is rowing nearby: returns what goes wrong, or ''
  function riverTrouble(s) { for (const side of [0, 1]) if (s.boat !== side) { if (s.dragon === side && s.unicorn === side) return 'The dragon roars and the unicorn hides!'; if (s.unicorn === side && s.cake === side) return 'Munch! The unicorn is eyeing that cake!'; } return ''; }
  function sudokuCount(c) {
    const i = c.indexOf(0); if (i < 0) return 1; let n = 0;
    for (let v = 1; v <= 4; v++) if (sudokuFits(c, i, v)) { const d = c.slice(); d[i] = v; n += sudokuCount(d); if (n > 1) break; } return n;
  }
  function sudokuFits(c, i, v) { const r = i / 4 | 0, k = i % 4; return !c.some((x, j) => j !== i && x === v && ((j / 4 | 0) === r || j % 4 === k || ((j / 4 | 0) >> 1 === r >> 1 && (j % 4) >> 1 === k >> 1))); }
  const calc = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : b && a % b === 0 ? a / b : null;
  function makeWay(cards, target) {
    const go = l => { if (l.length === 1) return l[0][0] === target ? l[0][1] : null;
      for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) if (i !== j) for (const o of '+×−÷') {
        const v = calc(l[i][0], o, l[j][0]); if (v === null || v < 0) continue;
        const w = go([...l.filter((_, k) => k !== i && k !== j), [v, `(${l[i][1]} ${o} ${l[j][1]})`]]); if (w) return w; } return null; };
    const w = go(cards.map(c => [c, String(c)])); return w && w.slice(1, -1);
  }
  const nimMove = n => n % 4 || Math.min(n, 1 + Math.floor(Math.random() * 3));   // the dragon plays well, so the trick is worth finding

  function make(kind, level = 1, random) {
    rng = random || Math.random;
    const p = K[kind](level); p.kind = kind; p.level = level;
    if (!p.widget && !p.choices) p.pad = true;
    return p;
  }
  const same = (a, b) => a && a.i ? a.i === b.i : String(a) === String(b);

  // ---- the ladder: each chapter's puzzles in order, easy to hard. way = along the way, boss = against the dragon ----
  const LADDER = [
    {way:['count1', 'pattern1', 'seq1', 'count2', 'stones1', 'picsum1'], boss:['bridge1', 'picsum1', 'order1']},
    {way:['pattern2', 'story1', 'seq2', 'stones2', 'lights1', 'riddle1'], boss:['story1', 'balance1', 'order2']},
    {way:['story2', 'bridge2', 'seq3', 'sudoku1', 'jugs1', 'truth1'], boss:['story2', 'magic1', 'stones3', 'picsum2']},
    {way:['ops1', 'frac1', 'hanoi1', 'seq4', 'river1', 'lights2'], boss:['bridge3', 'story3', 'order3', 'code1']},
    {way:['frac2', 'balance2', 'sudoku2', 'riddle2', 'make1', 'truth2'], boss:['ops2', 'story4', 'magic2', 'picsum3']},
    {way:['seq5', 'bridge4', 'jugs2', 'frac3', 'code2', 'lights3'], boss:['ops3', 'story5', 'hanoi2', 'order4']},
    {way:['stones4', 'jugs3', 'riddle3', 'story6', 'make2', 'truth3'], boss:['ops4', 'picsum4', 'magic3', 'sudoku3', 'code3']},
    {way:['lights4', 'picsum4', 'code3', 'story7', 'truth3', 'make3'], boss:['ops4', 'story7', 'make3', 'code4', 'nim1']},
  ];
  const fromLadder = (ch, where, n) => { const l = LADDER[ch][where], m = l[Math.min(n, l.length - 1)].match(/^([a-z]+)(\d)$/); return make(m[1], +m[2]); };
  return {make, same, fromLadder, LADDER, kinds:Object.keys(K), press, pour, jugPath, riverTrouble, sudokuFits, sudokuCount, calc, makeWay, nimMove, ICONS, NAME};
})();
if (typeof module !== 'undefined') module.exports = Puzzles;

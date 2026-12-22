// Independent answer checker for the stage 2 topics. Run with: node math-quest/tests/oracle2.js
// Like oracle.js, it reads the question text the kid sees and recomputes the answer from
// scratch, without the generators' math, then compares the result with the answer key.
global.window = global;
require('../js/questions.js');
require('../js/questions2.js');
require('../js/questions3.js');
const { Q } = window.MQ;

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const fracTxt = (html) => html.replace(/<span class="frac"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, '(($1)/($2))');
const N = (s) => +String(s).replace(/,/g, '').replace(/−/g, '-').replace(/\$/g, '');
const nums = (s) => (strip(s).replace(/−/g, '-').replace(/(\d),(\d{3})/g, '$1$2').match(/-?\d+(\.\d+)?/g) || []).map(Number);
const bigOf = (html) => { const m = html.match(/<div class="big">([\s\S]*?)<\/div>/); return m ? m[1] : null; };
const bigs = (html) => [...html.matchAll(/<div class="big">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
// expression HTML → JS
function js(html, vars = {}) {
  let s = fracTxt(html)
    .replace(/<sup>(.*?)<\/sup>/g, '**($1)')
    .replace(/<\/?(i|b)>/g, '').replace(/<[^>]+>/g, '')
    .replace(/&gt;/g, '>').replace(/&lt;/g, '<')
    .replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/·/g, '*')
    .replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d),(\d{3})/g, '$1$2')
    .replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/∛(\d+)/g, 'Math.cbrt($1)')
    .replace(/\|([^|]+)\|/g, 'Math.abs($1)');
  s = s.replace(/(\d|\))\s*([x(])/g, '$1*$2');
  return s;
}
const ev = (expr, x) => Function('x', 'y', `"use strict"; return (${expr});`)(x, 0);
const close = (u, v, tol = 1e-6) => Math.abs(u - v) <= tol * Math.max(1, Math.abs(v)) + 1e-9;
const keyVal = (a) => (a.kind === 'num' ? a.value : a.kind === 'frac' ? a.n / a.d : NaN);
const correctTxt = (a) => strip(a.choices[a.correct]);

function verify(t, q) {
  const text = q.q, T = strip(text), a = q.a, v = keyVal(a); let m;
  const B = bigOf(text);
  switch (t.slice(0, 3) === 'g3_' || t.slice(0, 3) === 'g9_' ? t : t) {
    case 'g3_place':
      if ((m = T.match(/value of the digit (\d) in (\d+)/))) { const s = m[2], i = s.lastIndexOf(m[1]); const p = T.match(/in the (\w+) place/)[1]; const pos = { hundreds: 0, tens: 1, ones: 2 }[p]; return s[pos] === m[1] && v === +m[1] * 10 ** (2 - pos) && i >= 0; }
      if ((m = T.match(/(\d) hundreds, (\d) tens and (\d) ones/))) return v === 100 * m[1] + 10 * m[2] + +m[3];
      if ((m = T.match(/Round (\d+) to the nearest (ten|hundred)/))) { const k = m[2] === 'ten' ? 10 : 100; return v === Math.floor(+m[1] / k + 0.5) * k; }
      return null;
    case 'g3_addsub': case 'g3_mult': case 'g3_div': case 'm_double': case 'm_tricks': case 'm_tens': case 's_power': case 's_integer':
      if (B && /▢/.test(B)) { const [l, r] = B.split('='); return close(ev(js(l.replace('▢', `(${v})`))), ev(js(r))); }
      if (B && /^double /.test(strip(B))) return close(v, 2 * N(strip(B).slice(7)));
      if (B && /^half of /.test(strip(B))) return close(v, N(strip(B).slice(8)) / 2);
      if (B && !/=|\?/.test(B)) { if (a.kind === 'choice') { const [k, mm] = [...strip(B).matchAll(/√(\d+)/g)].map((x) => +x[1]); void mm; const c = correctTxt(a).match(/(\d+)√(\d+)/); return k === (+c[1]) ** 2 * +c[2] && ![4, 9, 16, 25].some((sq) => +c[2] % sq === 0); } return close(ev(js(B)), v); }
      if ((m = T.match(/(\d+) rows of .*? with (\d+) in each/))) return v === m[1] * m[2];
      if ((m = T.match(/(\d+) fairy cakes are shared equally on (\d+) plates/))) return v === m[1] / m[2];
      if ((m = T.match(/(\d+) fairies line up in teams of (\d+)/))) return v === m[1] / m[2];
      if ((m = T.match(/It is (\d+)° .*? drops (\d+)°/))) return v === m[1] - m[2];
      if ((m = T.match(/How far apart are (-?−?\d+) and (\d+) on a number line/))) return v === N(m[2]) - N(m[1]);
      if ((m = T.match(/Start at (\d+)\. Go down (\d+), then up (\d+)/))) return v === m[1] - m[2] + +m[3];
      if ((m = T.match(/What is (\d+) squared/))) return v === m[1] ** 2;
      if ((m = T.match(/What number times itself makes (\d+)/))) return v * v === +m[1];
      if ((m = T.match(/Each toy costs \$([\d.]+)\. What do (\d+) cost/))) return close(v, m[1] * m[2], 0.001);
      return null;
    case 'g3_frac':
      if ((m = T.match(/cut into (\d+) equal slices\. The fairies eat (\d+)/))) return close(v, m[2] / m[1]);
      if (/There are (\d+) flowers/.test(T)) { const n = +T.match(/There are (\d+)/)[1], f = text.match(/<span class="fn">(\d+)<\/span><span class="fd">(\d+)/); return v === (n * f[1]) / f[2]; }
      if (/greater/.test(T)) { const vals = a.choices.map((c) => ev(js(c))); return vals[a.correct] === Math.max(...vals) && vals.filter((x) => x === Math.max(...vals)).length === 1; }
      return null;
    case 'g3_time': case 'r_calendar': {
      const toMin = (s) => { const [h, mm] = s.split(':').map(Number); return h * 60 + mm; };
      if ((m = T.match(/hour hand is just past (\d+) and the minute hand points to the (\d+)/))) return correctTxt(a) === `${m[1]}:${String(m[2] * 5).padStart(2, '0')}`;
      if ((m = T.match(/starts at (\d+:\d+) and art class lasts (\d+) minutes/))) { const e = toMin(m[1]) + +m[2]; return correctTxt(a) === `${Math.floor(e / 60)}:${String(e % 60).padStart(2, '0')}`; }
      if ((m = T.match(/starts at (\d+:\d+) and ends at (\d+:\d+)/))) return v === toMin(m[2]) - toMin(m[1]);
      if ((m = T.match(/leaves at (\d+:\d+) and arrives at (\d+:\d+)/))) { let d = toMin(m[2]) - toMin(m[1]); if (d <= 0) d += 1440; return v === d; }
      if ((m = T.match(/What is (\d+):(\d+) in 12-hour time/))) { const h = +m[1]; return correctTxt(a) === `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`; }
      if ((m = T.match(/lasts (\d+) weeks and (\d+) days/))) return v === 7 * m[1] + +m[2];
      if ((m = T.match(/party is on \w+ (\d+)\. Today is \w+ (\d+)/))) return v === m[1] - m[2];
      if ((m = T.match(/starts on \w+ (\d+) and ends on \w+ (\d+)\. .*?has (\d+) days/))) return v === m[3] - m[1] + +m[2];
      if ((m = T.match(/Today is (\w+)\. What day of the week will it be in (\d+) days/))) { const D = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']; return correctTxt(a) === D[(D.indexOf(m[1]) + +m[2]) % 7]; }
      return null;
    }
    case 'g3_area': {
      const n = nums(T);
      if (/area\b.*square units|What is its area in square units/.test(T) && /squares long/.test(T)) return v === n[0] * n[1];
      if (/fence/.test(T)) return v === 2 * (n[0] + n[1]);
      if (/area of (\d+) square cm\. One side is (\d+)/.test(T)) return v * n[1] === n[0];
      if (/perimeter of (\d+) m\. Its length is (\d+)/.test(T)) return 2 * (v + n[1]) === n[0];
      return null;
    }
    case 'g3_word': {
      const n = nums(T);
      if (/berries/.test(T)) return v === n[0] + n[1] - n[2];
      if (/fireflies/.test(T)) return v === n[0] * n[1] + n[2];
      if (/petals/.test(T)) return v === Math.floor(n[0] / n[1]);
      if (/wands/.test(T)) return v === n[0] * n[1] + n[2];
      return null;
    }
    case 'g3_pattern':
      if (/odd or even/.test(T)) return correctTxt(a) === (nums(T)[0] % 2 ? 'Odd' : 'Even');
      { const s = nums(strip(B)); const d = s[1] - s[0]; return s.every((x, i) => i === 0 || x - s[i - 1] === d) && v === s[s.length - 1] + d; }
    case 'g3_measure': { const n = nums(T); if (/grams/.test(T)) return v === n[0] + n[1]; if (/watering can/.test(T)) return v === n[0] * n[1]; if (/bowl/.test(T)) return v === n[0] / n[1]; return null; }

    // ---- grade 9 ----
    case 'g9_lin': { const [l, r] = js(B).split('='); return close(ev(l, v), ev(r, v)); }
    case 'g9_slope': {
      const pts = [...T.matchAll(/\(([−-]?\d+), ([−-]?\d+)\)/g)].map((x) => [N(x[1]), N(x[2])]);
      if (pts.length === 2) return close(v, (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]));
      const s = js(B).replace(/y/, '*y').replace(/\*\*y/, '*y').replace(/([-+])\s*\*y/, '$1 1*y').replace(/^\*y/, '1*y');
      const [L, R] = s.split('='), F = (x, y) => Function('x', 'y', `return (${L}) - (${R});`)(x, y);
      const A = F(1, 0) - F(0, 0), Bc = F(0, 1) - F(0, 0); return close(v, -A / Bc);
    }
    case 'g9_line': {
      const pts = [...T.matchAll(/\(([−-]?\d+), ([−-]?\d+)\)/g)].map((x) => [N(x[1]), N(x[2])]);
      if ((m = T.match(/slope ([−-]?\d+) and goes through \(0, ([−-]?\d+)\)/))) { const c = correctTxt(a).replace(/−/g, '-').replace(/\s/g, ''); const f = (x) => ev(js(c.split('=')[1]).replace(/(\d)x/g, '$1*x'), x); return close(f(0), N(m[2])) && close(f(1) - f(0), N(m[1])); }
      if ((m = T.match(/slope ([−-]?\d+) and goes through/))) return close(v, pts[0][1] - N(m[1]) * pts[0][0]);
      const mm = (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]); return close(v, pts[0][1] - mm * pts[0][0]);
    }
    case 'g9_sys': {
      const lines = strip(text.replace(/<br>/g, '\n')).replace(/−/g, '-').split('\n').slice(1).map((s) => s.replace(/(\d)\s*([xy])/g, '$1*$2'));
      const co = (s) => { const [L, R] = s.split('='), F = (x, y) => Function('x', 'y', `return (${L}) - (${R});`)(x, y); const f0 = F(0, 0); return [F(1, 0) - f0, F(0, 1) - f0, -f0]; };
      const [[a1, b1, c1], [a2, b2, c2]] = lines.map(co), det = a1 * b2 - a2 * b1, x = (c1 * b2 - c2 * b1) / det, y = (a1 * c2 - a2 * c1) / det;
      if (a.kind === 'choice') return a.choices.every((c, i) => { const [px, py] = nums(c); return (close(px, x) && close(py, y)) === (i === a.correct); });
      return close(v, /What is y/.test(T) ? y : x);
    }
    case 'g9_ineq': {
      const [lhs, op, rhs] = strip(B).replace(/−/g, '-').split(/\s(>|<|≥|≤)\s/);
      const cmp = (u, o, w) => (o === '>' ? u > w + 1e-9 : o === '<' ? u < w - 1e-9 : o === '≥' ? u >= w - 1e-9 : u <= w + 1e-9);
      const f = (x) => ev(lhs.replace(/(\d)\s*x/g, '$1*x'), x), c = +rhs;
      const set = (pred) => { const r = []; for (let x = -40; x <= 40; x += 0.5) r.push(pred(x)); return r.join(); };
      const truth = set((x) => cmp(f(x), op, c));
      return a.choices.every((ch, i) => { const [, o2, v2] = strip(ch).replace(/−/g, '-').match(/x (>|<|≥|≤) (-?[\d.]+)/); return (set((x) => cmp(x, o2, +v2)) === truth) === (i === a.correct); });
    }
    case 'g9_expo': {
      const s = strip(B ? B.replace(/<sup>(.*?)<\/sup>/g, '^$1') : '').replace(/−/g, '-');
      if ((m = s.match(/^x\^(\d+) · x\^(\d+) = x\^\?/))) return v === +m[1] + +m[2];
      if ((m = s.match(/^\(x\^(\d+)\)\^(\d+)/))) return v === m[1] * m[2];
      if ((m = s.match(/^\(x\^(\d+) ÷ x\^(\d+)\)\^(\d+)/))) return v === (m[1] - m[2]) * m[3];
      if ((m = s.match(/^(\d+)\^(-?\d+)$/))) return close(v, (+m[1]) ** +m[2]);
      return null;
    }
    case 'g9_poly': {
      const exprs = strip(B.replace(/<sup>2<\/sup>/g, '^2')).replace(/−/g, '-').replace(/\^2/g, '**2').replace(/(\d)\s*x/g, '$1*x').replace(/\)\s*\(/g, ')*(');
      const f = (x) => ev(exprs, x), c0 = f(0), c1 = (f(1) - f(-1)) / 2;
      return close(v, /constant term/.test(T) ? c0 : c1);
    }
    case 'g9_factor': case 'g9_quad': {
      const poly = (html) => strip(html.replace(/<sup>2<\/sup>/g, '^2')).replace(/−/g, '-').replace(/x\^2/g, '(x**2)').replace(/(\d)\s*\(x/g, '$1*(x').replace(/(\d)\s*x/g, '$1*x').replace(/\)\s*\(/g, ')*(').replace(/y = /, '').replace(/ = 0$/, '');
      if (a.kind === 'choice' && /factored form/.test(T)) { const p = (x) => ev(poly(B), x); return a.choices.every((c, i) => [-3, 0, 2, 5, 7].every((x) => close(ev(poly(c), x), p(x))) === (i === a.correct)); }
      if (/real solutions/.test(T)) { const p = (x) => ev(poly(B), x); const A = (p(1) + p(-1)) / 2 - p(0), Bq = (p(1) - p(-1)) / 2, C = p(0); const D = Bq * Bq - 4 * A * C; return correctTxt(a) === (D > 0 ? '2' : D === 0 ? '1' : '0'); }
      if (/vertex/.test(T)) { const p = (x) => ev(poly(B), x); const A = (p(1) + p(-1)) / 2 - p(0), Bq = (p(1) - p(-1)) / 2; return close(v, -Bq / (2 * A)); }
      if ((m = T.match(/x2 = (\d+)/))) return v > 0 && v * v === +m[1];
      { const p = (x) => ev(poly(B), x), roots = []; for (let x = -30; x <= 30; x++) if (close(p(x), 0)) roots.push(x); return roots.length >= 1 && v === (/larger/.test(T) ? Math.max(...roots) : Math.min(...roots)); }
    }
    case 'g9_func': {
      if ((m = T.match(/f\(x\) = (.*?), what is f\((-?−?\d+)\)/))) { const e = m[1].replace(/−/g, '-').replace(/x2/g, '(x**2)').replace(/(\d)\s*\(x/g, '$1*(x').replace(/(\d)\s*x/g, '$1*x'); return close(v, ev(e, N(m[2]))); }
      if ((m = T.match(/starts (.*?), … What is the (\d+)th term/))) { const s = nums(m[1]); return v === s[0] + (m[2] - 1) * (s[1] - s[0]); }
      if ((m = T.match(/starts with (\d+) and (doubles|triples).*? after (\d+) hours/))) return v === m[1] * (m[2] === 'doubles' ? 2 : 3) ** m[3];
      return null;
    }

    // ---- bonus worlds ----
    case 'r_money': {
      if (/How much for both/.test(T)) { const n = nums(T); return close(v, n[0] + n[1], 0.001); }
      if (/change do you get/.test(T)) { const prices = [...T.matchAll(/\(\$([\d.]+)\)/g)].map((x) => +x[1]), bill = +T.match(/with a \$([\d.]+) bill/)[1]; return close(v, bill - prices.reduce((s, x) => s + x, 0), 0.001); }
      if ((m = T.match(/You have \$([\d.]+)\. Each .*? costs \$([\d.]+)\./))) return v === Math.floor(+m[1] / +m[2] + 1e-9);
      if ((m = T.match(/for \$([\d.]+) each\. What do (\d+) cost/))) return close(v, m[1] * m[2], 0.001);
      if ((m = T.match(/costs \$([\d.]+)\. It is (\d+)% off, and then you use a \$([\d.]+) coupon/))) return close(v, m[1] * (1 - m[2] / 100) - m[3], 0.001);
      if ((m = T.match(/You have \$([\d.]+) to spend\. Each game costs \$([\d.]+) plus (\d+)%/))) { const each = Math.round(+m[2] * (100 + +m[3])) / 100; return v === Math.floor(+m[1] / each + 1e-9); }
      return null;
    }
    case 'r_measure': {
      const F = { 'quarts,cups': 4, 'pints,cups': 2, 'gallons,quarts': 4, 'pounds,ounces': 16, 'yards,feet': 3 };
      if ((m = T.match(/How many (\w+) are in (\d+) (\w+)\?/))) return v === m[2] * F[m[3] + ',' + m[1]];
      if ((m = T.match(/(\d+) ft (\d+) in long\. You cut it into (\d+)/))) return v === (12 * m[1] + +m[2]) / m[3];
      if ((m = T.match(/that's (\d+) fluid ounces\)\. How many (\d+)-ounce/))) return v === m[1] / m[2];
      if ((m = T.match(/([\d.]+) m long and ([\d.]+) m wide/))) return close(v, m[1] * m[2]);
      if ((m = T.match(/(\d+) ft by (\d+) ft\. Carpet/))) return close(v, (m[1] * m[2]) / 9);
      if ((m = T.match(/(\d+) ft tall and (\d+) ft long\. One can of paint covers (\d+)/))) return v === Math.ceil((m[1] * m[2]) / m[3]);
      return null;
    }
    case 'r_graph': {
      if (/bar-chart/.test(text)) { const vals = [...text.matchAll(/<\/span><b>(\d+)<\/b>/g)].map((x) => +x[1]); if (/in all/.test(T)) return v === vals.reduce((s, x) => s + x, 0); const names = [...text.matchAll(/<span class="bar-label">\S+ (\w+)<\/span>/g)].map((x) => x[1]); const [, A, Bn] = T.match(/How many more (\w+) than (\w+)/); return v === vals[names.indexOf(A)] - vals[names.indexOf(Bn)]; }
      if (/picture graph/.test(T)) { const k = +T.match(/= (\d+) votes/)[1], who = T.match(/did (\w+) get/)[1], row = text.match(new RegExp(`${who}: (⭐*)`)); return v === [...row[1]].length * k; }
      if (/What percent/.test(T)) { const total = +T.match(/(\d+) students/)[1], who = T.match(/voted for (\w+)\?/)[1], n = +text.match(new RegExp(`${who}</td><td>(\\d+)`))[1]; return close(v, (100 * n) / total); }
      if (/mean/.test(T)) { const vals = [...text.matchAll(/<td>\w{3}<\/td><td>(\d+)<\/td>/g)].map((x) => +x[1]); return close(v, vals.reduce((s, x) => s + x, 0) / vals.length); }
      if (/biggest increase/.test(T)) { const rows = [...text.matchAll(/<td>\S+ (\w+)<\/td><td>(\d+)<\/td><td>(\d+)<\/td>/g)].map((x) => [x[1], x[3] - x[2]]); const best = Math.max(...rows.map((r) => r[1])); return rows.filter((r) => r[1] === best).length === 1 && correctTxt(a) === rows.find((r) => r[1] === best)[0]; }
      return null;
    }
    case 'p_magic': {
      const cells = [...text.match(/<table class="magic">([\s\S]*?)<\/table>/)[1].matchAll(/<td>(.*?)<\/td>/g)].map((x) => x[1]);
      const g = cells.map((c) => (/\?/.test(c) ? v : c === '' ? null : N(c)));
      const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      const full = lines.filter((L) => L.every((i) => g[i] !== null)).map((L) => L.reduce((s, i) => s + g[i], 0));
      const given = T.match(/here: (-?−?[\d,]+)/);
      return full.length >= 1 && full.every((s) => s === full[0]) && (!given || N(given[1]) === full[0]) && lines.some((L) => L.includes(cells.findIndex((c) => /\?/.test(c))) && L.every((i) => g[i] !== null));
    }
    case 'p_riddle': {
      const [lo, hi] = T.match(/from (\d+) to (\d+)/).slice(1).map(Number), clues = [...text.matchAll(/<li>(.*?)<\/li>/g)].map((x) => x[1]);
      const ds = (x) => String(x).split('').map(Number);
      const isP = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
      const test = (x, c) => { let mm;
        if (c === 'I am odd.') return x % 2 === 1; if (c === 'I am even.') return x % 2 === 0;
        if ((mm = c.match(/multiple of (\d+)/))) return x % +mm[1] === 0;
        if ((mm = c.match(/digits add up to (\d+)/))) return ds(x).reduce((s, d) => s + d, 0) === +mm[1];
        if ((mm = c.match(/between (\d+) and (\d+)/))) return x > +mm[1] && x < +mm[2];
        if (/tens digit is bigger/.test(c)) return ds(x)[0] > ds(x)[1]; if (/tens digit is smaller/.test(c)) return ds(x)[0] < ds(x)[1];
        if (/prime/.test(c)) return isP(x); if (/perfect square/.test(c)) return Number.isInteger(Math.sqrt(x));
        if ((mm = c.match(/I am (more|less) than 50/))) return mm[1] === 'more' ? x > 50 : x < 50;
        throw new Error('unknown clue ' + c); };
      const sols = []; for (let x = lo; x <= hi; x++) if (clues.every((c) => test(x, c))) sols.push(x);
      return sols.length === 1 && sols[0] === v;
    }
    case 'p_balance': {
      const eqs = bigs(text).map(strip), items = [...new Set(eqs.join(' ').match(/\p{Extended_Pictographic}/gu))];
      const ask = T.match(/What is (\S+) worth/)[1];
      // brute force small integer values for every item; the asked item must have exactly one value
      const vals = new Set(), rng = []; for (let x = -12; x <= 25; x++) rng.push(x);
      const toE = (s, assign) => s.replace(/−/g, '-').replace(/(\d)(\p{Extended_Pictographic})/gu, '$1*$2').replace(/\p{Extended_Pictographic}/gu, (e) => `(${assign[e]})`);
      const rec = (i, assign) => { if (i === items.length) { if (eqs.every((e) => { const [l, r] = toE(e, assign).split('='); return close(Function(`return ${l}`)(), Function(`return ${r}`)()); })) vals.add(assign[ask]); return; } for (const x of rng) { assign[items[i]] = x; rec(i + 1, assign); } };
      if (items.length > 3) return null; rec(0, {});
      return vals.size === 1 && vals.has(v);
    }
    case 'p_ops': {
      const e = strip(B).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
      if (/\?/.test(e)) { const ok = ['+', '-', '*', '/'].filter((o) => { const [l, r] = e.replace('?', o).split('='); return close(Function(`return ${l}`)(), +r); }); return ok.length === 1 && ok[0] === { '+': '+', '−': '-', '×': '*', '÷': '/' }[correctTxt(a)]; }
      const target = +e.split('=')[1]; const ok = a.choices.map((c) => close(Function(`return ${strip(c).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')}`)(), target)); return ok.filter(Boolean).length === 1 && ok[a.correct];
    }
    case 'm_pct': {
      if ((m = T.match(/What is (half|a quarter|a third|a fifth|three quarters|two thirds) of (\d+)/))) { const f = { half: 1 / 2, 'a quarter': 1 / 4, 'a third': 1 / 3, 'a fifth': 1 / 5, 'three quarters': 3 / 4, 'two thirds': 2 / 3 }[m[1]]; return close(v, f * +m[2]); }
      if ((m = T.match(/What is (\d+)% of (\d+)/))) return close(v, (m[1] * m[2]) / 100);
      if ((m = T.match(/costs \$(\d+)\.00\. Leave a (\d+)% tip/))) return close(v, (m[1] * m[2]) / 100, 0.001);
      return null;
    }
    case 's_area': {
      const n = nums(T.replace(/3\.14/g, ''));
      if (/L-shaped garden/.test(T)) return v === n[0] * n[1] + n[2] * n[3];
      if (/square hole/.test(T)) return v === n[0] * n[1] - n[2] * n[3];
      if (/corner cut away/.test(T)) return v === 2 * (n[0] + n[1]);
      if (/house shape/.test(T)) return close(v, n[0] * n[1] + (n[2] * n[3]) / 2);
      if (/half circle/.test(T)) return close(v, n[0] * n[1] + (3.14 * (n[2] / 2) ** 2) / 2, 1e-4);
      if (/fits perfectly inside a square/.test(T)) return close(v, n[0] ** 2 - 3.14 * (n[0] / 2) ** 2, 1e-4);
      return null;
    }
    case 's_anglepz': {
      const n = nums(T);
      if (/around a point/.test(T)) return v === 360 - n[0] - n[1];
      if (/right triangle has one angle/.test(T)) return v === 90 - n[0];
      if (/isosceles/.test(T)) return v === (180 - n[0]) / 2;
      if (/exterior/.test(T)) return close(v, 360 / n[0]);
      if (/interior/.test(T)) return close(v, ((n[0] - 2) * 180) / n[0]);
      if (/triangle's angles/.test(T)) { const parts = [...text.matchAll(/<b>\(?(.*?)\)?°<\/b>/g)].map((x) => strip(x[1]).replace(/−/g, '-').replace(/(\d)\s*x/g, '$1*x').replace(/^x/, '1*x')); return close(parts.reduce((s, p) => s + ev(p, v), 0), 180) && parts.every((p) => ev(p, v) > 0); }
      return null;
    }
    case 's_coord': {
      const pts = [...T.matchAll(/\((-?−?\d+(?:\.\d+)?), (-?−?\d+(?:\.\d+)?)\)/g)].map((x) => [N(x[1]), N(x[2])]);
      if (/How far is it from/.test(T)) return v === Math.abs(pts[1][1] - pts[0][1]) + Math.abs(pts[1][0] - pts[0][0]) && (pts[0][0] === pts[1][0]);
      if (/opposite corners/.test(T)) return v === Math.abs((pts[1][0] - pts[0][0]) * (pts[1][1] - pts[0][1]));
      if (/halfway/.test(T)) { const c = nums(correctTxt(a)); return c[0] === (pts[0][0] + pts[1][0]) / 2 && c[1] === (pts[0][1] + pts[1][1]) / 2; }
      if ((m = T.match(/What is the (x|y)-coordinate of the midpoint/))) { const k = m[1] === 'x' ? 0 : 1; return close(v, (pts[0][k] + pts[1][k]) / 2); }
      if (/How far apart/.test(T)) return close(v, Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]));
      if (/triangle has corners/.test(T)) { const [[x1, y1], [x2, y2], [x3, y3]] = pts; return close(v, Math.abs((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)) / 2); }
      return null;
    }
  }
  return null;
}

const topics = Q.topics.filter((t) => /^(g3|g9|r|p|m|s)_/.test(t));
let checked = 0, failures = 0, skipped = 0; const counts = {}, skips = {}, fails = {};
for (const t of topics) for (const g of /^g/.test(t) ? [6] : [3, 4, 6, 9]) for (const l of [1, 2, 3]) for (let i = 0; i < 250; i++) {
  const q = Q.generate(t, l, null, g);
  let ok; try { ok = verify(t, q); } catch (e) { ok = false; q._err = e.message; }
  if (ok === null) { skipped++; skips[t] = (skips[t] || 0) + 1; if (skips[t] === 1) console.log('not parsed', t, '|', strip(q.q).slice(0, 120)); continue; }
  checked++; counts[t] = (counts[t] || 0) + 1;
  if (!ok) { failures++; fails[t] = (fails[t] || 0) + 1; if (fails[t] <= 2) console.error(`FAIL ${t} G${g} L${l}${q._err ? ' (' + q._err + ')' : ''}\n   ${strip(q.q)}\n   key: ${strip(Q.answerHTML(q.a))}`); }
}
console.log('failures by topic', JSON.stringify(fails));
console.log(`Independently verified ${checked} questions across ${Object.keys(counts).length} of ${topics.length} new topics. ${failures} failures. (${skipped} not parsed: ${JSON.stringify(skips)})`);
process.exit(failures ? 1 : 0);

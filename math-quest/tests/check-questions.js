// Run with: node math-quest/tests/check-questions.js
// Generates many questions for every topic and level, and verifies that each
// one is well-formed and that its own correct answer is accepted.
global.window = global;
require('../js/questions.js');
require('../js/questions2.js');
require('../js/questions3.js');
require('../js/tiers.js');
require('../js/worlds.js');
const gradeAware = (t) => /^(b|r|p|m|s)_/.test(t);
const { Q, WORLDS } = window.MQ;

let failures = 0, total = 0;
const fail = (msg, q) => { failures++; if (failures <= 25) console.error('FAIL:', msg, '\n   ', q && q.q); };

for (const topic of Q.topics) {
  for (const grade of gradeAware(topic) ? [3, 4, 5, 6, 7, 8, 9] : [6]) for (const level of [1, 2, 3]) {
    for (let i = 0; i < 400; i++) {
      total++;
      let q;
      try { q = Q.generate(topic, level, null, grade); } catch (e) { fail(`${topic} G${grade} L${level} threw ${e.stack}`); continue; }
      const text = q.q + q.hint + q.explain + Q.answerHTML(q.a);
      if (/undefined|NaN|Infinity|\[object/.test(text)) fail(`${topic} L${level} bad text`, q);
      const a = q.a;
      if (a.kind === 'num' && !Number.isFinite(a.value)) fail(`${topic} L${level} non-finite`, q);
      if (a.kind === 'frac' && (!Number.isInteger(a.n) || !Number.isInteger(a.d) || a.d === 0)) fail(`${topic} L${level} bad fraction ${a.n}/${a.d}`, q);
      if (a.kind === 'choice') {
        if (a.correct < 0 || a.choices.length < 2) fail(`${topic} L${level} bad choices`, q);
        if (new Set(a.choices).size !== a.choices.length) fail(`${topic} L${level} duplicate choices`, q);
      }
      const res = Q.check(a, Q.sampleInput(a));
      if (!res.ok) fail(`${topic} L${level} own answer rejected (${Q.sampleInput(a)}) ${JSON.stringify(res)}`, q);
    }
  }
}

// Master (4) and Legend (5) tiers: well-formed, no hints, and a Legend combo's key is exactly ① + ②
let combos = 0;
for (const topic of Q.topics) for (const grade of gradeAware(topic) ? [3, 6, 9] : [6]) for (const level of [4, 5]) for (let i = 0; i < 60; i++) {
  total++;
  let q; try { q = Q.generate(topic, level, null, grade); } catch (e) { fail(`${topic} L${level} threw ${e.stack}`); continue; }
  if (!q.noHint || q.level !== level || q.topic !== topic) fail(`${topic} L${level} missing tier fields`, q);
  if (/undefined|NaN|Infinity|\[object/.test(q.q + q.hint + q.explain + Q.answerHTML(q.a))) fail(`${topic} L${level} bad text`, q);
  const res = Q.check(q.a, Q.sampleInput(q.a));
  if (!res.ok) fail(`${topic} L${level} own answer rejected (${Q.sampleInput(q.a)})`, q);
  if (q.parts) {
    combos++;
    const v = (a) => (a.kind === 'frac' ? a.n / a.d : a.value), want = v(q.parts[0].a) + v(q.parts[1].a);
    if (Math.abs(v(q.a) - want) > 1e-6 * Math.max(1, Math.abs(want))) fail(`${topic} Legend key ${v(q.a)} is not ① + ② = ${want}`, q);
    if (q.parts[0].q === q.parts[1].q) fail(`${topic} Legend parts are identical`, q);
    // typing only one part's answer must not count
    for (const part of q.parts) if (Math.abs(v(part.a) - want) > 1e-6 && Q.check(q.a, Q.sampleInput(part.a)).ok) fail(`${topic} Legend accepts just one part's answer`, q);
  }
}
if (combos < 5000) fail(`only ${combos} Legend combos were built`);
console.log(`${combos} Legend combos checked`);

require('../js/lessons.js');
require('../js/lessons2.js');
// every mission topic must have a complete introductory lesson, for every grade it can be played at
for (const w of WORLDS) for (const m of w.missions) for (const g of (w.bonus ? [3, 4, 5, 6, 7, 8, 9] : [w.grade])) {
  total++;
  const L = window.MQ.getLesson(m.topic, g);
  if (!L) { fail(`no lesson for ${m.topic} (grade ${g})`); continue; }
  if (!L.big || !Array.isArray(L.steps) || L.steps.length < 2 || !L.tip) fail(`lesson for ${m.topic} is incomplete`);
  const text = L.big + L.steps.join('') + L.tip + (L.words || []).flat().join('');
  if (/undefined|\$\{/.test(text)) fail(`lesson for ${m.topic} has bad text`);
}
const extra = Object.keys(window.MQ.LESSONS).filter((t) => !WORLDS.some((w) => w.missions.some((m) => m.topic === t)));
if (extra.length) fail('lessons with no mission: ' + extra.join(', '));

// timed missions must give a real number of seconds (not true/false)
for (const w of WORLDS) for (const m of w.missions) if ('timed' in m) { total++; if (typeof m.timed !== 'number' || m.timed < 10) fail(`world ${w.id} mission ${m.topic} has timed: ${m.timed} (needs seconds, at least 10)`); }
// every world needs the fields the game and the Adventure Run use
for (const w of WORLDS) { total++; for (const k of ['id', 'name', 'emoji', 'theme', 'deco', 'guide', 'intro', 'colors', 'baseTime', 'cheers', 'boss', 'missions']) if (w[k] == null) fail(`world ${w.id} is missing ${k}`); if (!w.bonus && typeof w.grade !== 'number') fail(`world ${w.id} has no grade`); }
// every mission topic in the worlds must exist
for (const w of WORLDS) for (const m of w.missions) if (!Q.topics.includes(m.topic)) fail(`world ${w.id} uses missing topic ${m.topic}`);

// answer checker spot checks
const spot = [
  [{ kind: 'frac', n: 6, d: 8, simplest: false }, '3/4', true],
  [{ kind: 'frac', n: 6, d: 8, simplest: false }, '0.75', true],
  [{ kind: 'frac', n: 6, d: 8, simplest: true }, '6/8', 'retry'],
  [{ kind: 'frac', n: 7, d: 3, simplest: true }, '2 1/3', true],
  [{ kind: 'frac', n: 7, d: 3, simplest: true }, '7/3', true],
  [{ kind: 'frac', n: -3, d: 2, simplest: false }, '-1 1/2', true],
  [{ kind: 'num', value: 1200, tol: 1e-6 }, '1,200', true],
  [{ kind: 'num', value: 4000, tol: 1e-6 }, '4,000', true],
  [{ kind: 'num', value: 4000, tol: 1e-6 }, '4000', true],
  [{ kind: 'num', value: 1234567, tol: 1e-6 }, '1,234,567', true],
  [{ kind: 'num', value: -40000, tol: 1e-6 }, '-40,000', true],
  [{ kind: 'num', value: 12345.67, tol: 1e-6 }, '12,345.67', true],
  [{ kind: 'num', value: 2500.5, tol: 0.005, money: true }, '$2,500.50', true],
  [{ kind: 'frac', n: 2401, d: 2, simplest: false }, '1,200 1/2', true],
  [{ kind: 'num', value: 0.125, tol: 1e-6 }, '1/8', true],
  [{ kind: 'num', value: -4, tol: 1e-6 }, '−4', true],
  [{ kind: 'num', value: 5, tol: 1e-6 }, 'abc', 'retry'],
];
for (const [a, input, want] of spot) {
  const r = Q.check(a, input);
  const got = r.retry ? 'retry' : r.ok;
  total++;
  if (got !== want) fail(`check(${JSON.stringify(a)}, "${input}") = ${got}, want ${want}`);
}

console.log(`${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);

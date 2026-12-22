// Run with: node math-quest/tests/check-run.js
// Checks the Adventure Run: answer blocks for every topic, and that every level can be finished.
global.window = global;
require('../js/questions.js');
require('../js/questions2.js');
require('../js/questions3.js');
require('../js/worlds.js');
require('../js/run.js');
const { Q, WORLDS, Run } = window.MQ;

let checks = 0, failures = 0, nulls = 0, made = 0;
const fail = (m) => { failures++; if (failures <= 20) console.error('FAIL:', m); };
const ok = (c, m) => { checks++; if (!c) fail(m); };

// value of a block label, as a number (fractions, mixed numbers, money, minus signs)
function labelValue(t) {
  const s = t.replace(/[$,]/g, '').replace(/−/g, '-').trim();
  let m;
  if ((m = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
  if ((m = s.match(/^(-?\d+)\/(\d+)$/))) return +m[1] / +m[2];
  if (/^-?\d*\.?\d+$/.test(s)) return +s;
  return null;
}

for (const w of WORLDS) for (const m of w.missions) for (const g of w.bonus ? [3, 4, 6, 8, 9] : [w.grade]) for (const l of [1, 2, 3]) for (let i = 0; i < 60; i++) {
  const q = Q.generate(m.topic, l, null, g), c = Run.makeChoices(q);
  if (!c) { nulls++; continue; }
  made++;
  ok(c.labels.length >= 2 && c.labels.length <= 4, `${m.topic}: 2-4 blocks`);
  ok(new Set(c.labels).size === c.labels.length, `${m.topic}: no duplicate labels ${c.labels}`);
  ok(c.correct >= 0 && c.correct < c.labels.length, `${m.topic}: correct index`);
  ok(c.labels.every((x) => x && x.length <= 18 && !/undefined|NaN|<|>/.test(x.replace(/[<>]/g, (ch) => (q.a.kind === 'choice' ? '' : ch)))), `${m.topic}: clean labels ${c.labels}`);
  if (q.a.kind !== 'choice') {
    const want = q.a.kind === 'num' ? q.a.value : q.a.n / q.a.d;
    const vals = c.labels.map(labelValue);
    ok(vals.every((v) => v !== null), `${m.topic}: numeric labels ${c.labels}`);
    ok(Math.abs(vals[c.correct] - want) < 1e-9, `${m.topic}: correct block value ${c.labels[c.correct]} vs ${want}`);
    ok(vals.filter((v, k) => k !== c.correct && Math.abs(v - want) < 1e-9).length === 0, `${m.topic}: a wrong block is also right ${c.labels}`);
  } else {
    ok(c.labels[c.correct] === Run.plainText(q.a.choices[q.a.correct]), `${m.topic}: choice label matches`);
  }
}
ok(nulls / (nulls + made) < 0.12, `too many questions unusable as blocks (${nulls} of ${nulls + made})`);

// levels: every gap is jumpable, gates and barriers are well formed
const { H, GROUND, GRAV, JUMP, SPEED } = Run.consts;
const maxRise = (JUMP * JUMP) / (2 * GRAV), airTime = (2 * JUMP) / GRAV, maxGap = SPEED * airTime;
for (let t = 0; t < 300; t++) {
  const L = Run.buildLevel(6);
  ok(L.gates.length === 7 && L.gates[6].kind === 'boss', 'six gates plus a boss');
  // walk the ground surface: find the top solid tile of each column
  let gap = 0, prevTop = GROUND;
  for (let x = 0; x < L.width; x++) {
    let top = null;
    for (let y = 0; y < H; y++) { const tile = L.solid.get(x + ',' + y); if (tile && (tile === 'g' || tile === 'p')) { top = y; break; } }
    if (top === null) { gap++; continue; }
    if (gap) ok(gap + 0.9 < maxGap, `gap of ${gap} tiles is too wide`);
    ok(prevTop - top <= Math.floor(maxRise - 0.3) || gap, `step up of ${prevTop - top} tiles at x=${x}`);
    gap = 0; prevTop = top;
  }
  for (const g of L.gates) {
    ok(g.blocks.length === 4 && g.blocks.every((b) => GROUND - (b.y + 1) < maxRise - 0.9 + 1), 'answer blocks reachable by jumping');
    ok(L.solid.get(g.barrierX + ',' + (GROUND - 1)) && L.solid.get(g.barrierX + ',0'), 'barrier blocks the whole height');
    ok(L.solid.get(g.barrierX - 2 + ',' + GROUND) === 'g', 'checkpoint inside the gate is on solid ground');
  }
  ok(L.flagX > L.gates[6].barrierX, 'flag is after the boss');
}

console.log(`${checks} checks, ${failures} failures (${nulls} of ${nulls + made} questions skipped as too long for blocks)`);
process.exit(failures ? 1 : 0);

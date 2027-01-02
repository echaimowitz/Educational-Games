// Checks Dragon Cruise: every puzzle is solved a second way, and every place in every chapter can be reached.
// Run: node dragon-cruise/tests/check.js
const assert = require('assert'), fs = require('fs'), path = require('path'), W = require('../js/world.js'), P = require('../js/puzzles.js');
let n = 0;
assert.strictEqual(P.LADDER.length, W.CHAPTERS.length);
W.CHAPTERS.forEach((c, ci) => {
  const rooms = W.rooms(ci), all = Object.values(rooms), count = t => all.filter(r => r.type === t).length;
  for (const [t, k] of [['S', 1], ['P', 3], ['N', 1], ['C', 1], ['G', 1], ['B', 1]]) assert.strictEqual(count(t), k, `${c.name}: ${t}`);
  assert.strictEqual(all.filter(r => r.item !== undefined).length, 3);
  const gates = new Set();
  for (const r of all) for (const d in r.exits) { const e = r.exits[d]; assert(rooms[e.to], `${c.name} ${r.id} ${d}`); assert.strictEqual(rooms[e.to].exits[W.BACK[d]].to, r.id); if (e.gate === 'statue') gates.add([r.id, e.to].sort().join()); assert.strictEqual(e.gate === 'boss', r.type === 'B' || rooms[e.to].type === 'B'); }
  assert.strictEqual(gates.size, 2, c.name + ' has two statues');
  // three crystals, two statues and a chest use the six puzzles along the way; the boss uses the rest
  assert.strictEqual(P.LADDER[ci].way.length, 6); assert.strictEqual(P.LADDER[ci].boss.length, c.boss.hp, c.name + ' boss');
  // everything except the boss can be reached without the boss door, and the three crystals never wait behind it
  const seen = new Set(), go = id => { if (seen.has(id)) return; seen.add(id); Object.values(rooms[id].exits).forEach(e => e.gate !== 'boss' && go(e.to)); }; go(all.find(r => r.type === 'S').id); assert.strictEqual(seen.size, all.length - 1, c.name);
  for (const r of all) {
    const b = W.build(ci, r), hit = new Set(['9,6']), q = [[9, 6]], block = (x, y) => b.things.some(t => t.t !== 'item' && t.t !== 'statue' && t.t !== 'bossdoor' && x * 16 < t.x + t.w && x * 16 + 16 > t.x && y * 16 < t.y + t.h && y * 16 + 16 > t.y);
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of Object.values(W.DIRS)) { const a = x + dx, d = y + dy, k = a + ',' + d; if (a < 0 || d < 0 || a >= W.W || d >= W.H || hit.has(k) || W.solid(b.g[d][a]) || block(a, d)) continue; hit.add(k); q.push([a, d]); } }
    for (const d in r.exits) assert(hit.has({up:'9,0', down:'9,11', left:'0,5', right:'19,5'}[d]), `${c.name} ${r.id} exit ${d}`);
    for (const t of b.things) if (t.t === 'item') assert(hit.has(t.x / 16 + ',' + t.y / 16), 'item can be reached');
    for (const f of b.foes) assert(hit.has((f.x - 8) / 16 + ',' + (f.y - 8) / 16)); n++;
  }
  for (const k of ['intro', 'mid', 'taunt', 'win']) for (const [who, t] of c[k]) { assert(['', 'boss', 'unicorn', ...Object.keys(W.SPEAKER)].includes(who), who); assert(t.length < 200, t); }
  assert(W.HATS[c.prize]);
});
// The offline list names every file the page uses
const dir = path.join(__dirname, '..'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="((?:js\/)?[a-z]+\.(?:js|css))"/g)) { assert(fs.existsSync(path.join(dir, m[1]))); assert(sw.includes(`'./${m[1]}'`), m[1] + ' works offline'); }
console.log(`All checks passed: ${require('./puzzle-check.js')()} puzzles solved a second way, ${n} rooms walked.`);

// Checks the shared player list: that every game has the same copy, and that no save is ever lost or mixed up.
// Run: node tests/players.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const games = {'garden-builder':'gardenbuilder.v1', 'potion-ratios':'potionratios.v1', 'pet-shop-change':'petshopchange.v1', 'balance-lab':'balancelab.v1', 'treasure-map':'treasuremap.v1', 'order-of-the-rainbow':'orderrainbow.v1', 'unicorn-letters':'unicornLetterLand.v1'};
const blocks = Object.entries(games).map(([g, key]) => {
  const html = fs.readFileSync(path.join(__dirname, '..', g, 'index.html'), 'utf8');
  assert(html.includes(`Players.open('${key}')`), `${g} keeps its original save key`);
  assert(!/localStorage\.setItem\(KEY,/.test(html), `${g} saves only through the player list`);
  return html.split('/* PLAYERS-START')[1].split('/* PLAYERS-END */')[0];
});
blocks.forEach((b, i) => assert.strictEqual(b, blocks[0], `${Object.keys(games)[i]} has the same player code as the others`));
const code = blocks[0].replace(/^[\s\S]*?\*\//, '');
const storage = (o = {}) => ({o, getItem:k => k in o ? o[k] : null, setItem(k, v) { o[k] = String(v); }, removeItem(k) { delete o[k]; }});
const page = (disk, tab) => new Function('localStorage', 'sessionStorage', code + ';return Players')(disk, tab);   // like opening the page
const G = 'gardenbuilder.v1', P = 'potionratios.v1';

// A save from before players: kept byte for byte, and nothing is written until its owner is chosen
let disk = storage({[G]:'OLD'}), tab = storage(), p = page(disk, tab);
assert.strictEqual(p.open(G), G); assert(!p.ready); assert.strictEqual(p.save(G, 'x'), false); assert.strictEqual(disk.o[G], 'OLD');
const a = p.edit(undefined, 'Ann', 'x').id, b = p.edit(undefined, 'Bo', 'y').id;
assert(p.edit(undefined, ' ann ', 'x').error, 'no two players with one name'); assert(p.edit(undefined, '  ', 'x').error);
assert(p.choose(b)); p = page(disk, tab); assert.strictEqual(p.open(G), G, 'the owner keeps the original save'); assert(p.ready && p.first && p.me.name === 'Bo');
assert(p.choose(a)); p = page(disk, tab); const ka = p.open(G); assert.strictEqual(ka, `${G}.p.${a}`); assert(p.save(ka, 'ANN')); assert.strictEqual(disk.o[G], 'OLD'); assert(!p.first);

// The same player carries over to another game in the same tab. A new tab asks again.
p = page(disk, tab); const pa = p.open(P); assert(p.ready); assert.strictEqual(pa, P); p.save(pa, 'ANN-P');
p = page(disk, storage()); p.open(P); assert(!p.ready, 'a new visit asks who is playing');
tab = storage({'edugames.playing':b}); p = page(disk, tab); const pb = p.open(P); assert.notStrictEqual(pb, pa); assert.strictEqual(disk.getItem(pb), null);

// An old save is never handed over without asking, even when there is only one player
disk.o['balancelab.v1'] = 'OLD-B'; p = page(disk, tab); p.open('balancelab.v1'); assert(!p.ready);
const d1 = storage(), t1 = storage(); p = page(d1, t1); p.open(G); p.edit(undefined, 'Cy', 'x'); d1.o[P] = 'OLD';
p = page(d1, storage()); p.open(P); assert(!p.ready); p = page(d1, storage()); p.open(G); assert(p.ready, 'one player is not asked each time');

// The choice survives a browser that forgets sessionStorage on reload, but only once
p = page(disk, storage()); p.open(G); p.choose(a); p = page(disk, storage()); assert.strictEqual(p.open(G), ka); p = page(disk, storage()); p.open(G); assert(!p.ready);

// Removing hides, and bringing back restores the same save
const before = JSON.stringify([disk.o[G], disk.o[ka], disk.o[P]]);
p = page(disk, tab); p.open(G); assert.strictEqual(p.hide(a, true), ''); assert(!p.choose(a)); assert.strictEqual(p.hide(a, false), ''); assert(p.choose(a));
p = page(disk, tab); assert.strictEqual(p.open(G), ka); assert.strictEqual(JSON.stringify([disk.o[G], disk.o[ka], disk.o[P]]), before);
p.edit(a, 'Annie', 'x'); p = page(disk, tab); assert.strictEqual(p.open(G), ka, 'a new name keeps the save');

// At most 8, a damaged list is kept as a copy, and a browser that cannot save still plays
for (let i = 0; i < 6; i++) assert(p.edit(undefined, 'N' + i, 'x').id); assert(p.edit(undefined, 'Extra', 'x').error);
disk.o['edugames.players'] = '{bad'; p = page(disk, storage()); p.open(G); assert(!p.ready); assert.strictEqual(disk.o['edugames.players.unreadable'], '{bad'); assert.strictEqual(disk.o[G], 'OLD');
const bad = {getItem() { return null; }, setItem() { throw Error('full'); }, removeItem() {}}; p = page(bad, storage()); assert.strictEqual(p.open(G), G); assert(p.ready); assert.strictEqual(p.save(G, 'x'), false);
console.log('All checks passed (7 games share one player list, and no save is lost or mixed).');

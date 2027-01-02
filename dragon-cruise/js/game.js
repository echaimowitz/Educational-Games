// Dragon Cruise: walking around, puzzles on the screen, dragon fights, saving.
(() => {
  'use strict';
  const $ = s => document.querySelector(s), C = World.CHAPTERS, KEY = 'dragoncruise.v1';
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; kids.flat().forEach(k => e.append(k)); return e; };
  const btn = (label, cls, f) => { const b = el('button', cls === undefined ? 'btn' : cls, label); b.type = 'button'; b.onclick = e => { e.stopPropagation(); Sound.fx('tap'); f(e); }; return b; };
  const pic = (c, cls) => { const i = el('img', cls); i.src = Art.url(c); i.alt = ''; i.draggable = false; return i; };
  const pick = a => a[Math.random() * a.length | 0], R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  Art.setEmperor(C[7].boss);

  // ---------------------------------------------------------------- saving
  let all, S, slot = -1;
  function load() {
    let t = null; try { t = localStorage.getItem(KEY); } catch (e) { /* private browsing */ }
    all = {v:1, slots:[null, null, null], music:true, sound:true, voice:false};
    if (t) { try { const d = JSON.parse(t); if (!d || d.v !== 1 || !Array.isArray(d.slots)) throw 0; all = {...all, ...d}; } catch (e) { try { localStorage.setItem(KEY + '.unreadable', t); } catch (x) { /* full */ } } }
    Sound.on.music = all.music; Sound.on.sound = all.sound;
  }
  let warned;
  function save() { if (S && slot >= 0) all.slots[slot] = S; try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch (e) { if (!warned) { warned = true; toast('This browser is not saving. Your game lasts until you close it.'); } return false; } }
  const fresh = () => ({v:1, roster:[], active:[], duo:false, turn:0, ch:0, done:0, stars:0, hats:[], solved:0, prog:{}});
  const prog = ci => S.prog[ci] || (S.prog[ci] = {way:0, crystals:[], open:[], items:[], quest:0, room:'', seen:[]});
  const party = () => S.active.map(i => S.roster[i]).filter(Boolean);
  const order = () => { const p = party(); return p.map((_, i) => p[(S.turn + i) % p.length]); };   // whoever leads comes first

  // ---------------------------------------------------------------- small helpers on top of the page
  let toastT; function toast(t, ms = 2200) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
  const over = $('#over'), talkBox = $('#talk');
  let windowKeys = null;
  function open(node, clear) { over.replaceChildren(node); over.className = clear ? 'clear' : ''; over.hidden = false; over.scrollTop = 0; $('#toast').classList.remove('on'); windowKeys = null; hands(); }
  function close() { over.hidden = true; over.replaceChildren(); windowKeys = null; hands(); if (document.activeElement) document.activeElement.blur(); }
  const busy = () => !over.hidden || !talkBox.hidden;
  const heroPic = (h, d = 'down', f = 0) => pic(Art.hero(h, d, f));

  // Somebody talks. lines: [[who, words], ...]
  let talkNext = null;
  function talk(lines, then, scene) {
    let i = -1, typing = null, full = '';
    const box = el('div', 'say'), face = el('div', 'pic'), name = el('b'), words = el('p'), go = el('button', 'small go', 'Next ▸'), skip = btn('Skip', 'small', () => end()), read = btn('🔊', 'small', () => Sound.say(full)); read.setAttribute('aria-label', 'Read aloud');
    go.type = 'button'; const foot = el('footer', '', read, skip, go);
    const end = () => { clearInterval(typing); Sound.hush(); talkBox.hidden = true; talkNext = null; hands(); if (then) then(); };
    const next = () => {
      if (typing) { clearInterval(typing); typing = null; words.textContent = full; return; }
      if (++i >= lines.length) { Sound.fx('tap'); return end(); }
      const [who, text] = lines[i], ch = C[S ? S.ch : 0]; full = text; if (scene) scene(i);
      const npc = who === 'npc', boss = who === 'boss' || who === 'emperor';
      name.textContent = npc ? ch.npc.name : who === 'boss' ? ch.boss.name : who === 'unicorn' ? ch.unicorn : World.SPEAKER[who] || '';
      box.className = 'say' + (boss ? ' boss' : '') + (who ? '' : ' plain'); face.replaceChildren();
      if (who) { let c = who === 'unicorn' ? Art.unicorn(S.ch > 6 ? 'rainbow' : ch.color) : who === 'boss' ? headOf(ch.boss) : Art.friend(npc ? ch.npc.look : who); face.append(pic(c)); }
      box.replaceChildren(...(who ? [face, name] : []), words, foot);
      let n = 0; words.textContent = ''; typing = setInterval(() => { n += 2; words.textContent = full.slice(0, n); if (n % 6 === 0) Sound.fx('blip'); if (n >= full.length) { clearInterval(typing); typing = null; } }, 28);
      if (all.voice) Sound.say(full);
    };
    box.onclick = next; talkNext = next; talkBox.replaceChildren(box); talkBox.hidden = false; hands(); next();
  }
  const headOf = b => Art.pix('head' + b.name, 44, 46, p => { p.raw = true; p.put(Art.dragon(b, 1, true), -52, b.heads ? -6 : -2); }, null);

  // ---------------------------------------------------------------- the screen: 320 x 192 tiny pixels, blown up
  const view = $('#view'), vg = view.getContext('2d'), lo = Art.canvas(320, 192), g = lo.getContext('2d'), shade = Art.canvas(320, 192), sg = shade.getContext('2d');
  function fit() {
    const st = $('#stage'), w = st.clientWidth, h = st.clientHeight, k = Math.min(w / 320, h / 192), d = Math.min(6, Math.max(2, Math.ceil(k * (devicePixelRatio || 1))));
    $('#screen').style.width = k * 320 + 'px'; $('#screen').style.height = k * 192 + 'px'; if (view.width !== 320 * d) { view.width = 320 * d; view.height = 192 * d; }
  }
  addEventListener('resize', fit);
  const put = (c, x, y, flip) => { x = Math.round(x); y = Math.round(y); if (!flip) return g.drawImage(c, x, y); g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); };
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let T = 0, shake = 0, flash = 0, scene = null, bits = [];
  const spark = (x, y, n, cols = World.COLORS, v = 70, life = .7) => { for (let i = 0; i < n; i++) { const a = R(0, 6.3), s = R(.2, 1) * v; bits.push({x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s - 20, c:pick(cols), t:R(.4, 1) * life, s:Math.random() < .3 ? 3 : 2}); } };

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.034, (now - (frame.t || now)) / 1000); frame.t = now; T += dt;
    shake = Math.max(0, shake - dt * 12); flash = Math.max(0, flash - dt * 2.5);
    if (scene) { scene.update(dt); scene.draw(); }
    bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 90 * dt; box(b.c, b.x, b.y, b.s, b.s); }
    if (flash > 0) { g.globalAlpha = Math.min(1, flash); box('#ffffff', 0, 0, 320, 192); g.globalAlpha = 1; }
    vg.imageSmoothingEnabled = false; const k = view.width / 320, dx = shake ? Math.round(R(-shake, shake)) : 0, dy = shake ? Math.round(R(-shake, shake)) : 0; vg.fillStyle = '#0d0620'; vg.fillRect(0, 0, view.width, view.height); vg.drawImage(lo, dx * k, dy * k, view.width, view.height);
    const b = $('#bubble'); if (say.t > 0 && scene === play) { say.t -= dt; const h = say.who; b.hidden = busy(); b.textContent = say.text; b.style.left = clamp(h.x / 3.2, 14, 86) + '%'; b.style.top = Math.max(15, (h.y - 30) / 1.92) + '%'; } else b.hidden = true;
  }
  const say = {t:0, who:null, text:''};

  // ---------------------------------------------------------------- keys, thumbs and mouse
  const held = {}, stick = [null, null], moveKeys = {ArrowUp:[1, 0, -1], ArrowDown:[1, 0, 1], ArrowLeft:[1, -1, 0], ArrowRight:[1, 1, 0], KeyW:[0, 0, -1], KeyS:[0, 0, 1], KeyA:[0, -1, 0], KeyD:[0, 1, 0]};
  const duo = () => S && S.duo && party().length > 1;
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return;
    if (!talkBox.hidden) { if (['Enter', 'Space', 'ArrowRight'].includes(e.code)) { e.preventDefault(); if (!e.repeat) talkNext(); } return; }
    if (!over.hidden) { if (windowKeys && windowKeys(e)) e.preventDefault(); return; }
    if (moveKeys[e.code]) { held[e.code] = true; e.preventDefault(); return; }
    if (e.repeat || !scene) return;
    if (e.code === 'Space' || e.code === 'KeyE') { e.preventDefault(); act(0); } else if (e.code === 'Enter' || e.code === 'ShiftRight') { e.preventDefault(); act(duo() ? 1 : 0); } else if (e.code === 'Escape' && scene === play) menu();
  });
  addEventListener('keyup', e => { delete held[e.code]; });
  addEventListener('blur', () => { for (const k in held) delete held[k]; });
  function want(p) { let x = 0, y = 0; for (const k in held) { const m = moveKeys[k]; if (!duo() || m[0] === p) { x += m[1]; y += m[2]; } } const s = stick[p]; if (s && s.on) { x = s.x; y = s.y; } const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; }
  const area = $('#stage');
  area.addEventListener('pointerdown', e => { if (busy() || !scene) return; e.preventDefault(); if (e.pointerType !== 'mouse' && !touch) { touch = true; hands(); } const p = duo() && e.clientX > innerWidth / 2 ? 1 : 0; if (stick[p]) return; stick[p] = {id:e.pointerId, x0:e.clientX, y0:e.clientY, x:0, y:0, t:performance.now(), on:false}; try { area.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
  area.addEventListener('pointermove', e => stick.forEach((s, p) => { if (!s || s.id !== e.pointerId) return; const dx = e.clientX - s.x0, dy = e.clientY - s.y0, l = Math.hypot(dx, dy); if (l > 12) s.on = true; const k = Math.max(l, 44); s.x = dx / k; s.y = dy / k; if (l > 60) { s.x0 = e.clientX - dx / l * 60; s.y0 = e.clientY - dy / l * 60; } knob(p); }));
  for (const t of ['pointerup', 'pointercancel']) area.addEventListener(t, e => stick.forEach((s, p) => { if (!s || s.id !== e.pointerId) return; stick[p] = null; knob(p); if (t === 'pointerup' && !s.on && performance.now() - s.t < 350) act(p); }));
  const knob = p => { const s = stick[p]; $(`.pad.p${p + 1} i`).style.transform = s && s.on ? `translate(${s.x * 40}px,${s.y * 40}px)` : ''; };
  [0, 1].forEach(p => $(`.a${p + 1}`).addEventListener('pointerdown', e => { e.preventDefault(); act(p); }));
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
  let touch = matchMedia('(pointer:coarse)').matches;
  function hands() { const p = $('#pads'); p.hidden = !touch || scene !== play || busy(); p.classList.toggle('duo', !!duo()); if (busy()) { stick[0] = stick[1] = null; knob(0); knob(1); for (const k in held) delete held[k]; } }
  function act(p) { if (scene && scene.act && !busy()) scene.act(p); }

  // ---------------------------------------------------------------- the top bar
  function hud() {
    if (!play.boss) $('#banner').hidden = true;
    const h = $('#hud'); h.hidden = scene !== play; if (h.hidden) { fit(); return; }
    const o = order(), P = prog(S.ch), c = C[S.ch];
    h.replaceChildren(...o.map((x, i) => { const b = btn(heroPic(x), 'face' + (i === 0 ? ' lead' : i === 1 && duo() ? ' two' : ''), () => { if (i) { S.turn = (S.turn + i) % o.length; newLeader(); } }); b.setAttribute('aria-label', x.name + (i ? ': make leader' : ' is leading')); return b; }),
      el('div', 'gap', play.deck ? 'S.S. Soggy Waffle' : `${o[0].name} leads!`),
      ...(play.deck || play.boss ? [] : [el('div', 'n', [0, 1, 2].map(i => pic(Art.crystal(c.color), i < P.crystals.length ? '' : 'off')))]),
      el('div', 'n', pic(Art.icon('star')), String(S.stars)), btn('Menu', 'menu', menu)); fit();
  }
  function newLeader() { play.seat(); play.leads.forEach(l => spark(l.x, l.y - 10, 14)); Sound.fx('star'); const o = order(); toast(duo() ? `${o[0].name} and ${o[1].name} lead now!` : `${o[0].name} leads now!`); hud(); save(); }
  function gain(n) { S.stars += n; hud(); }

  // ---------------------------------------------------------------- walking around
  const play = {
    leads:[], tail:[], foes:[], shots:[], drops:[], trail:[],
    enter(ci, id, from, quiet) {       // walk into a room
      const P = prog(ci), rooms = World.rooms(ci); this.old = scene === play && from ? this.snap() : null; this.slide = this.old ? 1 : 0; this.from = from;
      S.ch = ci; this.deck = false; this.boss = null; this.ci = ci; this.room = rooms[id]; this.rooms = rooms; const b = World.build(ci, this.room); this.g = b.g; this.theme = C[ci].theme;
      this.things = b.things.filter(t => !(P.open.includes(t.id) && t.t !== 'chest' && t.t !== 'shrine') && !(t.t === 'item' && P.items.includes(t.id)));
      this.ground = Art.floor(this.theme, b.g, ci * 100 + this.room.x * 10 + this.room.y + 1); this.setup();
      this.foes = b.foes.map(f => ({...f, hx:f.x, hy:f.y, a:R(0, 6), hp:ci > 4 ? 2 : 1, hit:0, t:R(0, 3)}));
      const at = from ? {up:[160, 182], down:[160, 24], left:[306, 100], right:[14, 100]}[from] : [160, 128]; this.place(at, from);
      if (!quiet) P.room = id; scene = play; save(); hud(); hands(); Sound.music(this.theme);
    },
    setup() { this.shots = []; this.drops = []; this.cool = [0, 0]; this.bump = 0; this.wait = .5; this.floaters = Array.from({length:18}, () => ({x:R(0, 320), y:R(0, 192), a:R(0, 6), s:R(.5, 1)})); this.trees = []; this.g.forEach((r, y) => r.forEach((c, x) => { if (c === '#') this.trees.push([x * 16 - 2, y * 16 - 8, y * 16 + 15]); })); },
    place([x, y], from) { const n = duo() ? 2 : 1, side = from === 'left' || from === 'right'; this.leads = Array.from({length:n}, (_, i) => ({x:x + (n > 1 && !side ? i * 16 - 8 : 0), y:y + (n > 1 && side ? i * 14 - 7 : 0), vx:0, vy:0, dir:from === 'up' ? 'up' : from === 'left' || from === 'right' ? 'side' : 'down', flip:from === 'left', walk:0, still:0, safe:0})); this.trail = this.leads.map(l => Array.from({length:90}, (_, i) => ({x:l.x - (from ? 0 : i), y:l.y}))); this.seat(); },
    seat() { const o = order(); if (this.leads.length !== (duo() ? 2 : 1) && this.leads[0]) { const a = this.leads[0]; this.leads = duo() ? [a, {...a, x:a.x + (a.x > 290 ? -14 : 14)}] : [a]; if (this.leads[1] && this.blocked(this.leads[1].x, a.y)) this.leads[1].x = a.x; this.trail = this.leads.map(l => Array.from({length:80}, () => ({x:l.x, y:l.y}))); } this.leads.forEach((l, i) => { l.h = o[i]; }); this.tail = o.slice(this.leads.length).map((h, i) => ({h, lead:i % this.leads.length, back:(Math.floor(i / this.leads.length) + 1) * 13 + 2, x:0, y:0, dir:'down', walk:0})); hands(); },
    snap() { const c = Art.canvas(320, 192); c.getContext('2d').drawImage(lo, 0, 0); return c; },
    blocked(x, y, foe) {
      for (const [a, b] of [[-5, -7], [5, -7], [-5, 0], [5, 0]]) { const X = Math.floor((x + a) / 16), Y = Math.floor((y + b) / 16); if (X < 0 || Y < 0 || X > 19 || Y > 11) { if (foe) return true; continue; } if (World.solid(this.g[Y][X])) return true; }
      return this.things.some(t => t.t !== 'item' && x + 5 > t.x && x - 5 < t.x + t.w && y > t.y && y - 7 < t.y + t.h);
    },
    near(l) { const fx = l.dir === 'side' ? (l.flip ? -1 : 1) : 0, fy = l.dir === 'up' ? -1 : l.dir === 'down' ? 1 : 0; return this.things.find(t => t.t !== 'item' && l.x + fx * 9 + 7 > t.x && l.x + fx * 9 - 7 < t.x + t.w && l.y + fy * 9 + 2 > t.y && l.y + fy * 9 - 9 < t.y + t.h); },
    act(p) {
      const l = this.leads[p] || this.leads[0]; if (!l || this.slide || this.stop) return; const t = this.near(l); if (t) { this.wait = 1; return this.use(t); }
      if (this.cool[p] > 0) return; this.cool[p] = .26; const fx = l.dir === 'side' ? (l.flip ? -1 : 1) : 0, fy = l.dir === 'up' ? -1 : l.dir === 'down' ? 1 : 0; this.shots.push({x:l.x + fx * 8, y:l.y - 8 + fy * 8, vx:fx * 190, vy:fy * 190, t:.75, c:World.COLORS[(T * 9 | 0) % 7]}); Sound.fx('shoot');
    },
    update(dt) {
      if (this.slide) { this.slide = Math.max(0, this.slide - dt * 2.8); return; }
      this.cool = this.cool.map(c => c - dt); this.wait -= dt; if (busy()) return;
      if (this.boss) bossStep(dt); if (this.stop || scene !== play) return;
      const ride = S.done > 0 && !this.boss && !this.deck, sp = ride ? 112 : 84;
      for (let i = 0; i < this.leads.length; i++) {
        const l = this.leads[i]; let [mx, my] = want(i); const tile = (this.g[Math.floor((l.y - 3) / 16)] || [])[Math.floor(l.x / 16)];
        const grip = tile === 'o' ? 2.2 : 30; l.vx += (mx * sp - l.vx) * Math.min(1, grip * dt); l.vy += (my * sp - l.vy) * Math.min(1, grip * dt); l.safe -= dt;
        if (l.push) { l.vx = l.push[0]; l.vy = l.push[1]; l.push[2] -= dt; if (l.push[2] <= 0) l.push = null; }
        const X = l.x + l.vx * dt, Y = l.y + l.vy * dt; let hit = false; if (this.leads[1] && !this.boss) { /* friends walk through each other */ }
        if (!this.blocked(X, l.y)) l.x = X; else { l.vx = 0; hit = Math.abs(mx) > .3; } if (!this.blocked(l.x, Y)) l.y = Y; else { l.vy = 0; hit = hit || Math.abs(my) > .3; }
        if (this.boss) { l.x = clamp(l.x, 20, 300); l.y = clamp(l.y, 118, 184); }
        if (Math.hypot(mx, my) > .15) { l.still = 0; l.walk += dt * 9; if (Math.abs(mx) > Math.abs(my) * .9) { l.dir = 'side'; l.flip = mx < 0; } else l.dir = my < 0 ? 'up' : 'down'; if ((l.walk | 0) % 3 === 0 && (l.walk | 0) !== l.last) { l.last = l.walk | 0; Sound.fx('step'); } } else { l.still += dt; }
        if (hit && this.wait < 0) { this.bump += dt; const t = this.near(l); if (t && this.bump > .35) { this.bump = 0; this.wait = 1.2; this.use(t); return; } } else if (!hit && this.leads.length === 1) this.bump = 0;
        const tr = this.trail[i]; if (Math.hypot(tr[0].x - l.x, tr[0].y - l.y) > 1.1) { tr.unshift({x:l.x, y:l.y}); tr.length = 90; }
        for (const t of this.things) if (t.t === 'item' && Math.abs(l.x - t.x - 8) < 13 && Math.abs(l.y - t.y - 10) < 13) { this.take(t); break; }
        if (!this.boss && (l.x < 2 || l.x > 318 || l.y < 6 || l.y > 191)) { const d = l.y < 6 ? 'up' : l.y > 191 ? 'down' : l.x < 2 ? 'left' : 'right', e = this.room && this.room.exits[d]; if (e && !this.deck) return this.enter(this.ci, e.to, d); l.x = clamp(l.x, 3, 317); l.y = clamp(l.y, 7, 190); }
      }
      for (const f of this.tail) { const p = this.trail[f.lead][Math.min(f.back, 89)] || this.leads[f.lead], dx = p.x - f.x, dy = p.y - f.y; if (Math.abs(dx) + Math.abs(dy) > .3) { f.walk += dt * 9; if (Math.abs(dx) > Math.abs(dy)) { f.dir = 'side'; f.flip = dx < 0; } else f.dir = dy < 0 ? 'up' : 'down'; f.still = 0; } else f.still = (f.still || 0) + dt; f.x = p.x; f.y = p.y; }
      // little dragons flutter about. Bumping into one only bounces you back
      for (const f of this.foes) { f.t += dt; f.hit -= dt; const l = this.leads.reduce((a, b) => Math.hypot(a.x - f.x, a.y - f.y) < Math.hypot(b.x - f.x, b.y - f.y) ? a : b), d = Math.hypot(l.x - f.x, l.y - 6 - f.y), ch = f.hunt || d < 70; f.a += dt * (ch ? 0 : Math.sin(f.t) * 2); const s = f.hunt ? 46 : ch ? 30 : 20, vx = ch ? (l.x - f.x) / (d || 1) * s : Math.cos(f.a) * s, vy = ch ? (l.y - 6 - f.y) / (d || 1) * s : Math.sin(f.a) * s, k = f.hit > 0 ? -1.5 : 1;
        if (!this.blocked(f.x + vx * dt * k, f.y, true) || this.boss) f.x += vx * dt * k; else f.a += 2; if (!this.blocked(f.x, f.y + vy * dt * k, true) || this.boss) f.y += vy * dt * k; else f.a += 2;
        if (d < 12 && l.safe <= 0) { if (this.boss) { f.dead = true; ouch(l); } else { l.safe = 1.1; l.push = [(l.x - f.x) / (d || 1) * 170, (l.y - f.y) / (d || 1) * 170, .16]; Sound.fx('bonk'); spark(l.x, l.y - 12, 6, ['#ffffff', '#ffd23f']); } } }
      for (const s of this.shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (Math.random() < .5) bits.push({x:s.x, y:s.y, vx:0, vy:-10, c:s.c, t:.25, s:1}); const c = (this.g[Math.floor(s.y / 16)] || [])[Math.floor(s.x / 16)]; if (c === '#' && !this.boss) { s.t = 0; spark(s.x, s.y, 3, [s.c], 40, .3); }
        for (const f of this.foes) if (!f.dead && Math.hypot(f.x - s.x, f.y - s.y) < 12) { s.t = 0; f.hp--; f.hit = .25; if (f.hp <= 0) { f.dead = true; Sound.fx('pop'); spark(f.x, f.y, 14, ['#ffffff', '#d0c8e8', '#9a90b8'], 60); if (!this.boss) this.drops.push({x:f.x, y:f.y, t:0}); } else Sound.fx('bonk'); }
        if (this.boss && this.boss.mode === 'fight' && s.t > 0 && Math.abs(s.x - 160) < 46 && s.y < 84) { s.t = 0; this.boss.t -= .16; spark(s.x, s.y, 4, World.COLORS, 40, .3); } }
      this.shots = this.shots.filter(s => s.t > 0); this.foes = this.foes.filter(f => !f.dead);
      for (const d of this.drops) { d.t += dt; const l = this.leads[0]; if (d.t > .4) { const q = Math.hypot(l.x - d.x, l.y - 8 - d.y); if (q < 60) { d.x += (l.x - d.x) / q * 130 * dt; d.y += (l.y - 8 - d.y) / q * 130 * dt; } if (this.leads.some(l => Math.hypot(l.x - d.x, l.y - 8 - d.y) < 10)) { d.got = true; Sound.fx('star'); gain(1); } } } this.drops = this.drops.filter(d => !d.got);
      this.chat = (this.chat || 9) - dt; if (this.chat < 0 && !this.boss) { this.chat = R(14, 24); const w = pick([...this.leads, ...this.tail]); say.who = w; say.text = pick(w.h.kind === 'princess' ? World.PRINCESS_SAYS : World.FUNNY[w.h.kind].says); say.t = 3.4; }
      if (this.deck) deckStep(dt);
    },
    take(t) { const P = prog(this.ci), q = C[this.ci].npc; P.items.push(t.id); this.things = this.things.filter(x => x !== t); Sound.fx('item'); spark(t.x + 8, t.y + 8, 20); const n = P.items.length; toast(n === 3 ? `All 3 found! Bring them to ${q.name}.` : `You found a lost ${Puzzles.NAME[q.item] || {icecream:'ice cream', alarm:'alarm clock'}[q.item] || q.item}! ${n} of 3`); gain(3); save(); },
    use(t) { Sound.fx('tap'); if (this.deck) return deckUse(t); USE[t.t](t); },
    drawHero(a, h, x, y, dir, flip, walk, still, ride) {
      if (still > 6) { const k = (T * 4 | 0) % 4; dir = ['down', 'side', 'down', 'side'][k]; flip = k === 3; y -= k % 2 ? 2 : 0; }   // bored heroes dance
      const f = (walk | 0) % 2, sp = Art.hero(h, dir, f); box('#00000030', x - 7, y - 2, 14, 4);
      if (ride) { const u = Art.unicorn(S.done > 7 ? 'rainbow' : World.COLORS[S.done - 1], f), lf = dir === 'side' ? flip : a.face; a.face = lf; put(u, x - 15, y - 25 - f, lf); g.drawImage(sp, 0, 0, 20, 21, Math.round(x - 10 - (lf ? -2 : 2)), Math.round(y - 36 - f), 20, 21); } else put(sp, x - 10, y - 26 - (f && still < .05 ? 1 : 0), dir === 'side' && flip);
    },
    draw() {
      if (this.slide) { const [dx, dy] = World.DIRS[this.from], k = this.slide; g.save(); g.translate(Math.round(dx * 320 * k), Math.round(dy * 192 * k)); this.paint(); g.restore(); g.drawImage(this.old, Math.round(-dx * 320 * (1 - k)), Math.round(-dy * 192 * (1 - k))); } else this.paint();
    },
    paint() {
      const c = C[this.ci] || C[0]; g.drawImage(this.ground, 0, 0);
      const t = Art.TH[this.theme]; this.g.forEach((r, y) => r.forEach((ch, x) => { if (ch === '~') { const o = ((T * 5 | 0) + x * 5 + y * 3) % 12; box(Art.light(t.water, .45), x * 16 + o, y * 16 + 6 + (x + y) % 2 * 5, 4, 1); } }));
      const L = []; for (const [x, y, z] of this.trees) L.push([z, () => put(Art.tree(this.theme), x, y)]);
      for (const o of this.things) L.push([o.t === 'item' ? o.y + 10 : o.y + o.h, () => this.thing(o, c)]);
      for (const f of this.foes) L.push([f.y + 8, () => { box('#00000030', f.x - 6, f.y + 8, 12, 3); put(Art.foe(FOE[this.theme] || this.theme, (T * 8 + f.a | 0) % 2), f.x - 11, f.y - 12 + Math.sin(T * 5 + f.a) * 2); }]);
      const ride = S.done > 0 && !this.boss && !this.deck;
      for (const a of [...this.leads, ...this.tail]) L.push([a.y, () => { if (a.safe > 0 && (T * 14 | 0) % 2) return; this.drawHero(a, a.h, a.x, a.y, a.dir, a.flip, a.walk, a.still || 0, ride && this.leads.includes(a)); }]);
      for (const d of this.drops) L.push([d.y, () => put(Art.icon('star'), d.x - 9, d.y - 9 - Math.abs(Math.sin(d.t * 6)) * 5)]);
      if (this.deck) deckDraw(L); if (this.boss) bossDraw(L);
      L.sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
      for (const s of this.shots) { box('#ffffff', s.x - 1, s.y - 1, 3, 3); box(s.c, s.x - 3, s.y, 7, 1); box(s.c, s.x, s.y - 3, 1, 7); }
      if (this.boss) bossTop(); else if (!this.slide) for (const l of this.leads) { const n = this.near(l); if (n && !busy()) { const y = n.y - 14 + Math.sin(T * 6) * 2; box('#1a1030', n.x + n.w / 2 - 6, y - 1, 13, 13); box('#ffd23f', n.x + n.w / 2 - 5, y, 11, 11); Art.text(g, '!', n.x + n.w / 2 - 2, y + 2, '#1a1030', 1, false, null); } }
      this.weather();
      if (c.dark && !this.deck && !this.boss) { sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, 320, 192); sg.fillStyle = '#070318e0'; sg.fillRect(0, 0, 320, 192); sg.globalCompositeOperation = 'destination-out'; const hole = (x, y, r) => { for (let i = 0; i < 4; i++) { sg.fillStyle = '#00000070'; sg.beginPath(); sg.arc(x, y, r - i * 9 + Math.sin(T * 7) * 1.5, 0, 7); sg.fill(); } }; this.leads.forEach(l => hole(l.x, l.y - 10, 62)); this.things.forEach(o => hole(o.x + o.w / 2, o.y + o.h / 2, 30)); g.drawImage(shade, 0, 0); }
    },
    weather() {
      const th = this.theme, cols = {rose:['#ff8fb0', '#ffc0d0'], dune:['#fff0c0', '#e0b060'], beach:['#ffffff'], jungle:['#eaff6a', '#b0ff8a'], ice:['#ffffff', '#ffffff'], ghost:['#8ac0ff'], lava:['#ff8a1f', '#ffd23f'], cruise:['#ffffff', '#ffd0f0']}[th];
      for (const f of this.floaters) { f.a += .02; const v = {lava:-.5, jungle:0, ghost:-.15, beach:0}[th]; f.y += (v === undefined ? .35 : v) * f.s; f.x += th === 'dune' ? 1.6 * f.s : Math.sin(f.a) * .3; if (f.y > 194) f.y = -2; if (f.y < -2) f.y = 194; if (f.x > 322) f.x = -2; if (f.x < -2) f.x = 320; if ((th === 'jungle' || th === 'beach' || th === 'ghost') && Math.sin(f.a * 2) < .2) continue; box(cols[f.s > .75 ? 0 : cols.length - 1], f.x, f.y, th === 'dune' ? 3 : th === 'rose' ? 2 : 1 + (f.s > .8), 1 + (f.s > .8)); }
    },
    thing(o, c) {
      const P = prog(this.ci), cx = o.x + o.w / 2, f = (T * 2 | 0) % 2;
      if (o.t === 'statue') put(Art.statue(c.color, (T * 1.5 | 0) % 4 === 0 ? 1 : 0), cx - 17, o.y - 2);
      if (o.t === 'bossdoor') { put(Art.door(c.color, P.crystals.length), cx - 17, o.y - 1); }
      if (o.t === 'shrine') { const d = P.crystals.includes(o.id); put(Art.shrine(c.color, d ? 1 : 0), cx - 12, o.y - 6); if (!d) { const y = o.y - 22 + Math.sin(T * 3) * 2; put(Art.crystal(c.color), cx - 9, y); if (Math.random() < .08) bits.push({x:cx + R(-9, 9), y:y + R(0, 18), vx:0, vy:-12, c:'#ffffff', t:.5, s:1}); } }
      if (o.t === 'chest') put(Art.chest(P.open.includes('chest') ? 1 : 0), cx - 10, o.y - 3);
      if (o.t === 'sign') put(Art.sign(), cx - 10, o.y - 7);
      if (o.t === 'npc') { box('#00000030', cx - 8, o.y + 13, 16, 4); put(Art.friend(c.npc.look, f), cx - 10, o.y - 7); if (P.quest < 2) put(Art.icon(c.npc.item), cx + 9, o.y - 18 + f); }
      if (o.t === 'item') { put(Art.icon(c.npc.item), o.x - 1, o.y - 3 + Math.sin(T * 4) * 2); }
      if (o.t === 'wheel') { put(Art.wheel(), cx - 13, o.y - 12); } if (o.t === 'friend') { box('#00000030', cx - 7, o.y + 13, 14, 3); put(Art.friend(o.who, f), cx - 10, o.y - 7); } if (o.t === 'pool') { put(Art.icon('bucket'), cx - 9, o.y - 2); }
    },
  };
  const FOE = {};
  const USE = {
    sign() { const c = C[S.ch]; talk([['', `${c.name}. Find 3 crystals to open the gate to ${c.boss.name}’s lair. Beware of the dragon. Also, please do not feed the trees.`]]); },
    npc() { const P = prog(S.ch), n = C[S.ch].npc; if (P.quest === 2) return talk([['npc', pick(['You are my favorite heroes. Do not tell the other heroes.', 'Go get that dragon!', 'I told everybody about you!'])]]);
      if (P.items.length === 3) return talk([['npc', n.done]], () => { P.quest = 2; if (!S.hats.includes(C[S.ch].prize)) S.hats.push(C[S.ch].prize); gain(20); Sound.fx('good'); play.leads.forEach(l => spark(l.x, l.y - 12, 30)); save(); gift(C[S.ch].prize, 20); });
      P.quest = 1; save(); talk([['npc', P.items.length ? `You have ${P.items.length} of 3. I believe in you!` : n.ask]]); },
    statue(t) { ask(t, 'A stone dragon blocks the way.', () => { const P = prog(S.ch); P.open.push(t.id); play.things = play.things.filter(x => x !== t); shake = 4; Sound.fx('door'); spark(t.x + 16, t.y + 16, 50, ['#8f93a8', '#c0c4d8', '#5d617a'], 90); }); },
    shrine(t) { const P = prog(S.ch); if (P.crystals.includes(t.id)) return toast('You already have this crystal.'); ask(t, 'A rainbow crystal!', () => { P.crystals.push(t.id); flash = .6; spark(t.x + 8, t.y, 60, [C[S.ch].color, '#ffffff'], 110, 1); const n = P.crystals.length; hud(); if (n === 2 && !P.seen.includes('mid')) { P.seen.push('mid'); save(); talk(C[S.ch].mid); } else toast(n === 3 ? 'All 3 crystals! The gate can open!' : `Crystal ${n} of 3!`); }); },
    chest(t) { const P = prog(S.ch); if (P.open.includes('chest')) return toast('Empty. A moth waves at you.'); ask(t, 'A locked treasure chest!', () => { P.open.push('chest'); const n = 25 + S.ch * 5; gain(n); Sound.fx('item'); spark(t.x + 8, t.y, 50, ['#ffd23f', '#fff6c0'], 100, 1); toast(`Treasure! ${n} stars!`); }); },
    bossdoor() { const P = prog(S.ch), n = 3 - P.crystals.length; if (n > 0) { shake = 2; Sound.fx('roar'); return talk([['', `The gate is locked. Something growls behind it. You need ${n} more crystal${n > 1 ? 's' : ''}.`]]); } bossIntro(); },
  };
  // A puzzle along the way
  function ask(t, head, then) { const P = prog(S.ch); puzzle(Puzzles.fromLadder(S.ch, 'way', P.way), {head}, () => { P.way++; then(); gain(5); solved(); }); }
  function solved() { S.solved++; S.turn = (S.turn + 1) % party().length; save(); play.seat(); hud(); if (party().length > 1) setTimeout(() => { if (scene === play && !busy()) toast(`${order()[0].name} leads now!`); }, 2400); }
  function gift(id, n) { Sound.fx('item'); const p = party(); open(el('div', 'win', el('h2', '', 'A new hat!'), el('p', '', `${World.HATS[id][0]}, and ${n} stars. Who wants to wear it?`), el('div', 'cards', p.map(h => { const b = el('button', 'card', heroPic({...h, hat:id}), h.name); b.onclick = () => { h.hat = id; Sound.fx('good'); save(); close(); hud(); }; return b; })), btn('Later', 'btn', close))); }

  // ---------------------------------------------------------------- the ship, where every trip starts
  function goDeck(first) {
    const g0 = Array.from({length:12}, (_, y) => Array.from({length:20}, (_, x) => { const e = [5, 3, 2, 2, 1, 1, 1, 1, 2, 2, 3, 5][y]; return y === 0 || y === 11 || x < (y < 6 ? 2 : 2) || x > 19 - e ? '~' : '.'; }));
    play.old = null; play.slide = 0; play.deck = true; play.boss = null; play.room = null; play.ci = S.ch; play.theme = 'cruise'; play.g = g0; play.ground = Art.floor('cruise', g0, 5); play.foes = [];
    play.things = [{t:'wheel', id:'wheel', x:256, y:86, w:18, h:16}, {t:'friend', who:'captain', id:'captain', x:160, y:34, w:16, h:15}, {t:'pool', id:'pool', x:60, y:136, w:14, h:12}];
    if (S.done !== 4) play.things.push({t:'friend', who:'squawk', id:'squawk', x:226, y:40, w:14, h:14}); if (!party().some(h => h.kind === 'chippy')) play.things.push({t:'friend', who:'chippy', id:'chippy', x:88, y:36, w:14, h:14});
    play.setup(); play.herd = World.COLORS.slice(0, S.done).map((c, i) => ({c, i, x:60 + i * 26, y:110 + i % 2 * 26, a:R(0, 6), t:R(0, 4), f:false})); if (S.done > 7) play.herd.push({c:'rainbow', i:7, x:180, y:120, a:1, t:1}); play.place([150, 100]); scene = play; hud(); hands(); Sound.music('deck');
    if (first) talk(World.DECK);
  }
  function deckStep(dt) { for (const u of play.herd) { u.t -= dt; if (u.t < 0) { u.t = R(1, 4); u.a = Math.random() < .4 ? null : R(0, 6.3); } if (u.a !== null) { const x = u.x + Math.cos(u.a) * 22 * dt, y = u.y + Math.sin(u.a) * 22 * dt; if (x > 50 && x < 246 && y > 70 && y < 158) { u.x = x; u.y = y; u.f = Math.cos(u.a) < 0; } else u.a = R(0, 6.3); } } }
  function deckDraw(L) { for (const u of play.herd) L.push([u.y, () => { box('#00000030', u.x - 9, u.y - 2, 18, 4); put(Art.unicorn(u.c, u.a === null ? 0 : (T * 6 | 0) % 2), u.x - 15, u.y - 26, u.f); }]); L.push([0, () => { Art.text(g, 'S.S. Soggy Waffle', 160, 165, '#ffd23f', 1, true); }]); }
  function deckUse(t) {
    if (t.t === 'wheel') return worldMap(); if (t.who === 'captain') return shop(); if (t.t === 'pool') { Sound.fx('splash'); spark(t.x + 7, t.y, 20, ['#62d0ff', '#ffffff']); return talk([['captain', 'You found the pool! One hero at a time, please. Feet only.']]); }
    if (t.who === 'squawk') return talk([['squawk', S.done >= 8 ? 'SQUAWK! I am the hero of the whistle! Ask me anything!' : S.done > 4 ? 'I gave up crackers. I eat celery now. Celery is terrible.' : pick(['SQUAWK! I know a joke. What do dragons call a hero? LUNCH!', 'Polly wants a cracker. I am not Polly. I also want a cracker.'])]]);
    talk([['chippy', S.done >= 8 ? 'The rainbow is home! Sail anywhere you like. The puzzles will be new.' : `Next stop: ${C[Math.min(S.done, 7)].name}! Go to the ship’s wheel when you are ready.`]]);
  }
  function shop() {
    let who = order()[0]; const w = el('div', 'win'), draw = () => { w.replaceChildren(el('h2', '', 'Captain Marshmallow’s Hats'), el('div', 'row', pic(Art.icon('star')), `${S.stars} stars`), el('div', 'cards', party().map(h => { const b = btn([heroPic(h), h.name], 'card' + (h === who ? ' sel' : ''), () => { who = h; draw(); }); return b; })),
      el('div', 'cards', [['', ['No hat', 0]], ...Object.entries(World.HATS)].filter(([id, x]) => x[1] || !id || S.hats.includes(id)).map(([id, [name, cost]]) => { const own = !id || S.hats.includes(id), b = btn([heroPic({...who, hat:id}), name, el('small', '', own ? ((who.hat || '') === id ? 'Wearing it' : 'Yours') : `★ ${cost}`)], 'card' + ((who.hat || '') === id ? ' sel' : '') + (!own && S.stars < cost ? ' off' : ''), () => { if (!own) { if (S.stars < cost) return toast(`You need ${cost - S.stars} more stars.`); S.stars -= cost; S.hats.push(id); Sound.fx('good'); } who.hat = id; save(); hud(); draw(); }); return b; })), btn('Done', 'btn main', close)); }; draw(); open(w);
  }

  // ---------------------------------------------------------------- the sea map
  const SPOTS = [[14, 72], [35, 82], [55, 66], [30, 44], [12, 26], [46, 24], [69, 38], [86, 70]];
  function worldMap() {
    const c = Art.canvas(320, 192), m = c.getContext('2d'); m.fillStyle = '#2f7fd0'; m.fillRect(0, 0, 320, 192); m.fillStyle = '#4a98e4'; for (let i = 0; i < 90; i++) m.fillRect(i * 73 % 320, i * 41 % 192, 8, 1);
    SPOTS.forEach(([x, y], i) => { const X = x * 3.2, Y = y * 1.92; if (i) { const [a, b] = SPOTS[i - 1]; m.fillStyle = i <= S.done ? '#ffd23f' : '#1f5fa8'; for (let k = 2; k < 9; k++) m.fillRect(Math.round(a * 3.2 + (X - a * 3.2) * k / 10), Math.round(b * 1.92 + (Y - b * 1.92) * k / 10), 3, 2); } });
    SPOTS.forEach(([x, y], i) => { const X = Math.round(x * 3.2), Y = Math.round(y * 1.92), on = i <= S.done, t = Art.TH[C[i].theme]; if (i === 7) { const s = Art.ship(1, S.done < 8 ? 1 : 0); m.globalAlpha = on ? 1 : .45; m.drawImage(s, 0, 0, 200, 84, X - 34, Y - 26, 68, 29); m.globalAlpha = 1; return; }
      m.fillStyle = on ? '#fff0b8' : '#5a7aa8'; m.beginPath(); m.ellipse(X, Y, 27, 13, 0, 0, 7); m.fill(); m.fillStyle = on ? t.a : '#48689a'; m.beginPath(); m.ellipse(X, Y - 2, 22, 9, 0, 0, 7); m.fill(); if (on) { m.drawImage(Art.tree(C[i].theme), X - 20, Y - 23); m.drawImage(Art.tree(C[i].theme), X + 1, Y - 21); } if (i < S.done) m.drawImage(Art.crystal(C[i].color), X - 9, Y - 34); });
    const now = Math.min(S.done, 7), bx = SPOTS[now]; m.drawImage(Art.ship(0, 0), 0, 0, 90, 56, Math.round(bx[0] * 3.2) + (now === 7 ? -58 : 14), Math.round(bx[1] * 1.92) - 4, 36, 22);
    const box2 = el('div', 'map', c, SPOTS.map(([x, y], i) => { const b = btn(i <= S.done ? C[i].name : '???', i === now && S.done < 8 ? 'here' : '', () => { if (i > S.done) return toast('The way is still foggy. Finish the chapter before it first.'); const go = () => { close(); sail(i); }; if (i < S.done && S.prog[i] && S.prog[i].won) return again(i, go); go(); }); b.style.left = x + '%'; b.style.top = y + 2 + '%'; return b; }), btn('Back to ship', 'close', close)); box2.querySelectorAll('.close')[0].className = 'close'; open(box2)
  }
  function again(i, go) { open(el('div', 'win', el('h2', '', C[i].name), el('p', '', `You already beat ${C[i].boss.name}. Play this chapter again with new puzzles?`), el('div', 'row', btn('Play it again', 'btn main', () => { delete S.prog[i]; go(); }), btn('Not now', 'btn', worldMap)))); }
  function sail(i) {
    let t = 0; S.ch = i; Sound.music('title'); const end = () => { scene = null; const P = prog(i), rooms = World.rooms(i), s = Object.values(rooms).find(r => r.type === 'S'); play.enter(i, P.room && rooms[P.room] && rooms[P.room].type !== 'B' ? P.room : s.id, null); if (!P.seen.includes('intro')) { P.seen.push('intro'); save(); chapterCard(i, () => talk(C[i].intro)); } };
    scene = {update(dt) { if ((t += dt) > 4.5) end(); }, act() { if (t > .4) end(); }, draw() { sky(S.done, T); sea(112); put(Art.ship(0, 0), -60 + t * 62, 74 + Math.round(Math.sin(T * 3) * 2)); sea(122, 2); Art.text(g, 'Sailing to', 160, 150, '#ffffff', 1, true); Art.text(g, C[i].name, 160, 162, '#ffd23f', C[i].name.length > 22 ? 1 : 2, true); }}; hud(); hands();
  }
  function chapterCard(i, then) { Sound.fx('beam'); const c = C[i], w = el('div', 'win', el('p', '', i < 7 ? `Chapter ${i + 1}` : 'The last chapter'), el('h2', '', c.name), el('p', '', i < 7 ? `Find the color ${c.word}` : 'Free Queen Aurora and the cruise ship'), btn('Let’s go!', 'btn main', () => { close(); then(); })); open(w); windowKeys = e => e.code === 'Enter' || e.code === 'Space' ? (close(), then(), true) : false; }
  function sky(n, t, gray) { const a = gray ? ['#4a4a5a', '#5a5a6a', '#6a6a7a', '#7c7c8c', '#8e8e9c'] : ['#3a8dff', '#5aa4ff', '#7abaff', '#9ad0ff', '#c0e6ff']; a.forEach((c, i) => box(c, 0, i * 24, 320, 24)); for (let i = 0; i < n && i < 7; i++) { g.strokeStyle = World.COLORS[i]; g.lineWidth = 6; g.beginPath(); g.arc(160, 130, 118 - i * 6, Math.PI, 0); g.stroke(); } for (let i = 0; i < 5; i++) { const x = ((i * 83 + t * (4 + i)) % 380) - 40, y = 14 + i * 37 % 60; box(gray ? '#9a9aa8' : '#ffffff', x, y, 34, 8); box(gray ? '#9a9aa8' : '#ffffff', x + 7, y - 6, 18, 7); } }
  function sea(y, k = 1, gray) { const c = gray ? ['#3a4050', '#4c5264'] : ['#1f6fc8', '#4a98e4']; for (let r = 0; y + r * 8 < 192; r++) { const o = (T * (12 + r * 5) * k) % 16; box(c[0], 0, y + r * 8, 320, 8); for (let x = -16; x < 336; x += 16) box(c[1], x + o + (r % 2) * 8, y + r * 8, 8, 2); } }

  // ---------------------------------------------------------------- dragon fights
  function bossIntro() {
    close(); const P = prog(S.ch), c = C[S.ch], b = c.boss; let t = 0, roared = false; Sound.music(null);
    scene = {update(dt) { t += dt; if (t > 1.6 && !roared) { roared = true; shake = 7; Sound.fx('roar'); flash = .8; } if (t > 4.2) start(); }, act() { if (t > 1.7) start(); }, draw() { box('#05020c', 0, 0, 320, 192); if (t < 1.6) { const o = Math.min(1, t) * 5 | 0; for (const k of b.heads ? [-34, 0, 34] : [0]) for (const s of [-1, 1]) { box(b.eye, 160 + k + s * 9 - 4, 70 - o / 2, 8, o); box('#05020c', 160 + k + s * 9 - 1, 70 - o / 2, 2, o); } } else { put(Art.dragon(b, (T * 5 | 0) % 3, t < 3.2), 86, 20); Art.text(g, b.name, 160, 136, '#ff3b1f', b.name.length > 16 ? 2 : 3, true); Art.text(g, b.sub, 160, 166, '#ffffff', 1, true); } }};
    hud(); hands(); const start = () => { const go = () => bossStart(); scene = null; bossRoom(); if (P.seen.includes('taunt')) go(); else { P.seen.push('taunt'); talk(c.taunt, go); } };
  }
  function bossRoom() {
    const ci = S.ch, room = Object.values(World.rooms(ci)).find(r => r.type === 'B'), P = prog(ci), b = World.build(ci, room); b.g.forEach((r, y) => r.forEach((_, x) => { if (!x || !y || x === 19 || y === 11) r[x] = '#'; else if (b.g[y][x] === ',') r[x] = '.'; })); play.old = null; play.slide = 0; play.deck = false; play.room = room; play.ci = ci; play.g = b.g; play.theme = C[ci].theme; play.things = []; play.foes = []; play.ground = Art.floor(play.theme, b.g, ci + 50); play.setup(); lair();
    const shield = Math.min(12, 6 + 2 * (P.tries || 0)); play.boss = {d:C[ci].boss, hp:C[ci].boss.hp, max:C[ci].boss.hp, shield, top:shield, mode:'wait', t:0, n:0, fire:[], k:0, jaw:0}; play.place([160, 166]); play.leads.forEach(l => { l.dir = 'up'; }); play.stop = false; scene = play; hud(); hands(); Sound.music(ci === 7 ? 'final' : 'boss');
  }
  // A dragon's lair is dark: the trees and the floor are painted once, dimmed, with bones lying about
  function lair() {
    const q = play.ground.getContext('2d'); for (const [x, y] of play.trees) q.drawImage(Art.tree(play.theme), x, y); play.trees = []; q.fillStyle = '#12041ec0'; q.fillRect(0, 0, 320, 192); q.fillStyle = '#ff3b1f12'; for (let i = 0; i < 5; i++) { q.beginPath(); q.ellipse(160, 84, 150 - i * 22, 92 - i * 14, 0, 0, 7); q.fill(); }
    const bone = Art.pix('bones', 18, 12, p => { p.ell('#b8b0a0', 6, 5, 4, 3.5); p.rect('#b8b0a0', 4, 7, 4, 3); p.rect(Art.INK, 4, 4, 1, 2); p.rect(Art.INK, 7, 4, 1, 2); p.line('#b8b0a0', 2, 11, 9, 16, 6); }); for (const [x, y] of [[26, 108], [272, 122], [52, 158], [236, 164], [34, 40], [268, 52]]) q.drawImage(bone, x, y);
  }
  const bossStart = () => { const b = play.boss; b.mode = 'fight'; b.t = 8 + Math.min(3, S.ch * .4); b.act = b.d.acts[b.n % b.d.acts.length]; b.k = 1; if (b.n === 0) banner('Dodge the fire! Shoot stars at the dragon to tire it out!', 3.5); hud(); };
  let bannerT; function banner(t, s) { const e = $('#banner'); e.textContent = t; e.hidden = false; clearTimeout(bannerT); bannerT = setTimeout(() => { e.hidden = true; }, s * 1000); }
  function ouch(l) { const b = play.boss; if (l.safe > 0 || b.mode !== 'fight') return; l.safe = 1.6; b.shield--; shake = 3; Sound.fx('bonk'); spark(l.x, l.y - 10, 16, World.COLORS, 80); if (b.shield <= 0) bossLost(); }
  function bossStep(dt) {
    const b = play.boss; b.jaw -= dt; b.age = (b.age || 0) + dt; if (b.mode === 'cut') { b.cut(dt); return; } if (b.mode === 'tired') { b.fire = []; const l = play.leads.find(l => Math.hypot(l.x - b.cx, l.y - b.cy) < 15); if (l) bossAsk(); return; } if (b.mode !== 'fight') return;
    b.t -= dt; b.k -= dt; const sp = 1 + S.ch * .05 + b.n * .05, l = pick(play.leads), F = b.fire;
    if (b.k <= 0 && b.t > .8) {
      if (b.act === 'aim') { b.k = 1.05 / sp; b.jaw = .4; Sound.fx('fire'); const n = b.n > 1 ? 3 : 1, a = Math.atan2(l.y - 8 - 56, l.x - 160); for (let i = 0; i < n; i++) { const z = a + (i - (n - 1) / 2) * .34; F.push({k:'ball', x:160, y:56, vx:Math.cos(z) * 78 * sp, vy:Math.sin(z) * 78 * sp, r:6}); } }
      if (b.act === 'rain') { b.k = .5 / sp; Sound.fx('warn'); F.push({k:'drop', x:clamp(l.x + R(-50, 50), 24, 296), y:clamp(l.y + R(-26, 20), 122, 180), t:0, hit:1}); }
      if (b.act === 'sweep') { b.k = 2.9 / sp; b.jaw = 1; Sound.fx('fire'); F.push({k:'wall', y:104, gap:R(40, 226), w:54 - Math.min(14, S.ch * 2), v:42 * sp}); }
      if (b.act === 'bolt') { b.k = 1.7 / sp; Sound.fx('warn'); F.push({k:'bolt', x:clamp(l.x, 24, 296), t:0}); for (let i = 0; i < 2 + (b.n > 2); i++) F.push({k:'bolt', x:R(24, 296), t:0}); }
      if (b.act === 'spiral') { b.k = .2 / sp; b.jaw = .4; b.sp = (b.sp || 0) + .47; const a = Math.PI / 2 + Math.sin(b.sp) * 1.25; F.push({k:'ball', x:160, y:56, vx:Math.cos(a) * 58 * sp, vy:Math.sin(a) * 58 * sp, r:5}); }
      if (b.act === 'chase') { b.k = 2.3 / sp; b.jaw = .5; if (play.foes.length < 4) play.foes.push({x:160 + R(-40, 40), y:96, a:0, t:0, hp:1, hit:0, hunt:true}); }
    }
    for (const f of F) {
      if (f.k === 'ball') { f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < -8 || f.x > 328 || f.y > 198) f.gone = true; for (const l of play.leads) if (Math.hypot(l.x - f.x, l.y - 8 - f.y) < f.r + 5) { if (l.safe <= 0) f.gone = true; ouch(l); } }
      if (f.k === 'drop') { f.t += dt; if (f.t > 1 && !f.boom) { f.boom = true; Sound.fx('boom'); spark(f.x, f.y - 4, 10, ['#ff5a1f', '#ffd23f'], 70, .4); } if (f.t > 1.3) f.gone = true; if (f.t > 1) for (const l of play.leads) if (Math.hypot(l.x - f.x, (l.y - 4 - f.y) * 1.3) < 15) ouch(l); }
      if (f.k === 'wall') { f.y += f.v * dt; if (f.y > 196) f.gone = true; for (const l of play.leads) if (Math.abs(l.y - 4 - f.y) < 8 && (l.x - 4 < f.gap || l.x + 4 > f.gap + f.w)) ouch(l); }
      if (f.k === 'bolt') { f.t += dt; if (f.t > .95 && !f.boom) { f.boom = true; Sound.fx('zap'); shake = Math.max(shake, 2); } if (f.t > 1.2) f.gone = true; if (f.t > .95) for (const l of play.leads) if (Math.abs(l.x - f.x) < 13) ouch(l); }
      if (b.mode !== 'fight') return;
    }
    b.fire = F.filter(f => !f.gone);
    if (b.t <= 0) { b.mode = 'tired'; b.fire = []; play.foes.forEach(f => spark(f.x, f.y, 10)); play.foes = []; const l = play.leads[0]; b.cx = l.x < 160 ? R(210, 270) : R(50, 110); b.cy = R(140, 172); Sound.fx('item'); banner('The dragon is tired! Grab the crystal!', 3); }
  }
  function bossDraw(L) {
    const b = play.boss; L.push([0, () => { const dead = b.fall || 0, hurt = b.hurt > 0 && (T * 16 | 0) % 2, im = Art.dragon(b.d, b.mode === 'tired' ? 2 : b.mode === 'fight' ? [0, 1, 2, 1][(T * 6 | 0) % 4] : [0, 1, 2, 1][(T * 4 | 0) % 4], b.jaw > 0 || b.hurt > 0, !!hurt), y = -2 + (b.mode === 'tired' ? 8 : Math.sin(T * 2.4) * 3);
      box('#00000050', 112, 96, 96, 9); if (!dead) put(im, 86, y); else if (dead < 1) for (let r = 0; r < 104; r += 4) g.drawImage(im, 0, r, 148, 4, Math.round(86 + Math.sin(r * 7 + T * 30) * dead * 26), Math.round(y + r * (1 - dead * .2) + dead * 46), 148, Math.max(1, 4 * (1 - dead)));
      if (b.mode === 'tired' && !dead) for (let i = 0; i < 3; i++) Art.text(g, 'Z', 204 + i * 9, 30 - i * 8 + Math.sin(T * 3 + i) * 2, '#ffffff', 1); }]);
    if (b.mode === 'tired') L.push([b.cy, () => { const c = World.COLORS[(T * 6 | 0) % 7]; box('#ffffff50', b.cx - 1, 0, 3, b.cy - 20); put(Art.crystal(c), b.cx - 9, b.cy - 22 + Math.sin(T * 5) * 3); }]);
    for (const f of b.fire) { if (f.k === 'drop') L.push([f.t > 1 ? f.y : 1, () => { const on = (T * 10 | 0) % 2; box(on ? '#ff3b1f' : '#ffd23f', f.x - 12, f.y - 1, 24, 2); box(on ? '#ff3b1f' : '#ffd23f', f.x - 1, f.y - 8, 2, 16); if (f.t < 1) { const y = f.y - (1 - f.t) * 190; for (let i = 0; i < 2; i++) put(Art.icon('flame'), f.x - 9, y - 9 - i * 8); } else for (const a of [-9, 0, 9]) put(Art.icon('flame'), f.x - 9 + a, f.y - 14); }]); }
  }
  function bossTop() {
    const b = play.boss; for (const f of b.fire) {
      if (f.k === 'ball') { const q = (T * 12 | 0) % 2; box('#ff3b1f', f.x - f.r, f.y - f.r + 2, f.r * 2, f.r * 2 - 4); box('#ff3b1f', f.x - f.r + 2, f.y - f.r, f.r * 2 - 4, f.r * 2); box('#ffb02a', f.x - f.r + 2 + q, f.y - f.r + 2, f.r * 2 - 5, f.r * 2 - 4); box('#fff6c0', f.x - 2, f.y - 2, 3, 3); if (Math.random() < .3) bits.push({x:f.x, y:f.y, vx:0, vy:-15, c:'#ff8a1f', t:.3, s:2}); }
      if (f.k === 'wall') for (let x = 16; x < 304; x += 11) if (x + 9 < f.gap || x > f.gap + f.w) put(Art.icon('flame'), x - 4, f.y - 12 + Math.sin(T * 14 + x) * 2);
      if (f.k === 'bolt') { if (f.t < .95) { if ((T * 12 | 0) % 2) box('#ffe60080', f.x - 1, 0, 3, 192); box('#ffe600', f.x - 10, 186, 20, 3); } else { let x = f.x; for (let y = 0; y < 192; y += 12) { const n = f.x + R(-7, 7); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(n, y + 12); g.stroke(); g.strokeStyle = '#8ad0ff'; g.lineWidth = 2; g.stroke(); x = n; } } }
    }
    if (b.beam > 0) { play.leads.concat(play.tail).forEach((a, j) => World.COLORS.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(a.x + (i - 3) * 2, a.y - 14); g.lineTo(160 + (i - 3) * 3 + Math.sin(T * 20 + i + j) * 3, 50); g.stroke(); })); }
    Art.text(g, b.d.name, 8, 4, '#ffffff', 1); box('#1a1030', 7, 13, b.max * 14 + 2, 8); for (let i = 0; i < b.max; i++) box(i < b.hp ? '#ff3b1f' : '#4a3a5a', 8 + i * 14, 14, 13, 6);
    Art.text(g, 'Shield', 314 - Math.max(36, b.top * 9), 4, '#ffffff', 1); for (let i = 0; i < b.top; i++) { box('#1a1030', 313 - (b.top - i) * 9, 13, 9, 8); box(i < b.shield ? World.COLORS[i % 7] : '#4a3a5a', 314 - (b.top - i) * 9, 14, 7, 6); }
  }
  function bossAsk() {
    const b = play.boss, c = C[S.ch], last = b.hp === 1; Sound.fx('star'); puzzle(Puzzles.fromLadder(S.ch, 'boss', b.max - b.hp), {head:last ? 'THE BIG ONE! The last puzzle before the dragon falls!' : `Solve it to blast ${c.boss.name}!`, boss:true}, () => {
      S.solved++; S.turn = (S.turn + 1) % party().length; save(); play.seat(); hud(); gain(8); let t = 0, hit = false; b.mode = 'cut'; b.beam = 1; Sound.fx('beam');
      b.cut = dt => { t += dt; b.hurt = t > .5 ? 1 : 0; if (t > .5) { shake = 4; if (Math.random() < .5) spark(R(120, 200), R(20, 90), 4); } if (t > .6 && !hit) { hit = true; flash = .9; Sound.fx('roar'); b.hp--; b.shield = Math.min(b.top, b.shield + 1); } if (t > 2) { b.beam = 0; b.hurt = 0; if (b.hp <= 0) return bossWon(); b.n++; b.mode = 'wait'; toast(pick(World.PRAISE)); bossStart(); } };
    });
  }
  function bossLost() {
    const b = play.boss, P = prog(S.ch); b.mode = 'wait'; b.fire = []; play.foes = []; P.tries = (P.tries || 0) + 1; save(); flash = 1; shake = 8; Sound.fx('roar'); Sound.music(null);
    open(el('div', 'win fire', el('h2', '', 'WHOOOOSH!'), el('p', '', `${b.d.name} blew you right out of the cave! Everybody is fine. A bit toasty.`), el('p', '', 'The unicorns are sending you a bigger shield. Ready for a rematch?'), el('div', 'row', party().map(h => heroPic(h))), el('div', 'row', btn('Rematch!', 'btn main', () => { close(); bossRoom(); bossStart(); }), btn('Explore first', 'btn', () => { close(); leaveBoss(); }))));
  }
  function leaveBoss() { const r = World.rooms(S.ch), g0 = Object.values(r).find(x => x.type === 'G'); play.boss = null; scene = null; play.enter(S.ch, g0.id, null); }
  function bossWon() {
    const b = play.boss, P = prog(S.ch), c = C[S.ch], first = S.ch === S.done; let t = 0, k = 0; b.mode = 'cut'; b.fall = .01; Sound.music(null); Sound.fx('roar'); P.won = true; if (first) S.done++; S.stars += 30; save();
    b.cut = dt => { t += dt; b.hurt = 1; b.fall = clamp((t - 1.6) / 2, .01, 1); shake = t < 3.6 ? 5 : 0; if ((k -= dt) < 0 && t < 3.5) { k = .22; Sound.fx('boom'); spark(R(100, 220), R(10, 100), 22, ['#ff5a1f', '#ffd23f', '#ffffff'], 120); } if (t > 3.8 && !b.won) { b.won = true; flash = 1; Sound.music('win'); banner(`${c.boss.name} IS DEFEATED!`, 4); } if (b.won && Math.random() < .25) spark(R(30, 290), R(20, 120), 8); if (t > 6.5) { b.cut = () => {}; if (S.ch === 7) return ending(); talk(c.win, () => wonCard(first)); } };
    play.things.push({t:'none', x:0, y:-50, w:0, h:0});
  }
  function wonCard(first) { const c = C[S.ch]; Sound.fx('good'); open(el('div', 'win', el('h2', '', first ? `${c.word} is back in the rainbow!` : 'Dragon defeated again!'), el('div', 'row', pic(Art.unicorn(c.color)), party().map(h => heroPic(h))), el('p', '', `${c.unicorn} the unicorn is free! You have solved ${S.solved} puzzles together.`), el('p', '', 'Your game is saved. This is a good place to stop for today, or you can sail on.'), el('div', 'row', btn('Sail on', 'btn main', () => { close(); play.boss = null; goDeck(); }), btn('Stop here', 'btn', () => { close(); play.boss = null; title(); })))); }

  // ---------------------------------------------------------------- the beginning and the end
  function prologue(then) {
    let i = 0; Sound.music('title'); const big = C[7].boss;
    scene = {update() {}, draw() { const ev = i >= 4; if (i === 3) { box('#05020c', 0, 0, 320, 192); put(Art.dragon(big, (T * 5 | 0) % 3, true), 86, 8); return; } sky(ev ? 0 : 7, T, ev); if (i === 2) { g.globalAlpha = .6; put(Art.dragon(big, (T * 6 | 0) % 3, false), 190 + Math.sin(T) * 20, -40); g.globalAlpha = 1; } if (ev) for (let k = 0; k < 4; k++) put(Art.foe('cruise', (T * 8 + k | 0) % 2), (T * 30 + k * 84) % 360 - 20, 24 + k * 13 + Math.sin(T * 3 + k) * 5); sea(118, 1, ev); put(Art.ship(1, ev ? 1 : 0), 60 + Math.sin(T * .5) * 14, 44 + Math.round(Math.sin(T * 2) * 1.5)); if (!ev) for (let k = 0; k < 7; k++) { const u = Art.unicorn(World.COLORS[k], (T * 5 + k | 0) % 2); g.drawImage(u, 0, 0, 30, 28, 92 + k * 18 + Math.round(Math.sin(T * .5) * 14), 50, 20, 19); } sea(128, 1.5, ev); }}; hud(); hands();
    talk(World.PROLOGUE, then, n => { i = n; if (n === 3) { Sound.music(null); Sound.fx('roar'); shake = 8; } if (n === 4) Sound.music('ghost'); });
  }
  function ending() {
    play.boss = null; let x = 0; Sound.music('title'); scene = {update(dt) { x += dt; if (Math.random() < .06) { spark(R(30, 290), R(15, 70), 26, [pick(World.COLORS), '#ffffff'], 80, 1); } }, draw() { sky(7, T); sea(112); put(Art.ship(1, 0), 60, 40 + Math.round(Math.sin(T * 2))); box('#e0b070', 0, 138, 320, 54); box('#c89450', 0, 138, 320, 3); const p = party(), line = [...World.COLORS, 'rainbow']; line.forEach((c, i) => { const X = (x * 26 + i * 46) % 400 - 40; put(Art.unicorn(c, (T * 7 + i | 0) % 2), X, 146 - Math.abs(Math.sin(T * 7 + i)) * 3); }); p.forEach((h, i) => { const X = (x * 26 + i * 46 + 22) % 400 - 40; put(Art.hero(h, (T * 3 + i | 0) % 3 ? 'side' : 'down', (T * 7 | 0) % 2), X, 162 - Math.abs(Math.sin(T * 6 + i)) * 5); }); }}; hud(); hands();
    talk(C[7].win, () => { Sound.music('win'); open(el('div', 'win', el('h2', '', 'You saved the rainbow!'), el('div', 'row', party().map(h => heroPic(h))), el('p', '', `${party().map(h => h.name).join(', ')}: you beat all 8 dragons and solved ${S.solved} puzzles together.`), btn('To the parade!', 'btn main', () => { close(); goDeck(); }))); });
  }

  // ---------------------------------------------------------------- puzzles on the screen
  const token = t => t.i ? pic(Art.icon(t.i)) : t === '?' ? el('span', 'q', '?') : el('span', '', t);
  const Q = {now:null};
  function puzzle(p, o, won) {
    const boss = o.boss, lead = order()[0], w = el('div', 'win pz' + (boss ? ' fire' : '')), fb = el('div', 'fb'), hints = el('div', 'hints'), body = el('div'); let n = 0, done = false; fb.setAttribute('aria-live', 'polite'); Sound.music('think');
    const hint = () => { if (n < p.hints.length) { hints.append(el('p', 'pop', p.hints[n++])); Sound.fx('star'); } if (n >= p.hints.length) hb.disabled = true; };
    const hb = btn('Hint', 'btn pink', hint);
    const back = () => { Sound.hush(); Sound.music(play.boss ? (S.ch === 7 ? 'final' : 'boss') : play.theme); };
    const wrong = t => { if (done) return; fb.className = 'fb'; void fb.offsetWidth; fb.className = 'fb shake'; fb.textContent = t || pick(World.RETRY); Sound.fx('miss'); hint(); };
    const right = () => { if (done) return; done = true; Q.now = null; windowKeys = null; Sound.fx('good'); const go = btn('Onward!', 'btn main pop', () => { close(); back(); won(); }); w.append(el('div', 'fb good pop', `${pick(World.PRAISE)} ${p.why}`), el('div', 'row', party().map(h => { const i = heroPic(h); i.className = 'pop'; return i; }), go)); foot.remove(); fb.remove(); hints.remove(); body.inert = true; windowKeys = e => e.code === 'Enter' || e.code === 'Space' ? (go.click(), true) : false; go.scrollIntoView({block:'nearest'}); };
    const note = t => { if (!done) { fb.className = 'fb'; fb.textContent = t; } };
    const foot = el('div', 'row', hb, btn('🔊 Read it', 'btn', () => Sound.say([p.text, ...(p.clues || [])].join('. '))), ...(boss ? [] : [btn('Later', 'btn', () => { Q.now = null; close(); back(); })]));
    w.append(el('div', 'who', heroPic(lead), party().length > 1 ? `${lead.name} has the magic wand. Everybody helps!` : o.head), el('h2', '', boss && o.head.startsWith('THE') ? 'THE BIG ONE: ' + p.title : p.title), el('p', 'ask', p.text));
    if (p.clues) w.append(el('ol', 'clues', p.clues.map(c => el('li', '', c)))); if (p.show) w.append(el('div', 'show', p.show.map(r => el('div', '', r.map(token)))));
    if (p.grid) w.append(el('div', 'grid g3', p.grid.map(v => el('div', 'cell' + (v === '?' ? ' ask1' : ''), String(v)))));
    w.append(body, fb, hints, foot); open(w); Q.now = {p, right, wrong};
    if (p.choices) body.append(el('div', 'row', p.choices.map(c => { const b = btn(c.i ? pic(Art.icon(c.i)) : String(c), 'btn', () => { if (Puzzles.same(c, p.answer)) { b.classList.add('sel'); right(); } else { b.disabled = true; wrong(); } }); if (c.i) b.setAttribute('aria-label', Puzzles.NAME[c.i]); return b; })));
    if (p.pad) { let v = ''; const e = el('div', 'entry', ' '), set = x => { v = x.slice(0, 4); e.textContent = v || ' '; }, check = () => { if (!v) return note('Tap the numbers first.'); if (+v === p.answer) right(); else { wrong(); set(''); } }; body.append(e, el('div', 'keys', [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => btn(String(d), 'btn', () => set(v + d))), (() => { const b = btn('⌫', 'btn', () => set(v.slice(0, -1))); b.setAttribute('aria-label', 'Erase'); return b; })(), btn('OK', 'btn main', check)));
      windowKeys = k => { if (/^\d$/.test(k.key)) set(v + k.key); else if (k.key === 'Backspace') set(v.slice(0, -1)); else if (k.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && over.contains(document.activeElement)) document.activeElement.blur(); check(); } else return false; return true; }; }
    if (p.widget) WIDGET[p.widget](p, body, right, wrong, note);
    if (all.voice) Sound.say(p.text);
  }
  const PAINT = ['', '#ff6b7d', '#ffd91f', '#4fd16a', '#58a9ff'], CREW = {Unicorn:() => Art.icon('unicorn'), Parrot:() => Art.friend('squawk'), Penguin:() => Art.friend('captain'), Llama:() => Art.hero({kind:'llama'}), Octopus:() => Art.pix('octo', 20, 20, p => { p.ell('#b04dff', 10, 8, 6, 6); for (const x of [4, 7, 10, 13]) p.rect('#b04dff', x, 12, 2, 6); p.rect('#ffffff', 7, 6, 2, 3); p.rect('#ffffff', 11, 6, 2, 3); p.rect(Art.INK, 8, 7, 1, 2); p.rect(Art.INK, 11, 7, 1, 2); }), Hamster:() => Art.pix('hams', 20, 20, p => { p.ell('#e9a254', 10, 12, 7, 6); p.ell('#e9a254', 5, 5, 2, 2); p.ell('#e9a254', 15, 5, 2, 2); p.ell('#fff3df', 10, 14, 4, 3.5); p.rect(Art.INK, 7, 9, 1, 2); p.rect(Art.INK, 12, 9, 1, 2); }), Crab:() => Art.friend('crab'), Walrus:() => Art.friend('walrus')};
  const WIDGET = {
    stones(p, b, right, wrong) { const on = new Set(), bs = p.nums.map((n, i) => btn(String(n), 'btn', () => { on.has(i) ? on.delete(i) : on.add(i); bs[i].classList.toggle('sel'); })); b.append(el('div', 'row', bs), btn('Check', 'btn main', () => { const s = [...on].reduce((t, i) => t + p.nums[i], 0); s === p.target ? right() : wrong(on.size ? `That makes ${s}. You need ${p.target}.` : 'Tap some gems first.'); })); },
    bridge(p, b, right, wrong, note) { let i = 0; const walk = el('div', 'row'), row = el('div', 'row'), draw = () => { walk.replaceChildren(...p.steps.map((_, k) => k === i ? heroPic(order()[0]) : el('span', '', k < i ? '🌈' : '▫️'))); if (i === p.steps.length) return right(); row.replaceChildren(...p.steps[i].map(n => { const c = btn(String(n), 'btn', () => { if (p.ok(n)) { Sound.fx('star'); i++; note(''); draw(); } else { Sound.fx('splash'); c.disabled = true; wrong(`Splash! ${n} is not a safe stone. Climb back up and try another!`); } }); return c; })); }; b.append(walk, row); draw(); },
    order(p, b, right, wrong) { const at = p.who.map(() => null), spots = el('div', 'row'), bench = el('div', 'row'), face = (w, f) => { const c = btn([pic(CREW[w]()), w], 'card', f); c.style.width = '108px'; return c; }, draw = () => { spots.replaceChildren(el('span', '', 'Front ▸'), ...at.map((w, i) => w ? face(w, () => { at[i] = null; draw(); }) : el('div', 'card off', `${i + 1}`))); spots.querySelectorAll('div.card').forEach(x => { x.style.width = '108px'; }); bench.replaceChildren(...p.who.filter(w => !at.includes(w)).map(w => face(w, () => { at[at.indexOf(null)] = w; draw(); }))); }; draw(); b.append(spots, bench, btn('Check', 'btn main', () => at.includes(null) ? wrong('Everybody needs a spot in the line.') : at.join() === p.answer.join() ? right() : wrong())); },
    lights(p, b, right) { let on = p.start.slice(); const gr = el('div', 'grid g3'), draw = () => { gr.replaceChildren(...on.map((v, i) => { const c = btn(pic(Art.icon(v ? 'lantern' : 'lanternoff')), 'cell', () => { Puzzles.press(on, i); draw(); if (on.every(Boolean)) right(); }); c.style.background = v ? '#fff3b0' : '#4a4468'; c.setAttribute('aria-label', `Row ${(i / 3 | 0) + 1}, spot ${i % 3 + 1}: ${v ? 'on' : 'off'}`); return c; })); }; draw(); b.append(gr, el('div', 'row', btn('Start over', 'btn', () => { on = p.start.slice(); draw(); }))); },
    hanoi(p, b, right, wrong, note) { let t, from, n; const box = el('div', 'plates'), reset = () => { t = [Array.from({length:p.n}, (_, i) => p.n - i), [], []]; from = -1; n = 0; draw(); }, draw = () => { box.replaceChildren(...t.map((s, i) => { const c = btn(s.slice().reverse().map(d => { const e = el('i'); e.style.width = 26 + d * 17 + '%'; e.style.background = ['', '#ff8fc8', '#ffd91f', '#58c9ff', '#b47aff'][d]; return e; }), 'plate' + (i === from ? ' sel' : ''), () => { if (from < 0) { if (s.length) from = i; } else { const a = t[from], d = a[a.length - 1]; if (from !== i) { if (s.length && s[s.length - 1] < d) note('Wobble! A big layer cannot sit on a small one.'); else { s.push(a.pop()); n++; note(`Moves: ${n}. The fewest possible is ${p.best}.`); } } from = -1; } draw(); if (t[2].length === p.n) right(); }); c.setAttribute('aria-label', ['First', 'Middle', 'Last'][i] + ' plate'); return c; })); }; reset(); b.append(el('p', '', 'Tap a plate to pick up its top layer. Then tap where it goes.'), box, btn('Start over', 'btn', reset)); },
    jugs(p, b, right) { let s = [0, 0]; const bx = el('div', 'jugs'), draw = () => bx.replaceChildren(...[[p.a, s[0]], [p.b, s[1]]].map(([m, v]) => { const j = el('div', 'jug', el('i'), el('span', '', `${v}/${m}`)); j.style.height = 30 + m * 16 + 'px'; j.firstChild.style.height = v / m * 100 + '%'; return j; })), go = m => () => { s = Puzzles.pour(s, m, p.a, p.b); Sound.fx('splash'); draw(); if (s.includes(p.t)) right(); }; draw(); b.append(bx, el('div', 'row', btn(`Fill ${p.a}`, 'btn', go('fillA')), btn(`Empty ${p.a}`, 'btn', go('emptyA')), btn(`Pour ${p.a} → ${p.b}`, 'btn main', go('AtoB'))), el('div', 'row', btn(`Fill ${p.b}`, 'btn', go('fillB')), btn(`Empty ${p.b}`, 'btn', go('emptyB')), btn(`Pour ${p.b} → ${p.a}`, 'btn main', go('BtoA')))); },
    river(p, b, right, wrong, note) { let s, seat; const all3 = ['dragon', 'unicorn', 'cake'], r = el('div', 'river'), who = w => { const c = btn(pic(Art.icon(w)), '', () => { if (seat === w) seat = null; else if (s[w] !== s.boat) return note('The boat is on the other side.'); else seat = w; draw(); }); c.setAttribute('aria-label', w); return c; };
      const reset = () => { s = {boat:0, dragon:0, unicorn:0, cake:0}; seat = null; note(''); draw(); }, draw = () => { const boat = el('div', 'boat', heroPic(order()[0]), seat ? who(seat) : ''); boat.firstChild.className = 'h'; boat.style.transform = `translateX(${s.boat ? 20 : -20}%)`; r.replaceChildren(...[0, 1].map(k => el('div', '', all3.filter(w => s[w] === k && w !== seat).map(who)))); r.insertBefore(el('div', 'water', boat), r.lastChild); };
      const row = () => { const t = {...s, boat:1 - s.boat}; if (seat) t[seat] = t.boat; const bad = Puzzles.riverTrouble(t); if (bad) { Sound.fx('miss'); note(bad + ' Row back quickly and try another way.'); return; } s = t; seat = null; Sound.fx('splash'); note(''); draw(); if (all3.every(w => s[w])) right(); }; reset(); b.append(el('p', '', 'Tap a passenger to put them in the boat.'), r, el('div', 'row', btn('Row across', 'btn main', row), btn('Start over', 'btn', reset))); },
    sudoku(p, b, right, wrong) { const v = p.start.slice(), gr = el('div', 'grid g4'), draw = () => gr.replaceChildren(...v.map((x, i) => { const c = btn(x ? String(x) : '', 'cell' + (p.start[i] ? ' fixed' : ''), () => { if (p.start[i]) return; v[i] = (v[i] + 1) % 5; draw(); if (!v.includes(0) && v.join() === p.answer.join()) right(); }); c.style.background = x ? PAINT[x] : '#fff'; c.setAttribute('aria-label', `Row ${(i / 4 | 0) + 1}, spot ${i % 4 + 1}: ${x || 'empty'}`); return c; })); draw(); b.append(gr, el('div', 'row', btn('Check', 'btn main', () => { const bad = v.filter((x, i) => x && !Puzzles.sudokuFits(v, i, x)).length; if (bad) wrong('Two tiles of the same color can see each other. Find them!'); else wrong('No mistakes so far. Keep going!'); }))); },
    make(p, b, right, wrong, note) { let c, a, o; const row = el('div', 'row'), ops = el('div', 'row'), reset = () => { c = p.cards.slice(); a = -1; o = ''; draw(); }, draw = () => { row.replaceChildren(...c.map((n, i) => btn(String(n), 'btn card2' + (i === a ? ' sel' : ''), () => { if (a < 0 || !o) a = a === i ? -1 : i; else if (i !== a) { const v = Puzzles.calc(c[a], o, n); if (v === null || v < 0) { note(v === null ? `${c[a]} ÷ ${n} does not come out even. Try another way.` : 'That would go below zero. Try another way.'); o = ''; } else { note(`${c[a]} ${o} ${n} = ${v}`); Sound.fx('star'); c = c.filter((_, k) => k !== i && k !== a); c.push(v); a = -1; o = ''; if (c.length === 1) { draw(); if (v === p.target) right(); else { wrong(`You made ${v}. So close to adventure! Try to make ${p.target}.`); reset(); } return; } } } draw(); }))); ops.replaceChildren(...['+', '−', '×', '÷'].map(x => btn(x, 'btn' + (o === x ? ' sel' : ''), () => { if (a < 0) return note('Tap a card first.'); o = x; draw(); }))); }; reset(); b.append(row, ops, btn('Start over', 'btn', reset)); },
    nim(p, b, right, wrong, note) { let n = p.n, mine = true; const fl = el('div', 'flames'), row = el('div', 'row'), count = el('p'), draw = () => { fl.replaceChildren(...Array.from({length:n}, () => pic(Art.icon('flame')))); count.textContent = `${n} flame${n === 1 ? '' : 's'} left`; row.replaceChildren(...[1, 2, 3].map(k => { const c = btn(`Put out ${k}`, 'btn main', () => take(k)); c.disabled = !mine || k > n; return c; })); }, take = k => { n -= k; mine = false; draw(); if (!n) return right(); note('The dragon is thinking…'); setTimeout(() => { if (!b.isConnected) return; const d = Puzzles.nimMove(n); n -= d; mine = true; if (!n) { wrong('The dragon got the last flame! Play again. You can beat it!'); n = p.n; } else note(`The dragon puts out ${d}. Your turn!`); draw(); }, 900); }; draw(); b.append(count, fl, row); },
  };

  // ---------------------------------------------------------------- menus
  function toggles() { const t = (k, on, off) => { const b = btn(all[k] ? on : off, 'btn', () => { all[k] = !all[k]; Sound.on.music = all.music; Sound.on.sound = all.sound; if (!all.voice) Sound.hush(); b.textContent = all[k] ? on : off; save(); }); return b; }; return el('div', 'row', t('music', 'Music: on', 'Music: off'), t('sound', 'Sounds: on', 'Sounds: off'), t('voice', 'Read aloud: on', 'Read aloud: off')); }
  function menu() {
    const fight = play.boss; if (fight && fight.mode === 'cut') return;
    open(el('div', 'win', el('h2', '', 'Taking a break'), el('div', 'row', btn('Keep playing', 'btn main', close), btn('Who is playing?', 'btn', () => { if (fight) return toast('Finish the fight or leave it first.'); who(() => { close(); play.seat(); play.place([play.leads[0].x, play.leads[0].y]); hud(); save(); }); })), toggles(),
      el('div', 'row', ...(fight ? [btn('Leave the fight', 'btn', () => { close(); leaveBoss(); })] : play.deck ? [] : [btn('Back to the ship', 'btn', () => { close(); goDeck(); })]), btn('How to play', 'btn', () => help(menu)), btn('Save and quit', 'btn', () => { save(); close(); play.boss = null; title(); })), el('p', '', 'The game saves by itself, too.')));
  }
  function help(back) {
    open(el('div', 'win', el('h2', '', 'How to play'), el('ol', 'left', ['Dragons stole the unicorns, the rainbow and a cruise ship. Get them all back!', 'On an iPad, slide your thumb to walk and tap the star button to shoot stars or talk. On a computer, use the arrow keys and the space bar.', 'With two heroes walking at once, one uses the left side of the iPad and one the right side. On a computer: W A S D and space, and the arrow keys and Enter.', 'In each land, find 3 rainbow crystals. Then open the big gate and face the dragon.', 'Everybody solves the puzzles together. After each puzzle, somebody new leads. Tap a face at the top to change the leader.', 'A wrong answer never costs anything. You get a hint and try again.', 'In a dragon fight, dodge the fire and grab the crystal. If your shield runs out, you can have a rematch right away with a bigger shield.', 'Find three lost things for the friend in each land to win a silly hat.'].map(t => el('li', '', t))), btn('Got it', 'btn main', () => back ? back() : close())));
  }
  function confirmBox(t, yes, f, no) { open(el('div', 'win', el('p', '', t), el('div', 'row', btn(yes, 'btn', f), btn('Keep it', 'btn main', no)))); }

  // Who is playing today? 1 to 5 of up to 8 heroes
  function who(done, cancel) {
    const w = el('div', 'win'), draw = () => {
      const n = party().length; w.replaceChildren(el('h2', '', 'Who is playing today?'), el('p', '', S.roster.length ? 'Tap a hero to join in or sit out. 1 to 5 can play.' : 'Add a hero for everybody who wants to play.'),
        el('div', 'cards', S.roster.map((h, i) => { const on = S.active.includes(i), c = btn([heroPic(h), h.name], 'card' + (on ? ' sel' : ' off'), () => { if (on) S.active = S.active.filter(x => x !== i); else if (n >= 5) return toast('Five heroes at a time. Somebody can sit out first.'); else S.active.push(i); S.turn = 0; draw(); }); c.setAttribute('aria-pressed', on); const e = btn('Change', 'small', () => edit(i, draw2)); return el('div', '', c, e); }), ...(S.roster.length < 8 ? [btn([pic(Art.icon('heart')), '+ Add a hero'], 'card', () => edit(-1, draw2))] : [])));
      w.querySelectorAll('.cards>div>.card').forEach(c => { c.style.width = '100%'; });
      if (n > 1) w.append(el('p', '', 'How do you want to walk?'), el('div', 'row', btn('One leads, take turns', 'btn' + (S.duo ? '' : ' sel'), () => { S.duo = false; draw(); }), btn('Two walk at once', 'btn' + (S.duo ? ' sel' : ''), () => { S.duo = true; draw(); })));
      const go = btn('Ready!', 'btn main', () => { S.turn = S.turn % n; done(); }); go.disabled = !n; w.append(el('div', 'row', go, ...(cancel ? [btn('Back', 'btn', cancel)] : [])));
    }, draw2 = () => { open(w); draw(); }; draw2();
  }
  function known() { try { return (JSON.parse(localStorage.getItem('edugames.players')) || {}).list.filter(p => p && p.name && !p.hidden).map(p => String(p.name)); } catch (e) { return []; } }
  function edit(i, back) {
    const h = i < 0 ? {name:'', kind:'princess', look:{skin:Math.random() * 6 | 0, hair:Math.random() * 10 | 0, dress:S.roster.length % 8, style:S.roster.length % 5}, hat:''} : JSON.parse(JSON.stringify(S.roster[i])); if (!h.look) h.look = {skin:0, hair:0, dress:0, style:0};
    const name = el('input'); name.maxLength = 14; name.value = h.name; name.placeholder = 'Name'; name.setAttribute('aria-label', 'Name'); name.autocomplete = 'off'; name.oninput = () => { h.name = name.value; };
    const big = el('div', 'big'), opts = el('div'), w = el('div', 'win', el('h2', '', i < 0 ? 'A new hero' : 'Change this hero'), el('div', 'edit', big, el('div', '', name, opts)));
    const sw = (k, list, f) => el('div', 'sw', list.map((v, n) => { const b = btn('', h.look[k] === n ? 'sel' : '', () => { h.look[k] = n; draw(); }); b.setAttribute('aria-label', `${k} ${n + 1}`); f(b, v, n); return b; })), color = (b, v) => { b.style.background = v; };
    const draw = () => { const f = World.FUNNY[h.kind]; big.replaceChildren(heroPic(h), el('div', '', f ? f.name : 'Princess'), el('small', '', f ? f.about : 'Brave, clever and sparkly.'));
      opts.replaceChildren(el('div', 'sw', ['princess', ...Object.keys(World.FUNNY)].map(k => { const b = btn(heroPic({kind:k, look:h.look}), h.kind === k ? 'sel' : '', () => { const old = World.FUNNY[h.kind]; h.kind = k; if (!name.value.trim() || (old && name.value === short(old))) name.value = h.name = World.FUNNY[k] ? short(World.FUNNY[k]) : ''; draw(); }); b.style.height = '58px'; b.setAttribute('aria-label', k === 'princess' ? 'Princess' : World.FUNNY[k].name); return b; })));
      if (!f) opts.append('Hair', sw('style', Art.STYLES, (b, v, n) => { b.append(heroPic({kind:'princess', look:{...h.look, style:n}})); }), sw('hair', Art.HAIR, color), 'Skin', sw('skin', Art.SKIN, color), 'Dress', sw('dress', Art.DRESS, color)); };
    const names = i < 0 ? known().filter(n => !S.roster.some(r => r.name === n)) : []; if (names.length) name.after(el('div', 'row', names.map(n => btn(n, 'small', () => { name.value = h.name = n.slice(0, 14); }))));
    const ok = () => { h.name = name.value.trim(); if (!h.name) { name.focus(); return toast('Every hero needs a name.'); } if (S.roster.some((r, k) => k !== i && r.name.toLowerCase() === h.name.toLowerCase())) return toast('Somebody already has that name.'); if (i < 0) { S.roster.push(h); if (S.active.length < 5) S.active.push(S.roster.length - 1); } else S.roster[i] = h; if (slot >= 0 && all.slots[slot]) save(); back(); };
    w.append(el('div', 'row', btn('Done', 'btn main', ok), btn('Back', 'btn', back), ...(i >= 0 && S.roster.length > 1 ? [btn('Remove', 'btn', () => confirmBox(`Remove ${S.roster[i].name}? The adventure stays.`, 'Remove', () => { S.roster.splice(i, 1); S.active = S.active.filter(x => x !== i).map(x => x > i ? x - 1 : x); if (!S.active.length) S.active = [0]; S.turn = 0; save(); back(); }, back))] : []))); draw(); open(w);
  }
  const short = f => f.name.slice(0, 14);

  function title() {
    S = null; slot = -1; bits = []; Sound.music('title'); $('#banner').hidden = true;
    scene = {update() {}, draw() { sky(7, T); g.globalAlpha = .9; put(Art.dragon(C[((T / 7) | 0) % 8].boss, [0, 1, 2, 1][(T * 5 | 0) % 4], (T % 7) > 5), 86 + Math.sin(T * .7) * 30, 34 + Math.sin(T * 1.7) * 5); g.globalAlpha = 1; sea(122); const x = (T * 16) % 440 - 100; put(Art.ship(0, 0), x, 86 + Math.round(Math.sin(T * 3) * 2)); World.COLORS.slice(0, 3).forEach((c, i) => g.drawImage(Art.unicorn(c, (T * 6 + i | 0) % 2), x + 20 + i * 15, 92 + Math.round(Math.sin(T * 3) * 2), 18, 17)); sea(134, 2); Art.text(g, 'DRAGON', 160, 6, i => (T * 4 | 0) % 12 === i ? '#ffffff' : '#ffd23f', 4, true); Art.text(g, 'CRUISE', 160, 40, '#ffffff', 3, true); }}; hud(); hands();
    const has = all.slots.some(Boolean); open(el('div', 'win title', el('div', 'row', btn(has ? 'Play' : 'New adventure', 'btn main', () => has ? slots() : start(0)), btn('How to play', 'btn', () => help(title)), (() => { const a = el('a', 'btn', 'All games'); a.href = '../'; if (navigator.onLine === false) a.hidden = true; return a; })()), toggles()), true);
  }
  function slots() { open(el('div', 'win', el('h2', '', 'Your adventures'), el('div', 'cards', all.slots.map((s, i) => s ? el('div', '', (() => { const c = btn([el('div', 'row', s.active.slice(0, 5).map(k => s.roster[k]).filter(Boolean).map(h => { const m = heroPic(h); m.style.height = '46px'; m.style.margin = '0'; return m; })), s.done > 7 ? 'The rainbow is saved!' : `Chapter ${s.done + 1}: ${C[s.done].name}`, el('small', '', `${s.solved} puzzles solved`)], 'card', () => resume(i)); c.style.width = '100%'; return c; })(), btn('Erase', 'small', () => confirmBox(`Erase this adventure with ${s.roster.map(h => h.name).join(', ')}? It cannot come back.`, 'Erase it', () => { all.slots[i] = null; save(); slots(); }, slots))) : btn('+ New adventure', 'card', () => start(i)))), btn('Back', 'btn', title))); }
  function start(i) { slot = -1; S = fresh(); const s = S; who(() => { S = s; slot = i; save(); close(); prologue(() => goDeckFirst()); }, title); }
  const goDeckFirst = () => { S.seenStart = true; save(); goDeck(true); };
  function resume(i) { slot = i; S = all.slots[i]; who(() => { save(); close(); if (!S.seenStart) return prologue(goDeckFirst); const P = S.prog[S.ch], rooms = World.rooms(S.ch); if (P && P.room && rooms[P.room] && !P.won && S.ch <= S.done) play.enter(S.ch, P.room, null); else goDeck(); }, () => { title(); }); }

  load(); fit(); title(); requestAnimationFrame(frame);
  addEventListener('pagehide', () => { if (S && slot >= 0) save(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.DragonCruise = {play, Q, bossIntro, get S() { return S; }, get scene() { return scene === play ? 'play' : scene ? 'cut' : ''; }, puzzle};   // for the browser test only
})();

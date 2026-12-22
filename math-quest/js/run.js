/* Math Quest — Adventure Run: an original side-scrolling run-and-jump level for each world.
 * Run, jump over gaps, collect coins, stomp critters, and jump up into the block with the right
 * answer to open each crystal gate. At the end, answer 3 questions to defeat the world's boss.
 * Everything is drawn with simple shapes and emoji, so it works offline on any device. */
(function () {
  'use strict';
  const MQ = (window.MQ = window.MQ || {});

  const H = 12, GROUND = 10;                         // world is 12 tiles tall; ground surface at row 10
  const GRAV = 40, JUMP = 15.6, SPEED = 6.6, MAXFALL = 22;
  const PW = 0.74, PH = 0.9;                         // player size (tiles)
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻' };

  // ---------------- answers as short labels ----------------
  function plainText(html) {
    return String(html)
      .replace(/<span class="frac"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, '$1/$2')
      .replace(/<sup>(.*?)<\/sup>/g, (m, e) => e.replace(/<[^>]+>/g, '').split('').map((c) => SUP[c] || c).join(''))
      .replace(/&#8239;/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
  }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
  const fmtNum = (v, money) => { if (money) return (v < 0 ? '−$' : '$') + Math.abs(v).toFixed(2); const s = Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 6 }); return v < 0 ? '−' + s : s; };
  const fracLabel = (n, d) => { const g = gcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? fmtNum(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; };
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /** Build 4 answer labels (1 correct) for any question. Returns null if they'd be too long for a block. */
  function makeChoices(q) {
    const a = q.a;
    let labels, correct;
    if (a.kind === 'choice') {
      labels = a.choices.map(plainText); correct = a.correct;
      if (labels.length > 4) { // only 4 blocks fit: keep the right answer plus 3 others, in their original order
        const keep = new Set([correct, ...shuffle(labels.map((_, i) => i).filter((i) => i !== correct)).slice(0, 3)]);
        const right = labels[correct]; labels = labels.filter((_, i) => keep.has(i)); correct = labels.indexOf(right);
      }
    } else if (a.kind === 'num') {
      const v = a.value, dec = (String(v).split('.')[1] || '').length, step = dec ? Math.pow(10, -dec) : 1;
      const cands = [v + step, v - step, v + 10 * step, v - 10 * step, v * 10, v / 10, v + 2 * step, -v, Math.round(v * 1.5), v + 100 * step]
        .map((x) => Number(x.toFixed(Math.max(dec, 2) + 2)))
        .filter((x) => Math.abs(x - v) > 1e-9 && (v < 0 || x >= 0) && Number.isFinite(x));
      if (v >= 10 && Number.isInteger(v)) { const s = String(v), sw = s.length > 1 ? s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1) : s; if (+sw !== v) cands.unshift(+sw); }
      const right = fmtNum(v, a.money), seen = new Set([right]), wrong = [];
      for (const x of shuffle(cands.slice(0, 6)).concat(cands)) { const t = fmtNum(x, a.money); if (!seen.has(t)) { seen.add(t); wrong.push(t); } if (wrong.length === 3) break; }
      labels = shuffle([right, ...wrong]); correct = labels.indexOf(right);
    } else {
      const n = a.n, d = a.d, right = fracLabel(n, d), seen = new Set([right]), wrong = [];
      const val = n / d;
      const cands = [[n + d, d], [n - d, d], [n + 1, d], [n - 1, d], [n, d + 1], [d, n], [n * 2, d], [n, d * 2], [n + 2, d]];
      for (const [x, y] of shuffle(cands.slice(0, 5)).concat(cands)) {
        if (!y || (x === 0 && val !== 0) || Math.abs(x / y - val) < 1e-9) continue;
        const t = fracLabel(x, y); if (!seen.has(t)) { seen.add(t); wrong.push(t); } if (wrong.length === 3) break;
      }
      labels = shuffle([right, ...wrong]); correct = labels.indexOf(right);
    }
    if (labels.length < 2 || labels.some((l) => l.length > 18 || !l)) return null;
    return { labels, correct };
  }

  // ---------------- level generation ----------------
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  function buildLevel(nGates) {
    const solid = new Map(); // "x,y" -> 'g' ground | 'p' platform | {block} | {barrier}
    const coins = [], enemies = [], gates = [];
    const k = (x, y) => x + ',' + y;
    const ground = (x0, x1, top = GROUND) => { for (let x = x0; x < x1; x++) for (let y = top; y < H; y++) solid.set(k(x, y), 'g'); };
    const coinRow = (x0, x1, y) => { for (let x = x0; x < x1; x++) coins.push({ x: x + 0.5, y: y + 0.5, got: false }); };
    let x = 0;
    ground(0, 12); coinRow(5, 9, 8); x = 12;
    const patterns = ['gap', 'stairs', 'platform', 'enemy', 'pillar', 'coins', 'gap', 'enemy'];
    const gateAt = (kind) => {
      const g = { kind, x0: x, blocks: [], barrierX: x + 14, open: false, q: null, round: 0 };
      ground(x, x + 15);
      for (let i = 0; i < 4; i++) { const b = { x: x + 1 + i * 3, y: 6, w: 2, idx: i, gate: g, bump: 0, state: 'idle' }; g.blocks.push(b); solid.set(k(b.x, b.y), b); solid.set(k(b.x + 1, b.y), b); }
      for (let y = 0; y < GROUND; y++) solid.set(k(g.barrierX, y), { barrier: g });
      gates.push(g); x += 15; return g;
    };
    for (let gi = 0; gi < nGates; gi++) {
      for (let s = 0; s < 2; s++) {
        const p = patterns[R(0, patterns.length - 1)];
        if (p === 'gap') { const w = R(2, 3); for (let i = 0; i < w; i++) coins.push({ x: x + i + 0.5, y: 7.2 - (i === Math.floor(w / 2) ? 0.6 : 0), got: false }); x += w; ground(x, x + 5); x += 5; }
        else if (p === 'stairs') { ground(x, x + 9); [1, 2, 3].forEach((h, i) => { for (let j = 0; j < h; j++) solid.set(k(x + 2 + i, GROUND - 1 - j), 'g'); }); coinRow(x + 2, x + 5, 5.5); x += 9; }
        else if (p === 'platform') { ground(x, x + 2); for (let i = 3; i < 6; i++) solid.set(k(x + i, 8), 'p'); coinRow(x + 3, x + 6, 7); ground(x + 8, x + 12); x += 12; }
        else if (p === 'enemy') { ground(x, x + 10); enemies.push({ x: x + 6, y: GROUND - 0.8, x0: x + 2, x1: x + 9, vx: -1.6, alive: true, squash: 0 }); coinRow(x + 3, x + 7, 7); x += 10; }
        else if (p === 'pillar') { ground(x, x + 8); solid.set(k(x + 4, GROUND - 1), 'g'); solid.set(k(x + 4, GROUND - 2), 'g'); coins.push({ x: x + 4.5, y: 6.5, got: false }); x += 8; }
        else { ground(x, x + 7); coinRow(x + 1, x + 6, 8); x += 7; }
      }
      gateAt('gate');
    }
    ground(x, x + 4); x += 4;
    const boss = gateAt('boss');
    boss.bossX = boss.barrierX + 3;
    ground(x, x + 12); coinRow(x + 1, x + 5, 8);
    const flagX = x + 8;
    x += 12;
    return { solid, coins, enemies, gates, flagX, width: x, k };
  }

  // ---------------- the game ----------------
  const PALETTE = {
    'theme-reef': ['#7ee8ff', '#2b9bd9', '#f2d38a', '#ff8fbf'], 'theme-unicorn': ['#ffd6f5', '#c9f5e6', '#b98cff', '#7ee8a1'],
    'theme-castle': ['#ffb6de', '#9b6bd9', '#8a6bbf', '#ffd84a'], 'theme-dojo': ['#fff1dc', '#ff9a6b', '#8b5a3c', '#e8483f'],
    'theme-star': ['#4b37b0', '#120a35', '#4b3bff', '#ffd75e'], 'theme-mermaid': ['#3fd5c8', '#3a8fd6', '#f2d38a', '#8ae0ff'],
    'theme-puppy': ['#fff6c9', '#9ee493', '#a0703c', '#5fcf5f'], 'theme-space': ['#0f2027', '#2c5364', '#556b7d', '#9ad0ff'],
    'theme-dino': ['#e3fc9d', '#5fae5f', '#7a5230', '#5fcf5f'],
    'theme-fairy': ['#fff0fb', '#c8f7c5', '#8fd17a', '#ff9ed8'], 'theme-ice': ['#e8f7ff', '#8ccfff', '#5f9fd6', '#ffffff'],
    'theme-market': ['#fff4d6', '#ffc6a8', '#c98b5a', '#ff6f91'], 'theme-puzzle': ['#e6dcff', '#7c5cff', '#5b3fb8', '#ffd84a'],
    'theme-lab': ['#1b1b3a', '#3a2c7a', '#4b5f7a', '#4dfff3'], 'theme-summit': ['#cfefff', '#7fb8e6', '#7d8a99', '#ffffff'],
  };

  /** Start a run inside `root`. opts: theme, avatar, enemy, deco[], boss{emoji,name}, nGates, nextQuestion(stage) -> {q, labels, correct},
   *  sfx{}, onAnswer(ok, q), onEnd({won, coins, correct, wrong, ms}). Returns { stop() }. */
  function start(root, opts) {
    const L = buildLevel(opts.nGates || 6);
    const pal = PALETTE[opts.theme] || ['#9fd8ff', '#e4d4ff', '#a07ad9', '#7ee8a1'];
    root.innerHTML = `<div class="run-wrap">
      <div class="run-hud"><span id="run-hearts"></span><span id="run-coins"></span><span id="run-prog"></span></div>
      <div class="run-q" id="run-q">🏃 Run to the right! Jump up into the block with the right answer to open each crystal gate.</div>
      <canvas class="run-canvas" id="run-canvas"></canvas>
      <div class="run-pad"><button class="run-btn" data-run="left" aria-label="Left">◀</button><button class="run-btn" data-run="right" aria-label="Right">▶</button><span class="run-spacer"></span><button class="run-btn jump" data-run="jump" aria-label="Jump">⤒ Jump</button></div>
    </div>`;
    const canvas = root.querySelector('#run-canvas'), ctx = canvas.getContext('2d');
    const qEl = root.querySelector('#run-q'), heartsEl = root.querySelector('#run-hearts'), coinsEl = root.querySelector('#run-coins'), progEl = root.querySelector('#run-prog');
    const S = { hearts: 5, maxHearts: 5, falls: 0, hits: 0, coins: 0, correct: 0, wrong: 0, t0: performance.now(), over: false, gateIdx: 0, msgUntil: 0, bossHp: 3, bossHit: 0 };
    const P = { x: 2, y: GROUND - PH, vx: 0, vy: 0, onGround: false, face: 1, inv: 0, squash: 0, cp: 2 };
    const input = { left: false, right: false, jump: false, jumpHeld: false };
    let scale = 40, viewW = 20, dpr = 1, raf = 0, last = performance.now(), stopped = false;

    function resize() {
      dpr = window.devicePixelRatio || 1;
      const w = root.clientWidth || 800, h = Math.max(260, Math.min(window.innerHeight * 0.58, w * 0.62));
      canvas.style.height = h + 'px'; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      scale = h / H; viewW = w / scale;
    }
    resize();
    const hud = () => {
      heartsEl.textContent = '❤️'.repeat(S.hearts) + '🤍'.repeat(Math.max(0, S.maxHearts - S.hearts));
      coinsEl.textContent = '🪙 ' + S.coins;
      progEl.textContent = S.gateIdx < L.gates.length - 1 ? `Gate ${Math.min(S.gateIdx + 1, L.gates.length - 1)} of ${L.gates.length - 1}` : `Boss: ${'💥'.repeat(3 - S.bossHp)}${'🛡️'.repeat(S.bossHp)}`;
    };
    hud();
    const say = (html, cls) => { qEl.innerHTML = html; qEl.className = 'run-q ' + (cls || ''); };

    // ---- questions at gates ----
    function askGate(g) {
      const stage = g.kind === 'boss' ? 'boss' : L.gates.indexOf(g);
      const item = opts.nextQuestion(stage);
      g.q = item; g.tries = 0;
      g.blocks.forEach((b, i) => { b.label = item.labels[i]; b.state = i < item.labels.length ? 'idle' : 'off'; });
      say(`${g.kind === 'boss' ? `${opts.boss.emoji} <b>${opts.boss.name}:</b> ` : '🔮 '}${item.q.q}`, g.kind === 'boss' ? 'boss' : '');
    }
    function hitBlock(b) {
      const g = b.gate;
      if (!g.q || b.state === 'off' || b.state === 'wrong' || g.open) return;
      b.bump = 0.25;
      if (b.idx === g.q.correct) {
        b.state = 'right'; S.correct++; S.coins += 3; opts.sfx.good(); opts.onAnswer(true, g.q.q);
        if (g.kind === 'boss') {
          S.bossHp--; S.bossHit = 0.6; opts.sfx.hit();
          if (S.bossHp <= 0) { openGate(g); say(`💥 You defeated <b>${opts.boss.name}</b>! Run to the flag! 🏁`, 'good'); }
          else { say(`💥 Hit! ${S.bossHp} more to go…`, 'good'); setTimeout(() => { if (!stopped) askGate(g); }, 900); }
        } else { openGate(g); say(`✅ Correct! The gate is open. Keep running! ${g.q.q.explain ? `<small>${g.q.q.explain}</small>` : ''}`, 'good'); }
      } else {
        b.state = 'wrong'; S.wrong++; g.tries++; opts.sfx.bad(); opts.onAnswer(false, g.q.q);
        // first miss at a gate costs coins; a second miss costs a heart
        if (g.tries === 1) S.coins = Math.max(0, S.coins - 3); else hurt(true);
        const right = g.blocks[g.q.correct];
        if (g.tries >= 2) { right.state = 'glow'; say(`The answer is <b>${g.q.labels[g.q.correct]}</b>. Jump into the glowing block! <small>${g.q.q.explain || ''}</small>`, 'bad'); }
        else say(`❌ Not that one! <b>−3 🪙</b> 💡 ${g.q.q.hint || 'Try again.'}`, 'bad');
      }
      hud();
    }
    function openGate(g) {
      g.open = true; g.fade = 1;
      for (let y = 0; y < GROUND; y++) L.solid.delete(L.k(g.barrierX, y));
      if (g.kind !== 'boss') S.gateIdx = L.gates.indexOf(g) + 1;
      P.cp = g.barrierX - 1.5; // respawn on solid ground just inside this gate
    }
    function hurt(fromAnswer) {
      if (!fromAnswer && P.inv > 0) return;
      S.hearts--; P.inv = 1.6; hud();
      if (!fromAnswer) opts.sfx.bad();
      if (S.hearts <= 0) end(false);
    }
    function end(won) {
      if (S.over) return; S.over = true;
      if (won) { opts.sfx.win(); say('🏁 You finished the Adventure Run!', 'good'); }
      else say('💔 Out of hearts! Practice and try again.', 'bad');
      setTimeout(() => { if (!stopped) opts.onEnd({ won, coins: S.coins, correct: S.correct, wrong: S.wrong, ms: performance.now() - S.t0 }); }, won ? 1200 : 1500);
    }

    // ---- physics ----
    const solidAt = (x, y) => { if (y < 0) return null; return L.solid.get(L.k(Math.floor(x), Math.floor(y))) || null; };
    function moveX(dt) {
      P.x += P.vx * dt;
      const y0 = Math.floor(P.y + 0.02), y1 = Math.floor(P.y + PH - 0.02);
      for (let y = y0; y <= y1; y++) {
        if (P.vx > 0 && solidAt(P.x + PW, y)) { P.x = Math.floor(P.x + PW) - PW - 0.001; P.vx = 0; }
        if (P.vx < 0 && solidAt(P.x, y)) { P.x = Math.floor(P.x) + 1.001; P.vx = 0; }
      }
      if (P.x < 0) P.x = 0;
    }
    function moveY(dt) {
      P.y += P.vy * dt; P.onGround = false;
      const x0 = Math.floor(P.x + 0.05), x1 = Math.floor(P.x + PW - 0.05);
      if (P.vy >= 0) {
        for (let x = x0; x <= x1; x++) { const t = solidAt(x + 0.5, P.y + PH); if (t) { P.y = Math.floor(P.y + PH) - PH; if (P.vy > 6) P.squash = 0.15; P.vy = 0; P.onGround = true; break; } }
      } else {
        // head bump: pick the block most under the player's middle
        let hit = null;
        for (let x = x0; x <= x1; x++) { const t = solidAt(x + 0.5, P.y); if (t) { if (!hit || Math.abs(x + 0.5 - (P.x + PW / 2)) < Math.abs(hit.x - (P.x + PW / 2))) hit = { t, x: x + 0.5 }; } }
        if (hit) { P.y = Math.floor(P.y) + 1; P.vy = 0; if (hit.t.gate) hitBlock(hit.t); }
      }
    }
    function update(dt) {
      if (S.over) return;
      const want = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      P.vx = want * SPEED; if (want) P.face = want;
      if (input.jump && P.onGround) { P.vy = -JUMP; P.onGround = false; opts.sfx.jump(); }
      input.jump = false;
      if (!input.jumpHeld && P.vy < -6) P.vy = -6; // short hop when jump is released early
      P.vy = Math.min(MAXFALL, P.vy + GRAV * dt);
      moveX(dt); moveY(dt);
      if (P.inv > 0) P.inv -= dt;
      if (P.squash > 0) P.squash -= dt;
      // fell into a gap
      if (P.y > H + 1) { S.falls++; P.inv = 0; hurt(false); if (S.over) return; P.x = P.cp; P.y = GROUND - PH - 0.5; P.vy = 0; P.inv = 1.6; say('😮 Oops! Back to the last checkpoint.', 'bad'); }
      // coins
      for (const c of L.coins) if (!c.got && Math.abs(c.x - (P.x + PW / 2)) < 0.55 && Math.abs(c.y - (P.y + PH / 2)) < 0.7) { c.got = true; S.coins++; opts.sfx.coin(); hud(); }
      // critters
      for (const e of L.enemies) {
        if (!e.alive) { if (e.squash > 0) e.squash -= dt; continue; }
        e.x += e.vx * dt; if (e.x < e.x0 || e.x > e.x1) { e.vx = -e.vx; e.x = Math.max(e.x0, Math.min(e.x1, e.x)); }
        const ox = Math.abs(e.x + 0.4 - (P.x + PW / 2)) < 0.65, oy = P.y + PH > e.y + 0.1 && P.y < e.y + 0.8;
        if (ox && oy) {
          if (P.vy > 0 && P.y + PH < e.y + 0.55) { e.alive = false; e.squash = 0.4; P.vy = -JUMP * 0.62; S.coins += 2; opts.sfx.hit(); hud(); }
          else if (P.inv <= 0) { S.hits++; hurt(false); }
        }
      }
      // arriving at a gate shows its question
      for (const g of L.gates) if (!g.q && P.x > g.x0 - 3) { askGate(g); if (g.kind !== 'boss') S.gateIdx = L.gates.indexOf(g); hud(); }
      for (const g of L.gates) { if (g.fade > 0) g.fade -= dt * 1.5; g.blocks.forEach((b) => { if (b.bump > 0) b.bump -= dt; }); }
      if (S.bossHit > 0) S.bossHit -= dt;
      if (P.x > L.flagX - 0.5) end(true);
    }

    // ---- drawing ----
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function emoji(ch, x, y, size, flip, sy) {
      ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); if (sy) ctx.scale(1, sy);
      ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, 0); ctx.restore();
    }
    function draw(time) {
      const w = canvas.width / dpr, h = canvas.height / dpr, s = scale;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cam = Math.max(0, Math.min(L.width - viewW, P.x - viewW * 0.35));
      const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, pal[0]); sky.addColorStop(1, pal[1]);
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      // far decorations (parallax)
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 30; i++) { const dx = (i * 7.3 - cam * 0.3) * s, dy = (1.2 + (i * 37 % 50) / 10) * s; if (dx > -60 && dx < w + 60) emoji(opts.deco[i % opts.deco.length], dx, dy, s * (0.8 + (i % 3) * 0.3)); }
      ctx.globalAlpha = 1;
      const x0 = Math.floor(cam) - 1, x1 = Math.ceil(cam + viewW) + 1;
      // tiles
      for (let x = x0; x <= x1; x++) for (let y = 0; y < H; y++) {
        const t = L.solid.get(L.k(x, y)); if (!t) continue;
        const px = (x - cam) * s, py = y * s;
        if (t === 'g' || t === 'p') {
          ctx.fillStyle = pal[2]; ctx.fillRect(px, py, s + 1, s + 1);
          if (!L.solid.get(L.k(x, y - 1))) { ctx.fillStyle = pal[3]; rr(px, py, s + 1, s * 0.28, s * 0.12); ctx.fill(); }
          if (t === 'p') { ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.strokeRect(px + 1, py + 1, s - 2, s - 2); }
        } else if (t.barrier) {
          ctx.fillStyle = 'rgba(166,108,255,.55)'; ctx.fillRect(px + s * 0.15, py, s * 0.7, s + 1);
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px + s * 0.25, py, s * 0.12, s + 1);
          if (y === 5) emoji('🔒', px + s / 2, py + s / 2, s * 0.7);
        }
      }
      // opening gates fade away
      for (const g of L.gates) if (g.fade > 0) { ctx.globalAlpha = g.fade; ctx.fillStyle = 'rgba(166,108,255,.55)'; ctx.fillRect((g.barrierX - cam) * s + s * 0.15, 0, s * 0.7, GROUND * s); ctx.globalAlpha = 1; }
      // answer blocks
      for (const g of L.gates) for (const b of g.blocks) {
        if (b.x + 2 < x0 || b.x > x1 || b.state === 'off') continue;
        const px = (b.x - cam) * s, py = (b.y - (b.bump > 0 ? Math.sin(b.bump * 12) * 0.25 : 0)) * s;
        const col = b.state === 'right' ? '#2ecc71' : b.state === 'wrong' ? '#c9c2d6' : b.state === 'glow' ? '#fff3a0' : '#ffcf3f';
        ctx.fillStyle = col; rr(px + 2, py + 2, b.w * s - 4, s - 4, s * 0.18); ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = b.state === 'glow' ? '#ff9a1a' : 'rgba(120,70,0,.55)'; ctx.stroke();
        let label = g.q ? b.label : '?';
        if (b.state === 'wrong') label = '✖';
        ctx.fillStyle = '#3a1f5c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let fs = s * 0.5; ctx.font = `700 ${fs}px Fredoka, sans-serif`;
        while (ctx.measureText(label).width > b.w * s - 12 && fs > 9) { fs -= 1; ctx.font = `700 ${fs}px Fredoka, sans-serif`; }
        ctx.fillText(label, px + (b.w * s) / 2, py + s / 2 + 1);
      }
      // coins
      for (const c of L.coins) {
        if (c.got || c.x < x0 || c.x > x1) continue;
        const px = (c.x - cam) * s, py = c.y * s + Math.sin(time / 300 + c.x) * 2, sx = Math.abs(Math.cos(time / 250 + c.x));
        ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.ellipse(px, py, s * 0.3 * Math.max(0.25, sx), s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e59b00'; ctx.lineWidth = 2; ctx.stroke();
      }
      // critters
      for (const e of L.enemies) {
        if (e.x < x0 - 1 || e.x > x1) continue;
        if (!e.alive && e.squash <= 0) continue;
        emoji(opts.enemy, (e.x + 0.4 - cam) * s, (e.y + 0.45) * s + (e.alive ? 0 : s * 0.3), s * 0.9, e.vx > 0, e.alive ? 1 : 0.35);
      }
      // boss
      const bg = L.gates[L.gates.length - 1];
      if (bg.bossX > x0 - 3 && bg.bossX < x1 + 3) {
        const bx = (bg.bossX - cam) * s, by = (GROUND - 1.4) * s + Math.sin(time / 280) * 6;
        if (S.bossHp > 0) {
          ctx.globalAlpha = S.bossHit > 0 && Math.floor(time / 80) % 2 ? 0.4 : 1;
          emoji(opts.boss.emoji, bx, by, s * 2.4);
          ctx.globalAlpha = 1;
          emoji('❤️'.repeat(S.bossHp), bx, by - s * 1.6, s * 0.5);
        } else emoji('💫', bx, by, s * 1.4);
      }
      // finish flag
      const fx = (L.flagX - cam) * s;
      if (fx > -s && fx < w + s) { ctx.fillStyle = '#ffffff'; ctx.fillRect(fx, (GROUND - 6) * s, s * 0.12, 6 * s); emoji('🏁', fx + s * 0.55, (GROUND - 5.6) * s, s * 1.1); emoji('🏰', fx + s * 2.5, (GROUND - 1.1) * s, s * 2.2); }
      // player
      if (!(P.inv > 0 && Math.floor(time / 90) % 2)) {
        const sq = P.squash > 0 ? 1 - P.squash * 2 : 1;
        emoji(opts.avatar, (P.x + PW / 2 - cam) * s, (P.y + PH / 2) * s + (1 - sq) * s * 0.3, s * 1.05, P.face < 0, sq);
      }
    }
    function frame(now) {
      if (stopped) return;
      let dt = Math.min(0.05, (now - last) / 1000); last = now;
      while (dt > 0) { const step = Math.min(dt, 1 / 120); update(step); dt -= step; }
      draw(now);
      raf = requestAnimationFrame(frame);
    }

    // ---- controls: keyboard + touch buttons (multi-touch) ----
    const keyMap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump' };
    function onKey(e) {
      const act = keyMap[e.code]; if (!act) return;
      e.preventDefault();
      const down = e.type === 'keydown';
      if (act === 'jump') { if (down && !input.jumpHeld) input.jump = true; input.jumpHeld = down; } else input[act] = down;
    }
    function onPad(e) {
      const b = e.target.closest('[data-run]'); if (!b) return;
      e.preventDefault();
      const act = b.dataset.run, down = e.type === 'pointerdown';
      if (down) { try { b.setPointerCapture(e.pointerId); } catch (x) { /* none */ } }
      b.classList.toggle('on', down);
      if (act === 'jump') { if (down) input.jump = true; input.jumpHeld = down; } else input[act] = down;
    }
    const pad = root.querySelector('.run-pad');
    ['pointerdown', 'pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => pad.addEventListener(t, onPad));
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    window.addEventListener('resize', resize);
    const onVis = () => { if (document.hidden) { input.left = input.right = input.jumpHeld = false; } last = performance.now(); };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);

    return {
      stop() { stopped = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis); },
      _debug: { L, P, S, input, hitBlock },
    };
  }

  MQ.Run = { start, makeChoices, plainText, buildLevel, consts: { H, GROUND, GRAV, JUMP, SPEED } };
})();
